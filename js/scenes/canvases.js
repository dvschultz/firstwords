const imageCache = new Map();

function loadImage(src) {
  if (!imageCache.has(src)) {
    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        imageCache.delete(src);
        reject(err);
      };
      img.src = src;
    });
    imageCache.set(src, promise);
  }
  return imageCache.get(src);
}

function sizeCanvasToViewport(canvas) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  return canvas.height / canvas.width >= 1 ? 'portrait' : 'landscape';
}

function settledValues(results) {
  return results.map((r) => (r.status === 'fulfilled' ? r.value : null));
}

function createStaticCanvasScene(canvasId, draw) {
  let renderGen = 0;
  let dirty = true;

  async function render() {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const gen = ++renderGen;
    dirty = false;
    await draw(canvas, () => gen !== renderGen);
  }

  return {
    start() {
      if (dirty) {
        render();
      }
    },
    stop() {},
    invalidate(isActive) {
      dirty = true;
      if (isActive) {
        render();
      }
    },
  };
}

export function createDeathScene() {
  return createStaticCanvasScene('deathCanvas', async (canvas, isStale) => {
    const results = await Promise.allSettled([
      loadImage('img/death/skull2.jpg'),
      loadImage('img/death/ceiling2.jpg'),
      loadImage('img/death/witches.jpg'),
      loadImage('img/death/snake2.jpg'),
    ]);
    if (isStale()) return;

    const [skull, ceiling, witches, snake] = settledValues(results);
    const ctx = canvas.getContext('2d');
    const orientation = sizeCanvasToViewport(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'screen';

    if (skull) {
      const prop = skull.naturalHeight / skull.naturalWidth;
      let x, y, w, h;
      if (orientation === 'portrait') {
        x = 10;
        w = canvas.width - 20;
        h = w * prop;
        y = (canvas.height - h) / 2;
      } else {
        y = canvas.height / 6;
        h = canvas.height * 0.66;
        w = h / prop;
        x = (canvas.width - w) / 2;
      }
      ctx.drawImage(skull, x, y, w, h);
    }

    if (ceiling) {
      const prop = ceiling.naturalHeight / ceiling.naturalWidth;
      const y = 10;
      const h = canvas.height * 0.25;
      const w = h / prop;
      const x = (canvas.width - w) / 2;
      ctx.drawImage(ceiling, x, y, w, h);
    }

    if (witches) {
      const prop = witches.naturalHeight / witches.naturalWidth;
      const h = canvas.height * 0.3;
      const y = canvas.height - h / 0.75;
      const w = h / prop;
      const x = canvas.width / 2 - w;
      ctx.drawImage(witches, x, y, w, h);
    }

    if (snake) {
      const prop = snake.naturalHeight / snake.naturalWidth;
      const h = canvas.height * 0.2;
      const y = canvas.height / 2 - h / 2;
      const w = h / prop;
      const x = canvas.width / 2 + h * 0.8;
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(snake, x, y, w, h);
      ctx.globalCompositeOperation = 'screen';
    }
  });
}

export function createOldScene() {
  return createStaticCanvasScene('oldCanvas', async (canvas, isStale) => {
    const orientation = window.innerHeight / window.innerWidth >= 1 ? 'portrait' : 'landscape';
    const axSrc = orientation === 'portrait' ? 'img/old/ax.jpg' : 'img/old/ax-h.jpg';

    const results = await Promise.allSettled([
      loadImage('img/old/bg.jpg'),
      loadImage('img/old/shell.jpg'),
      loadImage(axSrc),
      loadImage('img/old/thing.jpg'),
      loadImage('img/old/stripe.jpg'),
    ]);
    if (isStale()) return;

    const [bg, shell, ax, thing, stripe] = settledValues(results);
    const ctx = canvas.getContext('2d');
    const actualOrientation = sizeCanvasToViewport(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';

    let bgW = 0;
    if (bg) {
      const bgProp = bg.naturalHeight / bg.naturalWidth;
      const bgH = canvas.height;
      bgW = bgH / bgProp;
      for (let xw = 0; xw < canvas.width; xw += bgW + 2) {
        ctx.drawImage(bg, xw, 0, bgW, bgH);
      }
    }

    ctx.globalCompositeOperation = 'multiply';

    if (shell) {
      const prop = shell.naturalHeight / shell.naturalWidth;
      const y = 15;
      const h = canvas.height / 3;
      const w = h / prop;
      const x = actualOrientation === 'portrait' ? canvas.width / 2 : canvas.width / 2 + w * 0.75;
      ctx.drawImage(shell, x, y, w, h);
    }

    if (ax) {
      const prop = ax.naturalHeight / ax.naturalWidth;
      let x, y, w, h;
      if (actualOrientation === 'portrait') {
        y = canvas.height / 6;
        h = canvas.height / 2;
        w = h / prop;
        x = canvas.width / 2 - (w + 20);
      } else {
        w = canvas.width * 0.4;
        h = w * prop;
        y = canvas.height / 3 - h / 2;
        x = canvas.width / 10;
      }
      ctx.drawImage(ax, x, y, w, h);
    }

    if (thing) {
      const prop = thing.naturalHeight / thing.naturalWidth;
      const h = (canvas.height / 5) * 3;
      const y = canvas.height - (h + 25);
      const w = h / prop;
      const x = canvas.width / 2 + 30;
      ctx.drawImage(thing, x, y, w, h);
    }

    if (stripe) {
      const prop = stripe.naturalHeight / stripe.naturalWidth;
      const y = canvas.height / 5;
      const h = canvas.height - y;
      const w = h / prop;
      const x = (canvas.width - w) / 2;
      ctx.drawImage(stripe, x, y, w, h);
    }

    if (bgW > 0) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'black';
      for (let xw = 0; xw < canvas.width; xw += bgW + 2) {
        ctx.fillRect(xw - 2, 0, 2, canvas.height);
      }
    }
  });
}

export function createWeScene() {
  return createStaticCanvasScene('weCanvas', async (canvas, isStale) => {
    const ctx = canvas.getContext('2d');
    const orientation = sizeCanvasToViewport(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#627883');
    gradient.addColorStop(1, '#855964');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let img;
    try {
      img = await loadImage('img/we.jpg');
    } catch {
      return;
    }
    if (isStale()) return;

    ctx.globalCompositeOperation = 'multiply';
    const prop = img.naturalHeight / img.naturalWidth;
    let x, y, w, h;
    if (orientation === 'portrait') {
      x = 10;
      w = canvas.width - 20;
      h = w * prop;
      y = (canvas.height - h) / 2;
    } else {
      y = canvas.height / 4;
      h = canvas.height / 2;
      w = h / prop;
      x = (canvas.width - w) / 2;
    }
    ctx.drawImage(img, x, y, w, h);
  });
}

export function initLate() {
  const container = document.getElementById('late');
  if (!container || container.childElementCount > 0) return;

  const group = document.createElement('div');
  group.id = 'late-group';

  const fragment = document.createDocumentFragment();
  for (let i = 1; i <= 60; i++) {
    const el = document.createElement('div');
    el.id = `late${i}`;
    el.style.transform = `rotateX(${(i - 1) * 6}deg)`;
    el.style.backgroundImage = `url(img/late/late${i}.png)`;
    fragment.appendChild(el);
  }

  group.appendChild(fragment);
  container.appendChild(group);
}

async function ensureImgLoaded(img) {
  if (img.complete) {
    if (img.naturalWidth > 0) return img;
    throw new Error(`Failed to load ${img.src}`);
  }
  if (typeof img.decode === 'function') {
    await img.decode();
    return img;
  }
  return new Promise((resolve, reject) => {
    img.addEventListener('load', () => resolve(img), { once: true });
    img.addEventListener('error', reject, { once: true });
  });
}

export function createWednesdayScene() {
  const source = document.getElementById('source');
  const map = document.getElementById('map');
  const target = document.getElementById('canvas');
  const imageSource = document.getElementById('img-source');
  const imageMap = document.getElementById('img-map');

  const sourceCtx = source.getContext('2d', { willReadFrequently: true });
  const mapCtx = map.getContext('2d', { willReadFrequently: true });
  const targetCtx = target.getContext('2d');

  // Original chained setTimeout(1000/60) -> rAF (~30 steps/s, ~0.83s total)
  const STEP_INTERVAL_MS = 1000 / 30;

  let rafId = null;
  let runToken = 0;
  let prepPromise = null;
  let sourceData = null;
  let mapData = null;
  let scratchX = null;
  let scratchY = null;

  let scaleX = 0;
  let scaleY = 0;
  let pointX = 0;
  let pointY = 0;
  let lastStepTime = 0;

  function prepareBuffers() {
    if (sourceData && mapData) return Promise.resolve();
    if (!prepPromise) {
      prepPromise = Promise.all([ensureImgLoaded(imageSource), ensureImgLoaded(imageMap)])
        .then(() => {
          sourceCtx.clearRect(0, 0, source.width, source.height);
          mapCtx.clearRect(0, 0, map.width, map.height);
          sourceCtx.drawImage(imageSource, 0, 0, imageSource.naturalWidth, imageSource.naturalHeight);
          mapCtx.drawImage(imageMap, 0, 0, imageMap.naturalWidth, imageMap.naturalHeight);
          sourceData = sourceCtx.getImageData(0, 0, source.width, source.height);
          mapData = mapCtx.getImageData(0, 0, map.width, map.height);
          scratchX = new ImageData(source.width, source.height);
          scratchY = new ImageData(source.width, source.height);
        })
        .catch((err) => {
          prepPromise = null;
          throw err;
        });
    }
    return prepPromise;
  }

  function drawFrame() {
    if (scaleX < 40) scaleX += 2;
    if (scaleY < 40) scaleY += 2;
    if (pointX < 100) pointX += 4;
    if (pointY < 40) pointY += 2;

    const src = sourceData.data;
    const mp = mapData.data;
    const outX = scratchX.data;
    const outY = scratchY.data;

    outX.set(src);
    outY.set(src);

    const mapW = map.width;
    const srcW = source.width;
    const tgtW = target.width;
    const pixelsLength = mp.length / 4;

    for (let i = 0; i < pixelsLength; i++) {
      const idx4 = i * 4;
      const x = ((i % mapW) + pointX) | 0;
      const y = (((i / mapW) | 0) + pointY) | 0;
      const ratio = (mp[idx4] / 255) * 2 - 1;
      const ratioWithAlpha = ratio * (mp[idx4 + 3] / 255);
      const shift = (ratioWithAlpha * scaleX) | 0;
      const srcPos = (srcW * y + x) * 4;
      const tgtPos = (tgtW * y + x + shift) * 4;
      outX[srcPos] = src[tgtPos];
      outX[srcPos + 1] = src[tgtPos + 1];
      outX[srcPos + 2] = src[tgtPos + 2];
      outX[srcPos + 3] = src[tgtPos + 3];
    }

    for (let i = 0; i < pixelsLength; i++) {
      const idx4 = i * 4;
      const x = ((i % mapW) + pointX) | 0;
      const y = (((i / mapW) | 0) + pointY) | 0;
      const ratio = (mp[idx4] / 255) * 2 - 1;
      const ratioWithAlpha = ratio * (mp[idx4 + 3] / 255);
      const shift = (ratioWithAlpha * scaleY) | 0;
      const srcPos = (srcW * y + x) * 4;
      const tgtPos = (tgtW * (y + shift) + x) * 4;
      outY[srcPos] = outX[tgtPos];
      outY[srcPos + 1] = outX[tgtPos + 1];
      outY[srcPos + 2] = outX[tgtPos + 2];
      outY[srcPos + 3] = outX[tgtPos + 3];
    }

    targetCtx.putImageData(scratchY, 0, 0);
  }

  function tick(token, now) {
    if (token !== runToken) return;

    if (lastStepTime === 0 || now - lastStepTime >= STEP_INTERVAL_MS) {
      lastStepTime = now;
      drawFrame();
    }

    if (scaleX < 40 || scaleY < 40 || pointX < 100 || pointY < 40) {
      rafId = requestAnimationFrame((ts) => tick(token, ts));
    } else {
      rafId = null;
    }
  }

  return {
    async start() {
      this.stop();
      const token = ++runToken;
      scaleX = 0;
      scaleY = 0;
      pointX = 0;
      pointY = 0;
      lastStepTime = 0;

      try {
        await prepareBuffers();
      } catch {
        return;
      }
      if (token !== runToken) return;
      tick(token, performance.now());
    },
    stop() {
      runToken++;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      targetCtx.clearRect(0, 0, target.width, target.height);
    },
  };
}
