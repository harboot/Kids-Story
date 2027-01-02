import { addGroup } from '../../core/geometry.js';
import { bodice, cleanFace, headdress, skirt, strand, tailor } from '../../core/wardrobe.js';
import { plain } from './characters.js';
import { createFigure } from './figure.js';
const TAU = Math.PI * 2;

// Staff work along the paths, not within the parterres. All six are independently tappable.
export const ROYAL_STAFF = Object.freeze([
  { id: 'servant-1', role: 'servant', x: -2.15, z: 4.6, yaw: .2, skin: '#f0cbac', hair: 'bun', hairColor: '#704735', coat: 0x5f8f96, phase: 0 },
  { id: 'servant-2', role: 'servant', x: 2.10, z: -5.5, yaw: 0, skin: '#b78058', hair: 'bun', hairColor: '#382b28', coat: 0xc08a4a, phase: 2.4 },
  { id: 'gardener-1', role: 'gardener', x: 2.95, z: 3.7, yaw: Math.PI / 2, skin: '#d6a17c', hair: 'short', hairColor: '#694e39', coat: 0x6f9a5c, phase: .6 },
  { id: 'gardener-2', role: 'gardener', x: -2.95, z: -4.2, yaw: -Math.PI / 2, skin: '#a97751', hair: 'short', hairColor: '#4b3528', coat: 0xb8694e, phase: 2 },
  { id: 'guard-1', role: 'guard', x: -2.1, z: -8.8, yaw: .22, skin: '#dbb094', hair: 'short', hairColor: '#49382e', coat: 0x476678, phase: 1.1 },
  { id: 'guard-2', role: 'guard', x: 2.1, z: -8.8, yaw: -.22, skin: '#a97a59', hair: 'short', hairColor: '#292829', coat: 0x476678, phase: 2.8 },
].map(Object.freeze));
const hex = color => `#${color.toString(16).padStart(6, '0')}`;

/** A maid: a gown with a white apron and cap, and a basket of cut flowers. */
function servant(tools, { coat, hairColor }) {
  const { THREE, kit, joint, rig, k, head: s } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), white = 0xfbf3e4;
  const worn = skirt(tools, { color: coat, hem: white, top: .17, wide: .37, length: .76, pleats: 11, curve: .74, band: .05 });
  tailor(tools).on(worn.skirt, [[-.62, .33, .3, .012], [-.36, .27, .24, .012], [-.02, .19, .17, .012]], white, { from: -.75, to: .75, segments: 12, folds: 8, amp: .025 });
  bodice(tools, { color: coat, panel: white, neck: .17, cuff: white, band: white });
  mesh(round, matte(white), 0, .1 * s, -.045 * s, .13 * s, .1 * s, .115 * s, head); mesh(new THREE.TorusGeometry(.115 * s, .02 * s, 6, 20), matte(white), 0, .085 * s, .002 * s, 1, .92, 1, head).rotation.x = -.5;
  for (const q of [-1, 1]) strand(tools, head, [[q * .02, .13, .075], [q * .09, .1, .08], [q * .122, .03, .045], [q * .115, -.03, .03]].map(p => p.map(n => n * s)), .02 * s, matte(hairColor));
  cleanFace(tools, head);
  const basket = addGroup(THREE, rig.sockets.get('rightHand'), 'Woven flower basket', 0, -.04, .075), straw = matte(0xd0a66c);
  mesh(new THREE.CylinderGeometry(.2, .14, .26, 12), matte(0xa87742), 0, -.14, 0, 1, 1, .83, basket);
  for (const y of [-.22, -.16, -.1, -.055]) mesh(new THREE.TorusGeometry(.17 + y * .08, .022, 5, 14), straw, 0, y, 0, 1, 1, .84, basket).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.18, .022, 6, 16, Math.PI), matte(0x8b613c), 0, -.05, 0, 1, 1, 1, basket);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .045 * Math.sqrt(i); mesh(round, matte([0xe1798f, 0xf3d57e, 0xfbf3ea, 0xb48ad0][i % 4]), r * Math.sin(a), .0 + .02 * (i % 3), r * Math.cos(a) * .84, .05, .042, .05, basket); if (i % 2) mesh(round, matte(0x5f9a55), .15 * Math.sin(a), -.02, .12 * Math.cos(a), .05, .02, .03, basket).rotation.y = a; }
  return worn;
}
/** A gardener: a straw hat, rolled sleeves, a leather apron and a watering can. */
function gardener(tools, { coat }) {
  const { THREE, kit, joint, rig, k, head: s } = tools, { mesh, box, round, matte } = kit, head = headdress(THREE, joint, s), { on, part } = tailor(tools), straw = matte(0xe9c77e), band = matte(0x8a4a3c), hide = 0x9a6a44;
  const top = part('chest', 'top'), waist = part('spine', 'waist'); top.fit(coat, { grow: .01, high: .17 }); waist.fit(coat, { grow: .01 });
  on('hips', [[-.5, .23, .2, .01], [-.2, .215, .18, .01], [.13, .19, .155, .01]], hide, { from: -1, to: 1, segments: 12 }); waist.fit(hide, { grow: .018, from: -.8, to: .8, segments: 10 }); top.fit(hide, { grow: .019, high: .08, from: -.6, to: .6, segments: 10 }); on('hips', [[.07, .2, .165], [.125, .195, .16]], 0x6f4a30, { taper: false });
  for (const q of [-1, 1]) strand(tools, joint('chest'), [[q * .1, .07, .15], [q * .115, .17, .105], [q * .1, .215, 0], [q * .03, .05, -.14]].map(p => p.map(n => n * k)), .014 * k, matte(hide)); mesh(box, matte(0x7d5334), .0, -.18 * k, .2 * k, .17 * k, .11 * k, .03 * k, joint('hips'));
  for (const side of ['left', 'right']) on(`${side}Elbow`, [[-.06, .066, .068], [.0, .072, .074]], coat, { taper: false }); on('chest', [[.16, .1, .095], [.215, .085, .085]], 0xd9584a, { taper: false, folds: 6, amp: .06 });
  const hat = new THREE.CylinderGeometry(.29 * s / 1.18, .25 * s / 1.18, .022, 24), at = hat.attributes.position; for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) + .025 * Math.sin(Math.atan2(at.getX(i), at.getZ(i)) * 3) * Math.hypot(at.getX(i), at.getZ(i)) / .25); hat.computeVertexNormals();
  mesh(hat, straw, 0, .1 * s, 0, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.1 * s, .132 * s, .1 * s, 16), straw, 0, .15 * s, 0, 1, 1, 1, head); mesh(round, straw, 0, .195 * s, 0, .1 * s, .03 * s, .1 * s, head); mesh(new THREE.CylinderGeometry(.13 * s, .135 * s, .03 * s, 16), band, 0, .118 * s, 0, 1, 1, 1, head);
  cleanFace(tools, head, { lips: 0xb8685c });
  const can = addGroup(THREE, rig.sockets.get('rightHand'), 'Metal watering can', 0, -.1, .1), teal = matte(0x72a6a1), steel = matte(0xb4cdca);
  mesh(new THREE.CylinderGeometry(.11, .14, .23, 14), teal, 0, -.13, 0, 1, 1, 1, can); mesh(new THREE.TorusGeometry(.125, .012, 5, 18), steel, 0, -.07, 0, 1, 1, 1, can).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(.11, .016, 6, 16, Math.PI), steel, 0, -.04, 0, 1, 1, 1, can);
  mesh(new THREE.CylinderGeometry(.027, .048, .22, 8), steel, 0, -.105, .195, 1, 1, 1, can).rotation.x = Math.PI * .36; mesh(new THREE.CylinderGeometry(.062, .04, .035, 10), steel, 0, -.059, .295, 1, 1, 1, can).rotation.x = Math.PI * .36;
  return { spout: addGroup(THREE, can, 'Watering can spout', 0, -.057, .318) };
}
/** A palace guard: a wine tabard with a golden lily over mail, a plumed helmet and a shield. */
function guard(tools) {
  const { THREE, kit, joint, rig, k, head: s } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), { on, part } = tailor(tools), silver = matte(0xb9c6cc), dark = matte(0x7f929c), gold = matte(0xe9b94e), wine = 0x982f4e, chest = joint('chest');
  const top = part('chest', 'top'), waist = part('spine', 'waist'); top.fit(wine, { grow: .016, high: .19 }); waist.fit(wine, { grow: .016 });
  on('hips', [[-.34, .25, .215], [-.15, .225, .19], [.13, .196, .166]], wine, { folds: 9, amp: .05 }); on('hips', [[-.355, .253, .218], [-.315, .248, .213]], 0xe9b94e, { folds: 9, amp: .05, off: .004 }); on('hips', [[.06, .212, .18], [.12, .206, .175]], 0x6f4a30, { taper: false });
  { const [, y, z] = top.spot(.03, 0, .03); mesh(new THREE.OctahedronGeometry(.05 * k, 0), gold, 0, y, z, .8, 1.5, .35, chest); for (const q of [-1, 1]) mesh(new THREE.OctahedronGeometry(.036 * k, 0), gold, q * .045 * k, y - .005 * k, z, .7, 1.3, .35, chest).rotation.z = -q * .6; } mesh(round, gold, 0, .09 * k, .18 * k, .03 * k, .028 * k, .012 * k, joint('hips'));
  on('chest', [[.15, .15, .125], [.2, .115, .105], [.245, .092, .09]], 0x93a4ad, { taper: false });
  // A round open helmet with a brow band, cheek plates and a wine plume.
  mesh(new THREE.SphereGeometry(.148 * s, 20, 10, 0, TAU, 0, Math.PI / 2), silver, 0, .05 * s, -.012 * s, 1, 1.05, 1, head); mesh(new THREE.CylinderGeometry(.153 * s, .153 * s, .03 * s, 20), gold, 0, .055 * s, -.012 * s, 1, 1, 1, head); for (const q of [-1, 1]) mesh(round, silver, q * .137 * s, -.015 * s, -.01 * s, .02 * s, .075 * s, .05 * s, head);
  for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0xb84a66 : wine), 0, (.215 - .012 * i * i * .45) * s, (.05 - .045 * i) * s, .026 * s, .055 * s, .04 * s, head);
  for (const side of ['left', 'right']) { mesh(round, silver, 0, -.01 * k, 0, .1 * k, .09 * k, .1 * k, joint(`${side}Shoulder`)); mesh(round, dark, 0, -.06 * k, 0, .094 * k, .05 * k, .094 * k, joint(`${side}Shoulder`)); part(`${side}Elbow`, 'fore sleeve').fit(0xb9c6cc, { grow: .012 }); }
  cleanFace(tools, head, { lips: 0xa85f54 });
  const shield = addGroup(THREE, joint('leftElbow'), 'Royal shield', .025, -.1, .11), shape = new THREE.Shape(); shape.moveTo(-.2, .24); shape.lineTo(.2, .24); shape.lineTo(.19, -.05); shape.quadraticCurveTo(.16, -.18, 0, -.29); shape.quadraticCurveTo(-.16, -.18, -.19, -.05); shape.closePath();
  mesh(new THREE.ExtrudeGeometry(shape, { depth: .045, bevelEnabled: false, curveSegments: 3 }), gold, 0, 0, 0, 1, 1, 1, shield); mesh(new THREE.ShapeGeometry(shape, 3), matte(wine), 0, 0, .049, .82, .83, 1, shield); mesh(new THREE.OctahedronGeometry(.08), gold, 0, .04, .07, .8, 1.5, .3, shield); for (const q of [-1, 1]) mesh(new THREE.OctahedronGeometry(.05), gold, q * .07, .03, .065, .7, 1.3, .3, shield).rotation.z = -q * .6;
  return {};
}

const ROLES = Object.freeze({
  servant: { height: 1.69, preset: 'female', bottom: '#5b6f74', holds: true, dress: servant, reactions: [['wave', 'servant']],
    pose(turn) { turn('rightShoulder', -.3, 0, -.1); turn('rightElbow', -.75); } },
  gardener: { height: 1.73, preset: 'normal', bottom: '#8a765a', holds: true, dress: gardener, channels: ['pour'], reactions: [['pour', 'watering']],
    // Tip the can over the flower bed beside the path.
    pose(turn, { pour }) { turn('chest', .16 * pour); turn('head', .16 * pour); turn('rightShoulder', -.4 - .62 * pour, 0, -.08); turn('rightElbow', -.23 - .45 * pour); turn('rightWrist', .52 * pour); turn('leftShoulder', -.16 * pour); } },
  guard: { height: 1.82, preset: 'normal', bottom: '#45566a', dress: guard, channels: ['salute'], reactions: [['salute', 'salute']],
    pose(turn, { salute }, { time }) { turn('leftShoulder', -.3, 0, .1); turn('leftElbow', -.55); turn('head', 0, .17 * Math.sin(time * .64) * (1 - salute)); turn('rightShoulder', -1.4 * salute, 0, -.12 * salute); turn('rightElbow', -1.25 * salute); turn('chest', -.04 * salute); } },
});

function makeStaff(THREE, scene, kit, spec, index, sound, reducedMotion) {
  const { id, role, x, z, yaw, phase } = spec, kind = ROLES[role], walks = role === 'servant';
  const figure = createFigure(THREE, scene, kit, { ...kind, id, name: id, headSize: 1.18, skin: spec.skin, phase, hair: { style: spec.hair, color: spec.hairColor }, body: { handPose: role === 'guard' ? 'relaxed' : 'grip' },
    face: { preset: index % 2 ? 'oval' : 'round', expression: 'smile', eyeSize: 1.1, noseSize: .85 }, clothing: plain(hex(spec.coat), kind.bottom, '#654b3c', 'boots'), dress: tools => kind.dress(tools, spec) }, { x, z, yaw, sound });
  const { travel, gear, object } = figure, drops = role === 'gardener' ? new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.027, 0), kit.matte(0x9ad7e5), 19) : null;
  if (drops) { drops.name = `${id} watering droplets`; drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage); drops.frustumCulled = false; scene.add(drops); }
  const dummy = new THREE.Object3D(), from = new THREE.Vector3(), to = new THREE.Vector3(x + Math.sin(yaw) * .85, .4, z + Math.cos(yaw) * .85);
  let time = 0, stroll = phase, pace = 1;
  const way = t => ({ x: x + .34 * Math.sin(t * .63), z: z + 1.05 * Math.cos(t * .63), yaw: Math.atan2(.34 * Math.cos(t * .63), -1.05 * Math.sin(t * .63)) });
  const act = { ...figure, get busy() { return figure.busy; },
    /** What a film asks of them: { stop: 0..1 (a maid stands still), wave, yaw, look, bow }. */
    cue: null,
    update(dt) {
      const step = dt > 0 ? dt : 0, { cue } = act; time += step;
      if (walks) {
        const go = reducedMotion() || figure.busy || cue?.stop ? 0 : 1; pace += Math.max(-2 * step, Math.min(2 * step, go - pace)); stroll += step * pace;
        const at = way(stroll), turned = cue?.yaw === undefined ? 0 : 1 - pace;
        Object.assign(travel, { weight: 1, x: at.x, z: at.z, yaw: at.yaw + Math.atan2(Math.sin((cue?.yaw ?? 0) - at.yaw), Math.cos((cue?.yaw ?? 0) - at.yaw)) * turned, walk: pace });
      } else Object.assign(travel, { weight: 1, x, z, yaw });
      const pour = drops ? (reducedMotion() ? 0 : (.5 + .5 * Math.sin(time * 1.2 + phase)) * (1 - (cue?.wave ?? 0))) : 0;
      if (drops) travel.pour = pour;
      travel.wave = cue?.wave ?? 0; travel.look = cue?.look ?? 0; travel.bow = cue?.bow ?? 0; if (role === 'guard') travel.salute = cue?.salute ?? 0;
      figure.update(dt);
      if (!drops) return;
      const water = Math.max(pour, figure.busy ? 1 : 0); gear.spout.updateWorldMatrix(true, false); gear.spout.getWorldPosition(from);
      for (let i = 0; i < drops.count; i++) {
        const u = (time * 1.45 + i / drops.count) % 1; dummy.position.lerpVectors(from, to, u); dummy.position.y += .25 * Math.sin(Math.PI * u); dummy.position.x += .065 * Math.sin(i * 2.1) * u; dummy.position.z += .065 * Math.cos(i * 2.1) * u;
        dummy.scale.setScalar(water > .48 ? Math.min(1, (water - .48) * 3) : 0); dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
    },
    reset() { time = 0; stroll = phase; pace = reducedMotion() ? 0 : 1; act.cue = null; figure.reset(); act.update(0); },
  };
  act.reset();
  return act;
}
export function createRoyalStaff(THREE, scene, kit, { sound, reducedMotion = () => false }) {
  return ROYAL_STAFF.map((spec, i) => makeStaff(THREE, scene, kit, spec, i, sound, reducedMotion));
}
