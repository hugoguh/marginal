/* Nine, so the law lets him ride on the sidewalk, the one place where he is safe. He knows it, and he is cheeky
   about it. Not reckless: he stops when he should. The cars are the ones in the wrong place. */
export default {
  id: 'bike',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.62, hz: 0.22, ox: 0.08, v: 3.7, height: 1.3 },
  traits: { scratches: 0.7 },
  /* seconds the power holds you still */
  powerTime: 4,
  words: {
    en: {
      name: 'Theo',
      kind: 'On a bike, 9',
      power: 'Ferry horn',
      joke: 'Knows the law by heart. Also has a horn.',
      after: 'The ferry leaves at two. The car left sooner.',
      /* the answer to the garage question */
      garage: 'I have wheels too.',
      say: { ring: 'RING RING', so: 'SO WHAT?', horn: 'POOOOOOH!', run: 'AAAAH!' },
      start: 'He is 9 and allowed on the sidewalk. He checked. Twice.',
      road: 'The one safe place for him has a car on it. So: traffic.',
    },
    pt: {
      name: 'Tomé',
      kind: 'De bicicleta, 9 anos',
      power: 'Buzina de barco',
      joke: 'Sabe a lei de cor. E tem buzina.',
      after: 'O barco sai às duas. O carro saiu mais cedo.',
      /* the answer to the garage question */
      garage: 'Eu também tenho rodas.',
      say: { ring: 'TRIM TRIM', so: 'E ENTÃO?', horn: 'PÓÓÓÓÓÓ!', run: 'AAAAH!' },
      start: 'Tem 9 anos e pode andar no passeio. Ele confirmou. Duas vezes.',
      road: 'O único sítio seguro para ele tem um carro em cima. Lá vai pela estrada.',
    },
  },
  draw(kit) {
    const { T, MeshBuilder, SKIN, person } = kit;
    const g = person({
      k: 0.76,
      hd: 0.42,
      th: 0.46,
      leg: 0.5,
      tw: 0.4,
      top: '#ffb02e',
      stripe: '#ffffff',
      pants: '#3a6ab0',
      shoe: '#ffffff',
      skin: SKIN[2],
      hair: '#2a1f1c',
    });
    const p = g.parts;
    p.armL.rotation.x = p.armR.rotation.x = -1.05;
    p.armL.fix = p.armR.fix = 1;
    for (const q of [p.legL, p.legR, p.armL, p.armR]) q.position.y += 0.32;
    g.leg += 0.32;
    p.body.position.y += 0.32;
    p.body.add(
      new MeshBuilder()
        .box(0, 0.8, -0.01, 0.5, 0.16, 0.5, '#e8553f')
        .box(0, 0.95, -0.01, 0.38, 0.09, 0.42, '#e8553f')
        .box(0, 0.86, 0.0, 0.1, 0.17, 0.51, '#ffffff')
        .done(),
    );
    const m = new MeshBuilder(),
      c = '#2f9a8a';
    m.box(0, 0.78, -0.18, 0.2, 0.07, 0.32, '#23252c')
      .box(0, 0.36, -0.18, 0.05, 0.44, 0.05, c)
      .box(0, 0.62, 0.18, 0.05, 0.05, 0.78, c, { rx: -0.12 })
      .box(0, 0.42, 0.1, 0.05, 0.05, 0.7, c, { rx: -0.5 })
      .box(0, 0.4, 0.6, 0.05, 0.62, 0.05, c, { rx: -0.18 })
      .box(0, 1.02, 0.52, 0.62, 0.05, 0.05, '#23252c')
      .box(0.2, 1.07, 0.52, 0.09, 0.08, 0.09, '#ffd23f');
    g.add(m.done());
    g.wheels = [-0.5, 0.68].map((z) => {
      const w = new MeshBuilder();
      w.geo(new T.TorusGeometry(0.31, 0.045, 6, 16), 0, 0, 0, '#1d1930', { ry: Math.PI / 2 });
      const group = w.done();
      for (let i = 0; i < 4; i++) {
        const b = new MeshBuilder().box(0, -0.3, 0, 0.02, 0.6, 0.02, '#cfcbe0').done();
        b.rotation.x = (i * Math.PI) / 4;
        group.add(b);
      }
      group.position.set(0, 0.36, z);
      g.add(group);
      return group;
    });
    g.seated = 1;
    return g;
  },
  /* called for every picture. swing: the legs, from -0.6 to 0.6 */
  animate(me, { swing, moving, speed, dt }) {
    me.parts.legL.rotation.x = -0.75 + swing * 0.6;
    me.parts.legR.rotation.x = -0.75 - swing * 0.6;
    if (moving) for (const wheel of me.wheels) wheel.rotation.x += dt * speed * 2.6;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { T, scene, me, MeshBuilder, tween, wait, off, bubble, puff, myPlace, leave, jolt, prop } = kit;
    const p = myPlace(),
      s = Math.sign(x - p.x) || 1,
      y = c.position.y;
    /* first he asks nicely */
    bubble(say.ring, p.x + 0.3, 2.4, p.z, 0.6, me);
    await wait(0.65);
    bubble(say.so, x, 2.5, z0, 0.6);
    await wait(0.6);
    /* then he brings out the horn of a ferry */
    const horn = prop('horn', () =>
      new MeshBuilder()
        .cyl(0, 0, 0.1, 0.12, 0.5, '#c23a34', { rx: Math.PI / 2, n: 10 })
        .cyl(0, 0, 0.75, 0.52, 0.85, '#ffd23f', { rx: Math.PI / 2, r2: 0.14, n: 12 })
        .cyl(0, 0, 1.19, 0.44, 0.03, '#3a2f1c', { rx: Math.PI / 2, n: 12 })
        .done(),
    );
    horn.position.set(p.x + s * 0.55, 1.25, p.z);
    horn.rotation.set(0, (s * Math.PI) / 2, 0);
    horn.visible = true;
    await tween(0.3, (k) => horn.scale.setScalar(0.1 + 1.1 * k));
    const wave = new T.Mesh(new T.TorusGeometry(0.6, 0.06, 6, 20), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true }));
    wave.rotation.y = Math.PI / 2;
    scene.add(wave);
    bubble(say.horn, p.x + 0.4, 2.9, p.z, 1.1, me);
    jolt(0.9);
    await tween(
      0.9,
      (k) => {
        const ring = (k * 3) % 1;
        wave.position.set(p.x + s * (1.7 + ring * 3), 1.25, p.z);
        wave.scale.setScalar(0.7 + ring * 1.6);
        wave.material.opacity = 1 - ring;
        horn.scale.setScalar(1.2 + Math.sin(k * 60) * 0.08);
        off.x = -s * 0.35 * Math.min(1, k * 4);
        c.position.y = y + Math.sin(k * 3.14) * 1.7;
        c.rotation.z = Math.sin(k * 40) * 0.09;
      },
      (q) => q,
    );
    scene.remove(wave);
    wave.geometry.dispose();
    wave.material.dispose();
    horn.visible = false;
    off.x = 0;
    c.position.y = y;
    c.rotation.z = 0;
    puff(x, 0.3, z0, 16, 4);
    jolt(0.4);
    bubble(say.run, x, 2.4, z0, 0.8);
    await leave(c);
  },
};
