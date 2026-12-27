/* What the street does when the rules report something. One entry per event name in rules/events.js.
   An event without an entry here is simply not shown. */
export function createReactions(kit) {
  const {
    words,
    street,
    state,
    me,
    say,
    MeshBuilder,
    car,
    cars,
    carMesh,
    crownMesh,
    CURB,
    signs,
    signMesh,
    crosswalks,
    tween,
    wait,
    off,
    puff,
    bubble,
    hush,
    myPlace,
    getCar,
    jolt,
    escort,
    billed,
    doCousin,
    doHero,
    traffic,
    character,
    lang,
  } = kit;
  const ownSay = character.words[lang].say || {};
  /* the camera leaves you to show what is happening further on. Call what it returns to come back,
     which does nothing if something newer has taken the camera since */
  const glance = (x, z, wide) => {
    const spot = { x, z, wide };
    state.spot = spot;
    return () => {
      if (state.spot === spot) state.spot = null;
    };
  };
  /* a new sign comes down from above, which is also where it was decided. The camera goes to look first.
     back: how many meters you have to jump out of its way */
  const land = (id, back = 0) => {
    const q = street.signs.find((s) => s.id === id),
      m = signMesh(q);
    const comeBack = glance(q.x, q.z);
    m.visible = false;
    off.x = back;
    wait(0.75)
      .then(() => {
        m.visible = true;
        if (back)
          tween(0.42, (k) => {
            off.x = back * (1 - k);
            off.y = Math.sin(k * Math.PI) * 0.7;
          }).then(() => (off.x = off.y = 0));
        return tween(
          0.5,
          (k) => {
            m.position.y = CURB + (1 - k) * 9;
          },
          (x) => x * x,
        );
      })
      .then(() => {
        puff(q.x, 0.3, -1.2, 8, 2.4);
        jolt(0.25);
        bubble(say.resolved, q.x, 3.1, q.z, 1.5);
        return wait(1.6);
      })
      .then(comeBack);
  };
  const reactions = {
    crown({ id, quiet }) {
      const c = getCar(id);
      if (!c) return;
      const g = (c.crown = crownMesh());
      c.add(g);
      me.parts.armR.rotation.x = -2.4;
      const s = Math.sign(c.position.x - myPlace().x) || 1;
      tween(
        0.8,
        (k) => {
          g.position.set(
            (c.inner ? 0 : c.roof[0]) - s * 3.2 * (1 - k),
            c.roof[1] + 0.03 + Math.sin(k * 2.6) * 2.3 * (1 - k * 0.35) + (1 - k) * 0.2,
            c.cz || 0,
          );
          if (k > 0.86) g.position.y = c.roof[1] + 0.03 + (1 - k) * 3;
          g.rotation.set(0, k * 9, 0.12 + (1 - k) * 2);
        },
        (q) => q,
      ).then(() => {
        g.position.set(c.inner ? 0 : c.roof[0], c.roof[1], c.cz || 0);
        g.rotation.set(0.04, 0.3, 0.1);
        if (quiet) return;
        puff(c.position.x + 0.4, 2.1, c.position.z, 9, 2.6);
        bubble(words.king[Math.floor(Math.random() * words.king.length)], c.position.x + 0.3, 3.6, c.position.z, 1.7);
      });
    },
    power({ id, turn }) {
      const c = getCar(id);
      if (c) character.power(kit, c, c.position.x, c.position.z, ownSay, turn).catch(console.error);
    },
    favor({ id, on, by }) {
      const c = on === 'car' ? getCar(id) : signs[id];
      if (!c) return;
      if (by === 'captain') doHero(c);
      else doCousin(c, on);
    },
    police({ got, id, vip: v, self }) {
      if (got === 3) {
        const c = getCar(id);
        if (!c) return;
        if (v) escort(c, c.position.x);
        else if (self) {
          /* their own car is not towed: down off the curb and away */
          const { x, z } = c.position;
          tween(2, (k) => {
            const out = Math.min(1, k * 3);
            c.position.set(x - k * k * 40, CURB * (1 - out), z + (1.75 - z) * out);
          }).then(() => (c.visible = false));
        } else
          tween(1.4, (k) => {
            if (c.inner) c.position.z += k < 0.4 ? 0.06 : 0;
            c.position.y = CURB + k * k * 14;
            c.rotation.z = Math.sin(k * 9) * 0.08;
          }).then(() => (c.visible = false));
      }
      if (got === 2) {
        const q = street.cars.find((c) => c.id === id);
        if (!q) return;
        const m = carMesh(q);
        const comeBack = glance(q.x, q.z, true);
        tween(
          1.5,
          (k) => {
            m.position.set(q.x + 30 * (1 - k), k < 0.8 ? 0 : CURB * (k - 0.8) * 5, k < 0.7 ? 1.75 : 1.75 + ((q.z - 1.75) * (k - 0.7)) / 0.3);
            m.rotation.y = k > 0.7 ? Math.sin(((k - 0.7) / 0.3) * 3.14) * 0.5 : 0;
          },
          (x) => 1 - (1 - x) * (1 - x),
        ).then(() => {
          puff(q.x, 0.3, q.z + 1, 6, 1.6);
          bubble(say.move, q.x, 3, q.z, 1.8);
          wait(1.4).then(comeBack);
        });
      }
    },
    ticket({ id, vip: v, back }) {
      if (v) {
        const m = signs[id];
        if (m) {
          tween(1.1, (k) => {
            m.position.y = CURB + k * k * 12;
            m.rotation.y += 0.05;
          }).then(() => (m.visible = false));
          bubble(say.sorry, m.position.x, 2.6, -1.2, 1.5);
        }
        return;
      }
      if (id) land(id, back);
      else bubble(say.resolved, myPlace().x + 1, 2.7, myPlace().z, 1.5, me);
    },
    deadend({ id, back }) {
      land(id, back);
    },
    unpainted({ x }) {
      const stripes = crosswalks[x];
      if (!stripes) return;
      bubble(say.resolved, x, 2.9, 1.5, 1.8);
      for (let i = 0; i < 5; i++) wait(i * 0.15).then(() => puff(x, 0.2, 1 + i * 1.8, 6, 2));
      tween(0.9, (k) => {
        stripes.scale.x = Math.max(0.01, 1 - k);
        stripes.position.x = x * k;
      }).then(() => (stripes.visible = false));
    },
    enter({ x0, x1 }) {
      puff(x0, 1, -1.3, 5, 1.8);
      const c = (x0 + x1) / 2;
      wait(0.7)
        .then(() => bubble(say.soup, c - 1.2, 2.7, -0.3, 1.1))
        .then(() => wait(1))
        .then(() => bubble(ownSay.inside || say.good, c + 1.6, 2.9, -0.3, 1.1));
    },
    leave({ half }) {
      if (character.leaveHouse) character.leaveHouse(kit, half, ownSay);
      else puff(myPlace().x - 0.5, 1, -1.3, 5, 1.8);
    },
    step() {
      bubble(say.step, myPlace().x + 0.6, 2.7, myPlace().z, 1.4, me);
      jolt(0.1);
    },
    scratch({ id }) {
      const c = getCar(id);
      if (!c) return;
      bubble(say.scratch, c.position.x, 2.7, c.position.z + 0.6, 1);
      const q = new MeshBuilder(),
        z = c.inner ? 2.07 : 0.93;
      for (let i = 0; i < 9; i++)
        q.box(c.inner ? -0.7 + i * 0.17 : -1.4 + i * 0.33, 0.68 + Math.sin(i * 1.7) * 0.05, z, c.inner ? 0.2 : 0.36, 0.05, 0.02, '#ffffff', { e: 1 });
      c.add(q.done());
      wait(0.6).then(() => billed(c, c.position.x));
    },
    bump() {
      jolt(0.12);
    },
    curb() {
      jolt(0.1);
    },
    honk({ id }) {
      const t = traffic[id];
      if (t) bubble(say.honk, t.position.x, 2.4, t.position.z, 1.1, t);
    },
    hit({ x, z, blind }) {
      /* shouted after you: it goes where you go, since the car and the place of the hit are soon out of view.
         Your figure has not been moved back yet, so the bubble must follow it */
      if (blind) bubble(say.noone, myPlace().x + 0.3, 2.3, myPlace().z, 2.2, me);
      jolt(0.5);
      puff(x, 0.8, z, 10, 3.5);
      const dx = x - myPlace().x,
        dz = z - myPlace().z;
      tween(0.75, (k) => {
        off.x = dx * (1 - k);
        off.z = dz * (1 - k);
        off.y = Math.sin(k * 3.14) * 1.9;
        off.rz = k * 6.283;
      }).then(() => {
        off.x = off.y = off.z = off.rz = 0;
      });
    },
    fall() {
      const p = myPlace();
      bubble(say.eek, p.x, 2.4, p.z, 1);
      jolt(0.3);
      tween(0.5, (k) => {
        off.y = 4 * (1 - k);
      }).then(() => {
        off.y = 0;
        puff(myPlace().x, 0.4, myPlace().z, 8, 2);
      });
    },
    pastry() {
      puff(myPlace().x, 1, myPlace().z, 4, 1.6);
    },
    streak({ n }) {
      bubble('X' + n, myPlace().x - 0.5, 2.5 + Math.min(n, 6) * 0.08, myPlace().z, 0.9, me);
      if (n > 2) puff(myPlace().x, 0.6, myPlace().z, n, 2);
    },
    win() {
      bubble(words.arrive[street.goal], myPlace().x + 0.3, 2.5, myPlace().z, 4, me);
      puff(myPlace().x, 1.2, myPlace().z, 14, 3);
    },
    snap() {
      const p = myPlace(),
        x = p.x;
      puff(x, 1, -1.3, 18, 3);
      state.gone = true;
      me.visible = false;
      hush();
      for (const id in cars) if (Math.abs(cars[id].position.x - x) < 4.4) cars[id].visible = false;
      const c = car('#8c3048', '#5c1f30');
      tween(
        1.5,
        (k) => {
          c.position.set(x + 26 * (1 - k), k < 0.8 ? 0 : CURB * (k - 0.8) * 5, k < 0.7 ? 1.75 : 1.75 - (3 * (k - 0.7)) / 0.3);
          c.rotation.y = k > 0.7 ? Math.sin(((k - 0.7) / 0.3) * 3.14) * 0.5 : 0;
        },
        (q) => 1 - (1 - q) * (1 - q),
      ).then(() => bubble(say.reserved, x, 2.8, -1.2, 6));
    },
  };
  return { reactions };
}
