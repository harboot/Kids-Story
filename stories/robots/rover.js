import { createHitBox } from '../../core/story-scene.js';
import { clamp01 } from './props.js';

// The Mars robot (original design): a white deck on six wire wheels, gold side boxes, a tall
// neck with a wide two-eyed head, a drill at the front and a rack for sample tubes. Front: +z.
export const ROVER = Object.freeze({ half: .95, back: 1.05, front: 1.25, drill: 1.15, up: .95, down: .36, wheel: .28 });
const WHITE = 0xeef0f6, GOLD = 0xe2b33c, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, BLUE = 0x3f7ac8, TUBE = 0x8fe8d0;

export function createRover(THREE, parent, kit, { name = 'Rover', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  s.box(WHITE, 0, .72, 0, 1.25, .3, 1.65); s.box(DARK, 0, .9, 0, 1.15, .06, 1.55); for (const x of [-.63, .63]) { s.box(GOLD, x, .72, -.1, .04, .22, 1.1); for (const z of [-.5, -.1, .3]) s.box(0xc89428, x * 1.035, .72, z, .01, .18, .04); }
  s.box(GOLD, 0, 1.02, -.7, .5, .26, .34); for (let i = 0; i < 6; i++) s.box(DARK, -.2 + i * .08, 1.16, -.7, .03, .04, .36);
  s.pipe(STEEL, -.42, 1.28, -.55, .015, .015, .7, 6); s.ring(GOLD, -.42, 1.68, -.55, .1, .022, 20); s.box(BLUE, .38, .945, -.25, .36, .02, .5); for (let i = -1; i <= 1; i++) s.box(STEEL, .38, .958, -.25 + i * .15, .36, .006, .012);
  // Side struts and six wheels with hubs and treads.
  for (const x of [-.72, .72]) { s.box(STEEL, x, .5, .35, .07, .08, .92).rotation.x = .22; s.box(STEEL, x, .48, -.42, .07, .08, .72).rotation.x = -.28; s.ball(DARK, x, .6, -.08, .09); }
  const wheels = [];
  for (const x of [-.84, .84]) for (const z of [-.72, .02, .76]) {
    const wheel = group(object, `${name} wheel`, x, ROVER.wheel, z), w = shapes(wheel);
    w.pipe(DARK, 0, 0, 0, .27, .27, .22, 20).rotation.z = Math.PI / 2; w.pipe(STEEL, Math.sign(x) * .115, 0, 0, .13, .13, .03, 14).rotation.z = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; w.box(BLACK, 0, Math.sin(a) * .265, Math.cos(a) * .265, .24, .045, .045).rotation.x = -a; }
    for (let i = 0; i < 3; i++) w.box(GOLD, Math.sign(x) * .135, 0, 0, .012, .24, .03).rotation.x = i / 3 * Math.PI;
    wheels.push(wheel);
  }
  // The neck and the head with its two cameras.
  s.pipe(WHITE, .34, 1.35, .48, .055, .07, .84, 10);
  const head = group(body, `${name} head`, .34, 1.88, .48), h = shapes(head);
  h.box(WHITE, 0, 0, 0, .62, .28, .26); h.box(GOLD, 0, .16, 0, .66, .05, .3); h.box(BLACK, 0, -.01, .132, .56, .18, .012);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66d8ff }); glow.userData.recolors = true;
  for (const x of [-.17, .17]) { h.ring(STEEL, x, 0, .15, .07, .018, 18); mesh(kit.round, glow, x, 0, .15, .048, .048, .02, head).name = `${name} eye`; }
  h.ball(0xc05a3a, 0, .02, .14, .03);
  // The drill arm: an arm out to the front, the drill slides down from it.
  s.box(STEEL, 0, .86, .96, .12, .09, .36); s.pipe(DARK, 0, 1.02, ROVER.drill, .1, .1, .36, 14);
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
