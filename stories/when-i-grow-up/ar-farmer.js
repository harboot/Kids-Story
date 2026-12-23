// Scene 8 in AR: the farmer and one round patch of soil, without a tractor (user, 2026-12-23).
// She plants a seed, waters it and waits; one vegetable grows; she pulls it up, lifts it
// high and eats it, and her belly gets a little round. Every round grows another one:
// carrot, cabbage, pumpkin. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createArmReach, createBonePointer } from './ar-bones.js';
import { createFloaters } from './ar-floaters.js';
import { LOOKS } from './cast.js';
import { createSpray } from './crops.js';
import { createPerson } from './people.js';

export const AR_FARMER_HEIGHT = .75; // meters
export const AR_FARMER_CYCLE = 37; // seconds for one vegetable
/** From-to in seconds; `bites` are the moments she bites. */
export const AR_FARMER_STEPS = Object.freeze({ hello: [.5, 3.7], sow: [4, 6.3], water: [6.8, 9.2], wait: [9.8, 15.4], grow: [9.6, 15.2], glad: [15.6, 18.2],
  harvest: 18.8, eat: [22.8, 24.2], bites: Object.freeze([24.6, 25.8, 27, 28.2]), full: [29.6, 33.6], slim: [34, 36] });
const S = AR_FARMER_STEPS;
// In the scene's units (she is 2.1 tall): the round patch before her and its top.
export const AR_PATCH = Object.freeze({ z: 1.06, radius: .56, top: .12 });
const HANDS_UP = [1.88, .56]; // y and z of her hands when she holds the harvest high
const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, k) => a + (b - a) * k;

/** The three vegetables. The origin is where the plant meets the soil; `grip` is how high the lifted one is held, `wide` how far apart the hands are, `lay` its turn, `crumbs` the colour of its crumbs. */
function createVegetables(THREE, parent, kit) {
  const { mesh, round, matte } = kit, green = matte(0x4fae48), light = matte(0x8ad05a);
  const leaf = new THREE.ConeGeometry(.07, .5, 6).translate(0, .25, 0);
  const plant = (name, spec, build) => {
    const object = addGroup(THREE, parent, `AR ${name}`), leaves = addGroup(THREE, object, `AR ${name} leaves`), food = addGroup(THREE, object, `AR ${name} food`);
    build(leaves, food);
    return { object, leaves, food, name, ...spec };
  };
  return [
    plant('carrot', { grip: -.34, wide: .22, lay: 1.45, root: .8, crumbs: 0xff8a2a }, (leaves, food) => {
      for (const [x, z, lean] of [[-.07, 0, .35], [.07, 0, -.35], [0, .05, 0], [0, -.05, .1]]) mesh(leaf, z ? light : green, x, 0, z, 1, 1, 1, leaves).rotation.z = lean;
      mesh(new THREE.ConeGeometry(.17, .8, 10).rotateX(Math.PI).translate(0, -.36, 0), matte(0xff8a2a), 0, 0, 0, 1, 1, 1, food);
      for (const y of [-.12, -.28, -.42]) mesh(new THREE.TorusGeometry(.17 * (1 + y / .85), .008, 4, 12).rotateX(Math.PI / 2), matte(0xe0701a), 0, y, 0, 1, 1, 1, food);
    }),
    plant('cabbage', { grip: .1, wide: .27, lay: 0, root: 0, crumbs: 0xa8e078 }, (leaves, food) => {
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, one = addGroup(THREE, leaves, 'Cabbage leaf', 0, 0, 0, a); mesh(round, i % 2 ? green : light, 0, .13, .22, .2, .05, .2, one).rotation.x = -.6; }
      mesh(round, matte(0xa8e078), 0, .24, 0, .27, .25, .27, food);
    }),
    plant('pumpkin', { grip: .1, wide: .33, lay: 0, root: 0, crumbs: 0xf28a2a }, (leaves, food) => {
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
  const kit = createSceneKit(THREE, figure, { flatShading: true }), { mesh, round, matte } = kit;

  // One round patch of soil, a little mound in its middle.
  const patch = addGroup(THREE, figure, 'AR soil', 0, 0, AR_PATCH.z), { radius, top } = AR_PATCH;
  mesh(new THREE.CylinderGeometry(radius * .88, radius, top, 20), matte(0x7a5236), 0, top / 2, 0, 1, 1, 1, patch);
  mesh(round, matte(0x64422c), 0, top, 0, .3, .06, .28, patch);

  const farmer = createPerson(THREE, figure, kit, LOOKS.farmer), k = farmer.height / 1.82, joint = farmer.joint;
  // The invisible story tap target must not affect the AR size.
  farmer.hit.removeFromParent();
  farmer.hit.geometry.dispose();
  farmer.hit.material.dispose();
  const belly = addGroup(THREE, joint('spine'), 'AR belly', 0, -.03 * k, .03 * k); // in the colour of her dungarees
  mesh(new THREE.SphereGeometry(1, 16, 12), matte(0x3f70b0), 0, 0, 0, 1, 1, 1, belly);
  const plants = createVegetables(THREE, figure, kit);
  for (const plant of plants) plant.crumbs = createFloaters(THREE, figure, { name: `AR ${plant.name} crumbs`, geometry: round, material: matte(0xffffff), colors: [plant.crumbs], count: 12 });
  const seed = mesh(round, matte(0xf4d890), 0, 0, 0, .045, .035, .035, figure);
  seed.name = 'AR seed';
  const water = createSpray(THREE, figure, 'AR water', 0x5ab4f0, .035, 26), drip = new THREE.Vector3();

  const scale = AR_FARMER_HEIGHT / LOOKS.farmer.height;
  figure.scale.setScalar(scale);
  figure.position.z = -.5 * scale; // the middle of farmer and patch above the chosen spot
  createSoftShadow(THREE, figure, { radius: .78, opacity: .5, z: AR_PATCH.z, y: .003 / scale, name: 'AR soil shadow' });
  createSoftShadow(THREE, figure, { radius: .6, opacity: .55, y: .006 / scale, name: 'AR farmer shadow' });

  const reach = createArmReach(THREE, figure, farmer), point = createBonePointer(THREE, figure);
  /** Goes down on bent knees with the feet flat where they are, the back bent forward. */
  function crouch(amount) {
    const bend = 1.12 * amount, leg = joint('leftKnee').position.length();
    for (const side of ['left', 'right']) { joint(`${side}Hip`).rotation.x -= bend; joint(`${side}Knee`).rotation.x += 2 * bend; joint(`${side}Ankle`).rotation.x -= bend; }
    joint('spine').rotation.x += .42 * amount;
    joint('chest').rotation.x += .4 * amount;
    joint('head').rotation.x -= .35 * amount;
    farmer.object.position.y = -2 * leg * (1 - Math.cos(bend));
  }

  const mouth = new THREE.Vector3(), front = new THREE.Vector3(), held = new THREE.Vector3(), eaten = new THREE.Vector3(), way = new THREE.Vector3();
  const lying = new THREE.Quaternion(), toMouth = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
  let clock = 0, turn = 0;
  function update(dt) {
    const before = clock;
    clock += dt;
    if (clock >= AR_FARMER_CYCLE) { clock %= AR_FARMER_CYCLE; turn = (turn + 1) % plants.length; }
    const t = clock, travel = farmer.travel, u = t - S.harvest;
    travel.wave = hold(t, [S.hello[0], S.hello[1] - 1], 1);
    travel.cheer = hold(t, [S.glad[0], S.glad[1] - 1], 1);
    const pour = hold(t, [S.water[0], S.water[1] - .5], .5);
    farmer.gear.holding = pour > 0 ? 'can' : null;
    travel.reach = pour;
    farmer.update(dt);

    const sowing = hold(t, [S.sow[0], S.sow[1] - .8], .8), waiting = hold(t, [S.wait[0], S.wait[1] - .8], .8), full = hold(t, [S.full[0], S.full[1] - .9], .9);
    crouch(Math.max(sowing, hold(u, [0, 1.9], .85)));
    // Each bite takes a quarter; between the bites she chews.
    const bitten = S.bites.reduce((sum, at) => sum + smooth(span(t, [at, at + .4])), 0) / S.bites.length, left = 1 - bitten;
    const nod = S.bites.reduce((sum, at) => sum + hold(t, [at - .3, at + .15], .35), 0), chewing = hold(t, [S.bites[0] + .3, S.full[0] - .3], .4);
    const head = joint('head');
    head.rotation.x += .25 * pour + .22 * waiting + .14 * nod + .04 * chewing * Math.sin(t * 9) + .2 * full;
    head.rotation.y += .6 * waiting * Math.sin((t - S.wait[0]) * 1.4); // is it growing yet?
    // The belly: hidden inside her body at first, then a little rounder with every bite.
    const fat = bitten * (1 - smooth(span(t, S.slim)));
    belly.scale.set(lerp(.12, .205, fat) * k, lerp(.1, .19, fat) * k, lerp(.06, .225, fat) * k);
    figure.updateWorldMatrix(true, true);

    // Planting: the right hand lets a seed fall into the soil and pats it.
    const s = t - S.sow[0], fall = clamp01((s - .95) / .3), pat = .06 * hold(s, [1.25, 1.5], .15);
    reach('right', [-.02, .46 - pat, AR_PATCH.z - .2], sowing);
    reach('left', [.24, .52, AR_PATCH.z - .34], sowing);
    seed.visible = sowing > 0 && s > .45 && fall < 1;
    figure.worldToLocal(joint('rightWrist').getWorldPosition(seed.position));
    seed.position.y = lerp(seed.position.y - .15, top + .04, fall * fall);
    seed.position.z += .06;

    // Watering, with the can in the right hand.
    point(joint('rightShoulder'), [.1, -1, .45], pour);
    point(joint('rightElbow'), [.12, -.1, 1], pour);
    point(joint('rightWrist'), [.12, -.12, 1], pour);
    figure.updateWorldMatrix(true, true);
    figure.worldToLocal(farmer.gear.tip.getWorldPosition(drip));
    water.update(dt, smooth((pour - .7) / .3), drip, [0, .06], .16, .03);

    // Waiting: hands on her hips. Full: both hands on her round belly, rubbing it.
    figure.worldToLocal(belly.getWorldPosition(front));
    for (const [side, s] of [['left', 1], ['right', -1]]) {
      reach(side, [s * .25, 1.12, .08], waiting);
      reach(side, [s * .15 + .03 * Math.sin(t * 4), front.y + .04 * Math.cos(t * 4), front.z + .3], full);
    }

    figure.worldToLocal(head.localToWorld(mouth.set(0, .04 * 1.15 * k, .11 * 1.15 * k)));
    plants.forEach((plant, i) => {
      plant.crumbs.update(dt);
      const { object: one, food, leaves, wide, root } = plant, now = i === turn;
      const sprout = smooth(span(t, [S.water[0] + 1.4, S.water[1] + .4])), ripe = smooth(span(t, S.grow)), size = .26 * sprout + .74 * ripe;
      one.visible = now && size > .01 && left > .01;
      if (!now) return;
      const tug = u > 1 && u < 1.9 ? .05 * Math.sin((u - 1) / .9 * Math.PI * 3) ** 2 : 0;
      const rise = smooth(span(u, [1.9, 3.1])), eat = smooth(span(t, S.eat)), lay = plant.lay * rise, grip = lerp(root ? .16 : .12, plant.grip, rise);
      const handY = lerp(top + grip + tug, HANDS_UP[0], rise), handZ = lerp(AR_PATCH.z - .06, HANDS_UP[1], rise), holdZ = lerp(.06, .14, rise);
      // Lifted: the place of the plant's origin; then before her mouth, the carrot with its tip first.
      held.set(Math.sin(lay) * grip, handY - Math.cos(lay) * grip, handZ + holdZ);
      if (root) eaten.copy(mouth).add(way.set(0, -.4, .7).multiplyScalar(left)); else eaten.copy(mouth).add(way.set(0, -.12 - .24 * left, .04 + .34 * left));
      one.position.lerpVectors(held, eaten, eat);
      one.quaternion.slerpQuaternions(lying.setFromAxisAngle(Z, lay), toMouth.setFromAxisAngle(X, root ? Math.PI - Math.atan2(.7, .4) : 0), eat);
      one.scale.setScalar(Math.max(.01, size * (root ? 1 : Math.max(.02, left))));
      leaves.scale.setScalar(root ? lerp(1, .1, smooth((bitten - .7) / .3)) : 1);
      const show = Math.max(.01, root ? 1 : smooth((ripe - .35) / .65)), out = Math.max(.05, Math.min(1, (one.position.y - .04) / (root * Math.max(.3, Math.cos(lay)))));
      // The root shows only as far as it is out of the soil: nothing sticks through the floor.
      food.scale.set(show, root ? lerp(out, Math.max(.02, left), eat) : show, show);
      food.visible = !root || ripe > .3;
      const holding = hold(u, [.1, S.bites[3] + .1 - S.harvest], .75);
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        const apart = s * lerp(root ? .1 : wide, wide, rise), close = s * (root ? .09 : Math.max(.08, wide * left));
        reach(side, [lerp(apart, close, eat), lerp(handY, Math.min(mouth.y - .1, eaten.y + (root ? -.04 : .2 * left)), eat), lerp(handZ, Math.max(mouth.z + .2, eaten.z - (root ? .02 : .1 * left)), eat)], holding);
      }
      if (S.bites.some(at => before < at + .1 && t >= at + .1)) for (let n = 0; n < 3; n++) plant.crumbs.emit(mouth, { size: .045, life: .9, rise: -.7, out: .3 });
    });
  }
  update(0);
  mergeRigidParts(THREE, figure);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // she stands behind the patch and faces the viewer
}
