/* Motion helpers shared by powers, visitors and reactions: tweens, puffs, drips and speech bubbles. */
export function createEffects(kit) {
  const { T, state, scene, me, tex, MeshBuilder, cars, CURB } = kit;
  /* timed animation: `await tween(seconds, k => ...)` with k from 0 to 1 */
  const running = [];
  const tween = (d, f, ease) => new Promise((r) => running.push({ t: 0, d, f, r, e: ease || ((x) => x * x * (3 - 2 * x)) }));
  const wait = (d) => tween(d, () => {});
  const off = { x: 0, y: 0, z: 0, ry: 0, rz: 0 };
  const puffs = [];
  for (let i = 0; i < 46; i++) {
    const p = new MeshBuilder().box(0, 0, 0, 0.3, 0.3, 0.3, i % 3 ? '#ffffff' : '#e6dcf6', { e: 1 }).done();
    p.visible = false;
    scene.add(p);
    puffs.push({ m: p, l: 0, v: new T.Vector3() });
  }
  const puff = (x, y, z, n, sp) => {
    for (const q of puffs)
      if (n > 0 && q.l <= 0) {
        q.l = 1;
        q.m.position.set(x + (Math.random() - 0.5) * 2, y, z + (Math.random() - 0.5));
        q.v.set((Math.random() - 0.5) * sp, Math.random() * sp * 0.6, (Math.random() - 0.5) * sp);
        n--;
      }
  };
  const drops = [];
  for (let i = 0; i < 16; i++) {
    const p = new MeshBuilder().box(0, 0, 0, 0.2, 0.2, 0.2, i % 2 ? '#c6f25a' : '#e6ffb0', { e: 1 }).done();
    p.visible = false;
    scene.add(p);
    drops.push({ m: p, l: 0 });
  }
  const drip = (x, y, z) => {
    const q = drops.find((d) => d.l <= 0);
    if (q) {
      q.l = 1;
      q.m.position.set(x, y, z);
    }
  };
  const btex = {},
    live = [];
  function bubble(w, x, y, z, life, on) {
    if (!w) return;
    const t = (btex[w] = btex[w] || tex([w], '#2a1f45', '#ffffff', 3, '#2a1f45')),
      b = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth, fog: false, transparent: true }));
    b.renderOrder = 99;
    const h = 0.52;
    b.k = h;
    b.asp = t.asp;
    b.position.set(x, y, z);
    scene.add(b);
    live.push({ b, l: life || 1.4, on, o: on ? new T.Vector3(x - on.position.x, y, z - on.position.z) : null });
    return b;
  }
  const disposeBubbles = () => Object.values(btex).forEach((t) => t.dispose());
  const hush = () => {
    for (const q of live) q.l = 0;
  };
  const flat = [];
  const flatten = (c) => {
    flat.push({ x: c.position.x, z: c.position.z });
  };
  const myPlace = () => me.position,
    getCar = (id) => cars[id];
  async function leave(c) {
    const x = c.position.x,
      z0 = c.position.z,
      r0 = c.inner ? c.inner.rotation.y : 0;
    await tween(
      1.3,
      (k) => {
        c.position.x = x - k * k * 36;
        if (c.inner) c.inner.rotation.y = r0 * (1 - Math.min(1, k * 2.6));
        c.position.z = z0 + (4.2 - z0) * Math.min(1, k * 2.2);
        c.position.y = c.position.z > 0.4 ? 0 : CURB;
        c.rotation.set(0, Math.sin(Math.min(1, k * 2.2) * Math.PI) * 0.5, 0);
      },
      (q) => q,
    );
    c.visible = false;
  }
  const jolt = (a) => {
    if (!state.calm) state.shake = Math.max(state.shake, a);
  };
  /* things a power brings along are made the first time they are needed */
  const made = {};
  const prop = (name, make) => {
    if (!made[name]) {
      made[name] = make();
      made[name].visible = false;
      scene.add(made[name]);
    }
    return made[name];
  };
  function runTweens(dt) {
    for (const t of running.slice()) {
      t.t += dt;
      const k = Math.min(1, t.t / t.d);
      t.f(t.e(k));
      if (k >= 1) {
        running.splice(running.indexOf(t), 1);
        t.r();
      }
    }
  }
  function runEffects(dt) {
    for (const q of drops) {
      if (q.l > 0) {
        q.l -= dt * 1.2;
        q.m.position.y += dt * 1.3;
        q.m.scale.setScalar(Math.max(0.01, q.l));
      }
      q.m.visible = q.l > 0;
    }
    for (const q of puffs)
      if (q.l > 0) {
        q.l -= dt * 1.1;
        q.m.position.addScaledVector(q.v, dt);
        q.v.multiplyScalar(1 - dt * 1.6);
        q.m.scale.setScalar(Math.max(0.01, q.l * 1.2));
        q.m.visible = q.l > 0;
      }
    for (let i = live.length - 1; i >= 0; i--) {
      const q = live[i];
      q.l -= dt;
      if (q.on) q.b.position.set(q.on.position.x + q.o.x, q.o.y, q.on.position.z + q.o.z);
      if (q.l <= 0) {
        scene.remove(q.b);
        q.b.material.dispose();
        live.splice(i, 1);
      }
    }
  }
  return {
    tween,
    wait,
    off,
    puff,
    drip,
    bubble,
    hush,
    disposeBubbles,
    live,
    flat,
    flatten,
    myPlace,
    getCar,
    leave,
    jolt,
    prop,
    runTweens,
    runEffects,
  };
}
