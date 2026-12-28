import crypto from 'node:crypto';
import { Resend } from 'resend';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const OWNER_EMAILS = parseEmailList(process.env.OWNER_EMAILS || process.env.OWNER_EMAIL || 'UnitedAutolease@gmail.com');
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || process.env.FROM_EMAIL || 'United Auto Lease <onboarding@resend.dev>';
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const RATE_LIMIT_IP_MAX = 20;
const RATE_LIMIT_EMAIL_MAX = 5;

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

export async function POST(request) {
  const requestId = request.headers.get('x-vercel-id') || `next-form-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body', requestId }, { status: 400 });
  }

  const { subject, formType, customerEmail, customerName, customerMessage, fields, attachments = [], _honeypot } = body;
  if (_honeypot) {
    console.warn('Form rejected by honeypot', { requestId });
    return Response.json({ error: 'Submission could not be verified', requestId }, { status: 400 });
  }
  if (!subject || !formType) return Response.json({ error: 'Missing required fields', requestId }, { status: 400 });
  if (!isValidEmail(customerEmail)) return Response.json({ error: 'A valid customer email is required', requestId }, { status: 400 });
  if (!process.env.RESEND_API_KEY) {
    console.error('Email configuration error: RESEND_API_KEY is not set', { requestId });
    return Response.json({ error: 'Email service is not configured', requestId }, { status: 500 });
  }
  if (isRateLimited(request, customerEmail)) {
    return Response.json({ error: 'Too many recent submissions. Please wait and try again.', requestId }, { status: 429 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const resendAttachments = Array.isArray(attachments)
    ? attachments.filter((item) => item?.content && item?.filename).map((item) => ({ filename: item.filename, content: item.content }))
    : [];
  const normalizedEmail = customerEmail.trim();
  const ownerPayload = {
    from: FROM_EMAIL, to: OWNER_EMAILS, replyTo: normalizedEmail, subject,
    html: buildEmail(formType, customerName, normalizedEmail, customerMessage, fields, 'New application') , attachments: resendAttachments
  };
  const customerPayload = {
    from: FROM_EMAIL, to: [normalizedEmail], subject: `We received your ${formType} – United Auto Lease`,
    html: buildEmail(formType, customerName, normalizedEmail, '', {}, 'We received your application'), attachments: resendAttachments
  };
  const [owner, customer] = await Promise.all([sendEmail(resend, ownerPayload, requestId, 'owner'), sendEmail(resend, customerPayload, requestId, 'customer')]);

  if (!owner.ok || !customer.ok) {
    console.error('Application delivery incomplete', { requestId, ownerNotificationSent: owner.ok, confirmationSent: customer.ok });
    return Response.json({ success: false, ownerNotificationSent: owner.ok, confirmationSent: customer.ok, requestId, error: 'One or more application emails could not be delivered' }, { status: 502 });
  }
  return Response.json({ success: true, ownerNotificationSent: true, confirmationSent: true, requestId });
}

function isRateLimited(request, email) {
  const now = Date.now();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const keys = [[`ip:${ip}`, RATE_LIMIT_IP_MAX], [`email:${crypto.createHash('sha256').update(email.toLowerCase()).digest('hex')}`, RATE_LIMIT_EMAIL_MAX]];
  const entries = keys.map(([key, max]) => {
    const current = rateLimitMap.get(key);
    const entry = !current || now - current.windowStart >= RATE_LIMIT_WINDOW ? { windowStart: now, count: 0 } : current;
    rateLimitMap.set(key, entry);
    return { entry, max };
  });
  if (entries.some(({ entry, max }) => entry.count >= max)) return true;
  entries.forEach(({ entry }) => { entry.count += 1; });
  return false;
}

async function sendEmail(resend, payload, requestId, kind) {
  try {
    const result = await resend.emails.send(payload);
    if (result?.error) {
      console.error('Resend rejected email', { requestId, kind, message: result.error.message || String(result.error) });
      return { ok: false };
    }
    console.info('Resend accepted email', { requestId, kind, emailId: result?.data?.id });
    return { ok: Boolean(result?.data?.id) };
  } catch (error) {
    console.error('Resend request failed', { requestId, kind, message: error.message });
    return { ok: false };
  }
}

function buildEmail(formType, customerName, customerEmail, customerMessage, fields, heading) {
  const rows = Object.entries(fields || {}).filter(([, value]) => value !== '' && value !== undefined && value !== null).map(([key, value]) => `<tr><td>${escapeHtml(key)}</td><td>${escapeHtml(value)}</td></tr>`).join('');
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#071827"><h2>${escapeHtml(heading)}</h2><p><strong>Type:</strong> ${escapeHtml(formType)}</p><p><strong>Name:</strong> ${escapeHtml(customerName || 'N/A')}</p><p><strong>Email:</strong> ${escapeHtml(customerEmail)}</p>${customerMessage ? `<p><strong>Message:</strong> ${escapeHtml(customerMessage)}</p>` : ''}<table cellpadding="8" cellspacing="0" border="1" style="border-collapse:collapse">${rows}</table><p>United Auto Lease · (305) 724-5534</p></body></html>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
}

function parseEmailList(value) { return String(value).split(',').map((email) => email.trim()).filter(Boolean); }
function isValidEmail(value) { return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()); }
