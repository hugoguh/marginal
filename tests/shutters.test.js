/* The window shutters: they stir when you come into the gap between a parked car and a house. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNE } from '../src/rules/tune.js';
import { bare, create, run, buildStreet } from './helpers.js';

/* a car at 6, with 80 cm between it and the house, and a shutter beside it */
function gap(who = 'walker') {
  const S = bare();
  S.cars[0].z = TUNE.wall + 0.8 + 0.93;
  S.doors = [{ x: 6, z: TUNE.wall, reach: 0.5, hx: 0.12, car: 1, open: 0, since: null, done: false }];
  const G = create({ who, street: S, untimed: true, steady: true });
  Object.assign(G, { x: 2, z: TUNE.wall + 0.3 });
  return { G, S, shutter: S.doors[0] };
}
const ahead = { x: 1, z: 0 };

test('it warns first, opens once, and stays shut after', () => {
  const { G, shutter } = gap();
  G.x = 5;
  run(G, null, 0.2);
  assert.ok(shutter.warn && shutter.open === 0, 'the warning comes first');
  run(G, null, 0.8);
  assert.equal(shutter.open, 1);
  run(G, null, TUNE.shutter.open + 1);
  assert.ok(shutter.done && shutter.open === 0);
  run(G, null, 3);
  assert.equal(shutter.open, 0);
});

test('nothing happens from the road side of the car, or once the car is gone', () => {
  const outside = gap();
  Object.assign(outside.G, { x: 5, z: 0.5 });
  run(outside.G, null, 2);
  assert.equal(outside.shutter.since, null);
  const towed = gap();
  towed.S.cars[0].state = 'gone';
  towed.G.x = 5;
  run(towed.G, null, 2);
  assert.equal(towed.shutter.since, null);
});

test('it catches everybody in the gap, the smallest child too', () => {
  for (const who of ['walker', 'child', 'elder']) {
    const { G, shutter } = gap(who);
    Object.assign(shutter, { open: 1, done: true });
    Object.assign(G, { x: 4.5, z: TUNE.wall + G.W.hz + 0.02 });
    const events = run(G, ahead, 2);
    assert.ok(
      events.some((e) => e.t === 'bump' && e.on === 'door'),
      who,
    );
  }
});

test('shutters are only where a parked car leaves a narrow way beside a house', () => {
  let total = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed);
    for (const d of S.doors) {
      const car = S.cars.find((c) => c.id === d.car),
        room = car.z - (car.hz || 0.93) - TUNE.wall;
      assert.ok(room >= TUNE.shutter.gap[0] && room <= TUNE.shutter.gap[1], `street ${seed}: ${room}`);
      total++;
    }
  }
  assert.ok(total > 50, `${total} shutters in 100 streets`);
});

test('whoever stops at the warning is not hit, however long they are', () => {
  for (const who of ['walker', 'child', 'parent', 'bike', 'chair', 'elder']) {
    const { G, shutter } = gap(who);
    Object.assign(G, { x: 1, z: TUNE.wall + G.W.hz + 0.02 });
    let hit = false;
    for (let n = 0; n < 600 && !shutter.done; n++) {
      const events = run(G, shutter.since === null ? ahead : null, 1 / 60);
      hit ||= events.some((e) => e.t === 'bump' && e.on === 'door');
    }
    assert.ok(shutter.done && !hit, who);
  }
});

test('whoever walks on without a look is hit, however quick they are', () => {
  for (const who of ['walker', 'child', 'parent', 'bike', 'chair', 'elder', 'surfer']) {
    const { G, shutter } = gap(who);
    Object.assign(G, { x: 0, z: TUNE.wall + G.W.hz + 0.02 });
    const events = run(G, ahead, 3);
    assert.ok(shutter.since !== null, `${who}: it never stirred`);
    assert.ok(
      events.some((e) => e.t === 'bump' && e.on === 'door'),
      who,
    );
  }
});
