/* Reads the traffic manual aloud until the driver cannot take it. If there is another car, he puts it in writing. */

/* c is the car, x and z0 its place, say the shouts below in the right language */
async function readAloud(kit, c, x, z0, say) {
  const { scene, me, MeshBuilder, person, tween, puff, bubble, myPlace, jolt, prop } = kit;
  const drv = prop('drv', () => {
    const drv = person({ k: 0.98, top: '#2a2a2e', pants: '#26262a', shoe: '#1b1b1f', skin: '#5a4c46', hair: '#1b1b1f' });
    drv.parts.armR.rotation.x = -3;
    drv.parts.armR.fix = 1;
    drv.add(
      new MeshBuilder()
        .box(0.3, 1.35, 0.1, 0.04, 1.3, 0.04, '#5e3b34')
        .cyl(0.3, 2.65, 0.1, 0.8, 0.12, '#e8553f', { n: 10 })
        .cyl(0.3, 2.77, 0.1, 0.5, 0.14, '#ffd05a', { n: 10 })
        .done(),
    );
    return drv;
  });
  for (let i = 0; i < 3; i++) {
    bubble(say.rules[i], myPlace().x + 0.3, 2.7, myPlace().z, 0.8, me);
    bubble(say.bored[i], x + 0.6, 2.7 + i * 0.2, z0, 0.75);
    await tween(0.78, (k) => {
      const u = (i + k) / 3;
      c.scale.set(1 + 0.12 * u, 1 + 0.3 * u + Math.sin(k * 20) * 0.02, 1 + 0.18 * u);
      c.rotation.z = Math.sin(k * 30) * 0.03 * u;
      me.book.rotation.z = k < 0.2 ? Math.sin(k * 15.7) * 0.3 : 0;
    });
  }
  jolt(0.6);
  puff(x, 0.9, z0, 26, 7);
  bubble(say.boom, x, 3.3, z0, 1.2);
  c.visible = false;
  const bits = [];
  for (let i = 0; i < 4; i++) {
    const w = new MeshBuilder()
      .cyl(0, 0, 0, 0.36, 0.24, '#1b1c22', { rx: Math.PI / 2, n: 14 })
      .cyl(0, 0, 0.13, 0.24, 0.04, '#c9ced4', { rx: Math.PI / 2, n: 10 })
      .done();
    scene.add(w);
    bits.push(w);
  }
  drv.visible = true;
  tween(
    1.5,
    (k) =>
      bits.forEach((w, i) => {
        const a = i * 1.57 + 0.6;
        w.position.set(x + Math.cos(a) * k * 6, 0.4 + Math.abs(Math.sin(k * 6.3 + i)) * 2.4 * (1 - k), z0 + 1.2 + Math.abs(Math.sin(a)) * k * 5);
        w.rotation.z = -k * 14;
      }),
    (q) => q,
  ).then(() => bits.forEach((w) => scene.remove(w)));
  await tween(
    0.5,
    (k) => drv.position.set(x, 1 + k * 3.4, z0 + 0.3),
    (q) => 1 - (1 - q) ** 2,
  );
  bubble(say.walkhome, x + 0.4, 6.4, z0, 1.5);
  await tween(
    1.9,
    (k) => {
      drv.position.set(x + k * 4.5, 4.4 + k * k * 9, z0 + 0.3 - k * 3);
      drv.rotation.z = Math.sin(k * 9) * 0.14;
    },
    (q) => q,
  );
  drv.visible = false;
}

async function longLetter(kit, c, x, z0, say) {
  const { me, MeshBuilder, tween, wait, puff, bubble, flatten, myPlace, jolt, prop } = kit;
  const letter = prop('letter', () =>
    new MeshBuilder()
      .box(0, 0, 0, 3.9, 0.5, 2.1, '#f7f3e6')
      .box(0, 0.5, 0, 3.95, 0.05, 2.15, '#d9cfb4')
      .box(0, 0.55, 0, 0.6, 0.06, 0.6, '#c23a34')
      .box(0, 0.55, 0.55, 2.6, 0.02, 0.08, '#6d6888')
      .box(0, 0.55, 0.78, 2, 0.02, 0.08, '#6d6888')
      .done(),
  );
  letter.visible = true;
  bubble(say.dear, myPlace().x, 2.7, myPlace().z, 0.9, me);
  await wait(0.7);
  await tween(
    0.55,
    (k) => {
      letter.position.set(x, 13 - (13 - 1.75) * k, z0);
      letter.rotation.set(0, 0.25, 0.1 * (1 - k));
    },
    (q) => q * q,
  );
  jolt(0.5);
  await tween(0.16, (k) => {
    letter.position.y = 1.75 - 1.45 * k;
    c.scale.set(1 + 0.1 * k, 1 - 0.88 * k, 1 + 0.16 * k);
  });
  puff(x, 0.5, z0, 18, 4.4);
  bubble(say.page, x, 2.7, z0, 1.1);
  await wait(1);
  flatten(c);
  await tween(0.4, (k) => {
    letter.position.y = 0.3 + k * k * 14;
  });
  letter.visible = false;
}

export default {
  id: 'elder',
  /* addressed formally, in languages that make the difference */
  formal: true,
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.27, hz: 0.25, ox: 0.05, v: 2.4, height: 1.7 },
  traits: { reads: true },
  /* seconds the power holds you still */
  powerTime: 4,
  words: {
    en: {
      name: 'Mr. Norman',
      kind: 'Retired, with the traffic manual',
      power: 'Reads. Then writes',
      joke: 'All of it, with the footnotes. The next car gets a letter.',
      after: ['He only got to article 49. The driver is fine, and walking.', 'His letter carried a lot of weight. About two tons.'],
      say: {
        rules: ['ARTICLE 49.', 'PARAGRAPH 1.', 'FOOTNOTE 6.'],
        bored: ['HM.', 'PLEASE...', 'NO MORE!'],
        boom: 'BOOM',
        walkhome: 'I WILL WALK.',
        dear: 'DEAR SIR,',
        page: 'PAGE 1 OF 412',
      },
    },
    pt: {
      name: 'Sr. Norberto',
      kind: 'Reformado, com o manual do trânsito',
      power: 'Lê. Depois escreve',
      joke: 'Lê tudo, com as notas de rodapé. Ao carro seguinte, manda uma carta.',
      after: ['Só chegou ao artigo 49.º. O condutor está bem, e vai a pé.', 'A carta dele teve muito peso. Umas duas toneladas.'],
      say: {
        rules: ['ARTIGO 49.', 'NÚMERO 1.', 'NOTA 6.'],
        bored: ['HM.', 'POR FAVOR...', 'JÁ CHEGA!'],
        boom: 'BUM',
        walkhome: 'VOU A PÉ.',
        dear: 'EXMO. SENHOR,',
        page: 'PÁGINA 1 DE 412',
      },
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      top: '#8d8a7c',
      vneck: 1,
      pants: '#5c5a52',
      shoe: '#3a352e',
      skin: SKIN[3],
      hair: '#e6e2ee',
      cap: '#5a4a6a',
      specs: 1,
      tache: 1,
    });
    g.parts.body.add(new MeshBuilder().box(0, 0.16, 0.15, 0.07, 0.3, 0.02, '#5a6a4a').done());
    g.parts.body.rotation.x = 0.08;
    g.parts.armL.rotation.set(-1.25, 0, 0.18);
    g.parts.armR.rotation.set(-1.25, 0, -0.18);
    g.parts.armL.fix = g.parts.armR.fix = 1;
    const b = new MeshBuilder();
    for (const s of [-1, 1])
      b.box(s * 0.15, 0, 0, 0.3, 0.05, 0.4, '#2f62a4', { rz: s * 0.22 }).box(s * 0.145, 0.04, 0, 0.27, 0.05, 0.36, '#f7f3e6', { rz: s * 0.22 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.box(s * 0.14, 0.1, -0.12 + i * 0.08, 0.18, 0.008, 0.02, '#8a8898', { rz: s * 0.22 });
    g.book = b.done();
    g.book.position.set(0, 0.2, 0.56);
    g.book.rotation.x = 0.5;
    g.parts.body.add(g.book);
    return g;
  },
  /* turn: 0 the first time, then 1, 2... He takes turns between the two */
  power(kit, c, x, z0, say, turn) {
    return (turn % 2 ? longLetter : readAloud)(kit, c, x, z0, say);
  },
};
