/* Has braces and an appetite. */
export default {
  id: 'pilar',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.21, hz: 0.21, ox: 0, v: 3.2, height: 1.4 },
  /* seconds the power holds you still */
  powerTime: 3.2,
  words: {
    en: {
      name: 'Pilar',
      kind: '12, with braces',
      power: 'Metal bite',
      joke: 'The dentist said no hard food.',
      after: 'She ate the whole car. The braces held.',
      say: { chomp0: 'OPEN WIDE', chomp: 'CHOMP', crunch: 'CRUNCH', salt: 'NEEDS SALT' },
    },
    pt: {
      name: 'Pilar',
      kind: '12 anos, usa aparelho',
      power: 'Dentada de metal',
      joke: 'O dentista proibiu coisas duras.',
      after: 'Comeu o carro todo. O aparelho aguentou.',
      say: { chomp0: 'AAAAH', chomp: 'NHAC', crunch: 'CRAC', salt: 'FALTA SAL' },
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      k: 0.87,
      hd: 0.37,
      th: 0.5,
      leg: 0.72,
      tw: 0.4,
      top: '#7a5ad0',
      stripe: '#ffd05a',
      pants: '#2f4a86',
      shoe: '#ff7a5a',
      sock: '#ffffff',
      skin: SKIN[0],
      hair: '#5a3626',
      long: 1,
      pack: '#ff9a3c',
    });
    const m = new MeshBuilder(),
      y = 0.55;
    m.box(0, y + 0.035, 0.183, 0.21, 0.085, 0.02, '#ffffff', { e: 1 }).box(0, y + 0.07, 0.196, 0.215, 0.02, 0.012, '#8fa0b4');
    for (let i = 0; i < 4; i++) m.box(-0.075 + i * 0.05, y + 0.055, 0.2, 0.026, 0.045, 0.014, '#9fb0c4');
    g.parts.body.add(m.done());
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { T, me, MeshBuilder, tween, off, puff, bubble, myPlace, jolt, prop } = kit;
    const jaw = prop('jaw', () => {
      const jaw = new T.Group();
      for (const u of [1, -1]) {
        const m = new MeshBuilder();
        m.box(0.75, u > 0 ? 0.34 : -0.62, 0, 1.7, 0.28, 2.3, '#e06a6a');
        for (const z of [-1.02, 1.02])
          for (let i = 0; i < 4; i++)
            m.box(0.14 + i * 0.4, u > 0 ? -0.02 : -0.36, z, 0.34, 0.4, 0.26, '#ffffff', { e: 1 }).box(
              0.14 + i * 0.4,
              u > 0 ? 0.12 : -0.24,
              z + Math.sign(z) * 0.14,
              0.17,
              0.16,
              0.05,
              '#9fb0c4',
            );
        for (let i = 0; i < 6; i++)
          m.box(1.52, u > 0 ? -0.02 : -0.36, -0.88 + i * 0.35, 0.26, 0.4, 0.31, '#ffffff', { e: 1 }).box(
            1.67,
            u > 0 ? 0.12 : -0.24,
            -0.88 + i * 0.35,
            0.05,
            0.16,
            0.17,
            '#9fb0c4',
          );
        m.box(1.71, u > 0 ? 0.18 : -0.18, 0, 0.03, 0.045, 2.2, '#6f8094');
        for (const z of [-1.17, 1.17]) m.box(0.8, u > 0 ? 0.18 : -0.18, z, 1.6, 0.045, 0.03, '#6f8094');
        const g = m.done();
        if (u > 0) jaw.up = g;
        else jaw.lo = g;
        jaw.add(g);
      }
      return jaw;
    });
    const s = Math.sign(x - myPlace().x) || 1,
      half = c.inner ? 0.93 : 2.05;
    bubble(say.chomp0, myPlace().x + 0.3, 2.5, myPlace().z, 0.8, me);
    await tween(0.4, (k) => {
      off.y = Math.sin(k * 3.14) * 0.35;
    });
    off.y = 0;
    jaw.visible = true;
    jaw.rotation.y = s > 0 ? 0 : Math.PI;
    const L = 2 * half;
    for (let i = 0; i < 4; i++) {
      const cut = x - s * half + (s * L * (i + 0.55)) / 4;
      await tween(0.3, (k) => {
        jaw.position.set(cut - s * 1.5, 0.95, z0);
        jaw.up.rotation.z = 0.75 * Math.sin(k * 3.14);
        jaw.lo.rotation.z = -0.75 * Math.sin(k * 3.14);
      });
      jolt(0.22);
      const left = 1 - (i + 1) / 4;
      c.scale.x = Math.max(0.02, left);
      c.position.x = x + s * half * (1 - left);
      puff(cut, 0.9, z0, 5, 2.6);
      bubble(i % 2 ? say.crunch : say.chomp, cut, 2.7, z0, 0.5);
    }
    c.visible = false;
    await tween(0.3, (k) => {
      jaw.position.y = 0.95 + k * k * 3;
      jaw.scale.setScalar(1 - k * 0.9);
    });
    jaw.visible = false;
    jaw.scale.setScalar(1);
    bubble(say.salt, myPlace().x + 0.3, 2.5, myPlace().z, 1.5, me);
  },
};
