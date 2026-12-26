/* Easy mode. Everybody hurries when she calls. */
export default {
  id: 'judge',
  /* addressed formally, in languages that make the difference */
  formal: true,
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.25, hz: 0.25, ox: 0, v: 2.7, height: 1.7 },
  traits: { vip: true },
  /* seconds the power holds you still */
  powerTime: 3.3,
  words: {
    en: {
      name: 'Judge Marble',
      kind: 'Judge. Easy mode',
      power: '“Do you know who I am?”',
      joke: 'They do.',
      after: 'Ninety seconds. They even parked legally.',
      say: {},
    },
    pt: {
      name: 'Juíza Mármore',
      kind: 'Juíza. Modo fácil',
      power: '“Sabe quem eu sou?”',
      joke: 'Sabem.',
      after: 'Noventa segundos. Até estacionaram bem.',
      say: {},
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      tw: 0.46,
      top: '#23242c',
      skirt: '#23242c',
      pants: '#23242c',
      shoe: '#121318',
      skin: SKIN[3],
      hair: '#d9d6d2',
      bun: 1,
      specs: 1,
    });
    g.parts.body.add(
      new MeshBuilder()
        .box(0, 0.24, 0.145, 0.17, 0.3, 0.02, '#ffffff')
        .box(0, -0.72, 0, 0.62, 0.4, 0.42, '#23242c')
        .box(-0.24, 0.3, 0.143, 0.05, 0.26, 0.015, '#8c3048')
        .box(0.24, 0.3, 0.143, 0.05, 0.26, 0.015, '#8c3048')
        .done(),
    );
    g.parts.armL.add(new MeshBuilder().box(0, -0.86, 0.02, 0.12, 0.28, 0.42, '#7a4a30').box(0, -0.58, 0.02, 0.04, 0.05, 0.14, '#4a2c1c').done());
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { escort } = kit;
    await escort(c, x);
  },
};
