import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadF1Mark } from '../f1-mark.js';
import { buildGarage } from './garage-room.js';

const neutral = '#aeb6c6';
const studioLook = new THREE.Vector3(0, 2.2, 12);
const garageLook = new THREE.Vector3(0, 0.85, 0);
const passage = new THREE.Vector3(0, 2.05, 9.1);
const garageView = new THREE.Vector3(0, 2.05, 7.75);
const ease = (t) => t * t * (3 - 2 * t);
const wallLogoColors = {
  ferrari: 0xffd333,
  mclaren: 0xff8d24,
  mercedes: 0x74eee3,
  'red-bull-racing': 0xff475d,
  'aston-martin': 0x80e1b1,
  audi: 0xff554f,
  alpine: 0x62b6ff,
  cadillac: 0xe4c477,
};

function dispose(object) {
  const resources = new Set();
  object.traverse((node) => {
    if (!node.isMesh) return;
    if (node.isInstancedMesh) node.dispose();
    resources.add(node.geometry);
    for (const material of [node.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
    }
  });
  for (const resource of resources) resource.dispose();
}

export function createStudio(host, marks) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.autoClear = false;
  function updateAccessibilityLabel() {
    const english = document.documentElement.lang === 'en';
    const orbiting = renderer.domElement.tabIndex === 0;
    const label = orbiting
      ? (english ? '3D model. Use the left and right arrow keys to orbit the car.' : 'Model 3D. Gunakan panah kiri dan kanan untuk mengitari mobil.')
      : (english ? 'Three-dimensional Formula 1 studio' : 'Studio Formula 1 tiga dimensi');
    renderer.domElement.setAttribute('aria-label', label);
  }
  updateAccessibilityLabel();
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c10);
  const environment = new THREE.PMREMGenerator(renderer);
  const studioEnvironment = new RoomEnvironment();
  const lighting = environment.fromScene(studioEnvironment, 0.06);
  scene.environment = lighting.texture;
  scene.environmentIntensity = 0.40;
  studioEnvironment.dispose();
  environment.dispose();
  const theme = buildGarage(scene);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 85);
  const look = studioLook.clone();
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.minDistance = 4.1;
  controls.maxDistance = 10.8;
  controls.minPolarAngle = 1.11;
  controls.maxPolarAngle = 1.52;
  controls.rotateSpeed = 0.72;
  const carZoomBounds = new THREE.Box3();
  const wheelRay = new THREE.Raycaster();
  const wheelPosition = new THREE.Vector2();

  const emblemScene = new THREE.Scene();
  const hud = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  hud.position.z = 10;
  const emblemGeometry = new THREE.PlaneGeometry(1, 1);
  const textureLoader = new THREE.TextureLoader();
  const emblems = [];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 1, height = 1;
  let disposed = false, dirty = true, logos = 1, selected = '', hover = '', lensProgress = 0;
  let animation, pending, car;
  let garageVisible = false;

  loadF1Mark(sign => {
    if (disposed) { dispose(sign); return; }
    sign.position.set(0, 5.47, 13.73);
    scene.add(sign);
    dirty = true;
  });

  const logoMaterial = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false });
  const wallLogo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), logoMaterial);
  wallLogo.visible = false;
  scene.add(wallLogo);

  function syncWallLogo() {
    const emblem = emblems.find(mark => mark.id === selected);
    wallLogo.visible = Boolean(emblem) && garageVisible;
    if (!wallLogo.visible) return;
    const ferrari = selected === 'ferrari';
    const w = ferrari ? 1.32 : Math.min(2.78, emblem.ratio * 1.28);
    // Keep the logo in front of the team-specific wall trim.
    wallLogo.position.set(0, ferrari ? 3.98 : 4, ferrari ? -10.8 : -10.55);
    wallLogo.scale.set(w, w / emblem.ratio, 1);
    logoMaterial.map = emblem.material.map;
    logoMaterial.color.set(wallLogoColors[selected]);
    logoMaterial.needsUpdate = true;
  }

  for (const mark of marks) {
    textureLoader.load(mark.element.dataset.texture, (texture) => {
      if (disposed) { texture.dispose(); return; }
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshBasicMaterial({
        map: texture, color: mark.element.dataset.color, transparent: true, toneMapped: false,
        depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(emblemGeometry, material);
      emblemScene.add(mesh);
      emblems.push({ ...mark, mesh, material, ratio: texture.image.width / texture.image.height });
      if (mark.id === selected) syncWallLogo();
      mark.element.dataset.rendered = 'true';
      dirty = true;
    });
  }

  function entrancePosition() {
    return new THREE.Vector3(0, 1.95, width < 680 ? 34.5 : 27.8);
  }

  function draw() {
    if (disposed) return;
    renderer.clear();
    renderer.render(scene, camera);
    if (logos <= 0) return;
    const view = host.getBoundingClientRect();
    for (const { element, mesh, ratio, material, id } of emblems) {
      const box = element.getBoundingClientRect();
      const markWidth = Math.min(box.width, box.height * ratio);
      const lifted = hover === id && !reduceMotion.matches;
      mesh.position.set(
        box.left - view.left + box.width / 2 - width / 2,
        height / 2 - (box.top - view.top + box.height / 2) + (lifted ? 5 : 0),
        0,
      );
      mesh.scale.set(markWidth * (lifted ? 1.08 : 1), markWidth / ratio * (lifted ? 1.08 : 1), 1);
      mesh.rotation.y = lifted ? -0.18 : 0;
      material.opacity = logos;
    }
    renderer.clearDepth();
    renderer.render(emblemScene, hud);
  }

  function lens(progress) {
    lensProgress = progress;
    camera.fov = width < 680
      ? THREE.MathUtils.lerp(60, 54, progress)
      : THREE.MathUtils.lerp(49, 42, progress);
    camera.updateProjectionMatrix();
  }

  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    lens(lensProgress);
    Object.assign(hud, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
    hud.updateProjectionMatrix();
    dirty = true;
  }

  function move(duration, update, finish) {
    controls.enabled = false;
    if (reduceMotion.matches || !duration) {
      animation = undefined;
      update(1);
      finish?.();
      dirty = true;
      return;
    }
    animation = { elapsed: 0, previousFrame: undefined, duration, update, finish };
    dirty = true;
  }

  renderer.setAnimationLoop((now) => {
    if (animation) {
      const current = animation;
      // A stalled frame should slow the move instead of skipping part of the camera path.
      current.elapsed += Math.min(now - (current.previousFrame ?? now), 1000 / 30);
      current.previousFrame = now;
      const t = Math.min(current.elapsed / current.duration, 1);
      current.update(t);
      dirty = true;
      if (t === 1) {
        animation = undefined;
        current.finish?.();
      }
    }
    if (controls.enabled) controls.update();
    if (dirty) {
      dirty = false;
      draw();
    }
  });
  controls.addEventListener('change', () => { dirty = true; });
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  camera.position.copy(entrancePosition());
  camera.lookAt(look);

  function enableOrbit() {
    if (!car) return;
    controls.target.copy(garageLook);
    controls.enabled = true;
    renderer.domElement.tabIndex = 0;
    updateAccessibilityLabel();
    controls.update();
  }
  function keyboard(event) {
    if (!controls.enabled || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const offset = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    offset.theta += event.key === 'ArrowLeft' ? -Math.PI / 18 : Math.PI / 18;
    camera.position.setFromSpherical(offset).add(controls.target);
    controls.update();
  }
  renderer.domElement.addEventListener('keydown', keyboard);

  function keepProfileScroll(event) {
    if (!controls.enabled || !car) return;
    const distance = controls.getDistance();
    const atLimit = event.deltaY > 0 ? distance >= controls.maxDistance - 0.01 : distance <= controls.minDistance + 0.01;
    const rect = renderer.domElement.getBoundingClientRect();
    wheelPosition.set((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height);
    wheelRay.setFromCamera(wheelPosition, camera);
    // Skip OrbitControls' listener without canceling the browser's native scroll.
    if (atLimit || !wheelRay.ray.intersectsBox(carZoomBounds)) event.stopImmediatePropagation();
  }
  renderer.domElement.addEventListener('wheel', keepProfileScroll, { capture: true, passive: true });

  function clearCar() {
    pending?.abort();
    if (car) {
      scene.remove(car);
      dispose(car);
      car = undefined;
    }
    renderer.domElement.removeAttribute('tabindex');
    updateAccessibilityLabel();
    renderer.shadowMap.needsUpdate = true;
  }

  async function loadCar(team, signal) {
    if (!team.modelFile) return false;
    let model;
    try {
      const response = await fetch(team.modelFile, { signal });
      if (!response.ok) throw new Error('Aset mobil tidak bisa dibaca');
      ({ scene: model } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), ''));
      if (disposed || signal.aborted) { dispose(model); return false; }
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const scale = 5.55 / Math.max(size.x, size.z);
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -bounds.min.y * scale + 0.008, -center.z * scale);
      const textures = new Set();
      model.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = child.receiveShadow = true;
        for (const material of [child.material].flat()) {
          for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
        }
      });
      for (const texture of textures) renderer.initTexture(texture);
      scene.add(model);
      car = model;
      carZoomBounds.setFromObject(model);
      return true;
    } catch {
      if (model) dispose(model);
      return false;
    }
  }

  async function prepareGarage(signal) {
    const arrivalView = camera.clone();
    arrivalView.position.copy(garageView);
    arrivalView.lookAt(garageLook);
    await renderer.compileAsync(scene, arrivalView);
    if (disposed || signal.aborted) return;
    const target = new THREE.WebGLRenderTarget(32, 32);
    try {
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, arrivalView);
    } finally {
      renderer.setRenderTarget(null);
      target.dispose();
    }
  }

  return {
    studio({ intro = false, instant = false } = {}) {
      selected = '';
      garageVisible = false;
      syncWallLogo();
      clearCar();
      theme(neutral);
      const finish = entrancePosition();
      if (intro) {
        camera.position.copy(finish).add(new THREE.Vector3(0, 0.16, width < 680 ? 1.8 : 5));
        look.copy(studioLook);
      }
      const from = camera.position.clone(), previousLook = look.clone();
      const opacity = intro ? 0 : logos, previousLens = lensProgress;
      move(instant ? 0 : intro ? 720 : 900, (time) => {
        const t = ease(time);
        if (intro || from.z > 13.8) camera.position.lerpVectors(from, finish, t);
        else if (t < 0.42) camera.position.lerpVectors(from, passage, t / 0.42);
        else camera.position.lerpVectors(passage, finish, (t - 0.42) / 0.58);
        look.lerpVectors(previousLook, studioLook, t);
        camera.lookAt(look);
        logos = THREE.MathUtils.lerp(opacity, 1, t);
        lens(THREE.MathUtils.lerp(previousLens, 0, t));
      });
    },
    garage(team, onArrive, onModel, instant = false) {
      selected = team.id;
      garageVisible = false;
      syncWallLogo();
      clearCar();
      theme(neutral);
      dirty = true;
      controls.enabled = false;
      const request = new AbortController();
      pending = request;
      void loadCar(team, request.signal).then(async ready => {
        if (disposed || request.signal.aborted) return;
        garageVisible = true;
        theme(team.accent, team.id, team.titles);
        syncWallLogo();
        renderer.shadowMap.needsUpdate = true;
        await prepareGarage(request.signal).catch(() => { /* The regular render can still try. */ });
        if (disposed || request.signal.aborted) return;
        const from = camera.position.clone(), oldLook = look.clone();
        const fromLogos = logos, fromLens = lensProgress;
        onModel(ready ? 'ready' : 'unavailable');
        move(instant ? 0 : 1320, (time) => {
          const t = ease(time);
          camera.position.lerpVectors(from, garageView, t);
          look.lerpVectors(oldLook, garageLook, t);
          camera.lookAt(look);
          logos = fromLogos * (1 - ease(Math.min(time * 2.5, 1)));
          lens(THREE.MathUtils.lerp(fromLens, 1, t));
        }, () => { enableOrbit(); onArrive(); });
      });
    },
    hover(id) { hover = id; dirty = true; },
    updateAccessibilityLabel,
    dispose() {
      disposed = true;
      clearCar();
      observer.disconnect();
      controls.dispose();
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener('keydown', keyboard);
      renderer.domElement.removeEventListener('wheel', keepProfileScroll, true);
      logoMaterial.map = null;
      dispose(scene);
      dispose(emblemScene);
      emblemGeometry.dispose();
      lighting.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
