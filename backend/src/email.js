import nodemailer from 'nodemailer';

// Two ways to send the notification. Credentials come only from backend/.env (or the host's environment) and are
// never sent to the browser.
// 1. Resend (RESEND_API_KEY): sends over HTTPS, so it works on hosts that block SMTP ports, such as Render's free plan.
// 2. Gmail SMTP with an App Password (EMAIL_USER + EMAIL_APP_PASSWORD; needs 2-Step Verification on the Google
//    account). Used when RESEND_API_KEY is not set, e.g. when running locally.
const resendKey = process.env.RESEND_API_KEY?.trim();
// Without a verified domain, Resend only sends from onboarding@resend.dev, and only to the Resend account's own email
const resendFrom = process.env.RESEND_FROM?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
const user = process.env.EMAIL_USER?.trim();
// Google shows the App Password in groups of four ("abcd efgh ijkl mnop"); the spaces are not part of it
const pass = process.env.EMAIL_APP_PASSWORD?.replace(/\s+/g, '');
const receiver = process.env.CONTACT_RECEIVER_EMAIL?.trim() || user;

/** 'resend', 'gmail', or null when email is not configured. */
export const emailProvider = !receiver ? null : resendKey ? 'resend' : user && pass ? 'gmail' : null;
export const emailEnabled = Boolean(emailProvider);

const transporter = emailProvider === 'gmail'
  ? nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    // Fail fast instead of keeping the visitor waiting when Gmail is unreachable
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000
  })
  : null;

/**
 * Checks the email setup once at startup, so a wrong App Password shows up in the server log. A Resend key is
 * not checked here (a send-only key cannot call any read endpoint); a bad key shows up as a failed send.
 */
export async function verifyEmail() {
  if (emailProvider === 'resend') return { ok: true, receiver };
  if (!transporter) return { ok: false, reason: 'email not configured' };
  try {
    await transporter.verify();
    return { ok: true, receiver };
  } catch (err) {
    return { ok: false, reason: describeError(err) };
  }
}

/** Short, credential-free description of a mail error, for the server log. */
export function describeError(err) {
  if (err?.code === 'EAUTH') return 'Gmail rejected the login (check EMAIL_USER and EMAIL_APP_PASSWORD)';
  return [err?.code, err?.responseCode, err?.message?.split('\n')[0]].filter(Boolean).join(' ');
}

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(date) + ' (Dhaka)';
}

// Table layout and inline styles, because many mail apps (Gmail, Outlook) ignore <style> and flexbox.
// The card is fluid up to 600px wide, so it reads well on a phone and on a desktop.
function renderHtml({ name, email, subject, message }, receivedAt) {
  const row = (label, value) => `
          <tr>
            <td style="padding:0 0 14px">
              <div style="font:600 11px/1.4 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#7c3aed">${label}</div>
              <div style="font:15px/1.5 Arial,sans-serif;color:#111527;word-break:break-word">${value}</div>
            </td>
          </tr>`;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New portfolio message</title></head>
<body style="margin:0;padding:0;background:#f1f0f8">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f0f8">
    <tr><td align="center" style="padding:24px 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e1f2">
        <tr><td style="padding:22px 26px;background:#6d28d9;background-image:linear-gradient(120deg,#6d28d9,#a855f7)">
          <div style="font:700 19px/1.3 Arial,sans-serif;color:#ffffff">New message from your portfolio</div>
          <div style="font:13px/1.5 Arial,sans-serif;color:#ede9fe;margin-top:4px">${escapeHtml(formatDate(receivedAt))}</div>
        </td></tr>
        <tr><td style="padding:24px 26px 10px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row('Name', escapeHtml(name))}
            ${row('Email', `<a href="mailto:${escapeHtml(email)}" style="color:#6d28d9;text-decoration:none">${escapeHtml(email)}</a>`)}
            ${row('Subject', subject ? escapeHtml(subject) : '<span style="color:#8a90a8">(no subject)</span>')}
          </table>
        </td></tr>
        <tr><td style="padding:0 26px 24px">
          <div style="font:600 11px/1.4 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#7c3aed;margin-bottom:8px">Message</div>
          <div style="font:15px/1.65 Arial,sans-serif;color:#111527;background:#f8f7ff;border:1px solid #e9e5fb;border-radius:12px;padding:16px;white-space:pre-wrap;word-break:break-word">${escapeHtml(message)}</div>
        </td></tr>
        <tr><td style="padding:0 26px 26px">
          <a href="mailto:${escapeHtml(email)}?subject=${encodeURIComponent(`Re: ${subject || 'Your message'}`)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#6d28d9;color:#ffffff;font:600 14px Arial,sans-serif;text-decoration:none">Reply to ${escapeHtml(name)}</a>
          <div style="font:12px/1.5 Arial,sans-serif;color:#8a90a8;margin-top:14px">You can also just press Reply: it goes to ${escapeHtml(email)}.</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function renderText({ name, email, subject, message }, receivedAt) {
  return `New message from your portfolio (${formatDate(receivedAt)})\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject || '(no subject)'}\n\n${message}\n`;
}

/**
 * Emails a contact message to CONTACT_RECEIVER_EMAIL, with the visitor as Reply-To.
 * Returns 'sent', or 'disabled' when email is not configured; throws when sending fails.
 */
export async function sendContactNotification(contact, receivedAt = new Date()) {
  if (!emailProvider) return 'disabled';
  const subject = `New portfolio message from ${contact.name}${contact.subject ? `: ${contact.subject}` : ''}`;
  const text = renderText(contact, receivedAt);
  const html = renderHtml(contact, receivedAt);

  if (emailProvider === 'resend') {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: resendFrom, to: [receiver], reply_to: contact.email, subject, text, html }),
      signal: AbortSignal.timeout(15_000)
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw Object.assign(new Error(`Resend: ${body.message || res.statusText}`), { code: 'ERESEND', responseCode: res.status });
    }
    return 'sent';
  }

  await transporter.sendMail({
    from: { name: 'Portfolio Contact', address: user },
    to: receiver,
    replyTo: { name: contact.name, address: contact.email },
    subject,
    text,
    html
  });
  return 'sent';
}
