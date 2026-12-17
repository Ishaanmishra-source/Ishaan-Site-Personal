// Small helpers shared by the Pages Functions in functions/api/*
export const json = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

// strip control characters (keeps newlines) and trim to a length
export const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, n);

export async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Anonymous, salted fingerprint of the visitor. Only this hash is stored, never the IP itself.
export async function who(request, env, scope = '') {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const ua = request.headers.get('user-agent') || '';
  return (await sha(`${ip}|${ua}|${env.SALT || 'change-me'}|${scope}`)).slice(0, 32);
}

export const token = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const isSlug = (s) => /^[a-z0-9][a-z0-9-]{0,79}$/.test(s || '');

// Only accept POSTs that come from our own pages
export function sameOrigin(request) {
  const o = request.headers.get('origin');
  if (!o) return true; // non-browser tools; harmless, the data is validated anyway
  try { return new URL(o).host === new URL(request.url).host; } catch { return false; }
}

// Does /blog/<slug> exist as a built page? Stops people filling the database with made-up slugs.
export async function postExists(env, request, slug) {
  if (!env.ASSETS) return true;
  try {
    const r = await env.ASSETS.fetch(new Request(new URL(`/blog/${slug}`, request.url), { method: 'GET' }));
    return r.status === 200;
  } catch { return true; }
}

export function safeEq(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
// 200 ok, 401 wrong token, 503 ADMIN_TOKEN secret not configured
export function adminStatus(request, env) {
  if (!env.ADMIN_TOKEN) return 503;
  return safeEq(request.headers.get('authorization') || '', 'Bearer ' + env.ADMIN_TOKEN) ? 200 : 401;
}
