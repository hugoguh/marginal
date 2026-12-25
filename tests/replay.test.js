/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: '65a3816783ee',
  chair: '095fc4273c18',
  pregnant: '7301be4d6d1d',
  elder: 'ef3d55723326',
  parent: '953ef5d11f1f',
  walker: '354e8b057194',
  judge: 'dd8a96103968',
  santa: '51b904a51a7f',
  pilar: '51064dcb7015',
  surfer: '8abb0faadd18',
  bike: 'e4fccf6aa215',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
