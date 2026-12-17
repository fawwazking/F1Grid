import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const depthScale = 36;

export function mountTrack(host, url, onUnavailable) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pivot = new THREE.Group();
  scene.add(pivot, new THREE.HemisphereLight(0xffffff, 0x633645, 1.85));
  const key = new THREE.DirectionalLight(0xfff3f4, 2.15);
  key.position.set(-2, 4, 3);
  const rim = new THREE.DirectionalLight(0xff607b, 1.25);
  rim.position.set(2, 1, -4);
  scene.add(key, rim);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.set(0, 2.35, 4.8);
  camera.lookAt(0, 0, 0);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const request = new AbortController();
  const modelSize = new THREE.Vector3();
  let rotationStart = 0;
  let visible = false, model, contextLost = false;

  function draw(time) {
    pivot.rotation.y = motion.matches ? 0 : ((time - rotationStart) / 18000) * 2 * Math.PI;
    renderer.render(scene, camera);
  }

  function resize() {
    if (!model || contextLost) return;
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    const ratio = width / height;
    const radius = Math.hypot(modelSize.x, modelSize.z) / 2;
    const halfDepth = modelSize.y * depthScale / 2;
    const projectedHalfHeight = (radius * camera.position.y + halfDepth * camera.position.z) / camera.position.length();
    const vertical = Math.max(radius / ratio, projectedHalfHeight) * 1.12;
    Object.assign(camera, { left: -vertical * ratio, right: vertical * ratio, top: vertical, bottom: -vertical });
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw(performance.now());
    host.dataset.webgl = 'true';
  }

  function updateAnimation() {
    renderer.setAnimationLoop(model && visible && !contextLost && !motion.matches ? draw : null);
    if (model && !contextLost && motion.matches) draw(performance.now());
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  });
  resizeObserver.observe(host);
  visibility.observe(host);
  motion.addEventListener('change', updateAnimation);
  canvas.addEventListener('webglcontextlost', () => {
    contextLost = true;
    delete host.dataset.webgl;
    updateAnimation();
  }, { signal: request.signal });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    resize();
    updateAnimation();
  }, { signal: request.signal });

  function disposeModel(root) {
    const resources = new Set();
    root?.traverse(mesh => {
      if (!mesh.isMesh) return;
      resources.add(mesh.geometry);
      for (const material of [mesh.material].flat()) resources.add(material);
    });
    for (const resource of resources) resource.dispose();
  }

  const loader = new GLTFLoader();
  fetch(url, { signal: request.signal }).then(response => {
    if (!response.ok) throw new Error('Model lintasan tidak tersedia');
    return response.arrayBuffer();
  }).then(buffer => loader.parseAsync(buffer, '')).then(async ({ scene: route }) => {
    if (request.signal.aborted) { disposeModel(route); return; }

    const bounds = new THREE.Box3().setFromObject(route);
    const center = bounds.getCenter(new THREE.Vector3());
    bounds.getSize(modelSize);
    const extent = Math.max(modelSize.x, modelSize.z);
    if (!Number.isFinite(extent) || extent <= 0) { disposeModel(route); onUnavailable(); return; }
    modelSize.divideScalar(extent);
    // The source road is millimetres thin at diagram scale, so exaggerate its depth slightly.
    route.scale.set(1 / extent, depthScale / extent, 1 / extent);
    route.position.copy(center).multiply(route.scale).negate();
    route.traverse(mesh => {
      if (!mesh.isMesh) return;
      for (const material of [mesh.material].flat()) {
        if (!material.name.startsWith('Asphalt')) continue;
        material.color.set(0xe8dfe9);
        material.roughness = 0.42;
      }
    });
    pivot.add(route);
    try {
      await renderer.compileAsync(scene, camera);
    } catch {
      disposeModel(route);
      if (!request.signal.aborted) onUnavailable();
      return;
    }
    if (request.signal.aborted) { disposeModel(route); return; }
    model = route;
    rotationStart = performance.now();
    host.append(canvas);
    resize();
    updateAnimation();
  }).catch(() => { if (!request.signal.aborted) onUnavailable(); });

  return () => {
    request.abort();
    resizeObserver.disconnect();
    visibility.disconnect();
    motion.removeEventListener('change', updateAnimation);
    renderer.setAnimationLoop(null);
    disposeModel(model);
    renderer.dispose();
    canvas.remove();
    delete host.dataset.webgl;
  };
}
