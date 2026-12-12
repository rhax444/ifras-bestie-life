// Wishing Garden: receives Ifra's three wishes and delivers them to the recipient by email.
// Shared by the Vercel function (api/wishes.js) and the local dev server (vite.config.js).
//
// Configure ONE delivery method through environment variables (never commit them):
//   WISHES_TO_EMAIL        address that receives the wishes (required)
//   WISHES_FROM_EMAIL      sender address (required)
//   Option A, Resend:      RESEND_API_KEY
//   Option B, SMTP:        SMTP_HOST, SMTP_PORT (default 465), SMTP_USER, SMTP_PASS
//
// Nothing is ever returned to the browser except a status, so other players can't read the wishes.

const MAX_LEN = 1000
const ID_RE = /^[A-Za-z0-9-]{8,64}$/
const LABELS = ['Something for yourself', 'Something for your future', 'Something for your heart']
const PROMPTS = [
  "What is one thing you've always wanted to experience?",
  'If everything went your way, what would your life look like?',
  "What's one thing that would make you genuinely happy right now?",
]

// Best-effort guards that live as long as the server instance does.
const delivered = new Map() // id -> sentAt
const recent = new Map() // ip -> [timestamps]

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function rateLimited(ip) {
  const now = Date.now()
  const list = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  list.push(now)
  recent.set(ip, list)
  return list.length > 5
}

export function deliveryConfig(env) {
  const to = env.WISHES_TO_EMAIL, from = env.WISHES_FROM_EMAIL
  if (!to || !from) return null
  if (env.RESEND_API_KEY) return { kind: 'resend', to, from, key: env.RESEND_API_KEY }
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    return { kind: 'smtp', to, from, host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 465), user: env.SMTP_USER, pass: env.SMTP_PASS }
  }
  return null
}

function buildEmail(wishes, sentAt) {
  const date = new Date(sentAt).toUTCString()
  const subject = "🌷 Ifra's three birthday wishes"
  const text = [
    "Ifra sent her three birthday wishes from the Wishing Garden.",
    `Submitted: ${date}`,
    '',
    ...wishes.flatMap((w, i) => [`Wish ${i + 1}: ${LABELS[i]}`, PROMPTS[i], w, '']),
  ].join('\n')
  const html = `<div style="font-family:Georgia,serif;max-width:560px;margin:auto;padding:24px;background:#fffaf3;border-radius:16px;color:#4a3b5c">
  <h2 style="color:#e5739d;margin-top:0">🌷 Ifra's three birthday wishes</h2>
  <p style="color:#8f74d6;font-size:13px">Submitted ${escapeHtml(date)}</p>
  ${wishes.map((w, i) => `<div style="margin:18px 0;padding:14px 16px;background:#fff;border-radius:12px;border-left:4px solid ${['#ff9cc2', '#c8b6f2', '#ffd36b'][i]}">
    <div style="font-weight:bold">Wish ${i + 1}: ${LABELS[i]}</div>
    <div style="font-size:13px;color:#8f74d6;margin:2px 0 8px">${escapeHtml(PROMPTS[i])}</div>
    <div style="white-space:pre-wrap;font-size:16px;line-height:1.5">${escapeHtml(w)}</div>
  </div>`).join('')}
</div>`
  return { subject, text, html }
}

async function sendEmail(cfg, id, mail) {
  if (cfg.kind === 'resend') {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `ifra-wishes-${id}` },
      body: JSON.stringify({ from: cfg.from, to: [cfg.to], subject: mail.subject, text: mail.text, html: mail.html }),
    })
    if (r.status === 409) return 'duplicate' // this id was already delivered
    if (!r.ok) throw new Error(`Resend responded ${r.status}: ${(await r.text()).slice(0, 300)}`)
    return 'sent'
  }
  const { default: nodemailer } = await import('nodemailer')
  const transport = nodemailer.createTransport({ host: cfg.host, port: cfg.port, secure: cfg.port === 465, auth: { user: cfg.user, pass: cfg.pass } })
  await transport.sendMail({ from: cfg.from, to: cfg.to, subject: mail.subject, text: mail.text, html: mail.html, messageId: `<ifra-wishes-${id}@wishing-garden>` })
  return 'sent'
}

// Returns { status, body } so each host can write the response its own way.
export async function handleWishes({ method, body, env, ip = 'unknown' }) {
  if (method !== 'POST') return { status: 405, body: { error: 'method_not_allowed' } }

  let data = body
  if (typeof data === 'string') { try { data = JSON.parse(data) } catch { data = null } }
  const id = data?.id
  const wishes = Array.isArray(data?.wishes) ? data.wishes.map((w) => (typeof w === 'string' ? w.trim() : '')) : []
  if (!ID_RE.test(id || '') || wishes.length !== 3 || wishes.some((w) => !w || w.length > MAX_LEN)) {
    return { status: 400, body: { error: 'invalid' } }
  }

  if (delivered.has(id)) return { status: 409, body: { error: 'duplicate', sentAt: delivered.get(id) } }

  const cfg = deliveryConfig(env)
  if (!cfg) {
    console.warn('[wishes] Delivery is not configured: set WISHES_TO_EMAIL, WISHES_FROM_EMAIL and RESEND_API_KEY or SMTP_*')
    return { status: 503, body: { error: 'not_configured' } }
  }
  if (rateLimited(ip)) return { status: 429, body: { error: 'rate_limited' } }

  const sentAt = new Date().toISOString()
  try {
    const result = await sendEmail(cfg, id, buildEmail(wishes, sentAt))
    delivered.set(id, sentAt)
    if (result === 'duplicate') return { status: 409, body: { error: 'duplicate', sentAt } }
    return { status: 200, body: { ok: true, sentAt } }
  } catch (err) {
    // log the reason for the developer, never the wishes themselves
    console.error('[wishes] Delivery failed:', err.message)
    return { status: 502, body: { error: 'delivery_failed' } }
  }
}
