/* The page in a real browser, with fingers, keys and many screen sizes: what the rules in Node cannot see.
     npx playwright install chromium     once
     npm run test:browser
   CHROMIUM=/path/to/chrome uses a browser you already have. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';
import { CHARACTERS } from '../../src/content/characters/index.js';
import { OPENINGS } from '../../src/content/openings.js';
import { RELEASE } from '../../src/content/release.js';

const root = new URL('../../', import.meta.url);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const SCREENS = {
  computer: [1280, 720],
  'small window': [1010, 560],
  'tablet, upright': [820, 1180],
  'tablet, sideways': [1180, 820],
  'phone, upright': [390, 844],
  'small phone, upright': [360, 640],
  'phone, sideways': [844, 390],
  'small phone, sideways': [667, 375],
};
let server, browser, home;

before(async () => {
  server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
    try {
      const body = await readFile(new URL(path, root));
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  home = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
});
after(async () => {
  await browser?.close();
  server?.close();
});

const showing = (page, name) => page.locator(`body[data-screen="${name}"]`).waitFor({ state: 'attached', timeout: 60000 });
/* a page with the game open. strict: keep the page's own security rules, which also stop the test from reaching inside */
async function open({ size = [844, 390], locale = 'en-US', touch = false, strict = false, init = null } = {}) {
  const context = await browser.newContext({
    viewport: { width: size[0], height: size[1] },
    locale,
    hasTouch: touch,
    isMobile: touch,
    bypassCSP: !strict,
  });
  const page = await context.newPage(),
    errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()));
  if (init) await page.addInitScript(init);
  await page.goto(home);
  await showing(page, 'title');
  return { page, context, errors };
}
/* start a walk right behind a car, with everything ready to use */
async function behindACar(page, who, seed = 7) {
  await page.evaluate(([w, s]) => globalThis.Game.begin(w, s), [who, seed]);
  await showing(page, 'play');
  await page.evaluate(() => {
    const G = globalThis.Game.G,
      c = G.S.cars.find((q) => !q.turn && !q.kind && !q.legal);
    G.steady = G.untimed = true;
    G.x = c.x - 2.05 - G.W.hx - G.W.ox - 0.3;
    G.z = -1.3;
    G.patience = 95;
    G.charge = 100;
  });
  await page.waitForTimeout(250);
}
/* one finger holds the stick, another taps a button */
async function tapWhileSteering(context, page, id) {
  const cdp = await context.newCDPSession(page),
    send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }),
    b = await page.locator('#' + id).boundingBox(),
    { height } = page.viewportSize(),
    steer = { id: 0, x: 60, y: height * 0.55 };
  await send('touchStart', [steer]);
  await send('touchMove', [{ ...steer, y: steer.y - 40 }]);
  assert.ok(await page.locator('#touch').isVisible(), 'the first finger should be steering');
  await send('touchStart', [
    { ...steer, y: steer.y - 40 },
    { id: 1, x: b.x + b.width / 2, y: b.y + b.height / 2 },
  ]);
  await page.waitForTimeout(60);
  await send('touchEnd', []);
  await page.waitForTimeout(150);
}
const done = (page) =>
  page.evaluate(() => {
    const { G } = globalThis.Game;
    return { crown: G.crowns, call: G.calls, favor: +G.favorUsed, power: G.S.cars.filter((c) => c.state !== 'solid').length };
  });

for (const locale of ['en-US', 'pt-PT'])
  test(`opens, starts and ends without an error, under its own security rules (${locale})`, async () => {
    const { page, context, errors } = await open({ locale, strict: true, size: [900, 600] });
    await page.locator('#bPlay').click();
    await page.locator('#cards button').first().click();
    await showing(page, 'play');
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(1500);
    await page.keyboard.up('ArrowUp');
    await page.keyboard.press('p');
    await page.locator('#bQuit').click();
    await showing(page, 'title');
    assert.deepEqual(errors, []);
    await context.close();
  });

test('a second finger works every button, for every character', async () => {
  const { page, context, errors } = await open({ touch: true });
  for (const { id } of CHARACTERS)
    for (const name of id === 'chair' ? ['crown', 'power', 'call', 'favor'] : ['crown', 'call']) {
      await behindACar(page, id);
      const was = await done(page);
      await tapWhileSteering(context, page, 'a-' + name);
      assert.equal((await done(page))[name], was[name] + 1, `${id}: ${name}`);
    }
  assert.deepEqual(errors, []);
  await context.close();
});

test('a second finger also works the camera, cliff, sound and pause buttons', async () => {
  const { page, context } = await open({ touch: true });
  await behindACar(page, 'chair');
  const look = () =>
    page.evaluate(() => ({
      view: document.getElementById('bView').textContent,
      cliff: globalThis.Game.G.cliff,
      sound: document.getElementById('bSound').ariaPressed,
      paused: document.getElementById('dPause').open,
    }));
  for (const [id, what] of [
    ['bView', 'view'],
    ['bCliff', 'cliff'],
    ['bSound', 'sound'],
    ['bPause', 'paused'],
  ]) {
    const was = await look();
    await tapWhileSteering(context, page, id);
    assert.notEqual((await look())[what], was[what], id);
  }
  await context.close();
});

test('a plain tap counts once', async () => {
  const { page, context } = await open({ touch: true });
  await behindACar(page, 'chair');
  await page.locator('#a-call').tap();
  await page.waitForTimeout(500);
  assert.equal((await done(page)).call, 1);
  await page.locator('#bCliff').tap();
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => globalThis.Game.G.cliff), true);
  await page.locator('#bPause').tap();
  await page.waitForTimeout(500);
  assert.ok(await page.locator('#dPause').isVisible(), 'pause should stay open');
  await context.close();
});

test('keys 1 to 4 do what the buttons do', async () => {
  const { page, context } = await open();
  for (const [key, name] of [
    ['1', 'crown'],
    ['2', 'power'],
    ['3', 'call'],
    ['4', 'favor'],
  ]) {
    await behindACar(page, 'chair');
    const was = await done(page);
    await page.keyboard.press(key);
    await page.waitForTimeout(100);
    assert.equal((await done(page))[name], was[name] + 1, name);
  }
  await context.close();
});

/* boxes that touch each other, or stick out of the window */
const clashes = (page, ids) =>
  page.evaluate((names) => {
    const boxes = names
        .flatMap((s) => [...document.querySelectorAll(s)].map((n, i) => [n.id || s + i, n.getBoundingClientRect()]))
        .filter(([, r]) => r.width),
      bad = [];
    for (const [a, r] of boxes) {
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push(`${a} leaves the screen`);
      if (/^(a-|b[A-Z])/.test(a) && Math.min(r.width, r.height) < 32) bad.push(`${a} is too small for a finger`);
      for (const [b, q] of boxes)
        if (a < b && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(`${a} over ${b}`);
    }
    return bad;
  }, ids);

for (const [name, size] of Object.entries(SCREENS))
  test(`nothing covers anything else (${name})`, async () => {
    for (const locale of ['pt-PT', 'en-US']) {
      const { page, context } = await open({ size, locale, touch: size[0] < 1200 });
      assert.deepEqual(await clashes(page, ['#name', '#bPlay', '#bHow', '#bLang']), [], `title, ${locale}`);
      await behindACar(page, 'chair');
      await page.locator('#a-call').click();
      await page.waitForTimeout(400);
      assert.deepEqual(
        await clashes(page, ['#acts button', '#bView', '#bCliff', '#bSound', '#bPause', '.me', '.info', '#gap', '#phone', '#say.on']),
        [],
        `walk, ${locale}`,
      );
      /* and on the plank, where its bar takes the place of the free width */
      await page.evaluate(() => {
        globalThis.Game.setCliff(true);
        globalThis.Game.G.z = 0.95;
      });
      await page.waitForFunction(() => document.getElementById('plank').classList.contains('on'));
      assert.deepEqual(
        await clashes(page, ['#acts button', '#bView', '#bCliff', '#bSound', '#bPause', '.me', '.info', '#phone', '#plank', '#say.on']),
        [],
        `plank, ${locale}`,
      );
      await context.close();
    }
  });

/* how much air there is between the name of the game and the billboard behind it. Below zero, one covers the other */
const air = (page) =>
  page.evaluate(() => {
    const { G, world } = globalThis.Game,
      { x, y, z, w } = G.S.poster,
      corners = [-w / 2, w / 2].flatMap((dx) => [y + 0.75, y + 0.75 + w / 1.7 + 0.4].map((h) => world.where(x + dx, h, z))),
      left = Math.min(...corners.map((c) => c[0])) * innerWidth,
      right = Math.max(...corners.map((c) => c[0])) * innerWidth,
      top = Math.min(...corners.map((c) => c[1])) * innerHeight,
      name = document.getElementById('name').getBoundingClientRect();
    return Math.round(Math.max(name.left - right, left - name.right, top - name.bottom));
  });
/* a bug from December 2026: after turning a tablet, or opening a panel next to the game, the name covered the billboard */
test('the name never covers the billboard, also after the window changes shape', async () => {
  const { page, context } = await open({ size: [820, 1180] });
  const shapes = [
    [1180, 820],
    [820, 1180],
    [600, 540],
    [390, 844],
    [844, 390],
    [1100, 1000],
    [640, 480],
    [1920, 1080],
    [1024, 768],
    [768, 1024],
    [1000, 960],
  ];
  for (const [width, height] of shapes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
    await showing(page, 'title');
    await page.waitForTimeout(700);
    assert.ok((await air(page)) >= 0, `${width} x ${height}: ${await air(page)}`);
  }
  await context.close();
});

test('the opening screens take turns, and each one shows the walker and the car', async () => {
  for (const size of [
    [1280, 720],
    [390, 844],
    [844, 390],
    [1180, 820],
  ]) {
    const { page, context, errors } = await open({ size });
    for (let turn = 0; turn < OPENINGS.length; turn++) {
      if (turn) {
        await page.reload();
        await showing(page, 'title');
      }
      await page.waitForTimeout(400);
      const seen = await page.evaluate(() => {
        const { G, world } = globalThis.Game,
          boxes = ['name', 'bPlay', 'bHow', 'bLang'].map((id) => [id, document.getElementById(id).getBoundingClientRect()]),
          at = (x, y, z) => {
            const [u, v] = world.where(x, y, z).map((k, i) => k * (i ? innerHeight : innerWidth));
            const under = boxes.find(([, r]) => u > r.left && u < r.right && v > r.top && v < r.bottom);
            return u < 0 || v < 0 || u > innerWidth || v > innerHeight ? 'outside' : under ? 'under ' + under[0] : 'seen';
          };
        return { walker: at(G.x, 1.6, G.z), car: at(G.S.cars[0].x, 1.2, G.S.cars[0].z) };
      });
      assert.deepEqual(seen, { walker: 'seen', car: 'seen' }, `opening ${turn + 1} at ${size}`);
      assert.equal(await page.evaluate(() => !!globalThis.Game.G.S.poster), !!OPENINGS[turn].poster, `turn ${turn + 1}`);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test('changing the language keeps the same opening', async () => {
  const { page, context } = await open();
  await page.locator('#bLang').click();
  await page.waitForTimeout(300);
  await showing(page, 'title');
  assert.ok(await page.evaluate(() => !!globalThis.Game.G.S.poster));
  await context.close();
});

/* listens to what really leaves the speakers */
test('you can hear it: the start, footsteps, a crown, and again after the phone went silent', async () => {
  const { page, context } = await open({
    init: () => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (to, ...rest) {
        if (to instanceof AudioDestinationNode) {
          const ear = (globalThis.ear = this.context.createAnalyser());
          ear.fftSize = 32768;
          connect.call(this, ear);
        }
        return connect.call(this, to, ...rest);
      };
    },
  });
  /* waits until the last 0.7 seconds were louder than this */
  const hear = (level, what) =>
    page
      .waitForFunction(
        (least) => {
          const wave = new Float32Array(32768);
          globalThis.ear?.getFloatTimeDomainData(wave);
          return wave.some((v) => Math.abs(v) > least);
        },
        level,
        { polling: 100, timeout: 8000 },
      )
      .catch(() => assert.fail('no sound: ' + what));
  await page.locator('#bPlay').click();
  await page.locator('.card').first().click();
  await hear(0.08, 'the start');
  await showing(page, 'play');
  await page.waitForTimeout(1500);
  await page.keyboard.down('ArrowUp');
  await hear(0.02, 'footsteps');
  await page.keyboard.up('ArrowUp');
  await page.evaluate(() => globalThis.ear.context.suspend());
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => globalThis.ear.context.state === 'running');
  await behindACar(page, 'child');
  await page.waitForTimeout(1500);
  await page.keyboard.press('1');
  await hear(0.08, 'the crown');
  await context.close();
});

test('switching the sound on by hand also counts in silent mode, now and next time', async () => {
  const { page, context } = await open({
    init: () => Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }),
  });
  const type = () => page.evaluate(() => navigator.audioSession.type);
  await behindACar(page, 'child');
  assert.equal(await type(), 'auto');
  await page.locator('#bSound').click();
  await page.locator('#bSound').click();
  assert.equal(await type(), 'playback');
  await page.reload();
  await showing(page, 'title');
  assert.equal(await type(), 'playback');
  await context.close();
});

test('the page speaks formally to the judge, and goes back to "tu" afterwards', async () => {
  const { page, context, errors } = await open({ locale: 'pt-PT', size: [1280, 720] });
  const firstStep = () => page.locator('#howto li').first().textContent();
  assert.match(await firstStep(), /^Chega /);
  for (const [who, voice] of [
    ['judge', /^Chegue /],
    ['walker', /^Chega /],
    ['elder', /^Chegue /],
  ]) {
    await page.evaluate((id) => globalThis.Game.begin(id, 7), who);
    await showing(page, 'play');
    assert.match(await firstStep(), voice, who);
  }
  await page.keyboard.press('p');
  await page.locator('#bQuit').click();
  await showing(page, 'title');
  assert.match(await firstStep(), /^Chega /, 'back on the title screen');
  assert.deepEqual(errors, []);
  await context.close();
});

test('How to play lists what is new, closed until asked for, in both languages', async () => {
  const { page, context, errors } = await open({ locale: 'en-GB' });
  await page.locator('[data-t="how"]').first().click();
  const news = page.locator('#news');
  assert.equal(await news.evaluate((d) => d.open), false);
  assert.equal(await news.locator('li').first().isVisible(), false);
  await news.locator('summary').click();
  assert.equal(await news.locator('summary').textContent(), `What's new (${RELEASE.version})`);
  assert.equal(await news.locator('li').count(), RELEASE.news.length);
  assert.equal(await news.locator('li').first().isVisible(), true);
  await page.keyboard.press('Escape');
  await page.locator('#bLang').click();
  assert.match(await news.locator('summary').textContent(), /^Novidades/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('How to play says how to add it to the home screen, unless it was opened from there', async () => {
  for (const installed of [false, true]) {
    const { page, context, errors } = await open();
    if (installed) {
      /* what an iPhone says when the page was opened from the home screen */
      await context.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
      await page.reload();
      await showing(page, 'title');
    }
    await page.locator('[data-t="how"]').first().click();
    assert.equal(await page.locator('#homehow').isVisible(), !installed);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test('the home screen box has the icon, and a symbol beside what to tap', async () => {
  const { page, context, errors } = await open({ locale: 'en-GB', size: [390, 760] });
  await page.locator('[data-t="how"]').first().click();
  assert.equal(await page.locator('#homehow b').textContent(), 'Marginal on your phone');
  assert.equal(await page.locator('#homehow img').evaluate((i) => i.naturalWidth > 0 && i.clientWidth), 36);
  assert.equal(await page.locator('#homeios svg').count(), 2);
  assert.equal(await page.locator('#homeandroid svg').count(), 0);
  assert.ok(!(await page.locator('#homehow').textContent()).includes('{'));
  await page.keyboard.press('Escape');
  await page.locator('#bLang').click();
  assert.equal(await page.locator('#homehow b').textContent(), 'Marginal no telemóvel');
  assert.equal(await page.locator('#homeios svg').count(), 2);
  assert.deepEqual(errors, []);
  await context.close();
});

test('the home screen line is not shown inside the installed app, which opens fullscreen', async () => {
  const { page, context, errors } = await open();
  const manifest = await page.evaluate(() => fetch('manifest.webmanifest').then((r) => r.json()));
  /* Chrome cannot be told to pretend: answer as it does inside an app opened that way */
  await context.addInitScript((mode) => {
    const real = globalThis.matchMedia.bind(globalThis);
    globalThis.matchMedia = (query) => (query.includes(`(display-mode: ${mode})`) ? { matches: true } : real(query));
  }, manifest.display);
  await page.reload();
  await showing(page, 'title');
  await page.locator('#bLang').click();
  await page.locator('[data-t="how"]').first().click();
  assert.equal(await page.locator('#homehow').isVisible(), false);
  assert.deepEqual(errors, []);
  await context.close();
});

test('Enter closes How to play, as before the list was there', async () => {
  const { page, context, errors } = await open();
  await page.locator('[data-t="how"]').first().click();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#dHow').evaluate((d) => d.open), false);
  assert.deepEqual(errors, []);
  await context.close();
});

test('the share button is there only when the release has it', async () => {
  const { page, context, errors } = await open();
  assert.equal(await page.locator('#bShare').evaluate((b) => b.hidden), !RELEASE.share);
  assert.deepEqual(errors, []);
  await context.close();
});

test('the camera goes to look at the police parking, in every view, and comes back', async () => {
  const { page, context, errors } = await open({ size: [1280, 720] });
  for (const view of ['street', 'city', 'cctv']) {
    await behindACar(page, 'child');
    await page.evaluate((v) => {
      const { G, world } = globalThis.Game;
      world.setView(v);
      G.calls = 5;
      /* a call that is answered but tows nothing: the police park instead */
      G.phone = { to: 'police', id: -1, step: 2, odds: [1, 1, 1], res: [true, true], t: 0 };
    }, view);
    /* where the police car and the walker are on the screen, from 0 to 1 */
    const onScreen = () =>
      page.evaluate(() => {
        const { G, world } = globalThis.Game,
          q = G.S.cars.find((c) => c.kind === 'police');
        return { police: q && world.where(q.x, 0.8, q.z), me: world.where(G.x, 0.8, G.z) };
      });
    const inside = (p) => p && p.every((k) => k > 0.1 && k < 0.9);
    const until = async (check, what) => {
      for (let n = 0; n < 150; n++) {
        const at = await onScreen();
        if (check(at)) return;
        await page.waitForTimeout(100);
      }
      assert.fail(`${view}: ${what} ${JSON.stringify(await onScreen())}`);
    };
    await until((at) => inside(at.police), 'the police are not on the screen');
    await page.waitForTimeout(4000);
    await until((at) => inside(at.me), 'the camera did not come back');
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('the garage question takes over the call panel, line by line, and fits a small phone', async () => {
  for (const [who, locale, reply] of [
    ['child', 'en-US', 'No. Only people.'],
    ['chair', 'pt-PT', 'Eu também tenho rodas.'],
  ]) {
    const { page, context, errors } = await open({ size: SCREENS['small phone, upright'], locale, touch: true });
    await behindACar(page, who);
    await page.evaluate(() => {
      const { G } = globalThis.Game;
      G.phone = { to: 'police', id: -1, step: 2, odds: [1, 0.6, 0], res: [true, false], asked: 0, t: 0 };
    });
    await page.locator('#phone li.you', { hasText: reply }).waitFor({ timeout: 20000 });
    await page.locator('#phone li', { hasText: /urgent/i }).waitFor({ timeout: 20000 });
    const box = await page.locator('#phone').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 360 && box.y + box.height <= 640, JSON.stringify(box));
    await page.locator('#phone').waitFor({ state: 'hidden', timeout: 20000 });
    assert.deepEqual(errors, []);
    await context.close();
  }
});
