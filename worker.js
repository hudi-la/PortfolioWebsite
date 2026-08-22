// hudiworks.com — static assets + a tiny API for the workshop application form.
// POST /api/apply           stores one application in the APPLICATIONS KV namespace
// GET  /api/applications    lists them; requires ?key=<ADMIN_KEY> (a Worker secret)
// Everything else falls through to the static assets.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/apply' && request.method === 'POST') {
      let data;
      try { data = await request.json(); } catch { return new Response('bad request', { status: 400 }); }
      if (JSON.stringify(data).length > 20000) return new Response('too large', { status: 413 });
      const ts = new Date().toISOString();
      const key = `app:${ts}:${crypto.randomUUID().slice(0, 8)}`;
      await env.APPLICATIONS.put(key, JSON.stringify({ ...data, received: ts }));
      return Response.json({ ok: true });
    }

    if (url.pathname === '/api/applications' && request.method === 'GET') {
      if (!env.ADMIN_KEY || url.searchParams.get('key') !== env.ADMIN_KEY) {
        return new Response('not found', { status: 404 });
      }
      const list = await env.APPLICATIONS.list({ prefix: 'app:' });
      const apps = [];
      for (const k of list.keys) {
        const v = await env.APPLICATIONS.get(k.name);
        if (v) apps.push(JSON.parse(v));
      }
      apps.reverse(); // newest first
      const wantsJson = url.searchParams.get('format') === 'json';
      if (wantsJson) return Response.json(apps);
      const escapeHtml = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const rows = apps.map(a => {
        const fields = Object.entries(a).map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join('');
        return `<article><dl>${fields}</dl></article>`;
      }).join('\n');
      const html = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">
<title>Applications (${apps.length})</title>
<style>body{font:15px/1.5 system-ui;max-width:40rem;margin:2rem auto;padding:0 1rem;color:#191E1A;background:#E4E7DE}
article{border:1px solid #B9C1B0;padding:1rem 1.2rem;margin:0 0 1.2rem;background:#fff}
dt{font-size:.7rem;text-transform:uppercase;letter-spacing:.08em;color:#5E665C;margin-top:.6rem}
dt:first-child{margin-top:0}dd{margin:0}</style>
<h1 style="font-size:1.1rem">Applications (${apps.length})</h1>
${rows || '<p>None yet.</p>'}`;
      return new Response(html, { headers: { 'content-type': 'text/html;charset=utf-8' } });
    }

    return env.ASSETS.fetch(request);
  }
};
