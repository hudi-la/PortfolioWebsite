// hudiworks.com — static assets + a tiny API for the workshop application form.
// POST /api/apply           stores one application in the APPLICATIONS KV namespace,
//                           then forwards it into Gmail (when the NOTIFY email
//                           binding is configured — see wrangler.jsonc)
// GET  /api/applications    lists them; requires ?key=<ADMIN_KEY> (a Worker secret)
// Everything else falls through to the static assets.

const NOTIFY_FROM = 'workshop@hudiworks.com';
const NOTIFY_TO = 'hudi.creates@gmail.com';

// utf-8 → base64 (chunked; String.fromCharCode(...) breaks on long input)
function b64utf8(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

// Forward one application into Gmail. Reply-To is the applicant, so replying
// in Gmail goes straight to them. Must never block the application itself.
async function notify(env, data, ts) {
  if (!env.NOTIFY) return;
  try {
    const { EmailMessage } = await import('cloudflare:email');
    const lines = Object.entries(data).map(([k, v]) => `${k}:\n${v}`).join('\n\n');
    const subject = `=?utf-8?B?${b64utf8(`Workshop application — ${data.name || 'no name'}`)}?=`;
    const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '') ? data.email : '';
    const raw =
      `From: Workshop Form <${NOTIFY_FROM}>\r\n` +
      `To: ${NOTIFY_TO}\r\n` +
      (replyTo ? `Reply-To: ${replyTo}\r\n` : '') +
      `Subject: ${subject}\r\n` +
      `Date: ${new Date(ts).toUTCString()}\r\n` +
      `Message-ID: <${crypto.randomUUID()}@hudiworks.com>\r\n` +
      `MIME-Version: 1.0\r\n` +
      `Content-Type: text/plain; charset=utf-8\r\n` +
      `Content-Transfer-Encoding: base64\r\n` +
      `\r\n` +
      b64utf8(lines).replace(/(.{76})/g, '$1\r\n');
    await env.NOTIFY.send(new EmailMessage(NOTIFY_FROM, NOTIFY_TO, raw));
  } catch (e) {
    // KV already has the application; a failed notify loses nothing.
    console.log('notify failed:', e && e.message);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Serve the shared site shell at the portfolio's standalone URL.
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname === '/research_portfolio/') {
        url.pathname = '/research_portfolio';
        return Response.redirect(url.href, 302);
      }
      if (url.pathname === '/research_portfolio') {
        url.pathname = '/';
        return env.ASSETS.fetch(new Request(url.href, request));
      }
    }

    if (url.pathname === '/api/apply' && request.method === 'POST') {
      let data;
      try { data = await request.json(); } catch { return new Response('bad request', { status: 400 }); }
      if (JSON.stringify(data).length > 20000) return new Response('too large', { status: 413 });
      const ts = new Date().toISOString();
      const key = `app:${ts}:${crypto.randomUUID().slice(0, 8)}`;
      await env.APPLICATIONS.put(key, JSON.stringify({ ...data, received: ts }));
      await notify(env, data, ts);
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
