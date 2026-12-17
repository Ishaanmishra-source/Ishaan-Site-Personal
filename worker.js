// Entry point for Cloudflare WORKERS hosting (wrangler.jsonc points at this file).
// It does what the Pages "functions/" folder does on Pages: routes /api/* to the handlers in functions/api,
// and wraps every page with the look-settings middleware. Nothing to edit here.
import * as look from './functions/_middleware.js';
import * as subscribe from './functions/api/subscribe.js';
import * as unsubscribe from './functions/api/unsubscribe.js';
import * as react from './functions/api/react.js';
import * as comments from './functions/api/comments.js';
import * as admin from './functions/api/admin.js';
import * as waitlist from './functions/api/waitlist.js';

const API = { '/api/subscribe': subscribe, '/api/unsubscribe': unsubscribe, '/api/react': react, '/api/comments': comments, '/api/admin': admin, '/api/waitlist': waitlist };

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname.replace(/\/+$/, '');
    if (path.startsWith('/api/')) {
      const mod = API[path];
      if (!mod) return new Response(JSON.stringify({ error: 'not found' }), { status: 404, headers: { 'content-type': 'application/json' } });
      const m = request.method.toUpperCase();
      const name = 'onRequest' + m.charAt(0) + m.slice(1).toLowerCase();
      const fn = mod[name] || (m === 'HEAD' ? mod.onRequestGet : null) || mod.onRequest;
      if (!fn) return new Response(JSON.stringify({ error: 'method not allowed' }), { status: 405, headers: { 'content-type': 'application/json' } });
      return fn({ request, env, ctx, params: {} });
    }
    return look.onRequest({ request, env, next: () => env.ASSETS.fetch(request) });
  },
};
