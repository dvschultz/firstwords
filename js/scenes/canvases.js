const imageCache = new Map();

function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      })
    );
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

export async function renderDeathCanvas() {
  const canvas = document.getElementById('deathCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const orientation = sizeCanvasToViewport(canvas);

  const [skull, ceiling, witches, snake] = await Promise.all([
    loadImage('img/death/skull2.jpg'),
    loadImage('img/death/ceiling2.jpg'),
    loadImage('img/death/witches.jpg'),
    loadImage('img/death/snake2.jpg'),
  ]);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'screen';

  {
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

  {
    const prop = ceiling.naturalHeight / ceiling.naturalWidth;
    const y = 10;
    const h = canvas.height * 0.25;
    const w = h / prop;
    const x = (canvas.width - w) / 2;
    ctx.drawImage(ceiling, x, y, w, h);
  }

  {
    const prop = witches.naturalHeight / witches.naturalWidth;
    const h = canvas.height * 0.3;
    const y = canvas.height - h / 0.75;
    const w = h / prop;
    const x = canvas.width / 2 - w;
    ctx.drawImage(witches, x, y, w, h);
  }

  {
    const prop = snake.naturalHeight / snake.naturalWidth;
    const h = canvas.height * 0.2;
    const y = canvas.height / 2 - h / 2;
    const w = h / prop;
    const x = canvas.width / 2 + h * 0.8;
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(snake, x, y, w, h);
    ctx.globalCompositeOperation = 'screen';
  }
}

export async function renderOldCanvas() {
  const canvas = document.getElementById('oldCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const orientation = sizeCanvasToViewport(canvas);

  const axSrc = orientation === 'portrait' ? 'img/old/ax.jpg' : 'img/old/ax-h.jpg';
  const [bg, shell, ax, thing, stripe] = await Promise.all([
    loadImage('img/old/bg.jpg'),
    loadImage('img/old/shell.jpg'),
    loadImage(axSrc),
    loadImage('img/old/thing.jpg'),
    loadImage('img/old/stripe.jpg'),
  ]);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';

  const bgProp = bg.naturalHeight / bg.naturalWidth;
  const bgH = canvas.height;
  const bgW = bgH / bgProp;
  for (let xw = 0; xw < canvas.width; xw += bgW + 2) {
    ctx.drawImage(bg, xw, 0, bgW, bgH);
  }

  ctx.globalCompositeOperation = 'multiply';

  {
    const prop = shell.naturalHeight / shell.naturalWidth;
    const y = 15;
    const h = canvas.height / 3;
    const w = h / prop;
    const x = orientation === 'portrait' ? canvas.width / 2 : canvas.width / 2 + w * 0.75;
    ctx.drawImage(shell, x, y, w, h);
  }

  {
    const prop = ax.naturalHeight / ax.naturalWidth;
    let x, y, w, h;
    if (orientation === 'portrait') {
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

  {
    const prop = thing.naturalHeight / thing.naturalWidth;
    const h = (canvas.height / 5) * 3;
    const y = canvas.height - (h + 25);
    const w = h / prop;
    const x = canvas.width / 2 + 30;
    ctx.drawImage(thing, x, y, w, h);
  }

  {
    const prop = stripe.naturalHeight / stripe.naturalWidth;
    const y = canvas.height / 5;
    const h = canvas.height - y;
    const w = h / prop;
    const x = (canvas.width - w) / 2;
    ctx.drawImage(stripe, x, y, w, h);
  }

  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'black';
  for (let xw = 0; xw < canvas.width; xw += bgW + 2) {
    ctx.fillRect(xw - 2, 0, 2, canvas.height);
  }
}

export async function renderWeCanvas() {
  const canvas = document.getElementById('weCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const orientation = sizeCanvasToViewport(canvas);

  const img = await loadImage('img/we.jpg');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, '#627883');
  gradient.addColorStop(1, '#855964');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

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

function waitForImgElement(img) {
  if (img.complete && img.naturalWidth > 0) {
    return Promise.resolve(img);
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

  let rafId = null;
  let running = false;
  let sourceData = null;
  let mapData = null;
  let scratchX = null;
  let scratchY = null;

  let scaleX = 0;
  let scaleY = 0;
  let pointX = 0;
  let pointY = 0;

  async function prepareBuffers() {
    if (sourceData && mapData) return;
    await Promise.all([waitForImgElement(imageSource), waitForImgElement(imageMap)]);
    sourceCtx.clearRect(0, 0, source.width, source.height);
    mapCtx.clearRect(0, 0, map.width, map.height);
    sourceCtx.drawImage(imageSource, 0, 0, imageSource.naturalWidth, imageSource.naturalHeight);
    mapCtx.drawImage(imageMap, 0, 0, imageMap.naturalWidth, imageMap.naturalHeight);
    sourceData = sourceCtx.getImageData(0, 0, source.width, source.height);
    mapData = mapCtx.getImageData(0, 0, map.width, map.height);
    scratchX = new ImageData(source.width, source.height);
    scratchY = new ImageData(source.width, source.height);
  }

  function step() {
    if (!running) return;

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

    if (scaleX < 40 || scaleY < 40 || pointX < 100 || pointY < 40) {
      rafId = requestAnimationFrame(step);
    } else {
      running = false;
      rafId = null;
    }
  }

  return {
    async start() {
      this.stop();
      running = true;
      scaleX = 0;
      scaleY = 0;
      pointX = 0;
      pointY = 0;
      await prepareBuffers();
      if (running) {
        step();
      }
    },
    stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      targetCtx.clearRect(0, 0, target.width, target.height);
    },
  };
}
