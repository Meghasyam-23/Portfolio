// Read-only preflight. Don't echo identities, config values or commit headers.
import {spawnSync} from 'node:child_process';
import {realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {publicCVPath, verifyPublicCV} from '../catalog/public-cv.mjs';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
function fail(message) {
  console.error(message);
  process.exit(1);
}
function git(...args) {
  const result = spawnSync('git', ['--no-optional-locks', ...args], {encoding: 'utf8'});
  if (result.status !== 0) fail('Cannot verify Git checkout or identity. Check your settings locally.');
  return result.stdout.trimEnd();
}

if (realpathSync(git('rev-parse', '--show-toplevel')) !== root) {
  fail('Wrong repository. Open the dedicated portfolio checkout before using Git.');
}
for (const key of ['GIT_AUTHOR_IDENT', 'GIT_COMMITTER_IDENT']) {
  const ident = git('var', key);
  if (!/<[^<>@\s]+@[^<>@\s]+> \d+ [+-]\d{4}$/.test(ident) ||
      /(?:gh[pousr]_|github_pat_|glpat-)/i.test(ident)) {
    fail('Check your Git name and email. An identity is malformed or resembles a credential.');
  }
}
const staged = git('diff', '--cached', '--name-only', '-z').split('\0').filter(Boolean);
if (staged.some(path => /^(site|experiments|catalog\/media\/CV)\//.test(path))) {
  fail('Review the staging area. Generated files, experiments or a private preview CV are staged.');
}
const publicPath = 'catalog/' + publicCVPath;
if (staged.includes(publicPath)) {
  const pdf = spawnSync('git', ['--no-optional-locks', 'show', ':' + publicPath], {maxBuffer: 16 * 1024 * 1024});
  if (pdf.status !== 0) fail('Cannot verify the staged public CV.');
  verifyPublicCV(pdf.stdout);
}
console.log('Portfolio repository and Git identity formats verified. Staged paths:', staged.length);
