/*  seo-build.mjs — generate crawlable static pages + sitemap + robots for hudiworks.com
 *  Reads index.html, extracts the project data + CSS, and writes:
 *    /works/<slug>/index.html   (12 works + 2 curations)
 *    /<slug>/index.html         (information / workshop / writing-practice)
 *    /sitemap.xml
 *    /robots.txt
 *  It ALSO pre-renders the homepage essay + nav into index.html's own body
 *  (inside the #essay-wrap / #nav-top containers), so the root URL is readable
 *  without JavaScript. On load, buildEssay() clears #essay-wrap and rebuilds the
 *  interactive version, so a real browser sees no change — the static copy is a
 *  crawler/no-JS fallback only. This injection is idempotent (re-running replaces
 *  the previous injection in place) and reads from the same ESSAY source of truth.
 *  Pure Node (built-ins only).
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT   = path.dirname(new URL(import.meta.url).pathname);
const ORIGIN = 'https://hudiworks.com';
const html   = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// ── 1. extract the inline CSS (so static pages look identical) ──────────
const css = html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>'));

// ── 2. extract + eval the pure-data section ─────────────────────────────
const dataStart = html.indexOf('const PAGE_THE_GARDEN_OF_DIGITAL_DELIGHTS');
const dataEnd   = html.indexOf('PAGES.forEach(p => pageMap[p.purl] = p);');
const dataSrc   = html.slice(dataStart, dataEnd) + 'PAGES.forEach(p => pageMap[p.purl] = p);';
const sandbox   = {};
vm.runInNewContext(dataSrc + '\nthis.__x = {PAGES,NAV_NAMES,WORKS,CURATIONS,EXTRAS,EXTRA_LABELS,pageMap};', sandbox);
const { PAGES, NAV_NAMES, WORKS, CURATIONS, EXTRAS, pageMap } = sandbox.__x;

// ── 2b. extract the homepage essay source (a plain template literal) ─────
const essayMatch = html.match(/const ESSAY = `([\s\S]*?)`;/);
const ESSAY = essayMatch ? essayMatch[1] : '';

// ── helpers ─────────────────────────────────────────────────────────────
const esc = s => String(s ?? '')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;');
const escAttr = esc;

// url for a page's canonical / internal link
const ART = new Set([...WORKS, ...CURATIONS]);
function pagePath(purl){ return ART.has(purl) ? `/works/${purl}/` : `/${purl}/`; }
function abs(p){ return ORIGIN + (p.startsWith('/') ? p : '/' + p); }
// image path -> root-absolute
const imgAbs = u => u ? (u.startsWith('http') ? u : '/' + u.replace(/^\/+/,'')) : '';

// first meaningful text of a page -> meta description (~155 chars)
function pageDescription(p){
  let raw = '';
  for (const b of p.blocks){
    if (b.type === 'echoResearch') { raw = b.description; break; }
    if (b.type === 'lead' || b.type === 'note') { raw = b.content; break; }
    if (b.type === 'text') { raw = b.content; break; }
    if (b.type === 'entry' && b.body) { raw = b.body; break; }
    if (b.type === 'bio' && b.versions && b.versions.length){ raw = b.versions[b.defaultIdx||0].text; break; }
  }
  if (!raw){
    const info = p.blocks.find(b => b.type === 'info');
    raw = info ? info.content : '';
  }
  raw = raw.replace(/\[\[[^\]]*\|([^\]|]+)(\|[^\]]*)?\]\]/g,'$1') // strip wiki tokens -> label
           .replace(/\{\{([^}]+)\}\}/g,'$1')
           .replace(/\s+/g,' ').trim();
  if (raw.length > 158) raw = raw.slice(0,155).replace(/\s+\S*$/,'') + '…';
  return raw;
}
function pageYear(p){
  for (const b of p.blocks){
    const c = b.content || b.body || '';
    const m = String(c).match(/\b(20\d{2})\b/);
    if (m) return m[1];
  }
  return '';
}

// ── block -> static HTML (mirrors renderBlocks in index.html) ───────────
function metaLine(para, idx){
  return idx < 4 && (
    /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+20\d\d/i.test(para) ||
    /^Medium:/i.test(para) ||
    /^(Size|Dimensions?|Duration|Year|Materials?):/i.test(para) ||
    (idx === 0 && para.length < 60 && !/[.!?]$/.test(para))
  );
}
function photoCredit(b){return b.credit ? `<div class="photo-credit">${esc(b.credit)}</div>` : ''; }
function renderBlock(b, state){
  switch(b.type){
    case 'echoResearch': return html.split('<template id="echo-research">')[1].split('</template>')[0];
    case 'title': return '';           // shown in header
    case 'info':  return '';           // shown in proj-info
    case 'image': {
      const hero = state.firstImg && b.h && b.w && (b.h > b.w * 1.15);
      state.firstImg = false;
      return `<div class="block-img${b.credit?' credited-image':''}${hero?' block-img--portrait-hero':''}"><img src="${escAttr(imgAbs(b.url))}" alt="${escAttr(b.name||'')}" loading="${hero?'eager':'lazy'}">${photoCredit(b)}</div>`;
    }
    case 'loupe':
      return `<div class="block-loupe"><img src="${escAttr(imgAbs(b.url))}" alt="${escAttr(b.strip||b.name||'')}" loading="lazy" draggable="false"></div>`;
    case 'grid': {
      if (b.portraits) {
        const items = b.images.map(gi => `<figure><img src="${escAttr(imgAbs(gi.url))}" alt="${escAttr(gi.name||'')}" loading="lazy" style="object-position:${escAttr(gi.position||'50% 50%')}"><figcaption class="block-caption">${esc(gi.name||'')}${gi.credit?` <span class="photo-credit">${esc(gi.credit)}</span>`:''}</figcaption></figure>`).join('');
        return `<div class="block-grid credited-grid puppet-portraits" style="grid-template-columns:${escAttr(b.columns||'repeat(3,1fr)')}">${items}</div>`;
      }
      const cols = Math.min(b.cols||2, (b.images||[]).length||1);
      const imgs = (b.images||[]).map(gi => `${gi.credit?'<figure>':''}<img src="${escAttr(imgAbs(gi.url))}" alt="" loading="lazy">${photoCredit(gi)}${gi.credit?'</figure>':''}`).join('');
      return `<div class="block-grid${b.images.some(i=>i.credit)?' credited-grid':''}" style="grid-template-columns:${escAttr(b.columns||`repeat(${cols},1fr)`)}">${imgs}</div>`;
    }
    case 'caption': return `<div class="block-caption">${esc(b.content)}${b.credit?` <span class="photo-credit">${esc(b.credit)}</span>`:''}</div>`;
    case 'text': {
      const paras = String(b.content).split(/\n+/).filter(p=>p.trim());
      const ps = paras.map((para,idx)=>`<p class="${metaLine(para.trim(),idx)?'text-meta':'text-para'}">${b.noWorkLinks ? esc(para.trim()) : esc(para.trim()).replaceAll('Echo Chamber Realms', '<span class="ework"><a class="elink" href="/works/echo-chamber-realms/">Echo Chamber Realms</a><img class="ethumb" src="/images/echo-chamber-realms/X1737148215781859239393866176583_a437c358958c9e8ce567767cf9f32e4c.jpg" alt="" loading="lazy"></span>')}</p>`).join('');
      return `<div class="text-block-wrap">${ps}</div>`;
    }
    case 'lead':    return `<div class="bio-heading">${esc(b.content)}</div>`;
    case 'heading': return `<h2 class="block-heading">${esc(b.content)}</h2>`;
    case 'note':    return `<p class="wp-intro">${esc(b.content)}</p>`;
    case 'entry': {
      let head = b.href
        ? `<a class="wp-name" href="${escAttr(b.href)}"${b.href.startsWith('http')?' target="_blank" rel="noopener"':''}>${esc(b.name)}</a>`
        : `<span class="wp-name">${esc(b.name)}</span>`;
      if (b.zh) head += `<span class="wp-zh">${esc(b.zh)}</span>`;
      if (b.status) head += `<span class="wp-status"><span class="wp-dot"></span>${esc(b.status)}</span>`;
      const body = String(b.body||'').split(/\n+/).filter(p=>p.trim())
        .map(p=>`<p class="text-para">${esc(p.trim())}</p>`).join('');
      const logo = b.logo ? `<img class="wp-app-logo" src="${escAttr(b.logo)}" alt="${escAttr(b.name)} logo" width="64" height="64">` : '';
      const links = b.links ? `<div class="wp-app-links">${b.links.map(l => `<a href="${escAttr(l.href)}"${l.href.startsWith('http')?' target="_blank" rel="noopener"':''}>${esc(l.label)}</a>`).join('')}</div>` : '';
      const reading = b.reading ? `<div class="wp-reading"><a class="block-cta" href="${escAttr(b.reading.href)}">${esc(b.reading.label)}</a><div class="block-caption">${esc(b.reading.meta)}</div></div>` : '';
      const copy = `<div class="wp-entry-head">${logo}${head}</div>${body}${reading}${links}`;
      if (b.reading) return `<div class="wp-entry wp-book"><div>${copy}</div></div>`;
      return `<div class="wp-entry${b.app?' wp-app':''}">${copy}</div>`;
    }
    case 'cta':     return `<a class="block-cta" href="${escAttr(b.href||'#')}"${b.href&&b.href.startsWith('http')?' target="_blank" rel="noopener"':''}>${esc(b.label)}</a>`;
    case 'list':    return `<ul class="block-list">${(b.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
    case 'divider': return `<hr class="block-divider">`;
    case 'icon-cards':
      return `<div class="block-icon-cards">${(b.items||[]).map(i=>`<div class="icon-card"><div><svg viewBox="0 0 24 24">${i.icon||''}</svg></div><div class="icon-card-label">${esc(i.label)}</div><div class="icon-card-desc">${esc(i.desc)}</div></div>`).join('')}</div>`;
    case 'format-cards':
      return `<div class="block-format-cards">${(b.items||[]).map(i=>`<div class="format-card"><div class="format-time">${esc(i.time)}</div><div><div class="format-name">${esc(i.name)}</div><div class="format-desc">${esc(i.desc)}</div></div></div>`).join('')}</div>`;
    case 'tag-cloud':
      return `<div class="block-tag-cloud">${(b.items||[]).map(i=>`<span class="topic-tag">${esc(i)}</span>`).join('')}</div>`;
    case 'audience-tags':
      return `<div class="block-audience-tags">${(b.items||[]).map(i=>`<span class="audience-chip">${esc(i)}</span>`).join('')}</div>`;
    case 'contact-links':
      return `<div class="block-contact-links">${(b.items||[]).map(i=>`<a class="contact-link-row" href="${escAttr(i.href||'#')}"${i.href&&i.href.startsWith('http')?' target="_blank" rel="noopener"':''}><svg viewBox="0 0 24 24">${i.icon||''}</svg><span>${esc(i.label)}</span></a>`).join('')}</div>`;
    case 'video':
      return `<div class="block-video"><iframe src="${escAttr(b.url)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe></div>`;
    case 'bio': {
      let out = `<div class="block-bio"><div class="bio-heading">Bio</div>`;
      if (b.avatar) out += `<div class="bio-avatar"><img src="${escAttr(imgAbs(b.avatar))}" alt="Hu Di"></div>`;
      const v = b.versions[b.defaultIdx||0].text;
      out += `<div class="bio-short">${v.split(/\n+/).filter(p=>p.trim()).map(p=>`<p class="text-para">${esc(p.trim())}</p>`).join('')}</div></div>`;
      return out;
    }
    default:
      return b.content ? `<p class="text-para">${esc(b.content)}</p>` : '';
  }
}

// ── shared chrome ───────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label:'Home',              href:'/' },
  { label:'Selected Works',    href:'/#/works' },
  { label:'Writing & Practice',href:'/writing-practice/' },
  { label:'Workshops',         href:'/workshop/' },
  { label:'About',             href:'/information/' },
];
const navHTML = NAV_ITEMS.map(i=>`<a href="${i.href}">${i.label}</a>`).join('');
function workIndexHTML(active){
  return [...WORKS, ...CURATIONS].map(purl=>{
    const p = pageMap[purl]; if(!p) return '';
    const label = esc(NAV_NAMES[purl] || p.title);
    return `<a href="${pagePath(purl)}"${purl===active?' class="active"':''}>${label}</a>`;
  }).join('');
}
// ── homepage essay -> static HTML (mirrors buildEssay/makeWorkRef) ──────
function essayRefHTML(purl, label, flag){
  const noThumb  = flag === 'nothumb';
  const isAvatar = flag === 'avatar';
  const page = purl ? pageMap[purl] : null;
  if (!page) return `<em class="ework-plain">${esc(label)}</em>`;   // no page → italic text
  let out = `<span class="ework"><a class="elink" href="${escAttr(pagePath(purl))}">${esc(label)}</a>`;
  if (page.thumb && !noThumb)
    out += `<img class="ethumb${isAvatar?' eavatar':''}" src="${escAttr(imgAbs(page.thumb))}" alt="" loading="lazy">`;
  return out + `</span>`;
}
function essayInlineHTML(text){
  const tokenRe = /\[\[([^\]]*)\]\]|\{\{([^}]*)\}\}/g;
  let out = '', last = 0, m;
  while ((m = tokenRe.exec(text)) !== null){
    if (m.index > last) out += esc(text.slice(last, m.index));
    if (m[1] !== undefined){                         // [[purl|Label|flag]]
      const parts = m[1].split('|');
      out += essayRefHTML((parts[0]||'').trim(), parts[1]||'', parts[2]);
    } else {                                          // {{term}}
      out += `<span class="essay-term">${esc(m[2])}</span>`;
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out += esc(text.slice(last));
  return out;
}
function buildEssayStatic(){
  return ESSAY.trim().split(/\n\n+/).map(block=>{
    block = block.trim();
    const isHead = block.startsWith('## ');
    const inner = essayInlineHTML(isHead ? block.slice(3) : block);
    return isHead ? `<h2 class="essay-head">${inner}</h2>` : `<p class="essay-para">${inner}</p>`;
  }).join('\n');
}

const MINI_JS = `<script>
function goHome(){location.href='/';}
function closeMobileNav(){document.getElementById('m-nav')?.classList.remove('open');document.getElementById('m-backdrop')?.classList.remove('open');document.body.classList.remove('nav-open');}
function toggleNav(){var n=document.getElementById('m-nav');if(!n)return;var o=n.classList.contains('open');if(o){closeMobileNav();}else{n.classList.add('open');document.getElementById('m-backdrop')?.classList.add('open');document.body.classList.add('nav-open');}}
(function(){
const box=document.createElement('div');box.id='thumb-preview';box.setAttribute('aria-hidden','true');box.innerHTML='<img alt="">';document.body.appendChild(box);
document.querySelectorAll('.ework .ethumb').forEach(img=>{img.dataset.preview=img.src;const link=img.closest('.ework').querySelector('.elink');if(link){const a=document.createElement('a');a.href=link.href;a.setAttribute('aria-label',link.textContent);img.replaceWith(a);a.appendChild(img);}});
})();
(function setupThumbPreview(){
  const canHover = window.matchMedia('(hover:hover)').matches;
  if (!canHover) return;                       // touch devices: skip entirely
  const box = document.getElementById('thumb-preview');
  const img = box.querySelector('img');
  const wrap = document;
  let active = null;

  function place(e){
    const pad = 16, gap = 18;
    const w = box.offsetWidth, h = box.offsetHeight;
    // prefer to the right of the cursor; flip left if it would overflow
    let x = e.clientX + gap;
    if (x + w + pad > window.innerWidth) x = e.clientX - gap - w;
    x = Math.max(pad, Math.min(x, window.innerWidth - w - pad));
    // vertically center on the cursor, clamped to viewport
    let y = e.clientY - h / 2;
    y = Math.max(pad, Math.min(y, window.innerHeight - h - pad));
    box.style.left = x + 'px';
    box.style.top  = y + 'px';
  }

  wrap.addEventListener('mouseover', e => {
    const t = e.target;
    if (!t.classList || !t.classList.contains('ethumb') || !t.dataset.preview) return;
    active = t;
    if (img.src !== t.dataset.preview) img.src = t.dataset.preview;
    place(e);
    box.classList.add('show');
  });
  wrap.addEventListener('mousemove', e => { if (active) place(e); });
  wrap.addEventListener('mouseout', e => {
    if (e.target === active) { active = null; box.classList.remove('show'); }
  });
})();
</script>`;

function docShell({title, description, canonical, ogImage, jsonld, bodyMain}){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(title)}</title>
<meta name="description" content="${escAttr(description)}"/>
<meta name="author" content="Hu Di"/>
<meta name="robots" content="index,follow,max-image-preview:large"/>
<link rel="canonical" href="${escAttr(canonical)}"/>
<link rel="icon" href="/images/favicon.png"/>
<meta property="og:type" content="article"/>
<meta property="og:site_name" content="Hu Di"/>
<meta property="og:title" content="${escAttr(title)}"/>
<meta property="og:description" content="${escAttr(description)}"/>
<meta property="og:url" content="${escAttr(canonical)}"/>
<meta property="og:image" content="${escAttr(ogImage)}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:creator" content="@hudi_la_"/>
<meta name="twitter:title" content="${escAttr(title)}"/>
<meta name="twitter:description" content="${escAttr(description)}"/>
<meta name="twitter:image" content="${escAttr(ogImage)}"/>
<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>
<style>${css}</style>
</head>
<body>
<header id="topbar">
  <span class="brand" onclick="goHome()">Hu Di's Portfolio</span>
  <nav class="nav-top" id="nav-top">${navHTML}</nav>
  <button class="burger" id="burger" onclick="toggleNav()"><span></span><span></span><span></span></button>
</header>
<div id="m-backdrop" onclick="closeMobileNav()"></div>
<div id="m-nav"><div class="nav-top" id="m-nav-top">${navHTML}</div></div>
<main id="main">
${bodyMain}
</main>
${MINI_JS}
</body>
</html>`;
}

// ── build one art / curation page ───────────────────────────────────────
function buildArtPage(purl){
  const p = pageMap[purl];
  const title = (NAV_NAMES[purl] || p.title);
  const info  = (p.blocks.find(b=>b.type==='info')||{}).content || '';
  const desc  = pageDescription(p);
  const year  = pageYear(p);
  const canonical = abs(pagePath(purl));
  const ogImage   = abs(imgAbs(p.thumb || (p.blocks.find(b=>b.type==='image')||{}).url || '/images/og-cover.jpg'));
  const state = { firstImg: true };
  const body  = p.blocks.map(b=>renderBlock(b, state)).join('\n');
  const jsonld = {
    '@context':'https://schema.org',
    '@type':'VisualArtwork',
    name: title,
    url: canonical,
    image: ogImage,
    description: desc,
    creator: { '@type':'Person', name:'Hu Di', url: ORIGIN + '/' },
    ...(year ? { dateCreated: year } : {}),
    isPartOf: { '@type':'CollectionPage', name:'Selected Works', url: ORIGIN + '/#/works' },
    mainEntityOfPage: canonical,
  };
  const bodyMain = `<div id="proj-view" style="display:block">
  <div class="works-layout">
    <nav id="proj-index" class="work-index">${workIndexHTML(purl)}</nav>
    <div class="proj-main">
      <div class="proj-header">
        <h1 class="proj-title">${esc(title)}</h1>
        <p class="proj-info">${esc(info)}</p>
      </div>
      <div class="proj-body">${body}</div>
      ${purl === 'echo-chamber-realms' ? `<script>${html.slice(html.indexOf('function bindEcho('),html.indexOf('function renderBlocks('))}bindEcho(document.getElementById('echo-detail'));</script>` : ''}
    </div>
  </div>
</div>`;
  return docShell({ title: `${title} — Hu Di`, description: desc, canonical, ogImage, jsonld, bodyMain });
}

// ── build one extra page (About / Workshop / Writing) ───────────────────
function buildExtraPage(purl){
  const p = pageMap[purl];
  const title = (NAV_NAMES[purl] || p.title);
  const desc  = pageDescription(p);
  const canonical = abs(pagePath(purl));
  const ogImage   = abs(imgAbs(p.thumb || '/images/og-cover.jpg'));
  const state = { firstImg: true };
  const lead  = (purl==='information'||purl==='workshop'||purl==='writing-practice') ? ' info-lead' : '';
  const body  = p.blocks.map(b=>renderBlock(b, state)).join('\n');
  const jsonld = purl==='information' ? {
    '@context':'https://schema.org','@type':'Person',name:'Hu Di',url:ORIGIN+'/',
    image:ORIGIN+'/images/favicon.png',jobTitle:'Cross-disciplinary Artist and Researcher',
    description:desc, sameAs:['https://www.instagram.com/hudi_la_'],
    mainEntityOfPage:canonical,
  } : {
    '@context':'https://schema.org','@type':'WebPage',name:title,url:canonical,
    description:desc, isPartOf:{'@type':'WebSite',name:'Hu Di',url:ORIGIN+'/'},
  };
  const bodyMain = `<div id="info-view" style="display:block">
  <div class="info-header"><h1 class="info-title">${esc(title)}</h1></div>
  <div class="info-body${lead}">${body}</div>
</div>`;
  return docShell({ title: `${title} — Hu Di`, description: desc, canonical, ogImage, jsonld, bodyMain });
}

// ── write everything ────────────────────────────────────────────────────
function writeFile(rel, content){
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  return rel;
}

const written = [];
for (const purl of [...WORKS, ...CURATIONS]) written.push(writeFile(`works/${purl}/index.html`, buildArtPage(purl)));
for (const purl of EXTRAS) written.push(writeFile(`${purl}/index.html`, buildExtraPage(purl)));

// ── inject a no-JS homepage fallback into index.html's own body ──────────
// Fills the (normally empty) #nav-top, #m-nav-top and #essay-wrap containers
// with static HTML. buildEssay() clears #essay-wrap on load, so a JS browser
// is unaffected; crawlers/no-JS clients get readable text + real links.
// Idempotent: the non-greedy regexes replace whatever is currently inside the
// containers, so re-running never double-injects. (Injected essay contains no
// <div>/<nav>, so each match stops at the container's own closing tag.)
{
  const essayStatic = buildEssayStatic();
  let out = html;
  out = out.replace(/(<nav class="nav-top" id="nav-top">)[\s\S]*?(<\/nav>)/, `$1${navHTML}$2`);
  out = out.replace(/(<div class="nav-top" id="m-nav-top">)[\s\S]*?(<\/div>)/, `$1${navHTML}$2`);
  out = out.replace(/(<div class="essay-wrap" id="essay-wrap">)[\s\S]*?(<\/div>)/, `$1\n${essayStatic}\n$2`);
  if (out !== html){
    fs.writeFileSync(path.join(ROOT, 'index.html'), out);
    written.push('index.html (homepage no-JS fallback injected)');
  } else {
    console.warn('WARNING: homepage containers not found in index.html — no fallback injected');
  }
}

// sitemap
const today = new Date().toISOString().slice(0,10);
const urls = [
  { loc: ORIGIN + '/', pr:'1.0' },
  ...[...WORKS, ...CURATIONS].map(s=>({ loc: abs(pagePath(s)), pr:'0.8' })),
  ...EXTRAS.map(s=>({ loc: abs(pagePath(s)), pr:'0.6' })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u=>`  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${u.pr}</priority></url>`).join('\n')}
</urlset>
`;
writeFile('sitemap.xml', sitemap);

// robots.txt — allow search, point to sitemap (does not touch AI-bot policy beyond this)
const robots = `# hudiworks.com
User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;
writeFile('robots.txt', robots);

console.log('Generated', written.length, 'pages +sitemap +robots');
console.log(written.join('\n'));
console.log('\nURLs in sitemap:', urls.length);
