// Scene 7 in AR: the chef and his tricks (user, 2026-12-23: one of them tosses the pizza
// into the air). He throws the dough twice, higher and wider; sauce, cheese and vegetables
// dance down onto it; he tosses the finished pizza, catches it and shows it, and juggles
// three tomatoes. Each round the pizza wears another picture. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createBonePointer } from './ar-bones.js';
import { createFloaters } from './ar-floaters.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';
import { createDough, createJuggle, createPizza } from './pizza.js';
import { starGeometry } from './teddy.js';

export const AR_CHEF_HEIGHT = 1; // meters, to the top of his tall hat
export const AR_CHEF_CYCLE = 37; // seconds until the program starts again
// The program: from-to in seconds. `toss` holds the three throws: dough, dough, pizza.
export const AR_CHEF_STEPS = Object.freeze({ hello: [.6, 4], dough: [4.6, 5.6], raise: [5.4, 6.4],
  toss: Object.freeze([[6.9, 8.4], [9, 10.8], [18.2, 20]]), lower: [11.4, 12.4], spread: [12.5, 13.6], fall: [13.2, 15.8], bake: [15.4, 16.6],
  lift: [16.7, 17.7], show: [20.6, 21.6], gone: [23.6, 24.4], juggle: [25.4, 32], cheer: [33, 36.2] });
const S = AR_CHEF_STEPS;
export const AR_TOSS_HEIGHTS = Object.freeze([1.3, 1.9, 1.7]); // how high each throw goes (the scene's units; he is 2.6 tall)
const PICTURES = ['smile', 'heart', 'classic'], SIZE = .8; // of the pizza, so that it clears his tummy and his hat
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), done = (t, step) => smooth(span(t, step));
// How he holds it: arm directions with the hands before his chest, and high in front of his hat.
const LOW = { upper: [0, -.7, .7], fore: [0, .35, 1], hand: [0, .1, 1] }, HIGH = { upper: [0, .12, 1], fore: [0, .9, .75], hand: [0, .2, 1] };

export function createChefAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Chef';
  const figure = addGroup(THREE, object, 'AR kitchen magic', 0, 0, 0); // the scene's units, the feet at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const chef = createPerson(THREE, figure, kit, LOOKS.chef);
  // The invisible story tap target must not affect the AR size.
  chef.hit.removeFromParent();
  chef.hit.geometry.dispose();
  chef.hit.material.dispose();
  const pizza = createPizza(THREE, figure, kit, { x: 0, y: 1.6, z: .8 }), dough = createDough(THREE, figure, kit), juggle = createJuggle(THREE, figure, kit);
  const stars = createFloaters(THREE, figure, { name: 'AR chef stars', count: 24, colors: [0xffd23a, 0xff8a5a, 0x9ae86a], geometry: starGeometry(THREE, 2, .4),
    material: new THREE.MeshLambertMaterial({ emissive: 0x403418, flatShading: true }) });

  const point = createBonePointer(THREE, figure), left = new THREE.Vector3(), right = new THREE.Vector3();
  function arms(pose, amount) {
    for (const side of ['left', 'right']) for (const [part, way] of [['Shoulder', pose.upper], ['Elbow', pose.fore], ['Wrist', pose.hand]]) point(chef.joint(side + part), way, amount);
  }
  const bump = (t, at, wide = .45) => (Math.abs(t - at) < wide ? .5 + .5 * Math.cos((t - at) / wide * Math.PI) : 0);

  let clock = 0, round = 0, wait = 0;
  function update(dt) {
    clock += dt;
    if (clock >= AR_CHEF_CYCLE) { clock -= AR_CHEF_CYCLE; round += 1; }
    const t = clock, calm = reducedMotion();
    chef.travel.wave = hold(t, [S.hello[0], S.hello[1] - 1], 1);
    chef.travel.cheer = hold(t, [S.cheer[0], S.cheer[1] - 1], 1);
    chef.update(dt);

    // His hands: low, up for the throws, low for the toppings, up again, low to show it.
    const up = done(t, S.raise) * (1 - done(t, S.lower)) + done(t, S.lift) * (1 - done(t, S.show));
    let dip = 0, high = 0, turns = 0;
    S.toss.forEach(([from, to], i) => {
      dip += .3 * (bump(t, from - .2) + bump(t, to + .15)); // he bends to throw and gives way to catch
      const u = span(t, [from, to]);
      if (u > 0 && u < 1) high = (calm ? .4 : 1) * AR_TOSS_HEIGHTS[i] * 4 * u * (1 - u);
      turns += (calm ? 1 : i + 2) * Math.max(0, Math.min(1, u)); // whole turns, so the picture comes back facing the viewer
    });
    const juggling = hold(t, [S.juggle[0], S.juggle[1] - .7], .7), beat = t * (calm ? .45 : .7);
    const holding = Math.max(hold(t, [S.dough[0] - .8, S.gone[1]], .8), hold(t, [S.juggle[0] - .8, S.juggle[1]], .8));
    const level = up - dip, pose = { upper: mix(LOW.upper, HIGH.upper, level), fore: mix(LOW.fore, HIGH.fore, level), hand: mix(LOW.hand, HIGH.hand, level) };
    figure.updateWorldMatrix(true, true);
    arms(pose, holding);
    if (juggling > 0) for (const [side, late] of [['left', 0], ['right', Math.PI]]) {
      point(chef.joint(`${side}Elbow`), [0, .35 + .3 * juggling * Math.sin(beat * Math.PI * 6 + late), 1], holding);
    }
    // His eyes follow what flies.
    const gaze = Math.max(high / 2, .45 * juggling);
    chef.joint('head').rotation.x += .3 * hold(t, [S.spread[0], S.bake[1]], .8) - .45 * gaze;

    figure.updateWorldMatrix(true, true);
    figure.worldToLocal(chef.joint('leftWrist').getWorldPosition(left));
    figure.worldToLocal(chef.joint('rightWrist').getWorldPosition(right));
    const y = (left.y + right.y) / 2 + .1, z = (left.z + right.z) / 2 + .33, spin = turns * Math.PI * 2, raw = t < S.spread[0];
    const wide = done(t, S.dough) * lerp(.3, .64, done(t, [S.toss[0][0], S.toss[1][1]])) * SIZE;
    dough.show(raw ? wide : 0, 0, y + .035 + high, z, spin);
    Object.assign(pizza, { size: raw ? 0 : SIZE * (1 - done(t, S.gone)), spread: span(t, S.spread), fall: span(t, S.fall), baked: done(t, S.bake), layout: PICTURES[round % PICTURES.length] });
    pizza.spread = Math.max(0, Math.min(1, pizza.spread));
    pizza.object.position.set(0, y + high, z);
    pizza.object.rotation.y = spin;
    pizza.update();
    juggle.show(juggling, beat, 0, y + .1, (left.z + right.z) / 2 + .1);

    wait -= dt;
    const shine = t > S.bake[0] && t < S.bake[1] || t > S.show[1] && t < S.gone[1];
    if (shine && wait <= 0) { wait = .16; left.set(0, y + .15, z); stars.emit(left, { size: .07, life: 1.7, rise: .4, out: .5 }); }
    stars.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, figure);

  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  chef.object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_CHEF_HEIGHT / (bounds.max.y - bounds.min.y);
  figure.scale.setScalar(scale);
  createSoftShadow(THREE, figure, { radius: [.72, .85], opacity: .55, z: .22, y: .004 / scale, name: 'AR chef shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // he faces the viewer
}
