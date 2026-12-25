/* Biscuit. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { dogSpot } from '../src/content/characters/walker.js';

/* a bug from December 2026: without the road, the dog walked beside her on air */
test('when the road is an abyss, the dog has ground under all four paws', () => {
  for (let z = -2.3; z <= 0; z += 0.05)
    for (let ang = -3.1; ang <= 3.1; ang += 0.1) {
      const dog = dogSpot(z, ang, true);
      for (const [x, y] of [
        [-0.12, 0.27],
        [0.12, 0.27],
        [-0.12, -0.27],
        [0.12, -0.27],
      ]) {
        /* the paw, seen from her, and then across the street */
        const px = dog.x + x * Math.cos(dog.turn) + y * Math.sin(dog.turn),
          pz = dog.z - x * Math.sin(dog.turn) + y * Math.cos(dog.turn),
          across = z - px * Math.sin(ang) + pz * Math.cos(ang);
        assert.ok(across < 0, `she is at ${z.toFixed(2)}, looks ${ang.toFixed(1)}, a paw is at ${across.toFixed(2)}`);
      }
    }
});

test('on the plank he stays on the plank', () => {
  const { x, z } = dogSpot(0.5, 1.5, true);
  assert.ok(Math.abs(x) + 0.12 < 0.52 && Math.abs(z) + 0.27 < 0.75);
});
