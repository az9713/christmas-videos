import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

export function checkFilms(numbers, manifest = JSON.parse(read('manifest.json'))) {
  const html = read('index.html');
  const data = html.match(/<script type="application\/json" id="films">([\s\S]*?)<\/script>/);
  if (!data) throw Error('Missing film list in index.html');
  const films = JSON.parse(data[1]);
  if (!Array.isArray(films) || !films.length) throw Error('Empty film list');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  function check(m, numbered) {
    const fail = message => { throw Error((m.title || m.slug || 'Film') + ': ' + message); };
    if (!m.slug || !/^[a-z0-9-]+$/.test(m.slug)) fail('Invalid slug');
    for (const id of [m.slug, m.slug + '-title', 'watch-' + m.slug]) {
      if (ids.has(id)) fail('Duplicate gallery id ' + id);
      ids.add(id);
    }
    function target(key, folder = false) {
      const name = m[key];
      if (typeof name !== 'string' || !name.split('/').every(part => /^[\w-][\w.-]*$/.test(part))) {
        fail('Missing or invalid relative path for ' + key);
      }
      const file = path.join(root, name);
      const stat = fs.statSync(file, { throwIfNoEntry: false });
      if (folder ? !stat?.isDirectory() || !fs.readdirSync(file).length : !stat?.isFile() || !stat.size) {
        fail(key + ' missing or empty at ' + name);
      }
    }
    target('watch');
    target('makingOf');
    target('source', !numbered);
    if (!m.makingOf.endsWith('.html') || m.makingOf === m.watch) fail('Provide a separate Making Of page');
    if (!numbered) {
      if ('n' in m) fail('Numbered stories belong in manifest.json');
      target('poster');
    }
    if (m.video) target('video');
  }
  for (const film of films) check(film, false);
  for (const n of numbers) {
    if (n === 1) continue;
    const story = manifest.find(m => m.n === n);
    if (!story) throw Error('Unknown story ' + n);
    const name = String(n).padStart(3, '0') + '-' + story.slug;
    check({ ...story, watch: 'p/' + name + '.html', source: 'src/' + name + '.js' }, true);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  checkFilms(JSON.parse(read('p/built.json')));
  console.log('Gallery film links passed');
}
