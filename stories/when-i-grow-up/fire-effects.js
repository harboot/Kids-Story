import { addGroup } from '../../core/geometry.js';

// Fire, smoke, water and a rainbow for the Firefighter's scene. Everything runs from
// phase clocks and pooled instances; nothing is created while the scene plays.
const TAU = Math.PI * 2;
const clamp01 = v => Math.max(0, Math.min(1, v));

/** A small, friendly fire: flickering tongues. `level` 0..1 is its size. */
export function createFlames(THREE, parent, { x = 0, y = 0, z = 0 } = {}) {
  const object = addGroup(THREE, parent, 'Flames', x, y, z);
  const outer = new THREE.MeshBasicMaterial({ color: 0xff7a2a }), inner = new THREE.MeshBasicMaterial({ color: 0xffd84a });
  const tongue = new THREE.ConeGeometry(.2, 1, 6).translate(0, .5, 0);
  const tongues = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, r = i ? .24 : 0;
    for (const [material, size, name] of [[outer, 1, 'Flame'], [inner, .6, 'Flame heart']]) {
      const mesh = new THREE.Mesh(tongue, material);
      mesh.name = name;
      mesh.position.set(Math.cos(a) * r, 0, Math.sin(a) * r + (size < 1 ? .09 : 0));
      object.add(mesh);
      tongues.push({ mesh, size, phase: i * 1.9, tall: i ? .75 : 1.15 });
    }
  }
  const fire = {
    object, level: 0,
    update(dt) {
      object.visible = fire.level > .02;
      for (const t of tongues) {
        t.phase += dt * 7;
        const k = t.size * fire.level;
        t.mesh.scale.set(k * 1.05, Math.max(.001, k * t.tall * (1 + .22 * Math.sin(t.phase))), k * 1.05);
        t.mesh.rotation.z = .12 * Math.sin(t.phase * .6);
      }
    },
    reset() { tongues.forEach((t, i) => { t.phase = Math.floor(i / 2) * 1.9; }); fire.level = 0; fire.update(0); },
  };
  fire.reset();
  return fire;
}

/** Round puffs that rise, grow and shrink away: smoke or steam. */
export function createPuffs(THREE, parent, { count = 24, color = 0xffffff, name = 'Puffs' } = {}) {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color, flatShading: true }), count);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const pool = Array.from({ length: count }, () => ({ age: 9, life: 1, x: 0, y: 0, z: 0, size: 0, dx: 0, dz: 0 }));
  const matrix = new THREE.Matrix4();
  let next = 0;
  const draw = () => {
    pool.forEach((p, i) => {
      const u = p.age / p.life, s = u < 1 ? p.size * Math.sin(Math.PI * Math.sqrt(u)) : 0;
      mesh.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(p.x + p.dx * u, p.y + 1.7 * u, p.z + p.dz * u));
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return {
    mesh,
    emit(x, y, z, { size = .3, life = 1.7, spread = .3 } = {}) {
      const p = pool[next], a = next * 2.4; // golden-angle spread: no two puffs in a row overlap
      next = (next + 1) % count;
      Object.assign(p, { age: 0, life, x: x + Math.cos(a) * spread * .5, y, z: z + Math.sin(a) * spread * .5, size: size * (.8 + .4 * ((next * 7 % 5) / 4)), dx: Math.cos(a) * spread, dz: Math.sin(a) * spread });
    },
    update(dt) { for (const p of pool) p.age += dt; draw(); },
    clear() { next = 0; for (const p of pool) p.age = 9; draw(); },
  };
}

/** A jet of drops in an arc from `from` to `to`; `flow` 0..1 opens the nozzle. */
export function createWaterJet(THREE, parent, { count = 90, rise = .9 } = {}) {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x9fdcf8, emissive: 0x2a6a90, flatShading: true }), count);
  mesh.name = 'Water jet';
  mesh.frustumCulled = false;
  parent.add(mesh);
  const matrix = new THREE.Matrix4(), from = new THREE.Vector3(), to = new THREE.Vector3();
  let phase = 0, open = 0;
  const jet = {
    mesh, from, to, flow: 0,
    get open() { return open; },
    update(dt) {
      phase = (phase + dt * 1.5) % 1;
      open += Math.max(-dt * 2.4, Math.min(dt * 2.4, jet.flow - open)); // the water needs a moment to arrive
      mesh.visible = open > .01;
      if (!mesh.visible) return;
      for (let i = 0; i < count; i++) {
        const u = (i / count + phase) % 1, a = i * 2.4, wide = .02 + .16 * u * u;
        const s = u < open ? .035 + .05 * u : 0;
        mesh.setMatrixAt(i, matrix.makeScale(s, s, s * 1.3).setPosition(
          from.x + (to.x - from.x) * u + Math.cos(a) * wide, from.y + (to.y - from.y) * u + rise * 4 * u * (1 - u) + Math.sin(a) * wide, from.z + (to.z - from.z) * u + Math.sin(a * 1.7) * wide));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    reset() { phase = 0; open = 0; jet.flow = 0; mesh.visible = false; },
  };
  jet.reset();
  return jet;
}

/** A small rainbow in the spray; `level` 0..1 grows it out of the ground. */
export function createRainbow(THREE, parent, { x = 0, z = 0, yaw = 0, radius = 2 } = {}) {
  const object = addGroup(THREE, parent, 'Rainbow', x, 0, z, yaw);
  const materials = [0xff6b6b, 0xffa94a, 0xffe066, 0x7fdc7a, 0x6cb8f5, 0xb08af0].map((color, i) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(radius - i * .11, .058, 5, 32, Math.PI), material);
    arc.name = 'Rainbow band';
    object.add(arc);
    return material;
  });
  const rainbow = {
    object, level: 0,
    update() {
      const k = clamp01(rainbow.level);
      object.visible = k > .01;
      for (const material of materials) material.opacity = .72 * k;
      object.scale.set(1, .55 + .45 * k, 1);
    },
    reset() { rainbow.level = 0; rainbow.update(); },
  };
  rainbow.reset();
  return rainbow;
}
