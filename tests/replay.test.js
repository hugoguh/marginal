/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: '7454d468e28b',
  chair: 'd7ddfae3487d',
  pregnant: '5692b0235aab',
  elder: '8ceeb7afef9e',
  parent: '7c4de41f800b',
  walker: '88fec3c5a54a',
  judge: 'ee9ced5035cc',
  santa: 'eda297b0ea20',
  pilar: 'cf44b3114d5b',
  surfer: 'e18f17682a98',
  bike: '48fdd8c6b74e',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
