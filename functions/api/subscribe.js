// POST /api/subscribe  { email, name?, blogs, essays, consent, source?, website(honeypot) }
import { json, clean, who, token, sameOrigin } from '../../lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  let b;
  try {
    if (+request.headers.get('content-length') > 3000) return json({ ok: false }, 413);
    b = await request.json();
  } catch { return json({ ok: false }, 400); }
  if (b.website) return json({ ok: true }); // honeypot: bots fill it, pretend success
  const email = clean(b.email, 254).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !b.consent) return json({ ok: false, error: 'invalid' }, 400);
  const blogs = b.blogs ? 1 : 0, essays = b.essays ? 1 : 0;
  if (!blogs && !essays) return json({ ok: false, error: 'topics' }, 400);
  try {
    const ip = await who(request, env, 'sub');
    const rl = await env.DB.prepare("SELECT COUNT(*) AS c FROM subscribers WHERE ip_hash=? AND created_at > datetime('now','-1 hour')").bind(ip).first();
    if ((rl?.c || 0) >= 5) return json({ ok: false, error: 'rate' }, 429);
    // Same answer whether the email is new or already there, so nobody can use this to check who is subscribed.
    await env.DB.prepare(
      `INSERT INTO subscribers (email,name,blogs,essays,source,token,ip_hash) VALUES (?,?,?,?,?,?,?)
       ON CONFLICT(email) DO UPDATE SET
         name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE subscribers.name END,
         blogs = excluded.blogs, essays = excluded.essays, status = 'active', updated_at = CURRENT_TIMESTAMP`
    ).bind(email, clean(b.name, 80), blogs, essays, clean(b.source, 60), token(), ip).run();
    return json({ ok: true });
  } catch { return json({ ok: false }, 500); }
}
