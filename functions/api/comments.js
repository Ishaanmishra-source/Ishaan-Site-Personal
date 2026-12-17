// GET  /api/comments?slug=...                  -> { comments: [{name, body, created_at}] }
// POST /api/comments { slug, name, body, website(honeypot) }
import { json, clean, who, isSlug, sameOrigin, postExists } from '../../lib/util.js';

export async function onRequestGet({ request, env }) {
  const slug = new URL(request.url).searchParams.get('slug');
  if (!isSlug(slug)) return json({ ok: false }, 400);
  try {
    const r = await env.DB.prepare('SELECT name, body, created_at FROM comments WHERE slug=? AND hidden=0 ORDER BY id ASC LIMIT 300').bind(slug).all();
    return json({ comments: r.results || [] });
  } catch { return json({ comments: [] }); }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  let b;
  try {
    if (+request.headers.get('content-length') > 6000) return json({ ok: false }, 413);
    b = await request.json();
  } catch { return json({ ok: false }, 400); }
  if (b.website) return json({ ok: true }); // honeypot
  const slug = b.slug, name = clean(b.name, 60), body = clean(b.body, 1500);
  if (!isSlug(slug) || name.length < 1 || body.length < 2) return json({ ok: false, error: 'invalid' }, 400);
  if (/https?:\/\/|www\./i.test(body + ' ' + name)) return json({ ok: false, error: 'links' }, 400); // cheap spam filter
  try {
    if (!(await postExists(env, request, slug))) return json({ ok: false, error: 'unknown_post' }, 404);
    const voter = await who(request, env, 'comment');
    const rl = await env.DB.prepare("SELECT COUNT(*) AS c FROM comments WHERE voter=? AND created_at > datetime('now','-10 minutes')").bind(voter).first();
    if ((rl?.c || 0) >= 3) return json({ ok: false, error: 'rate' }, 429);
    await env.DB.prepare('INSERT INTO comments (slug,name,body,voter) VALUES (?,?,?,?)').bind(slug, name, body, voter).run();
    return json({ ok: true });
  } catch { return json({ ok: false }, 500); }
}
