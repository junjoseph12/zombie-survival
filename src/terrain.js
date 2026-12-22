import { useMemo } from 'react';
import * as THREE from 'three';

// Flat where you play, hills outside the fence.
function height(x, z) {
  const edge = Math.max(Math.abs(x), Math.abs(z));
  if (edge <= 22) return -0.03;
  return Math.min((edge - 22) / 8, 1) * (2.5 + Math.sin(x * 0.3) * Math.cos(z * 0.25) * 2);
}

// Repeatable "random" number from 0 to 1.
const rand = (n) => Math.abs(Math.sin(n * 91.7) * 43758.5) % 1;

// Draws many copies of one shape in a single draw call.
function many(geometry, items) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial(), items.length);
  const o = new THREE.Object3D();
  items.forEach(({ p, s = [1, 1, 1], r = 0, color }, i) => {
    o.position.set(...p);
    o.scale.set(...s);
    o.rotation.set(0, r, 0);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, new THREE.Color(color));
  });
  mesh.frustumCulled = false;
  return mesh;
}

const pick = (list, n) => list[Math.floor(rand(n) * list.length)];

function scatter(count, seed, span, make) {
  return Array.from({ length: count }, (_, i) => {
    let x = (rand(seed + i) - 0.5) * span;
    const z = (rand(seed + i + 0.5) - 0.5) * span;
    if (Math.abs(x) < 4.5) x += x < 0 ? -4.5 : 4.5; // keep the road clear
    return make(x, z, seed + i + 0.25);
  });
}

function fence() {
  const posts = [];
  const rails = [];
  for (let side = 0; side < 4; side++) {
    const r = (side * Math.PI) / 2;
    const at = (along, y) => [
      Math.cos(r) * along + Math.sin(r) * 19.9,
      y,
      -Math.sin(r) * along + Math.cos(r) * 19.9,
    ];
    for (let a = -19.9; a <= 19.9; a += 0.995) {
      posts.push({ p: at(a, 0.9), r, color: '#3b2a20' });
    }
    [0.5, 1.1, 1.6].forEach((y) =>
      rails.push({ p: at(0, y), s: [39.8, 1, 1], r, color: y > 1.5 ? '#6d5a52' : '#4a3527' })
    );
  }
  return [
    many(new THREE.BoxGeometry(0.22, 1.8, 0.22), posts),
    many(new THREE.ConeGeometry(0.18, 0.3, 4).translate(0, 1.05, 0), posts),
    many(new THREE.BoxGeometry(1, 0.12, 0.1), rails),
  ];
}

function scenery() {
  const grass = scatter(350, 1, 46, (x, z, n) => ({
    p: [x, height(x, z) + 0.15, z],
    s: [1, 0.6 + rand(n), 1],
    color: pick(['#5c5a32', '#4a4f2c', '#6e5f38'], n),
  }));
  // Blood pools, each with a few splashes around it. The road gets them too.
  const blood = Array.from({ length: 180 }, (_, i) => {
    const pool = Math.floor(i / 6);
    const main = i % 6 === 0;
    const k = main ? 0.6 + rand(i) * 0.7 : 0.07 + rand(i) * 0.18;
    const x = (rand(pool + 40) - 0.5) * 36 + (main ? 0 : (rand(i + 1) - 0.5) * 3);
    const z = (rand(pool + 90) - 0.5) * 36 + (main ? 0 : (rand(i + 2) - 0.5) * 3);
    return {
      p: [x, 0.055 + (i % 7) * 0.002, z],
      s: [k, 1, k * (0.5 + rand(i + 3))],
      r: rand(i + 4) * 6,
      color: pick(['#5a0b0b', '#6e1010', '#3d0707'], i),
    };
  });
  const bones = scatter(90, 400, 38, (x, z, n) => ({
    p: [x, 0.08, z], s: [0.3 + rand(n) * 0.4, 1, 1], r: rand(n + 1) * 6, color: '#c9c2a8',
  }));
  const graves = scatter(24, 900, 37, (x, z, n) => ({
    p: [x, 0.35, z], r: rand(n) - 0.5, color: pick(['#6f7276', '#55585c'], n),
  }));
  const rocks = scatter(80, 1300, 40, (x, z, n) => ({
    p: [x, 0.05, z],
    s: [0.5 + rand(n), 0.4 + rand(n + 1) * 0.5, 0.5 + rand(n + 2)],
    r: rand(n) * 6,
    color: pick(['#4d4f52', '#3c3e40'], n),
  }));
  const trees = Array.from({ length: 130 }, (_, i) => {
    const a = i * 2.4;
    const d = 22 + rand(i) * 16;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    const k = 0.8 + rand(i + 3) * 0.8;
    return { p: [x, height(x, z), z], s: [k, k, k], r: rand(i + 5) * 6, color: '#2a211c' };
  });
  const branch = (tilt, x, y) =>
    new THREE.CylinderGeometry(0.04, 0.1, 1.4, 4).rotateZ(tilt).translate(x, y, 0);
  return [
    many(new THREE.ConeGeometry(0.12, 0.4, 3), grass),
    many(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), blood),
    many(new THREE.BoxGeometry(1, 0.08, 0.1), bones),
    many(new THREE.BoxGeometry(0.6, 0.8, 0.18), graves),
    many(new THREE.DodecahedronGeometry(0.3), rocks),
    many(new THREE.CylinderGeometry(0.1, 0.28, 3, 5).translate(0, 1.5, 0), trees),
    many(branch(-0.8, 0.5, 2.3), trees),
    many(branch(0.9, -0.5, 2), trees),
    ...fence(),
  ];
}

export function Terrain() {
  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(110, 110, 90, 90);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, height(x, z));
      const patch = Math.sin(x * 0.45) * Math.sin(z * 0.37) + Math.sin((x - z) * 0.8) * 0.3;
      const c = new THREE.Color(patch > 0.45 ? '#4a3b2e' : patch < -0.3 ? '#2f3526' : '#3f432c');
      c.multiplyScalar(0.92 + rand(i) * 0.16);
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const items = useMemo(scenery, []);

  return (
    <>
      <mesh geometry={ground}>
        <meshLambertMaterial vertexColors />
      </mesh>
      {items.map((object) => (
        <primitive key={object.uuid} object={object} />
      ))}
    </>
  );
}
