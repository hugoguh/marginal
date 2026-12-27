/* Puts one street on the screen. createWorld() builds it with the kit, then:
   sync(G, dt) moves everything to where the rules say it is, play(events) shows what happened, frame(dt) draws.
   Nothing in view/ ever changes the game. */
import { CAMERAS, SPOT, pastCorner } from '../content/cameras.js';
import { byId } from '../content/characters/index.js';
import { createKit } from './kit.js';
import { createLight } from './light.js';
import { createBuildings } from './buildings.js';
import { createScenery } from './scenery.js';
import { createVehicles } from './vehicles.js';
import { createSigns } from './signs.js';
import { createPeople } from './people.js';
import { createEffects } from './effects.js';
import { createVisitors } from './visitors.js';
import { createReactions } from './reactions.js';
import { createBillboards } from './billboards.js';
import { createPost } from './post.js';

function createWorld(T, renderer, size, { street, who, words, lang, calm }) {
  let RW = size.w,
    RH = size.h;
  const state = { calm: !!calm, cliff: false, now: 0, shake: 0, gone: false, view: Object.keys(CAMERAS)[0] };
  const kit = { T, renderer, street, words, lang, say: words.say, character: byId[who], state, traffic: {} };
  for (const part of [createKit, createLight, createBuildings, createScenery, createVehicles, createSigns, createPeople])
    Object.assign(kit, part(kit));
  const me = (kit.me = kit.character.draw(kit));
  kit.scene.add(me);
  for (const part of [createEffects, createVisitors, createReactions, createBillboards]) Object.assign(kit, part(kit));
  const {
    MeshBuilder,
    scene,
    sun,
    farSide,
    skyDome,
    thin,
    plank,
    doorMeshes,
    pastryMeshes,
    car,
    cars,
    PAINT,
    CURB,
    off,
    live,
    flat,
    runTweens,
    runEffects,
    reactions,
    billboards,
    traffic,
  } = kit;
  const cam = new T.PerspectiveCamera(50, RW / RH, 0.3, 300),
    CP = new T.Vector3(),
    CT = new T.Vector3(),
    V = new T.Vector3();
  let fov = 50,
    snap = true,
    spotted = null,
    fixed = null;
  const post = createPost(T, renderer, cam, RW, RH);
  /* walking, and holding out both arms where it gets narrow */
  let walkT = 0,
    edge = 0,
    ang = Math.PI / 2;
  function pose(dt, sp, wob, G) {
    const p = me.parts,
      mv = sp > 0.25;
    if (mv) walkT += dt * (me.stride || 3.3) * sp;
    const s = mv ? Math.sin(walkT) * 0.6 : 0;
    edge += ((wob ? 1 : 0) - edge) * Math.min(1, dt * 7);
    if (!p.armL.fix) p.armL.rotation.set(-s * 0.8 * (1 - edge), 0, edge * (-1.15 + Math.sin(state.now * 7) * 0.25));
    if (!p.armR.fix)
      p.armR.rotation.set(
        (p.armR.slow ? -0.2 + s * 0.35 : s * 0.8) * (1 - edge),
        0,
        p.armR.slow ? 0 : edge * (1.15 + Math.sin(state.now * 7) * 0.25),
      );
    p.legL.rotation.x = s;
    p.legR.rotation.x = -s;
    p.body.position.y = me.leg + Math.sin(state.now * 2.2) * 0.012 + (mv && !me.seated ? Math.abs(Math.cos(walkT)) * 0.04 : 0);
    /* whatever else this character moves: a dog, wheels, pedals */
    if (kit.character.animate)
      kit.character.animate(me, { swing: s, moving: mv, speed: sp, dt, now: state.now, abyss: state.cliff, world: G, curb: CURB });
  }
  const mark = new MeshBuilder()
    .box(0, 0, 0, 0.42, 0.42, 0.1, '#ffd23f', { e: 1, rz: 0.785 })
    .box(0, 0.38, 0, 0.2, 0.34, 0.1, '#ffd23f', { e: 1 })
    .done();
  mark.visible = false;
  scene.add(mark);
  function sync(G, dt) {
    state.now += dt;
    runTweens(dt);
    const sp = Math.hypot(G.vx, G.vz);
    if (sp > 0.35) {
      const a = Math.atan2(G.vx, G.vz * 0.7);
      let d = a - ang;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      ang += d * Math.min(1, dt * 9);
    }
    let gy = G.z > 0.0 ? 0 : CURB;
    for (const f of flat) if (Math.abs(f.x - G.x) < 2.2 && Math.abs(f.z - G.z) < 1.1) gy = CURB + 0.17;
    me.position.set(G.x + off.x, gy + off.y, (G.inside ? 1.5 : G.z) + off.z);
    me.rotation.set(0, ang, off.rz + (G.gap < 1.4 && sp > 0.3 && !state.calm && !me.seated ? Math.sin(state.now * 5) * 0.05 : 0));
    me.visible = !state.gone && !G.inside;
    if (me.visible) pose(dt, sp, G.gap < 2 * G.W.hz + 0.6 && !G.onRoad && sp > 0.2, G);
    for (const c of G.traffic) {
      let m = traffic[c.id];
      if (!m) {
        const f = Object.values(traffic).find((q) => !q.used);
        if (f) {
          delete traffic[f.key];
          m = f;
        } else {
          const p = PAINT[c.style % 8];
          m = car(p[0], p[1]);
        }
        m.key = c.id;
        traffic[c.id] = m;
      }
      m.used = 1;
      m.visible = true;
      m.position.set(c.x, 0, c.z);
      m.rotation.y = c.lane ? Math.PI : 0;
    }
    const ids = new Set(G.traffic.map((c) => c.id));
    for (const k in traffic)
      if (!ids.has(+k)) {
        traffic[k].used = 0;
        traffic[k].visible = false;
      }
    for (const g of doorMeshes) {
      const o = g.d.open || 0;
      g.rotation.y = (-o * Math.PI) / 2;
      g.warn.visible = !!g.d.warn || (o > 0.02 && o < 1);
    }
    for (const g of pastryMeshes) {
      g.visible = !g.p.got;
      g.rotation.y = state.now * 1.6;
      g.position.y = 0.5 + Math.sin(state.now * 2.4 + g.p.x) * 0.07;
    }
    const hs = G.can().enter ? G.house() : null,
      n = G.over ? null : hs ? { k: 'house', ref: { x: hs.x0 - 0.2, z: -1.32 } } : G.near();
    mark.visible = !!n && !G.lock;
    if (n) {
      mark.position.set(
        n.ref.x,
        (n.k === 'house' ? 2.95 : n.k === 'car' ? (n.ref.crowned ? 3.1 : 2.35) : n.ref.big || n.ref.says === 'end' ? 2.95 : 1.8) +
          Math.sin(state.now * 4) * 0.1,
        n.ref.z,
      );
      mark.rotation.y = state.now * 1.5;
      mark.scale.setScalar(CAMERAS[state.view].behind ? 0.55 : 0.9);
    }
    for (const id in cars) {
      const c = cars[id];
      if (c.hazardLights) c.hazardLights.visible = Math.sin(state.now * 7) > -0.2;
      if (c.beacons) {
        const a = c.on && Math.sin(state.now * (state.calm ? 3 : 11)) > 0;
        c.beacons[0].visible = !c.on || a;
        c.beacons[1].visible = !c.on || !a;
        c.beacons[2].color.set(a ? '#8fc4ff' : '#3b8bff');
        c.beacons[2].intensity = c.on ? 1.2 : 0;
      }
    }
    plank.visible = state.cliff && me.visible && G.z > 0.02;
    if (plank.visible) {
      const u = 1 - (G.plankLeft() ?? 1);
      plank.position.set(G.x, -u * 0.12, G.z);
      plank.rotation.set(
        state.calm ? 0 : Math.sin(state.now * 22) * 0.05 * u,
        ang - Math.PI / 2,
        state.calm ? 0 : Math.cos(state.now * 19) * 0.06 * u,
      );
    }
    runEffects(dt);
  }
  /* street view: skip any car standing between the camera and the walker */
  const veil = (m, h) => {
    if (m && !!m.veil !== h) {
      m.veil = h;
      m.traverse((o) => o.layers.set(h ? 1 : 0));
    }
  };
  /* now, while the street is still empty and nothing is moving */
  billboards.shoot();
  function frame(dt) {
    const asp = RW / RH,
      own = CAMERAS[state.view],
      spot = (!fixed && state.spot) || null,
      behind = !!own.behind;
    /* glide there and back, or cut when that would be a long flight or too much movement */
    if (spot !== spotted) {
      snap = snap || state.calm || Math.abs((spot || spotted).x - me.position.x) > 25;
      spotted = spot;
    }
    /* the street camera has its own shot for this. The others keep their angle and only move along */
    const v =
        fixed ||
        (!spot ? own.shot(me.position, pastCorner(street.segs, me.position.x)) : behind ? SPOT(spot) : own.shot({ x: spot.x - 3, y: 0, z: spot.z })),
      k = snap ? 1 : 1 - Math.exp(-dt * (fixed ? 2 : 6));
    CP.lerp(V.set(...v.p), k);
    CT.lerp(V.set(...v.t), k);
    let f = v.f;
    if (asp < 1.5) f = Math.min(82, f * (1 + (1.5 - asp) * (behind || fixed ? 0.42 : 0.7)));
    fov += (f - fov) * k;
    snap = false;
    state.shake = Math.max(0, state.shake - dt * 1.6);
    const j = state.shake * state.shake * 1.2;
    cam.position.set(CP.x + (Math.random() - 0.5) * j, CP.y + (Math.random() - 0.5) * j, CP.z);
    cam.fov = fov;
    cam.aspect = asp;
    cam.updateProjectionMatrix();
    cam.lookAt(CT);
    for (const q of live) {
      const d = cam.position.distanceTo(q.b.position),
        h = d * Math.tan((fov * Math.PI) / 360) * 0.105 * Math.min(1, asp * 0.8);
      q.b.scale.set(h * q.b.asp, h, 1);
    }
    {
      const hide = behind && !fixed,
        q = spot ? spot.x : me.position.x,
        z = spot ? spot.z + 1.4 : me.position.z;
      for (const m of [...Object.values(cars), ...Object.values(traffic)])
        if (m) veil(m, hide && m.position.x < q - 1.2 && m.position.x > q - 8.5 && Math.abs(m.position.z - z) < 2.6);
      for (const o of thin) veil(o, hide && o.px < q - 0.7 && o.px > q - 6 && Math.abs(o.pz - z) < 2);
    }
    farSide.visible = CP.z < 10;
    billboards.far.visible = farSide.visible;
    skyDome.position.x = CP.x + (behind || fixed ? 28 : 60);
    sun.target.position.set(me.position.x + 3, 0, 0);
    sun.position.set(me.position.x + 19, 15, 13);
    post.render(scene, cam, { green: !!own.green && !fixed, time: state.calm ? 0 : state.now });
  }
  return {
    sync,
    frame,
    me,
    cars,
    play(events) {
      for (const e of events) if (reactions[e.t]) reactions[e.t](e);
    },
    setView(v) {
      state.view = v;
    },
    setCliff(v) {
      state.cliff = v;
      kit.showCliff(v);
    },
    setCalm(v) {
      state.calm = v;
    },
    /* where a place in the street is on the screen, from 0 to 1 in each direction */
    where(x, y, z) {
      const q = new T.Vector3(x, y, z).project(cam);
      return [(q.x + 1) / 2, (1 - q.y) / 2];
    },
    /* a fixed camera, for the title screen: {p, t, f} as in content/cameras.js */
    setFixed(v) {
      fixed = v;
      snap = true;
    },
    cut() {
      snap = true;
    },
    face(a) {
      ang = a;
    },
    resize(w, h) {
      RW = w;
      RH = h;
      post.resize(w, h);
    },
    dispose() {
      const seen = new Set();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material && !seen.has(o.material)) {
          seen.add(o.material);
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
      /* what the scene does not list */
      scene.background.dispose();
      sun.shadow.dispose();
      kit.disposeBubbles();
      billboards.dispose();
      post.dispose();
    },
  };
}

/* one canvas, one street at a time */
export function createStage(T, canvas, size) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(size.w, size.h, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  let world = null;
  return {
    load(options) {
      if (world) world.dispose();
      renderer.renderLists.dispose();
      world = createWorld(T, renderer, size, options);
      return world;
    },
    resize(w, h) {
      size = { w, h };
      renderer.setSize(w, h, false);
      if (world) world.resize(w, h);
    },
  };
}
