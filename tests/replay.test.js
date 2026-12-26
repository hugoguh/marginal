/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: '7454d468e28b',
  chair: '095fc4273c18',
  pregnant: '459091deaaaf',
  elder: '1ac5db76bec7',
  parent: 'd6e589888470',
  walker: 'a0d6906a488e',
  judge: '821c70f7fb1a',
  santa: '1a3e9f2db90b',
  pilar: 'cf44b3114d5b',
  surfer: '93033d1bfa9a',
  bike: 'd49139a7846f',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
