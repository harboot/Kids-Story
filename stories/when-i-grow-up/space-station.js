import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances, createReaction } from './ambient.js';
import { buildStationBack } from './station-back.js';

// The space station of scene 10 (its far sides are in station-back.js), all of it behind z = -3: on the left a big video screen that
// shows the two children on their roof at home, in the middle the round hatch, on the right a
// window with a crew mate and a plant, and a beam with solar wings on top. In front, on a boom,
// hangs the solar wing that the astronaut mends: five leaves that fold like paper.
export const STATION = Object.freeze({
  hatch: Object.freeze([.2, 1.95, -3.1]), hole: 1.35, screen: Object.freeze([-4.3, 1.95, -3.7, 3.4, 2.7]), // middle x, y, front z, width, height
  roof: .42, window: Object.freeze([4.5, 1.95, -3.7, 3, 2.7]), deck: .6, box: Object.freeze([1.7, 2.05, 1.3]), wing: Object.freeze({ x: 2, y: 0, z: 1.3, leaves: 5, width: .96, height: 1.5 }),
});

/** The height the camera must clear at (x, z): it stays in front of the station and off the wing. */
export function stationGround(x, z) {
  if (z < -2.2 && Math.abs(x) < 13) return 8;
  const { wing, box } = STATION; if (Math.abs(z - wing.z) < .7 && x > box[0] - .5 && x < wing.x + wing.leaves * wing.width + .4) return x < 2.3 ? 2.6 : 1;
  return -8; // open space
}

export function createStation(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, station = addGroup(THREE, scene, 'Space station'), S = STATION;
  const block = (color, x, y, z, w, h, d, parent = station) => mesh(box, matte(color), x, y, z, w, h, d, parent), ball = (color, x, y, z, a, b = a, c = a, parent = station) => mesh(round, matte(color), x, y, z, a, b, c, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 12, parent = station) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent), basic = color => new THREE.MeshBasicMaterial({ color });
  const white = 0xf2f5fa, pale = 0xd4dce8, grey = 0x9aa6b8, dark = 0x33405c, orange = 0xff8a4a, sun = 0xffd24a, blue = 0x3a68c8, red = 0xe8584a, teal = 0x3ac0b4, green = 0x5ab86a;
  const lamp = new THREE.MeshLambertMaterial({ color: 0xffe9a8, emissive: 0xffd060, emissiveIntensity: .1, flatShading: true });

  // Two rooms with an open front: thick walls, rounded ends, a frame; the hatch tunnel between them.
  for (const [[x, y, z, w, h], trim] of [[S.screen, teal], [S.window, orange]]) {
    const d = 2.2, zc = z - d / 2; for (const s of [-1, 1]) { block(white, x + s * (w / 2 + .2), y, zc, .4, h + .8, d); block(white, x, y + s * (h / 2 + .2), zc, w, .4, d); block(trim, x + s * (w / 2 + .06), y, z + .04, .14, h + .26, .14); block(trim, x, y + s * (h / 2 + .06), z + .04, w + .26, .14, .14); mesh(new THREE.CylinderGeometry(.42, .42, h + .8, 10), matte(pale), x + s * (w / 2 + .4), y, zc, 1, 1, 2.4, station); }
    block(pale, x, y, z - d - .1, w + .8, h + .8, .2); for (let i = 0; i < 4; i++) mesh(round, lamp, x - w / 2 + .3 + i * (w - .6) / 3, y + h / 2 + .24, z + .06, .1, .1, .07, station);
  }
  const [hx, hy, hz] = S.hatch; mesh(new THREE.CylinderGeometry(S.hole + .12, S.hole + .12, 3, 26, 1, true).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xfff0d0, emissive: 0x6a5a40, side: THREE.DoubleSide, flatShading: true }), hx, hy, hz - 1.5, 1, 1, 1, station); mesh(new THREE.CircleGeometry(S.hole + .1, 26), basic(0xffe6a8), hx, hy, hz - 2.95, 1, 1, 1, station);
  for (const [r, w, z, color] of [[S.hole + .22, .16, 0, orange], [S.hole + .3, .2, -.45, white], [S.hole + .3, .2, -1.2, pale], [S.hole + .3, .2, -2, white]]) mesh(new THREE.TorusGeometry(r, w, 8, 30), matte(color), hx, hy, hz + z, 1, 1, 1, station); for (let i = 0; i < 8; i++) mesh(round, lamp, hx + Math.sin(i * .785 + .39) * 1.58, hy + Math.cos(i * .785 + .39) * 1.58, hz + .14, .08, .08, .06, station); for (let i = 0; i < 5; i++) block(sun, hx - 1.15, hy - .7 + i * .35, hz - .9 - i * .02, .06, .05, .5);
  const door = addGroup(THREE, scene, 'Hatch door', hx + 1.42, hy, hz + .1); mesh(new THREE.CylinderGeometry(S.hole, S.hole, .16, 26).rotateX(Math.PI / 2), matte(white), -1.42, 0, 0, 1, 1, 1, door); mesh(new THREE.TorusGeometry(.95, .07, 6, 24), matte(orange), -1.42, 0, .1, 1, 1, 1, door); mesh(round, matte(0x8fd8f8), -1.42, .3, .09, .36, .36, .06, door); mesh(new THREE.TorusGeometry(.26, .04, 5, 14), matte(grey), -1.42, -.45, .16, 1, 1, 1, door); block(grey, -1.42, -.45, .15, .5, .05, .04, door);

  // The beam on top with four big solar wings, a dish and a little flag.
  block(grey, 0, 4.15, -4.9, 24, .22, .22); block(grey, 0, 4.55, -4.9, 24, .1, .1); for (let i = 0; i < 24; i++) block(grey, -11.5 + i, 4.35, -4.9, .07, .5, .07).rotation.z = i % 2 ? .8 : -.8; for (const x of [-4.3, .2, 4.5]) block(pale, x, 3.8, -4.9, .7, .7, .7);
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const y = 4.35 + v * 1.75; block(blue, s * 9.6, y, -4.9, 4.6, 2.5, .07); for (let i = 0; i < 7; i++) block(pale, s * 9.6 - 2.3 + i * .7667, y, -4.85, .05, 2.5, .05); for (let i = 0; i < 4; i++) block(pale, s * 9.6, y - 1.25 + i * .8333, -4.85, 4.6, .05, .05); block(0xf0b83a, s * 9.6, y, -4.945, 4.5, 2.4, .03); for (let i = 0; i < 4; i++) block(pale, s * 9.6 - 2.3 + i * 1.5333, y, -4.97, .07, 2.5, .05); for (let i = 0; i < 3; i++) block(pale, s * 9.6, y - 1.25 + i * 1.25, -4.97, 4.6, .07, .05); }
  buildStationBack(THREE, kit, station, lamp);
  mesh(new THREE.SphereGeometry(.75, 14, 5, 0, Math.PI * 2, 0, 1.15).rotateX(-1.1), new THREE.MeshLambertMaterial({ color: white, side: THREE.DoubleSide, flatShading: true }), -2.1, 5.1, -4.7, 1, 1, 1, station); tube(grey, -2.1, 4.8, -4.9, .05, .05, .9, 6); [red, sun, teal].forEach((color, i) => block(color, 6.9, 5.3 - i * .16, -4.7, .8, .16, .03)); tube(grey, 6.5, 5, -4.7, .025, .025, 1.2, 5);

  // On the screen: a roof at home on a starry night.
  const [sx, sy, sz, sw, sh] = S.screen, back = sz - 2.05, bottom = sy - sh / 2; mesh(box, basic(0x1c2c66), sx, sy, back, sw, sh, .04, station); mesh(box, basic(0x34509a), sx, bottom + .75, back + .03, sw, .7, .03, station); for (let i = 0; i < 26; i++) mesh(round, basic(0xfff2c0), sx - sw / 2 + .15 + (i * .618 % 1) * (sw - .3), bottom + 1.25 + (i * .377 % 1) * 1.35, back + .05, .018 + i % 3 * .009, .018 + i % 3 * .009, .01, station); mesh(round, basic(0xffeeb0), sx + 1.2, sy + .95, back + .06, .22, .22, .03, station);
  for (let i = 0; i < 6; i++) { const x = sx - 1.45 + i * .58, h = .5 + i * 3 % 4 * .13; block([0x4a5a94, 0x5a4a86, 0x3f6a94][i % 3], x, bottom + h / 2 + .3, back + .2, .46, h, .2); mesh(new THREE.ConeGeometry(.36, .26, 4).rotateY(Math.PI / 4), matte(0x8a4a5c), x, bottom + h + .42, back + .2, 1, 1, .5, station); for (const s of [-1, 1]) mesh(box, basic(0xffdc80), x + s * .1, bottom + h * .6 + .3, back + .31, .09, .11, .02, station); }
  for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) block((row + i) % 2 ? 0xd8604a : 0xc4503e, sx - sw / 2 + .19 + i * .378, S.roof - .06, sz - 1.5 + row * .32, .36, .1, .3); block(0xb04434, sx, bottom - .02, sz - .9, sw, .3, 1.7); block(0xa85a48, sx + 1.35, S.roof + .4, sz - 1.4, .42, .9, .4); block(0xf0dcc8, sx + 1.35, S.roof + .88, sz - 1.4, .5, .1, .48);
  const live = mesh(round, new THREE.MeshLambertMaterial({ color: red, emissive: 0xff2a1a, emissiveIntensity: .5 }), sx - sw / 2 + .2, sy + sh / 2 + .24, sz + .14, .12, .12, .08, station); live.name = 'Live lamp';

  // Behind the window: shelves, a round lamp, the deck; the plant in its pot.
  const [wx, wy, wz, ww, wh] = S.window; mesh(box, basic(0xfff0d0), wx, wy, wz - 2.05, ww, wh, .04, station); block(0xe8b888, wx, S.deck - .05, wz - 1, ww, .1, 2); for (let i = 0; i < 3; i++) { block(pale, wx - .9 + i * .9, wy + .75, wz - 1.85, .7, .5, .3); block([teal, sun, orange][i], wx - .9 + i * .9, wy + .75, wz - 1.68, .5, .08, .04); } mesh(round, lamp, wx, wy + 1.25, wz - 1, .5, .1, .3, station);
  const pane = mesh(box, new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .13, depthWrite: false }), wx, wy, wz, ww, wh, .02, scene); pane.name = 'Window glass';
  const plant = addGroup(THREE, scene, 'Space plant', wx + .85, S.deck, wz - .75); tube(orange, 0, .2, 0, .3, .22, .4, 10, plant); tube(0x6a4a3a, 0, .41, 0, .27, .27, .03, 10, plant); const stem = addGroup(THREE, plant, 'Plant stem', 0, .4, 0); tube(green, 0, .45, 0, .035, .05, .95, 6, stem); for (let i = 0; i < 6; i++) { const leaf = ball(i % 2 ? green : 0x7ad07a, Math.sin(i * 2.4) * .2, .2 + i * .12, Math.cos(i * 2.4) * .2, .2, .05, .11, stem); leaf.rotation.set(0, i * 2.4 - Math.PI / 2, .4, 'YXZ'); }
  const flower = addGroup(THREE, stem, 'Plant flower', 0, .98, .03); for (let i = 0; i < 6; i++) ball(0xff8ab8, Math.sin(i * 1.047) * .14, Math.cos(i * 1.047) * .14, 0, .1, .1, .05, flower); ball(sun, 0, 0, .04, .09, .09, .06, flower);

  // The robot arm on the roof.
  const arm = addGroup(THREE, scene, 'Robot arm', 2.3, 4.2, -4.1), upper = addGroup(THREE, arm, 'Arm upper', 0, .3, 0), lower = addGroup(THREE, upper, 'Arm lower', 0, 1.5, 0), grip = addGroup(THREE, lower, 'Arm hand', 0, 1.2, 0); tube(grey, 0, .1, 0, .3, .36, .36, 12, arm); ball(orange, 0, .3, 0, .24, .24, .24, arm); block(white, 0, .75, 0, .2, 1.4, .2, upper); block(teal, 0, .75, .11, .1, 1, .02, upper); ball(orange, 0, 0, 0, .2, .2, .2, lower); block(white, 0, .6, 0, .16, 1.1, .16, lower); ball(orange, 0, 0, 0, .16, .16, .16, grip);
  const fingers = [-1, 1].map(s => { const finger = addGroup(THREE, grip, 'Arm finger', s * .08, .08, 0); block(grey, s * .08, .16, 0, .07, .34, .12, finger); block(grey, s * .03, .33, 0, .14, .07, .12, finger); return finger; });

  // The boom, the box that needs mending and the folding wing.
  const [bx, by, bz] = S.box, W = S.wing; block(grey, bx + .1, -.35, (bz - 4) / 2, .14, .14, bz + 4); block(grey, bx + .1, .85, bz, .13, 2.5, .13); block(pale, bx, by, bz, .5, .6, .42); block(orange, bx, by + .33, bz, .56, .08, .48); block(dark, bx - .26, by, bz, .03, .42, .3); for (let i = 0; i < 3; i++) block([red, sun, teal][i], bx - .285, by + .12 - i * .12, bz, .03, .05, .2); const signal = mesh(round, new THREE.MeshLambertMaterial({ color: 0xff6a4a, emissive: 0xff3a1a, emissiveIntensity: .6 }), bx, by + .46, bz, .11, .11, .11, station); signal.name = 'Signal lamp';
  const wing = addGroup(THREE, scene, 'Solar wing', W.x, W.y, W.z), leaves = []; let parent = wing; for (let i = 0; i < W.leaves; i++) { const leaf = addGroup(THREE, parent, 'Wing leaf', i ? W.width : 0, 0, 0); block(0x4a8af0, W.width / 2, 0, 0, W.width - .04, W.height, .05, leaf); for (const side of [-1, 1]) { for (const y of [-.74, -.25, .25, .74]) block(pale, W.width / 2, y, side * .03, W.width - .04, .035, .02, leaf); for (const x of [.03, W.width / 2, W.width - .03]) block(pale, x, 0, side * .03, .03, W.height, .02, leaf); } leaves.push(leaf); parent = leaf; }

  const cord = createInstances(THREE, scene, 'Safety cord', new THREE.IcosahedronGeometry(.05, 0), matte(orange), 64), matrix = new THREE.Matrix4();
  const taps = { 'solar-wing': createReaction(() => sound('wing'), { duration: 3 }), 'robot-arm': createReaction(() => sound('robot')), 'space-plant': createReaction(() => sound('sprout')), station: createReaction(() => sound('hatch')) }, red1 = new THREE.Color(0xff6a4a), green1 = new THREE.Color(0x6af08a);
  const target = (id, object, radius, y, x = 0) => { const hit = createHitBox(THREE, object, { radius, y, name: `${object.name} hit area` }); hit.position.x = x; return { id, object, hit, onTap: taps[id].onTap }; };
  let time = 0;
  const place = {
    /** Driven by the scene: hatch 0 shut..1 open, wing 0 folded..1 spread, power of the lamps 0..1. */
    hatch: 1, wing: 1, power: 1,
    targets: [target('solar-wing', wing, 1.3, 0, 2.4), target('robot-arm', arm, 1.3, 1.4), target('space-plant', plant, .8, .75), { id: 'station', object: station, onTap: taps.station.onTap }],
    /** The safety cord from the hatch to the astronaut's back [x, y, z]. */
    tie(x, y, z) { const x0 = hx - .8, y0 = hy - 1, z0 = hz - .2, far = Math.hypot(x - x0, y - y0, z - z0), slack = Math.max(.15, 1.5 - far * .16); for (let i = 0; i < 64; i++) { const u = i / 63, bow = Math.sin(u * Math.PI); cord.setMatrixAt(i, matrix.makeTranslation(x0 + (x - x0) * u - bow * slack * .7 + .1 * bow * Math.sin(time * .8 + u * 5), y0 + (y - y0) * u - bow * slack * .55 + .12 * bow * Math.sin(time * .9 + u * 7), z0 + (z - z0) * u)); } cord.instanceMatrix.needsUpdate = true; },
    update(dt) {
      const k = Object.fromEntries(Object.entries(taps).map(([id, tap]) => [id, tap.step(dt)])); time += dt;
      door.rotation.y = 1.65 * place.hatch; const fold = 1.46 * (1 - place.wing) + .5 * smooth(k['solar-wing']) * place.wing; leaves.forEach((leaf, i) => { leaf.rotation.y = i ? (i % 2 ? 2 : -2) * fold : -fold; }); wing.rotation.x = -.12;
      lamp.emissiveIntensity = .1 + .8 * place.power + .7 * k.station * (.5 - .5 * Math.cos(time * 6)); signal.material.color.copy(red1).lerp(green1, place.power); signal.material.emissive.copy(signal.material.color); signal.material.emissiveIntensity = .35 + .25 * Math.sin(time * 3); live.material.emissiveIntensity = .5 + .35 * Math.sin(time * 2.4);
      const w = k['robot-arm']; arm.rotation.y = .35 * Math.sin(time * .4); upper.rotation.z = -.45 + .12 * Math.sin(time * .5) + .25 * w; lower.rotation.z = 1.1 + .2 * Math.sin(time * .6) - .7 * w + .4 * w * Math.sin(time * 3.6); fingers.forEach((finger, i) => { finger.rotation.z = (i ? -1 : 1) * (.15 + .25 * Math.sin(time * (1 + .2)) + .2 * w); });
      const g = k['space-plant']; stem.scale.setScalar(1 + .22 * g); stem.rotation.z = .06 * Math.sin(time * 1.1) + .14 * g * Math.sin(time * 4); flower.scale.setScalar(.75 + .7 * g); flower.rotation.z = .8 * g;
    },
    reset() { for (const tap of Object.values(taps)) tap.reset(); time = 0; Object.assign(place, { hatch: 1, wing: 1, power: 1 }); place.update(0); },
  };
  place.reset();
  return place;
}
