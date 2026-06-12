// Generate WebP thumbnails for the work cover images shown on the homepage.
//
// Only the *page-level* `thumb` of each work is used by the site (gallery grid,
// essay inline thumb, essay hover preview). Project detail pages and the
// click-to-zoom lightbox load the full-resolution originals directly, so those
// are NOT converted. For each referenced cover image `foo.jpg` we write:
//   foo.jpg.w480.webp   — gallery + essay inline thumb (40–300px on screen)
//   foo.jpg.w1600.webp  — essay hover preview (floating large image)
//
// -metadata icc preserves the source ICC profile so Display-P3 originals don't
// look dull/dark once converted. Idempotent, and it deletes orphaned .webp
// files whose source is no longer a cover thumbnail.
//
//   node optimize-images.mjs
//
// Requires `cwebp` and macOS `sips` on PATH.

import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, statSync, unlinkSync } from 'node:fs';
import { join, extname } from 'node:path';

const SIZES = [
  { suffix: '.w1600.webp', edge: 1600, q: 80 },
  { suffix: '.w480.webp',  edge: 480,  q: 72 },
];

// page-level thumbs sit on their own line: `  thumb: "images/..."`
// (block-level thumbs are inline after `url:"..."`, so they don't match here)
const html = readFileSync('index.html', 'utf8');
const thumbs = new Set();
for (const m of html.matchAll(/^\s*thumb:\s*"([^"]+)"/gm)) thumbs.add(m[1]);

const wanted = new Set();           // every derivative path we should keep
function dims(file) {
  const o = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return [+(o.match(/pixelWidth:\s*(\d+)/)?.[1] || 0), +(o.match(/pixelHeight:\s*(\d+)/)?.[1] || 0)];
}

let made = 0, skipped = 0, failed = 0;
for (const src of thumbs) {
  if (!existsSync(src)) { console.error('MISSING source:', src); continue; }
  let wh = null;
  for (const { suffix, edge, q } of SIZES) {
    const out = src + suffix;
    wanted.add(out);
    if (existsSync(out)) { skipped++; continue; }
    if (!wh) wh = dims(src);
    const [w, h] = wh;
    const resize = Math.max(w, h) > edge
      ? (w >= h ? ['-resize', String(edge), '0'] : ['-resize', '0', String(edge)])
      : [];
    try {
      execFileSync('cwebp', ['-quiet', '-metadata', 'icc', '-q', String(q), ...resize, src, '-o', out], { stdio: 'ignore' });
      made++;
    } catch (e) { failed++; console.error('FAIL', out, e.message); }
  }
}

// sweep orphaned derivatives (sources that are no longer cover thumbnails)
let removed = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.w\d+\.webp$/.test(name) && !wanted.has(p)) { unlinkSync(p); removed++; }
  }
}
walk('images');

console.log(`done: ${made} encoded, ${skipped} already existed, ${failed} failed, ${removed} orphans removed (${thumbs.size} cover thumbnails)`);
