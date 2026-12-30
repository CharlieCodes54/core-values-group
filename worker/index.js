const PAGE_ORIGIN = 'https://charliecodes54.github.io';
const FIELDS = ['name', 'page', 'sent', 'share_who', 'share_plan',
  ...[1, 2, 3, 4, 5].flatMap(n => ['value' + n, 'why' + n, 'action' + n])];
const MAX_BYTES = 50000;

const reply = (status, text) => new Response(text, {
  status,
  headers: { 'Access-Control-Allow-Origin': PAGE_ORIGIN, 'Cache-Control': 'no-store' },
});

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return reply(405, 'Method not allowed');
    if (request.headers.get('Origin') !== PAGE_ORIGIN) return reply(403, 'Forbidden');

    // A whole group can share one Wi-Fi address, so keep the per-address limit in wrangler.toml above group size.
    const { success } = await env.SUBMIT_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return reply(429, 'Too many submissions, try again in a minute');

    if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return reply(413, 'Too large');
    const body = await request.text();
    if (body.length > MAX_BYTES) return reply(413, 'Too large');

    const sent = new URLSearchParams(body);
    const out = new URLSearchParams();
    for (const f of FIELDS) if (sent.has(f)) out.set(f, sent.get(f));
    if (!(out.get('name') || '').trim()) return reply(400, 'Name is required');
    if (![1, 2, 3].some(n => (out.get('value' + n) || '').trim())) return reply(400, 'Values are required');

    if (!env.ZAPIER_HOOK_URL) return reply(503, 'Not configured');
    try {
      const res = await fetch(env.ZAPIER_HOOK_URL, { method: 'POST', body: out });
      return res.ok ? reply(200, 'ok') : reply(502, 'Could not deliver');
    } catch {
      return reply(502, 'Could not deliver');
    }
  },
};
