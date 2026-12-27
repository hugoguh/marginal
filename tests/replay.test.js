/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: '59338a49160e',
  chair: 'd7ddfae3487d',
  pregnant: '5692b0235aab',
  elder: '8ceeb7afef9e',
  parent: '865edb9de6c6',
  walker: '12270086673e',
  judge: 'ee9ced5035cc',
  santa: 'eda297b0ea20',
  pilar: '8664afd91ced',
  surfer: '687eb8fd7604',
  bike: '306a91fbd86b',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
