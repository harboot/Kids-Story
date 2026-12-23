import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, lambert } from './props.js';

// Mila as an egg: cream white, pointed at the end and ribbed like a tiny lantern, as a
// monarch's egg is. Inside sleeps a pale caterpillar with a black head.
export const EGG = Object.freeze({ height: 1.9, radius: .72 });
const profile = u => EGG.radius * Math.sqrt(Math.max(0, 1 - ((u - .4) / .6) ** 2)); // u: 0 at the leaf, 1 at the point

function shellShape(THREE, ribs = 18, around = 108, down = 26) {
  const points = Array.from({ length: down + 1 }, (_, i) => { const u = i / down; return new THREE.Vector2(Math.max(.001, profile(u)), -EGG.height * u); });
  const shell = new THREE.LatheGeometry(points.reverse(), around), at = shell.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), z = at.getZ(i), u = -at.getY(i) / EGG.height, k = 1 + .05 * Math.cos(Math.atan2(x, z) * ribs) * Math.sin(Math.PI * Math.min(1, u * .95 + .05));
    at.setX(i, x * k); at.setZ(i, z * k);
  }
  shell.computeVertexNormals();
  return shell;
}

/**
 * An empty shell that can be eaten: `eat(amount)` 0..1 takes ragged bites out of it, from a
 * hole in the front (toward +z) until only the part near the leaf is left. The triangles are
 * sorted by when they are eaten, so a bite only shortens the draw range.
 */
export const HOLE = Object.freeze([0, -EGG.height * .66, .62]);
export function createEatenShell(THREE, parent, kit, [x, y, z]) {
  const object = addGroup(THREE, parent, 'Eggshell', x, y, z), whole = shellShape(THREE, 18, 72, 30).toNonIndexed(), { position, normal } = whole.attributes, faces = [];
  for (let i = 0; i < position.count; i += 3) {
    let cx = 0, cy = 0, cz = 0;
    for (let n = 0; n < 3; n++) { cx += position.getX(i + n) / 3; cy += position.getY(i + n) / 3; cz += position.getZ(i + n) / 3; }
    const ragged = .09 * Math.sin(Math.atan2(cx, cz) * 9) + .06 * Math.sin(cy * 17 + cx * 8);
    faces.push([i, Math.hypot(cx - HOLE[0], (cy - HOLE[1]) * .9, cz - HOLE[2]) + ragged + Math.max(0, cy + .62) * 6]);
  }
  faces.sort((a, b) => b[1] - a[1]); // eaten last comes first
  const sorted = new THREE.BufferGeometry(), pick = from => new THREE.Float32BufferAttribute(faces.flatMap(([i]) => Array.from({ length: 9 }, (_, n) => from.array[i * 3 + n])), 3);
  sorted.setAttribute('position', pick(position)); sorted.setAttribute('normal', pick(normal));
  const mesh = kit.mesh(sorted, new THREE.MeshLambertMaterial({ color: 0xfff3d0, emissive: 0x4a3c1c, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, object); mesh.name = 'Shell left';
  kit.mesh(new THREE.CylinderGeometry(.62, .54, .09, 20), kit.matte(0xf4e4b4), 0, 0, 0, 1, 1, 1, object);
  const far = faces.map(face => face[1]).reverse(); // the distances, nearest first
  return { object, eat(amount) { const reach = amount * 1.75; let n = 0; while (n < far.length && far[n] < reach) n++; sorted.setDrawRange(0, (faces.length - n) * 3); } };
}

/** The sleeping baby: a pale curl with a black head; `wake` 0..1 opens its eyes and lets it stretch. */
export function createBaby(THREE, parent, kit) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, 'Baby Mila', 0, -.86, 0), R = .3;
  const skin = lambert(THREE, 0xeef4c8, { emissive: 0x3a3c20 }), parts = [];
  for (let i = 0; i < 9; i++) {
    const a = 1.1 + i / 9 * TAU * .74, part = addGroup(THREE, object, 'Baby part', Math.sin(a) * R, Math.cos(a) * R, 0), r = .15 - i * .007;
    mesh(round, skin, 0, 0, 0, r, r, r * 1.05, part);
    if (i % 2) for (const s of [-1, 1]) mesh(round, matte(0x6a6a50), Math.sin(a) * r * .75, Math.cos(a) * r * .75, s * r * .6, .018, .018, .018, part);
    parts.push({ part, a, i });
  }
  const head = addGroup(THREE, object, 'Baby head', Math.sin(.62) * R, Math.cos(.62) * R, .03), eyes = addGroup(THREE, head, 'Baby eyes', 0, .02, .15), lids = addGroup(THREE, head, 'Baby lids', 0, .02, .15);
  mesh(round, matte(0x2c2830), 0, 0, 0, .19, .18, .17, head);
  for (const s of [-1, 1]) {
    mesh(round, matte(0xffffff), s * .075, 0, .005, .062, .075, .035, eyes); mesh(round, matte(0x1c1820), s * .07, -.004, .035, .034, .046, .016, eyes); mesh(round, matte(0xffffff), s * .06, .018, .052, .012, .014, .006, eyes);
    mesh(new THREE.TorusGeometry(.045, .009, 4, 8, Math.PI).rotateZ(Math.PI), matte(0xffe8d0), s * .075, .01, .02, 1, 1, 1, lids); // asleep
    mesh(round, matte(0xff9a9a), s * .115, -.065, -.005, .026, .018, .014, head);
  }
  mesh(new THREE.TorusGeometry(.03, .008, 4, 8, Math.PI).rotateZ(Math.PI), matte(0xffd0c0), 0, -.06, .165, 1, 1, 1, head);
  let time = 0, wriggle = 0;
  const baby = {
    object, wake: 0,
    update(dt) {
      const w = smooth(baby.wake); time += dt; wriggle += dt * 3.2;
      object.rotation.z = .07 * Math.sin(time * 1.1) + .3 * w * Math.sin(wriggle * .5);
      for (const { part, a, i } of parts) { const r = R * (1 + .03 * Math.sin(time * 1.4) + .14 * w * Math.sin(wriggle - i * .7)); part.position.set(Math.sin(a) * r, Math.cos(a) * r, .05 * w * Math.sin(wriggle * .8 - i)); }
      head.rotation.set(.12 * Math.sin(time * 1.1) * (1 - w), .3 * w * Math.sin(wriggle * .6), -.2 + .16 * w * Math.sin(wriggle));
      const open = Math.max(.001, smooth(w * 3 - 1.2)) * (1 - .9 * smooth(1 - Math.abs((time % 2.9) - 2.7) / .12));
      eyes.scale.y = Math.max(.001, open); eyes.visible = w > .4; lids.visible = !eyes.visible;
    },
    reset() { time = wriggle = 0; baby.wake = 0; baby.update(0); },
  };
  baby.reset();
  return baby;
}

/**
 * The egg hangs from [x, y, z] in `parent`. `grown` 0..1 is how much of it is laid, `clear`
 * 0..1 makes the shell see-through, `glow` 0..1 warms it, `swing` turns it like a bell.
 */
export function createEgg(THREE, parent, kit, [x, y, z]) {
  const object = addGroup(THREE, parent, 'Mila the egg', x, y, z), swing = addGroup(THREE, object, 'Egg swing');
  const shellMaterial = new THREE.MeshLambertMaterial({ color: 0xfff3d0, emissive: 0xffd890, emissiveIntensity: .16, transparent: true });
  const shell = kit.mesh(shellShape(THREE), shellMaterial, 0, 0, 0, 1, 1, 1, swing); shell.name = 'Egg shell'; shell.renderOrder = 1;
  kit.mesh(new THREE.CylinderGeometry(.62, .54, .09, 20), kit.matte(0xf4e4b4), 0, 0, 0, 1, 1, 1, swing); // the drop of glue that holds it
  const baby = createBaby(THREE, swing, kit), hit = createHitBox(THREE, object, { radius: 1.15, y: -.95, name: 'Egg hit area' });
  let time = 0;
  const egg = {
    object, hit, baby, grown: 1, clear: 0, glow: 0, swing: 0,
    update(dt) {
      time += dt;
      // Before it is laid the egg is hidden as a whole, at its full size.
      object.visible = egg.grown > .004; object.scale.setScalar(object.visible ? egg.grown : 1);
      const clear = smooth(egg.clear), breath = .5 + .5 * Math.sin(time * 1.3);
      shellMaterial.opacity = 1 - .72 * clear; shellMaterial.emissiveIntensity = .14 + .06 * breath + .42 * smooth(egg.glow);
      baby.object.visible = clear > .01; baby.wake = clear; baby.update(dt);
      swing.rotation.z = .03 * Math.sin(time * 1.2) + egg.swing; swing.rotation.x = .022 * Math.sin(time * .9 + 1) + .3 * egg.swing;
    },
    reset() { time = 0; Object.assign(egg, { grown: 1, clear: 0, glow: 0, swing: 0 }); baby.reset(); egg.update(0); },
  };
  egg.reset();
  return egg;
}
