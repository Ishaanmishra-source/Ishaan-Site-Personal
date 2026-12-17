// Private admin API. Every call needs the header  Authorization: Bearer <ADMIN_TOKEN>
// GET  /api/admin?view=overview|subscribers|comments|waitlist
// POST /api/admin { action: hide_comment|show_comment|delete_comment|delete_subscriber, id }
//                 { action: set_setting, key: palette|switcher, value } | { action: reset_settings }
import { json, adminStatus } from '../../lib/util.js';

export async function onRequest({ request, env }) {
  const st = adminStatus(request, env);
  if (st !== 200) return json({ ok: false }, st);
  const db = env.DB;
  try {
    if (request.method === 'GET') {
      const view = new URL(request.url).searchParams.get('view');
      if (view === 'overview') {
        const n = async (sql) => (await db.prepare(sql).first())?.c || 0;
        let waitlist = 0; try { waitlist = await n('SELECT COUNT(*) AS c FROM waitlist'); } catch {}
        const posts = (await db.prepare(
          `SELECT slug, SUM(l) AS likes, SUM(d) AS dislikes, SUM(c) AS comments FROM (
             SELECT slug, SUM(value=1) AS l, SUM(value=-1) AS d, 0 AS c FROM reactions GROUP BY slug
             UNION ALL SELECT slug, 0, 0, COUNT(*) FROM comments WHERE hidden=0 GROUP BY slug
           ) GROUP BY slug ORDER BY slug`).all()).results || [];
        return json({
          subscribers: await n("SELECT COUNT(*) AS c FROM subscribers WHERE status='active'"),
          blogs: await n("SELECT COUNT(*) AS c FROM subscribers WHERE status='active' AND blogs=1"),
          essays: await n("SELECT COUNT(*) AS c FROM subscribers WHERE status='active' AND essays=1"),
          comments: await n('SELECT COUNT(*) AS c FROM comments WHERE hidden=0'), waitlist, posts,
        });
      }
      if (view === 'subscribers') return json({ rows: (await db.prepare('SELECT id,email,name,blogs,essays,source,status,token,created_at FROM subscribers ORDER BY id DESC LIMIT 5000').all()).results || [] });
      if (view === 'comments') return json({ rows: (await db.prepare('SELECT id,slug,name,body,hidden,created_at FROM comments ORDER BY id DESC LIMIT 300').all()).results || [] });
      if (view === 'settings') { const o = {}; for (const x of (await db.prepare('SELECT key, value FROM settings').all()).results || []) o[x.key] = x.value; return json(o); }
      if (view === 'waitlist') return json({ rows: (await db.prepare('SELECT id,name,contact_type,contact_value,other_app,design,price,created_at FROM waitlist ORDER BY id ASC').all()).results || [] });
      return json({ ok: false }, 400);
    }
    if (request.method === 'POST') {
      const b = await request.json();
      if (b.action === 'set_setting') {
        const ok = (b.key === 'palette' && /^[a-z0-9-]{1,40}$/.test(b.value || '')) || (b.key === 'switcher' && (b.value === '0' || b.value === '1'));
        if (!ok) return json({ ok: false }, 400);
        await db.prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(b.key, b.value).run();
        return json({ ok: true });
      }
      if (b.action === 'reset_settings') { await db.prepare('DELETE FROM settings').run(); return json({ ok: true }); }
      const id = Number(b.id);
      if (!Number.isInteger(id)) return json({ ok: false }, 400);
      const sql = {
        hide_comment: 'UPDATE comments SET hidden=1 WHERE id=?', show_comment: 'UPDATE comments SET hidden=0 WHERE id=?',
        delete_comment: 'DELETE FROM comments WHERE id=?', delete_subscriber: 'DELETE FROM subscribers WHERE id=?',
      }[b.action];
      if (!sql) return json({ ok: false }, 400);
      await db.prepare(sql).bind(id).run();
      return json({ ok: true });
    }
    return json({ ok: false }, 405);
  } catch (e) { return json({ ok: false, error: 'db' }, 500); }
}
