import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { saveContactMessage } from '../db.js';
import { describeError, sendContactNotification } from '../email.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// At most 5 messages per visitor (IP) every 15 minutes
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages. Please try again later.' }
});

// Text is stored as typed. Control characters are removed. Name, email and subject are single-line, which also
// keeps them safe to use in the notification's mail headers. HTML is escaped later, when the email is built.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const str = v => (typeof v === 'string' ? v : '');
const singleLine = v => str(v).replace(CONTROL, '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
const multiLine = v => str(v).replace(/\r\n?/g, '\n').replace(CONTROL, '').trim();

function validateContact(body) {
  const contact = {
    name: singleLine(body?.name),
    email: singleLine(body?.email).toLowerCase(),
    subject: singleLine(body?.subject),
    message: multiLine(body?.message)
  };
  if (!contact.name || !contact.email || !contact.message) return { error: 'Please fill in your name, email and message.' };
  if (contact.name.length < 2 || contact.name.length > 100) return { error: 'Name must be between 2 and 100 characters.' };
  if (!EMAIL_RE.test(contact.email) || contact.email.length > 254) return { error: 'Please enter a valid email address.' };
  if (contact.subject.length > 200) return { error: 'Subject must be 200 characters or fewer.' };
  if (contact.message.length < 10 || contact.message.length > 5000) return { error: 'Message must be between 10 and 5000 characters.' };
  return { contact };
}

// POST /api/contact: validate, save the message, then email a notification.
// The message is saved first; if the email fails the message is kept, and the response says so.
router.post('/', contactLimiter, async (req, res, next) => {
  // Honeypot: "website" is a hidden field people never see. Bots that fill every field get a normal-looking
  // success response, but nothing is saved or sent.
  if (str(req.body?.website).trim()) return res.status(201).json({ success: true, message: 'Message sent successfully!' });

  const { error, contact } = validateContact(req.body);
  if (error) return res.status(400).json({ success: false, message: error });

  let saved;
  try {
    saved = await saveContactMessage(contact);
  } catch (err) { return next(err); }

  let notification;
  try {
    notification = await sendContactNotification(contact, saved.createdAt);
  } catch (err) {
    notification = 'failed';
    console.error(`Contact message ${saved.id} saved, but the email notification failed: ${describeError(err)}`);
  }

  res.status(201).json({
    success: true,
    message: notification === 'failed'
      ? 'Message received! (The email notification could not be sent, but your message was saved.)'
      : 'Message sent successfully!',
    notification
  });
});

export default router;
