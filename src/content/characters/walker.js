/* Comes with Biscuit, who does the work. */
import { createFollower } from '../../view/follow.js';

const DOG = { long: 0.62, wide: 0.14 }; /* from his middle to nose or tail, and to a side */
const HAND = { x: -0.27, y: 1.0, z: 0.36 };

/* Where the dog likes to walk, seen from her: beside her, on the road side. When the road is an abyss and his paws would leave the
   sidewalk, he drops back and walks behind her along the edge. On the plank he keeps close.
   When something is there already, he falls in behind her (view/follow.js).
     z: her place across the street. ang: where she looks. Answer: x, z and his turn, from her point of view */
export function dogSpot(z, ang, abyss) {
  const beside = { x: -0.62, z: 0.45, turn: 0 },
    s = Math.sin(ang),
    c = Math.cos(ang);
  if (!abyss) return beside;
  if (z > 0) return { x: -0.36, z: -0.05, turn: 0 };
  const paws = z - beside.x * s + beside.z * c + DOG.wide * Math.abs(s) + DOG.long * Math.abs(c);
  if (paws < 0) return beside;
  const along = s < 0 ? -1 : 1,
    dx = -0.85 * along,
    dz = Math.min(0, -0.2 - z);
  return { x: dx * c - dz * s, z: dx * s + dz * c, turn: (along * Math.PI) / 2 - ang };
}

export default {
  id: 'walker',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.3, hz: 0.26, ox: 0, v: 3, height: 1.7 },
  traits: { reads: true },
  /* seconds the power holds you still */
  powerTime: 3.1,
  words: {
    en: {
      name: 'Bea and Biscuit',
      kind: 'Dog walker',
      power: 'Acid pee',
      joke: 'Biscuit has been saving it.',
      after: 'Biscuit considered the tire. The tire is no longer a tire.',
      say: { tss: 'TSSSSS', goodboy: 'GOOD BOY' },
    },
    pt: {
      name: 'Bia e Biscoito',
      kind: 'Passeia o cão',
      power: 'Xixi ácido',
      joke: 'O Biscoito tem estado a guardar.',
      after: 'O Biscoito avaliou o pneu. O pneu já não é um pneu.',
      say: { tss: 'TSSSSS', goodboy: 'LINDO MENINO' },
    },
  },
  draw(kit) {
    const { T, MeshBuilder, SKIN, part, person } = kit;
    const g = person({ top: '#f0b429', skirt: '#f0b429', pants: '#2c2f3a', shoe: '#4a4f57', skin: SKIN[0], hair: '#2a2430', scarf: '#f7d27a' });
    g.parts.body.add(new MeshBuilder().box(0, 0.42, -0.2, 0.36, 0.22, 0.2, '#d99a1c').done());
    g.parts.armL.rotation.x = -0.55;
    g.parts.armL.fix = 1;
    const d = new MeshBuilder(),
      c = '#e2c08a';
    d.box(0, 0.3, 0, 0.24, 0.26, 0.62, c)
      .box(0, 0.5, 0.34, 0.22, 0.24, 0.24, c)
      .box(0, 0.52, 0.5, 0.13, 0.12, 0.14, '#cda56a')
      .box(0, 0.6, 0.57, 0.07, 0.05, 0.04, '#2a2430')
      .box(-0.1, 0.62, 0.3, 0.05, 0.16, 0.1, '#b98a50')
      .box(0.1, 0.62, 0.3, 0.05, 0.16, 0.1, '#b98a50')
      .box(0, 0.5, -0.36, 0.07, 0.07, 0.24, c, { rx: 0.7 })
      .box(0, 0.5, 0.22, 0.26, 0.06, 0.08, '#d8433c');
    const D = new T.Group();
    D.add(d.done());
    D.legs = [
      [-0.08, 0.22],
      [0.08, 0.22],
      [-0.08, -0.22],
      [0.08, -0.22],
    ].map(([x, z], i) => {
      const l = part((m) => m.box(0, -0.3, 0, 0.08, 0.3, 0.09, c), x, 0.32, z);
      D.add(l);
      return l;
    });
    D.position.set(-0.62, 0, 0.45);
    g.add(D);
    g.dog = D;
    g.follow = createFollower({ ...DOG, her: this.body });
    /* the leash: one meter long, stretched and turned in animate */
    g.leash = new MeshBuilder().box(0, 0, 0.5, 0.02, 0.02, 1, '#d8433c').done();
    g.leash.position.set(HAND.x, HAND.y, HAND.z);
    g.leash.rotation.order = 'YXZ';
    g.add(g.leash);
    return g;
  },
  /* called for every picture. swing: the legs, from -0.6 to 0.6. world: the game, for what is in the way */
  animate(me, { swing, moving, dt, now, abyss, world, curb }) {
    const D = me.dog,
      { x: hx, z: hz } = me.position,
      ang = me.rotation.y,
      liked = dogSpot(hz, ang, abyss),
      s = Math.sin(ang),
      c = Math.cos(ang);
    /* on the plank there is only the plank */
    let to = liked;
    if (!(abyss && hz > 0)) {
      const p = me.follow({ world, x: hx, z: hz, ang, liked, abyss, dt }),
        dx = p.x - hx,
        dz = p.z - hz;
      to = { x: dx * c - dz * s, z: dx * s + dz * c, turn: p.turn - ang };
    }
    /* legs move when he does, also while she stands */
    const trots = moving || Math.hypot(to.x - D.position.x, to.z - D.position.z) > 0.01;
    D.position.x = to.x;
    D.position.z = to.z;
    /* his own paws on his own side of the curb */
    D.position.y = abyss ? 0 : (hz + to.z * c - to.x * s > 0 ? 0 : curb) - (hz > 0 ? 0 : curb);
    D.legs.forEach((leg, i) => (leg.rotation.x = trots ? (i === 0 || i === 3 ? 1 : -1) * (moving ? swing : Math.sin(now * 14) * 0.5) * 1.1 : 0));
    D.rotation.y = to.turn + Math.sin(now * 0.7) * (abyss ? 0.03 : 0.12);
    /* from her hand to his collar */
    const x = D.position.x + Math.sin(D.rotation.y) * 0.22 - HAND.x,
      y = 0.55 - HAND.y,
      z = D.position.z + Math.cos(D.rotation.y) * 0.22 - HAND.z;
    me.leash.rotation.set(-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), 0);
    me.leash.scale.z = Math.hypot(x, y, z);
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { me, MeshBuilder, CURB, tween, drip, bubble, flatten, myPlace, prop } = kit;
    const acid = prop('acid', () =>
      new MeshBuilder().cyl(0, 0, 0, 1, 0.02, '#a8e23a', { n: 14, e: 1 }).cyl(0.2, 0.012, 0.1, 0.6, 0.02, '#d4ff6a', { n: 12, e: 1 }).done(),
    );
    const d = me.dog,
      l = d.legs[3];
    await tween(0.4, (k) => {
      l.rotation.z = 1.5 * k;
      d.rotation.z = -0.16 * k;
    });
    acid.visible = true;
    const s = Math.sign(x - myPlace().x) || 1;
    acid.position.set(x - s * 1.5, 0.17, z0 + 0.55);
    bubble(say.tss, x - s * 1.4, 2.6, z0, 1.7);
    let n = 0;
    await tween(2, (k) => {
      acid.scale.set(0.3 + k, 1, 0.25 + k * 0.6);
      c.rotation.z = 0.2 * Math.min(1, k * 2) * (1 - k * 0.6);
      c.rotation.x = 0.12 * k;
      c.scale.y = 1 - Math.max(0, k - 0.35) * 1.36;
      c.position.y = CURB - 0.12 * k;
      if (k * 14 > n) {
        n++;
        drip(x - s * 1.5 + k * 2 * (Math.random() - 0.3), 0.4, z0 + 0.6);
      }
    });
    c.scale.y = 0.1;
    flatten(c);
    l.rotation.z = 0;
    d.rotation.z = 0;
    bubble(say.goodboy, myPlace().x, 2.6, myPlace().z, 1.2, me);
  },
};
