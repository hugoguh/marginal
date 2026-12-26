/* The saved copy, in a real browser. "localhost", because the game does not save itself on 127.0.0.1. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
let browser;
before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
});
after(async () => browser?.close());

/* a server of the game in a folder, which can change files and go away */
async function serve() {
  const changed = {};
  const server = createServer(async (req, res) => {
    if (changed.silentPage && req.url === '/game/') return;
    if (changed.silent) return; /* never answers */
    const path = new URL(req.url, 'http://x').pathname.replace(/^\/game\//, '') || 'index.html';
    try {
      const body = changed[path] ?? (await readFile(new URL(path, new URL('../../', import.meta.url))));
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, done));
  const stop = () => {
    server.closeAllConnections();
    return new Promise((done) => server.close(done));
  };
  return { changed, stop, home: `http://localhost:${server.address().port}/game/` };
}
const showing = (page, name) => page.locator(`body[data-screen="${name}"]`).waitFor({ state: 'attached', timeout: 60000 });
/* asks again until the page says yes; waitForFunction would take a pending promise for one */
async function until(page, question) {
  for (const end = Date.now() + 60000; !(await page.evaluate(question)); await new Promise((done) => setTimeout(done, 200)))
    assert.ok(Date.now() < end, `never true: ${question}`);
}
const saved = (page) =>
  until(page, async () => (await navigator.serviceWorker.ready).active.state === 'activated' && !!navigator.serviceWorker.controller);

test('after one visit the game opens and plays with nobody answering, and a new release still arrives', async () => {
  const server = await serve(),
    context = await browser.newContext(),
    page = await context.newPage(),
    errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.goto(server.home);
    await showing(page, 'title');
    await saved(page);

    server.changed['src/content/release.js'] =
      `${await readFile(new URL('../../src/content/release.js', import.meta.url))}\nwindow.newRelease = true;`;
    await page.reload();
    await showing(page, 'title');
    assert.equal(await page.evaluate(() => window.newRelease), true, 'online, the network comes first');

    await server.stop();
    await page.goto(`${server.home}?from=a-shared-link`);
    await showing(page, 'title');
    assert.equal(await page.evaluate(() => window.newRelease), true, 'the newest copy is the one kept');
    await page.locator('#bPlay').click();
    await page.locator('#cards button').first().click();
    await showing(page, 'play');
    assert.deepEqual(await page.evaluate(() => document.fonts.load('20px Archivo').then((f) => f.length)), 1);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
    await server.stop();
  }
});

test('a network that does not answer gives way to the saved copy', async () => {
  const server = await serve(),
    context = await browser.newContext(),
    page = await context.newPage();
  try {
    await page.goto(server.home);
    await showing(page, 'title');
    await saved(page);
    server.changed.silent = true;
    await page.reload({ timeout: 60000 });
    await showing(page, 'title');

    /* only the page is slow: what it asks for must still match it */
    server.changed.silent = false;
    server.changed.silentPage = true;
    server.changed['src/content/release.js'] =
      `${await readFile(new URL('../../src/content/release.js', import.meta.url))}\nwindow.newRelease = true;`;
    await page.reload({ timeout: 60000 });
    await showing(page, 'title');
    assert.equal(await page.evaluate(() => window.newRelease), undefined, 'a page from the copy takes its files from it too');
  } finally {
    await context.close();
    await server.stop();
  }
});

test("switched off, it removes its own copies and nobody else's", async () => {
  const server = await serve(),
    context = await browser.newContext(),
    page = await context.newPage();
  try {
    await page.goto(server.home);
    await showing(page, 'title');
    await saved(page);
    await page.evaluate(() => caches.open('somebody-else'));
    const off = String(await readFile(new URL('../../sw.js', import.meta.url))).replace('const ON = true;', 'const ON = false;');
    server.changed['sw.js'] = off;
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await until(page, async () => !(await caches.keys()).includes('marginal-1') && !(await navigator.serviceWorker.getRegistration()));
    assert.deepEqual(await page.evaluate(() => caches.keys()), ['somebody-else']);
    await page.reload();
    await showing(page, 'title');
  } finally {
    await context.close();
    await server.stop();
  }
});

test('when nothing can be saved, the game still loads, and loads the newest', async () => {
  const server = await serve(),
    context = await browser.newContext(),
    page = await context.newPage();
  try {
    const worker = String(await readFile(new URL('../../sw.js', import.meta.url)));
    assert.ok(worker.includes('cache.put(key, fresh)'));
    server.changed['sw.js'] = worker.replace('cache.put(key, fresh)', "Promise.reject(new Error('storage is full'))");
    await page.goto(server.home);
    await showing(page, 'title');
    await saved(page);
    server.changed['src/content/release.js'] =
      `${await readFile(new URL('../../src/content/release.js', import.meta.url))}\nwindow.newRelease = true;`;
    await page.reload();
    await showing(page, 'title');
    assert.equal(await page.evaluate(() => window.newRelease), true);
  } finally {
    await context.close();
    await server.stop();
  }
});
