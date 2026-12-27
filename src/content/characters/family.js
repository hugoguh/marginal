/* A father and two children. He pays, they operate the claw. The game knows only him, a body about as wide as anybody's:
   the children are pictures that come along (view/follow.js). What they change is the road, which costs him double. */
import { boxOf, createFollower } from '../../view/follow.js';

/* Mia, the small one, walks next to him, and Leo beyond her or behind. side: meters toward the wall when there is room.
   back: meters behind him when there is not. road: the place close by him when he is in the road or on the plank */
const KIDS = [
  { side: 0.55, back: 0.75, road: { x: -0.3, z: -0.3 } },
  { side: 1.05, back: 1.4, road: { x: 0.3, z: -0.34 } },
];
/* from the middle of a child to front or back, and to a side. And what nobody stands on: their dad */
const SIZE = { long: 0.15, wide: 0.2, her: { hx: 0.28, hz: 0.24 } };

/* how far out each arm goes: dad and Mia, then Mia and Leo. A small one has to reach up */
const HOLDS = [
  [0.2, 2.1],
  [0.7, 0.6],
];
/* holding hands: the arms of two who stand next to each other, the other one at +x or -x of the first */
const reach = (parts, side, how) => ((side > 0 ? parts.armR : parts.armL).rotation.z = side > 0 ? how : -how);

/* Where everything goes while the claw works, on the street. p: where dad is. x: where the car is.
   All of it on the sidewalk, never in the road, and side by side so that nobody stands in anybody. On the curb side of
   dad, where it can be seen, or on the wall side when he has no sidewalk left on that side */
export function clawScene(p, x) {
  /* away from the car, which is the way he came */
  const away = Math.sign(p.x - x) || -1,
    curbSide = Math.max(-2.2, Math.min(p.z + 0.75, -0.35)),
    z = Math.abs(curbSide - p.z) >= 0.55 ? curbSide : Math.min(p.z - 0.65, -0.35),
    /* ahead of him, unless the car is right there */
    cx = p.x + (Math.abs(x - p.x) < 2.6 ? away * 0.9 : 0.6),
    /* the bottle bank goes where the car was, unless that is right on top of them */
    bank = Math.abs(x - p.x) > 2.2 ? x : p.x - away * 2.4,
    wall = Math.max(-2.02, Math.min(p.z - 0.55, -1.15)),
    leo = { x: bank - 0.15, z: Math.min(wall + 0.75, Math.max(p.z, -1.27)) };
  return {
    cabinet: { x: cx, z, look: -Math.PI / 2 },
    joystick: { x: cx - 0.55, z, look: Math.PI / 2 },
    /* behind the one at the joystick, away from the car: nobody stands further on than the cabinet */
    orders: { x: cx - 1.1, z, look: Math.PI / 2 },
    wall,
    bank,
    leo,
    waiting: { x: bank - 0.85, z: leo.z },
  };
}

export default {
  id: 'family',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.34, hz: 0.28, ox: 0, v: 2.8, height: 1.75 },
  /* nobody walks two children down the road for fun. And the claw is not on the clock */
  traits: { roadCost: 2, stopsClock: true },
  /* seconds the power holds you still */
  powerTime: 6.6,
  words: {
    en: {
      name: 'Rui, Leo and Mia',
      kind: 'Dad and two kids',
      power: 'Just one more coin',
      joke: 'The kids steer. Dad pays.',
      road: 'The car has the sidewalk. The three of them have the road.',
      say: {
        left: 'MORE TO THE LEFT!',
        almost: 'SO CLOSE!',
        ours: 'GOT IT!',
        metal: 'METAL GOES IN THE YELLOW ONE.',
        more: 'GOT ANY MORE COINS?',
      },
    },
    pt: {
      name: 'Rui, Leo e Mia',
      kind: 'Pai com dois filhos',
      power: 'Só mais uma moeda',
      joke: 'Os miúdos comandam. O pai paga.',
      road: 'O carro fica com o passeio. Os três ficam com a estrada.',
      say: {
        left: 'MAIS PARA A ESQUERDA!',
        almost: 'QUASE!',
        ours: 'É NOSSO!',
        metal: 'METAL É NO AMARELO.',
        more: 'TENS MAIS MOEDAS?',
      },
    },
  },
  draw(kit) {
    const { SKIN, person } = kit;
    const g = person({ top: '#2f9a8f', stripe: '#f3ecff', pants: '#3a3560', shoe: '#4a2a1c', skin: SKIN[1], hair: '#4a2a1c' });
    const mia = person({
      k: 0.56,
      hd: 0.46,
      th: 0.46,
      leg: 0.58,
      tw: 0.44,
      top: '#b56be0',
      skirt: '#b56be0',
      pants: '#f3ecff',
      shoe: '#ffffff',
      skin: SKIN[1],
      hair: '#6b3a22',
      bun: 1,
    });
    const leo = person({
      k: 0.72,
      hd: 0.42,
      th: 0.46,
      leg: 0.62,
      tw: 0.42,
      top: '#f2a93b',
      stripe: '#ffffff',
      pants: '#2f4a86',
      shoe: '#e8553f',
      skin: SKIN[1],
      hair: '#4a2a1c',
      pack: '#d8433c',
    });
    g.kids = [mia, leo];
    g.kids.forEach((kid, i) => {
      /* as in the portrait: in a row, hand in hand, until they walk */
      kid.position.set(KIDS[i].side, 0, 0);
      kid.follow = createFollower({ ...SIZE, back: KIDS[i].back, inner: true });
      g.add(kid);
    });
    /* the row is on his +x side */
    HOLDS.reduce((first, [a, b], i) => {
      reach(first.parts, 1, a);
      reach(g.kids[i].parts, -1, b);
      return g.kids[i];
    }, g);
    return g;
  },
  /* called for every picture. world: the game, for what is in the way */
  animate(me, { swing, moving, dt, now, abyss, world, curb }) {
    /* while the claw works, power() places the children */
    if (me.busy) return;
    const { x, z } = me.position,
      ang = me.rotation.y,
      s = Math.sin(ang),
      c = Math.cos(ang),
      /* in the road, or out on the plank: close by him, whatever is there */
      close = z > 0,
      taken = [];
    let holder = me,
      side = 0;
    me.kids.forEach((kid, i) => {
      const k = KIDS[i],
        /* toward the wall, whichever way he looks */
        liked = { x: k.side * s, z: -k.side * c, turn: 0 },
        p = kid.follow({ world, x, z, ang, liked, abyss, dt, others: taken, bunch: close ? k.road : null }),
        dx = p.x - x,
        dz = p.z - z,
        to = { x: dx * c - dz * s, z: dx * s + dz * c },
        walks = moving || Math.hypot(to.x - kid.position.x, to.z - kid.position.z) > 0.01;
      taken.push({ x: p.x, z: p.z, ...boxOf(SIZE.long, SIZE.wide, p.turn) });
      /* each on the ground under its own feet: the sidewalk is a curb above the road and the plank */
      kid.position.set(to.x, (p.z > 0 ? 0 : curb) - (z > 0 ? 0 : curb), to.z);
      kid.rotation.y = p.turn - ang;
      const step = walks ? (moving ? swing : Math.sin(now * 14) * 0.5) * (i ? -1 : 1) : 0;
      kid.parts.legL.rotation.x = step;
      kid.parts.legR.rotation.x = -step;
      kid.parts.armL.rotation.set(-step * 0.6, 0, 0);
      kid.parts.armR.rotation.set(step * 0.6, 0, 0);
      /* hand in hand with whoever is next in the row, when there is room for the row */
      const next = !close && Math.abs(dz + k.side) < 0.2 && Math.abs(dx) < 0.25;
      if (next && (i === 0 || side)) {
        const way = Math.sign(to.x - (holder === me ? 0 : holder.position.x)) || 1;
        reach(holder.parts, way, HOLDS[i][0]);
        reach(kid.parts, -way, HOLDS[i][1]);
        holder = kid;
        side = way;
      }
    });
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language. turn counts from 0 */
  async power(kit, c, x, z0, say, turn) {
    const { T, scene, me, MeshBuilder, CURB, tween, wait, bubble, puff, jolt, myPlace, prop } = kit;
    const p = myPlace(),
      [mia, leo] = me.kids,
      ang = me.rotation.y,
      s = Math.sin(ang),
      cos = Math.cos(ang),
      back = me.kids.map((k) => ({ p: k.position.clone(), r: k.rotation.y }));
    const cabinet = prop('cabinet', () =>
      new MeshBuilder()
        .box(0, 0, 0, 0.62, 0.86, 0.5, '#d8433c')
        .box(0, 0.1, 0.26, 0.46, 0.34, 0.02, '#ffd05a')
        .box(0, 0.86, 0, 0.7, 0.08, 0.58, '#ffd05a')
        .box(-0.1, 0.94, 0, 0.05, 0.24, 0.05, '#e9ecef')
        .box(-0.1, 1.14, 0, 0.15, 0.15, 0.15, '#23252c')
        .box(0.2, 0.94, 0.05, 0.14, 0.06, 0.14, '#7fcf8f', { e: 1 })
        .box(0.12, 0.62, 0.26, 0.05, 0.14, 0.03, '#23252c')
        .done(),
    );
    const claw = prop('claw', () => {
      const g = new T.Group(),
        m = new MeshBuilder();
      m.box(0, 1.2, 0, 0.07, 14, 0.07, '#3a3560')
        .box(0, 0.75, 0, 0.62, 0.5, 0.62, '#ffd05a')
        .box(0, 1.2, 0, 0.36, 0.22, 0.36, '#d8433c')
        .box(0, 0.62, 0, 0.74, 0.14, 0.74, '#d8433c');
      g.add(m.done());
      g.arms = [0, 1, 2, 3].map((i) => {
        const h = new T.Group(),
          q = new T.Group(),
          arm = new MeshBuilder();
        arm
          .box(0.75, -0.08, 0, 1.6, 0.17, 0.24, '#cfd3dc')
          .box(1.5, -0.85, 0, 0.17, 0.95, 0.24, '#cfd3dc')
          .box(1.32, -1.35, 0, 0.17, 0.62, 0.22, '#aeb4c2', { rz: -0.75 });
        q.add(arm.done());
        q.position.y = 0.66;
        h.add(q);
        h.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
        g.add(h);
        return q;
      });
      return g;
    });
    const bins = ['#2f6fc4', '#3a9a58', '#f2c21f'].map((color, i) =>
      prop('bin' + i, () => {
        const g = new T.Group(),
          m = new MeshBuilder(),
          l = new MeshBuilder();
        m.box(0, 0.08, 0, 0.62, 0.82, 0.6, color)
          .box(0, 0.84, 0, 0.7, 0.07, 0.68, color)
          .box(0, 0.42, 0.31, 0.3, 0.26, 0.02, '#ffffff')
          .box(-0.22, 0, -0.26, 0.09, 0.16, 0.16, '#23252c')
          .box(0.22, 0, -0.26, 0.09, 0.16, 0.16, '#23252c');
        l.box(0, 0, 0.34, 0.7, 0.08, 0.7, color).box(0, 0.03, 0.7, 0.3, 0.05, 0.08, color);
        g.lid = l.done();
        g.lid.position.set(0, 0.91, -0.34);
        g.add(m.done(), g.lid);
        return g;
      }),
    );
    /* put a child at a place on the street, turned to look that way (0 looks at the road) */
    const stand = (kid, X, Z, look) => {
      const dx = X - p.x,
        dz = Z - p.z;
      kid.position.set(dx * cos - dz * s, kid.position.y, dx * s + dz * cos);
      kid.rotation.y = look - ang;
      kid.parts.legL.rotation.x = kid.parts.legR.rotation.x = 0;
    };
    const arms = (kid, forward) => {
      kid.parts.armL.rotation.set(forward, 0, 0);
      kid.parts.armR.rotation.set(forward, 0, 0);
    };
    const grip = (open) => claw.arms.forEach((q) => (q.rotation.z = open));
    /* the claw, so many meters above the ground over (X, Z), and the car hanging from it */
    const hang = (X, Z, high) => {
      claw.position.set(X, high, Z);
      c.position.set(X, high - 3.4 + CURB, Z);
    };
    const car = c.position.y;
    let toy = null;
    const at = clawScene(p, x),
      /* the sidewalk is a curb above the road, if that is where dad is */
      ground = p.z > 0 ? CURB : 0;
    me.busy = true;
    try {
      cabinet.visible = claw.visible = true;
      cabinet.position.set(at.cabinet.x, CURB, at.cabinet.z);
      cabinet.rotation.y = at.cabinet.look;
      /* Leo has the joystick, Mia gives the orders: small in front, so that both are seen */
      stand(leo, at.joystick.x, at.joystick.z, at.joystick.look);
      arms(leo, -1.3);
      stand(mia, at.orders.x, at.orders.z, at.orders.look);
      mia.parts.armR.rotation.set(-2.7, 0, 0);
      mia.position.y = leo.position.y = ground;
      grip(0.35);
      bubble(say.left, p.x - 0.2, 2.7, p.z, 1.2);
      await tween(0.9, (k) => {
        cabinet.scale.setScalar(Math.min(1, 0.2 + k * 3));
        claw.position.set(x + (1 - k) * 1.6, 3.4 + (1 - k) * 6, z0);
      });
      if (turn === 0) {
        /* the first coin of the walk always slips */
        grip(-0.12);
        await tween(0.55, (k) => {
          hang(x + k * 0.25, z0, 3.4 + k * 1.3);
          c.rotation.z = -0.42 * k;
        });
        grip(0.35);
        bubble(say.almost, p.x, 2.7, p.z, 1);
        await tween(0.3, (k) => {
          claw.position.y = 4.7;
          c.position.set(x + 0.25, car + (1 - k * k) * 1.3, z0);
          c.rotation.z = -0.42 * (1 - k);
        });
        puff(x, 0.3, z0, 10, 2.5);
        jolt(0.3);
        await tween(0.45, (k) => claw.position.set(x + 0.25 * (1 - k), 4.7 - k * 1.3, z0));
      }
      grip(-0.16);
      bubble(say.ours, p.x, 2.7, p.z, 1);
      await tween(1, (k) => {
        hang(x, z0, 3.4 + k * k * 9);
        c.rotation.y += 0.004;
      });
      c.visible = cabinet.visible = claw.visible = false;
      /* the bottle bank, the yellow one in the middle */
      [-0.85, 0.85, 0].forEach((dx, i) => {
        bins[i].visible = true;
        bins[i].position.set(at.bank + dx, CURB, at.wall);
        bins[i].lid.rotation.x = i === 2 ? -1.9 : 0;
      });
      toy = c.clone();
      toy.visible = true;
      toy.scale.setScalar(0.17);
      /* drawn whole, even when the car it comes from was thinned out, and without a police car's light */
      const lights = [];
      toy.traverse((o) => {
        o.layers.set(0);
        if (o.isLight) lights.push(o);
      });
      lights.forEach((o) => o.removeFromParent());
      scene.add(toy);
      stand(leo, at.leo.x, at.leo.z, Math.PI);
      stand(mia, at.waiting.x, at.waiting.z, 2.4);
      mia.position.y = leo.position.y = ground;
      arms(leo, -1.45);
      arms(mia, 0);
      toy.position.set(at.bank - 0.18, 0.95, at.leo.z - 0.4);
      toy.rotation.set(0, 0.5, 0);
      bubble(say.metal, at.bank - 0.2, 2.15, at.leo.z, 1.3);
      await wait(1.2);
      arms(leo, -2.1);
      const from = toy.position.clone();
      await tween(0.5, (k) => {
        toy.position.set(from.x + k * 0.18, from.y + Math.sin(k * Math.PI) * 0.7 + k * 0.05, from.z + k * (at.wall + 0.3 - from.z));
        toy.rotation.set(k * 0.5, 0.5, k * 0.9);
      });
      /* the lid stays a little open, with a bit of car sticking out */
      bins[2].lid.rotation.x = -0.22;
      toy.position.set(at.bank + 0.02, 0.93, at.wall + 0.3);
      toy.rotation.set(0.25, 1.5, 0.12);
      puff(at.bank, 1.1, at.wall + 0.1, 6, 1.5);
      arms(leo, -0.5);
      stand(leo, at.leo.x + 0.3, at.leo.z, 0.15);
      leo.position.y = ground;
      bubble(say.more, at.bank, 2.2, at.leo.z, 1.3);
      await wait(1.3);
    } finally {
      if (toy) scene.remove(toy);
      for (const o of [cabinet, claw, ...bins]) o.visible = false;
      me.kids.forEach((k, i) => {
        k.position.copy(back[i].p);
        k.rotation.y = back[i].r;
      });
      me.busy = false;
    }
  },
};
