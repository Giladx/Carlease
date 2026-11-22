const crypto = require('node:crypto');
const { Resend } = require('resend');

const DEFAULT_OWNER_EMAIL = 'UnitedAutolease@gmail.com';
const OWNER_EMAILS = parseEmailList(process.env.OWNER_EMAILS || process.env.OWNER_EMAIL || DEFAULT_OWNER_EMAIL);
// This must be a sender address on a verified Resend domain in production.
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || process.env.FROM_EMAIL || '';

const ALLOWED_ORIGINS = [
    'https://unitedautolease.com',
    'https://www.unitedautolease.com',
    'http://localhost:3000'
];

// In-memory limiter: keep a reasonable network cap while giving each email address
// its own retry budget. Invalid, bot, and configuration requests are not counted.
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_IP_MAX = 20; // shared networks may have multiple legitimate applicants
const RATE_LIMIT_EMAIL_MAX = 5; // max retries for the same applicant per window

function isRateLimited(ip, email) {
    const now = Date.now();
    const buckets = [
        { key: `ip:${ip}`, max: RATE_LIMIT_IP_MAX }
    ];

    if (email) {
        const emailHash = crypto.createHash('sha256').update(email.toLowerCase()).digest('hex');
        buckets.push({ key: `email:${emailHash}`, max: RATE_LIMIT_EMAIL_MAX });
    }

    const entries = buckets.map(bucket => ({
        ...bucket,
        entry: getRateLimitEntry(bucket.key, now)
    }));
    const limited = entries.find(({ entry, max }) => entry.count >= max);

    if (limited) {
        return {
            limited: true,
            retryAfterSeconds: Math.max(1, Math.ceil((limited.entry.windowStart + RATE_LIMIT_WINDOW - now) / 1000))
        };
    }

    entries.forEach(({ entry }) => { entry.count++; });
    return { limited: false };
}

function getRateLimitEntry(key, now) {
    const current = rateLimitMap.get(key);
    if (!current || now - current.windowStart >= RATE_LIMIT_WINDOW) {
        if (rateLimitMap.size >= 1000) {
            for (const [storedKey, storedEntry] of rateLimitMap) {
                if (now - storedEntry.windowStart >= RATE_LIMIT_WINDOW) {
                    rateLimitMap.delete(storedKey);
                }
            }
        }
        const fresh = { windowStart: now, count: 0 };
        rateLimitMap.set(key, fresh);
        return fresh;
    }
    return current;
}

module.exports = async function handler(req, res) {
    const requestId = req.headers['x-vercel-id'] || `form-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const origin = req.headers.origin || '';
    const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const {
        subject,
        formType,
        customerEmail,
        customerName,
        customerMessage,
        fields,
        attachments = [],
        _honeypot,
        _formLoadedAt
    } = req.body;

    // Honeypot check: if the hidden field has a value, it's a bot
    if (_honeypot) {
        console.warn('Form rejected by honeypot', { requestId });
        return res.status(400).json({ error: 'Submission could not be verified', requestId });
    }

    // Do not report success when a submission is blocked by the anti-spam check.
    if (_formLoadedAt) {
        const elapsed = Date.now() - Number(_formLoadedAt);
        if (elapsed < 3000) {
            console.warn('Form rejected by submission-speed check', { requestId });
            return res.status(400).json({ error: 'Please take a moment and submit the form again', requestId });
        }
    }

    if (!subject || !formType) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!process.env.RESEND_API_KEY) {
        console.error('Email configuration error: RESEND_API_KEY is not set');
        return res.status(500).json({ error: 'Email service is not configured' });
    }

    if (!OWNER_EMAILS.length) {
        console.error('Email configuration error: no owner recipient configured');
        return res.status(500).json({ error: 'Application recipient is not configured' });
    }

    if (!FROM_EMAIL) {
        console.error('Email configuration error: FROM_EMAIL is not set');
        return res.status(500).json({ error: 'Email sender is not configured' });
    }

    const normalizedCustomerEmail = typeof customerEmail === 'string' ? customerEmail.trim() : '';
    const validCustomerEmail = isValidEmail(normalizedCustomerEmail);
    const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
    const rateLimit = isRateLimited(clientIp, validCustomerEmail ? normalizedCustomerEmail : '');
    if (rateLimit.limited) {
        res.setHeader('Retry-After', String(rateLimit.retryAfterSeconds));
        console.warn('Form rejected by rate limiter', {
            requestId,
            retryAfterSeconds: rateLimit.retryAfterSeconds
        });
        return res.status(429).json({
            error: 'Too many recent submissions. Please wait a few minutes and try again.',
            requestId,
            retryAfterSeconds: rateLimit.retryAfterSeconds
        });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    // Build base64 attachments for Resend
    const resendAttachments = attachments
        .filter(a => a && a.content && a.filename)
        .map(a => ({ filename: a.filename, content: a.content }));

    const ownerHtml = buildOwnerEmail(formType, customerName, customerEmail, customerMessage, fields);
    const confirmHtml = buildConfirmEmail(customerName, formType);

    // Email to owner. Do not proceed silently when Resend returns an API error.
    const ownerResult = await sendWithResend(resend, {
            from: FROM_EMAIL,
            to: OWNER_EMAILS,
            replyTo: validCustomerEmail ? normalizedCustomerEmail : undefined,
            subject: subject,
            html: ownerHtml,
            attachments: resendAttachments
        }, { requestId, kind: 'owner' });

    if (!ownerResult.ok) {
        return res.status(502).json({
            error: 'Application could not be delivered to the leasing team',
            requestId
        });
    }

    // Confirmation email to customer. The application is already delivered to the
    // owner, so a confirmation failure must not make the customer retry and create
    // duplicate applications.
    let confirmationSent = false;
    if (normalizedCustomerEmail && validCustomerEmail) {
        const confirmationResult = await sendWithResend(resend, {
                from: FROM_EMAIL,
                to: [normalizedCustomerEmail],
                subject: `We received your ${formType} – United Auto Lease`,
                html: confirmHtml
            }, { requestId, kind: 'customer' });

        confirmationSent = confirmationResult.ok;
        if (!confirmationResult.ok) {
            console.warn('Application owner notification succeeded but customer confirmation failed', {
                requestId,
                ownerEmailId: ownerResult.id
            });
        }
    } else if (normalizedCustomerEmail) {
        console.warn('Customer confirmation skipped because the submitted email is invalid', { requestId });
    }

    return res.status(200).json({
        success: true,
        ownerNotificationSent: true,
        confirmationSent,
        requestId
    });
};

async function sendWithResend(resend, payload, { requestId, kind }) {
    try {
        const result = await resend.emails.send(payload);
        if (result?.error) {
            const details = getResendErrorDetails(result.error);
            console.error('Resend rejected email', { requestId, kind, ...details });
            return { ok: false, ...details };
        }

        const id = result?.data?.id;
        if (!id) {
            console.error('Resend returned no email ID', { requestId, kind });
            return { ok: false, name: 'missing_email_id', message: 'Resend returned no email ID' };
        }

        console.info('Resend accepted email', { requestId, kind, emailId: id });
        return { ok: true, id };
    } catch (error) {
        const details = getResendErrorDetails(error);
        console.error('Resend request failed', { requestId, kind, ...details });
        return { ok: false, ...details };
    }
}

function getResendErrorDetails(error) {
    return {
        name: error?.name || 'resend_error',
        message: error?.message || error?.error || String(error),
        statusCode: error?.statusCode
    };
}

function isValidEmail(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function parseEmailList(value) {
    return String(value || '')
        .split(',')
        .map(email => email.trim())
        .filter(Boolean);
}

function buildOwnerEmail(formType, customerName, customerEmail, customerMessage, fields) {
    const rows = Object.entries(fields || {})
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `
            <tr>
                <td style="padding:8px 12px;border:1px solid #dde3ea;background:#f7f9fc;font-weight:600;white-space:nowrap;color:#374151;">${escapeHtml(camelToLabel(k))}</td>
                <td style="padding:8px 12px;border:1px solid #dde3ea;color:#111827;">${escapeHtml(String(v))}</td>
            </tr>`)
        .join('');

    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0">
  <tr><td align="center" style="padding:30px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

      <!-- Header -->
      <tr><td style="background:#0a2540;padding:28px 32px;text-align:center;">
        <h1 style="margin:0;color:#fff;font-size:22px;">United Auto Lease</h1>
        <p style="margin:6px 0 0;color:#90caf9;font-size:15px;">New ${escapeHtml(formType)}</p>
      </td></tr>

      <!-- Summary -->
      <tr><td style="padding:24px 32px 16px;">
        <table cellpadding="0" cellspacing="0" style="width:100%;background:#f0f7ff;border-radius:8px;padding:16px;">
          <tr>
            <td style="font-size:14px;color:#374151;padding:4px 0;"><strong>Name:</strong> ${escapeHtml(customerName || 'N/A')}</td>
          </tr>
          <tr>
            <td style="font-size:14px;color:#374151;padding:4px 0;"><strong>Email:</strong> ${escapeHtml(customerEmail || 'N/A')}</td>
          </tr>
          ${customerMessage ? `<tr><td style="font-size:14px;color:#374151;padding:4px 0;"><strong>Message:</strong> ${escapeHtml(customerMessage)}</td></tr>` : ''}
        </table>
      </td></tr>

      <!-- Fields table -->
      <tr><td style="padding:8px 32px 32px;">
        <h3 style="margin:0 0 12px;color:#0a2540;font-size:16px;">Form Details</h3>
        <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px;">
          ${rows}
        </table>
      </td></tr>

      <!-- Footer -->
      <tr><td style="background:#f7f9fc;padding:16px 32px;text-align:center;">
        <p style="margin:0;font-size:12px;color:#9ca3af;">United Auto Lease &bull; (305) 724-5534 &bull; unitedautolease.com</p>
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function buildConfirmEmail(customerName, formType) {
    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0">
  <tr><td align="center" style="padding:30px 20px;">
    <table width="580" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

      <!-- Header -->
      <tr><td style="background:#0a2540;padding:28px 32px;text-align:center;">
        <h1 style="margin:0;color:#fff;font-size:22px;">United Auto Lease</h1>
      </td></tr>

      <!-- Body -->
      <tr><td style="padding:32px;">
        <h2 style="margin:0 0 16px;color:#0a2540;font-size:20px;">We received your application!</h2>
        <p style="margin:0 0 12px;color:#374151;font-size:15px;line-height:1.6;">Hi ${escapeHtml(customerName || 'there')},</p>
        <p style="margin:0 0 12px;color:#374151;font-size:15px;line-height:1.6;">
            Thank you for submitting your <strong>${escapeHtml(formType)}</strong> with United Auto Lease.
            Our team will review your information and contact you within <strong>24 hours</strong>.
        </p>
        <p style="margin:0 0 24px;color:#374151;font-size:15px;line-height:1.6;">
            Need immediate assistance? Call us at <a href="tel:3057245534" style="color:#0077cc;font-weight:600;">(305) 724-5534</a>.
        </p>
        <p style="margin:0;color:#374151;font-size:15px;">Best regards,<br><strong>United Auto Lease Team</strong></p>
      </td></tr>

      <!-- Footer -->
      <tr><td style="background:#f7f9fc;padding:16px 32px;text-align:center;">
        <p style="margin:0;font-size:12px;color:#9ca3af;">United Auto Lease &bull; (305) 724-5534 &bull; unitedautolease.com</p>
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function camelToLabel(key) {
    return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, s => s.toUpperCase())
        .trim();
}
