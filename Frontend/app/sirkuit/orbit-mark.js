import * as THREE from 'three';
import { loadF1Mark } from '../f1-mark.js';

export function mountOrbitMark(host) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.3, 2.3, 0.7, -0.7, 0.1, 20);
  camera.position.z = 8;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x722227, 2.5));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let sign, visible = false, disposed = false;

  function draw(time) {
    if (!sign) return;
    sign.rotation.y = motion.matches ? 0 : Math.sin(time / 1400) * 0.53;
    sign.rotation.x = motion.matches ? 0 : Math.sin(time / 1900) * 0.13;
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    camera.top = 2.3 * height / width;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw(performance.now());
  }

  function updateAnimation() {
    renderer.setAnimationLoop(sign && visible && !motion.matches ? draw : null);
    if (sign && visible) draw(performance.now());
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  });
  resizeObserver.observe(host);
  visibility.observe(host);
  motion.addEventListener('change', updateAnimation);
  loadF1Mark(mesh => {
    if (disposed) {
      mesh.geometry.dispose();
      mesh.material.forEach(material => material.dispose());
      return;
    }
    sign = mesh;
    sign.scale.z = 5;
    scene.add(sign);
    host.append(renderer.domElement);
    resize();
    host.dataset.webgl = 'true';
    updateAnimation();
  });

  return () => {
    disposed = true;
    resizeObserver.disconnect();
    visibility.disconnect();
    motion.removeEventListener('change', updateAnimation);
    renderer.setAnimationLoop(null);
    sign?.geometry.dispose();
    sign?.material.forEach(material => material.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    delete host.dataset.webgl;
  };
}
