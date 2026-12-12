// node tools/vendor-three.mjs <three package dir> <esbuild package dir>
//   -> kit/three.js       all of three.js core, IIFE, global THREE
//   -> kit/three-post.js  EffectComposer, RenderPass, GTAOPass, BokehPass, OutputPass, global THREE_POST
// Run it only to change the three.js version. The two outputs are committed; tools/build.mjs inlines them.
// The post file reads THREE from the page (window.THREE), so it does not carry a second copy of three.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const [threeDir, esbuildDir] = process.argv.slice(2).map(p => path.resolve(p));
if (!threeDir || !esbuildDir) { console.log('usage: node tools/vendor-three.mjs <three package dir> <esbuild package dir>'); process.exit(1); }
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const esbuild = createRequire(path.join(esbuildDir, 'noop.js'))(esbuildDir);
const version = JSON.parse(fs.readFileSync(path.join(threeDir, 'package.json'), 'utf8')).version;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vendor-three-'));
const fwd = p => p.split(path.sep).join('/');
const jsm = fwd(path.join(threeDir, 'examples/jsm/postprocessing'));

fs.writeFileSync(path.join(tmp, 'core.mjs'), `export * from '${fwd(path.join(threeDir, 'build/three.module.js'))}';\n`);
fs.writeFileSync(path.join(tmp, 'post.mjs'), ['EffectComposer', 'RenderPass', 'GTAOPass', 'BokehPass', 'OutputPass']
  .map(n => `export { ${n} } from '${jsm}/${n}.js';`).join('\n') + '\n');

// In the post bundle, every import of 'three' reads the page global.
const shim = { name: 'three-global', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'g' }));
  b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: 'module.exports = window.THREE;', loader: 'js' }));
} };
const head = `/* three.js ${version} (MIT, https://threejs.org). Built by tools/vendor-three.mjs with esbuild ${esbuild.version}. */\n`;
for (const [name, out, globalName, plugins] of [['core', 'kit/three.js', 'THREE', []], ['post', 'kit/three-post.js', 'THREE_POST', [shim]]]) {
  const r = await esbuild.build({ entryPoints: [path.join(tmp, name + '.mjs')], bundle: true, minify: true, format: 'iife',
    globalName, plugins, write: false, legalComments: 'none', logLevel: 'error' });
  fs.writeFileSync(path.join(ROOT, out), head + r.outputFiles[0].text);
  console.log(`${out}: ${(fs.statSync(path.join(ROOT, out)).size / 1024).toFixed(1)} KB`);
}
fs.rmSync(tmp, { recursive: true, force: true });
