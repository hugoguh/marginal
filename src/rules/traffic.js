/* Cars that move. They have the right of way everywhere but on a zebra crossing, and there only if they see you.
   Needs from the rules kit: G, S, W, r, say, feel, newId, box, respawn. */
import { TUNE, CAR } from './tune.js';
import { hit } from './space.js';

export function createTraffic({ G, S, W, r, say, feel, newId, box, respawn }) {
  let spawnT = 2,
    hideT = 0;
  /* the middle of the crossing you are on, if you are on one */
  const crossingUnderfoot = () => (G.onRoad ? S.crossings.find((x) => Math.abs(G.x + W.ox - x) < TUNE.crossing) : undefined);
  /* is there a parked car between you and a driver going this way? Only while you are stepping out from behind it:
     once you are in the lane you are in plain view */
  const hidden = (x, dir) => {
    if (W.height >= TUNE.seenOver || G.z >= TUNE.lane[0].z - CAR.hz) return false;
    const near = x + dir * TUNE.crossing,
      far = x - dir * (TUNE.crossing + TUNE.blind);
    return S.cars.some((q) => q.state === 'solid' && q.x + (q.hx || CAR.hx) > Math.min(near, far) && q.x - (q.hx || CAR.hx) < Math.max(near, far));
  };
  /* how far a car is from where it stands for a crossing: far enough back that no part of you reaches it */
  const lineFor = (c, dir, x) => (x - c.x) * dir - TUNE.crossing - W.hx - Math.abs(W.ox) - CAR.hx - 0.2;
  /* how far this car may still go before it has to stand: behind another car, or before your crossing */
  const room = (c, dir, ahead, x, dt) => {
    let d = ahead ? (ahead.x - c.x) * dir - 2 * CAR.hx - 0.8 : Infinity;
    if (x === undefined && c.stopsFor != null) {
      /* just left: it takes a moment to move off */
      c.free = (c.free || 0) + dt;
      if (c.free < TUNE.react) d = Math.min(d, Math.max(0, lineFor(c, dir, c.stopsFor)));
      else c.stopsFor = null;
    } else c.free = 0;
    if (x !== undefined) {
      const line = lineFor(c, dir, x);
      if (line >= 0 && c.stopsFor !== x) {
        if (hidden(x, dir)) {
          if (!c.told) say('unseen', { id: c.id });
          c.told = true;
          /* when it last failed to see you, to say why if it hits you straight after */
          c.blind = G.t;
        } else if (line >= c.now ** 2 / (2 * TUNE.brake)) {
          c.stopsFor = x;
          c.polite = true;
          /* it saw you in time after all */
          c.blind = null;
        }
      }
      /* once it has stopped, or begun to, it waits */
      if (c.stopsFor === x) d = Math.min(d, Math.max(0, line));
    }
    /* a driver who has stopped for you does not then run you down, while you are just ahead in the same lane */
    if (c.polite) {
      const gap = (G.x + W.ox - c.x) * dir - CAR.hx - W.hx - 0.3;
      if (G.onRoad && Math.abs(G.z - c.z) < CAR.hz + W.hz + 0.3 && gap >= -0.35 && gap < 8) d = Math.min(d, Math.max(0, gap));
      /* back up to speed, it has forgotten you */
      else if (c.stopsFor == null && c.now > 0.6 * c.v) c.polite = false;
    }
    return Math.max(0, d);
  };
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
      if (!G.traffic.some((c) => c.lane === i && Math.abs(c.x - (G.x - L.dir * 48)) < 12)) {
        const v = TUNE.trafficSpeed * (0.85 + r() * 0.4);
        /* v: the speed it likes. now: the speed it has */
        G.traffic.push({ id: newId(), lane: i, x: G.x - L.dir * 48, z: L.z, v, now: v, style: Math.floor(r() * 8), honked: false });
      }
    }
    const x = crossingUnderfoot(),
      last = [];
    /* in each lane, the one in front moves first */
    for (const c of [...G.traffic].sort((a, b) => a.lane - b.lane || (b.x - a.x) * TUNE.lane[a.lane].dir)) {
      const L = TUNE.lane[c.lane],
        d = room(c, L.dir, last[c.lane], x, dt);
      last[c.lane] = c;
      c.now = Math.min(c.v, c.now + TUNE.pickUp * dt, Math.sqrt(2 * TUNE.brake * d));
      c.x += L.dir * Math.min(d, c.now * dt);
      if ((c.stopsFor != null || (c.polite && G.onRoad)) && c.now < 0.5) {
        c.waited = (c.waited || 0) + dt;
        if (c.waited >= TUNE.temper) {
          c.waited = 0;
          feel(-TUNE.hurt.honk);
          say('honk', { id: c.id });
        }
      } else c.waited = 0;
      const inWay = G.onRoad && Math.abs(G.z - c.z) < 1.25 + W.hz,
        ahead = (G.x - c.x) * L.dir;
      if (inWay && ahead > 0 && ahead < 17 && !c.honked && c.stopsFor == null && !c.polite && !(x !== undefined && hidden(x, L.dir))) {
        c.honked = true;
        say('honk', { id: c.id });
      }
      if (G.onRoad && !G.lock && hideT <= 0 && c.now >= TUNE.harmless && hit(box(G.x, G.z), { x: c.x, z: c.z, hx: CAR.hx, hz: CAR.hz - 0.05 })) {
        hideT = 1.2;
        feel(-TUNE.hurt.traffic);
        const blind = x !== undefined && c.blind != null && G.t - c.blind < TUNE.lateSight;
        say('hit', { id: c.id, x: G.x, z: G.z, blind });
        respawn();
      }
    }
    G.traffic = G.traffic.filter((c) => Math.abs(c.x - G.x) < 60);
  };
  return { crossingUnderfoot, restTraffic, stepTraffic };
}
