const desktopQuery = window.matchMedia('(min-width: 640px)');
const prefetchedUrls = new Set();
const prefetchedHrefs = new Set();

function isDesktop() {
  return desktopQuery.matches;
}

function getAssetsForHref(href) {
  const desktop = isDesktop();
  const pick = (sm, lg) => [desktop ? lg : sm];

  switch (href) {
    case '#x':
      return pick('img/000-sm.png', 'img/000.jpg');
    case '#we':
      return ['img/we.jpg'];
    case '#went':
      return pick('img/went-sm.jpg', 'img/went.jpg');
    case '#looking':
      return pick('img/looking-sm.png', 'img/looking.jpg');
    case '#after':
      return pick('img/after-sm.png', 'img/after.jpg');
    case '#old': {
      const portrait = window.innerHeight / window.innerWidth >= 1;
      return [
        'img/old/bg.jpg',
        'img/old/shell.jpg',
        portrait ? 'img/old/ax.jpg' : 'img/old/ax-h.jpg',
        'img/old/thing.jpg',
        'img/old/stripe.jpg',
      ];
    }
    case '#lockbox':
      return ['img/lockbox.svg'];
    case '#machines':
      return ['img/wave2.jpg', 'img/wave4c.jpg', 'img/wave2b.jpg'];
    case '#smartest':
      return pick('img/smartest-sm.jpg', 'img/smartest.jpg');
    case '#doctor':
      return pick('img/doctor-sm.jpg', 'img/doctor.jpg');
    case '#struwwelpeter':
      return pick('img/strup-sm.jpg', 'img/strup.jpg');
    case '#late':
      return Array.from({ length: 60 }, (_, i) => `img/late/late${i + 1}.png`);
    case '#collapsed':
      return pick('img/collapsed-sm.jpg', 'img/collapsed.jpg');
    case '#chapel':
      return ['img/chapel.gif'];
    case '#straightened':
      return pick('img/straightened-sm.gif', 'img/straightened.gif');
    case '#early':
      return pick('img/early-sm.jpg', 'img/early.jpg');
    case '#luminous':
      return [
        'img/flags/flag2.jpg',
        'img/flags/flag3.jpg',
        'img/flags/flag9.jpg',
        'img/flags/flag11.jpg',
      ];
    case '#chiba':
      return ['img/chiba.jpg'];
    case '#forest':
      return pick('img/forest-sm.jpg', 'img/forest.jpg');
    case '#incantations':
      return Array.from({ length: 6 }, (_, i) =>
        desktop ? `img/incantations/${i + 1}.jpg` : `img/incantations/${i + 1}-sm.jpg`
      );
    case '#third':
      return ['img/texture3.gif'];
    case '#wish':
      return ['img/wish.gif'];
    case '#death':
      return [
        'img/death/skull2.jpg',
        'img/death/ceiling2.jpg',
        'img/death/witches.jpg',
        'img/death/snake2.jpg',
      ];
    case '#standing':
      return [
        'img/standing/bg.jpg',
        'img/standing/1.jpg',
        'img/standing/2.jpg',
        'img/standing/3.jpg',
        'img/standing/4.jpg',
        'img/standing/5.jpg',
      ];
    case '#when':
      return ['img/stripe2.gif'];
    case '#haptics':
      return ['img/haptics.gif'];
    case '#mapping':
      return ['img/map.jpg'];
    case '#victory':
      return pick('img/victory-sm.png', 'img/victory.png');
    case '#along':
      return pick('img/along-sm.jpg', 'img/along.jpg');
    case '#china':
      return pick('img/china-sm.jpg', 'img/china.jpg');
    default:
      return [];
  }
}

function prefetchImage(url) {
  if (prefetchedUrls.has(url)) return Promise.resolve();
  prefetchedUrls.add(url);

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => {
      prefetchedUrls.delete(url);
      resolve();
    };
    img.src = url;
  });
}

function primeVideo(href) {
  const video = document.querySelector(`${href} video`);
  if (!video || video.preload === 'auto') return;
  video.preload = 'auto';
  if (video.paused && video.readyState < 2) {
    video.load();
  }
}

export function prefetchArtboard(href, webgl) {
  if (!href || prefetchedHrefs.has(href)) return;
  prefetchedHrefs.add(href);

  if (href === '#shell' || href === '#initiation') {
    primeVideo(href);
    return;
  }

  if (href === '#machines' || href === '#luminous' || href === '#third' || href === '#when') {
    webgl?.preload();
  }

  for (const url of getAssetsForHref(href)) {
    prefetchImage(url);
  }
}

export function startIdlePrefetch(webgl) {
  if (navigator.connection?.saveData) return;

  const order = [
    '#x', '#we', '#went', '#looking', '#after', '#old', '#lockbox', '#machines',
    '#smartest', '#doctor', '#struwwelpeter', '#collapsed', '#chapel', '#straightened',
    '#early', '#luminous', '#chiba', '#forest', '#incantations', '#third', '#wish',
    '#death', '#standing', '#when', '#haptics', '#mapping', '#victory', '#along', '#china',
    '#late',
  ];

  const queue = [];
  for (const href of order) {
    for (const url of getAssetsForHref(href)) {
      if (!prefetchedUrls.has(url)) {
        queue.push(url);
      }
    }
  }

  const CONCURRENCY = 4;
  let index = 0;

  function scheduleNext(fn) {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(fn, { timeout: 2000 });
    } else {
      window.setTimeout(fn, 150);
    }
  }

  async function runBatch() {
    if (index >= queue.length) {
      // After images finish warming, prime the smaller initiation video
      primeVideo('#initiation');
      return;
    }

    const batch = queue.slice(index, index + CONCURRENCY);
    index += CONCURRENCY;
    await Promise.all(batch.map(prefetchImage));
    scheduleNext(runBatch);
  }

  scheduleNext(() => {
    webgl?.preload();
    runBatch();
  });
}
