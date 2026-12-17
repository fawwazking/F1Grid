import * as THREE from 'three';
import { buildTrophyDisplay } from './garage-trophies.js';

// Each team keeps two physical/material details beyond the accent lighting and
// logo wall: (1) back wall treatment and (2) side cabinet/pit detail.
const themes = {
  mclaren: {
    accent: 0xff8d24,
    wall: 0x232326,
    backWall: 0x1d1d1f,
    cabinet: 0x2a2a2d,
    detail1: 0xff8d24,
    detail2: 0x5a5a5f,
  },
  mercedes: {
    accent: 0x27e1d2,
    wall: 0x1a1a1e,
    backWall: 0x141418,
    cabinet: 0x2e3035,
    detail1: 0x27e1d2,
    detail2: 0x8a8d94,
  },
  'red-bull-racing': {
    accent: 0x5981ff,
    wall: 0x15181f,
    backWall: 0x0e1118,
    cabinet: 0x1c2230,
    detail1: 0x5981ff,
    detail2: 0xffd100,
  },
  'aston-martin': {
    accent: 0x14bb8e,
    wall: 0x1a201e,
    backWall: 0x131a17,
    cabinet: 0x1e2a24,
    detail1: 0x14bb8e,
    detail2: 0x8fd6a3,
  },
  audi: {
    accent: 0xff584d,
    wall: 0x2a2a2d,
    backWall: 0x1c1c20,
    cabinet: 0x3a3d44,
    detail1: 0xff584d,
    detail2: 0xaaaaaa,
  },
  alpine: {
    accent: 0xef93c6,
    wall: 0x14192e,
    backWall: 0x0e1225,
    cabinet: 0x1a2040,
    detail1: 0xef93c6,
    detail2: 0x3060d0,
  },
  cadillac: {
    accent: 0xd5c28a,
    wall: 0x1a1a1c,
    backWall: 0x101012,
    cabinet: 0x252528,
    detail1: 0xd5c28a,
    detail2: 0x8a8a8e,
  },
};

export function buildGarage(scene) {
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const trophyDisplays = new Map();
  let activeDisplay;

  // --- base materials shared across all teams ---
  function flat(color, roughness, metalness) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  const materials = {
    wall: flat(0x23252b, 0.77, 0.15),
    line: flat(0x111218, 0.7, 0.18),
    rail: flat(0x33363c, 0.45, 0.64),
    bench: flat(0x1b1d22, 0.71, 0.33),
    metal: flat(0x575c63, 0.4, 0.76),
    tyre: flat(0x161617, 0.86, 0),
    accent: flat(0x96232b, 0.45, 0.25),
    marking: flat(0xa83c3a, 0.92, 0),
    lamp: new THREE.MeshBasicMaterial({ color: 0xe7efff }),
    strip: new THREE.MeshBasicMaterial({ color: 0xff3039 }),
  };

  function box(x, y, z, w, h, d, material) {
    const mesh = new THREE.Mesh(cube, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  // concrete floor
  const concrete = concreteTexture();
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x898c95, map: concrete, bumpMap: concrete, bumpScale: 0.026,
    metalness: 0.12, roughness: 0.68,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 50), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 11;
  floor.receiveShadow = true;
  scene.add(floor);

  // back wall (shared base)
  box(0, 3.1, -11.2, 23, 6.2, 0.4, materials.wall);
  for (const side of [-1, 1]) box(side * 11.3, 3.1, 1.8, 0.4, 6.2, 26, materials.wall);
  box(0, 6.25, 1.8, 23, 0.22, 26, materials.line);
  box(0, 0.33, -10.95, 22.5, 0.66, 0.12, materials.line);

  const wallStrips = [-1, 1].flatMap(side => [
    box(side * 4.65, 3.44, -10.94, 6.3, 0.095, 0.12, materials.strip),
    box(side * 4.65, 3.13, -10.94, 6.3, 0.37, 0.1, materials.accent),
  ]);
  for (let x = -10.5; x <= 10.5; x += 1.5) box(x, 4.75, -10.94, 0.025, 2.7, 0.06, materials.line);

  // pit lane rails and side markings
  for (let z = -9.6; z < 14; z += 3.4) {
    box(0, 5.74, z, 22.6, 0.36, 0.25, materials.rail);
    for (const side of [-1, 1]) {
      box(side * 11.00, 3.1, z, 0.38, 6.2, 0.38, materials.line);
      box(side * 11.07, 1.06, z + 0.7, 0.04, 0.19, 1.9, materials.accent);
    }
  }

  // overhead light strips
  for (const x of [-6.4, -2.2, 2.2, 6.4]) {
    box(x, 5.61, 0.7, 0.13, 0.16, 22, materials.rail);
    for (const z of [-7, -2.4, 2.3, 7]) {
      box(x, 5.47, z, 0.6, 0.12, 3.2, materials.line);
      box(x, 5.39, z, 0.48, 0.045, 3.04, materials.lamp);
    }
  }

  // base bench row (shared)
  for (const x of [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5]) {
    box(x, 0.79, -10.2, 2.1, 1.51, 1.0, materials.bench);
    box(x, 1.57, -10.15, 2.16, 0.1, 1.05, materials.metal);
    for (let y = 0.29; y <= 1.41; y += 0.28) {
      box(x, y, -9.675, 1.96, 0.24, 0.07, materials.rail);
      box(x, y + 0.055, -9.615, 1.35, 0.034, 0.052, materials.metal);
    }
  }

  // tyre racks (shared)
  const tyre = new THREE.TorusGeometry(0.35, 0.14, 10, 23);
  for (const side of [-1, 1]) {
    const x = side * 9.1;
    box(x, 1.69, -6.35, 3.1, 3.36, 1.0, materials.line);
    for (const y of [0.34, 1.42, 2.50]) {
      box(x, y, -5.88, 3.12, 0.11, 1.1, materials.rail);
      for (const shift of [-0.95, 0, 0.95]) {
        const wheel = new THREE.Mesh(tyre, materials.tyre);
        wheel.position.set(x + shift, y + 0.53, -5.75);
        wheel.rotation.y = side * -0.18;
        scene.add(wheel);
      }
    }
    box(side * 10.26, 1.53, 1.0, 0.88, 0.14, 6.1, materials.metal);
    box(side * 10.26, 0.76, 1.0, 0.8, 1.48, 5.94, materials.bench);
    for (const z of [-1.15, 0.25, 1.65, 3.05]) {
      box(side * 9.83, 0.78, z, 0.06, 1.29, 1.30, materials.rail);
      box(side * 9.77, 1.24, z, 0.05, 0.04, 0.72, materials.metal);
    }
    box(side * 10.8, 2.56, 1.0, 0.06, 0.07, 5.9, materials.strip);
    box(side * 3.25, 0.008, 0, 0.09, 0.014, 10.7, materials.marking);
    box(side * 2.75, 0.008, 5.32, 1.08, 0.014, 0.09, materials.marking);
  }

  // studio portal / foreground (shared)
  const studioWall = flat(0x14151a, 0.63, 0.25);
  const ceiling = flat(0x17191e, 0.79, 0.12);
  const portal = flat(0x46484e, 0.33, 0.63);
  box(0, 6.23, 24.9, 23, 0.22, 23.2, ceiling);
  box(0, 5.46, 13.38, 11.2, 1.55, 0.55, studioWall);
  box(0, 4.68, 13.62, 11.0, 0.20, 0.57, portal);
  box(0, 4.55, 13.94, 10.78, 0.045, 0.035, materials.strip);
  for (const side of [-1, 1]) {
    box(side * 11.3, 3.1, 24.9, 0.4, 6.2, 23.2, studioWall);
    box(side * 8.43, 3.1, 13.38, 5.75, 6.2, 0.55, studioWall);
    box(side * 5.54, 2.38, 13.62, 0.32, 4.76, 0.55, portal);
    box(side * 5.38, 2.27, 13.94, 0.045, 4.55, 0.035, materials.strip);
    box(side * 11.04, 5.53, 24.3, 0.045, 0.065, 20, materials.lamp);
    box(side * 2.78, 0.009, 24, 0.095, 0.015, 20.7, materials.marking);
    for (let z = 16.3; z < 36; z += 3.35) {
      box(side * 11.08, 2.85, z, 0.05, 5.58, 0.026, materials.rail);
      box(side * 11.1, 0.32, z, 0.08, 0.018, 2.9, materials.line);
    }
    for (let i = 0; i < 5; i++) {
      const x = side * (6.4 + i * 0.82);
      const blade = box(x, 2.73, 13.73, 0.18, 2.30, 0.14, i % 2 ? materials.accent : materials.rail);
      blade.rotation.z = side * -0.34;
      const edge = box(x + side * 0.11, 2.78, 13.811, 0.027, 2.24, 0.045, materials.strip);
      edge.rotation.z = blade.rotation.z;
    }
    for (const z of [17.5, 22]) {
      const x = side * 8.62;
      box(x, 0.27, z, 2.75, 0.54, 2.4, materials.line);
      box(x, 0.56, z, 2.70, 0.055, 2.36, materials.metal);
      box(x, 0.33, z + 1.22, 2.24, 0.055, 0.038, materials.strip);
      box(x + side * 0.65, 0.91, z - 0.29, 1.04, 0.64, 1.08, materials.bench);
      box(x - side * 0.49, 0.79, z + 0.16, 0.76, 0.44, 1.22, materials.rail);
    }
    for (const z of [17.1, 20.4, 23.7]) {
      box(side * 3.33, 0.009, z, 0.46, 0.014, 0.12, materials.marking);
    }
  }
  for (const z of [18.6, 23.8, 29.2, 34.6]) {
    box(0, 5.97, z, 10.5, 0.11, 0.22, portal);
    box(0, 5.9, z, 10.36, 0.035, 0.12, materials.lamp);
  }

  // --- per-team detail groups ---
  // These are built once and toggled by setTheme(teamId).
  const teamGroups = {};

  function buildMcLaren() {
    const g = new THREE.Group();
    const t = themes.mclaren;
    const m = flat;
    // diagonal wall panels on back wall (detail 1)
    const diagMat = m(t.detail1, 0.4, 0.55);
    for (const x of [-8.5, -4.5, 4.5, 8.5]) {
      const p = new THREE.Mesh(cube, diagMat);
      p.position.set(x, 3.4, -10.9);
      p.scale.set(0.12, 3.8, 0.08);
      p.rotation.z = Math.PI / 5;
      g.add(p);
    }
    // papaya cabinet ends on both sides (detail 2)
    const cabMat = m(t.cabinet, 0.55, 0.35);
    const endMat = m(t.detail1, 0.45, 0.4);
    for (const side of [-1, 1]) {
      const cab = new THREE.Mesh(cube, cabMat);
      cab.position.set(side * 7.5, 0.85, -9.6);
      cab.scale.set(3.2, 1.7, 0.9);
      cab.receiveShadow = true;
      g.add(cab);
      const top = new THREE.Mesh(cube, endMat);
      top.position.set(side * 7.5, 1.73, -9.6);
      top.scale.set(3.28, 0.1, 0.98);
      g.add(top);
      // vertical accent slats on cabinet front
      for (let i = 0; i < 5; i++) {
        const s = new THREE.Mesh(cube, endMat);
        s.position.set(side * 7.5 - 1.2 + i * 0.6, 0.85, -9.1);
        s.scale.set(0.08, 1.5, 0.04);
        g.add(s);
      }
    }
    scene.add(g);
    return g;
  }

  function buildMercedes() {
    const g = new THREE.Group();
    const t = themes.mercedes;
    const m = flat;
    // perforated aluminium back panel (detail 1): grid of small holes via dark dots
    const panelMat = m(0x2e3035, 0.35, 0.82);
    const holeMat = m(0x0e0f12, 0.9, 0.1);
    const panel = new THREE.Mesh(cube, panelMat);
    panel.position.set(0, 3.2, -10.85);
    panel.scale.set(12, 4.8, 0.1);
    panel.receiveShadow = true;
    g.add(panel);
    // hole grid
    for (let i = -4; i <= 4; i++) {
      for (let j = 0; j < 5; j++) {
        const hole = new THREE.Mesh(cube, holeMat);
        hole.position.set(i * 1.15, 1.9 + j * 0.95, -10.78);
        hole.scale.set(0.12, 0.12, 0.04);
        g.add(hole);
      }
    }
    // brushed aluminium cabinet on both sides (detail 2)
    const aluMat = m(0x8a8d94, 0.3, 0.9);
    const aluDarkMat = m(0x3a3d44, 0.4, 0.75);
    for (const side of [-1, 1]) {
      const cab = new THREE.Mesh(cube, aluMat);
      cab.position.set(side * 6.8, 0.95, -9.2);
      cab.scale.set(4.0, 1.9, 1.1);
      cab.receiveShadow = true;
      g.add(cab);
      // brushed lines
      for (let i = 0; i < 8; i++) {
        const line = new THREE.Mesh(cube, aluDarkMat);
        line.position.set(side * 6.8 - 1.5 + i * 0.42, 0.95, -8.63);
        line.scale.set(0.03, 1.75, 0.03);
        g.add(line);
      }
      // turquoise top strip
      const strip = new THREE.Mesh(cube, m(t.detail1, 0.5, 0.3));
      strip.position.set(side * 6.8, 1.94, -9.2);
      strip.scale.set(4.08, 0.07, 1.18);
      g.add(strip);
    }
    scene.add(g);
    return g;
  }

  function buildRedBull() {
    const g = new THREE.Group();
    const t = themes['red-bull-racing'];
    const m = flat;
    // tiered back wall panels (detail 1)
    const tierMat = m(t.cabinet, 0.6, 0.4);
    const edgeMat = m(t.detail1, 0.45, 0.35);
    const tiers = [
      { y: 1.8, w: 14, d: 0.15 },
      { y: 2.9, w: 12, d: 0.15 },
      { y: 4.0, w: 10, d: 0.15 },
      { y: 5.1, w: 8, d: 0.15 },
    ];
    for (const tier of tiers) {
      const p = new THREE.Mesh(cube, tierMat);
      p.position.set(0, tier.y, -10.85);
      p.scale.set(tier.w, 0.85, tier.d);
      p.receiveShadow = true;
      g.add(p);
      const edge = new THREE.Mesh(cube, edgeMat);
      edge.position.set(0, tier.y + 0.46, -10.78);
      edge.scale.set(tier.w, 0.04, 0.04);
      g.add(edge);
    }
    // wide diagonal graphic on pit side (detail 2)
    const diagMat = m(0xffd100, 0.5, 0.3);
    const redMat = m(0xc02840, 0.55, 0.3);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const stripe = new THREE.Mesh(cube, i === 1 ? redMat : diagMat);
        stripe.position.set(side * (5.8 + i * 0.55), 3.7, -10.66);
        stripe.scale.set(i === 1 ? 0.19 : 0.06, 2.1, 0.06);
        stripe.rotation.z = side * -0.55;
        g.add(stripe);
      }
    }
    scene.add(g);
    return g;
  }

  function buildAstonMartin() {
    const g = new THREE.Group();
    const t = themes['aston-martin'];
    const m = flat;
    // vertical textured panels on back wall (detail 1)
    const vertMat = m(0x1a2a22, 0.65, 0.4);
    const limeMat = m(t.detail2, 0.45, 0.35);
    for (let i = -5; i <= 5; i++) {
      const p = new THREE.Mesh(cube, vertMat);
      p.position.set(i * 1.9, 3.0, -10.82);
      p.scale.set(1.6, 5.0, 0.08);
      p.receiveShadow = true;
      g.add(p);
      // thin lime divider
      const div = new THREE.Mesh(cube, limeMat);
      div.position.set(i * 1.9 + 0.95, 3.0, -10.78);
      div.scale.set(0.035, 4.6, 0.04);
      g.add(div);
    }
    // dark worktable with thin trim (detail 2)
    const tableMat = m(0x141416, 0.7, 0.5);
    const trimMat = m(t.detail2, 0.4, 0.55);
    for (const side of [-1, 1]) {
      const table = new THREE.Mesh(cube, tableMat);
      table.position.set(side * 4.5, 0.78, -8.4);
      table.scale.set(4.2, 0.12, 1.4);
      table.receiveShadow = true;
      g.add(table);
      // legs
      for (const lx of [-1.8, 1.8]) {
        const leg = new THREE.Mesh(cube, trimMat);
        leg.position.set(side * 4.5 + lx, 0.38, -8.4);
        leg.scale.set(0.08, 0.76, 0.08);
        g.add(leg);
      }
      // trim line on table front
      const trim = new THREE.Mesh(cube, trimMat);
      trim.position.set(side * 4.5, 0.84, -7.7);
      trim.scale.set(4.24, 0.035, 0.035);
      g.add(trim);
    }
    scene.add(g);
    return g;
  }

  function buildAudi() {
    const g = new THREE.Group();
    const t = themes.audi;
    const m = flat;
    // modular panel with visible seams (detail 1)
    const modMat = m(t.cabinet, 0.5, 0.6);
    const seamMat = m(0x111214, 0.9, 0.1);
    const silverMat = m(0x9a9da4, 0.35, 0.85);
    for (let i = -3; i <= 3; i++) {
      const p = new THREE.Mesh(cube, modMat);
      p.position.set(i * 2.8, 3.2, -10.8);
      p.scale.set(2.6, 4.6, 0.1);
      p.receiveShadow = true;
      g.add(p);
      // seams on both sides
      for (const s of [-1.3, 1.3]) {
        const seam = new THREE.Mesh(cube, seamMat);
        seam.position.set(i * 2.8 + s, 3.2, -10.76);
        seam.scale.set(0.05, 4.2, 0.04);
        g.add(seam);
      }
      // silver top strip
      const strip = new THREE.Mesh(cube, silverMat);
      strip.position.set(i * 2.8, 5.55, -10.78);
      strip.scale.set(2.64, 0.06, 0.04);
      g.add(strip);
    }
    // symmetric metal cabinets on both sides (detail 2)
    for (const side of [-1, 1]) {
      const cab = new THREE.Mesh(cube, silverMat);
      cab.position.set(side * 7.2, 0.9, -9.0);
      cab.scale.set(3.4, 1.8, 1.0);
      cab.receiveShadow = true;
      g.add(cab);
      // red accent line on top
      const red = new THREE.Mesh(cube, m(t.detail1, 0.5, 0.4));
      red.position.set(side * 7.2, 1.83, -9.0);
      red.scale.set(3.48, 0.05, 1.08);
      g.add(red);
      // door split
      const split = new THREE.Mesh(cube, seamMat);
      split.position.set(side * 7.2, 0.9, -8.48);
      split.scale.set(0.04, 1.6, 0.04);
      g.add(split);
    }
    scene.add(g);
    return g;
  }

  function buildAlpine() {
    const g = new THREE.Group();
    const t = themes.alpine;
    const m = flat;
    // two-tone back wall with diagonal cut (detail 1)
    const blueMat = m(0x1a2a60, 0.55, 0.35);
    const pinkMat = m(0xb45383, 0.55, 0.3);
    const panels = [
      { material: blueMat, corners: [[-9, 1.8], [1.35, 1.8], [-1.35, 5.4], [-9, 5.4]] },
      { material: pinkMat, corners: [[1.5, 1.8], [9, 1.8], [9, 5.4], [-1.2, 5.4]] },
    ];
    for (const { material, corners } of panels) {
      const panelShape = new THREE.Shape(corners.map(([x, y]) => new THREE.Vector2(x, y)));
      const p = new THREE.Mesh(new THREE.ShapeGeometry(panelShape), material);
      p.position.z = -10.81;
      p.receiveShadow = true;
      g.add(p);
    }
    // layered floor marking (detail 2)
    const layerMat = m(0x2a3a70, 0.6, 0.4);
    const pinkFloor = m(t.detail1, 0.5, 0.25);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const lm = new THREE.Mesh(cube, i % 2 ? pinkFloor : layerMat);
        lm.position.set(side * (2.0 + i * 0.5), 0.008, 2.5 + i * 0.9);
        lm.scale.set(0.18, 0.012, 4.0 - i * 0.5);
        g.add(lm);
      }
    }
    scene.add(g);
    return g;
  }

  function buildCadillac() {
    const g = new THREE.Group();
    const t = themes.cadillac;
    const m = flat;
    // stepped panels with metal edge (detail 1)
    const stepMat = m(t.cabinet, 0.6, 0.35);
    const metalEdge = m(0x8a8a8e, 0.3, 0.9);
    const champagne = m(t.detail1, 0.45, 0.5);
    const steps = [
      { x: -7.5, w: 6, y: 2.2, h: 3.6 },
      { x: 0, w: 6, y: 3.0, h: 4.4 },
      { x: 7.5, w: 6, y: 2.2, h: 3.6 },
    ];
    for (const s of steps) {
      const p = new THREE.Mesh(cube, stepMat);
      p.position.set(s.x, s.y, -10.82);
      p.scale.set(s.w, s.h, 0.12);
      p.receiveShadow = true;
      g.add(p);
      // champagne metal edge on top
      const edge = new THREE.Mesh(cube, metalEdge);
      edge.position.set(s.x, s.y + s.h / 2 + 0.03, -10.78);
      edge.scale.set(s.w + 0.08, 0.05, 0.05);
      g.add(edge);
      // champagne accent line on face
      const accent = new THREE.Mesh(cube, champagne);
      accent.position.set(s.x, s.y - s.h / 4, -10.76);
      accent.scale.set(s.w * 0.7, 0.04, 0.03);
      g.add(accent);
    }
    // black satin cabinets on both sides (detail 2)
    const blackCab = m(0x141416, 0.45, 0.65);
    const satinEdge = m(0x3a3a3e, 0.35, 0.8);
    for (const side of [-1, 1]) {
      const cab = new THREE.Mesh(cube, blackCab);
      cab.position.set(side * 7.8, 0.95, -9.4);
      cab.scale.set(3.6, 1.9, 1.1);
      cab.receiveShadow = true;
      g.add(cab);
      // satin top
      const top = new THREE.Mesh(cube, satinEdge);
      top.position.set(side * 7.8, 1.93, -9.4);
      top.scale.set(3.68, 0.06, 1.18);
      g.add(top);
      // champagne vertical accent
      const accent = new THREE.Mesh(cube, champagne);
      accent.position.set(side * 7.8 - side * 1.6, 0.95, -8.83);
      accent.scale.set(0.04, 1.7, 0.04);
      g.add(accent);
    }
    scene.add(g);
    return g;
  }

  const builders = {
    'mclaren': buildMcLaren,
    'mercedes': buildMercedes,
    'red-bull-racing': buildRedBull,
    'aston-martin': buildAstonMartin,
    'audi': buildAudi,
    'alpine': buildAlpine,
    'cadillac': buildCadillac,
  };

  // Pre-build all team detail groups, start hidden
  for (const [id, builder] of Object.entries(builders)) {
    teamGroups[id] = builder();
    teamGroups[id].visible = false;
  }

  // --- lights ---
  const ambient = new THREE.HemisphereLight(0xd2dfff, 0x313037, 1.35);
  const front = new THREE.DirectionalLight(0xf2f6ff, 2.25);
  front.position.set(1.5, 7, 4);
  front.castShadow = true;
  front.shadow.mapSize.set(1024, 1024);
  Object.assign(front.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 24 });
  front.shadow.bias = -0.00015;
  front.shadow.normalBias = 0.026;
  front.shadow.radius = 2.5;
  const rim = new THREE.DirectionalLight(0xdce9ff, 1.4);
  rim.position.set(-3, 4, -5);
  const rear = new THREE.PointLight(0xff3039, 40, 15, 2);
  rear.position.set(0, 2.9, -8.4);
  const studioFill = new THREE.PointLight(0xf0efff, 105, 20, 2);
  studioFill.position.set(0, 5.3, 22.2);
  const gateLight = new THREE.PointLight(0xf2f0ff, 38, 12, 2);
  gateLight.position.set(0, 3.9, 14.6);
  scene.add(ambient, front, rim, rear, studioFill, gateLight);

  function setTheme(accentColor, teamId, titles) {
    const isFerrari = teamId === 'ferrari';
    const usesBaseRoom = !teamId || isFerrari;
    if (activeDisplay) activeDisplay.visible = false;
    activeDisplay = undefined;
    if (teamId && titles > 0) {
      if (!trophyDisplays.has(titles)) {
        const display = buildTrophyDisplay(titles);
        trophyDisplays.set(titles, display);
        scene.add(display);
      }
      activeDisplay = trophyDisplays.get(titles);
      activeDisplay.visible = true;
    }
    const color = new THREE.Color(accentColor);
    materials.wall.color.setHex(themes[teamId]?.wall ?? 0x23252b);
    materials.accent.color.copy(color).multiplyScalar(0.47);
    materials.marking.color.copy(color).multiplyScalar(0.64);
    materials.strip.color.copy(color);
    rear.color.copy(color);
    rear.intensity = usesBaseRoom ? 40 : 17;
    gateLight.color.copy(color).lerp(new THREE.Color(0xffffff), 0.56);
    for (const strip of wallStrips) strip.visible = usesBaseRoom || teamId === 'mclaren';
    for (const [id, group] of Object.entries(teamGroups)) {
      group.visible = id === teamId;
    }
  }

  return setTheme;
}

function concreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(256, 256);
  let seed = 711;
  for (let i = 0; i < 256 * 256; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const x = i % 256, y = Math.floor(i / 256);
    const mottling = Math.sin(x * 0.13 + Math.sin(y * 0.08)) * 4 + Math.sin(y * 0.12) * 3;
    const value = 111 + (seed >>> 28) * 1.4 + mottling;
    pixels.data.set([value, value, value + 3, 255], i * 4);
  }
  context.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 8);
  texture.anisotropy = 4;
  return texture;
}
