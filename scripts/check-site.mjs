import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readPublicCV} from '../catalog/public-cv.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => readFileSync('site/' + path);
const files = new Set(JSON.parse(read('.generated.json')));
const profile = JSON.parse(readFileSync('catalog/profile.json'));
const cv = 'media/' + profile.cv;
const oldCV = 'assets/Data/Meghasyam_Peddireddy_CV.pdf';
const origin = 'https://portfolio.invalid/';
let cvLinks = 0;

function checkRef(path, ref) {
  const url = new URL(ref, origin + path);
  if (url.origin !== new URL(origin).origin) return;
  let target = decodeURIComponent(url.pathname.slice(1));
  // Pages link to folders; the host serves each folder's index.html.
  if (target === '' || target.endsWith('/')) target += 'index.html';
  assert(!/(^|\/)index\.html([?#]|$)/.test(ref), path + ' links to ' + ref + ' instead of its folder');
  assert(files.has(target), path + ' links to a missing or incorrectly cased file ' + target);
  if (url.hash) {
    const id = decodeURIComponent(url.hash.slice(1));
    assert(read(target).toString().includes('id="' + id + '"'), path + ' has a broken fragment ' + ref);
  }
  return target;
}

// The manifest preserves path case even on a case-insensitive development disk.
for (const path of files) {
  assert(statSync('site/' + path).isFile(), 'Expected a file at ' + path);
  if (path.startsWith('media/responsive/')) {
    assert.match(path, /^media\/responsive\/[a-z]+(?:-[a-z]+)*-\d+\.(avif|webp)$/);
  }
  if (path.endsWith('.css')) {
    for (const [, ref] of read(path).toString().matchAll(/url\(["']?(media\/[^)"']+)/g)) {
      checkRef(path, ref);
    }
  }
  if (!path.endsWith('.html')) continue;
  const html = read(path).toString();
  let pageCVLinks = 0;
  for (const [, ref] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (checkRef(path, ref) === cv) pageCVLinks++;
  }
  for (const [, candidates] of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const candidate of candidates.split(',')) {
      const [ref, width] = candidate.trim().split(/\s+/);
      const file = checkRef(path, ref);
      const pixels = file.match(/-(\d+)\.(avif|webp)$/)?.[1];
      assert.equal(width, pixels + 'w', 'Invalid width for ' + file);
    }
  }
  if (path.endsWith('index.html')) {
    assert.equal(pageCVLinks, path === 'about/index.html' ? 2 : 1, 'Unexpected CV link count on ' + path);
    cvLinks += pageCVLinks;
  }
  assert(html.includes('rel="icon"'), 'Missing icon on ' + path);
}

const home = read('index.html').toString();
for (const id of ['work', 'selected', 'contact']) checkRef('index.html', '#' + id);
if (profile.opening.startsWith('responsive/')) {
  assert.match(home, /<img [^>]*srcset="[^"]+"[^>]*fetchpriority="high"/, 'Missing responsive hero');
}
for (const name of ['inter-tight', 'instrument-serif']) {
  assert.equal(read('media/' + name + '.woff2').toString('ascii', 0, 4), 'wOF2');
}
const oldPages = {
  'projects.html': 'projects/index.html',
  'Projects/air-drawing.html': 'projects/air-drawing/index.html',
  'Projects/ames-nocturne.html': 'projects/ames-nocturne/index.html',
  'Projects/cinematic-almanac.html': 'projects/cinematic-almanac/index.html',
  'Projects/compliance-engine.html': 'projects/compliance/index.html',
  'Projects/cyclone-connect.html': 'projects/cyclone-connect/index.html',
  'Projects/plant-disease-detection.html': 'projects/plant-disease/index.html',
  'Projects/roguelike.html': 'projects/roguelike/index.html',
  'Projects/xv6-scheduler.html': 'projects/xv6/index.html'
};
for (const [path, expected] of Object.entries(oldPages)) {
  assert(files.has(path), 'Missing old URL ' + path);
  const destination = read(path).toString().match(/http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];
  assert(destination, 'Missing redirect on ' + path);
  // Hidden projects fall back to the catalog instead of a missing detail page.
  assert.equal(checkRef(path, destination), files.has(expected) ? expected : 'projects/index.html',
    'Wrong legacy destination for ' + path);
}
for (const icon of ['favicon.ico', 'favicon.svg']) assert(read(icon).length > 0);
const original = readPublicCV();
assert.deepEqual([...files].filter(path => /\.pdf$/i.test(path)).sort(), [cv, oldCV].sort());
for (const path of [cv, oldCV]) {
  assert(files.has(path) && read(path).equals(original), 'Public CV mismatch at ' + path);
}
console.log('Verified', files.size, 'files, anchors, responsive media, fonts, 10 legacy URLs and', cvLinks, 'CV links.');
