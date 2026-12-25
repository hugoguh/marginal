/* Cars that move. They have the right of way, everywhere.
   Needs from the rules kit: G, W, r, say, feel, newId, box, respawn. */
import { TUNE, CAR } from './tune.js';
import { hit } from './space.js';

export function createTraffic({ G, W, r, say, feel, newId, box, respawn }) {
  let spawnT = 2,
    hideT = 0;
  /* called at every step, also while no traffic can reach you */
  const restTraffic = (dt) => {
    if (hideT > 0) hideT -= dt;
  };
  const stepTraffic = (dt) => {
    spawnT -= dt;
    if (spawnT <= 0) {
      const i = r() < 0.68 ? 0 : 1,
        L = TUNE.lane[i];
      spawnT = TUNE.trafficEvery.least + r() * TUNE.trafficEvery.more;
      if (!G.traffic.some((c) => c.lane === i && Math.abs(c.x - (G.x - L.dir * 48)) < 12))
        G.traffic.push({
          id: newId(),
          lane: i,
          x: G.x - L.dir * 48,
          z: L.z,
          v: TUNE.trafficSpeed * (0.85 + r() * 0.4),
          style: Math.floor(r() * 8),
          honked: false,
        });
    }
    for (const c of G.traffic) {
      const L = TUNE.lane[c.lane];
      c.x += L.dir * c.v * dt;
      const inWay = G.onRoad && Math.abs(G.z - c.z) < 1.25 + W.hz,
        ahead = (G.x - c.x) * L.dir;
      if (inWay && ahead > 0 && ahead < 17 && !c.honked) {
        c.honked = true;
        say('honk', { id: c.id });
      }
      if (G.onRoad && !G.lock && hideT <= 0 && hit(box(G.x, G.z), { x: c.x, z: c.z, hx: CAR.hx, hz: CAR.hz - 0.05 })) {
        hideT = 1.2;
        feel(-TUNE.hurt.traffic);
        say('hit', { id: c.id, x: G.x, z: G.z });
        respawn();
      }
    }
    G.traffic = G.traffic.filter((c) => Math.abs(c.x - G.x) < 60);
  };
  return { restTraffic, stepTraffic };
}
