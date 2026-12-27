/* How the game behaves. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, reachable, run } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { PROPS } from '../src/content/props.js';
import { BLOCKS } from '../src/content/blocks.js';
import { EVENTS } from '../src/rules/events.js';
import { TUNE } from '../src/rules/tune.js';

const forward = { x: 1, z: 0 };
/* a house that leaves 55 cm of sidewalk */
function narrow() {
  const S = bare();
  S.cars = [];
  S.shopX = 60;
  S.segs = [
    { k: 'house', x0: -20, x1: 5, z: -2.6 },
    { k: 'jut', x0: 5, x1: 13, z: -0.55 },
    { k: 'house', x0: 13, x1: 200, z: -2.6 },
  ];
  return S;
}

test('a car on the sidewalk stops you', () => {
  const G = create({ who: 'child', street: bare() });
  run(G, forward, 5);
  assert.ok(G.x < 6 - 2.05);
});

test('crowning works once per car, does no damage and charges the power', () => {
  const G = create({ who: 'elder', street: bare() });
  run(G, forward, 5);
  const before = G.charge;
  assert.ok(G.act('crown'));
  run(G, null, 1.2);
  assert.ok(!G.act('crown'));
  assert.equal(G.crowns, 1);
  assert.ok(G.charge > before + 30);
  assert.equal(G.S.cars[0].state, 'solid');
});

test('wheels cannot leave or climb the curb, except at a ramp', () => {
  let G = create({ who: 'chair', street: bare() });
  G.x = 3;
  run(G, { x: 0, z: 1 }, 2);
  assert.ok(!G.onRoad);
  G = create({ who: 'chair', street: bare() });
  G.x = 1;
  run(G, { x: 0, z: 1 }, 1);
  assert.ok(G.onRoad);
  G.x = 3;
  run(G, { x: 0, z: -1 }, 0.8);
  assert.ok(G.onRoad);
});

test('the police always act for the judge', () => {
  for (let seed = 1; seed < 30; seed++) {
    const G = create({ who: 'judge', seed, street: bare() });
    run(G, forward, 4);
    assert.ok(G.act('call'));
    run(G, null, 7);
    assert.notEqual(G.S.cars[0].state, 'solid');
  }
});

test('the police tow a car for everybody else about 3 times in 100', () => {
  const N = 3000;
  let towed = 0;
  for (let seed = 1; seed <= N; seed++) {
    const G = create({ who: 'child', seed, street: bare() });
    Object.assign(G, { x: 3.6, calls: 5, patience: 100 });
    G.act('call');
    run(G, null, 7);
    if (G.S.cars[0].state !== 'solid') towed++;
  }
  assert.ok(towed / N > 0.018 && towed / N < 0.05, `got ${towed / N}`);
});

test('reporting a sign adds a sign', () => {
  const S = bare();
  S.cars = [];
  S.signs = [{ id: 9, x: 5, z: -1.36, hx: 0.27, hz: 0.475, big: true, state: 'solid' }];
  const G = create({ who: 'elder', street: S });
  G.x = 3.6;
  assert.ok(G.act('call'));
  run(G, null, 7);
  assert.equal(S.signs.length, 2);
  assert.equal(G.tickets, 1);
});

test('patience at zero buys a car, and the shop closes on time', () => {
  let G = create({ who: 'child', street: bare() });
  G.patience = 0.1;
  run(G, null, 2);
  assert.equal(G.over, 'snap');
  G = create({ who: 'child', street: bare() });
  G.left = 0.5;
  run(G, null, 1);
  assert.equal(G.over, 'closed');
});

test('traffic puts you back on the sidewalk', () => {
  const G = create({ who: 'child', seed: 2, street: bare() });
  let hit = false;
  for (let k = 0; k < 60 * 25 && !hit; k++) {
    G.patience = 90;
    G.step({ x: 0, z: G.z < 1.7 ? 1 : 0 }, 1 / 60);
    hit = G.take().some((e) => e.t === 'hit');
  }
  assert.ok(hit);
  assert.ok(G.z <= 0.3);
});

test('Santa does not fit the narrow part, so he goes through the house', () => {
  const G = create({ who: 'santa', street: narrow() });
  run(G, forward, 4);
  assert.ok(G.x < 5);
  assert.ok(G.act('enter'));
  assert.ok(run(G, null, 3.6).some((e) => e.t === 'leave'));
  assert.ok(G.x > 13);
});

test('there is a step at the door, so wheels stay outside', () => {
  const G = create({ who: 'chair', street: narrow() });
  run(G, forward, 3);
  assert.ok(G.act('enter'));
  assert.ok(run(G, null, 4).some((e) => e.t === 'step'));
  assert.ok(G.x < 5);
});

test('in a tight gap the car gets a scratch, and you pay for the paint, once for each car', () => {
  /* z of the car, and how far from it you walk */
  const pass = (who, z, away) => {
    const S = bare();
    Object.assign(S.cars[0], { x: 9, z });
    const G = create({ who, street: S, steady: true });
    G.z = z - 0.93 - G.W.hz - away;
    G.patience = 95;
    const bills = run(G, forward, 6).filter((e) => e.t === 'scratch').length;
    assert.ok(G.x > 9, `${who} did not get past`);
    assert.equal(G.bills, bills);
    return bills;
  };
  for (const who of ['chair', 'parent', 'bike']) {
    assert.equal(pass(who, -0.6, 0.05), 1, `${who}, tight`);
    assert.equal(pass(who, -0.6, 0.28), 0, `${who}, tight but keeping to the wall`);
    assert.equal(pass(who, 0.6, 0.05), 0, `${who}, with room to spare`);
  }
  assert.equal(pass('child', -0.6, 0.05), 0, 'on foot');
});

test('two powers take turns', () => {
  const S = bare();
  S.cars.push({ ...S.cars[0], id: 2, x: 30 });
  const G = create({ who: 'elder', street: S, untimed: true }),
    turns = [];
  for (const x of [3.4, 27.4]) {
    G.x = x;
    G.charge = 100;
    assert.ok(G.act('power'));
    turns.push(
      ...run(G, null, 5)
        .filter((e) => e.t === 'power')
        .map((e) => e.turn),
    );
  }
  assert.deepEqual(turns, [0, 1]);
});

test('the bicycle is a little quicker than walking, and stops when asked', () => {
  const measure = (who) => {
    const S = bare();
    S.cars = [];
    const G = create({ who, street: S });
    run(G, forward, 3);
    const x = G.x;
    run(G, null, 1.5);
    return { far: x, slide: G.x - x };
  };
  const bike = measure('bike'),
    child = measure('child');
  assert.ok(bike.far > child.far + 0.5 && bike.slide < 0.5);
});

test('good things in quick succession make a streak, and an accident ends it', () => {
  const S = bare();
  S.cars = [];
  S.pastries = [2, 3, 4].map((x, i) => ({ id: 50 + i, x, z: -1.3, got: false }));
  const G = create({ who: 'child', street: S });
  const events = run(G, forward, 2.5);
  assert.deepEqual(
    events.filter((e) => e.t === 'streak').map((e) => e.n),
    [2, 3],
  );
  assert.ok(G.bonus > 0 && G.bestStreak === 3);
});

test('a car in a real parking space can be crowned and reported too', () => {
  const S = bare();
  S.cars[0].legal = true;
  const G = create({ who: 'child', street: S });
  run(G, forward, 5);
  assert.ok(G.can().crown && G.can().call);
  G.act('crown');
  assert.equal(G.take().find((e) => e.t === 'crown').kind, 'legal');
});

/* a bug from December 2026: people got stuck next to things that no button could do anything about */
for (const { id: who } of CHARACTERS)
  test(`${who}: stuck behind a car, a sign or a post, there is always a button that works`, () => {
    for (let seed = 1; seed <= 25; seed++) {
      const G = create({ who, street: buildStreet(seed), untimed: true });
      let still = 0,
        last = G.x;
      while (still < 40 && !G.over) {
        G.patience = 90;
        G.step(forward);
        G.take();
        still = Math.abs(G.x - last) < 1e-4 ? still + 1 : 0;
        last = G.x;
      }
      if (G.over) continue;
      const front = G.x + G.W.ox + G.W.hx,
        block = G.solids().find((b) => b.k !== 'door' && Math.abs(b.x - b.hx - front) < 0.1 && Math.abs(b.z - G.z) < b.hz + G.W.hz);
      /* flowers have a right to be here, and there is room around them */
      if (!block || (block.k === 'post' && PROPS[block.ref.k].belongs)) continue;
      const can = G.can();
      assert.ok(can.call, `street ${seed}: no call next to a ${block.k}`);
      if (block.k === 'car') assert.ok(can.crown, `street ${seed}: no crown next to a car`);
      assert.ok(G.act(block.k === 'car' ? 'crown' : 'call'));
    }
  });

/* more of the same family: things that leave you waiting for nothing */
for (const { id: who } of CHARACTERS) {
  test(`${who}: every button works, ends, and gives the buttons back`, () => {
    for (const name of ['crown', 'power', 'call', 'favor']) {
      const G = create({ who, street: bare(), untimed: true, steady: true });
      run(G, forward, 5);
      G.charge = 100;
      G.patience = 95;
      assert.ok(G.act(name), `${name} did nothing`);
      run(G, null, 10);
      assert.ok(!G.lock && !G.phone && !G.over, `${name} never ended`);
      if (name === 'power' || name === 'favor') {
        run(G, forward, 4);
        assert.ok(G.x > 8, `the way is still closed after ${name}`);
      }
    }
  });

  test(`${who}: a shutter always lets you go in the end`, () => {
    const S = bare();
    S.cars = [];
    S.doors = [{ x: 6, z: -2.6, reach: 0.5, hx: 0.12, open: 1, since: null, done: true }];
    const G = create({ who, street: S, untimed: true, steady: true });
    /* open for good is the worst it can do: the car is gone, so there is room beside it */
    for (let n = 0; n < 20; n++) {
      G.patience = 95;
      run(G, forward, 1);
    }
    assert.ok(G.x > 8);
  });
}

test('a post beside you is no reason to call, a post in front of you is', () => {
  const S = bare();
  S.cars = [];
  S.posts = [{ x: 4, z: -0.15, hx: 0.1, hz: 0.1, k: 'bollard' }];
  const G = create({ who: 'walker', street: S });
  Object.assign(G, { x: 3, z: -1.6 });
  assert.ok(!G.can().call);
  G.z = -0.3;
  assert.ok(G.can().call);
});

test('a button that does nothing says why', () => {
  const G = create({ who: 'chair', street: bare() });
  G.x = -8;
  const why = (name) => {
    assert.ok(!G.act(name));
    return G.take().map((e) => e.why);
  };
  assert.deepEqual(why('crown'), ['noking']);
  assert.deepEqual(why('power'), ['charging']);
  assert.deepEqual(why('call'), ['nothing']);
  assert.deepEqual(why('favor'), ['nofavor']);
});

test('complain about a car at a crosswalk, and they remove the crosswalk', () => {
  const street = () => {
    const S = bare();
    S.cars[0].kind = 'painted';
    S.crossings = [6, 90];
    return S;
  };
  let G = create({ who: 'child', street: street() });
  G.x = 3.6;
  assert.ok(G.act('call'));
  assert.ok(run(G, null, 7).some((e) => e.t === 'unpainted'));
  assert.deepEqual(G.S.crossings, [90]);
  assert.equal(G.S.cars[0].state, 'solid');
  G = create({ who: 'judge', street: street() });
  G.x = 3.6;
  assert.ok(G.act('call'));
  run(G, null, 7);
  assert.equal(G.S.cars[0].state, 'leaving');
});

test('report that the sidewalk ends, and the council puts up a sign that says so', () => {
  const start = (who, x, noCar) => {
    const S = buildStreet(4, 'bakery', Array(3).fill('deadend')),
      car = S.cars.find((c) => c.kind === 'end');
    if (noCar) S.cars = S.cars.filter((c) => c !== car);
    const G = create({ who, street: S, steady: true });
    G.x = car.x + x;
    G.z = -1.2;
    return { G, S, car, end: S.ends[0] };
  };
  for (const { id } of CHARACTERS)
    for (const [x, noCar] of [
      [-3.4, false],
      [-3.9, false],
      [-2, true],
    ]) {
      const { G, S, car, end } = start(id, x, noCar);
      assert.ok(G.act('call'), id);
      assert.equal(G.phone.to, 'end');
      const events = run(G, null, 7),
        sign = S.signs.find((s) => s.says === 'end');
      assert.ok(events.some((e) => e.t === 'deadend') && sign && end.reported, id);
      assert.ok(
        sign.x < end.x && !(Math.abs(G.x + G.W.ox - sign.x) < G.W.hx + sign.hx && Math.abs(G.z - sign.z) < G.W.hz + sign.hz),
        `${id} is inside the sign`,
      );
      if (!noCar) assert.equal(car.state === 'solid', id !== 'judge', id);
      /* once is enough: the next call is about the car, or the sign */
      G.act('call');
      if (G.phone) assert.notEqual(G.phone.to, 'end');
      /* nobody may be locked in by it */
      assert.ok(reachable(id, S).ok, `${id} cannot go on`);
    }
});

/* a bug from December 2026: the warning about a sign came after the sign, where it warned nobody */
test('a sign about a sign stands before it, in view, and everybody can still pass', () => {
  for (const { id } of CHARACTERS.filter((c) => c.id !== 'judge'))
    for (let seed = 1; seed <= 12; seed++) {
      const S = buildStreet(seed, 'bakery', ['half', 'sign', 'full']),
        old = S.signs[0],
        G = create({ who: id, street: S, steady: true });
      G.x = old.x - old.hx - G.W.hx - G.W.ox - 0.3;
      G.z = -1.36;
      assert.ok(G.can().tip && G.can().callTo === 'council');
      assert.ok(G.act('call'));
      assert.ok(!G.can().tip, 'the hint should stop once you call');
      run(G, null, 7);
      const added = S.signs.at(-1),
        name = `${id}, street ${seed}`;
      assert.ok(added !== old && added.n && added.x < old.x && added.x > old.x - 9, name);
      assert.ok(G.x + G.W.ox + G.W.hx < added.x - added.hx, `${name}: not in front of the new sign`);
      assert.ok(
        G.solids().every((b) => b.k === 'door' || Math.abs(b.x - G.x - G.W.ox) >= b.hx + G.W.hx || Math.abs(b.z - G.z) >= b.hz + G.W.hz),
        name,
      );
      assert.ok(reachable(id, S).ok, `${name}: no way through`);
    }
});

test('the clock and your patience wait while a sign comes down', () => {
  const S = bare();
  S.cars = [];
  S.signs = [{ id: 9, x: 5, z: -1.36, hx: 0.27, hz: 0.475, big: true, state: 'solid' }];
  const G = create({ who: 'elder', street: S });
  G.x = 3.6;
  G.act('call');
  while (!G.show) G.step(null);
  const { left, patience } = G;
  run(G, null, 3);
  assert.ok(G.show > 0 && G.left === left && G.patience >= patience);
  run(G, null, 1);
  assert.ok(!G.show && !G.lock && G.left < left);
});

test('things for the council are pointed out once each', () => {
  const S = buildStreet(4, 'bakery', ['deadend', 'sign']),
    G = create({ who: 'child', street: S, untimed: true, steady: true });
  const told = [];
  for (const target of [S.ends[0].x - 9, S.ends[0].x - 9.2, S.signs[0].x - 1.6, S.signs[0].x - 1.7]) {
    G.x = target;
    G.z = -1.2;
    told.push(...run(G, null, 0.2).filter((e) => e.t === 'tip'));
  }
  assert.deepEqual(told.map((e) => e.about).sort(), ['council', 'end']);
});

test('the plank bar is empty when the plank breaks, and is only there on a plank', () => {
  const S = bare();
  S.cars = [];
  const G = create({ who: 'walker', street: S, untimed: true, steady: true });
  assert.equal(G.plankLeft(), null);
  G.x = 20;
  G.z = 0.95;
  G.step(null);
  assert.equal(G.plankLeft(), null, 'no bar on an ordinary road');
  G.setCliff(true);
  let last = 1;
  for (let k = 0; k < 600 && !G.take().some((e) => e.t === 'fall'); k++) {
    last = G.plankLeft();
    G.step(null);
  }
  assert.ok(last < 0.02, `it broke with ${last} left`);
  G.step(null);
  assert.equal(G.plankLeft(), null);
});

test('first the stone, then the cars: the parody waits for the poem, and only some people know it', () => {
  const heardBy = (who) => {
    const S = bare();
    S.stone = { x: 20, z: -1.25 };
    S.cars = [10, 30, 50].map((x, i) => ({ id: i + 1, x, z: 0.3, state: 'solid', crowned: false, style: 0 }));
    const G = create({ who, street: S, untimed: true, steady: true });
    G.z = -1.8;
    const heard = [];
    for (let k = 0; k < 60 * 30 && G.x < 60; k++) {
      G.patience = 90;
      G.step(forward);
      heard.push(...G.take().filter((e) => e.t === 'stone' || e.t === 'meet'));
    }
    return heard.map((e) => e.t + (e.n || ''));
  };
  for (const { id } of CHARACTERS) assert.deepEqual(heardBy(id), ['elder', 'walker'].includes(id) ? ['stone', 'meet1', 'meet2'] : [], id);
});

/* a bug from December 2026: a sign came down behind a child in the dead end, and closed the only way out */
test('no council sign ever locks you in, wherever you were standing', () => {
  const free = (G) => !G.solids().some((b) => b.k !== 'door' && Math.abs(b.x - G.x - G.W.ox) < b.hx + G.W.hx && Math.abs(b.z - G.z) < b.hz + G.W.hz),
    clearOfWall = (G) => G.z - G.W.hz >= G.wallAt(G.x + G.W.ox - G.W.hx, G.x + G.W.ox + G.W.hx);
  let calls = 0;
  for (const who of ['child', 'bike', 'chair', 'parent', 'santa'])
    for (const block of Object.keys(BLOCKS)) {
      const street = () => buildStreet(3, 'bakery', [block, 'full']);
      for (let x = 5; x < 21; x += 0.7)
        for (const z of [-2.1, -1.4, -0.7, -0.35]) {
          const S = street(),
            G = create({ who, street: S, steady: true, untimed: true });
          Object.assign(G, { x, z });
          if (!free(G) || !clearOfWall(G) || !['council', 'end'].includes(G.can().callTo)) continue;
          if (!reachable(who, S, G).ok) continue; /* cannot get here on foot in the first place */
          calls++;
          G.act('call');
          run(G, null, 11);
          assert.ok(reachable(who, S, G).ok, `${who} in "${block}" at ${x.toFixed(1)}, ${z}: locked in at ${G.x.toFixed(1)}`);
        }
    }
  assert.ok(calls > 200, `only ${calls} calls`);
});

test('the same painted car twice: the crosswalk can only be removed once', () => {
  const S = bare();
  S.cars[0].kind = 'painted';
  S.crossings = [6];
  const G = create({ who: 'child', street: S, untimed: true });
  G.x = 3.6;
  const calls = [0, 1].map(() => {
    assert.ok(G.act('call'));
    return run(G, null, 7).find((e) => e.t === 'unpainted' || e.t === 'ticket');
  });
  assert.deepEqual(
    calls.map((e) => e.t),
    ['unpainted', 'ticket'],
  );
  assert.equal(calls[1].id, null);
});

test('points: saved seconds count only against a clock, and scratches and road cost', () => {
  const score = (changes, options) => {
    const G = create({ who: 'child', street: bare(), ...options });
    return Object.assign(G, { over: 'win', x: 100, left: 60 }, changes).score();
  };
  assert.equal(score({}) - score({ unhurried: true }), 180);
  assert.ok(score({ bills: 1 }) < score({}) && score({ roadTime: 5 }) < score({}) && score({ crowns: 1 }) > score({}));
  assert.ok(score({ over: 'snap' }) < score({}));
  /* switching the clock back on just before the door does not help */
  const late = create({ who: 'child', street: bare(), untimed: true });
  run(late, null, 0.1);
  late.untimed = false;
  assert.equal(Object.assign(late, { over: 'win', x: 100, left: 60 }).score(), score({ patience: late.patience, unhurried: true }));
  assert.equal(score({ over: 'snap', x: 0, patience: 0, bills: 9 }), 0);
});

test('crowning from the plank does not give you a new plank', () => {
  const S = bare();
  S.cars = [{ id: 1, x: 24, z: -0.3, state: 'solid', crowned: false, style: 0 }];
  const G = create({ who: 'walker', street: S, untimed: true, steady: true });
  G.setCliff(true);
  Object.assign(G, { x: 21, z: 1 });
  run(G, null, 1);
  const before = G.plankLeft();
  assert.ok(G.act('crown'));
  run(G, null, 0.5);
  assert.ok(G.plankLeft() <= before && G.plankLeft() > 0);
});

test('every event carries only what events.js promises', () => {
  for (const { id } of CHARACTERS) {
    const G = create({ who: id, seed: 2, untimed: true });
    for (let k = 0; k < 3600 && !G.over; k++) {
      G.patience = 90;
      if (k % 50 === 0) G.act(['crown', 'call', 'power', 'favor', 'enter'][(k / 50) % 5]);
      G.step(k % 400 < 300 ? forward : { x: 1, z: 1 });
      for (const { t, ...rest } of G.take()) for (const key of Object.keys(rest)) assert.ok(EVENTS[t].includes(key), `${t}.${key}`);
    }
  }
});

/* a bug from December 2026: an arrow asked you to report the hydrangeas, and the council answered with a sign about a sign */
test('nobody reports the flowers, and a sign is only about a sign when there is one', () => {
  const at = (k) => {
    const S = bare();
    S.cars = [];
    if (k === 'sign') S.signs = [{ id: 9, x: 16, z: -1.36, hx: 0.27, hz: 0.475, big: true, state: 'solid' }];
    else S.posts = [{ x: 16, z: -1.3, hx: 0.3, hz: 0.3, k }];
    const G = create({ who: 'child', street: S, untimed: true });
    G.x = 15;
    return G;
  };
  const flowers = at('hydra');
  assert.equal(flowers.near(), null);
  assert.ok(!flowers.act('call'));
  for (const [k, says] of [
    ['bin', 'mind'],
    ['sign', undefined],
  ]) {
    const G = at(k);
    assert.ok(G.act('call'), k);
    run(G, null, 7);
    assert.equal(G.S.signs.at(-1).says, says);
    assert.equal(!!G.S.signs.at(-1).n, k === 'sign');
  }
});

/* a zebra crossing at 6 with no parked car, or with one just before it for the lane next to the curb */
function zebra(parked) {
  const S = bare();
  S.crossings = [6];
  S.cars = parked ? [{ id: 1, x: 10.5, z: -1.36, state: 'solid', crowned: false, style: 0 }] : [];
  return S;
}
/* stand on the crossing, in the near lane, and watch cars come from far away for a while */
function onTheZebra(who, parked, seconds = 12, z = 1) {
  const G = create({ who, street: zebra(parked), untimed: true });
  Object.assign(G, { x: 6, z, onRoad: true });
  G.traffic.push({ id: 1, lane: 0, x: 36, z: 1.75, v: 9.5, now: 9.5, style: 0, honked: false });
  return { G, events: run(G, null, seconds) };
}
const count = (events, t) => events.filter((e) => e.t === t).length;

test('cars stop for whoever is on a zebra crossing, queue there, and leave when it is free', () => {
  for (const { id } of CHARACTERS) {
    const { G, events } = onTheZebra(id, false, 20);
    assert.equal(count(events, 'hit'), 0, id);
    const waiting = G.traffic.filter((c) => c.lane === 0).sort((a, b) => a.x - b.x);
    assert.ok(waiting.length > 1 && waiting[0].now < 0.1 && waiting[1].now < 0.1, `${id}: ${waiting.map((c) => c.x.toFixed(1))}`);
    for (let i = 1; i < waiting.length; i++) assert.ok(waiting[i].x - waiting[i - 1].x >= 4.1 + 0.7, `${id}: cars on top of each other`);
    const first = waiting[0].x;
    Object.assign(G, { z: -1.3, onRoad: false });
    run(G, null, 3);
    assert.ok(G.traffic.find((c) => c.id === 1).x < first - 1, id);
  }
});

test('a parked car by the crossing hides the short ones from the driver, and nobody else', () => {
  for (const { id, body } of CHARACTERS) {
    /* just stepping out: the body is in the way of the car, the middle of it is not yet in the lane */
    const { events } = onTheZebra(id, true, 12, 0.75);
    const low = body.height < TUNE.seenOver;
    assert.equal(count(events, 'hit') > 0, low, `${id}, ${body.height} m`);
    assert.equal(count(events, 'unseen') > 0, low, id);
  }
});

test('further out than the parked car hides, or with it gone, a short walker is seen', () => {
  const out = create({ who: 'child', street: zebra(true), untimed: true });
  Object.assign(out, { x: 6, z: 3.4, onRoad: true });
  out.traffic.push({ id: 1, lane: 0, x: 36, z: 1.75, v: 9.5, now: 9.5, style: 0, honked: false });
  run(out, null, 5);
  assert.ok(out.traffic.find((c) => c.id === 1).x > 6 + TUNE.crossing);
  const S = zebra(true);
  S.cars[0].state = 'leaving';
  const G = create({ who: 'child', street: S, untimed: true });
  Object.assign(G, { x: 6, z: 1, onRoad: true });
  assert.equal(count(run(G, null, 12), 'hit'), 0);
});

test('a car that is too close to brake does not stop, and off the crossing nobody stops', () => {
  for (const [x, carAt] of [
    [6, 11],
    [30, 60],
  ]) {
    const G = create({ who: 'walker', street: zebra(false), untimed: true });
    Object.assign(G, { x, z: 1.75, onRoad: true });
    G.traffic.push({ id: 1, lane: 0, x: carAt, z: 1.75, v: 9.5, now: 9.5, style: 0, honked: false });
    assert.ok(count(run(G, null, 5), 'hit') > 0, `walker at ${x}`);
  }
});

test('drivers kept waiting honk, but not at once', () => {
  const { G, events } = onTheZebra('walker', false, TUNE.temper);
  assert.equal(count(events, 'honk'), 0);
  assert.ok(count(run(G, null, 2 * TUNE.temper), 'honk') >= 2);
});

test('a car that stopped for you does not run you over when you step off the stripes', () => {
  const stopped = () => onTheZebra('walker', false, 8).G;
  const cases = {
    'a step outside and back': (G) => {
      G.x = 6 + TUNE.crossing + 0.1;
      const events = run(G, null, 0.1);
      G.x = 6;
      return [...events, ...run(G, null, 3)];
    },
    'walking on along the lane, ahead of it': (G) => run(G, { x: -1, z: 0 }, 3),
    'the council takes the crossing away': (G) => {
      G.S.crossings = [];
      return run(G, null, 5);
    },
  };
  for (const [name, play] of Object.entries(cases)) assert.equal(count(play(stopped()), 'hit'), 0, name);
});

test('once you are off the road, the car that waited drives on', () => {
  const { G } = onTheZebra('walker', false, 8);
  Object.assign(G, { z: -1.3, onRoad: false });
  run(G, null, 0.3);
  assert.ok(G.traffic.find((c) => c.id === 1).now < 0.5, 'not at once');
  run(G, null, 2);
  assert.ok(G.traffic.find((c) => c.id === 1).x < 4);
});

test('on a zebra crossing only the honking costs patience, and a lot of it is too much', () => {
  const { G } = onTheZebra('walker', false, 0);
  const before = G.patience;
  run(G, null, TUNE.temper);
  assert.equal(G.patience, before);
  const honks = count(run(G, null, 10), 'honk');
  assert.ok(honks > 0);
  assert.ok(Math.abs(before - G.patience - honks * TUNE.hurt.honk) < 0.5, `${before - G.patience} for ${honks} honks`);
  assert.equal(G.roadTime, 0);
  run(G, null, 90);
  assert.equal(G.over, 'snap');
});

test('a car that is standing for you only blocks the way, on the crossing or off it', () => {
  for (const off of [false, true]) {
    const { G } = onTheZebra('walker', false, 8);
    const car = G.traffic.find((c) => c.id === 1),
      before = car.x;
    if (off) G.crossings = G.S.crossings = [];
    const events = run(G, { x: 1, z: 0 }, 4);
    assert.equal(count(events, 'hit'), 0, `crossing gone: ${off}`);
    assert.ok(count(events, 'bump') > 0);
    assert.ok(G.x + G.W.hx <= car.x - 2.05 + 0.01, `walked into it: ${G.x}`);
    assert.ok(Math.abs(car.x - before) < 0.5);
  }
});

test('a car that hardly moves only blocks, and a faster one hits', () => {
  for (const [now, hits] of [
    [TUNE.harmless - 0.2, 0],
    [TUNE.harmless + 0.5, 1],
  ]) {
    const G = create({ who: 'walker', street: zebra(false), untimed: true });
    Object.assign(G, { x: 30, z: 1.75, onRoad: true });
    G.traffic.push({ id: 1, lane: 0, x: 32, z: 1.75, v: now, now, style: 0, honked: false });
    assert.equal(count(run(G, null, 0.05), 'hit'), hits, `${now} m/s`);
  }
});

test('the police park close enough to be seen, and never leave wheels without a way', () => {
  const distances = { child: [], chair: [], parent: [] };
  for (const who of Object.keys(distances))
    for (let seed = 1; seed <= 30; seed++) {
      const { S } = create({ who, seed });
      /* calls are made from beside a car, so try beside several of them on each street */
      for (const from of S.cars.filter((c) => c.x > 8 && c.x < S.shopX - 20).map((c) => c.x - 2.45)) {
        const G = create({ who, seed });
        Object.assign(G, { x: from, z: 0.5, onRoad: true, calls: 5, patience: 100 });
        /* a call that is answered but tows nothing: the police park instead */
        G.phone = { to: 'police', id: -1, step: 2, odds: [1, 1, 1], res: [true, true], t: 0 };
        const parked = run(G, null, 2.2).find((e) => e.t === 'police' && e.got === 2);
        if (!parked) continue;
        const q = G.S.cars.find((c) => c.id === parked.id);
        distances[who].push(q.x - from);
        if (G.W.wheels) assert.ok(reachable(who, G.S).ok, `${who}, street ${seed}, from ${from}: no way through`);
      }
    }
  const median = (list) => list.sort((a, b) => a - b)[list.length >> 1];
  assert.ok(median(distances.child) < 14, `median ${median(distances.child)} m`);
  assert.ok(distances.chair.length > 40 && distances.parent.length > 40);
});

test('the police still park when you call pressed against a car, on wheels too', () => {
  for (const who of ['chair', 'parent']) {
    let tries = 0,
      parked = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const G = create({ who, seed });
      const car = G.S.cars.find((c) => c.x > 8);
      Object.assign(G, { x: car.x - 4, z: -1.3, calls: 5, patience: 100 });
      /* walk into it */
      run(G, forward, 3);
      if (G.onRoad) continue;
      tries++;
      G.patience = 100;
      G.phone = { to: 'police', id: -1, step: 2, odds: [1, 1, 1], res: [true, true], t: 0 };
      if (run(G, null, 2.2).some((e) => e.t === 'police' && e.got === 2)) parked++;
    }
    assert.ok(tries > 20 && parked / tries > 0.8, `${who}: parked ${parked} of ${tries}`);
  }
});

test('nobody walks while the camera is away at the police car, and the clock waits', () => {
  const G = create({ who: 'child', street: bare() });
  Object.assign(G, { x: 3.4, calls: 5, patience: 100 });
  G.phone = { to: 'police', id: -1, step: 2, odds: [1, 1, 1], res: [true, true], t: 0 };
  while (G.phone) run(G, null, 0.1);
  const { x, patience, left } = G;
  run(G, { x: -1, z: 0 }, 2.5);
  assert.deepEqual([G.x, G.patience, G.left], [x, patience, left]);
  run(G, { x: -1, z: 0 }, 1.5);
  assert.ok(G.x < x);
});

test('calling about the police car: their phone rings in it, and 6 times in 10 they drive it away', () => {
  const N = 1000;
  let left = 0;
  for (let seed = 1; seed <= N; seed++) {
    const G = create({ who: 'child', seed, street: bare() });
    G.S.cars[0].kind = 'police';
    Object.assign(G, { x: 3.6, calls: 1, patience: 100 });
    assert.ok(G.act('call'));
    const heard = run(G, null, 7).filter((e) => e.t === 'police');
    const gone = G.S.cars[0].state !== 'solid';
    assert.deepEqual(
      heard.map((e) => [e.got, e.self]),
      [
        [0, true],
        [gone ? 3 : 1, true],
      ],
    );
    assert.equal(G.S.cars.length, 1);
    if (gone) left++;
  }
  assert.ok(left / N > 0.55 && left / N < 0.65, `got ${left / N}`);
});

test('the police move their own car for the judge', () => {
  const G = create({ who: 'judge', street: bare() });
  G.S.cars[0].kind = 'police';
  run(G, forward, 4);
  assert.ok(G.act('call'));
  run(G, null, 7);
  assert.notEqual(G.S.cars[0].state, 'solid');
});

test('the police tow for the wheelchair about 3 times as often', () => {
  const N = 3000;
  let towed = 0;
  for (let seed = 1; seed <= N; seed++) {
    const G = create({ who: 'chair', seed, street: bare() });
    Object.assign(G, { x: 3.4, calls: 5, patience: 100 });
    assert.ok(G.act('call'));
    run(G, null, 7);
    if (G.S.cars[0].state !== 'solid') towed++;
  }
  assert.ok(towed / N > 0.07 && towed / N < 0.12, `got ${towed / N}`);
});

test('the baskets outside the bakery are solid, and everybody still gets in', () => {
  for (const seed of [1, 4, 7, 11])
    for (const { id: who } of CHARACTERS) {
      const S = buildStreet(seed, 'bakery'),
        /* where they are drawn: by the wall, left of the door */
        basket = { x: S.shopX - 5.7, z: -2.35, hz: 0.24 },
        G = create({ who, street: S });
      G.x = basket.x - G.W.ox;
      G.z = -1.4;
      run(G, { x: 0, z: -1 }, 2);
      assert.ok(G.z - G.W.hz >= basket.z + basket.hz - 0.001, `${who} walked into the baskets, street ${seed}`);
      assert.ok(reachable(who, buildStreet(seed, 'bakery')).ok, `${who} cannot finish street ${seed}`);
    }
});

test('once in the lane you are seen, parked car or not', () => {
  for (const { id } of CHARACTERS) assert.equal(count(onTheZebra(id, true, 12, 1).events, 'hit'), 0, id);
});

test('a hit says whether a parked car hid you', () => {
  const hits = (parked) => onTheZebra('child', parked, 12, 0.75).events.filter((e) => e.t === 'hit');
  assert.ok(hits(true).length && hits(true).every((e) => e.blind));
  /* too close to brake, but in plain view */
  const G = create({ who: 'child', street: zebra(false), untimed: true });
  Object.assign(G, { x: 6, z: 1.75, onRoad: true });
  G.traffic.push({ id: 1, lane: 0, x: 11, z: 1.75, v: 9.5, now: 9.5, style: 0, honked: false });
  const seen = run(G, null, 3).filter((e) => e.t === 'hit');
  assert.ok(seen.length && seen.every((e) => !e.blind));
});

test('a car that missed you once and then saw you is not excused by the parked car', () => {
  const G = create({ who: 'child', street: zebra(true), untimed: true });
  Object.assign(G, { x: 6, z: 0.5, onRoad: true });
  G.traffic.push({ id: 1, lane: 0, x: 36, z: 1.75, v: 9.5, now: 9.5, style: 0, honked: false });
  run(G, null, 0.2);
  assert.ok(G.traffic[0].blind != null);
  G.z = 1;
  run(G, null, 0.1);
  assert.equal(G.traffic[0].blind, null);
});

test('nor is a hit away from the crossing, or long after', () => {
  for (const [x, wait] of [
    [30, 0],
    [6, TUNE.lateSight + 0.5],
  ]) {
    const G = create({ who: 'child', street: zebra(true), untimed: true });
    Object.assign(G, { x: 6, z: 0.5, onRoad: true });
    const car = { id: 1, lane: 0, x: 36, z: 1.75, v: 9.5, now: 9.5, style: 0, honked: false };
    G.traffic.push(car);
    run(G, null, 0.2);
    /* in plain view from here on, with the car right on top of you */
    Object.assign(G, { z: 1.75, t: G.t + wait });
    Object.assign(G, { x });
    car.x = x + 3;
    const hits = run(G, null, 0.5).filter((e) => e.t === 'hit');
    assert.ok(hits.length && !hits[0].blind, `at ${x}, after ${wait} s`);
  }
});

/* a call they answer and then do not come to */
const stoodUp = (seed, calls = 5) => {
  const G = create({ who: 'child', seed, street: bare() });
  Object.assign(G, { x: 3.4, calls, patience: 100 });
  G.phone = { to: 'police', id: 1, step: 1, odds: [1, 0, 0], res: [true], t: 0 };
  return G;
};

test('half the calls they will not come to get the garage question, then nobody comes', () => {
  const N = 1000;
  let asked = 0;
  for (let seed = 1; seed <= N; seed++) {
    const G = stoodUp(seed),
      all = run(G, null, 7),
      heard = all.filter((e) => e.t === 'police');
    /* the question is announced, so that the waiting tune can stop */
    assert.equal(all.filter((e) => e.t === 'garage').length, heard[0].garage ? 1 : 0);
    assert.equal(heard.length, 1);
    assert.equal(heard[0].got, 1);
    assert.equal(G.phone, null);
    assert.equal(G.S.cars.length, 1);
    if (heard[0].garage) asked++;
  }
  assert.ok(asked / N > 0.45 && asked / N < 0.55, `got ${asked / N}`);
});

test('the garage question keeps the call open for its three lines, at no cost in patience', () => {
  /* past the ringing, onto a call that did ask */
  const G = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => stoodUp(seed)).find((g) => (run(g, null, 2.2), g.phone?.asked !== undefined));
  assert.ok(G, 'no seed asked');
  const { patience } = G,
    heard = [];
  let seconds = 0;
  for (; G.phone && seconds < 8; seconds += 0.1) heard.push(...run(G, null, 0.1));
  assert.ok(seconds > 3 && seconds < 4.5, `${seconds} s`);
  assert.ok(G.patience >= patience - 0.25 * seconds - 0.1, 'the question drained patience');
  assert.ok(heard.some((e) => e.t === 'police' && e.garage));
});

test('the first call of a walk never gets the garage question', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const G = create({ who: 'child', seed, street: bare() });
    Object.assign(G, { x: 3.4, patience: 100 });
    assert.ok(G.act('call'));
    assert.ok(!run(G, null, 7).some((e) => e.garage));
  }
});
