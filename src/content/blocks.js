/* The street is a shuffled row of these. Each block is one way of being in your way.
   b.x is where the block starts; b.seg() adds a piece of building and moves b.x along.
   z is measured from the curb: 0 is the edge, -2.6 is the wall, so a gap of 0.6 m has edges 0.6 apart.
   b.bay() paints a free legal space across the road, and b.inset() one cut into the sidewalk.
   Always leave a way around: a ramp on each side, for wheels. The tests check that everyone can finish. */
export const BLOCKS = {
  /* a car across the whole sidewalk, sometimes with a free legal space right there */
  full(b) {
    const a = b.x;
    b.seg(b.plain(), 11.5);
    const c = a + 6.2;
    b.car(c, b.r() < 0.4 ? -1.02 : -1.36);
    if (b.r() < 0.4) b.bay(c + (b.r() - 0.5) * 2);
    b.ramp(a + 1.2);
    b.ramp(a + 10.6);
    if (b.r() < 0.5) b.pastry(a + 9.6, -2.1);
  },
  /* two wheels up, hazard lights on */
  half(b) {
    const a = b.x;
    b.seg(b.plain(), 10.5);
    b.car(a + 5.4, -0.42 - b.r() * 0.22, { tilt: true });
    b.ramp(a + 1);
    b.ramp(a + 9.7);
    b.pastry(a + 5.4, -2.25);
  },
  pair(b) {
    const a = b.x;
    b.seg(b.plain(), 9);
    b.seg(b.plain(), 8);
    b.car(a + 4.6, -0.5, { tilt: true });
    b.car(a + 11.4, -1.36);
    b.ramp(a + 0.8);
    b.ramp(a + 8);
    b.ramp(a + 15.8);
  },
  /* a house that takes the sidewalk: walk the ledge, or go in one door and out the other */
  pinch(b) {
    b.seg(b.plain(), 2.4);
    const a = b.x,
      w = 7 + b.r() * 3;
    b.ramp(a - 0.9);
    b.seg('jut', w, -0.55 - b.r() * 0.07);
    b.ramp(b.x + 1);
    b.pastry(a + w / 2, -0.17);
    b.needsRoom();
  },
  /* the council's welcome sign: 88 cm left */
  sign(b) {
    const a = b.x;
    b.seg('wall', 7, -1.9);
    b.sign(a + 3.6);
    b.ramp(a + 0.9);
    b.ramp(a + 6.4);
  },
  posts(b) {
    const a = b.x;
    b.seg(b.plain(), 11);
    b.prop('pole', a + 2.6, -0.42);
    b.prop('bin', a + 5.6, -2.18);
    b.prop('bin', a + 6.5, -2.18);
    b.prop('hydrant', a + 6.1, -0.5);
    b.prop('tree', a + 9.1, -1.25);
    b.pastry(a + 7.8, -0.6);
  },
  /* front doors that open outward */
  doors(b) {
    const a = b.x;
    b.seg('house', 10).doors = true;
    b.door(a + 2.6);
    b.door(a + 7.2);
    b.pastry(a + 5, -1.9);
  },
  /* a car with its nose out of the garage */
  garage(b) {
    const a = b.x;
    b.seg('house', 10.5).garage = a + 5.4;
    b.across(a + 5.4, b.r() < 0.5 ? -0.74 : -0.36, 1);
    b.ramp(a + 1.6);
    b.ramp(a + 9.2);
    b.pastry(a + 8, -2.1);
  },
  /* a parking lot. Two cars fit. The pickup never will */
  lot(b) {
    const a = b.x;
    b.seg('lot', 12.5, -4.9);
    b.across(a + 2.9, -2.75, -1, { legal: true });
    b.pickupAcross(a + 5.95, -0.3 - b.r() * 0.4);
    b.across(a + 9.3, -2.75, -1, { legal: true });
    b.ramp(a + 1);
    b.ramp(a + 11.6);
  },
  /* hydrangeas: the only ones here with a right to the sidewalk */
  flowers(b) {
    const a = b.x;
    b.seg('wall', 9.5);
    b.prop('hydra', a + 3.1, -1.78);
    b.prop('hydra', a + 6.5, -1.66, { hx: 0.85, hz: 0.94 });
    b.ramp(a + 1);
    b.ramp(a + 8.6);
    b.pastry(a + 4.8, -2.1);
  },
  /* posts to keep the cars off. The car came in from the side */
  guarded(b) {
    const a = b.x;
    b.seg(b.plain(), 11.5);
    const c = a + 5.8;
    b.car(c, -1.52);
    for (const d of [-2.7, -0.9, 0.9, 2.7]) b.prop('bollard', c + d, -0.15);
    b.ramp(a + 1.2);
    b.ramp(a + 10.4);
  },
  /* parking spaces that ate the sidewalk: one used, one free, and a car up on the sidewalk right next to it */
  spaces(b) {
    const a = b.x;
    b.seg(b.plain(), 9);
    b.seg(b.plain(), 9);
    b.inset(a + 4.2);
    b.car(a + 4.2, -0.76, { legal: true });
    b.inset(a + 9.3);
    b.car(a + 14.6, -1.36);
    b.ramp(a + 0.8);
    b.ramp(a + 17.2);
    b.pastry(a + 9.3, -2.1);
  },
  /* a zebra crossing that ends in a painted parking space. The law says five meters */
  crossing(b) {
    const a = b.x;
    b.seg(b.plain(), 12);
    b.crossing(a + 6);
    b.inset(a + 6);
    b.car(a + 6, -0.88, { kind: 'painted' });
    b.ramp(a + 1.2);
    b.ramp(a + 10.8);
  },
  /* the wall comes closer and closer, and then there is no sidewalk. A car has the last of it */
  deadend(b) {
    const a = b.x + 4.5;
    b.seg(b.plain(), 4.5);
    for (let i = 0; i < 10; i++) b.seg('wall', 0.8, -2.45 + i * 0.25);
    b.seg('wall', 4, 0);
    b.deadEnd(a + 8);
    b.car(a + 3.5, 0.22, { tilt: true, kind: 'end' });
    b.ramp(a - 2.4);
    b.seg(b.plain(), 3.5);
    b.ramp(b.x - 1.8);
    b.needsRoom();
  },
};
