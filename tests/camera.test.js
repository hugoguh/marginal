/* Can you see yourself? */
import test from 'node:test';
import assert from 'node:assert/strict';
import { create, buildStreet } from './helpers.js';
import { CAMERAS, pastCorner } from '../src/content/cameras.js';
import { CHARACTERS } from '../src/content/characters/index.js';

/* a bug from December 2026: whoever came out of the house with the soup stayed hidden behind its corner */
test('coming out of a house, the street camera sees you, and keeps seeing you as you walk on', () => {
  let houses = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const S = buildStreet(seed);
    for (const h of S.segs.filter((s) => s.k === 'jut'))
      for (const { id } of CHARACTERS) {
        const { W } = create({ who: id, street: S });
        houses++;
        for (let x = h.x1 + 0.7 + W.hx - W.ox; x < h.x1 + 8; x += 0.1) {
          const me = { x, z: -1.3 },
            cam = CAMERAS.street.shot(me, pastCorner(S.segs, x)).p;
          if (cam[0] >= h.x1) continue;
          /* where the line from the camera to you passes the corner of the house */
          const z = me.z + ((cam[2] - me.z) * (x - h.x1)) / (x - cam[0]);
          assert.ok(z > h.z + 0.1, `${id}, street ${seed}: hidden ${(x - h.x1).toFixed(1)} m after the house`);
        }
      }
  }
  assert.ok(houses > 0);
});
