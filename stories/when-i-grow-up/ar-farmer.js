// Scene 8 in AR: the farmer and her vegetable bed, without a tractor (user, 2026-12-23).
// She plants three seeds, waters them and waits; carrot, cabbage and pumpkin grow; she pulls
// up one after the other, lifts it high and throws it into the crate. Then it all starts
// again. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createArmReach, createBonePointer } from './ar-bones.js';
import { LOOKS } from './cast.js';
import { createSpray } from './crops.js';
import { createPerson } from './people.js';

export const AR_FARMER_HEIGHT = .75; // meters
export const AR_FARMER_CYCLE = 54; // seconds until she plants again
const SOW = 2.3, POUR = 2; // seconds for one seed, for one plant to water
/** When she starts at each plant (in the order she comes by), and the steps between. */
export const AR_FARMER_STEPS = Object.freeze({ hello: [.5, 3.7], sow: Object.freeze([4, 7.3, 10.6]), water: Object.freeze([13.3, 16.3, 19.3]),
  wait: [22.8, 29.4], grow: [23, 29], glad: [29.2, 31.8], harvest: Object.freeze([33, 38.7, 44.4]), cheer: [49.3, 52] });
const S = AR_FARMER_STEPS;
// In the scene's units (she is 2.1 tall): the plants before her, the bed's top, the crate beside it.
export const AR_BED = Object.freeze({ plants: Object.freeze([.85, 0, -.85]), z: 1.08, top: .18, crate: Object.freeze([1.95, 1.0]) });
const [P0, P1, P2] = AR_BED.plants;
// Her way along the bed: [from, to] in seconds and where she goes.
const WAYS = [[6.3, 7.3, P1], [9.6, 10.6, P2], [15.3, 16.3, P1], [18.3, 19.3, P0], [21.5, 22.5, P1], [32, 33, P0], [37.7, 38.7, P1], [43.4, 44.4, P2], [52, 53.8, P0]];
const HANDS_UP = [1.88, .56]; // y and z of her hands when she holds the harvest high
const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, k) => a + (b - a) * k;

/** The three vegetables. The origin is where the plant meets the soil; `grip` is how high the lifted one is held, `wide` how far apart the hands are, `lay` its turn. */
function createVegetables(THREE, parent, kit) {
  const { mesh, round, matte } = kit, green = matte(0x4fae48), light = matte(0x8ad05a);
  const leaf = new THREE.ConeGeometry(.07, .5, 6).translate(0, .25, 0);
  const plant = (name, spec, build) => {
    const object = addGroup(THREE, parent, `AR ${name}`), leaves = addGroup(THREE, object, `AR ${name} leaves`), food = addGroup(THREE, object, `AR ${name} food`);
    build(leaves, food);
    return { object, leaves, food, name, ...spec };
  };
  return [
    plant('carrot', { grip: -.34, wide: .22, lay: 1.45, root: .8 }, (leaves, food) => {
      for (const [x, z, lean] of [[-.07, 0, .35], [.07, 0, -.35], [0, .05, 0], [0, -.05, .1]]) mesh(leaf, z ? light : green, x, 0, z, 1, 1, 1, leaves).rotation.z = lean;
      mesh(new THREE.ConeGeometry(.17, .8, 10).rotateX(Math.PI).translate(0, -.36, 0), matte(0xff8a2a), 0, 0, 0, 1, 1, 1, food);
      for (const y of [-.12, -.28, -.42]) mesh(new THREE.TorusGeometry(.17 * (1 + y / .85), .008, 4, 12).rotateX(Math.PI / 2), matte(0xe0701a), 0, y, 0, 1, 1, 1, food);
    }),
    plant('cabbage', { grip: .1, wide: .27, lay: 0, root: 0 }, (leaves, food) => {
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, one = addGroup(THREE, leaves, 'Cabbage leaf', 0, 0, 0, a); mesh(round, i % 2 ? green : light, 0, .13, .22, .2, .05, .2, one).rotation.x = -.6; }
      mesh(round, matte(0xa8e078), 0, .24, 0, .27, .25, .27, food);
    }),
    plant('pumpkin', { grip: .1, wide: .33, lay: 0, root: 0 }, (leaves, food) => {
      for (const [x, z, material] of [[-.3, .06, green], [.3, -.04, light], [.05, .3, green]]) mesh(round, material, x, .08, z, .2, .05, .18, leaves);
      const orange = matte(0xf28a2a);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(round, orange, Math.sin(a) * .15, .25, Math.cos(a) * .15, .19, .25, .19, food); }
      mesh(new THREE.CylinderGeometry(.03, .05, .16, 6), matte(0x5a8a3a), 0, .53, 0, 1, 1, 1, food).rotation.z = -.2;
    }),
  ];
}

export function createFarmerAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Farmer';
  const figure = addGroup(THREE, object, 'AR vegetable garden', 0, 0, 0); // the scene's units, the feet at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true }), { mesh, box, round, matte } = kit;

  // The bed: dark soil in a wooden frame, a little mound for each plant.
  const soil = matte(0x7a5236), dark = matte(0x64422c), wood = matte(0xc89058), bed = addGroup(THREE, figure, 'AR bed', 0, 0, AR_BED.z);
  mesh(box, soil, 0, AR_BED.top / 2, 0, 2.56, AR_BED.top, .72, bed);
  for (const s of [-1, 1]) { mesh(box, wood, 0, .11, s * .39, 2.72, .22, .07, bed); mesh(box, wood, s * 1.325, .11, 0, .07, .22, .72, bed); }
  for (const x of AR_BED.plants) mesh(round, dark, x, AR_BED.top, 0, .24, .06, .22, bed);
  // The crate for the harvest.
  const crate = addGroup(THREE, figure, 'AR crate', AR_BED.crate[0], 0, AR_BED.crate[1]);
  mesh(box, dark, 0, .04, 0, .84, .06, .74, crate);
  for (const y of [.12, .28]) for (const s of [-1, 1]) { mesh(box, wood, 0, y, s * .37, .9, .12, .04, crate); mesh(box, wood, s * .43, y, 0, .04, .12, .74, crate); }

  const farmer = createPerson(THREE, figure, kit, LOOKS.farmer);
  // The invisible story tap target must not affect the AR size.
  farmer.hit.removeFromParent();
  farmer.hit.geometry.dispose();
  farmer.hit.material.dispose();
  const plants = createVegetables(THREE, figure, kit).map((plant, i) => ({ ...plant, x: AR_BED.plants[i], slot: [[0, .62, .22], [-.2, .12, -.14], [.2, .12, -.08]][i] }));
  const seed = mesh(round, matte(0xf4d890), 0, 0, 0, .045, .035, .035, figure);
  seed.name = 'AR seed';
  const water = createSpray(THREE, figure, 'AR water', 0x5ab4f0, .035, 26), drip = new THREE.Vector3();

  const scale = AR_FARMER_HEIGHT / LOOKS.farmer.height;
  figure.scale.setScalar(scale);
  figure.position.set(-.45 * scale, 0, -.55 * scale); // the middle of bed and crate above the chosen spot
  createSoftShadow(THREE, figure, { radius: [1.75, .75], opacity: .5, z: AR_BED.z, y: .003 / scale, name: 'AR bed shadow' });
  createSoftShadow(THREE, figure, { radius: [.68, .6], opacity: .5, x: AR_BED.crate[0], z: AR_BED.crate[1], y: .0045 / scale, name: 'AR crate shadow' });
  const shadow = createSoftShadow(THREE, figure, { radius: .6, opacity: .55, y: .006 / scale, name: 'AR farmer shadow' });

  const reach = createArmReach(THREE, figure, farmer), point = createBonePointer(THREE, figure), joint = farmer.joint;
  /** Goes down on bent knees with the feet flat where they are, the back bent forward. */
  function crouch(amount) {
    const bend = 1.12 * amount, leg = joint('leftKnee').position.length();
    for (const side of ['left', 'right']) { joint(`${side}Hip`).rotation.x -= bend; joint(`${side}Knee`).rotation.x += 2 * bend; joint(`${side}Ankle`).rotation.x -= bend; }
    joint('spine').rotation.x += .42 * amount;
    joint('chest').rotation.x += .4 * amount;
    joint('head').rotation.x -= .35 * amount;
    farmer.object.position.y = -2 * leg * (1 - Math.cos(bend));
  }

  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_FARMER_CYCLE;
    const t = clock, travel = farmer.travel;
    // Along the bed: she turns, walks there and turns back to the plants.
    let x = P0, yaw = 0, walk = 0;
    for (const [from, to, there] of WAYS) {
      if (t < from) break;
      const k = smooth(span(t, [from, to])), way = hold(t, [from - .05, to - .3], .35);
      if (t < to) { yaw = Math.sign(there - x) * 1.25 * way; walk = way; }
      x = lerp(x, there, k);
    }
    Object.assign(travel, { weight: 1, x, z: 0, yaw, walk });
    travel.wave = hold(t, [S.hello[0], S.hello[1] - 1], 1);
    travel.cheer = Math.max(hold(t, [S.glad[0], S.glad[1] - 1], 1), hold(t, [S.cheer[0], S.cheer[1] - 1], 1));
    const pours = S.water.map(at => hold(t, [at, at + POUR - .5], .5)), pour = Math.max(...pours);
    farmer.gear.holding = pour > 0 ? 'can' : null;
    travel.reach = pour;
    farmer.update(dt);
    shadow.mesh.position.x = x;

    const sowing = S.sow.map(at => hold(t, [at, at + SOW - .8], .8)), pulls = S.harvest.map(at => t - at);
    const down = Math.max(...sowing, ...pulls.map(u => hold(u, [0, 1.9], .85)));
    crouch(down);
    const waiting = hold(t, [S.wait[0], S.wait[1] - .8], .8);
    joint('head').rotation.x += .25 * pour + .22 * waiting;
    joint('head').rotation.y += .6 * waiting * Math.sin((t - S.wait[0]) * 1.4); // is it growing yet?
    figure.updateWorldMatrix(true, true);

    // Planting: the right hand lets a seed fall into the soil and pats it.
    seed.visible = false;
    sowing.forEach((amount, i) => {
      if (amount <= 0) return;
      const u = t - S.sow[i], fall = clamp01((u - .95) / .3), pat = .06 * hold(u, [1.25, 1.5], .15);
      reach('right', [x - .02, .5 - pat, AR_BED.z - .2], amount);
      reach('left', [x + .24, .56, AR_BED.z - .34], amount);
      seed.visible = u > .45 && fall < 1;
      figure.worldToLocal(joint('rightWrist').getWorldPosition(seed.position));
      seed.position.y -= .15; seed.position.z += .06;
      seed.position.y = lerp(seed.position.y, AR_BED.top + .04, fall * fall);
    });

    // Watering, with the can in the right hand.
    point(joint('rightShoulder'), [.1, -1, .45], pour);
    point(joint('rightElbow'), [.12, -.1, 1], pour);
    point(joint('rightWrist'), [.12, -.12, 1], pour);
    figure.updateWorldMatrix(true, true);
    figure.worldToLocal(farmer.gear.tip.getWorldPosition(drip));
    water.update(dt, smooth((pour - .7) / .3), drip, [0, .06], .16, .03);

    // Waiting: hands on her hips.
    for (const [side, s] of [['left', 1], ['right', -1]]) reach(side, [x + s * .25, 1.12, .08], waiting);

    plants.forEach((plant, i) => {
      const { food, leaves, slot, wide } = plant, u = pulls[i], wet = S.water[AR_BED.plants.length - 1 - i] + 1.2;
      const sprout = smooth(span(t, [wet, wet + 1.6])), ripe = smooth(span(t, [S.grow[0] + i * .9, S.grow[1] - (2 - i) * .7]));
      const gone = 1 - smooth(span(t, [S.cheer[1] + .4, AR_FARMER_CYCLE - .3]));
      const size = (.26 * sprout + .74 * ripe) * gone, tug = u > 1 && u < 1.9 ? .05 * Math.sin((u - 1) / .9 * Math.PI * 3) ** 2 : 0;
      const rise = smooth(span(u, [1.9, 3.1])), fly = clamp01(span(u, [3.6, 4.6])), lay = plant.lay * rise;
      // Where the hands hold it: at the leaves in the soil, then under it, up high.
      const grip = lerp(plant.root ? .16 : .12, plant.grip, rise);
      const handY = lerp(AR_BED.top + grip + tug, HANDS_UP[0], rise), handZ = lerp(AR_BED.z - .06, HANDS_UP[1], rise), holdZ = lerp(.06, .14, rise);
      const holding = hold(u, [.1, 3.55], .75);
      if (holding > 0) for (const [side, s] of [['left', 1], ['right', -1]]) reach(side, [plant.x + s * lerp(plant.root ? .1 : wide, wide, rise), handY, handZ], holding);
      const high = [plant.x + Math.sin(lay) * grip, handY - Math.cos(lay) * grip, handZ + holdZ];
      const into = [AR_BED.crate[0] + slot[0], slot[1], AR_BED.crate[1] + slot[2]], land = smooth(fly);
      plant.object.position.set(lerp(high[0], into[0], fly), lerp(high[1], into[1], fly * fly) + .9 * 4 * fly * (1 - fly) * .5, lerp(high[2], into[2], fly));
      plant.object.rotation.set(0, 0, lay + (plant.root ? 0 : Math.PI * 2 * land));
      plant.object.visible = size > .01;
      plant.object.scale.setScalar(Math.max(.01, size * (1 - .2 * land)));
      leaves.scale.setScalar(1 - .25 * land);
      const show = Math.max(.01, plant.root ? 1 : smooth((ripe - .35) / .65));
      // The root shows only as far as it is out of the soil: nothing sticks through the floor.
      food.scale.set(show, plant.root ? Math.max(.05, Math.min(1, (plant.object.position.y - .06) / (plant.root * Math.max(.3, Math.cos(lay))))) : show, show);
      food.visible = !plant.root || ripe > .3;
    });
  }
  update(0);
  mergeRigidParts(THREE, figure);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // she stands behind the bed and faces the viewer
}
