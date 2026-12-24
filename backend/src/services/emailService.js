const nodemailer = require('nodemailer');
const {
  buildWelcomeEmail,
  buildLoginAlertEmail,
  buildPasswordResetEmail,
  buildPasswordChangedEmail,
  buildBookingNotificationEmail,
  buildGeneralMessageEmail,
} = require('../templates/emailTemplates');

const DEFAULT_FROM = 'AAPAS Kolkata <no-reply@aapas.local>';

let cachedTransport = null;
let cachedMode = null; // 'smtp' | 'ethereal' | 'console'
let initPromise = null;

function hasSmtpConfig() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

async function getTransporter() {
  if (cachedTransport) {
    return { transporter: cachedTransport, mode: cachedMode };
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    if (hasSmtpConfig()) {
      const port = Number(process.env.SMTP_PORT) || 587;
      const secure =
        String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' ||
        port === 465;

      cachedTransport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      cachedMode = 'smtp';
      console.log(`[Email] Real SMTP mode enabled (${process.env.SMTP_HOST}:${port})`);
      return { transporter: cachedTransport, mode: cachedMode };
    }

    // Safe dev/demo fallback: try Nodemailer Ethereal test account first
    try {
      const testAccount = await nodemailer.createTestAccount();
      cachedTransport = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      cachedMode = 'ethereal';
      console.log(
        `[Email] SMTP credentials missing — using Ethereal dev inbox (${testAccount.user})`
      );
      return { transporter: cachedTransport, mode: cachedMode };
    } catch (etherealErr) {
      // Offline/restricted network fallback: structured console preview
      cachedTransport = nodemailer.createTransport({ jsonTransport: true });
      cachedMode = 'console';
      console.warn(
        `[Email] Ethereal unavailable (${etherealErr.message}) — using structured console preview mode.`
      );
      return { transporter: cachedTransport, mode: cachedMode };
    }
  })().finally(() => {
    initPromise = null;
  });

  return initPromise;
}

async function sendEmail({ to, subject, html, text }) {
  if (!to || typeof to !== 'string' || !to.trim()) {
    console.warn('[Email] Skipped sending email: missing recipient address');
    return { ok: false, skipped: true, reason: 'Missing recipient address' };
  }

  try {
    const { transporter, mode } = await getTransporter();
    const from = process.env.EMAIL_FROM || DEFAULT_FROM;

    const info = await transporter.sendMail({
      from,
      to: to.trim(),
      subject,
      html,
      text,
    });

    if (mode === 'ethereal') {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`[Email] Preview URL (to ${to}): ${previewUrl || 'unavailable'}`);
      return { ok: true, mode, messageId: info.messageId, previewUrl };
    }

    if (mode === 'console') {
      console.log('\n--- [Email Console Preview] ---');
      console.log(`To:      ${to}`);
      console.log(`From:    ${from}`);
      console.log(`Subject: ${subject}`);
      console.log(`Text:\n${text}`);
      console.log('-------------------------------\n');
      return { ok: true, mode, messageId: info.messageId, previewUrl: null };
    }

    console.log(`[Email] Sent "${subject}" to ${to} via SMTP (${info.messageId})`);
    return { ok: true, mode, messageId: info.messageId, previewUrl: null };
  } catch (err) {
    console.error(`[Email] Failed to send "${subject}" to ${to}:`, err.message);
    return { ok: false, error: err.message };
  }
}

function sendEmailAsync(payload) {
  setImmediate(() => {
    sendEmail(payload).catch((err) => {
      console.error('[Email] Unexpected async dispatch error:', err.message);
    });
  });
}

function sendWelcomeEmail(to, data) {
  const email = buildWelcomeEmail(data);
  return sendEmail({ to, ...email });
}

function sendLoginAlertEmail(to, data) {
  const email = buildLoginAlertEmail(data);
  return sendEmail({ to, ...email });
}

function sendPasswordResetEmail(to, data) {
  const email = buildPasswordResetEmail(data);
  return sendEmail({ to, ...email });
}

function sendPasswordChangedEmail(to, data) {
  const email = buildPasswordChangedEmail(data);
  return sendEmail({ to, ...email });
}

function sendBookingNotificationEmail(to, data) {
  const email = buildBookingNotificationEmail(data);
  return sendEmail({ to, ...email });
}

function sendGeneralMessageEmail(to, data) {
  const email = buildGeneralMessageEmail(data);
  return sendEmail({ to, ...email });
}

module.exports = {
  sendEmail,
  sendEmailAsync,
  sendWelcomeEmail,
  sendLoginAlertEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
  sendBookingNotificationEmail,
  sendGeneralMessageEmail,
};
