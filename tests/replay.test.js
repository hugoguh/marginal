/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: '41d0100a53ff',
  chair: '1a9680112018',
  pregnant: '4df3da50b766',
  elder: '90232f603476',
  parent: '4cc6e7898195',
  walker: '96e85140d2bb',
  judge: '37605b318188',
  santa: 'de5483415ea2',
  pilar: '81d6c4368385',
  surfer: '965f14719742',
  bike: '5751bb3c3e92',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
