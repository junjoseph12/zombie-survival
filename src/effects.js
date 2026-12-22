import * as THREE from 'three';

const dummy = new THREE.Object3D();

// A fixed set of copies that get reused, so nothing is created while playing.
function pool(geometry, color, count, group) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color }), count);
  mesh.frustumCulled = false;
  group.add(mesh);
  const items = Array.from({ length: count }, () => ({ life: 0 }));
  let next = 0;
  return {
    add(data) {
      Object.assign(items[next], data);
      next = (next + 1) % count;
    },
    draw(step) {
      items.forEach((it, i) => {
        const size = it.life > 0 ? step(it) : 0;
        if (size) dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(0, it.angle || 0, 0);
        dummy.scale.setScalar(size);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createEffects() {
  const group = new THREE.Group();
  const bullets = pool(new THREE.BoxGeometry(0.08, 0.08, 0.7), '#ffe066', 32, group);
  const casings = pool(new THREE.BoxGeometry(0.07, 0.07, 0.14), '#d9a441', 24, group);
  const drops = pool(new THREE.BoxGeometry(0.12, 0.12, 0.12), '#c4101c', 160, group);
  const splats = pool(new THREE.CircleGeometry(0.45, 8).rotateX(-Math.PI / 2), '#5c0509', 40, group);
  const guide = pool(new THREE.BoxGeometry(0.08, 0.02, 0.35), '#ffffff', 24, group);
  const flash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.35),
    new THREE.MeshBasicMaterial({ color: '#ffb629' })
  );
  group.add(flash);
  let flashTime = 0;
  let scroll = 0;

  // Gravity for blood drops and empty shells.
  const fall = (dt) => (it) => {
    it.life -= dt;
    it.vy -= 14 * dt;
    it.x += it.vx * dt;
    it.z += it.vz * dt;
    it.y = Math.max(0.08, it.y + it.vy * dt);
    if (it.y === 0.08) it.vx = it.vz = 0;
    return 1;
  };

  return {
    group,
    shoot(x, z, angle, length, spread) {
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      (spread ? [-0.25, -0.12, 0, 0.12, 0.25] : [0]).forEach((off) => {
        const a = angle + off;
        bullets.add({ x: x + sin * 0.9, y: 1, z: z + cos * 0.9, angle: a, left: length, life: 1 });
      });
      casings.add({ x, y: 1, z, vx: cos * 2.5, vy: 3, vz: -sin * 2.5, angle, life: 0.8 });
      flash.position.set(x + sin * 1.1, 1, z + cos * 1.1);
      flashTime = 0.06;
    },
    bleed(x, z, big) {
      for (let i = 0; i < (big ? 22 : 7); i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1 + Math.random() * (big ? 4 : 2);
        drops.add({
          x, y: 1, z, angle: a, life: 0.6 + Math.random() * 0.4,
          vx: Math.cos(a) * v, vy: 1 + Math.random() * 4, vz: Math.sin(a) * v,
        });
      }
      if (big) splats.add({ x, y: 0.07 + Math.random() * 0.02, z, life: 10 });
    },
    update(dt, aim) {
      bullets.draw((b) => {
        const step = Math.min(40 * dt, b.left);
        b.x += Math.sin(b.angle) * step;
        b.z += Math.cos(b.angle) * step;
        b.left -= step;
        if (b.left <= 0) b.life = 0;
        return 1;
      });
      casings.draw(fall(dt));
      drops.draw(fall(dt));
      splats.draw((s) => {
        s.life -= dt;
        return Math.max(0, Math.min(1, s.life / 2));
      });

      // Moving dashed line that shows where you are aiming.
      scroll = (scroll + dt * 3) % 0.6;
      for (let i = 0; i < 24; i++) {
        const d = 1.2 + i * 0.6 + scroll;
        const on = aim && d < aim.length;
        guide.add(
          on
            ? { x: aim.x + Math.sin(aim.angle) * d, y: 0.9, z: aim.z + Math.cos(aim.angle) * d, angle: aim.angle, life: 1 }
            : { life: 0 }
        );
      }
      guide.draw(() => 1);

      flashTime -= dt;
      flash.visible = flashTime > 0;
      flash.rotation.y += 9;
      flash.scale.setScalar(0.7 + Math.random() * 0.7);
    },
  };
}
