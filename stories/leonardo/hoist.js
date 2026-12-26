import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { DOME } from './piazza.js';
import { TAU, createPropSet, createReaction, lerp, shapesOf } from './props.js';

export const HOIST_PLACES = Object.freeze({
  ball: Object.freeze([0, -8.4]), winch: Object.freeze([-3.6, -3.6]), gears: Object.freeze([3.4, -3.2]), bell: Object.freeze([8, -11]),
  pigeon: Object.freeze([-4, 1]), arm: 13.8,
});
const INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x6a4428, ROPE = 0xd8b060;

/**
 * The golden ball, the crane on the lantern that lifts it and the winch below. `rise`
 * 0..1 takes the ball from the square up past the dome and across onto the lantern.
 * `turn` is how far the winch has wound.
 */
export function createHoist(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = HOIST_PLACES, [bx, bz] = P.ball;
  // The crane: a mast beside the lantern and a long arm out over the square.
  const crane = addGroup(THREE, scene, 'Crane'), c = own(crane), back = DOME.z - 1;
  c.pipe(DARK, 1.5, 11.5, back, .16, .2, 5, 7); c.box(WOOD, .2, P.arm + .2, back, 3, .26, .26); c.box(WOOD, 0, P.arm + .2, (back + bz) / 2, .26, .26, bz - back + .8);
  c.box(DARK, 1, 12.9, back, .16, 2.2, .16).rotation.z = .9;
  const line = (from, to) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), way = b.clone().sub(a); const rope = c.pipe(ROPE, ...a.add(b).multiplyScalar(.5).toArray(), .03, .03, way.length(), 5); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()); };
  line([P.winch[0], 1.3, P.winch[1]], [0, P.arm + .2, bz]);
  const craneReact = createReaction(() => sound('creak'));
  const pulley = addGroup(THREE, scene, 'Pulley', bx, P.arm, bz), u = own(pulley); u.pipe(DARK, 0, 0, 0, .42, .42, .2, 12).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) u.box(ROPE, 0, 0, .12, .7, .07, .04).rotation.z = i * Math.PI / 4;
  const craneHit = createHitBox(THREE, pulley, { radius: 1.1, y: 0, name: 'Crane hit area' });
  // The rope that carries the ball: a group one unit long, hanging down, stretched.
  const hanger = addGroup(THREE, scene, 'Ball rope'); own(hanger).pipe(ROPE, 0, -.5, 0, .045, .045, 1, 6);
  // The ball itself, in bands of gold.
  const ball = addGroup(THREE, scene, 'Golden ball'), shine = addGroup(THREE, ball, 'Ball skin'), s = own(shine);
  s.ball(0xffc83a, 0, 0, 0, 1.15); s.pipe(0xffe27a, 0, 0, 0, 1.17, 1.17, .12, 20); for (const y of [-.62, .62]) s.pipe(0xd89a2a, 0, y, 0, .98, .98, .07, 20); s.ball(0xfff6c8, .5, .5, .9, .16, .24, .1); s.pipe(0xd89a2a, 0, 1.22, 0, .14, .2, .2, 8);
  const ballReact = createReaction(() => sound('magic'));
  const ballHit = createHitBox(THREE, ball, { radius: 1.3, y: 0, name: 'Golden ball hit area' });
  // The winch: a drum with long push bars.
  const winch = addGroup(THREE, scene, 'Winch', P.winch[0], 0, P.winch[1]), w = own(winch);
  w.pipe(DARK, 0, .1, 0, .8, .9, .2, 12);
  const drum = addGroup(THREE, winch, 'Winch drum'), d = own(drum);
  d.pipe(WOOD, 0, .9, 0, .42, .5, 1.4, 10); for (const y of [.55, .75, .95, 1.15]) d.pipe(ROPE, 0, y, 0, .5, .5, .13, 10); d.pipe(DARK, 0, 1.68, 0, .56, .56, .18, 10);
  for (let i = 0; i < 2; i++) d.box(DARK, 0, 1.45, 0, 2.3, .12, .12).rotation.y = i * Math.PI / 2;

  const state = { rise: 1, turn: 0 };
  let time = 0, spin = 0;
  const at = { x: 0, y: 0, z: 0 };
  function place(rise) {
    const up = Math.min(1, rise / .76), across = Math.max(0, Math.min(1, (rise - .76) / .24)), k = across * across * (3 - 2 * across);
    at.x = bx; at.y = lerp(1.2, P.arm - 1.8, up) - k * (P.arm - 1.8 - (DOME.top + 1.15)); at.z = lerp(bz, DOME.z, k);
    return at;
  }
  const hoist = {
    state, place,
    targets: [
      { id: 'ball', object: ball, hit: ballHit, onTap: ballReact.onTap },
      { id: 'crane', object: pulley, hit: craneHit, onTap: craneReact.onTap },
    ],
    update(dt) {
      time += dt;
      const lit = ballReact.step(dt), shake = craneReact.step(dt), p = place(state.rise), resting = state.rise >= .999;
      ball.position.set(p.x + (resting ? 0 : .06 * Math.sin(time * 1.7)), p.y, p.z);
      spin += dt * 3 * lit; shine.rotation.y = spin; shine.scale.setScalar(1 + .12 * lit);
      pulley.position.set(bx, P.arm, resting ? bz : p.z); pulley.rotation.z = state.turn + .7 * shake * Math.sin(time * 6);
      drum.rotation.y = state.turn;
      hanger.visible = !resting;
      hanger.position.set(ball.position.x, P.arm, p.z); hanger.scale.y = Math.max(.01, P.arm - p.y - 1.2);
    },
    reset() { craneReact.reset(); ballReact.reset(); time = spin = 0; state.rise = 1; state.turn = 0; hoist.update(0); },
  };
  hoist.update(0);
  return hoist;
}

/** What else can be tapped in the square: the gear wheels, the bell and a pigeon. */
export function createSquareFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = HOIST_PLACES, set = createPropSet(THREE, scene, sound);
  const loose = (parent, name, x, y, z) => addGroup(THREE, parent, name, x, y, z);
  const state = { wind: 0, ring: 0 }; // set by the scene

  set.prop('gears', 'Gear wheels', P.gears, -.35, { y: 1.3, radius: 1.2 }, 'creak', object => {
    const { box, pipe } = own(object); box(DARK, 0, .12, 0, 2.4, .24, .8); for (const x of [-.55, .7]) box(DARK, x, .75, -.2, .16, 1.4, .16);
    const wheels = [[-.55, 1.35, .75, 14, 1], [.7, 1.05, .45, 9, -1.65]].map(([x, y, r, teeth, speed]) => {
      const wheel = loose(object, 'Gear', x, y, 0), g = own(wheel);
      g.pipe(WOOD, 0, 0, 0, r, r, .18, 18).rotation.x = Math.PI / 2; g.pipe(DARK, 0, 0, .12, .12, .12, .1, 8).rotation.x = Math.PI / 2;
      for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU; g.box(DARK, Math.cos(a) * r, Math.sin(a) * r, 0, .2, .13, .16).rotation.z = a; }
      for (let i = 0; i < 2; i++) g.box(DARK, 0, 0, .1, r * 1.8, .09, .04).rotation.z = i * Math.PI / 2;
      return { wheel, speed };
    });
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * 2.4 * Math.max(k, state.wind); for (const { wheel, speed } of wheels) wheel.rotation.z = turn * speed; };
  });

  set.prop('bell', 'Tower bell', P.bell, 0, { y: 7.9, radius: 1.2 }, 'chime', object => {
    const bell = loose(object, 'Bronze bell', 0, 8.5, 0), b = own(bell); b.pipe(0xc8903a, 0, -.6, 0, .25, .55, .8, 12); b.ball(0xc8903a, 0, -.2, 0, .27, .2, .27); b.ball(DARK, 0, -1.08, 0, .13);
    return (k, t, phase) => { bell.rotation.z = .5 * Math.max(k, state.ring) * Math.sin(phase * .8 + state.ring * t * 5); };
  });

  set.prop('pigeon', 'Pigeon', P.pigeon, .5, { y: .3, radius: .8 }, 'flutter', object => {
    const bird = loose(object, 'Pigeon body', 0, 0, 0), b = own(bird); b.ball(0x9aa4b8, 0, .28, 0, .22, .2, .34); b.ball(0x8a94a8, 0, .56, .22, .15); b.ball(0x5aa88a, 0, .43, .2, .13, .11, .11); b.cone(0xffb52e, 0, .54, .39, .035, .11, 5).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { b.ball(INK, s * .11, .6, .3, .027); b.pipe(0xd8603a, s * .08, .06, 0, .018, .018, .12, 4); }
    const wings = [-1, 1].map(s => { const wing = loose(bird, 'Pigeon wing', s * .18, .35, 0); own(wing).ball(0x7a849a, s * .18, 0, -.04, .22, .035, .15); return { wing, s }; });
    return (k, t, phase) => { bird.position.y = 1.4 * k; bird.rotation.y = .5 * Math.sin(t * .5); for (const { wing, s } of wings) wing.rotation.z = s * (-.9 * (1 - k) + .65 * k * Math.sin(phase * 1.3)); };
  });

  return {
    state, targets: set.targets,
    update(dt) { set.update(dt); },
    reset() { state.wind = state.ring = 0; set.reset(); },
  };
}
