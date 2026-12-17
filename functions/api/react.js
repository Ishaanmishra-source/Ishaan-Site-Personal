// GET  /api/react?slug=...            -> { likes, dislikes, mine }
// POST /api/react { slug, value }     value: 1 like, -1 dislike, 0 remove. One reaction per visitor per post.
import { json, who, isSlug, sameOrigin, postExists } from '../../lib/util.js';

async function counts(env, slug, voter) {
  const r = await env.DB.prepare('SELECT SUM(value=1) AS likes, SUM(value=-1) AS dislikes FROM reactions WHERE slug=?').bind(slug).first();
  const m = await env.DB.prepare('SELECT value FROM reactions WHERE slug=? AND voter=?').bind(slug, voter).first();
  return { likes: r?.likes || 0, dislikes: r?.dislikes || 0, mine: m?.value || 0 };
}

export async function onRequestGet({ request, env }) {
  const slug = new URL(request.url).searchParams.get('slug');
  if (!isSlug(slug)) return json({ ok: false }, 400);
  try { return json(await counts(env, slug, await who(request, env, 'react'))); } catch { return json({ likes: 0, dislikes: 0, mine: 0 }); }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  let b; try { b = await request.json(); } catch { return json({ ok: false }, 400); }
  const slug = b.slug, value = Number(b.value);
  if (!isSlug(slug) || ![1, -1, 0].includes(value)) return json({ ok: false }, 400);
  try {
    if (!(await postExists(env, request, slug))) return json({ ok: false, error: 'unknown_post' }, 404);
    const voter = await who(request, env, 'react');
    if (value === 0) await env.DB.prepare('DELETE FROM reactions WHERE slug=? AND voter=?').bind(slug, voter).run();
    else await env.DB.prepare('INSERT INTO reactions (slug,voter,value) VALUES (?,?,?) ON CONFLICT(slug,voter) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP').bind(slug, voter, value).run();
    return json(await counts(env, slug, voter));
  } catch { return json({ ok: false }, 500); }
}
