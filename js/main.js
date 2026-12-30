import {
  renderDeathCanvas,
  renderOldCanvas,
  renderWeCanvas,
  initLate,
  createWednesdayScene,
} from './scenes/canvases.js';
import {
  createMachinesScene,
  createLuminousScene,
  createThirdScene,
  createWhenScene,
} from './scenes/webgl.js';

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

function init() {
  const textNav = document.getElementById('text');
  const videos = Array.from(document.querySelectorAll('.artboard video'));

  const webglScenes = {
    '#machines': createMachinesScene(),
    '#luminous': createLuminousScene(),
    '#third': createThirdScene(),
    '#when': createWhenScene(),
  };

  const activeScenes = {
    ...webglScenes,
    '#wednesday': createWednesdayScene(),
    '#incantations': createSlideshow('incantations', 'incant', 2000),
    '#standing': createSlideshow('standing', 'stand', 150),
  };

  let activeHref = null;

  function pauseAllVideos() {
    for (const video of videos) {
      video.pause();
    }
  }

  function deactivateCurrent() {
    if (!activeHref) return;
    activeScenes[activeHref]?.stop();
    document.querySelector(activeHref)?.classList.remove('selected');
    textNav.querySelector('.selected-link')?.classList.remove('selected-link');
    textNav.classList.remove('selected-text');
    pauseAllVideos();
    activeHref = null;
  }

  function activate(link) {
    const href = link.getAttribute('href');
    if (!href) return;

    if (activeHref === href) {
      deactivateCurrent();
      return;
    }

    if (activeHref) {
      activeScenes[activeHref]?.stop();
      document.querySelector(activeHref)?.classList.remove('selected');
      textNav.querySelector('.selected-link')?.classList.remove('selected-link');
    }

    pauseAllVideos();

    const artboard = document.querySelector(href);
    if (!artboard) return;

    textNav.classList.add('selected-text');
    artboard.classList.add('selected');
    link.classList.add('selected-link');
    activeHref = href;

    const video = artboard.querySelector('video');
    if (video) {
      video.muted = true;
      video.currentTime = 0;
      video.play()?.catch(() => {});
    }

    activeScenes[href]?.start();
  }

  textNav.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    activate(link);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeHref) {
      deactivateCurrent();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    for (const scene of Object.values(webglScenes)) {
      scene.resize();
    }
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      renderDeathCanvas();
      renderOldCanvas();
      renderWeCanvas();
    }, 100);
  });

  initLate();
  renderDeathCanvas();
  renderOldCanvas();
  renderWeCanvas();
}

init();
