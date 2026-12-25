import { addGroup } from '../../core/geometry.js';
import { TAU, createInstances, shapesOf } from './props.js';

// What tooth brushing needs (scene 3): brushes, a tube of paste, a cup, a hand mirror and bubbles.

/** A toothbrush whose head is the origin. `hold(head, hand, size, paste)` lays it from the teeth to the hand. */
export function createToothbrush(THREE, parent, kit, name, tint) {
  const object = addGroup(THREE, parent, name), { box, ball, pipe } = shapesOf(THREE, kit)(object), across = new THREE.Vector3(1, 0, 0), way = new THREE.Vector3();
  box(tint, .1, 0, 0, .34, .1, .06); pipe(tint, .72, 0, 0, .04, .035, .92, 8).rotation.z = Math.PI / 2; ball(tint, 1.18, 0, 0, .055); for (const x of [.55, .68, .81]) ball(0xfffaf0, x, 0, .02, .035, .05, .045);
  for (let i = 0; i < 4; i++) box(i % 2 ? 0xffffff : 0xbfe8ff, -.02 + i * .08, 0, -.08, .07, .09, .11);
  const paste = addGroup(THREE, object, `${name} paste`); for (let i = 0; i < 4; i++) shapesOf(THREE, kit)(paste).ball(i % 2 ? 0xffffff : 0x7ae0d0, -.02 + i * .08, .01, -.15, .055, .055, .04);
  return {
    object,
    hold([hx, hy, hz], [x, y, z], size = 1, amount = 0) {
      object.visible = size > .02; object.position.set(hx, hy, hz); object.scale.setScalar(Math.max(.02, size)); object.quaternion.setFromUnitVectors(across, way.set(x - hx, y - hy, z - hz).normalize());
      paste.visible = amount > .02; paste.scale.setScalar(Math.max(.02, amount));
    },
  };
}

/** The tube of paste, the rinsing cup and the hand mirror, each with its middle at the origin. */
export function createTools(THREE, scene, kit) {
  const tool = (name, build) => { const object = addGroup(THREE, scene, name); object.rotation.order = 'YXZ'; build(shapesOf(THREE, kit)(object)); return object; };
  return {
    tube: tool('Toothpaste tube', ({ box, ball, pipe }) => { ball(0x7ae0d0, 0, 0, 0, .2, .32, .13); box(0x58b4d8, 0, .28, 0, .4, .12, .05); pipe(0xf2705a, 0, -.35, 0, .08, .09, .12, 10); ball(0xffffff, 0, .02, .1, .11, .12, .05); ball(0xffffff, -.04, -.08, .1, .04, .07, .04); ball(0xffffff, .04, -.08, .1, .04, .07, .04); }),
    cup: tool('Rinsing cup', ({ pipe }) => { pipe(0xffd24a, 0, 0, 0, .19, .15, .36, 14); pipe(0xf2705a, 0, .02, 0, .185, .175, .08, 14); pipe(0x9adcf0, 0, .175, 0, .165, .165, .02, 14); }),
    mirror: tool('Hand mirror', ({ pipe, box }) => { pipe(0xff8fb4, 0, 0, 0, .42, .42, .07, 24).rotation.x = Math.PI / 2; pipe(0xd4f2fc, 0, 0, -.03, .34, .34, .05, 24).rotation.x = Math.PI / 2; box(0xff8fb4, 0, -.62, 0, .12, .5, .08); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pipe(0xffd24a, Math.sin(a) * .42, Math.cos(a) * .42, 0, .045, .045, .09, 8).rotation.x = Math.PI / 2; } }),
  };
}

/** Soap bubbles that rise all over the room (`show(amount, dt)`), and one giant bubble (`giant`). */
export function createBubbles(THREE, scene, { count = 34 } = {}) {
  const skin = opacity => new THREE.MeshPhongMaterial({ color: 0xd8f4ff, specular: 0xffffff, shininess: 90, transparent: true, opacity, depthWrite: false });
  const small = createInstances(THREE, scene, 'Bubbles', new THREE.SphereGeometry(1, 12, 8), skin(.5), count), giant = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), skin(.3)); giant.name = 'Giant bubble'; giant.visible = false; scene.add(giant);
  let time = 0;
  return {
    giant,
    show(amount, dt) {
      time += dt; small.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) { const u = (time * (.09 + .02 * (i % 3)) + i / count) % 1, a = i * 2.4, r = 1.3 + 2.8 * ((i * 7) % count) / count; small.put(i, [Math.sin(a) * r + .2 * Math.sin(time + i), .3 + 4.6 * u, Math.cos(a) * r * .7 - 1.2], Math.max(.0001, (.09 + .13 * ((i * 5) % 7) / 7) * amount * Math.min(1, Math.sin(Math.PI * u) * 3))); }
    },
    reset() { time = 0; giant.visible = false; },
  };
}
