// Scene 1 in AR: the fire truck on the real floor, one meter from bumper to basket. The
// driver sits in the cab; two firefighters stand on the roof and one in the rescue basket.
// Now and then the one with the hose sprays an arc of water onto the floor, or the ladder
// rises, turns aside and slides out with the basket and comes down again. Silent and
// automatic (no taps). Every scene of this story gets an AR model of its own.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { LOOKS } from './cast.js';
import { createWaterJet } from './fire-effects.js';
import { STOWED, TRUCK, createFireTruck } from './fire-truck.js';
import { createPerson } from './people.js';

export const AR_TRUCK_LENGTH = 1; // meters, from the front bumper to the basket at the back
export const AR_TRUCK_CYCLE = 36; // seconds until the program starts again
// The program: from-to in seconds. The water and the ladder take turns.
export const AR_TRUCK_STEPS = Object.freeze({
  hello: [1, 3.6], spray: [5, 10], up: [12, 17], greet: [17.4, 20.8], down: [21.6, 26.6], again: [28.5, 32.5],
});
const S = AR_TRUCK_STEPS;
const ROOF = 1.67; // the lockers' roof, in the truck's own units (its scale in the scene)
const VIEW = -Math.PI / 3.4; // where the viewer stands, seen from the truck
/** The raised ladder: over the back of the truck, turned toward the viewer's left. */
export const AR_LADDER_UP = Object.freeze({ yaw: STOWED.yaw + .7, pitch: 1.1, length: TRUCK.reach[1] });
const SPRAYER = Object.freeze({ x: -.66, z: -1.5, aim: -2.15 }), WATER = 4.2; // how far the water reaches
const HOSE_PARTS = 22;

const crew = (id, name, base, extra) => ({ ...LOOKS[base], height: 1.9, id, name, ...extra });
const SKIN = { partner: '#f0c8a0', rider: '#a06a48' };

/** The hose from the roof to the nozzle: short pieces along a curve, laid anew each frame. */
function createHose(THREE, parent, material, from) {
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .05, 1, 6).rotateX(Math.PI / 2), material, HOSE_PARTS);
  mesh.name = 'AR hose';
  mesh.frustumCulled = false;
  parent.add(mesh);
  const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3(from[0], from[1] + .05, from[2] + .4), new THREE.Vector3(), new THREE.Vector3());
  const a = new THREE.Vector3(), b = new THREE.Vector3(), piece = new THREE.Object3D();
  return {
    /** `end`: the back of the nozzle; `back`: the direction in which the hose leaves it; `yaw`: her heading. */
    update(end, back, yaw) {
      curve.v3.copy(end);
      curve.v2.copy(end).addScaledVector(back, .3);
      curve.v2.x -= Math.cos(yaw) * .12; // past her right side, never through her
      curve.v2.z += Math.sin(yaw) * .12;
      curve.v2.y = Math.max(ROOF + .06, curve.v2.y - .3);
      curve.getPoint(0, a);
      for (let i = 0; i < HOSE_PARTS; i++) {
        curve.getPoint((i + 1) / HOSE_PARTS, b);
        piece.position.addVectors(a, b).multiplyScalar(.5);
        piece.scale.set(1, 1, a.distanceTo(b) * 1.15);
        piece.lookAt(b);
        piece.updateMatrix();
        mesh.setMatrixAt(i, piece.matrix);
        a.copy(b);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createFireTruckAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Fire truck';
  const figure = addGroup(THREE, object, 'AR fire crew', 0, 0, 0); // the scene's units, the wheels at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const truck = createFireTruck(THREE, figure, kit);

  const driver = createPerson(THREE, figure, kit, LOOKS.driver, { x: TRUCK.driver[0], z: TRUCK.driver[2] });
  driver.travel.sit = 1;
  driver.object.position.y = TRUCK.driver[1] - .1;
  const sprayer = createPerson(THREE, figure, kit, crew('ar-sprayer', 'AR firefighter with the hose', 'firefighter'), { x: SPRAYER.x, z: SPRAYER.z, yaw: VIEW });
  const partner = createPerson(THREE, figure, kit, crew('ar-partner', 'AR firefighter on the roof', 'driver', { skin: SKIN.partner, face: {} }), { x: .66, z: -1.2, yaw: VIEW });
  sprayer.object.position.y = partner.object.position.y = ROOF;
  const rider = createPerson(THREE, truck.basket, kit, crew('ar-rider', 'AR firefighter in the basket', 'firefighter', { skin: SKIN.rider }), { yaw: VIEW - STOWED.yaw });
  rider.object.position.y = .05;
  const people = [driver, sprayer, partner, rider];

  // The invisible story tap targets must not affect the AR size.
  for (const hit of [truck.hit, truck.ladderHit, ...people.map(one => one.hit)]) {
    hit.removeFromParent();
    hit.geometry.dispose();
    hit.material.dispose();
  }

  const { nozzle, tip } = sprayer.gear;
  const coupling = [SPRAYER.x - .08, ROOF + .1, SPRAYER.z - .92]; // on her right;
  kit.mesh(new THREE.CylinderGeometry(.09, .11, .14, 8), kit.matte(0xd8a840), coupling[0], ROOF + .07, coupling[2], 1, 1, 1, figure);
  const hose = createHose(THREE, figure, kit.matte(0xffd23a), coupling);
  const jet = createWaterJet(THREE, figure, { count: 120, rise: .7 });
  const splash = createSplash(THREE, figure, { count: 60 });
  const end = new THREE.Vector3(), back = new THREE.Vector3();

  const scale = AR_TRUCK_LENGTH / 6.3; // 2.78 to the front bumper, 3.52 to the end of the basket
  figure.scale.setScalar(scale);
  figure.position.z = .37 * scale; // the middle of that length above the chosen spot
  createSoftShadow(THREE, figure, { radius: [1.75, 3.9], opacity: .65, y: .003 / scale, z: -.37 });
  // The basket has a shadow of its own, seen when the ladder carries it out over the floor.
  const basketShadow = createSoftShadow(THREE, figure, { radius: .95, opacity: .45, y: .005 / scale, name: 'AR basket shadow' });

  let clock = 0, wet = 0;
  function update(dt) {
    clock = (clock + dt) % AR_TRUCK_CYCLE;
    const t = clock, calm = reducedMotion();
    const spraying = Math.max(hold(t, S.spray, .4), hold(t, S.again, .4));
    const ready = Math.max(hold(t, [S.spray[0] - 1, S.spray[1] + .4], .9), hold(t, [S.again[0] - 1, S.again[1] + .4], .9));
    const greeting = hold(t, [S.greet[0], S.greet[1] - .8], .8);

    // The ladder lifts clear of the crew before it turns, and turns back before it sinks.
    const lift = smooth(span(t, S.up)) * (1 - smooth(span(t, S.down)));
    const pitch = smooth(lift / .7), aside = calm ? 0 : smooth((lift - .5) / .5);
    truck.ladder.pitch = AR_LADDER_UP.pitch * pitch;
    truck.ladder.yaw = STOWED.yaw + (AR_LADDER_UP.yaw - STOWED.yaw) * aside;
    truck.ladder.length = STOWED.length + (AR_LADDER_UP.length - STOWED.length) * smooth((lift - .15) / .85);
    truck.alarm = calm ? 0 : Math.max(hold(t, [S.spray[0] - 1, S.spray[1]], .6), hold(t, [S.up[0] - .5, S.down[1]], .6), hold(t, [S.again[0] - 1, S.again[1]], .6));
    truck.update(dt);

    // She turns to her aim and sweeps the water gently from side to side.
    const sweep = calm ? 0 : .16 * Math.sin(t * 1.5) * spraying;
    Object.assign(sprayer.travel, { weight: 1, x: SPRAYER.x, z: SPRAYER.z, yaw: VIEW + (SPRAYER.aim - VIEW) * ready + sweep, hose: ready });
    sprayer.travel.wave = greeting;
    driver.travel.salute = hold(t, [S.hello[0], S.hello[1] - .8], .8);
    partner.travel.wave = hold(t, [S.hello[0] + .4, S.hello[1] - .4], .8);
    partner.travel.cheer = Math.max(hold(t, [S.spray[0] + 2, S.spray[1] - 1.2], .9), greeting);
    // In the basket he keeps facing the viewer while the ladder turns under him.
    Object.assign(rider.travel, { weight: 1, x: 0, z: 0, yaw: VIEW - truck.ladder.yaw, wave: Math.max(greeting, hold(t, [S.again[0] + .6, S.again[1] - .8], .8)) });
    for (const one of people) one.update(dt);
    nozzle.visible = true; // she never puts her hose down

    figure.updateWorldMatrix(true, true);
    figure.worldToLocal(nozzle.localToWorld(end.set(0, 0, -.06)));
    figure.worldToLocal(nozzle.localToWorld(back.set(0, 0, -1.06))).sub(end).normalize();
    hose.update(end, back, sprayer.travel.yaw);
    figure.worldToLocal(tip.getWorldPosition(jet.from));
    const { yaw } = sprayer.travel;
    jet.to.set(SPRAYER.x + Math.sin(yaw) * WATER, .06, SPRAYER.z + Math.cos(yaw) * WATER);
    jet.flow = spraying > .5 ? 1 : 0;
    jet.update(dt);
    wet -= dt;
    if (jet.open > .97 && wet <= 0) { wet = .09; splash.emit(jet.to, { amount: 2, speed: 1.7, spread: .5, size: .07 }); }
    splash.update(dt);

    figure.worldToLocal(truck.basket.getWorldPosition(end));
    basketShadow.mesh.position.x = end.x;
    basketShadow.mesh.position.z = end.z;
    basketShadow.setHeight(lift);
  }
  update(0);
  mergeRigidParts(THREE, figure);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: -VIEW, update };
}
