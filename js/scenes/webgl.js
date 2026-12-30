import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();

function loadSRGBTexture(url, repeatX = 1, repeatY = 1) {
  const texture = textureLoader.load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  }
  return texture;
}

function createManagedWebGLScene(containerId, setup) {
  let renderer = null;
  let scene = null;
  let camera = null;
  let update = null;
  let rafId = null;
  let running = false;

  function ensureInit() {
    if (renderer) return;
    const container = document.getElementById(containerId);
    if (!container) return;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const built = setup(renderer);
    scene = built.scene;
    camera = built.camera;
    update = built.update;

    container.appendChild(renderer.domElement);
  }

  function loop() {
    if (!running) return;
    update();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      ensureInit();
      if (!renderer || running) return;
      running = true;
      this.resize();
      loop();
    },
    stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    resize() {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (!running) {
        renderer.render(scene, camera);
      }
    },
  };
}

export function createMachinesScene() {
  return createManagedWebGLScene('machines', (renderer) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
    renderer.setClearColor(0x222222, 1.0);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(2, 32, 32),
      new THREE.MeshBasicMaterial({ map: loadSRGBTexture('img/wave2.jpg') })
    );
    scene.add(sphere);

    const torus1 = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.5, 36, 50),
      new THREE.MeshBasicMaterial({ map: loadSRGBTexture('img/wave4c.jpg', 5, 1) })
    );
    torus1.rotation.y = Math.PI / 2;
    scene.add(torus1);

    const torus2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, 0.5, 36, 50),
      new THREE.MeshBasicMaterial({ map: loadSRGBTexture('img/wave2b.jpg') })
    );
    torus2.rotation.y = Math.PI / 2;
    scene.add(torus2);

    camera.position.set(20, 0, 0);
    camera.lookAt(scene.position);

    return {
      scene,
      camera,
      update() {
        sphere.rotation.y += 0.015;
        torus1.rotation.y += 0.01;
        torus1.rotation.x += 0.01;
        torus2.rotation.z += 0.005;
      },
    };
  });
}

export function createLuminousScene() {
  return createManagedWebGLScene('luminous', (renderer) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.z = 100;
    renderer.setClearColor(0x000000, 1.0);

    const square = new THREE.PlaneGeometry(40, 40);
    const tall = new THREE.PlaneGeometry(20, 40);
    const vTall = new THREE.PlaneGeometry(10, 40);

    const f2 = loadSRGBTexture('img/flags/flag2.jpg');
    const f3 = loadSRGBTexture('img/flags/flag3.jpg');
    const f9 = loadSRGBTexture('img/flags/flag9.jpg');
    const f11 = loadSRGBTexture('img/flags/flag11.jpg');

    const planes = [
      { geo: tall, tex: f2, pos: [-25, -25, -20] },
      { geo: tall, tex: f3, pos: [-10, 30, -5] },
      { geo: square, tex: f9, pos: [0, 0, -25] },
      { geo: vTall, tex: f11, pos: [20, 20, -15] },
      { geo: tall, tex: f11, pos: [40, -30, -50] },
    ];

    for (const { geo, tex, pos } of planes) {
      const mat = new THREE.MeshPhongMaterial({
        map: tex,
        transparent: true,
        alphaMap: tex,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      scene.add(mesh);
    }

    // Match Three.js r70 PointLight falloff (r70 had no 1/d division, only a distance cutoff)
    const intensity = 2.5 * Math.PI;
    const distance = 24;
    const decay = 0;
    const colors = [0xff0040, 0x0040ff, 0x80ff80, 0xffaa00];
    const lightGroups = colors.map((color) =>
      Array.from({ length: 4 }, () => {
        const light = new THREE.PointLight(color, intensity, distance, decay);
        scene.add(light);
        return light;
      })
    );

    const [l1, l2, l3, l4] = lightGroups;

    return {
      scene,
      camera,
      update() {
        const t = Date.now() * 0.0005;

        l1[0].position.set(Math.sin(t * 0.7) * 30, Math.cos(t * 0.5) * 40, Math.cos(t * 0.3) * 30);
        l1[1].position.set(Math.sin(-t * 0.7) * 60, Math.cos(-t * 0.5) * 80, Math.cos(-t * 0.3) * 60);
        l1[2].position.set(Math.sin(-t * 0.7) * 30, Math.sin(t * 0.3) * 40, Math.cos(-t * 0.3) * 30);
        l1[3].position.set(Math.sin(t * 0.7) * 30, Math.cos(t * 1.3) * 40, Math.cos(-t * 0.3) * 30);

        l2[0].position.set(Math.cos(t * 0.3) * 30, Math.sin(t * 0.5) * 40, Math.sin(t * 0.7) * 30);
        l2[1].position.set(Math.cos(-t * 0.3) * 60, Math.sin(-t * 0.5) * 80, Math.sin(-t * 0.7) * 60);
        l2[2].position.set(Math.sin(t * 0.5) * 30, Math.sin(-t * 0.5) * 40, Math.sin(-t * 0.7) * 30);
        l2[3].position.set(Math.cos(t * 0.9) * 30, Math.cos(t * 1.5) * 40, Math.sin(-t * 0.7) * 30);

        l3[0].position.set(Math.sin(t * 0.7) * 30, Math.cos(t * 0.3) * 40, Math.sin(t * 0.5) * 30);
        l3[1].position.set(Math.sin(t * 0.7) * 60, Math.cos(t * 0.3) * 80, Math.sin(t * 0.5) * 60);
        l3[2].position.set(Math.sin(t * 1.5) * 30, Math.cos(t * 1.3) * 40, Math.sin(t * 0.5) * 30);
        l3[3].position.set(Math.cos(t * 1.5) * 30, Math.cos(t * -1.3) * 40, Math.cos(-t * 0.5) * 30);

        l4[0].position.set(Math.sin(t * 0.3) * 30, Math.cos(t * 0.7) * 40, Math.sin(t * 0.5) * 30);
        l4[1].position.set(Math.sin(t * 0.7) * 60, Math.cos(t * 0.3) * 80, Math.sin(t * 0.5) * 60);
        l4[2].position.set(Math.cos(-t * 1.3) * 30, Math.cos(t * 0.7) * 40, Math.sin(t * 0.3) * 30);
        l4[3].position.set(Math.sin(-t * 1.3) * 30, Math.cos(t * 1.7) * 40, Math.cos(t * 0.5) * 30);
      },
    };
  });
}

export function createThirdScene() {
  return createManagedWebGLScene('third', (renderer) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
    renderer.setClearColor(0x000000, 1.0);
    renderer.shadowMap.enabled = true;

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshLambertMaterial({ color: 0xcccccc })
    );
    plane.rotation.x = -0.5 * Math.PI;
    plane.castShadow = true;
    plane.receiveShadow = true;
    scene.add(plane);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 30, 30),
      new THREE.MeshLambertMaterial({ map: loadSRGBTexture('img/texture3.gif', 30, 13) })
    );
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    sphere.position.set(0, -3.5, 0);
    scene.add(sphere);

    const targetBottom = new THREE.Object3D();
    targetBottom.position.set(0, -5, 0);
    scene.add(targetBottom);

    const targetTop = new THREE.Object3D();
    targetTop.position.set(0, 5, 0);
    scene.add(targetTop);

    // Match r70 SpotLight's soft cone falloff (r70 used exponent=10 and unscaled intensity=1.0)
    const spotBottom = new THREE.SpotLight(0x124dba, 1.35, 0, Math.PI / 4, 1, 0);
    spotBottom.position.set(10, -3.5, 0);
    spotBottom.target = targetBottom;
    spotBottom.shadow.camera.near = 1;
    spotBottom.shadow.camera.far = 8;
    scene.add(spotBottom);

    const spotTop = new THREE.SpotLight(0xff006c, 1.35, 0, Math.PI / 4, 1, 0);
    spotTop.position.set(10, 3.5, 0);
    spotTop.target = targetTop;
    spotTop.shadow.camera.near = 1;
    spotTop.shadow.camera.far = 8;
    scene.add(spotTop);

    camera.position.set(20, 0.5, 0);
    camera.lookAt(scene.position);

    let speed = 0.05;

    return {
      scene,
      camera,
      update() {
        sphere.position.y += speed;
        if (sphere.position.y > 4) {
          speed = -0.05;
        } else if (sphere.position.y < -4) {
          speed = 0.05;
        }
      },
    };
  });
}

export function createWhenScene() {
  return createManagedWebGLScene('when', (renderer) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
    renderer.setClearColor(0x000000, 1.0);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(5, 1, 36, 50),
      new THREE.MeshBasicMaterial({ map: loadSRGBTexture('img/stripe2.gif', 21, 1) })
    );
    torus.rotation.x = Math.PI / 2;
    scene.add(torus);

    camera.position.set(20, -3, 0);
    camera.lookAt(scene.position);

    return {
      scene,
      camera,
      update() {
        torus.rotation.z += 0.01;
      },
    };
  });
}
