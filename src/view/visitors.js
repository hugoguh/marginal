/* People who turn up when called: the police, the very strong cousin and Captain Crosswalk. */
export function createVisitors(kit) {
  const { street, state, scene, say, MeshBuilder, car, CURB, SKIN, person, tween, wait, puff, bubble, flatten } = kit;
  let polV = null;
  async function escort(c, x) {
    const zz = c.position.z;
    if (!polV) polV = car('#35529c', '#26396e', { police: 1 });
    const p = polV;
    p.visible = true;
    p.on = true;
    await tween(
      1.1,
      (k) => p.position.set(x + 26 * (1 - k), 0, state.cliff ? 8.6 : 1.6),
      (q) => 1 - (1 - q) ** 3,
    );
    bubble(say.right, x + 0.4, 3, 1.6, 1.4);
    await wait(0.9);
    await tween(1.1, (k) => {
      if (c.inner) c.position.z = zz + 3.6 * Math.min(1, k * 3);
      c.position.y = CURB + k * k * 14;
      c.rotation.z = Math.sin(k * 9) * 0.08;
    });
    c.visible = false;
    await tween(
      0.9,
      (k) => (p.position.x = x - k * k * 40),
      (q) => q,
    );
    p.visible = false;
    p.on = false;
  }
  async function billed(c, x) {
    if (!polV) polV = car('#35529c', '#26396e', { police: 1 });
    const p = polV;
    p.visible = true;
    p.on = true;
    await tween(
      0.9,
      (k) => p.position.set(x + 26 * (1 - k), 0, state.cliff ? 8.6 : 1.6),
      (q) => 1 - (1 - q) ** 3,
    );
    bubble(say.bill, x + 0.4, 3, 1.6, 1.5);
    await wait(1.3);
    await tween(
      0.9,
      (k) => (p.position.x = x - k * k * 40),
      (q) => q,
    );
    p.visible = false;
    p.on = false;
  }
  let cousin = null,
    hero = null,
    stripes = null;
  function friends() {
    if (cousin) return;
    cousin = person({
      k: 1.32,
      tw: 0.74,
      th: 0.66,
      leg: 0.7,
      hd: 0.34,
      top: '#f1eee6',
      pants: '#3b4a6e',
      shoe: '#5a4030',
      skin: SKIN[3],
      hair: '#2a1f1c',
    });
    for (const a of [cousin.parts.armL, cousin.parts.armR]) a.scale.set(1.9, 1.1, 1.7);
    cousin.parts.armL.position.x -= 0.08;
    cousin.parts.armR.position.x += 0.08;
    hero = person({ k: 1.08, tw: 0.5, top: '#ffffff', pants: '#23252c', shoe: '#ffd03a', skin: SKIN[1], hair: '#23252c' });
    const m = new MeshBuilder();
    for (let i = 0; i < 3; i++) m.box(0, 0.06 + i * 0.18, 0, 0.51, 0.09, 0.285, '#23252c');
    m.box(0, 0.02, -0.2, 0.62, 0.62, 0.04, '#ffd03a').box(0, -0.5, -0.27, 0.8, 0.56, 0.04, '#f0b429', { rx: 0.12 });
    m.box(0, 0.73, 0.165, 0.33, 0.08, 0.02, '#ffd03a');
    hero.parts.body.add(m.done());
    const q = new MeshBuilder();
    for (let i = 0; i < 5; i++) q.box(-0.42 + i * 0.45, 0, 0, 0.25, 0.05, 1.34, '#ffffff', { e: 1 });
    stripes = q.done();
    stripes.visible = false;
    cousin.visible = hero.visible = false;
    scene.add(cousin, hero, stripes);
  }
  const swing = (g, k) => {
    const a = Math.sin(k) * 0.6;
    g.parts.legL.rotation.x = a;
    g.parts.legR.rotation.x = -a;
  };
  async function doCousin(c, kind) {
    friends();
    const x = c.position.x,
      z0 = c.position.z,
      u = cousin,
      lift = kind === 'car' ? 2.75 : 2.5,
      bay = kind === 'car' && !state.cliff ? street.bays.find((b) => Math.abs(b.x - x) < 8) : null;
    u.visible = true;
    u.rotation.y = Math.PI / 2;
    u.parts.armL.rotation.set(0, 0, 0);
    u.parts.armR.rotation.set(0, 0, 0);
    await tween(
      0.95,
      (k) => {
        u.position.set(x - 10 + 10 * k, 0, 2.4);
        swing(u, k * 15);
      },
      (q) => q,
    );
    u.parts.legL.rotation.x = u.parts.legR.rotation.x = 0;
    await tween(0.18, (k) => (u.rotation.y = Math.PI / 2 + (Math.PI / 2) * k));
    bubble(say.mayi, x, 3.4, 2.2, 0.8);
    await tween(0.3, (k) => {
      u.position.z = 2.4 - 0.9 * k;
      u.parts.armL.rotation.x = u.parts.armR.rotation.x = -1.5 * k;
    });
    const rx = c.rotation.x;
    await tween(0.6, (k) => {
      u.parts.armL.rotation.x = u.parts.armR.rotation.x = -1.5 - 1.55 * k;
      c.position.y = CURB + lift * k;
      c.position.z = z0 + (1.5 - z0) * k;
      c.rotation.x = rx * (1 - k);
    });
    puff(x, 0.3, 1.4, 6, 2);
    if (bay) {
      await tween(0.2, (k) => (u.rotation.y = Math.PI * (1 - k)));
      await tween(
        0.75,
        (k) => {
          u.position.z = 1.5 + 4.6 * k;
          c.position.z = u.position.z;
          c.position.x = x + (bay.x - x) * k;
          u.position.x = c.position.x;
          swing(u, k * 14);
        },
        (q) => q,
      );
      await tween(0.5, (k) => {
        c.position.z = 6.1 + 2.5 * k;
        c.position.y = 2.9 * (1 - k * k);
        u.parts.armL.rotation.x = u.parts.armR.rotation.x = -3.05 + 1.7 * k;
      });
      puff(bay.x, 0.2, 8.4, 9, 2.4);
      bubble(say.there, bay.x, 3.2, 7, 1.5);
    } else {
      bubble(say.splash, x + 4, 5, -3, 1.6);
      await tween(
        1.2,
        (k) => {
          c.position.set(x + k * 7, 2.9 + Math.sin(k * 2.6) * 9 - k * k * (state.cliff ? 34 : 3), 1.5 + k * k * (state.cliff ? 3 : -26));
          c.rotation.set(k * 4, k * 3, k * 5);
          u.parts.armL.rotation.x = u.parts.armR.rotation.x = -3.05 + 2 * Math.min(1, k * 4);
        },
        (q) => q,
      );
      c.visible = false;
    }
    const ux = u.position.x;
    await tween(
      1.1,
      (k) => {
        u.rotation.y = -Math.PI / 2;
        u.position.x = ux - 10 * k;
        u.parts.armL.rotation.x = u.parts.armR.rotation.x = -0.6 * (1 - k);
        swing(u, k * 15);
      },
      (q) => q,
    );
    u.visible = false;
  }
  async function doHero(c) {
    friends();
    const x = c.position.x,
      z = c.position.z,
      top = 1.74;
    hero.visible = true;
    hero.rotation.set(0, 0.5, 0);
    bubble(say.look, x, 4.8, z, 1.8);
    await tween(
      1.3,
      (k) => {
        hero.position.set(x - 9 * (1 - k), top + 9 * (1 - k) * (1 - k), z + 3 * (1 - k));
        hero.rotation.z = -0.7 * (1 - k);
        hero.rotation.x = 0.9 * (1 - k);
        hero.parts.armR.rotation.x = -2.9 * (1 - k * 0.4);
      },
      (q) => 1 - (1 - q) * (1 - q),
    );
    puff(x, 1.9, z, 10, 3);
    stripes.visible = true;
    stripes.position.set(x, top, z);
    await tween(0.7, (k) => {
      stripes.scale.set(Math.max(0.01, k), 1, 1);
      hero.position.x = x + (k - 0.5) * 1.6;
    });
    await tween(0.5, (k) => {
      c.scale.set(1 + 0.1 * k, 1 - 0.9 * k, 1 + 0.12 * k);
      stripes.position.y = CURB + (top - CURB) * (1 - 0.9 * k);
    });
    flatten(c);
    puff(x, 0.4, z, 8, 3);
    await tween(0.5, (k) => {
      hero.position.y = top + k * k * 13;
      hero.parts.armR.rotation.x = -3;
    });
    hero.visible = false;
  }
  return { escort, billed, doCousin, doHero };
}
