/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: 'd634718757e9',
  chair: 'e8d4f44bfd52',
  pregnant: '963db0a42f2b',
  elder: '0a6f58275890',
  parent: 'aca6e43c5b53',
  walker: 'd58255bfbced',
  judge: '37605b318188',
  pilar: '08cb1dc5b166',
  surfer: '95cdb93f6628',
  bike: 'cbff996dba6e',
  family: '57f7781a781c',
  santa: '979b38e8d8d8',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
