import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createMaker } from '../shared/maker.js';
import { clamp, ease, span } from '../shared/cinema.js';
import { carPlace, HEADING, LANE, ROAD, STOP } from './game.js';
import { buildTown, createOfficer } from './town.js';
import { createCars } from './cars.js';

/** Where each lane's light stands: beside its stop line, all facing the viewer. */
export const LIGHTS = Object.freeze([[-2.75, 4.75], [4.55, 4.9], [2.75, -3.45], [-4.3, -2.55]]);
const ON = { red: 0xff3b30, yellow: 0xffc021, green: 0x2fd35f }, OFF = { red: 0x5c2b2b, yellow: 0x5c4a26, green: 0x23492f };
const ORDER = ['red', 'yellow', 'green'];

export function buildTrafficScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene), make = createMaker(THREE, kit);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xbfe6f5, hemisphere: [0xfffaf0, 0x9dbb9a, 2.1], sun: { color: 0xfff0d2, intensity: 2.5, position: [-16, 30, 14] } });
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 34, bottom: -34, near: .1, far: 90 });
  sun.shadow.bias = -.0003; sun.shadow.normalBias = .04;
  const town = new THREE.Group(); town.name = 'Town'; scene.add(town);
  buildTown(THREE, make, kit, town);

  const lit = {}, dark = {}, glow = {};
  for (const name of ORDER) {
    lit[name] = new THREE.MeshBasicMaterial({ color: ON[name] }); dark[name] = kit.matte(OFF[name]);
    glow[name] = new THREE.MeshBasicMaterial({ color: ON[name], transparent: true, opacity: .38, depthWrite: false });
  }
  const halo = new THREE.CircleGeometry(1, 28), bulb = new THREE.SphereGeometry(1, 20, 12);
  const lights = LIGHTS.map(([x, z], lane) => {
    make.tube(.3, .16, x, .24, z, 0x46545f, town); make.tube(.11, 1.5, x, .9, z, 0x46545f, town);
    const head = new THREE.Group(); head.name = 'Light ' + lane; head.position.set(x, 2.55, z); head.rotation.x = -.62; scene.add(head);
    const frame = new THREE.Group(); head.add(frame);
    make.box(1.16, 2.62, .36, 0, 0, -.06, 0xffd35c, frame, false); make.box(.96, 2.42, .1, 0, 0, .13, 0x2f3c46, frame, false);
    mergeColoredParts(THREE, frame);
    const lamps = ORDER.map((name, i) => { const m = new THREE.Mesh(bulb, dark[name]); m.name = name; m.position.set(0, .78 - i * .78, .18); m.scale.set(.34, .34, .15); head.add(m); return m; });
    const ring = new THREE.Mesh(halo, glow.red); ring.name = 'Glow'; ring.position.z = .2; ring.renderOrder = 3; head.add(ring);
    // The stop line shines in the same color, so the child sees which road belongs to the light.
    const [hx, hz] = HEADING[lane], line = new THREE.Mesh(kit.box, lit.red); line.name = 'Stop line';
    line.position.set(-hx * (STOP - .2) + hz * LANE, .03, -hz * (STOP - .2) - hx * LANE);
    line.scale.set(hx ? .26 : ROAD - .25, .04, hx ? ROAD - .25 : .26); scene.add(line);
    return { lane, head, lamps, ring, line, color: null, pop: 0, phase: 0, anchor: new THREE.Vector3(x, 2.55, z) };
  });
  mergeColoredParts(THREE, town);

  // The big arrow on the road of the tapped light: this is where the cars go now.
  const arrow = new THREE.Group(); arrow.name = 'Arrow'; scene.add(arrow);
  const pointer = grow => new THREE.ShapeGeometry(new THREE.Shape([[-.3, -1.7], [.3, -1.7], [.3, .35], [.72, .35], [0, 1.6], [-.72, .35], [-.3, .35]].map(([x, y]) => new THREE.Vector2(x + Math.sign(x) * grow, y + Math.sign(y - .3) * grow)))).rotateX(-Math.PI / 2).rotateY(Math.PI);
  const white = new THREE.MeshBasicMaterial({ color: 0xfffdf2 });
  for (const [geo, material, y] of [[pointer(.09), white, .045], [pointer(0), lit.green, .07]]) { const m = new THREE.Mesh(geo, material); m.position.y = y; arrow.add(m); }
  // The sign over the car that waits longest, turned up to the viewer.
  const call = new THREE.Group(); call.name = 'Call'; call.rotation.x = -1; scene.add(call);
  const sign = (geo, material, x, y, z, sx = 1, sy = 1) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.scale.set(sx, sy, 1); call.add(m); };
  sign(halo, lit.red, 0, 0, 0, .8, .8); sign(halo, white, 0, 0, .03, .66, .66);
  sign(new THREE.PlaneGeometry(1, 1), lit.red, 0, .13, .06, .19, .56); sign(halo, lit.red, 0, -.33, .06, .125, .125);

  const cars = createCars(THREE, make, scene);
  const officer = createOfficer(THREE, make, kit); officer.position.set(2.75, .12, 2.55); officer.rotation.y = -.35; officer.scale.setScalar(.92); scene.add(officer);
  const { head, arms } = officer.userData;
  officer.traverse(m => { if (m.isMesh) m.castShadow = false; });
  for (const part of [officer, head, ...arms]) mergeColoredParts(THREE, part);
  const foot = new THREE.Mesh(halo, new THREE.MeshBasicMaterial({ color: 0x1b2733, transparent: true, opacity: .24, depthWrite: false }));
  foot.name = 'Officer shadow'; foot.rotation.x = -Math.PI / 2; foot.position.set(2.75, .185, 2.55); foot.scale.setScalar(.5); foot.renderOrder = 1; scene.add(foot);
  const sparkles = createSparkles(THREE, scene, { count: 110, fog: false });
  let clock = 0, directing = 0, aimed = null, shown = 0, called = null, calls = 0;

  function reset() {
    for (const { group, under } of cars) group.visible = under.visible = false;
    for (const car of cars) car.lean = 0;
    for (const light of lights) { light.pop = light.phase = 0; light.color = null; }
    arrow.visible = call.visible = false; aimed = called = null; shown = calls = 0;
    sparkles.clear(); clock = 0; directing = 0;
  }
  function pose(dt, game, film) {
    // The puppy points along the green road; he cheers after a win and holds his head when too few cars crossed.
    const aim = game.target !== null && game.target % 2 === 0 ? 1 : 0;
    directing += (aim - directing) * Math.min(1, dt * 6);
    const t = film?.time ?? 0, glad = film?.kind === 'won' ? ease(span(t, .2, .7)) : 0, sad = film?.kind === 'lost' ? ease(span(t, .1, .6)) * (1 - ease(span(t, 3.2, 3.8))) : 0;
    const beat = Math.sin(clock * 3), wave = Math.sin(t * 9);
    const mix = (base, happy, worried) => (base * (1 - glad) + happy * glad) * (1 - sad) + worried * sad;
    officer.position.y = .12 + .03 * Math.abs(beat) + glad * .42 * Math.abs(Math.sin(t * 5)) * (1 - span(t, 5, 6));
    officer.rotation.y = mix(-.35, 0, .2 * Math.sin(t * 8));
    arms[0].rotation.set(0, 0, mix(-.25 - 1.3 * (1 - directing), -2.6 - .3 * wave, -2.75));
    arms[1].rotation.set(mix(-2.6 * directing, 0, 0), 0, mix(.25 + 1.3 * (1 - directing), 2.6 + .3 * wave, 2.75));
    head.rotation.set(-.45, .3 * Math.sin(clock * .9) * (1 - sad), .12 * glad * wave);
  }
  /** game: what game.js says (cars, light, waitingOn). film: null, or { kind, time } of an ending. */
  function update(game, dt, film = null) {
    clock += dt;
    for (const { group, under } of cars) group.visible = under.visible = false;
    for (const car of game.cars) {
      if (car.gone) continue;
      const model = cars[car.id], { group, body, under } = model, { x, z, yaw } = carPlace(car);
      group.visible = under.visible = true;
      group.position.set(x, 0, z); group.rotation.y = yaw; under.position.set(x + .1, .035, z - .06); under.rotation.y = yaw;
      // Brakes dip the nose, pulling away lifts it; a honk makes the car hop.
      model.lean += (clamp(car.push * -.011, -.09, .09) - model.lean) * Math.min(1, dt * 9);
      const hop = car.honked < .5 ? Math.abs(Math.sin(car.honked / .5 * Math.PI * 2)) * .16 * (1 - car.honked / .6) : 0;
      body.rotation.x = model.lean; body.position.y = hop + (car.v < .3 ? .012 * Math.sin(clock * 22 + car.id) : .02 * Math.abs(Math.sin(car.s * 1.6)));
      body.rotation.z = hop * .35 * Math.sin(car.honked * 25);
    }
    for (const light of lights) {
      const color = game.light(light.lane);
      if (color !== light.color) {
        if (light.color) light.pop = 1;
        light.color = color; light.blink = 0;
      }
      // The tapped light answers at once: it blinks green until the crossing is empty.
      light.blink += dt;
      const ready = color === 'ready', on = ready ? 'green' : color, burns = !ready || light.blink % .32 < .19;
      light.lamps.forEach((lamp, i) => { lamp.material = (ORDER[i] === on && burns ? lit : dark)[ORDER[i]]; });
      light.ring.material = glow[on]; light.ring.visible = burns; light.ring.position.y = .78 - ORDER.indexOf(on) * .78; light.line.material = burns ? lit[on] : white;
      light.pop = Math.max(0, light.pop - dt * 2.4);
      // The light of the car that waits longest grows a little, again and again: tap me.
      const asks = game.calling?.lane === light.lane ? 1 : 0;
      light.phase += dt * 5; light.ask = (light.ask ?? 0) + (asks - (light.ask ?? 0)) * Math.min(1, dt * 5);
      light.head.scale.setScalar(1 + .16 * Math.sin(light.pop * Math.PI) + .07 * light.ask * (1 + Math.sin(light.phase)));
      light.ring.scale.setScalar(.47 + .05 * Math.sin(light.phase * .6) + .12 * light.pop);
    }
    const { target, calling } = game;
    if (target !== aimed) { aimed = target; shown = 0; }
    shown += dt; arrow.visible = target !== null;
    if (arrow.visible) {
      const slide = .22 * Math.sin(shown * 5), { x, z, yaw } = carPlace({ lane: target, s: slide });
      arrow.position.set(x, 0, z); arrow.rotation.y = yaw; arrow.scale.setScalar(.4 + .6 * ease(span(shown, 0, .22)) + .12 * Math.sin(Math.PI * span(shown, .1, .45)));
    }
    if ((calling?.id ?? null) !== called) { called = calling?.id ?? null; calls = 0; }
    calls += dt; call.visible = Boolean(calling) && film?.kind !== 'won';
    if (call.visible) {
      const { x, z } = carPlace(calling);
      call.position.set(x, 2.35 + .14 * Math.sin(calls * 5), z); call.scale.setScalar(.3 + .7 * ease(span(calls, 0, .25)) + .1 * Math.sin(Math.PI * span(calls, .1, .5)));
    }
    pose(dt, game, film); sparkles.update(dt);
  }
  /** Moments that leave stars behind; `at` is a place on the ground. */
  function effect(name, at = null) {
    if (name === 'green') for (const { lane, head: { position: p } } of lights) if (lane === at) sparkles.emit({ x: p.x, y: p.y, z: p.z + .5 }, { amount: 12, sphere: 1.7, size: .14, life: .8, tint: 0x7df09a });
    if (name === 'honk') sparkles.emit({ x: at.x, y: 1.6, z: at.z }, { amount: 5, sphere: 1.4, size: .15, life: .6, tint: 0xffd34d });
    if (name === 'sparkle') [0xffd34d, 0xff8fa0, 0x7fd8ff, 0x9be58a].forEach((tint, i) => sparkles.emit({ x: (i - 1.5) * 2.4, y: 3, z: i % 2 ? -1.4 : 1.8 }, { amount: 12, sphere: 3, size: .22, life: 1.4, tint }));
  }
  reset();
  return { scene, lights, cars, officer, arrow, call, reset, update, effect };
}
