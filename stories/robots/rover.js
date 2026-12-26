import { createHitBox } from '../../core/story-scene.js';
import { clamp01 } from './props.js';

// The Mars robot (original design): a white deck on six wire wheels, gold side boxes, a tall
// neck with a wide two-eyed head, a drill at the front and a rack for sample tubes. Front: +z.
export const ROVER = Object.freeze({ half: .95, back: 1.05, front: 1.25, drill: 1.15, up: .95, down: .36, wheel: .28 });
const WHITE = 0xeef0f6, SHADE = 0xc89428, RED = 0xe8383f, GOLD = 0xe2b33c, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, BLUE = 0x3f7ac8, TUBE = 0x8fe8d0;

export function createRover(THREE, parent, kit, { name = 'Rover', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  // The deck: a white chassis with rounded sides, a dark lid with seams and screws.
  s.box(WHITE, 0, .72, 0, 1.25, .3, 1.65); s.box(DARK, 0, .9, 0, 1.15, .06, 1.55);
  for (const x of [-.6, .6]) { s.pipe(STEEL, x, .87, 0, .035, .035, 1.6, 18).rotation.x = Math.PI / 2; for (const z of [-.8, .8]) s.orb(STEEL, x, .87, z, .045); }
  for (const x of [-.5, .5]) for (const z of [-.66, -.36, .2, .66]) s.pipe(STEEL, x, .934, z, .022, .022, .012, 12);
  for (const z of [-.45, .35]) s.box(BLACK, 0, .932, z, .9, .006, .016);
  // Gold side boxes with panels, rivets and little vents.
  for (const x of [-.63, .63]) {
    s.box(GOLD, x, .72, -.1, .04, .22, 1.1); for (const z of [-.5, -.1, .3]) s.box(SHADE, x * 1.035, .72, z, .01, .18, .04);
    for (const z of [-.62, -.36, -.23, .03, .16, .42]) for (const y of [.64, .8]) s.orb(STEEL, x * 1.037, y, z, .014, .018, .018);
    for (let i = 0; i < 3; i++) s.box(DARK, x, .66 + i * .06, .62, .012, .022, .2);
  }
  // Front and back: watching cameras, a bumper and the warm power pack with its fins.
  for (const x of [-.4, .4]) { s.box(DARK, x, .72, .835, .2, .12, .03); for (const dx of [-.045, .045]) { s.ring(STEEL, x + dx, .72, .856, .032, .009, 20); s.orb(BLACK, x + dx, .72, .853, .026, .026, .012); } }
  s.pipe(STEEL, 0, .58, .84, .028, .028, 1.1, 14).rotation.z = Math.PI / 2;
  s.pipe(DARK, 0, .8, -.93, .13, .13, .34, 28).rotation.x = -1.1; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; s.box(STEEL, Math.sin(a) * .15, .8 + Math.cos(a) * .07, -.93 + Math.cos(a) * .13, .016, .09, .2).rotation.set(-1.1, 0, -a); }
  s.box(GOLD, 0, 1.02, -.62, .5, .2, .28); for (let i = 0; i < 6; i++) s.box(DARK, -.2 + i * .08, 1.135, -.62, .03, .035, .3);
  // The dish antenna, the thin whip and the panel of cells.
  s.pipe(STEEL, -.42, 1.14, -.4, .03, .045, .4, 14); s.orb(STEEL, -.42, 1.36, -.4, .05);
  const dish = s.orb(WHITE, -.42, 1.43, -.4, .2, .045, .2); dish.rotation.set(.5, 0, .35);
  const rim = group(body, `${name} dish rim`, -.42, 1.43, -.4); rim.rotation.set(.5, 0, .35); shapes(rim).ring(GOLD, 0, .012, 0, .195, .014, 40).rotation.x = Math.PI / 2;
  s.pipe(STEEL, -.42, 1.52, -.36, .008, .008, .18, 8).rotation.set(.5, 0, .35); s.orb(GOLD, -.47, 1.6, -.31, .028);
  s.pipe(STEEL, .5, 1.2, -.68, .01, .012, .52, 8); s.orb(RED, .5, 1.47, -.68, .028);
  s.box(BLUE, .36, .945, -.18, .4, .02, .54); for (let i = -2; i <= 2; i++) s.box(STEEL, .36, .958, -.18 + i * .105, .4, .006, .008); for (const dx of [-.067, .067]) s.box(STEEL, .36 + dx, .963, -.18, .008, .006, .54);
  // The rocker legs with their joints, and six ribbed wheels.
  const leg = (x, from, to) => { const a = new THREE.Vector3(x, ...from), b = new THREE.Vector3(x, ...to), along = b.clone().sub(a); s.pipe(STEEL, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, .042, .042, along.length(), 16).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize()); };
  for (const x of [-.69, .69]) {
    leg(x, [.6, -.08], [.4, .76]); leg(x, [.6, -.08], [.46, -.4]); leg(x, [.46, -.4], [.28, -.72]); leg(x, [.46, -.4], [.28, .02]);
    for (const [y, z, r] of [[.6, -.08, .095], [.46, -.4, .065], [.4, .76, .06]]) { s.orb(DARK, x, y, z, r); s.orb(GOLD, x * 1.1, y, z, r * .35); }
    for (const [y, z] of [[.4, .76], [.28, -.72], [.28, .02]]) s.pipe(STEEL, x * 1.03, y === .4 ? .34 : y, z, .05, .05, .12, 16).rotation.z = Math.PI / 2;
  }
  const wheels = [];
  for (const x of [-.84, .84]) for (const z of [-.72, .02, .76]) {
    const wheel = group(object, `${name} wheel`, x, ROVER.wheel, z), w = shapes(wheel), out = Math.sign(x);
    w.pipe(DARK, 0, 0, 0, .255, .255, .2, 36).rotation.z = Math.PI / 2;
    for (const side of [-.1, .1]) w.ring(BLACK, side, 0, 0, .245, .022, 36).rotation.y = Math.PI / 2;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; w.box(BLACK, 0, Math.sin(a) * .262, Math.cos(a) * .262, .22, .035, .032).rotation.x = -a; }
    w.pipe(BLACK, out * .102, 0, 0, .19, .19, .012, 32).rotation.z = Math.PI / 2; w.ring(STEEL, out * .112, 0, 0, .17, .014, 36).rotation.y = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; w.box(GOLD, out * .115, Math.sin(a) * .09, Math.cos(a) * .09, .012, .03, .16).rotation.x = -a; }
    w.orb(STEEL, out * .118, 0, 0, .03, .065, .065); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; w.orb(BLACK, out * .146, Math.sin(a) * .035, Math.cos(a) * .035, .01); }
    wheels.push(wheel);
  }
  // The neck and the head with its two cameras.
  s.pipe(WHITE, .34, 1.35, .48, .05, .07, .84, 20); for (const y of [.95, 1.34, 1.72]) s.pipe(DARK, .34, y, .48, .078, .078, .05, 24);
  s.ring(BLACK, .34, 1.14, .41, .09, .012, 20, Math.PI).rotation.y = Math.PI / 2;
  const head = group(body, `${name} head`, .34, 1.88, .48), h = shapes(head);
  h.box(WHITE, 0, 0, 0, .56, .28, .26); for (const x of [-.28, .28]) h.pipe(WHITE, x, 0, 0, .14, .14, .258, 32).rotation.x = Math.PI / 2;
  for (const x of [-.425, .425]) { h.pipe(STEEL, x, 0, 0, .07, .07, .022, 24).rotation.z = Math.PI / 2; h.orb(DARK, x * 1.035, 0, 0, .012, .03, .03); }
  h.box(GOLD, 0, .16, .01, .68, .04, .32); h.box(BLACK, 0, -.01, .132, .56, .18, .012);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66d8ff }); glow.userData.recolors = true;
  for (const x of [-.17, .17]) { h.ring(STEEL, x, 0, .15, .074, .016, 32); h.ring(DARK, x, 0, .162, .055, .008, 32); mesh(kit.round, glow, x, 0, .15, .048, .048, .02, head).name = `${name} eye`; h.orb(WHITE, x - .017, .018, .171, .009, .009, .005); }
  h.orb(0xc05a3a, 0, .02, .14, .03); h.orb(RED, -.3, .2, .06, .022);
  // The drill arm: an arm out to the front, the drill slides down from it.
  s.pipe(STEEL, 0, .86, .97, .055, .055, .36, 20).rotation.x = Math.PI / 2; s.orb(DARK, 0, .86, .82, .095); s.orb(GOLD, 0, .95, .82, .035);
  for (const x of [-.075, .075]) s.pipe(BLACK, x, .83, .96, .014, .014, .34, 8).rotation.x = Math.PI / 2;
  s.pipe(DARK, 0, 1.02, ROVER.drill, .1, .1, .36, 32); for (const y of [.88, 1.16]) s.ring(STEEL, 0, y, ROVER.drill, .102, .012, 32).rotation.x = Math.PI / 2; s.orb(STEEL, 0, 1.2, ROVER.drill, .07, .035, .07);
  const drill = group(body, `${name} drill`, 0, ROVER.up, ROVER.drill), d = shapes(drill);
  d.pipe(STEEL, 0, .3, 0, .035, .035, .66, 8); d.pipe(GOLD, 0, .02, 0, .085, .085, .09, 14); d.cone(BLACK, 0, -.09, 0, .065, .15, 8).rotation.x = Math.PI;
  for (let i = 0; i < 3; i++) d.ring(STEEL, 0, -.04 - i * .035, 0, .055 - i * .012, .008, 12).rotation.x = Math.PI / 2;
  // The rack with tubes, and the one being stowed.
  s.box(DARK, -.34, .98, .15, .34, .12, .42); for (let i = 0; i < 2; i++) s.pipe(TUBE, -.42 + i * .16, 1.08, .02, .045, .045, .14, 10);
  const tube = group(body, `${name} sample`, 0, 1.2, ROVER.drill), t = shapes(tube); t.pipe(TUBE, 0, 0, 0, .05, .05, .24, 12); t.ball(0xc05a3a, 0, -.04, 0, .036); t.pipe(GOLD, 0, .14, 0, .055, .055, .04, 12);
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.25, y: .9, name: `${name} hit area` }) : null;
  let time = 0, spin = 0, turning = 0, angle = 0;
  const last = { x: 0, z: 0 };
  return {
    object, hit,
    /** `drilling` 0..1 lowers the drill, `stow` -1 (no tube) or 0..1 (from the drill to the rack), `look` turns the head, `flash` lights the eyes. */
    place(x, z, { yaw = 0, drilling = 0, stow = 1, look = 0, flash = 0 } = {}) {
      object.position.set(x, 0, z); object.rotation.y = yaw; head.rotation.y = look; glow.color.set(0x66d8ff).lerp(white, clamp01(flash));
      drill.position.y = ROVER.up - (ROVER.up - ROVER.down) * drilling; turning = drilling;
      const k = clamp01(stow); tube.visible = stow >= 0;
      tube.position.set(-.26 * k, 1.2 - .12 * k + .5 * Math.sin(Math.PI * k), ROVER.drill + (.02 - ROVER.drill) * k);
    },
    update(dt) {
      time += dt; const dx = object.position.x - last.x, dz = object.position.z - last.z; last.x = object.position.x; last.z = object.position.z;
      const forward = Math.sin(object.rotation.y) * dx + Math.cos(object.rotation.y) * dz;
      spin += Math.max(-.025, Math.min(.025, forward)); for (const wheel of wheels) wheel.rotation.x = spin / ROVER.wheel;
      angle += dt * 7 * turning; drill.rotation.y = angle;
    },
    reset() { time = spin = turning = angle = 0; last.x = object.position.x; last.z = object.position.z; },
  };
}
const white = { r: 1, g: 1, b: 1, isColor: true };
