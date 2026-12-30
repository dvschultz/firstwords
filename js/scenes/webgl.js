import * as THREE from 'three';

// Match Three.js r70 color pipeline (raw sRGB textures/lighting, no alphaMap gamma distortion)
// and r70 PointLight/SpotLight attenuation curves.
THREE.ColorManagement.enabled = false;

THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin
  .replace(
    /float getDistanceAttenuation\([^)]*\)\s*\{[\s\S]*?return distanceFalloff;\s*\}/,
    `float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
      return cutoffDistance > 0.0 ? 1.0 - min( lightDistance / cutoffDistance, 1.0 ) : 1.0;
    }`
  )
  .replace(
    /float getSpotAttenuation\([^)]*\)\s*\{[\s\S]*?\}/,
    `float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
      return step( coneCosine, angleCosine ) * pow( max( angleCosine, 0.0 ), 10.0 );
    }`
  );

const textureLoader = new THREE.TextureLoader();

function loadTexture(url, repeatX = 1, repeatY = 1) {
  const texture = textureLoader.load(url);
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
  let failed = false;

  function ensureInit() {
    if (renderer || failed) return;
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      failed = true;
      return;
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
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
      new THREE.MeshBasicMaterial({ map: loadTexture('img/wave2.jpg') })
    );
    scene.add(sphere);

    const torus1 = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.5, 36, 50),
      new THREE.MeshBasicMaterial({ map: loadTexture('img/wave4c.jpg', 5, 1) })
    );
    torus1.rotation.y = Math.PI / 2;
    scene.add(torus1);

    const torus2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, 0.5, 36, 50),
      new THREE.MeshBasicMaterial({ map: loadTexture('img/wave2b.jpg') })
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

    const f2 = loadTexture('img/flags/flag2.jpg');
    const f3 = loadTexture('img/flags/flag3.jpg');
    const f9 = loadTexture('img/flags/flag9.jpg');
    const f11 = loadTexture('img/flags/flag11.jpg');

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

    const intensity = 2 * Math.PI;
    const distance = 20;
    const colors = [0xff0040, 0x0040ff, 0x80ff80, 0xffaa00];
    const [l1, l2, l3, l4] = colors.map((color) =>
      Array.from({ length: 4 }, () => {
        const light = new THREE.PointLight(color, intensity, distance, 0);
        scene.add(light);
        return light;
      })
    );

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

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshLambertMaterial({ color: 0xcccccc })
    );
    plane.rotation.x = -0.5 * Math.PI;
    scene.add(plane);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 30, 30),
      new THREE.MeshLambertMaterial({ map: loadTexture('img/texture3.gif', 30, 13) })
    );
    sphere.position.set(0, -3.5, 0);
    scene.add(sphere);

    const targetBottom = new THREE.Object3D();
    targetBottom.position.set(0, -5, 0);
    scene.add(targetBottom);

    const targetTop = new THREE.Object3D();
    targetTop.position.set(0, 5, 0);
    scene.add(targetTop);

    const spotBottom = new THREE.SpotLight(0x124dba, Math.PI, 0, Math.PI / 3, 0, 0);
    spotBottom.position.set(10, -3.5, 0);
    spotBottom.target = targetBottom;
    scene.add(spotBottom);

    const spotTop = new THREE.SpotLight(0xff006c, Math.PI, 0, Math.PI / 3, 0, 0);
    spotTop.position.set(10, 3.5, 0);
    spotTop.target = targetTop;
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
      new THREE.MeshBasicMaterial({ map: loadTexture('img/stripe2.gif', 21, 1) })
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
