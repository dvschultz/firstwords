import {
  createDeathScene,
  createOldScene,
  createWeScene,
  initLate,
  createWednesdayScene,
} from './scenes/canvases.js';
import { prefetchArtboard, startIdlePrefetch } from './preload.js';

function createSlideshow(containerId, activeClass, intervalMs) {
  let timerId = null;

  return {
    start() {
      this.stop();
      const container = document.getElementById(containerId);
      if (!container) return;

      timerId = window.setInterval(() => {
        const current = container.querySelector(`.${activeClass}`);
        const next = current?.nextElementSibling || container.firstElementChild;
        current?.classList.remove(activeClass);
        next?.classList.add(activeClass);
      }, intervalMs);
    },
    stop() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    },
  };
}

function createWebGLLoader() {
  let modulePromise = null;
  let scenes = null;

  return {
    async getScene(href) {
      if (!scenes) {
        if (!modulePromise) {
          modulePromise = import('./scenes/webgl.js')
            .then((mod) => {
              scenes = {
                '#machines': mod.createMachinesScene(),
                '#luminous': mod.createLuminousScene(),
                '#third': mod.createThirdScene(),
                '#when': mod.createWhenScene(),
              };
              return scenes;
            })
            .catch(() => {
              modulePromise = null;
              return null;
            });
        }
        await modulePromise;
      }
      return scenes?.[href] ?? null;
    },
    getLoadedScene(href) {
      return scenes?.[href] ?? null;
    },
    preload() {
      this.getScene('#machines');
    },
  };
}

const WEBGL_HREFS = new Set(['#machines', '#luminous', '#third', '#when']);

function init() {
  const textNav = document.getElementById('text');
  const videos = Array.from(document.querySelectorAll('.artboard video'));
  const webgl = createWebGLLoader();

  const staticCanvasScenes = {
    '#death': createDeathScene(),
    '#old': createOldScene(),
    '#we': createWeScene(),
  };

  const localScenes = {
    ...staticCanvasScenes,
    '#wednesday': createWednesdayScene(),
    '#incantations': createSlideshow('incantations', 'incant', 2000),
    '#standing': createSlideshow('standing', 'stand', 150),
  };

  let activeHref = null;
  let activeLink = null;
  let switchToken = 0;

  function pauseAllVideos() {
    for (const video of videos) {
      video.pause();
    }
  }

  function deactivateCurrent() {
    switchToken++;
    if (!activeHref) return;

    localScenes[activeHref]?.stop();
    webgl.getLoadedScene(activeHref)?.stop();
    document.querySelector(activeHref)?.classList.remove('selected');
    if (activeLink) {
      activeLink.classList.remove('selected-link');
      activeLink.removeAttribute('aria-current');
      activeLink = null;
    }
    textNav.classList.remove('selected-text');
    pauseAllVideos();
    activeHref = null;
  }

  async function activate(link) {
    const href = link.getAttribute('href');
    if (!href) return;

    if (activeHref === href) {
      deactivateCurrent();
      return;
    }

    const artboard = document.querySelector(href);
    if (!artboard) return;

    deactivateCurrent();

    const token = switchToken;
    textNav.classList.add('selected-text');
    artboard.classList.add('selected');
    link.classList.add('selected-link');
    link.setAttribute('aria-current', 'true');
    activeHref = href;
    activeLink = link;

    const video = artboard.querySelector('video');
    if (video) {
      video.muted = true;
      video.currentTime = 0;
      video.play()?.catch(() => {});
    }

    if (WEBGL_HREFS.has(href)) {
      const scene = await webgl.getScene(href);
      if (token === switchToken) {
        scene?.start();
      }
    } else {
      localScenes[href]?.start();
    }
  }

  textNav.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    activate(link);
  });

  function handlePrefetchIntent(event) {
    const link = event.target.closest('a');
    if (!link) return;
    prefetchArtboard(link.getAttribute('href'), webgl);
  }

  textNav.addEventListener('pointerover', handlePrefetchIntent);
  textNav.addEventListener('focusin', handlePrefetchIntent);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeHref) {
      deactivateCurrent();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (activeHref && WEBGL_HREFS.has(activeHref)) {
      webgl.getLoadedScene(activeHref)?.resize();
    }
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      for (const [href, scene] of Object.entries(staticCanvasScenes)) {
        scene.invalidate(href === activeHref);
      }
    }, 100);
  });

  initLate();
  startIdlePrefetch(webgl);
}

init();
