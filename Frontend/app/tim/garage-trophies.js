import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function buildTrophyDisplay(count) {
  const display = new THREE.Group();
  if (!count) return display;
  const rows = Math.ceil(count / 8);
  const columns = Math.ceil(count / (2 * rows));
  const spacing = 2.5 / columns;
  const shelfMaterial = new THREE.MeshStandardMaterial({ color: 0x282329, roughness: 0.62, metalness: 0.45 });
  const shelfGeometry = new THREE.BoxGeometry(1, 0.095, 0.65);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd2a348, metalness: 0.79, roughness: 0.22 });
  const trimGold = new THREE.MeshStandardMaterial({ color: 0xffd178, metalness: 0.74, roughness: 0.27 });
  const enamel = new THREE.MeshStandardMaterial({ color: 0x276cbb, metalness: 0.38, roughness: 0.3 });

  // Trace the base and outer wall, then return down the inside of the flared rim.
  const profile = [
    [0, 0], [0.152, 0], [0.166, 0.022], [0.159, 0.044], [0.109, 0.076],
    [0.066, 0.122], [0.064, 0.15], [0.088, 0.197], [0.101, 0.287],
    [0.117, 0.45], [0.127, 0.566], [0.146, 0.64], [0.172, 0.697],
    [0.192, 0.729], [0.191, 0.744], [0.176, 0.746], [0.168, 0.711],
    [0.14, 0.662], [0.113, 0.59], [0.101, 0.54], [0, 0.53],
  ];
  const body = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 32);
  const bands = [
    [0.15, 0.033, 0.01], [0.078, 0.171, 0.007], [0.094, 0.244, 0.006],
    [0.105, 0.314, 0.006], [0.111, 0.384, 0.006], [0.118, 0.454, 0.006],
    [0.124, 0.524, 0.006], [0.137, 0.604, 0.007], [0.183, 0.727, 0.009],
  ].map(([radius, y, width]) => new THREE.TorusGeometry(radius, width, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0));
  const medallionRim = new THREE.SphereGeometry(1, 12, 8).scale(0.043, 0.043, 0.014).translate(0, 0.566, 0.13);
  bands.push(medallionRim);
  const trim = mergeGeometries(bands);
  for (const mesh of bands) mesh.dispose();
  const medallion = new THREE.SphereGeometry(1, 12, 8).scale(0.031, 0.031, 0.012).translate(0, 0.566, 0.142);
  const cups = new THREE.InstancedMesh(body, gold, count);
  const edges = new THREE.InstancedMesh(trim, trimGold, count);
  const badges = new THREE.InstancedMesh(medallion, enamel, count);

  const baseHeight = 1.66;
  const shelfGap = 0.89;
  const matrix = new THREE.Matrix4();
  let index = 0;
  for (let row = 0; row < rows; row++) {
    const remaining = Math.min(count - index, 2 * columns);
    const y = baseHeight + row * shelfGap;
    for (const side of [-1, 1]) {
      const seats = Math.floor((remaining + Number(side === -1)) / 2);
      if (!seats) continue;
      const shelfSpacing = Math.min(spacing, 0.85);
      const shelf = new THREE.Mesh(shelfGeometry, shelfMaterial);
      shelf.position.set(side * 2.63, y - 0.048, -9.53);
      shelf.scale.x = seats * shelfSpacing + 0.12;
      display.add(shelf);
      for (let column = 0; column < seats; column++) {
        const x = (column - (seats - 1) / 2) * shelfSpacing + side * 2.63;
        matrix.makeTranslation(x, y, -9.44);
        cups.setMatrixAt(index, matrix);
        edges.setMatrixAt(index, matrix);
        badges.setMatrixAt(index, matrix);
        index++;
      }
    }
  }
  display.add(cups, edges, badges);
  return display;
}
