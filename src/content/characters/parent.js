/* The widest of all. The twins are asleep, for now. */
export default {
  id: 'parent',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.78, hz: 0.36, ox: 0.5, v: 2.8, height: 1.7 },
  traits: { scratches: 0.45, wheels: true },
  /* seconds the power holds you still */
  powerTime: 3.3,
  words: {
    en: {
      name: 'Sam',
      kind: 'Twin stroller',
      power: 'Wakes the twins',
      joke: 'There is no undo.',
      after: 'The car is now a matter for the coast guard.',
      /* the answer to the garage question */
      garage: 'The stroller has wheels too.',
      say: { waah: 'WAAAAAH', asleep: 'ASLEEP AGAIN' },
    },
    pt: {
      name: 'Samuel',
      kind: 'Carrinho de gémeos',
      power: 'Acorda os gémeos',
      joke: 'Depois não há volta a dar.',
      after: 'O carro passou a ser assunto da guarda costeira.',
      /* the answer to the garage question */
      garage: 'O carrinho também tem rodas.',
      say: { waah: 'UÁÁÁÁÁ', asleep: 'JÁ DORMEM' },
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({ top: '#4a6ad0', stripe: '#f3ecff', pants: '#3a3560', shoe: '#e8553f', skin: SKIN[2], hair: '#2a1f35', bun: 1 });
    g.parts.armL.rotation.x = g.parts.armR.rotation.x = -1.15;
    g.parts.armL.fix = g.parts.armR.fix = 1;
    const m = new MeshBuilder();
    m.box(0, 0.38, 0.98, 0.92, 0.16, 0.66, '#3a3560')
      .box(0, 0.98, 0.42, 0.8, 0.05, 0.05, '#2a2540')
      .box(-0.4, 0.45, 0.62, 0.05, 0.62, 0.05, '#6d6888', { rx: -0.5 })
      .box(0.4, 0.45, 0.62, 0.05, 0.62, 0.05, '#6d6888', { rx: -0.5 });
    for (const s of [-0.235, 0.235]) {
      m.box(s, 0.5, 1, 0.41, 0.24, 0.6, '#ffb03a')
        .box(s, 0.74, 0.88, 0.42, 0.3, 0.36, '#e8553f', { tz: 0.6 })
        .box(s, 0.66, 1.14, 0.2, 0.18, 0.18, s < 0 ? SKIN[2] : SKIN[1])
        .box(s, 0.62, 1.28, 0.34, 0.14, 0.14, '#fff3d8');
    }
    for (const x of [-0.44, 0.44])
      for (const z of [0.72, 1.24])
        m.cyl(x, 0.17, z, 0.17, 0.07, '#1d1930', { rz: Math.PI / 2, n: 10 }).cyl(x, 0.17, z, 0.08, 0.09, '#cfcbe0', { rz: Math.PI / 2, n: 6 });
    g.add(m.done());
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { T, me, MeshBuilder, CURB, tween, bubble, myPlace, prop } = kit;
    const rings = [0, 1, 2].map((i) =>
      prop('ring' + i, () => new MeshBuilder().geo(new T.TorusGeometry(0.6, 0.05, 5, 18), 0, 0, 0, '#fff2b0', { ry: Math.PI / 2, e: 1 }).done()),
    );
    const s = Math.sign(x - myPlace().x) || 1;
    bubble(say.waah, myPlace().x + s * 1.2, 2.6, myPlace().z, 1.6, me);
    await tween(1.7, (k) => {
      rings.forEach((g, i) => {
        const u = (k * 3 + i / 3) % 1;
        g.visible = k < 0.97;
        g.position.set(myPlace().x + s * (1.1 + u * 3.4), 1, z0);
        g.scale.setScalar(0.3 + u * 2.1);
      });
      c.rotation.z = Math.sin(k * 90) * 0.05;
      c.position.x = x + Math.sin(k * 70) * 0.06;
      c.position.y = CURB + Math.max(0, k - 0.5) * 0.5;
    });
    rings.forEach((g) => (g.visible = false));
    await tween(
      1,
      (k) => {
        c.position.set(x + k * 9, CURB + 0.25 + Math.sin(k * 2.4) * 8, z0 - k * k * 24);
        c.rotation.set(k * 4, k * 2, k * 5);
      },
      (q) => q,
    );
    c.visible = false;
    bubble(say.asleep, myPlace().x + 0.4, 2.7, myPlace().z, 1.2, me);
  },
};
