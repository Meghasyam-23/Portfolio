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

// The manifest preserves path case even on a case-insensitive development disk.
for (const path of files) {
  assert(statSync('site/' + path).isFile(), 'Expected a file at ' + path);
  if (!path.endsWith('.html')) continue;
  const html = read(path).toString();
  let pageCVLinks = 0;
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(ref, origin + path);
    if (url.origin !== new URL(origin).origin) continue;
    const target = decodeURIComponent(url.pathname.slice(1));
    assert(files.has(target), path + ' links to a missing or incorrectly cased file ' + target);
    if (target === cv) pageCVLinks++;
  }
  if (path.endsWith('index.html')) {
    assert.equal(pageCVLinks, path === 'about/index.html' ? 2 : 1, 'Unexpected CV link count on ' + path);
    cvLinks += pageCVLinks;
  }
  assert(html.includes('rel="icon"'), 'Missing icon on ' + path);
}

const oldPages = ['projects.html', ...[
  'air-drawing', 'ames-nocturne', 'cinematic-almanac', 'compliance-engine',
  'cyclone-connect', 'plant-disease-detection', 'roguelike', 'xv6-scheduler'
].map(slug => 'Projects/' + slug + '.html')];
for (const path of oldPages) {
  assert(files.has(path), 'Missing old URL ' + path);
  const destination = read(path).toString().match(/http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];
  assert(destination, 'Missing redirect on ' + path);
  const url = new URL(destination, origin + path);
  assert(url.href.startsWith(origin + 'projects/') && files.has(url.pathname.slice(1)),
    'Invalid redirect on ' + path);
}
for (const icon of ['favicon.ico', 'favicon.svg']) assert(read(icon).length > 0);
const original = readPublicCV();
for (const path of [cv, oldCV]) {
  assert(files.has(path) && read(path).equals(original), 'Public CV mismatch at ' + path);
}
console.log('Checked generated paths, internal links, legacy URLs, icons and', cvLinks, 'CV links.');
