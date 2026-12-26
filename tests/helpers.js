/* Shared by the tests: a bare street, a way to run the game, and a search for a way through. */
import { create } from '../src/rules/game.js';
import { buildStreet } from '../src/rules/street.js';
import { wayThrough } from '../src/rules/way.js';

export { create, buildStreet };

/* one car, one ramp, nothing else */
export function bare() {
  const S = buildStreet(5);
  Object.assign(S, { signs: [], posts: [], doors: [], pastries: [], end: 200, shopX: 150 });
  S.cars = [{ id: 1, x: 6, z: -1.36, state: 'solid', crowned: false, style: 0 }];
  S.segs = [{ k: 'house', x0: -20, x1: 200, z: -2.6 }];
  S.ramps = [{ x: 1, hw: 0.85 }];
  return S;
}

/* hold a direction for some seconds and collect the events */
export function run(G, input, seconds) {
  const events = [];
  for (let k = 0; k < seconds * 60; k++) {
    G.step(input, 1 / 60);
    events.push(...G.take());
  }
  return events;
}

/* the same search the game uses, for any character on any street */
export function reachable(who, S, from) {
  return wayThrough(create({ who, street: S }), from);
}
