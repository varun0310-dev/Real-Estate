/**
 * Shared email template builder used across all transactional emails.
 * Produces clean, branded HTML emails compatible with major email clients.
 */

const BRAND = {
    name: 'Reliable Authentication',
    color: '#4960B2',
    colorDark: '#3b4f98',
    year: new Date().getFullYear(),
    siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};

/** Wraps any inner HTML with the standard header + footer shell */
const shell = (headerBg, headerIcon, headerTitle, headerSubtitle, body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${headerTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#f0f4ff;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4ff;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 40px rgba(73,96,178,0.12);">

        <!-- Header -->
        <tr>
          <td style="background:${headerBg};padding:36px 40px 28px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <div style="font-size:28px;margin-bottom:6px;">${headerIcon}</div>
                  <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:700;letter-spacing:-0.3px;">${headerTitle}</h1>
                  <p style="color:rgba(255,255,255,0.80);margin:6px 0 0;font-size:14px;">${headerSubtitle}</p>
                </td>
                <td align="right" style="vertical-align:top;">
                  <span style="color:rgba(255,255,255,0.5);font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">${BRAND.name}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            ${body}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e8edf8;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <p style="color:#94a3b8;font-size:12px;margin:0;">
                    &copy; ${BRAND.year} ${BRAND.name}. All rights reserved.
                  </p>
                  <p style="color:#94a3b8;font-size:11px;margin:4px 0 0;">
                    This email was sent to you because you have an account on our platform.
                  </p>
                </td>
                <td align="right">
                  <a href="${BRAND.siteUrl}" style="color:${BRAND.color};font-size:12px;text-decoration:none;font-weight:600;">Visit Website</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

/** Blue CTA button */
const btn = (href, label) =>
    `<a href="${href}" style="display:inline-block;background:linear-gradient(135deg,${BRAND.color},${BRAND.colorDark});color:#ffffff;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;letter-spacing:0.2px;">${label}</a>`;

/** Info row in a details block */
const row = (label, value) =>
    `<tr><td style="padding:9px 0;color:#94a3b8;font-size:13px;width:40%;vertical-align:top;">${label}</td><td style="padding:9px 0;color:#1e1e2d;font-weight:600;font-size:13px;">${value}</td></tr>`;

/** Highlighted info box */
const infoBox = (borderColor, bgColor, content) =>
    `<div style="background:${bgColor};border-left:4px solid ${borderColor};border-radius:0 10px 10px 0;padding:16px 20px;margin:20px 0;">${content}</div>`;

/* ─────────────────────────────────────────────────────────────
   PASSWORD RESET EMAIL
   ───────────────────────────────────────────────────────────── */
const getPasswordResetEmail = ({ name, resetUrl }) => ({
    subject: `Reset Your Password — ${BRAND.name}`,
    html: shell(
        `linear-gradient(135deg,${BRAND.color},${BRAND.colorDark})`,
        '🔐',
        'Password Reset Request',
        'We received a request to reset your account password.',
        `
        <p style="color:#374151;font-size:15px;margin-top:0;">Hi <strong>${name || 'there'}</strong>,</p>
        <p style="color:#6b7280;font-size:14px;line-height:1.75;margin-bottom:24px;">
          Someone requested a password reset for the account associated with this email address.
          If this was you, click the button below to set a new password.
        </p>

        <div style="text-align:center;margin:32px 0;">
          ${btn(resetUrl, '🔑 Reset My Password')}
        </div>

        ${infoBox('#f59e0b', '#fffbeb', `<p style="color:#92400e;font-size:13px;margin:0;"><strong>⏰ This link expires in 15 minutes.</strong> If you didn't request a password reset, no action is needed — your account is secure.</p>`)}

        <p style="color:#94a3b8;font-size:12px;line-height:1.6;margin-top:28px;padding-top:20px;border-top:1px solid #f1f5f9;">
          Button not working? Copy and paste this URL into your browser:<br/>
          <a href="${resetUrl}" style="color:${BRAND.color};word-break:break-all;font-size:11px;">${resetUrl}</a>
        </p>
        `
    ),
    text: `Hi ${name || 'there'},\n\nWe received a request to reset your password.\n\nReset link (expires in 15 minutes):\n${resetUrl}\n\nIf you didn't request this, please ignore this email.\n\n— ${BRAND.name}`,
});

/* ─────────────────────────────────────────────────────────────
   CONTACT FORM — ADMIN NOTIFICATION
   ───────────────────────────────────────────────────────────── */
const getContactAdminEmail = ({ name, email, phone, message }) => ({
    subject: `New Contact Form Submission from ${name}`,
    html: shell(
        'linear-gradient(135deg,#0b1329,#1a2548)',
        '📩',
        'New Contact Form Message',
        'A visitor has submitted the contact form on your website.',
        `
        <p style="color:#374151;font-size:15px;margin-top:0;">
          You have received a new inquiry through the website contact form.
        </p>

        <div style="background:#f8fafc;border-radius:12px;padding:24px;margin:20px 0;border:1px solid #e8edf8;">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${row('Full Name', name)}
            ${row('Email', `<a href="mailto:${email}" style="color:${BRAND.color};">${email}</a>`)}
            ${phone ? row('Phone', `<a href="tel:${phone.replace(/\s+/g, '')}" style="color:${BRAND.color};">${phone}</a>`) : ''}
          </table>
        </div>

        <p style="color:#374151;font-size:13px;font-weight:600;margin-bottom:8px;">Message:</p>
        <div style="background:#f8fafc;border-left:4px solid ${BRAND.color};border-radius:0 10px 10px 0;padding:16px 20px;">
          <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0;white-space:pre-wrap;">${message}</p>
        </div>

        <div style="text-align:center;margin:28px 0;">
          ${btn(`${BRAND.siteUrl}/dashboard/contacts`, '📋 View in Admin Panel')}
        </div>
        `
    ),
    text: `New contact form message:\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n\nMessage:\n${message}`,
});

/* ─────────────────────────────────────────────────────────────
   CONTACT FORM — ADMIN REPLY TO USER
   ───────────────────────────────────────────────────────────── */
const getContactReplyEmail = ({ name, originalMessage, replyMessage, adminName }) => ({
    subject: `Response regarding your inquiry — ${BRAND.name}`,
    html: shell(
        `linear-gradient(135deg,${BRAND.color},${BRAND.colorDark})`,
        '💬',
        'Response to Your Inquiry',
        `A message from the team at ${BRAND.name}`,
        `
        <p style="color:#374151;font-size:15px;margin-top:0;">Hi <strong>${name}</strong>,</p>
        <p style="color:#6b7280;font-size:14px;line-height:1.75;margin-bottom:20px;">
          Thank you for contacting ${BRAND.name}. Here is our response to your message:
        </p>

        <!-- Admin's Reply -->
        <div style="background:#eff6ff;border-left:4px solid ${BRAND.color};border-radius:0 10px 10px 0;padding:18px 20px;margin-bottom:24px;">
          <p style="color:#1e3a8a;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 8px;">
            Reply from ${adminName || 'Support Team'}:
          </p>
          <p style="color:#1f2937;font-size:14px;line-height:1.8;margin:0;white-space:pre-wrap;">${replyMessage}</p>
        </div>

        <!-- Original User Message for Reference -->
        <p style="color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;margin-bottom:6px;letter-spacing:0.3px;">
          Your original message:
        </p>
        <div style="background:#f8fafc;border-left:4px solid #cbd5e1;border-radius:0 8px 8px 0;padding:12px 16px;margin-bottom:24px;">
          <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0;white-space:pre-wrap;">${originalMessage}</p>
        </div>

        <p style="color:#6b7280;font-size:13px;line-height:1.6;">
          If you have additional questions, simply reply directly to this email or call us at 
          <a href="tel:+917657828466" style="color:${BRAND.color};font-weight:600;">+91 76578 28466</a>.
        </p>
        `
    ),
    text: `Hi ${name},\n\nThank you for contacting ${BRAND.name}.\n\nReply from ${adminName || 'Support Team'}:\n${replyMessage}\n\n---\nYour original message:\n${originalMessage}\n\nContact: +91 76578 28466\n— ${BRAND.name}`,
});

/* ─────────────────────────────────────────────────────────────
   CONTACT FORM — USER AUTO-REPLY
   ───────────────────────────────────────────────────────────── */
const getContactUserEmail = ({ name, message }) => ({
    subject: `We received your message — ${BRAND.name}`,
    html: shell(
        `linear-gradient(135deg,${BRAND.color},${BRAND.colorDark})`,
        '✅',
        'Message Received!',
        "Thank you for reaching out. We'll be in touch shortly.",
        `
        <p style="color:#374151;font-size:15px;margin-top:0;">Hi <strong>${name}</strong>,</p>
        <p style="color:#6b7280;font-size:14px;line-height:1.75;margin-bottom:24px;">
          Thank you for contacting us! We've received your message and our team will get back to you within 24–48 business hours.
        </p>

        <p style="color:#374151;font-size:13px;font-weight:600;margin-bottom:8px;">Your message:</p>
        <div style="background:#f8fafc;border-left:4px solid ${BRAND.color};border-radius:0 10px 10px 0;padding:16px 20px;margin-bottom:24px;">
          <p style="color:#6b7280;font-size:14px;line-height:1.75;margin:0;white-space:pre-wrap;">${message}</p>
        </div>

        ${infoBox(BRAND.color, '#eff6ff', `<p style="color:#1e40af;font-size:13px;margin:0;">While you wait, you can browse our latest property listings or check out our pricing plans.</p>`)}

        <div style="text-align:center;margin:28px 0;">
          ${btn(`${BRAND.siteUrl}/properties`, '🏠 Browse Properties')}
        </div>
        `
    ),
    text: `Hi ${name},\n\nThank you for contacting us! We received your message and will reply within 24-48 hours.\n\nYour message:\n${message}\n\n— ${BRAND.name}`,
});

/* ─────────────────────────────────────────────────────────────
   SUBSCRIPTION WELCOME EMAIL
   ───────────────────────────────────────────────────────────── */
const getSubscriptionWelcomeEmail = ({ name, plan, expiryDate }) => {
    const formattedExpiry = new Date(expiryDate).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    return {
        subject: `🎉 Your ${plan.name} Package is Now Active — ${BRAND.name}`,
        html: shell(
            'linear-gradient(135deg,#059669,#047857)',
            '🎉',
            'Subscription Activated!',
            'Your real estate listing journey starts now.',
            `
            <p style="color:#374151;font-size:15px;margin-top:0;">Hi <strong>${name}</strong>,</p>
            <p style="color:#6b7280;font-size:14px;line-height:1.75;margin-bottom:24px;">
              Congratulations! Your <strong>${plan.name}</strong> subscription is now active.
              You can start listing and managing properties on the platform immediately.
            </p>

            <div style="background:#f8fafc;border-radius:12px;padding:24px;margin:20px 0;border:1px solid #e8edf8;">
              <p style="color:#374151;font-size:13px;font-weight:700;margin:0 0 16px;text-transform:uppercase;letter-spacing:0.5px;">Subscription Details</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                ${row('Package', `<span style="color:${BRAND.color}">${plan.name}</span>`)}
                ${row('Duration', `${plan.durationDays} Days`)}
                ${row('Visibility', plan.visibility)}
                ${row('Monthly Price', `₹${plan.monthlyPrice.toLocaleString('en-IN')}`)}
                ${row('Valid Until', formattedExpiry)}
              </table>
            </div>

            <div style="text-align:center;margin:28px 0;">
              ${btn(`${BRAND.siteUrl}/dashboard/my-properties`, '🏠 Go to My Properties')}
            </div>
            `
        ),
        text: `Hi ${name},\n\nYour ${plan.name} subscription is now active!\n\nValid until: ${formattedExpiry}\n\nLog in to manage your properties: ${BRAND.siteUrl}/dashboard\n\n— ${BRAND.name}`,
    };
};

/* ─────────────────────────────────────────────────────────────
   SUBSCRIPTION EXPIRY EMAIL
   ───────────────────────────────────────────────────────────── */
const getSubscriptionExpiryEmail = ({ name, plan, expiryDate }) => {
    const formattedExpiry = new Date(expiryDate).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    return {
        subject: `⚠️ Your ${plan.name} Package Has Expired — ${BRAND.name}`,
        html: shell(
            'linear-gradient(135deg,#dc2626,#b91c1c)',
            '⚠️',
            'Subscription Expired',
            'Your listings are currently hidden — renew to restore access.',
            `
            <p style="color:#374151;font-size:15px;margin-top:0;">Hi <strong>${name}</strong>,</p>
            <p style="color:#6b7280;font-size:14px;line-height:1.75;margin-bottom:20px;">
              Your <strong>${plan.name}</strong> subscription expired on <strong>${formattedExpiry}</strong>.
              Your property listings are currently hidden from buyers.
            </p>

            ${infoBox('#dc2626', '#fef2f2', `<p style="color:#991b1b;font-size:13px;margin:0;"><strong>🔒 Account Restricted:</strong> You cannot add, edit, or delete properties until you renew your subscription.</p>`)}

            <p style="color:#374151;font-size:13px;font-weight:700;margin:24px 0 12px;">Upgrade your plan to unlock more benefits:</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:10px;overflow:hidden;border:1px solid #e8edf8;">
              <tr style="background:#f8fafc;">
                <td style="padding:12px 16px;font-size:13px;font-weight:700;color:#374151;">Standard (Verified)</td>
                <td style="padding:12px 16px;font-size:13px;color:#6b7280;">₹2,999/mo · 60 Days · 2× Boost</td>
              </tr>
              <tr>
                <td style="padding:12px 16px;font-size:13px;font-weight:700;color:${BRAND.color};">Premium (Gold)</td>
                <td style="padding:12px 16px;font-size:13px;color:#6b7280;">₹6,999/mo · 90 Days · 5× Boost</td>
              </tr>
            </table>

            <div style="text-align:center;margin:28px 0;">
              ${btn(`${BRAND.siteUrl}/pricing`, '🔄 Renew / Upgrade Now')}
            </div>
            `
        ),
        text: `Hi ${name},\n\nYour ${plan.name} subscription expired on ${formattedExpiry}. Your listings are hidden.\n\nRenew here: ${BRAND.siteUrl}/pricing\n\n— ${BRAND.name}`,
    };
};

/* ─────────────────────────────────────────────────────────────
   NEWSLETTER — WELCOME CONFIRMATION
   ───────────────────────────────────────────────────────────── */
const getNewsletterWelcomeEmail = ({ email, unsubscribeUrl }) => ({
    subject: `Welcome to the ${BRAND.name} Newsletter! 📬`,
    html: shell(
        `linear-gradient(135deg,${BRAND.color},${BRAND.colorDark})`,
        '📬',
        'You are Subscribed!',
        `Thank you for joining the ${BRAND.name} community.`,
        `
        <p style="color:#374151;font-size:15px;margin-top:0;">Hello,</p>
        <p style="color:#6b7280;font-size:14px;line-height:1.75;margin-bottom:20px;">
          Thank you for subscribing to our newsletter! You'll now be the first to know about:
        </p>

        <ul style="color:#4b5563;font-size:14px;line-height:1.8;padding-left:20px;margin-bottom:24px;">
          <li>🌟 <strong>Exclusive New Property Listings</strong> before they hit the open market</li>
          <li>📈 <strong>Real Estate Trends & Market Reports</strong> for informed buying/renting</li>
          <li>💡 <strong>Home Buying & Seller Guides</strong> from verified industry experts</li>
          <li>🏷️ <strong>Special Offers & Subscription Discounts</strong></li>
        </ul>

        <div style="text-align:center;margin:28px 0;">
          ${btn(`${BRAND.siteUrl}/properties`, '🏠 Explore Latest Properties')}
        </div>

        <div style="border-top:1px solid #e2e8f0;padding-top:18px;margin-top:30px;text-align:center;">
          <p style="color:#94a3b8;font-size:12px;margin:0 0 6px;">
            You received this email because you subscribed on our website.
          </p>
          <p style="margin:0;">
            <a href="${unsubscribeUrl}" style="color:#dc2626;font-size:12px;text-decoration:underline;">
              Click here to unsubscribe anytime
            </a>
          </p>
        </div>
        `
    ),
    text: `Welcome to the ${BRAND.name} Newsletter!\n\nThank you for subscribing. You'll receive property alerts, real estate market insights, and exclusive updates.\n\nBrowse properties: ${BRAND.siteUrl}/properties\n\nTo unsubscribe anytime, visit: ${unsubscribeUrl}\n\n— ${BRAND.name}`,
});

/* ─────────────────────────────────────────────────────────────
   NEWSLETTER — ADMIN BROADCAST
   ───────────────────────────────────────────────────────────── */
const getNewsletterBroadcastEmail = ({ subject, title, content, unsubscribeUrl }) => ({
    subject: subject || `Latest Property Updates — ${BRAND.name}`,
    html: shell(
        `linear-gradient(135deg,${BRAND.color},${BRAND.colorDark})`,
        '📢',
        title || 'Market Update & News',
        `A message from ${BRAND.name}`,
        `
        <div style="color:#374151;font-size:14px;line-height:1.8;white-space:pre-wrap;margin-bottom:28px;">
          ${content}
        </div>

        <div style="text-align:center;margin:28px 0;">
          ${btn(`${BRAND.siteUrl}/properties`, '🔍 View Properties')}
        </div>

        <div style="border-top:1px solid #e2e8f0;padding-top:18px;margin-top:30px;text-align:center;">
          <p style="color:#94a3b8;font-size:12px;margin:0 0 6px;">
            You received this newsletter as an active subscriber of ${BRAND.name}.
          </p>
          <p style="margin:0;">
            <a href="${unsubscribeUrl}" style="color:#dc2626;font-size:12px;text-decoration:underline;">
              Unsubscribe from this newsletter
            </a>
          </p>
        </div>
        `
    ),
    text: `${title}\n\n${content}\n\nVisit: ${BRAND.siteUrl}\n\nTo unsubscribe anytime, visit: ${unsubscribeUrl}\n\n— ${BRAND.name}`,
});

module.exports = {
    getPasswordResetEmail,
    getContactAdminEmail,
    getContactUserEmail,
    getContactReplyEmail,
    getSubscriptionWelcomeEmail,
    getSubscriptionExpiryEmail,
    getNewsletterWelcomeEmail,
    getNewsletterBroadcastEmail,
};
