import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

export function loadF1Mark(onLoad) {
  new SVGLoader().load('/assets/f1-official.svg', ({ paths }) => {
    const shapes = paths.flatMap(path => path.toShapes());
    const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 2.5, bevelEnabled: false, curveSegments: 10 });
    geometry.center().scale(0.024, 0.024, 0.024).rotateX(Math.PI);
    onLoad(new THREE.Mesh(geometry, [
      new THREE.MeshBasicMaterial({ color: 0xe10600, toneMapped: false }),
      new THREE.MeshStandardMaterial({ color: 0x741315, roughness: 0.37 }),
    ]));
  });
}
