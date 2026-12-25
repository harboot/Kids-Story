import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, lerp, shapeOf } from './props.js';

// Inside Raka's mouth, as big as a cathedral to Pipo: the tongue is the floor, the teeth stand
// round it in an arch, daylight comes in between the lips (+z) and the throat is at the back (-z).
const clamp = k => Math.max(0, Math.min(1, k));
export const TEETH = Object.freeze({ count: 14, step: .29, x: 11, z: 11.5, top: 2.8, gap: 2.9 }); // `gap`: how far the upper jaw comes down
/** Where lower tooth `i` stands: { x, z, yaw } with yaw towards the middle. */
export const toothAt = i => { const a = (i - (TEETH.count - 1) / 2) * TEETH.step, x = TEETH.x * Math.sin(a), z = TEETH.z * Math.cos(a); return { x, z, yaw: Math.atan2(-x, -z), molar: Math.abs(a) > 1, half: Math.abs(a) > 1 ? 1.45 : 1.3 }; };
const LIP = .66, LIP_TOP = 7.2, THROAT = 3.8, SHELL = Object.freeze({ x: 15.5, y: 14, z: 15.5 });

/** The tongue at rest at (x, z). */
export const tongueRest = (x, z) => { const e = (x / 8.6) ** 2 + ((z + 1.5) / 11) ** 2; return e < 1 ? 1 - e ** 3 - .12 * Math.exp(-3 * x * x) : 0; };

/** A rounded block, for teeth: smooth, 2 wide, 2 high, 2 deep. */
export function toothGeometry(THREE, { crown = 0 } = {}) {
  const geometry = new THREE.SphereGeometry(1, 20, 16), at = geometry.attributes.position, round = v => Math.sign(v) * Math.abs(v) ** .55;
  for (let i = 0; i < at.count; i++) { const x = round(at.getX(i)), y = round(at.getY(i)), z = round(at.getZ(i)); at.setXYZ(i, x * (1 - .1 * (1 - y) / 2), y - (y > .5 ? crown * Math.exp(-5 * x * x) : 0), z * (1 - .1 * (1 - y) / 2)); }
  geometry.computeVertexNormals();
  return geometry;
}

/** `own` lists lower teeth that the scene models itself. */
export function createMouth(THREE, scene, kit, { own = [] } = {}) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Mouth'), color = new THREE.Color();
  const painted = extra => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra });

  // Palate and cheeks: a dome with soft ridges, open between the lips and at the throat.
  const corners = [], colors = [], tints = [0xf59a94, 0xf08a88, 0xf8aaa0].map(hex => new THREE.Color(hex)), deep = new THREE.Color(0xc85a68), point = (a, e) => [SHELL.x * Math.sin(a) * Math.cos(e), SHELL.y * Math.sin(e), SHELL.z * Math.cos(a) * Math.cos(e)];
  const AROUND = 56, UP = 18;
  for (let i = 0; i < AROUND; i++) for (let j = 0; j < UP; j++) {
    const a0 = (i / AROUND - .5) * TAU, a1 = ((i + 1) / AROUND - .5) * TAU, e0 = j / UP * Math.PI / 2, e1 = (j + 1) / UP * Math.PI / 2, a = (a0 + a1) / 2, y = SHELL.y * Math.sin((e0 + e1) / 2), throat = Math.PI - Math.abs(a);
    // The opening between the lips is an ellipse, like the lips round it: a square one shows sky.
    if ((a / LIP) ** 2 + ((y - LIP_TOP / 2) / (LIP_TOP / 2 + .1)) ** 2 < 1 || throat < .3 && y < 7.4) continue;
    [[point(a0, e0), point(a1, e0), point(a1, e1)], [point(a0, e0), point(a1, e1), point(a0, e1)]].forEach((face, n) => {
      color.copy(tints[(i * 3 + j * 5 + n) % 3]).lerp(tints[2], .5 + .5 * Math.sin(j * 2.1)).lerp(deep, .75 * clamp(1.5 - throat * 1.6));
      for (const p of face) { corners.push(p); colors.push(color.r, color.g, color.b); }
    });
  }
  const shell = shapeOf(THREE, corners); shell.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); mesh(shell, painted({ side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, object).name = 'Palate';
  mesh(new THREE.CircleGeometry(16.5, 48).rotateX(-Math.PI / 2), matte(0xd8687a), 0, -.02, 0, 1, 1, 1, object); // under the tongue
  const curve = (points, closed = false) => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed);
  const lips = Array.from({ length: 24 }, (_, i) => { const t = i / 24 * TAU, a = LIP * 1.03 * Math.cos(t), y = LIP_TOP / 2 + (LIP_TOP / 2 + .1) * Math.sin(t); return [15.3 * Math.sin(a), y, 15.3 * Math.cos(a)]; });
  mesh(new THREE.TubeGeometry(curve(lips, true), 60, 1.25, 9, true), matte(0xe0566a), 0, 0, 0, 1, 1, 1, object);
  // The throat: a dark, soft doorway with two curtains on either side.
  const door = (r, tint, z, tube) => mesh(new THREE.TorusGeometry(r, tube, 8, 26, Math.PI), matte(tint), 0, 1.6, z, 1, 1.15, 1, object);
  door(4.6, 0xe8788a, -13.4, 1); door(3.8, 0xd05a72, -14.4, .9); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(1, 1.15, 2, 9), matte(0xe8788a), s * 4.6, .7, -13.4, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.9, 1, 2, 9), matte(0xd05a72), s * 3.8, .7, -14.4, 1, 1, 1, object); }
  mesh(new THREE.CylinderGeometry(4.6, 3, 9, 16, 1, true).rotateX(Math.PI / 2), lambert(THREE, 0x9c3a54, { side: THREE.DoubleSide }), 0, 2.6, -19, 1, 1.2, 1, object); mesh(new THREE.CircleGeometry(4, 20), matte(0x5a2038), 0, 2.6, -23, 1, 1, 1, object);

  // The wall round the doorway: it closes the corners between the arches and the palate.
  const wallShape = new THREE.Shape().moveTo(-7, 0).lineTo(-7, 9.5).lineTo(7, 9.5).lineTo(7, 0).lineTo(THROAT, 0).lineTo(THROAT, 1.6);
  wallShape.absellipse(0, 1.6, THROAT, THROAT * 1.15, 0, Math.PI, false).lineTo(-THROAT, 0);
  mesh(new THREE.ShapeGeometry(wallShape, 24), matte(0xc85a68), 0, 0, -14.9, 1, 1, 1, object).name = 'Throat wall';

  // Teeth: the lower ones stand still, the upper ones come down with the jaw.
  const slots = Array.from({ length: TEETH.count }, (_, i) => ({ i, ...toothAt(i) })), jaw = addGroup(THREE, object, 'Upper jaw');
  const enamel = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x8a8a80, shininess: 70, emissive: 0x38342c }), shapes = [toothGeometry(THREE), toothGeometry(THREE, { crown: .22 })], arch = (y, more = 0) => slots.map(({ i }) => { const a = (i - (TEETH.count - 1) / 2) * TEETH.step * (1 + more); return [TEETH.x * Math.sin(a), y, TEETH.z * Math.cos(a)]; });
  for (const [parent, name, up] of [[object, 'Lower teeth', 1], [jaw, 'Upper teeth', -1]]) for (const molar of [false, true]) {
    const list = slots.filter(s => s.molar === molar && !(up > 0 && own.includes(s.i))), teeth = createInstances(THREE, parent, `${name}${molar ? ' (molars)' : ''}`, shapes[+molar], enamel, list.length);
    list.forEach((s, n) => { teeth.put(n, [s.x, up > 0 ? 1.45 : 7.05, s.z], [s.half, 1.35, molar ? 1.3 : .75], [up > 0 ? 0 : Math.PI, up > 0 ? s.yaw : s.yaw + Math.PI, 0]); teeth.color(n, [0xffffff, 0xfffaf0, 0xf8f8f4][s.i % 3]); });
  }
  for (const [parent, y] of [[object, .25], [jaw, 8.4]]) mesh(new THREE.TubeGeometry(curve(arch(y, .05)), 60, 1.15, 9), matte(0xf07a8c), 0, 0, 0, 1, 1, 1, parent);
  const wall = []; { const low = arch(8.2, .05), high = arch(13.5, .05); for (let i = 1; i < low.length; i++) wall.push(low[i - 1], low[i], high[i], low[i - 1], high[i], high[i - 1]); }
  mesh(shapeOf(THREE, wall), lambert(THREE, 0xf07a8c, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, jaw);

  // The tongue: one living mesh. `swell` is a hill (or a dip) the scene moves about.
  const swell = { x: 0, z: 0, width: 2, height: 0 }, NX = 38, NZ = 46, spots = [], paint = [], pink = new THREE.Color(0xff7f96), rose = new THREE.Color(0xe85c7a), pale = new THREE.Color(0xffa0ac);
  const spot = (i, j) => { const a = lerp(-1, 1, i / NX), z = lerp(-12.6, 9.55, j / NZ), wide = 8.7 * Math.sqrt(Math.max(.004, 1 - ((z + 1.5) / 11.2) ** 2)); return [a * wide, z]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) for (const face of [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]]) {
    const [mx, mz] = spot(...face[0]); color.copy(pink).lerp(rose, clamp(.7 * Math.exp(-mx * mx * 2) + .3 * chance(i * 50 + j))).lerp(pale, .35 * chance(i * 7 + j * 31));
    for (const [a, b] of face) { const [x, z] = spot(a, b); spots.push([x, z]); paint.push(color.r, color.g, color.b); }
  }
  const flesh = new THREE.BufferGeometry(), places = new THREE.Float32BufferAttribute(new Float32Array(spots.length * 3), 3); flesh.setAttribute('position', places); flesh.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
  flesh.setAttribute('normal', new THREE.Float32BufferAttribute(spots.flatMap(() => [0, 1, 0]), 3)); // flat shading finds the real ones
  const tongue = mesh(flesh, painted(), 0, 0, 0, 1, 1, 1, object); tongue.name = 'Tongue'; tongue.frustumCulled = false;
  const buds = []; for (let i = 0; i < 240; i++) { const r = Math.sqrt(chance(i + 90)), a = i * 2.39996, x = Math.sin(a) * r * 7.6, z = Math.cos(a) * r * 9.6 - 1.5; if (Math.abs(x) > .35) buds.push([x, z, .07 + .07 * chance(i + 400)]); }
  const bumps = createInstances(THREE, object, 'Tongue bumps', new THREE.IcosahedronGeometry(1, 1), matte(0xffb4bc), buds.length);
  let time = 0;
  const mouth = {
    swell, /** 0 = wide open, 1 = the teeth meet. */ bite: 0,
    /** The height of the tongue at (x, z), now. */
    at(x, z) { const rest = tongueRest(x, z), edge = clamp(rest * 2); return rest + edge * (.035 * Math.sin(time * 1.1 + x * .5 + z * .35) + swell.height * Math.exp(-((x - swell.x) ** 2 + (z - swell.z) ** 2) / swell.width ** 2)); },
    update(dt) {
      time += dt; jaw.position.y = -TEETH.gap * mouth.bite;
      spots.forEach(([x, z], i) => places.setXYZ(i, x, mouth.at(x, z), z)); places.needsUpdate = true;
      buds.forEach(([x, z, s], i) => bumps.put(i, [x, mouth.at(x, z), z], [s, s * .6, s]));
    },
    reset() { time = 0; mouth.bite = 0; Object.assign(swell, { x: 0, z: 0, width: 2, height: 0 }); },
  };
  mouth.update(0);
  return mouth;
}

/** Saliva that rains from the palate: `show(amount, time)`. */
export function createSaliva(THREE, scene, { count = 60, floor = 1, high = 8 } = {}) {
  const drops = createInstances(THREE, scene, 'Saliva drops', new THREE.SphereGeometry(1, 8, 7).scale(.7, 1.15, .7), new THREE.MeshPhongMaterial({ color: 0xbfeaff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .8 }), count);
  return {
    hide() { drops.mesh.visible = false; },
    show(amount, time) {
      drops.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) { const u = (time * .85 + chance(i)) % 1, a = i * 2.39996, r = 1.2 + 4.2 * Math.sqrt(chance(i + 70)); drops.put(i, [Math.sin(a) * r, lerp(high, floor, u * u), Math.cos(a) * r], Math.max(.0001, .13 * amount * Math.min(1, u * 8, (1 - u) * 12) * (.7 + .6 * chance(i + 30)))); }
    },
  };
}

/** Crumbs that jump off when the teeth crunch: `show(age, [x, y, z])`, age 0..1. */
export function createCrumbs(THREE, scene, { count = 22 } = {}) {
  const crumbs = createInstances(THREE, scene, 'Apple crumbs', new THREE.IcosahedronGeometry(1, 0).scale(1, .75, .85), lambert(THREE, 0xffffff), count);
  for (let i = 0; i < count; i++) crumbs.color(i, i % 3 ? 0xfff0c4 : 0xe5322d);
  return {
    hide() { crumbs.mesh.visible = false; },
    show(age, [x, y, z]) {
      crumbs.mesh.visible = age > 0 && age < 1;
      if (crumbs.mesh.visible) for (let i = 0; i < count; i++) { const a = i * 2.39996, r = .7 + (1 + 1.2 * chance(i)) * age, up = y + .5 * (1 - age) + (1.6 + 1.4 * chance(i + 40)) * 4 * age * (1 - age) * .6; crumbs.put(i, [x + Math.sin(a) * r, up, z + Math.cos(a) * r], .14 * (.6 + .7 * chance(i + 9)) * Math.min(1, (1 - age) * 4) + .0001, [age * 6 + i, i, age * 4]); }
    },
  };
}
