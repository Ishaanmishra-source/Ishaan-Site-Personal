// POST /api/unsubscribe  { token }   (the token is in each subscriber's private unsubscribe link)
import { json, sameOrigin } from '../../lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  let b; try { b = await request.json(); } catch { return json({ ok: false }, 400); }
  const t = String(b.token || '');
  if (!/^[a-f0-9]{16,64}$/.test(t)) return json({ ok: false }, 400);
  try {
    const r = await env.DB.prepare("UPDATE subscribers SET status='unsubscribed', blogs=0, essays=0, updated_at=CURRENT_TIMESTAMP WHERE token=?").bind(t).run();
    return r.meta.changes ? json({ ok: true }) : json({ ok: false, error: 'not_found' }, 404);
  } catch { return json({ ok: false }, 500); }
}
