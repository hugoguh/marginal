/* Those who come along behind the walker: a dog, one day children. Pictures only: nothing here touches the rules.
   All places are on the street: x along it, z across it, below 0 is sidewalk. No three.js, so Node can test it. */

/* what something long and narrow covers when it is turned: turn 0 looks across the street, like a walker's `ang` */
export const boxOf = (long, wide, turn) => ({
  hx: long * Math.abs(Math.sin(turn)) + wide * Math.abs(Math.cos(turn)),
  hz: long * Math.abs(Math.cos(turn)) + wide * Math.abs(Math.sin(turn)),
});

/* is there room here? world: the game, with solids(), wallAt() and traffic. abyss: the road is not ground */
export function free(world, x, z, { hx, hz }, abyss) {
  if (abyss && z + hz > 0) return false;
  if (z - hz < world.wallAt(x - hx, x + hx)) return false;
  const clear = (b, bx, bz) => Math.abs(x - b.x) >= hx + bx || Math.abs(z - b.z) >= hz + bz;
  /* cars in the lane are about 4 m by 1.7 m, and are not among the solids */
  return world.solids().every((b) => clear(b, b.hx, b.hz)) && world.traffic.every((c) => clear(c, 2.05, 0.85));
}

/* where the walker has been. Where she has walked there was room, so that is where to follow her */
export function createTrail(length = 4) {
  /* newest first */
  let points = [];
  return {
    reset() {
      points = [];
    },
    push(x, z) {
      const last = points[0];
      /* a step every 10 cm, so that swaying in a narrow place does not make the trail longer */
      if (last && Math.hypot(x - last.x, z - last.z) < 0.1) return;
      points.unshift({ x, z });
      if (points.length > length * 10) points.pop();
    },
    /* the place that many meters back along the way, from (x, z) where she is now, and the way she was heading there */
    at(distance, x, z) {
      let here = { x, z },
        left = distance;
      for (const p of points) {
        const d = Math.hypot(here.x - p.x, here.z - p.z);
        if (d >= left && d > 0) {
          const k = left / d;
          return { x: here.x + (p.x - here.x) * k, z: here.z + (p.z - here.z) * k, turn: Math.atan2(here.x - p.x, here.z - p.z) };
        }
        left -= d;
        here = p;
      }
      return null;
    },
  };
}

/* One who comes along. It has a place it likes, next to the walker, and takes it when there is room there and a little
   further on. If not, it falls in behind. long, wide: from its middle to nose or tail, and to a side. her: the same
   for the walker, nobody stands on her. back: how far behind it walks when it cannot be beside her.
   inner: never further toward the road than she is, as for a child */
export function createFollower({ long, wide, her, back = 1, inner = false }) {
  const trail = createTrail();
  let off = null,
    last = null,
    was = null,
    wait = 0;
  /* walker: x, z and ang (where she looks). liked: x, z and turn, seen from her. The answer is on the street */
  /* others: boxes of the rest of the party, not to be stood on. bunch: a place close by her, on the street, to take
     whatever is there, as when she is in the road */
  return function step({ world, x, z, ang, liked, abyss, dt, others = [], bunch = null }) {
    const moved = was ? Math.hypot(x - was.x, z - was.z) : 0;
    /* the rules moved her in one go, or took her through a house: the way behind is not a way any more */
    if (moved > Math.max(0.25, 12 * dt)) trail.reset();
    was = { x, z };
    trail.push(x, z);
    const s = Math.sin(ang),
      c = Math.cos(ang),
      at = (p) => ({ x: x + p.x * c + p.z * s, z: z - p.x * s + p.z * c, turn: ang + p.turn }),
      clearOfHer = (p) => {
        const { hx, hz } = boxOf(long, wide, p.turn);
        return (
          (!inner || p.z <= z + 0.001) &&
          [{ x, z, hx: her.hx, hz: her.hz }, ...others].every((o) => Math.abs(p.x - o.x) >= hx + o.hx || Math.abs(p.z - o.z) >= hz + o.hz)
        );
      },
      clearOfThings = (p) => free(world, p.x, p.z, boxOf(long, wide, p.turn), abyss),
      fits = (p) => clearOfHer(p) && clearOfThings(p);
    /* while a power works or a sign goes up, what is gone for the rules can still be seen: stay put */
    const hold = world.lock > 0 && last && fits(last);
    const beside = at(liked),
      /* look ahead by about half a second, so as to move over before getting there */
      far = Math.max(0.5, Math.min(1.5, (moved / dt) * 0.45)),
      ahead = { ...beside, x: beside.x + s * far, z: beside.z + c * far };
    let to = bunch ? { x: x + bunch.x, z: z + bunch.z, turn: ang } : hold ? last : null;
    if (!bunch && fits(beside) && fits(ahead)) {
      /* and do not hop back and forth between two cars */
      wait = Math.max(0, wait - dt);
      if (!wait) to ||= beside;
    } else wait = 0.4;
    /* behind her: on her way, turned as she was, or else along the street */
    const behind = (backs, ok = fits) => {
      for (const back of backs) {
        const p = trail.at(back, x, z) || { x: x - s * back, z: z - c * back, turn: ang },
          along = Math.sin(p.turn) < 0 ? -Math.PI / 2 : Math.PI / 2,
          found = [p, { ...p, turn: along }].find(ok);
        if (found) return found;
      }
      return null;
    };
    to ||= behind([back, back + 0.3, back + 0.7]);
    /* or stay where he is, or further back still */
    if (!to && last && Math.hypot(last.x - x, last.z - z) < 2 && fits(last)) to = last;
    to ||= behind([back + 1.2, back + 1.8, back + 2.4]);
    /* or ahead of her, when she has turned back into a narrow place */
    to ||= [back, back + 0.4, back + 0.9].map((d) => ({ x: x + s * d, z: z + c * d, turn: ang })).find(fits);
    /* no room clear of her: rather near her than inside a car */
    to ||= behind([0.7, 0.45, 0.2], clearOfThings);
    /* no room at all: at her heels, a whole length back */
    if (!to) {
      to = { x: x - s * (long + her.hx), z: z - c * (long + her.hx), turn: ang };
      if (abyss) to.z = Math.min(to.z, -boxOf(long, wide, ang).hz);
    }
    if (inner && to.z > z) to = { ...to, z };
    /* move there smoothly and no faster than a dog runs. Measured from her, so that walking does not leave him behind */
    const goal = { x: to.x - x, z: to.z - z };
    if (!off) {
      off = goal;
      last = { ...to };
    } else {
      const far = Math.hypot(goal.x - off.x, goal.z - off.z),
        k = far ? Math.min(1, dt * 8, (dt * 5) / far) : 0,
        next = { x: off.x + (goal.x - off.x) * k, z: off.z + (goal.z - off.z) * k };
      const around = ((to.turn - last.turn + 3 * Math.PI) % (2 * Math.PI)) - Math.PI,
        turn = last.turn + Math.max(-10 * dt, Math.min(10 * dt, around));
      /* go round her, not through her */
      const near = Math.hypot(next.x, next.z);
      if (near && near < 0.45 && Math.hypot(goal.x, goal.z) >= 0.45) {
        const r = Math.min(0.45, near + dt * 4),
          out = { x: (next.x * r) / near, z: (next.z * r) / near };
        if (clearOfThings({ x: x + out.x, z: z + out.z, turn })) Object.assign(next, out);
      }
      /* rather than cut a corner, go along one side of it, even if that takes him close past her */
      const steps = [next, { x: next.x, z: off.z }, { x: off.x, z: next.z }],
        is = (ok) => (p) => ok({ x: x + p.x, z: z + p.z, turn });
      off = steps.find(is(fits)) || steps.find(is(clearOfThings)) || next;
      /* a few centimeters into something: not worth easing out of */
      let used = turn;
      if (!is(clearOfThings)(off) && clearOfThings(to)) {
        if (Math.hypot(goal.x - off.x, goal.z - off.z) < 0.25) off = goal;
        if (!clearOfThings({ x: x + off.x, z: z + off.z, turn })) used = to.turn;
      }
      if (inner) off = { x: off.x, z: Math.min(off.z, 0) };
      last = { x: x + off.x, z: z + off.z, turn: used };
    }
    return { x: x + off.x, z: z + off.z, turn: last.turn };
  };
}
