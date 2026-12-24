const COLORS = {
  navy: '#1B2A4A',
  navyDark: '#121D35',
  cream: '#FAF6F0',
  beige: '#F0E8DC',
  surface: '#FFFFFF',
  border: '#E2D9CC',
  gold: '#C9963E',
  verified: '#2A7B5F',
  text: '#1E2430',
  muted: '#626875',
  danger: '#B42318',
  dangerBg: '#FEF3F2',
  dangerBorder: '#FECDCA',
};

const FRONTEND_DEFAULT_URL =
  (process.env.FRONTEND_URL || 'http://localhost:3000').split(',')[0].trim() ||
  'http://localhost:3000';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(rawUrl, fallbackPath = '/') {
  const fallback = `${FRONTEND_DEFAULT_URL.replace(/\/$/, '')}${fallbackPath}`;
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return fallback;
}

function formatINR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '₹0';
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(numeric)}`;
}

function formatDate(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatTimestamp(dateInput) {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toUTCString();
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

function renderStatusBadge(status) {
  const normalized = String(status || 'PENDING').toUpperCase();
  const styles = {
    PENDING: { bg: '#FBF4E6', border: '#E8CFA0', text: '#8F6520', label: 'Pending' },
    APPROVED: { bg: '#E6F3EE', border: '#B2DACB', text: COLORS.verified, label: 'Approved' },
    ACTIVE: { bg: '#E6F3EE', border: '#B2DACB', text: COLORS.verified, label: 'Active' },
    RETURNED: { bg: COLORS.beige, border: COLORS.border, text: COLORS.navy, label: 'Returned' },
    REJECTED: { bg: COLORS.dangerBg, border: COLORS.dangerBorder, text: COLORS.danger, label: 'Declined' },
    CANCELLED: { bg: COLORS.beige, border: COLORS.border, text: COLORS.muted, label: 'Cancelled' },
  };
  const style = styles[normalized] || styles.PENDING;
  return `<span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:${style.bg};border:1px solid ${style.border};color:${style.text};font-size:12px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;">${escapeHtml(style.label)}</span>`;
}

function renderCtaButton(label, href, variant = 'navy') {
  const bg = variant === 'gold' ? COLORS.gold : COLORS.navy;
  const textColor = variant === 'gold' ? COLORS.navy : COLORS.surface;
  const safeHref = escapeHtml(sanitizeUrl(href));
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 8px 0;">
      <tr>
        <td style="border-radius:10px;background-color:${bg};">
          <a href="${safeHref}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;padding:12px 24px;font-family:Inter,Arial,sans-serif;font-size:14px;font-weight:700;color:${textColor};text-decoration:none;border-radius:10px;">
            ${escapeHtml(label)}
          </a>
        </td>
      </tr>
    </table>
  `;
}

function wrapEmailLayout({ preheader, eyebrow, heading, bodyHtml }) {
  const safePreheader = escapeHtml(preheader || heading);
  const safeEyebrow = escapeHtml(eyebrow || 'AAPAS Kolkata');
  const safeHeading = escapeHtml(heading || '');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHeading}</title>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.cream};font-family:Inter,Arial,Helvetica,sans-serif;color:${COLORS.text};-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${safePreheader}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.cream};padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:${COLORS.surface};border:1px solid ${COLORS.border};border-radius:18px;overflow:hidden;">
          <!-- Navy Header Banner + Gold Accent Bar -->
          <tr>
            <td style="background-color:${COLORS.navy};padding:24px 28px;border-bottom:4px solid ${COLORS.gold};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:22px;font-weight:800;letter-spacing:0.06em;color:${COLORS.surface};">
                      AAPAS
                    </p>
                    <p style="margin:4px 0 0 0;font-size:12px;font-weight:500;letter-spacing:0.08em;color:${COLORS.gold};text-transform:uppercase;">
                      Zarooratein, Aapas Mein
                    </p>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:5px 11px;border-radius:999px;background-color:rgba(250,246,240,0.12);border:1px solid rgba(201,150,62,0.5);color:${COLORS.cream};font-size:11px;font-weight:600;">
                      Kolkata Marketplace
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:30px 28px 24px 28px;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;color:${COLORS.gold};text-transform:uppercase;">
                ${safeEyebrow}
              </p>
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;font-weight:700;color:${COLORS.navy};">
                ${safeHeading}
              </h1>
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:${COLORS.beige};border-top:1px solid ${COLORS.border};padding:18px 28px;">
              <p style="margin:0 0 4px 0;font-size:12px;font-weight:600;color:${COLORS.navy};">
                AAPAS — Peer-to-Peer Rental Marketplace for Kolkata
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:${COLORS.muted};">
                Jadavpur • Salt Lake / Sector V • College Street • Gariahat • New Town • Howrah / Shibpur
              </p>
              <p style="margin:8px 0 0 0;font-size:11px;color:${COLORS.muted};">
                This is an automated message from AAPAS. Phone numbers stay hidden until a booking is approved for safety.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildWelcomeEmail({ name, collegeOrArea, exploreUrl } = {}) {
  const safeName = escapeHtml(name || 'Neighbor');
  const safeArea = escapeHtml(collegeOrArea || 'Kolkata');
  const link = sanitizeUrl(exploreUrl, '/explore');

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${COLORS.text};">
      Welcome aboard, <strong>${safeName}</strong>! Your account is now active in the <strong>${safeArea}</strong> circle of AAPAS.
    </p>
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:${COLORS.muted};">
      Whether you need a DSLR for a campus shoot, a scientific calculator before exams, or want to earn from gear sitting idle at home, you&apos;re in the right place.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.beige};border:1px solid ${COLORS.border};border-radius:12px;padding:16px 18px;">
      <tr>
        <td>
          <p style="margin:0 0 10px 0;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${COLORS.navy};">
            What You Can Do Today
          </p>
          <p style="margin:0 0 6px 0;font-size:13px;line-height:1.5;color:${COLORS.text};">
            &#10003; &nbsp;<strong>Explore verified rentals</strong> across Jadavpur, Salt Lake, College Street, and Gariahat.
          </p>
          <p style="margin:0 0 6px 0;font-size:13px;line-height:1.5;color:${COLORS.text};">
            &#10003; &nbsp;<strong>List idle gear</strong> in minutes with refundable deposits for peace of mind.
          </p>
          <p style="margin:0;font-size:13px;line-height:1.5;color:${COLORS.text};">
            &#10003; &nbsp;<strong>Post on the Needs Board</strong> whenever you can&apos;t find an exact item.
          </p>
        </td>
      </tr>
    </table>
    ${renderCtaButton('Explore Rentals', link, 'navy')}
  `;

  return {
    subject: 'Welcome to AAPAS — Your Kolkata Rental Circle',
    html: wrapEmailLayout({
      preheader: `Welcome to AAPAS, ${name || 'Neighbor'}! Start exploring verified rentals in Kolkata.`,
      eyebrow: 'Welcome Aboard',
      heading: `Glad you're here, ${name || 'Neighbor'}!`,
      bodyHtml,
    }),
    text: `Welcome to AAPAS, ${name || 'Neighbor'}!\n\nYour account is active in ${collegeOrArea || 'Kolkata'}. Explore verified rentals: ${link}\n\n— AAPAS • Zarooratein, Aapas Mein`,
  };
}

function buildLoginAlertEmail({ name, email, loginTime, resetUrl } = {}) {
  const safeName = escapeHtml(name || 'Member');
  const safeEmail = escapeHtml(email || '');
  const formattedTime = escapeHtml(formatTimestamp(loginTime));
  const link = sanitizeUrl(resetUrl, '/auth');

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${COLORS.text};">
      Hi <strong>${safeName}</strong>, we noticed a new sign-in to your AAPAS account.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.beige};border:1px solid ${COLORS.border};border-radius:12px;margin:16px 0;">
      <tr>
        <td style="padding:16px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td style="padding:4px 0;font-size:12px;color:${COLORS.muted};width:130px;">Account Email</td>
              <td style="padding:4px 0;font-size:13px;font-weight:600;color:${COLORS.navy};">${safeEmail}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:${COLORS.muted};">Time (IST)</td>
              <td style="padding:4px 0;font-size:13px;font-weight:600;color:${COLORS.navy};">${formattedTime}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:${COLORS.muted};">Status</td>
              <td style="padding:4px 0;font-size:13px;font-weight:700;color:${COLORS.verified};">&#9679; Successful Sign-In</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
    <p style="margin:12px 0 0 0;font-size:13px;line-height:1.6;color:${COLORS.muted};">
      If this was you, no action is needed. <strong>Wasn&apos;t you?</strong> Reset your password right away to keep your account safe.
    </p>
    ${renderCtaButton('Reset Your Password', link, 'navy')}
  `;

  return {
    subject: 'New sign-in to your AAPAS account',
    html: wrapEmailLayout({
      preheader: `New sign-in detected for ${email || 'your account'} at ${formatTimestamp(loginTime)}.`,
      eyebrow: 'Security Alert',
      heading: 'New login detected',
      bodyHtml,
    }),
    text: `Hi ${name || 'Member'},\n\nWe detected a new sign-in to your AAPAS account (${email}) at ${formatTimestamp(loginTime)} IST.\n\nWasn't you? Reset your password immediately: ${link}\n\n— AAPAS Security`,
  };
}

function buildPasswordResetEmail({ name, email, otp, expiresMinutes = 15, resetUrl } = {}) {
  const safeName = escapeHtml(name || 'Member');
  const safeEmail = escapeHtml(email || '');
  const safeOtp = escapeHtml(otp || '000000');
  const safeMinutes = escapeHtml(expiresMinutes);
  const link = sanitizeUrl(resetUrl, '/auth');

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${COLORS.text};">
      Hi <strong>${safeName}</strong>, use the 6-digit verification code below to reset the password for <strong>${safeEmail}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;">
      <tr>
        <td align="center" style="background-color:${COLORS.beige};border:2px solid ${COLORS.gold};border-radius:14px;padding:22px 16px;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;color:${COLORS.navy};text-transform:uppercase;">
            Your 6-Digit Reset Code
          </p>
          <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:800;letter-spacing:10px;color:${COLORS.navy};">
            ${safeOtp}
          </p>
          <p style="margin:10px 0 0 0;font-size:12px;font-weight:600;color:${COLORS.muted};">
            Expires in ${safeMinutes} minutes
          </p>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 8px 0;font-size:13px;line-height:1.6;color:${COLORS.muted};">
      1. Return to the AAPAS Sign In page and select the Reset Password step.
      <br />
      2. Enter this 6-digit code along with your new password (minimum 6 characters).
    </p>
    <p style="margin:14px 0 0 0;font-size:12px;line-height:1.5;color:${COLORS.muted};">
      Didn&apos;t request a password reset? You can safely ignore this email — your password will remain unchanged.
    </p>
    ${renderCtaButton('Open AAPAS Sign In', link, 'gold')}
  `;

  return {
    subject: `${otp} is your AAPAS password reset code`,
    html: wrapEmailLayout({
      preheader: `Your 6-digit AAPAS verification code is ${otp}. Expires in ${expiresMinutes} minutes.`,
      eyebrow: 'Password Reset',
      heading: 'Verify your identity',
      bodyHtml,
    }),
    text: `Hi ${name || 'Member'},\n\nYour AAPAS password reset code is: ${otp}\nThis code expires in ${expiresMinutes} minutes.\n\nIf you did not request this reset, you can safely ignore this email.\n\n— AAPAS • Zarooratein, Aapas Mein`,
  };
}

function buildPasswordChangedEmail({ name, email, changedAt, loginUrl } = {}) {
  const safeName = escapeHtml(name || 'Member');
  const safeEmail = escapeHtml(email || '');
  const formattedTime = escapeHtml(formatTimestamp(changedAt));
  const link = sanitizeUrl(loginUrl, '/auth');

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${COLORS.text};">
      Hi <strong>${safeName}</strong>, your password for <strong>${safeEmail}</strong> was updated on <strong>${formattedTime} IST</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.beige};border:1px solid ${COLORS.border};border-radius:12px;margin:16px 0;">
      <tr>
        <td style="padding:14px 18px;font-size:13px;line-height:1.5;color:${COLORS.navy};">
          <span style="color:${COLORS.verified};font-weight:700;">&#10003; Password updated securely.</span> You can now sign in with your new password.
        </td>
      </tr>
    </table>
    <p style="margin:12px 0 0 0;font-size:12px;color:${COLORS.muted};">
      If you did not make this change, contact the AAPAS support team immediately.
    </p>
    ${renderCtaButton('Sign In Now', link, 'navy')}
  `;

  return {
    subject: 'Your AAPAS password has been changed',
    html: wrapEmailLayout({
      preheader: `Password confirmation for ${email || 'your AAPAS account'}.`,
      eyebrow: 'Security Confirmation',
      heading: 'Password changed successfully',
      bodyHtml,
    }),
    text: `Hi ${name || 'Member'},\n\nYour password for ${email} was updated on ${formatTimestamp(changedAt)} IST.\nSign in: ${link}\n\n— AAPAS Security`,
  };
}

function buildBookingNotificationEmail({
  recipientName,
  recipientRole = 'borrower',
  eventType = 'CREATED',
  listingTitle,
  area,
  startDate,
  endDate,
  dailyRate,
  totalPrice,
  securityDeposit,
  status = 'PENDING',
  counterpartyName,
  counterpartyPhone,
  dashboardUrl,
} = {}) {
  const safeRecipient = escapeHtml(recipientName || 'Member');
  const safeTitle = escapeHtml(listingTitle || 'Rental Item');
  const safeArea = escapeHtml(area || 'Kolkata');
  const safeCounterparty = escapeHtml(counterpartyName || 'AAPAS Member');
  const normalizedStatus = String(status || 'PENDING').toUpperCase();
  const isOwner = recipientRole === 'owner';
  const showPhone =
    counterpartyPhone && ['APPROVED', 'ACTIVE', 'RETURNED'].includes(normalizedStatus);
  const link = sanitizeUrl(dashboardUrl, '/dashboard');

  let subject = `Booking update: ${listingTitle || 'AAPAS Rental'} (${normalizedStatus})`;
  let heading = 'Booking status updated';
  let intro = `There is an update on your rental booking for <strong>${safeTitle}</strong>.`;
  let eyebrow = 'Booking Update';

  if (eventType === 'CREATED' && isOwner) {
    subject = `New booking request for ${listingTitle || 'your item'}`;
    eyebrow = 'New Request';
    heading = 'You received a new rental request';
    intro = `<strong>${safeCounterparty}</strong> wants to rent your <strong>${safeTitle}</strong>. Review the dates below and approve or decline from your dashboard.`;
  } else if (eventType === 'CREATED' && !isOwner) {
    subject = `Booking request sent for ${listingTitle || 'your rental'}`;
    eyebrow = 'Request Sent';
    heading = 'Your booking request is pending';
    intro = `Your request to rent <strong>${safeTitle}</strong> from <strong>${safeCounterparty}</strong> has been sent. We&apos;ll email you once the owner responds.`;
  } else if (normalizedStatus === 'APPROVED') {
    subject = `Approved! ${listingTitle || 'Your rental'} is confirmed`;
    eyebrow = 'Booking Approved';
    heading = 'Your rental is confirmed!';
    intro = isOwner
      ? `You approved <strong>${safeCounterparty}&apos;s</strong> booking for <strong>${safeTitle}</strong>. Contact details are now unlocked for pickup coordination.`
      : `Great news! <strong>${safeCounterparty}</strong> approved your request for <strong>${safeTitle}</strong>. Coordinate pickup using the details below.`;
  } else if (normalizedStatus === 'REJECTED') {
    subject = `Booking declined for ${listingTitle || 'your request'}`;
    eyebrow = 'Booking Declined';
    heading = 'Booking request was declined';
    intro = `Unfortunately, <strong>${safeCounterparty}</strong> could not approve your request for <strong>${safeTitle}</strong> for the requested dates.`;
  } else if (normalizedStatus === 'CANCELLED') {
    subject = `Booking cancelled for ${listingTitle || 'rental item'}`;
    eyebrow = 'Booking Cancelled';
    heading = 'A booking request was cancelled';
    intro = isOwner
      ? `<strong>${safeCounterparty}</strong> cancelled their pending request for <strong>${safeTitle}</strong>. Those dates are open again.`
      : `Your pending request for <strong>${safeTitle}</strong> has been cancelled.`;
  } else if (normalizedStatus === 'ACTIVE') {
    subject = `Rental started: ${listingTitle || 'AAPAS Rental'}`;
    eyebrow = 'Rental Active';
    heading = 'Handover complete — rental is active';
    intro = `Your rental period for <strong>${safeTitle}</strong> is now active. Please take care of the item and return it on time.`;
  } else if (normalizedStatus === 'RETURNED') {
    subject = `Returned: ${listingTitle || 'AAPAS Rental'} complete`;
    eyebrow = 'Rental Complete';
    heading = 'Item returned successfully';
    intro = `The rental for <strong>${safeTitle}</strong> has been marked as returned. Thank you for keeping Kolkata&apos;s community trusted!`;
  }

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${COLORS.text};">
      Hi <strong>${safeRecipient}</strong>, ${intro}
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.beige};border:1px solid ${COLORS.border};border-radius:14px;margin:18px 0;">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td valign="top" style="padding-bottom:12px;">
                <p style="margin:0;font-size:16px;font-weight:700;color:${COLORS.navy};">${safeTitle}</p>
                <p style="margin:3px 0 0 0;font-size:12px;color:${COLORS.muted};">${safeArea}</p>
              </td>
              <td align="right" valign="top" style="padding-bottom:12px;">
                ${renderStatusBadge(normalizedStatus)}
              </td>
            </tr>
            <tr>
              <td colspan="2" style="border-top:1px solid ${COLORS.border};padding-top:12px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="padding:4px 0;font-size:12px;color:${COLORS.muted};">Dates</td>
                    <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:${COLORS.navy};">${escapeHtml(formatDate(startDate))} – ${escapeHtml(formatDate(endDate))}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 0;font-size:12px;color:${COLORS.muted};">Daily Rate</td>
                    <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:${COLORS.navy};">${escapeHtml(formatINR(dailyRate))}/day</td>
                  </tr>
                  ${
                    securityDeposit !== undefined
                      ? `<tr>
                          <td style="padding:4px 0;font-size:12px;color:${COLORS.muted};">Refundable Deposit</td>
                          <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:${COLORS.navy};">${escapeHtml(formatINR(securityDeposit))}</td>
                        </tr>`
                      : ''
                  }
                  <tr>
                    <td style="padding:8px 0 4px 0;font-size:13px;font-weight:700;color:${COLORS.navy};border-top:1px dashed ${COLORS.border};">Total Rental</td>
                    <td align="right" style="padding:8px 0 4px 0;font-size:16px;font-weight:800;color:${COLORS.navy};border-top:1px dashed ${COLORS.border};">${escapeHtml(formatINR(totalPrice))}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0 0 0;font-size:12px;color:${COLORS.muted};">${isOwner ? 'Borrower' : 'Owner'}</td>
                    <td align="right" style="padding:6px 0 0 0;font-size:13px;font-weight:600;color:${COLORS.navy};">${safeCounterparty}${showPhone ? ` (${escapeHtml(counterpartyPhone)})` : ''}</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
    ${renderCtaButton('View in Dashboard', link, 'navy')}
  `;

  return {
    subject,
    html: wrapEmailLayout({
      preheader: `${listingTitle} — ${normalizedStatus} (${formatINR(totalPrice)})`,
      eyebrow,
      heading,
      bodyHtml,
    }),
    text: `Hi ${recipientName || 'Member'},\n\n${subject}\nItem: ${listingTitle}\nArea: ${area}\nDates: ${formatDate(startDate)} – ${formatDate(endDate)}\nDaily Rate: ${formatINR(dailyRate)}/day\nTotal: ${formatINR(totalPrice)}\nStatus: ${normalizedStatus}${showPhone ? `\nContact: ${counterpartyName} (${counterpartyPhone})` : ''}\n\nManage booking: ${link}\n\n— AAPAS`,
  };
}

function buildGeneralMessageEmail({
  recipientName,
  subject,
  heading,
  message,
  senderName = 'AAPAS Team',
  ctaLabel,
  ctaUrl,
} = {}) {
  const safeRecipient = escapeHtml(recipientName || 'Member');
  const safeSender = escapeHtml(senderName);
  const safeMessage = escapeHtml(message || '').replace(/\n/g, '<br />');
  const finalSubject = subject || heading || 'Message from AAPAS';

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${COLORS.text};">
      Hi <strong>${safeRecipient}</strong>,
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.beige};border:1px solid ${COLORS.border};border-radius:12px;margin:12px 0 18px 0;">
      <tr>
        <td style="padding:16px 18px;font-size:14px;line-height:1.65;color:${COLORS.text};">
          ${safeMessage}
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;color:${COLORS.muted};">
      Sent by <strong style="color:${COLORS.navy};">${safeSender}</strong>
    </p>
    ${ctaLabel && ctaUrl ? renderCtaButton(ctaLabel, ctaUrl, 'navy') : ''}
  `;

  return {
    subject: finalSubject,
    html: wrapEmailLayout({
      preheader: heading || finalSubject,
      eyebrow: 'Community Message',
      heading: heading || finalSubject,
      bodyHtml,
    }),
    text: `Hi ${recipientName || 'Member'},\n\n${message || ''}\n\n— ${senderName}${ctaUrl ? `\n${sanitizeUrl(ctaUrl)}` : ''}`,
  };
}

module.exports = {
  buildWelcomeEmail,
  buildLoginAlertEmail,
  buildPasswordResetEmail,
  buildPasswordChangedEmail,
  buildBookingNotificationEmail,
  buildGeneralMessageEmail,
};
