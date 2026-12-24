const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const {
  sendWelcomeEmail,
  sendLoginAlertEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} = require('../services/emailService');

const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  collegeOrArea: true,
  phone: true,
  createdAt: true,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_EXPIRY_MINUTES = 15;
const OTP_EXPIRY_MS = OTP_EXPIRY_MINUTES * 60 * 1000;

// Clean in-memory fallback map when resetOtp/resetOtpExpires columns are not migrated yet.
const otpFallbackStore = new Map();

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ userId }, secret, { expiresIn: '7d' });
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function generateSixDigitOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function otpMatches(provided, stored) {
  if (typeof provided !== 'string' || typeof stored !== 'string') {
    return false;
  }
  const a = Buffer.from(provided);
  const b = Buffer.from(stored);
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function dispatchInBackground(label, promiseFactory) {
  setImmediate(() => {
    Promise.resolve()
      .then(promiseFactory)
      .catch((err) => {
        console.error(`[Email] ${label} dispatch failed:`, err.message);
      });
  });
}

async function register(req, res) {
  try {
    const { name, email, password, collegeOrArea, phone } = req.body || {};

    if (
      !isNonEmptyString(name) ||
      !isNonEmptyString(email) ||
      !isNonEmptyString(password) ||
      !isNonEmptyString(collegeOrArea) ||
      !isNonEmptyString(phone)
    ) {
      return res.status(400).json({
        error: 'name, email, password, collegeOrArea, and phone are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Server authentication configuration is missing' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        collegeOrArea: collegeOrArea.trim(),
        phone: phone.trim(),
      },
      select: PUBLIC_USER_SELECT,
    });

    const token = signToken(user.id);

    dispatchInBackground('Welcome email', () =>
      sendWelcomeEmail(user.email, {
        name: user.name,
        collegeOrArea: user.collegeOrArea,
      })
    );

    return res.status(201).json({ token, user });
  } catch (err) {
    if (err && err.code === 'P2002') {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Server authentication configuration is missing' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRecord = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!userRecord) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, userRecord.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { passwordHash, resetOtp, resetOtpExpires, ...user } = userRecord;
    void passwordHash;
    void resetOtp;
    void resetOtpExpires;
    const token = signToken(user.id);

    dispatchInBackground('Login alert email', () =>
      sendLoginAlertEmail(user.email, {
        name: user.name,
        email: user.email,
        loginTime: new Date(),
      })
    );

    return res.status(200).json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function forgotPassword(req, res) {
  try {
    const { email } = req.body || {};

    if (!isNonEmptyString(email)) {
      return res.status(400).json({ error: 'email is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const safeMessage =
      'If an account exists with that email, we have sent a 6-digit verification code.';

    const userRecord = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, name: true, email: true },
    });

    if (!userRecord) {
      return res.status(200).json({ message: safeMessage });
    }

    const otp = generateSixDigitOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

    try {
      await prisma.user.update({
        where: { id: userRecord.id },
        data: {
          resetOtp: otp,
          resetOtpExpires: expiresAt,
        },
      });
      otpFallbackStore.delete(normalizedEmail);
    } catch (dbErr) {
      console.warn(
        '[Auth] resetOtp columns unavailable in DB — storing OTP in memory fallback:',
        dbErr.message
      );
      otpFallbackStore.set(normalizedEmail, { otp, expiresAt });
    }

    dispatchInBackground('Password reset OTP email', () =>
      sendPasswordResetEmail(userRecord.email, {
        name: userRecord.name,
        email: userRecord.email,
        otp,
        expiresMinutes: OTP_EXPIRY_MINUTES,
      })
    );

    return res.status(200).json({ message: safeMessage });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function resetPassword(req, res) {
  try {
    const { email, otp, newPassword } = req.body || {};

    if (!isNonEmptyString(email) || !isNonEmptyString(otp) || !isNonEmptyString(newPassword)) {
      return res.status(400).json({
        error: 'email, otp, and newPassword are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const normalizedOtp = otp.trim();
    if (!/^\d{6}$/.test(normalizedOtp)) {
      return res.status(400).json({ error: 'Verification code must be 6 digits' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    const userRecord = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!userRecord) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    const fallbackEntry = otpFallbackStore.get(normalizedEmail);
    const storedOtp = userRecord.resetOtp ?? fallbackEntry?.otp ?? null;
    const storedExpiry = userRecord.resetOtpExpires ?? fallbackEntry?.expiresAt ?? null;

    if (!storedOtp || !storedExpiry) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    const expiryTime = new Date(storedExpiry).getTime();
    if (Number.isNaN(expiryTime) || Date.now() > expiryTime) {
      otpFallbackStore.delete(normalizedEmail);
      return res.status(400).json({ error: 'Verification code has expired. Please request a new one.' });
    }

    if (!otpMatches(normalizedOtp, storedOtp)) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    try {
      await prisma.user.update({
        where: { id: userRecord.id },
        data: {
          passwordHash,
          resetOtp: null,
          resetOtpExpires: null,
        },
      });
    } catch (dbErr) {
      console.warn(
        '[Auth] Clearing resetOtp columns failed — updating passwordHash only:',
        dbErr.message
      );
      await prisma.user.update({
        where: { id: userRecord.id },
        data: { passwordHash },
      });
    }

    otpFallbackStore.delete(normalizedEmail);

    dispatchInBackground('Password changed confirmation email', () =>
      sendPasswordChangedEmail(userRecord.email, {
        name: userRecord.name,
        email: userRecord.email,
        changedAt: new Date(),
      })
    );

    return res.status(200).json({
      message: 'Password reset successfully. You can now sign in with your new password.',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user });
  } catch (err) {
    console.error('Get current user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { register, login, me, forgotPassword, resetPassword };
