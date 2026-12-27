/* Lets the game open without a connection.
   The network comes first, so a new release reaches everybody; the saved copy is for when there is no answer.
   To switch this off for players who already have it: set ON to false and publish. Never just delete this file:
   a missing sw.js leaves the old one, and its copies, on their devices. */
const ON = true;
/* only our own caches are ever removed: an address can be shared with other pages. Change the number to start afresh */
const CACHE = 'marginal-1';
/* how long to wait for the network when there is a saved copy */
const PATIENCE = 4000;
/* everything the game needs; tests/content.test.js keeps the list complete */
const FILES = [
  './',
  'assets/fonts/archivo-black-latin-400-normal.woff2',
  'assets/fonts/barlow-semi-condensed-latin-500-normal.woff2',
  'assets/fonts/barlow-semi-condensed-latin-600-normal.woff2',
  'assets/fonts/barlow-semi-condensed-latin-700-normal.woff2',
  'assets/icon-180.png',
  'assets/icon-192.png',
  'assets/icon-32.png',
  'assets/icon-512.png',
  'assets/title.png',
  'assets/who-bike.png',
  'assets/who-chair.png',
  'assets/who-child.png',
  'assets/who-elder.png',
  'assets/who-family.png',
  'assets/who-judge.png',
  'assets/who-parent.png',
  'assets/who-pilar.png',
  'assets/who-pregnant.png',
  'assets/who-santa.png',
  'assets/who-surfer.png',
  'assets/who-walker.png',
  'css/style.css',
  'manifest.webmanifest',
  'src/content/blocks.js',
  'src/content/cameras.js',
  'src/content/characters/bike.js',
  'src/content/characters/chair.js',
  'src/content/characters/child.js',
  'src/content/characters/elder.js',
  'src/content/characters/family.js',
  'src/content/characters/index.js',
  'src/content/characters/judge.js',
  'src/content/characters/parent.js',
  'src/content/characters/pilar.js',
  'src/content/characters/pregnant.js',
  'src/content/characters/santa.js',
  'src/content/characters/surfer.js',
  'src/content/characters/walker.js',
  'src/content/cities/vila-barbara/index.js',
  'src/content/cities/vila-barbara/words.js',
  'src/content/city.js',
  'src/content/errands.js',
  'src/content/looks.js',
  'src/content/openings.js',
  'src/content/props.js',
  'src/content/release.js',
  'src/content/titles.js',
  'src/content/words/en.js',
  'src/content/words/pt-formal.js',
  'src/content/words/pt.js',
  'src/main.js',
  'src/rules/actions.js',
  'src/rules/calls.js',
  'src/rules/events.js',
  'src/rules/finds.js',
  'src/rules/game.js',
  'src/rules/mood.js',
  'src/rules/space.js',
  'src/rules/street.js',
  'src/rules/traffic.js',
  'src/rules/tune.js',
  'src/rules/walking.js',
  'src/rules/way.js',
  'src/ui/dom.js',
  'src/ui/hud.js',
  'src/ui/i18n.js',
  'src/ui/input.js',
  'src/ui/narrator.js',
  'src/ui/offline.js',
  'src/ui/screens.js',
  'src/ui/share.js',
  'src/ui/sound.js',
  'src/view/follow.js',
  'src/view/billboards.js',
  'src/view/buildings.js',
  'src/view/effects.js',
  'src/view/kit.js',
  'src/view/light.js',
  'src/view/people.js',
  'src/view/post.js',
  'src/view/reactions.js',
  'src/view/scenery.js',
  'src/view/signs.js',
  'src/view/stage.js',
  'src/view/vehicles.js',
  'src/view/visitors.js',
  'vendor/three.min.js',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  if (!ON) return;
  /* past the browser's own cache, or a new release could be saved half old */
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith('marginal-') && (!ON || name !== CACHE)) await caches.delete(name);
      if (ON) await self.clients.claim();
      else await self.registration.unregister();
    })(),
  );
});

/* the page is saved once, whatever follows the address */
const saved = new Set(FILES.map((file) => new URL(file, self.location).href));
function keyFor(request) {
  const url = new URL(request.url);
  url.search = url.hash = '';
  if (url.href.endsWith('/index.html')) url.href = url.href.slice(0, -'index.html'.length);
  return saved.has(url.href) ? url.href : null;
}

/* the pages that were opened from the saved copy. All their files come from it too, so that one load is never half old */
const fromCopy = new Set();

self.addEventListener('fetch', (event) => {
  const key = ON && event.request.method === 'GET' && keyFor(event.request);
  if (!key) return;
  const network = fetch(event.request).then((response) => {
    if (response.ok) {
      /* saving is not part of the answer: a full or refusing storage must not stop the page */
      const fresh = response.clone();
      event.waitUntil(
        caches
          .open(CACHE)
          .then((cache) => cache.put(key, fresh))
          .catch(() => {}),
      );
    }
    return response;
  });
  /* a late answer still refreshes the copy for next time */
  event.waitUntil(network.catch(() => {}));
  const page = event.request.mode === 'navigate';
  event.respondWith(
    (async () => {
      const copy = await caches.match(key, { cacheName: CACHE });
      if (!copy || (!page && fromCopy.has(event.clientId))) return copy || network;
      /* a server error counts as no answer */
      const answer = network.then((response) => (response.ok ? response : copy)).catch(() => copy);
      /* only the page itself gives up on a slow network */
      if (!page) return answer;
      const first = await Promise.race([answer, new Promise((done) => setTimeout(done, PATIENCE, copy))]);
      if (first === copy) fromCopy.add(event.resultingClientId);
      return first;
    })(),
  );
});
