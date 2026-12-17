// Runs on every page (not on /assets or /media, see dist/_routes.json).
// Reads the two look settings the admin can change (default palette, visitor picker on/off) from D1
// and writes them onto the <html> tag, so the right colours show from the very first paint.
let cache = { t: 0, v: null };

async function settings(env) {
  if (!env.DB) return {};
  const now = Date.now();
  if (cache.v && now - cache.t < 30000) return cache.v; // look-ups are cached for 30 s per server
  try {
    const r = await env.DB.prepare('SELECT key, value FROM settings').all();
    const o = {};
    for (const x of r.results || []) o[x.key] = x.value;
    cache = { t: now, v: o };
    return o;
  } catch {
    return cache.v || {}; // database or table missing: just use the build defaults
  }
}

export async function onRequest({ request, env, next }) {
  const res = await next();
  if (request.method !== 'GET' || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const s = await settings(env);
  const pal = /^[a-z0-9-]{1,40}$/.test(s.palette || '') ? s.palette : '';
  const sw = s.switcher === '0' || s.switcher === '1' ? s.switcher : '';
  if (!pal && !sw) return res;
  return new HTMLRewriter().on('html', {
    element(e) {
      if (pal) { e.setAttribute('data-theme', pal); e.setAttribute('data-default-theme', pal); }
      if (sw) e.setAttribute('data-switcher', sw);
    },
  }).transform(res);
}
