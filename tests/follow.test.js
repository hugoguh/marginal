import test from 'node:test';
import assert from 'node:assert/strict';
import { boxOf, createFollower, createTrail, free } from '../src/view/follow.js';
import { dogSpot } from '../src/content/characters/walker.js';
import { bare, create } from './helpers.js';

const DOG = { long: 0.62, wide: 0.14, her: { hx: 0.3, hz: 0.26 } };

test('the way back is where she came from, also when she turns round', () => {
  const trail = createTrail();
  for (let x = 0; x <= 10; x += 0.05) trail.push(x, -1.3);
  assert.ok(Math.abs(trail.at(1, 10, -1.3).x - 9) < 0.2);
  for (let x = 10; x >= 8; x -= 0.05) trail.push(x, -1.3);
  const back = trail.at(1, 8, -1.3);
  assert.ok(Math.abs(back.x - 9) < 0.2, `behind her is at ${back.x.toFixed(2)}`);
});

/* walk about a street, steering at random, and count the pictures in which the dog is inside something */
function stroll(seed, abyss, follow) {
  const G = create({ who: 'walker', seed });
  G.steady = G.untimed = true;
  let ang = Math.PI / 2,
    a = 0,
    inside = 0,
    onHer = 0,
    jumps = 0,
    last = null,
    n = 0,
    k = seed;
  const dice = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let f = 0; f < 3600; f++) {
    if (f % 40 === 0) a = (dice() - 0.5) * (dice() < 0.15 ? 6 : 2);
    G.patience = 100;
    G.step({ x: Math.cos(a), z: Math.sin(a) }, 1 / 60);
    G.take();
    if (Math.hypot(G.vx, G.vz) > 0.35) ang = Math.atan2(G.vx, G.vz * 0.7);
    if (G.inside || G.z > 0) {
      last = null;
      continue;
    }
    const liked = dogSpot(G.z, ang, abyss),
      p = follow({ world: G, x: G.x, z: G.z, ang, liked, abyss, dt: 1 / 60 }),
      { hx, hz } = boxOf(DOG.long, DOG.wide, p.turn);
    n++;
    /* 5 cm of overlap cannot be seen */
    if (!free(G, p.x, p.z, { hx: hx - 0.05, hz: hz - 0.05 }, abyss)) inside++;
    const off = { x: p.x - G.x, z: p.z - G.z };
    if (Math.hypot(off.x, off.z) < 0.4) onHer++;
    /* his place next to her, from one picture to the next */
    if (last && Math.hypot(off.x - last.x, off.z - last.z) > 0.3) jumps++;
    last = off;
  }
  return { inside, onHer, jumps, n };
}

test('the dog does not walk through things, stand on her, or jump about', () => {
  for (const abyss of [false, true]) {
    let inside = 0,
      today = 0,
      onHer = 0,
      jumps = 0,
      n = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const after = stroll(seed, abyss, createFollower(DOG));
      /* how it was: always where he likes to be */
      const before = stroll(seed, abyss, ({ x, z, ang, liked }) => ({
        x: x + liked.x * Math.cos(ang) + liked.z * Math.sin(ang),
        z: z - liked.x * Math.sin(ang) + liked.z * Math.cos(ang),
        turn: ang + liked.turn,
      }));
      inside += after.inside;
      today += before.inside;
      onHer += after.onHer;
      jumps += after.jumps;
      n += after.n;
    }
    const pc = (k) => `${((100 * k) / n).toFixed(1)}%`;
    console.log(`abyss ${abyss}: inside something ${pc(inside)} (was ${pc(today)}), on her ${pc(onHer)}, jumps ${jumps} of ${n}`);
    assert.ok(inside / n < 0.02 && inside < today / 8, `${inside} of ${n}, was ${today}`);
    assert.ok(onHer / n < 0.02, `on her in ${onHer} of ${n}`);
    assert.ok(jumps < n / 10000, `${jumps} jumps in ${n}`);
  }
});

test('beside her when there is room, behind her along a car, and back again', () => {
  const G = create({ who: 'walker', street: bare() });
  G.S.cars[0].z = -0.5;
  const follow = createFollower(DOG),
    seen = [];
  for (let x = 0; x < 14; x += 0.05) {
    const p = follow({ world: G, x, z: -1.7, ang: Math.PI / 2, liked: dogSpot(-1.7, Math.PI / 2, false), abyss: false, dt: 1 / 60 });
    seen.push({ x, dog: p });
  }
  const at = (x) => seen.find((s) => s.x >= x).dog;
  assert.ok(at(1).z > -1.2, 'not beside her before the car');
  assert.ok(Math.abs(at(6).z + 1.7) < 0.1 && at(6).x < 5.6, `not behind her at the car: ${JSON.stringify(at(6))}`);
  assert.ok(at(13).z > -1.2, 'did not come back');
});
