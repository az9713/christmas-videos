// node tools/build.mjs [n ...]  ->  p/NNN-slug.html (no args: every piece with a src file)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { checkFilms } from './check-films.mjs';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// HANDOFF.md section 6. The only copy of the palette table in code.
const PALETTES = {
  holly:    ['#10231c', '#f4efe1', '#1f6b4a', '#c62f2d', '#e9b949', '#fff6d6'],
  midnight: ['#0b1535', '#eef3fb', '#23408f', '#6fa8dc', '#c9d8f0', '#ffe9a8'],
  candy:    ['#3a0d14', '#fff8f5', '#d7263d', '#ff8fa3', '#7fd1c1', '#ffffff'],
  aurora:   ['#071a2b', '#e9fbf4', '#1fd6a3', '#7b5cff', '#ff5fa8', '#d8fff0'],
  ginger:   ['#2b1a10', '#f8ead2', '#a8612e', '#e9c79a', '#d94f3a', '#fff4dc'],
  frost:    ['#12303f', '#f2fbfd', '#4fb3c8', '#a6e1ec', '#7a8fd6', '#ffffff'],
  plum:     ['#1d1030', '#f7f0e6', '#6b3fa0', '#d4a12a', '#e56b8a', '#fff0b8'],
  citrus:   ['#14142b', '#fffbe8', '#ff9f1c', '#ffd23f', '#2ec4b6', '#ff4d6d'],
  dawn:     ['#2a1b3d', '#fff1e6', '#f28482', '#f6bd60', '#84a59d', '#f7ede2'],
  silver:   ['#0e0f14', '#f5f5f2', '#8d99ae', '#d9dde4', '#2b2d42', '#ef233c'],
};
const ROLES = ['night', 'paper', 'a', 'b', 'c', 'spark'];

// manifest.json can be in the middle of a write by another agent: read it again once if it does not parse.
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); return JSON.parse(fs.readFileSync(f, 'utf8')); } };
const manifest = readJSON(path.join(ROOT, 'manifest.json'));
// A test piece that is not in the manifest has its entry in a sidecar file: src/NNN-slug.json beside src/NNN-slug.js.
const extra = fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.json')).map(f => readJSON(path.join(ROOT, 'src', f)));
const entries = [...manifest, ...extra];
const kit = f => fs.readFileSync(path.join(ROOT, 'kit', f), 'utf8');
const player = kit('player.js');
const id = e => `${String(e.n).padStart(3, '0')}-${e.slug}`;
const srcOf = e => path.join(ROOT, 'src', id(e) + '.js');
const built = manifest.filter(e => fs.existsSync(srcOf(e)));
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const safeScript = s => s.replace(/<\/script/gi, '<\\/script');

const want = process.argv.slice(2).map(Number);
const list = want.length ? entries.filter(e => want.includes(e.n)) : entries.filter(e => fs.existsSync(srcOf(e)));
for (const n of want) if (!entries.some(e => e.n === n)) console.log(`${n}: not in manifest.json or src/*.json`);

fs.mkdirSync(path.join(ROOT, 'p'), { recursive: true });
let failed = 0;
for (const e of list) {
  const file = srcOf(e);
  if (!fs.existsSync(file)) { console.log(`${id(e)}: skipped, no src/${id(e)}.js`); continue; }
  const src = fs.readFileSync(file, 'utf8');
  try { new vm.Script(src, { filename: `src/${id(e)}.js` }); }
  catch (err) { failed++; console.log(`${id(e)}: FAIL syntax\n${err.stack.split('\n').slice(0, 4).join('\n')}`); continue; }
  const i = Math.max(0, built.indexOf(e)), L = built.length; // prev/next: only stories that have a source
  const pal = PALETTES[e.palette];
  if (!pal) { failed++; console.log(`${id(e)}: FAIL unknown palette "${e.palette}"`); continue; }
  // captions (optional): [{t, text}], t in seconds, sorted, 0 <= t < dur. The player draws them.
  if (e.captions != null) {
    const c = e.captions;
    const bad = !Array.isArray(c) ? 'not an array'
      : c.findIndex((x, j) => !(typeof x?.t === 'number' && x.t >= 0 && x.t < e.dur && typeof x.text === 'string' && (j === 0 || x.t > c[j - 1].t)));
    if (bad === 'not an array' || bad >= 0) { failed++; console.log(`${id(e)}: FAIL captions ${typeof bad === 'string' ? bad : `[${bad}]: needs {t: number, text: string}, t rising, 0 <= t < dur`}`); continue; }
    for (const [j, x] of c.entries()) if (x.text.trim().split(/\s+/).length > 8) console.log(`${id(e)}: warning captions[${j}] has more than 8 words`);
  }
  // tech "3d": the 3d kit (it seeds Math.random first), three.js, and the post addons only if the piece calls k.post.
  const libs = e.tech === '3d' ? ['k3d.js', 'three.js', ...(/\bk\.post\s*\(/.test(src) ? ['three-post.js'] : [])] : [];
  const M = { ...e, prev: id(built[(i - 1 + L) % L]), next: id(built[(i + 1) % L]),
    pal: Object.fromEntries(ROLES.map((r, j) => [r, pal[j]])) };
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.title)}</title></head>
<body>
<script>window.__M=${JSON.stringify(M).replace(/</g, '\\u003c')};</script>
${libs.map(f => `<script>\n${safeScript(kit(f))}\n</script>`).join('\n')}
<script>
${safeScript(player)}
</script>
<script>
${safeScript(src)}
</script>
</body></html>
`;
  fs.writeFileSync(path.join(ROOT, 'p', id(e) + '.html'), html);
  console.log(`${id(e)}: built p/${id(e)}.html (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB${libs.length ? ', inlined ' + libs.join(' ') : ''})`);
}
// The gallery shows only these numbers.
const numbers = manifest.filter(e => fs.existsSync(path.join(ROOT, 'p', id(e) + '.html'))).map(e => e.n);
checkFilms(numbers, manifest);
fs.writeFileSync(path.join(ROOT, 'p', 'built.json'), JSON.stringify(numbers) + '\n');
process.exitCode = failed ? 1 : 0;
