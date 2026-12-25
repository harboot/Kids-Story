import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { lambert, shapesOf } from './props.js';

// The lander Eagle, our own simple design: a gold-wrapped lower stage on four legs and, on top,
// the silver cabin, open at the front so Neil and Buzz are seen at their window.
export const EAGLE = Object.freeze({ floor: 2, width: 4 });

export function createEagle(THREE, scene, kit) {
  const { mesh } = kit, object = addGroup(THREE, scene, 'Eagle'), body = addGroup(THREE, object, 'Eagle body'), { ball, box, pipe, cone } = shapesOf(THREE, kit)(body);
  const GOLD = 0xd8a030, FOIL = 0xf0bc48, TIN = 0xd4dce4, SHADE = 0xaab6c4, DARK = 0x3a4048, F = EAGLE.floor;
  box(GOLD, 0, 1.3, -.2, 3.4, 1.1, 2.8);
  for (let i = 0; i < 7; i++) box(FOIL, -1.44 + i * .48, 1.3 + .1 * (i % 2), 1.21, .42, .7 + .2 * ((i + 1) % 2), .04);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = pipe(TIN, sx * 2.05, .85, sz * 1.55 - .2, .08, .08, 1.9, 8); leg.rotation.set(-sz * .42, 0, sx * .5);
    pipe(SHADE, sx * 1.9, 1.35, sz * 1.3 - .2, .04, .04, 1.1, 6).rotation.z = sx * 1.1;
    pipe(FOIL, sx * 2.5, .08, sz * 1.95 - .2, .42, .5, .16, 14);
  }
  for (let y = .25; y < 1.8; y += .3) box(TIN, -1.95, y, 1.25, .5, .05, .05);
  for (const s of [-1, 1]) box(TIN, -1.95 + s * .25, 1, 1.25, .05, 1.8, .05);
  // The cabin: floor, back wall, sides and roof.
  box(DARK, 0, F - .08, -.1, EAGLE.width, .16, 2.4);
  box(TIN, 0, F + 1.35, -1.25, EAGLE.width, 2.7, .14); for (const s of [-1, 1]) { box(SHADE, s * 2, F + 1.35, -.45, .14, 2.7, 1.7); box(TIN, s * 1.98, F + 1.35, 1, .18, 2.7, .18); box(SHADE, s * 2.35, F + .9, -.6, .6, 1.6, 1.2); }
  box(TIN, 0, F + 2.78, -.1, 4.2, .18, 2.5); box(SHADE, 0, F + 2.6, 1.05, 3.9, .22, .1);
  for (let i = -1; i <= 1; i++) { box(0x1a2440, i * 1.1, F + 1.85, -1.16, .8, .6, .02); for (let k = 0; k < 5; k++) ball(0xfff4d8, i * 1.1 - .3 + k * .15, F + 1.7 + .08 * ((k * 3) % 4), -1.14, .018); }
  // The control desk, low enough to leave their faces free.
  box(SHADE, 0, F + .42, .95, 3.2, .26, .42); box(DARK, 0, F + .6, .95, 3, .1, .36);
  for (let i = 0; i < 14; i++) ball([0xd8452e, 0xffd23a, 0x5fd06a, 0x6ac4ff][i % 4], -1.35 + i * .2, F + .69, .95, .045);
  const needle = addGroup(THREE, body, 'Fuel needle', 1.45, F + .66, 1.2); mesh(new THREE.BoxGeometry(.05, .3, .04), lambert(THREE, 0xd8452e), 0, .13, 0, 1, 1, 1, needle);
  mesh(new THREE.CircleGeometry(.34, 20), lambert(THREE, 0xfff4dc), 1.45, F + .66, 1.175, 1, 1, 1, body);
  // Aerials and the dish on the roof.
  pipe(TIN, -1.2, F + 3.25, -.4, .03, .03, .8, 6); ball(0xd8452e, -1.2, F + 3.68, -.4, .08); cone(0xf4f6fa, 1.1, F + 3.2, -.5, .5, .24, 16).rotation.x = Math.PI + .5; pipe(SHADE, 1.1, F + 3.02, -.5, .04, .04, .4, 6); pipe(SHADE, 0, F + 3, -.3, .5, .6, .3, 14);
  pipe(DARK, 0, .62, -.2, .28, .52, .5, 14);
  const fire = addGroup(THREE, object, 'Eagle flames', 0, .4, -.2);
  for (const [tint, r, len] of [[0xffffff, .22, .7], [0xffd23a, .36, 1.2], [0xff9a3e, .52, 1.6]]) { const one = mesh(new THREE.ConeGeometry(r, len, 12, 1, true).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false }), 0, -len / 2, 0, 1, 1, 1, fire); one.name = 'Eagle flame'; }
  let time = 0;
  const eagle = {
    object, body, hit: createHitBox(THREE, object, { y: .8, radius: 1.6, name: 'Eagle hit area' }), fire: 0, fuel: 0,
    update(dt) { time += dt; fire.visible = eagle.fire > .03; fire.scale.set(eagle.fire, eagle.fire * (1 + .15 * Math.sin(time * 31)), eagle.fire); needle.rotation.z = .9 - 1.8 * eagle.fuel + .04 * Math.sin(time * 5); },
    reset() { time = 0; eagle.fire = eagle.fuel = 0; eagle.update(0); },
  };
  eagle.reset();
  return eagle;
}
