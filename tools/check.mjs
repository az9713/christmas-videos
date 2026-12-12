// node tools/check.mjs [n ...]  ->  posters/NNN.jpg, check/sheet-AAA-BBB.jpg, check/report.json, exit code
// HANDOFF.md section 9. Playwright is resolved at run time from the global npm root (or NODE_PATH).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const STD_MIN = 4;      // luminance standard deviation (0..255) below this = blank
const DIFF_MIN = 0.4;   // mean absolute RGB difference (0..255) below this = same picture
const SEAM_EPS = 0.5;   // seam passes if seam diff <= max(3 x step, SEAM_EPS)

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  try { return req('playwright'); } catch {}
  const root = execSync('npm root -g', { encoding: 'utf8' }).trim();
  return createRequire(path.join(root, 'noop.js'))('playwright');
}

async function launch(chromium) {
  const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  let first;
  for (const opt of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    try { const b = await chromium.launch({ ...opt, args }); return { b, name: (opt.channel || 'playwright chromium') + ' ' + b.version() }; }
    catch (e) { first ??= e; }
  }
  throw first;
}

// Runs inside the piece page. Draws each needed frame with __show(f) and measures it.
async function measure({ f15, f50, f85, loop, frames, fp }) {
  const cv = document.querySelector('canvas');
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  let ms = 0;
  const grab = f => {
    const t0 = performance.now(); __show(f);
    const g = mk(320, 180); g.drawImage(cv, 0, 0, 320, 180);
    const d = g.getImageData(0, 0, 320, 180).data;            // the readback waits for the GPU
    ms = Math.max(ms, performance.now() - t0);
    return d;
  };
  const jpg = (f, w, h) => { __show(f); const g = mk(w, h); g.drawImage(cv, 0, 0, w, h); return g; };
  const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4 * 3); };
  const std = a => { let s = 0, q = 0, n = a.length / 4; for (let i = 0; i < a.length; i += 4) { const l = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; s += l; q += l * l; } return Math.sqrt(Math.max(0, q / n - (s / n) ** 2)); };
  const P = [f15, f50, f85].map(grab);
  const out = { std: P.map(std), diffs: [diff(P[0], P[1]), diff(P[0], P[2]), diff(P[1], P[2])] };
  // repeat: frame f50 at full size, then f15, then f50 again. A pure function of f gives 0 different bytes.
  const full = f => { __show(f); const g = mk(cv.width, cv.height); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, cv.width, cv.height).data; };
  const A = full(f50); full(f15); const A2 = full(f50);
  let nd = 0; for (let i = 0; i < A.length; i++) if (A[i] !== A2[i]) nd++;
  out.repeatBytes = nd;
  if (loop) {
    const F = [0, 1, 2, 3, 4, 5, 6].map(grab), last = grab(frames - 1);
    out.step01 = diff(F[0], F[1]);
    out.step = Math.max(...F.slice(1).map((x, i) => diff(F[i], x)));
    out.seam = diff(last, F[0]);
  }
  out.sheet = [f15, f50, f85].map(f => jpg(f, 480, 270).canvas.toDataURL('image/jpeg', 0.8));
  const pg = jpg(fp, 640, 360);
  out.poster = pg.canvas.toDataURL('image/jpeg', 0.8);
  const h = mk(8, 8); h.drawImage(pg.canvas, 0, 0, 8, 8);
  const d = h.getImageData(0, 0, 8, 8).data, L = [];
  for (let i = 0; i < 64; i++) L.push(d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114);
  const mean = L.reduce((a, b) => a + b) / 64;
  out.ahash = BigInt('0b' + L.map(v => (v > mean ? '1' : '0')).join('')).toString(16).padStart(16, '0');
  out.ms = Math.round(ms);
  return out;
}

// Runs in a blank page: one contact sheet, rows of [label, 3 frames].
async function compose(rows) {
  const LW = 220, G = 8, c = document.createElement('canvas');
  c.width = LW + 3 * (480 + G) + G; c.height = rows.length * (270 + G) + G;
  const g = c.getContext('2d');
  g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
  for (const [r, row] of rows.entries()) {
    const y = G + r * (270 + G);
    g.fillStyle = row.ok ? '#eee' : '#f66';
    g.font = 'bold 30px system-ui, "Segoe UI", Arial, sans-serif'; g.fillText(String(row.n).padStart(3, '0') + (row.ok ? '' : ' FAIL'), G + 4, y + 36);
    g.font = '17px system-ui, "Segoe UI", Arial, sans-serif';
    const words = row.title.split(' '); let line = '', ly = y + 70;
    for (const w of words) { if (g.measureText(line + w).width > LW - 20) { g.fillText(line, G + 4, ly); ly += 22; line = ''; } line += w + ' '; }
    g.fillText(line, G + 4, ly);
    for (const [i, src] of (row.sheet || []).entries()) { const im = new Image(); im.src = src; await im.decode(); g.drawImage(im, LW + G + i * (480 + G), y); }
  }
  return c.toDataURL('image/jpeg', 0.8);
}

function mergeReport(results) {
  const file = path.join(ROOT, 'check', 'report.json'), lock = file + '.lock';
  const t0 = Date.now();
  let fd = null;
  while (fd === null) {
    try { fd = fs.openSync(lock, 'wx'); }
    catch {
      try { if (Date.now() - fs.statSync(lock).mtimeMs > 15000) fs.rmSync(lock, { force: true }); } catch {}
      if (Date.now() - t0 > 30000) { console.log('report.json: lock timeout, writing anyway'); break; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50 + Math.random() * 100);
    }
  }
  try {
    let rep = {};
    try { rep = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    for (const r of results) rep[r.n] = r;
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(rep, null, 1));
    fs.renameSync(tmp, file);
  } finally { if (fd !== null) { fs.closeSync(fd); fs.rmSync(lock, { force: true }); } }
}

// manifest.json can be in the middle of a write by another agent: read it again once if it does not parse.
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); return JSON.parse(fs.readFileSync(f, 'utf8')); } };
// Test pieces that are not in the manifest: src/NNN-slug.json holds their entry (same as tools/build.mjs).
const manifest = [...readJSON(path.join(ROOT, 'manifest.json')),
  ...fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.json')).map(f => readJSON(path.join(ROOT, 'src', f)))];
const id = e => `${String(e.n).padStart(3, '0')}-${e.slug}`;
const want = process.argv.slice(2).map(Number);
const list = want.length ? manifest.filter(e => want.includes(e.n))
  : manifest.filter(e => fs.existsSync(path.join(ROOT, 'p', id(e) + '.html')));
for (const d of ['posters', 'check']) fs.mkdirSync(path.join(ROOT, d), { recursive: true });

const { chromium } = loadPlaywright();
const { b: browser, name } = await launch(chromium);
console.log(`browser: ${name}`);
const results = [];
for (const e of list) {
  const r = { n: e.n, slug: e.slug, title: e.title, ok: false, at: new Date().toISOString(), tests: {} };
  results.push(r);
  const file = path.join(ROOT, 'p', id(e) + '.html');
  if (!fs.existsSync(file)) { r.tests.load = { pass: false, errors: ['no built page; run node tools/build.mjs ' + e.n] }; console.log(`${id(e)}  FAIL  no built page`); continue; }
  const url = pathToFileURL(file).href + '?t=0';
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', x => errors.push('pageerror: ' + x.message));
  page.on('request', q => { if (q.url() !== url) errors.push('network: ' + q.url()); });
  await ctx.route('**/*', q => (q.request().url() === url ? q.continue() : q.abort()));
  try {
    await page.goto(url);
    let ready = false;
    for (let i = 0; i < 600 && !ready && !errors.length; i++) {
      ready = await page.evaluate(() => window.__ready === true);
      if (!ready) await page.waitForTimeout(100);
    }
    if (!ready && !errors.length) errors.push('timeout: window.__ready was not set in 60 s');
    if (ready) {
      const meta = await page.evaluate(() => window.__meta);
      const at = x => Math.min(meta.frames - 1, Math.max(0, Math.round(x * meta.frames)));
      const m = await page.evaluate(measure, { f15: at(0.15), f50: at(0.5), f85: at(0.85), loop: meta.kind === 'loop', frames: meta.frames, fp: Math.min(meta.frames - 1, Math.round(meta.poster * 30)) });
      await page.waitForTimeout(50);                     // let late console errors arrive
      fs.writeFileSync(path.join(ROOT, 'posters', String(e.n).padStart(3, '0') + '.jpg'), Buffer.from(m.poster.split(',')[1], 'base64'));
      r.sheet = m.sheet;
      r.frames = [at(0.15), at(0.5), at(0.85)];
      r.posterTime = meta.poster; r.ahash = m.ahash; r.drawMsMax = m.ms;
      r.tests.notBlank = { pass: m.std.every(v => v > STD_MIN), std: m.std.map(v => +v.toFixed(2)), min: STD_MIN };
      r.tests.different = { pass: m.diffs.every(v => v > DIFF_MIN), diffs: m.diffs.map(v => +v.toFixed(2)), min: DIFF_MIN };
      r.tests.repeat = { pass: m.repeatBytes === 0, bytes: m.repeatBytes };
      if (meta.tech === '3d') r.three = { revision: meta.three, post: meta.post, gpu: meta.gpu };
      if (meta.kind === 'loop') r.tests.seam = { pass: m.seam <= Math.max(3 * m.step, SEAM_EPS), seam: +m.seam.toFixed(2), step: +m.step.toFixed(2), step01: +m.step01.toFixed(2) };
    }
  } catch (x) { errors.push('check: ' + x.message.split('\n')[0]); }
  await ctx.close();
  // report.json is public: write paths relative to the project root, never the local path
  const base = pathToFileURL(ROOT).href, local = new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  r.tests.load = { pass: errors.length === 0, errors: errors.map(s => s.replace(local, '.').split(ROOT).join('.')) };
  r.ok = Object.values(r.tests).every(x => x.pass);
  const T = r.tests, fmt = a => a ? a.join('/') : '-';
  console.log(`${id(e).padEnd(32)} ${r.ok ? 'PASS' : 'FAIL'}  std ${fmt(T.notBlank?.std)}  diff ${fmt(T.different?.diffs)}` +
    (T.seam ? `  seam ${T.seam.seam}<=max(3x${T.seam.step},${SEAM_EPS})` : '') + `  repeat ${T.repeat?.bytes ?? '-'}B  draw ${r.drawMsMax ?? '-'}ms  ahash ${r.ahash ?? '-'}` +
    (r.three ? `  three r${r.three.revision} post ${r.three.post ? 'on' : 'off'}` : '') +
    (errors.length ? '\n    ' + errors.slice(0, 5).join('\n    ') : '') +
    Object.entries(T).filter(([, v]) => !v.pass && v !== T.load).map(([k]) => `\n    failed: ${k}`).join(''));
}

// contact sheets, 10 rows at most each
const sheetPage = await (await browser.newContext()).newPage();
for (let i = 0; i < results.length; i += 10) {
  const rows = results.slice(i, i + 10), pad = n => String(n).padStart(3, '0');
  const data = await sheetPage.evaluate(compose, rows.map(r => ({ n: r.n, title: r.title, ok: r.ok, sheet: r.sheet })));
  const out = `check/sheet-${pad(rows[0].n)}-${pad(rows.at(-1).n)}.jpg`;
  fs.writeFileSync(path.join(ROOT, out), Buffer.from(data.split(',')[1], 'base64'));
  console.log(`wrote ${out}`);
}
await browser.close();
for (const r of results) delete r.sheet;
mergeReport(results);
const bad = results.filter(r => !r.ok).length;
console.log(`${results.length - bad}/${results.length} passed`);
process.exitCode = bad ? 1 : 0;
