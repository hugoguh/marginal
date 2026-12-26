/* His board scratches cars, and he pays for the paint. */
export default {
  id: 'surfer',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.95, hz: 0.29, ox: 0.1, v: 3.1, height: 1.75 },
  traits: { scratches: 0.7 },
  /* seconds the power holds you still */
  powerTime: 3,
  words: {
    en: {
      name: 'Kai',
      kind: 'Surfer',
      power: 'Calls a wave',
      joke: 'His board scratches. He pays for the paint.',
      after: 'The sea came to collect. The car is now somebody else’s beach.',
      say: { surf: 'SURF IS UP!', swept: 'LOW TIDE' },
    },
    pt: {
      name: 'Caio',
      kind: 'Surfista',
      power: 'Chama uma onda',
      joke: 'A prancha risca. A pintura fica por conta dele.',
      after: 'O mar veio buscá-lo. Agora estaciona noutra praia.',
      say: { surf: 'OLHA A ONDA!', swept: 'MARÉ VAZIA' },
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({ k: 1.03, top: '#1f6f8c', stripe: '#ffd05a', pants: '#23303c', shoe: '#c98a63', skin: SKIN[1], hair: '#e2c05a', long: 1 });
    const m = new MeshBuilder();
    for (let i = 0; i < 15; i++) {
      const u = (i - 7) / 7,
        w = 0.5 * Math.sqrt(Math.max(0.05, 1 - u * u * 0.96));
      m.box(0, -w / 2, u * 0.98, 0.07, w, 0.145, i === 3 || i === 4 ? '#e8553f' : i === 5 ? '#ffd23f' : '#f4fbfb');
    }
    g.board = m.done();
    g.board.position.set(0.36, 0.92, 0.1);
    g.add(g.board);
    g.parts.armR.rotation.z = 0.22;
    g.parts.armR.fix = 1;
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { state, me, MeshBuilder, CURB, tween, off, puff, bubble, myPlace, prop } = kit;
    const wave = prop('wave', () => {
      const m = new MeshBuilder();
      for (let j = 0; j < 13; j++) {
        const z = -2.4 + j * 0.42,
          h = 1.75 + Math.sin(j * 1.3) * 0.22;
        for (let i = 0; i < 9; i++) {
          const u = i / 8,
            H = h * Math.pow(u, 1.6);
          m.box(-3.2 + i * 0.5, 0, z, 0.52, H + 0.12, 0.44, ['#2f7fa8', '#3a93b8', '#4aa8c6'][(i + j) % 3]);
        }
        m.box(1.05, h - 0.28, z, 0.6, 0.34, 0.44, '#dff6fb', { e: 1 }).box(1.4, h - 0.6, z, 0.3, 0.3, 0.4, '#ffffff', { e: 1 });
      }
      const wave = m.done();
      return wave;
    });
    const x0 = myPlace().x;
    bubble(say.surf, x0 + 0.3, 2.9, myPlace().z, 1.1, me);
    wave.visible = true;
    me.board.rotation.set(0, 0, Math.PI / 2);
    me.board.position.set(0, 0.02, 0);
    await tween(
      2.1,
      (k) => {
        const w = x0 - 13 + k * 42;
        wave.position.set(w, 0, -0.4);
        wave.rotation.z = state.calm ? 0 : Math.sin(k * 24) * 0.02;
        wave.scale.y = Math.min(1, k * 5) * (k > 0.85 ? (1 - k) / 0.15 : 1) + 0.02;
        const up = Math.exp(-((w - x0) ** 2) / 9);
        off.y = up * 1.7;
        off.rz = 0;
        if (w > x - 3) {
          c.position.x = Math.max(x, w + 2.4);
          c.position.y = CURB + 1.1 * Math.min(1, (w - x + 3) / 2.5) + Math.sin(k * 30) * 0.12;
          c.rotation.z = Math.sin(k * 17) * 0.16;
          c.position.z = z0 + (1.4 - z0) * Math.min(1, (w - x + 3) / 8);
        }
        if (Math.random() < 0.5) puff(w + 1, 1.7, -0.4 + (Math.random() - 0.5) * 3, 1, 3);
      },
      (q) => q,
    );
    wave.visible = false;
    off.y = 0;
    c.visible = false;
    me.board.rotation.set(0, 0, 0);
    me.board.position.set(0.36, 0.92, 0.1);
    bubble(say.swept, myPlace().x + 0.6, 2.8, myPlace().z, 1.5, me);
  },
};
