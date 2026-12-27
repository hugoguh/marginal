import test from 'node:test';
import assert from 'node:assert/strict';
import { boxOf, createFollower, free } from '../src/view/follow.js';
import family, { clawScene } from '../src/content/characters/family.js';
import { TUNE } from '../src/rules/tune.js';
import { bare, create, run } from './helpers.js';

const KID = { long: 0.15, wide: 0.2, her: { hx: 0.28, hz: 0.24 }, inner: true };

/* walk about a street, steering at random, road included, with one child in tow */
test('a child is never further toward the road than dad, and keeps out of things', () => {
  let n = 0,
    out = 0,
    inside = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const G = create({ who: 'family', seed }),
      follow = createFollower({ ...KID, back: 0.75 });
    G.steady = G.untimed = true;
    let ang = Math.PI / 2,
      a = 0,
      k = seed;
    const dice = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let f = 0; f < 3600; f++) {
      if (f % 40 === 0) a = (dice() - 0.5) * (dice() < 0.15 ? 6 : 2.6);
      G.patience = 100;
      G.step({ x: Math.cos(a), z: Math.sin(a) }, 1 / 60);
      G.take();
      if (Math.hypot(G.vx, G.vz) > 0.35) ang = Math.atan2(G.vx, G.vz * 0.7);
      if (G.inside) continue;
      const liked = { x: 0.55 * Math.sin(ang), z: -0.55 * Math.cos(ang), turn: 0 },
        bunch = G.z > 0 ? { x: -0.3, z: -0.3 } : null,
        p = follow({ world: G, x: G.x, z: G.z, ang, liked, abyss: false, dt: 1 / 60, bunch });
      n++;
      if (p.z > G.z + 0.01) out++;
      const { hx, hz } = boxOf(KID.long, KID.wide, p.turn);
      if (G.z <= 0 && !free(G, p.x, p.z, { hx: hx - 0.05, hz: hz - 0.05 }, false)) inside++;
    }
  }
  console.log(`child: further out than dad ${out}, inside something ${((100 * inside) / n).toFixed(1)}% of ${n}`);
  assert.equal(out, 0);
  assert.ok(inside / n < 0.02, `${inside} of ${n}`);
});

test('the road costs a family double, and a zebra crossing nothing extra', () => {
  const cost = (who) => {
    const G = create({ who, street: bare() });
    Object.assign(G, { x: 3, z: 0.6, onRoad: true, patience: 100 });
    G.S.crossings = [];
    run(G, null, 2);
    return 100 - G.patience;
  };
  const extra = cost('family') - cost('child');
  assert.ok(Math.abs(extra - TUNE.drain.road * 2) < 0.4, `${extra}`);
  assert.equal(family.traits.roadCost, 2);
});

test('the clock and patience wait while the claw works', () => {
  const G = create({ who: 'family', street: bare() });
  Object.assign(G, { x: 3.4, charge: 100, patience: 60 });
  assert.ok(G.act('power'));
  const { left, patience } = G;
  run(G, null, family.powerTime - 0.2);
  assert.equal(G.left, left);
  assert.ok(G.patience >= patience);
  run(G, null, 1);
  assert.ok(G.left < left);
});

test('while the claw works, nobody goes into the road', () => {
  for (const z of [-2.3, -1.6, -0.9, -0.1, 0.5, 1.6])
    for (const x of [-4, 0, 1.5, 5]) {
      const at = clawScene({ x: 0, z }, x);
      for (const place of [at.cabinet, at.joystick, at.orders, at.leo, at.waiting])
        assert.ok(place.z <= -0.3 && place.z >= -2.3, `dad ${z}, car ${x}: ${JSON.stringify(place)}`);
    }
});

test('no child stands further toward the car than the cabinet', () => {
  for (const x of [-5, -3, 3, 4, 5]) {
    const at = clawScene({ x: 0, z: -1.2 }, x),
      toward = Math.sign(x);
    for (const kid of [at.joystick, at.orders]) assert.ok(x < 0 || (at.cabinet.x - kid.x) * toward > 0, `car ${x}`);
  }
});

test('while the claw works, nobody stands in anybody', () => {
  /* half sizes along the street and across it */
  const size = { dad: [0.28, 0.24], cabinet: [0.25, 0.31], joystick: [0.15, 0.2], orders: [0.15, 0.2] };
  for (let z = -2.3; z <= 1.6; z += 0.05)
    for (const x of [-4, 0, 1.5, 3.3, 5]) {
      const at = { ...clawScene({ x: 0, z }, x), dad: { x: 0, z } },
        names = Object.keys(size);
      for (const [i, a] of names.entries())
        for (const b of names.slice(i + 1))
          assert.ok(
            Math.abs(at[a].x - at[b].x) >= size[a][0] + size[b][0] || Math.abs(at[a].z - at[b].z) >= size[a][1] + size[b][1],
            `dad ${z.toFixed(2)}, car ${x}: ${a} is in ${b}`,
          );
    }
});

test('a sign or the police arriving does not cut the claw short', () => {
  const G = create({ who: 'family', street: bare() });
  Object.assign(G, { x: 3.4, charge: 100, calls: 5, patience: 100 });
  G.phone = { to: 'police', id: -1, step: 2, odds: [1, 1, 1], res: [true, true], t: 0 };
  assert.ok(G.act('power'));
  const events = run(G, null, 3);
  assert.ok(
    events.some((e) => e.t === 'police' && e.got === 2),
    'no police',
  );
  assert.ok(G.lock > family.powerTime - 3.1, `lock ${G.lock}`);
});
