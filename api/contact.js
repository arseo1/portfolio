// Vercel function: receives the contact form and emails it to you through Gmail SMTP.
// Set these in Vercel > Project > Settings > Environment Variables, then redeploy:
//   SMTP_USER  your Gmail address, which sends the email
//   SMTP_PASS  a Gmail app password (Google Account > Security > App passwords), not your normal password
//   MAIL_TO    where enquiries arrive; defaults to SMTP_USER
import nodemailer from 'nodemailer';

const limits = { name: 120, email: 200, website: 300, service: 80, contract: 40, budget: 40, message: 5000 };
const clean = (v, max) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const { SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
  // 503 tells the page to fall back to the visitor's email app.
  if (!SMTP_USER || !SMTP_PASS) return res.status(503).json({ ok: false, error: 'not-configured' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (body.botcheck) return res.status(200).json({ ok: true });
  const d = {};
  for (const [k, max] of Object.entries(limits)) d[k] = k === 'message' ? String(body.message ?? '').trim().slice(0, max) : clean(body[k], max);
  if (!d.name || !d.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return res.status(400).json({ ok: false, error: 'invalid' });

  const rows = [['Name', d.name], ['Email', d.email], ['Website', d.website || 'none given'], ['Service', d.service || 'not chosen'], ['Contract', d.contract || 'not chosen'], ['Budget', d.budget || 'not chosen']];
  const text = `${d.message}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#17130b">
    <h2 style="margin:0 0 12px">New enquiry from ${esc(d.name)}</h2>
    <table style="border-collapse:collapse;margin-bottom:16px">${rows.map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#7d5710;font-weight:bold">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join('')}</table>
    <p style="white-space:pre-wrap;padding:14px;background:#f8f3e8;border-left:3px solid #c99a4c">${esc(d.message)}</p></div>`;

  try {
    const mail = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: SMTP_USER, pass: SMTP_PASS } });
    await mail.sendMail({
      from: `"AR Digital website" <${SMTP_USER}>`,
      to: MAIL_TO || SMTP_USER,
      replyTo: `"${d.name.replace(/"/g, '')}" <${d.email}>`,
      subject: `Project enquiry from ${d.name}${d.contract && d.contract !== 'Not sure' ? ` (${d.contract} contract)` : ''}`,
      text,
      html,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact mail failed', err);
    return res.status(500).json({ ok: false, error: 'send-failed' });
  }
}
