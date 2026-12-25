/* npm run record: writes new fingerprints into street.test.js and replay.test.js.
   Only after you changed how streets are built or how the game plays, on purpose. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildStreet } from './helpers.js';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const change = (name, pattern, text) => {
  const file = new URL(name, import.meta.url),
    old = readFileSync(file, 'utf8');
  if (!pattern.test(old)) throw new Error(`${name}: nothing to replace`);
  writeFileSync(file, old.replace(pattern, text));
};
const quoted = (list) => list.map((hash) => `'${hash}'`).join(', ');

const streets = [1, 2, 3].map((seed) =>
  createHash('sha256')
    .update(JSON.stringify(buildStreet(seed)))
    .digest('hex')
    .slice(0, 12),
);
change('street.test.js', /\['[0-9a-f]{12}', '[0-9a-f]{12}', '[0-9a-f]{12}'\]/, `[${quoted(streets)}]`);

const walks = CHARACTERS.map(({ id }) => `  ${id}: '${fingerprint(id)}',\n`).join('');
change('replay.test.js', /const RECORDED = \{[^}]*\};/, `const RECORDED = {\n${walks}};`);
console.log('Recorded. Look at the changes with git diff, and run npm test.');
