/* Things that stand in the way. hx, hz: half length and half width in meters.
   belongs: it has a right to be here, so nobody points at it or calls about it.
   byWall: it takes no room at the curb.
   draw(kit, m, p) adds boxes to the mesh m, with p.x and p.z as the place. */
export const PROPS = {
  /* A traffic sign on a pole. */
  pole: {
    hx: 0.17,
    hz: 0.17,
    draw(kit, m, p) {
      m.box(p.x, 0.1, p.z, 0.09, 2.6, 0.09, '#d8d4e6')
        .cyl(p.x, 2.55, p.z + 0.03, 0.3, 0.06, '#2f6fe0', { rx: Math.PI / 2, n: 16 })
        .cyl(p.x, 2.55, p.z + 0.05, 0.3, 0.03, '#d8433c', { rx: Math.PI / 2, n: 16 })
        .cyl(p.x, 2.55, p.z + 0.075, 0.22, 0.03, '#2f6fe0', { rx: Math.PI / 2, n: 16 })
        .box(p.x, 2.52, p.z + 0.1, 0.5, 0.06, 0.02, '#d8433c', { rz: 0.78 })
        .box(p.x, 0.1, p.z, 0.3, 0.1, 0.3, '#9a988e');
    },
  },
  /* A wooden pole. The wires need it, so scenery.js draws it. */
  pole2: { hx: 0.16, hz: 0.16 },
  /* A recycling bin. */
  bin: {
    hx: 0.34,
    hz: 0.34,
    draw(kit, m, p) {
      const { random } = kit;
      m.box(p.x, 0.15, p.z, 0.62, 0.85, 0.6, random() < 0.5 ? '#3f7a55' : '#3f62a0').box(p.x, 1, p.z, 0.7, 0.1, 0.68, '#2c4a40');
    },
  },
  /* A fire hydrant. */
  hydrant: {
    hx: 0.17,
    hz: 0.17,
    draw(kit, m, p) {
      m.cyl(p.x, 0.45, p.z, 0.16, 0.6, '#d8433c').cyl(p.x, 0.8, p.z, 0.19, 0.14, '#d8433c').box(p.x, 0.5, p.z, 0.42, 0.13, 0.13, '#d8433c');
    },
  },
  /* The bakery's baskets of long loaves, against its wall. */
  baskets: {
    belongs: true,
    /* flat against the wall: a pole at the curb need not keep away */
    byWall: true,
    hx: 0.75,
    hz: 0.24,
    draw(kit, m, p) {
      const crust = ['#c98a3a', '#b9772e', '#d9a052'];
      for (let i = 0; i < 3; i++) {
        const X = p.x + (i - 1) * 0.5;
        m.cyl(X, 0.4, p.z, 0.2, 0.5, '#a8743c', { n: 10, r2: 0.24 });
        for (let k = 0; k < 4; k++)
          m.box(X - 0.12 + k * 0.08, 0.45, p.z - 0.05 + (k % 2) * 0.12, 0.07, 0.62 + (k % 3) * 0.08, 0.07, crust[k % 3], { rz: (k - 1.5) * 0.1 });
      }
    },
  },
  /* A tree in a square hole. */
  tree: {
    hx: 0.42,
    hz: 0.42,
    draw(kit, m, p) {
      const { tree } = kit;
      tree(m, p.x, p.z, 1.05);
    },
  },
  /* Hydrangeas over the whole sidewalk. A block can make them bigger. */
  hydra: {
    belongs: true,
    hx: 0.7,
    hz: 0.82,
    draw(kit, m, p) {
      const { hydra } = kit;
      for (let i = 0; i < 5; i++)
        hydra(m, p.x - p.hx * 0.62 + (i % 3) * p.hx * 0.62, 0.12 + (i > 2 ? 0.35 : 0), p.z + (i % 2 ? -0.35 : 0.28) * p.hz * (i > 2 ? 0.3 : 1), 1.15);
    },
  },
  /* A yellow and black post, to keep cars off. */
  bollard: {
    hx: 0.08,
    hz: 0.08,
    draw(kit, m, p) {
      for (let i = 0; i < 5; i++) m.cyl(p.x, 0.24 + i * 0.16, p.z, 0.085, 0.165, i % 2 ? '#23252c' : '#ffc21f', { n: 10 });
    },
  },
};
