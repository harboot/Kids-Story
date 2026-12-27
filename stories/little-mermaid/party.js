import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { createPrinceCharacter } from './ship.js';
import { createKindGirl } from './shore-people.js';
import { createDressedMermaid } from './garden.js';

// Scene 9: a big party ship at night on a calm sea. The deck is the diorama's
// floor (y = DECK inside the ship group); the sea lies below it.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
export const DECK = .9;
export const SEA_LEVEL = -1.3;
export const DECK_SIZE = Object.freeze({ length: 15, width: 6.4 });
const LANTERN_COLORS = [0xffc857, 0xff7b7b, 0x8fd3ff, 0xa6f08c, 0xffa94d, 0xd59cff];

/**
 * The party ship: hull, deck, rails, a striped tent at the stern, a mast with
 * strings of lanterns, and a big flag. Returns the `deck` group (characters stand
 * in it) and tap targets: lanterns (they light up in colours, then blink in turn)
 * and the flag (it streams out, then waves).
 */
export function createPartyShip({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }) {
  const { mesh, matte } = kit;
  const ship = addGroup(THREE, scene, 'Party ship');
  const { length: L, width: W } = DECK_SIZE;
  const navy = matte(0x27406b), gold = matte(0xe0b04a), wood = matte(0xb48a5a), dark = matte(0x8a6440);
  const hull = addGroup(THREE, ship, 'Party ship hull');
  mesh(kit.box, navy, 0, DECK - 1.55, 0, L, 3, W, hull);
  mesh(new THREE.CylinderGeometry(0, W / 2, 3.2, 4, 1).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4), navy, L / 2 + 1.55, DECK - 1.5, 0, 1, 1, 1.42, hull); // the bow
  mesh(kit.box, gold, 0, DECK - .35, 0, L + .05, .14, W + .05, hull); // gold stripe
  mesh(kit.box, wood, 0, DECK - .05, 0, L, .1, W - .1, hull); // the deck
  mesh(new THREE.CylinderGeometry(0, W / 2 - .05, 3.1, 4, 1).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4), wood, L / 2 + 1.5, DECK - .05, 0, 1, .03, 1.38, hull);
  for (let k = 0; k <= 15; k++) for (const side of [-1, 1]) mesh(kit.box, gold, -L / 2 + k * L / 15, DECK + .3, side * (W / 2 - .05), .07, .6, .07, hull);
  for (const side of [-1, 1]) mesh(kit.box, gold, 0, DECK + .62, side * (W / 2 - .05), L, .07, .09, hull);
  mesh(kit.box, gold, -L / 2, DECK + .62, 0, .09, .07, W, hull);
  batchStaticMeshes(THREE, hull);

  // The striped tent over the stern.
  const tent = addGroup(THREE, ship, 'Party tent', -4.5, DECK, 0);
  for (const [px, pz] of [[-1.3, -1.8], [1.3, -1.8], [-1.3, 1.8], [1.3, 1.8]]) mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 6).translate(0, 1.3, 0), dark, px, 0, pz, 1, 1, 1, tent);
  const stripes = [matte(0xe5484d), matte(0xfff4e0)];
  for (let k = 0; k < 8; k++) {
    const roof = mesh(new THREE.CylinderGeometry(0, 2.75, 1.4, 4, 1, true, k * TAU / 8 + Math.PI / 4, TAU / 8), stripes[k % 2], 0, 3.3, 0, .72, 1, 1, tent);
    roof.material = stripes[k % 2];
  }
  mesh(kit.round, gold, 0, 4.05, 0, .12, .12, .12, tent);

  // Mast with furled sails, and the big flag on top.
  const mastX = 3.4, mastH = 8.5;
  mesh(new THREE.CylinderGeometry(.12, .16, mastH, 7).translate(0, mastH / 2, 0), wood, mastX, DECK, 0, 1, 1, 1, ship);
  for (const y of [3.4, 5.8]) {
    mesh(kit.box, wood, mastX, DECK + y, 0, .1, .1, 4, ship);
    mesh(kit.round, matte(0xf3ead2), mastX, DECK + y - .12, 0, .18, .18, 1.9, ship); // furled sail
  }
  const flag = addGroup(THREE, ship, 'Party flag', mastX, DECK + mastH, 0);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1, 4, 1).translate(.85, -.5, 0), new THREE.MeshLambertMaterial({ color: 0x4f7fd0, side: THREE.DoubleSide, flatShading: true }));
  flag.add(cloth);
  const crest = mesh(kit.round, gold, .85, -.5, .02, .22, .22, .03, flag);
  const flagPositions = cloth.geometry.attributes.position, flagRest = Float32Array.from(flagPositions.array);
  const flagHit = createHitBox(THREE, flag, { radius: .9, name: 'flag hit area' });
  flagHit.position.set(.85, -.5, 0);

  // Lantern strings from the mast top to the bow, the stern and the tent.
  const lanternsGroup = addGroup(THREE, ship, 'Lanterns');
  const top = [mastX, DECK + mastH - .3, 0];
  const ends = [[L / 2 - 1.3, DECK + 1.2, 0], [-L / 2 + 1.8, DECK + 2.6, -2.4], [-L / 2 + 1.8, DECK + 2.6, 2.4], [-3.4, DECK + 3.6, 0], [mastX, DECK + 1.6, -3.1], [mastX, DECK + 1.6, 3.1]];
  const lanterns = [], rope = [];
  for (const end of ends) {
    for (let k = 0; k < 8; k++) {
      const t = (k + .5) / 8, p = top.map((v, i) => v + (end[i] - v) * t);
      p[1] -= Math.sin(Math.PI * t) * .7;
      rope.push(new THREE.Vector3(...p));
      const color = new THREE.Color(LANTERN_COLORS[lanterns.length % LANTERN_COLORS.length]);
      const material = new THREE.MeshLambertMaterial({ color, emissive: color.clone(), emissiveIntensity: .6, flatShading: true });
      const lantern = mesh(kit.round, material, p[0], p[1], p[2], .17, .21, .17, lanternsGroup);
      lanterns.push({ material, lantern, order: lanterns.length, base: color, hue: lanterns.length % LANTERN_COLORS.length });
    }
  }
  const ropeLine = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rope.flatMap((p, i) => (i % 8 ? [rope[i - 1], p] : []))), new THREE.LineBasicMaterial({ color: 0x3a2f2a }));
  lanternsGroup.add(ropeLine);
  // Pick area for the lanterns: the space under the strings, above the people.
  const lanternHit = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 2.2, 12), new THREE.MeshBasicMaterial({ visible: false }));
  lanternHit.name = 'lanterns hit area';
  lanternHit.position.set(0, DECK + 5.6, 0);
  lanternsGroup.add(lanternHit);

  const deck = addGroup(THREE, ship, 'Deck', 0, DECK, 0);
  let wave = -1, blink = 0, blinkClock = 0, stream = 0, flagClock = 0, flagWave = 0, rock = 0;
  const palette = LANTERN_COLORS.map(c => new THREE.Color(c)), mixed = new THREE.Color();
  const lanternReaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { wave = variation ? -1 : t; blink = variation ? hold(t, 0, .8) : 0; },
    rest() { wave = -1; blink = 0; } });
  const flagReaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { stream = variation ? 0 : hold(t, 0, .8); flagWave = variation ? hold(t, 0, .8) : 0; },
    rest() { stream = 0; flagWave = 0; } });
  const at = new THREE.Vector3();
  return {
    ship, deck,
    lanterns: { id: 'lanterns', object: lanternsGroup, hit: lanternHit, onTap() { lanternReaction.trigger(); sound('lanterns'); } },
    flag: { id: 'flag', object: flag, hit: flagHit, onTap() { flagReaction.trigger(); sound('flagFlap'); sparkles?.emit(crest.getWorldPosition(at), { amount: 6, spread: .5, tint: 0xffe08a }); } },
    update(dt, time) {
      lanternReaction.update(dt);
      flagReaction.update(dt);
      const calm = reducedMotion() ? .3 : 1;
      rock += dt * .5;
      ship.rotation.set(Math.sin(rock) * .012 * calm, 0, Math.sin(rock * .8) * .015 * calm); // a calm sea
      blinkClock += dt * 3 * blink;
      for (const l of lanterns) {
        // Tap 1: a wave of light runs out from the mast, each lantern turning to the next colour as it passes.
        const passing = wave < 0 ? 0 : Math.max(0, 1 - Math.abs(wave * 1.3 * 8 - (l.order % 8)) / 2);
        const turned = wave < 0 ? 0 : smooth((wave * 1.3 * 8 - (l.order % 8)) / 2);
        mixed.copy(l.base).lerp(palette[(l.hue + 1) % palette.length], turned * (1 - smooth((wave - .8) / .2)));
        // Tap 2: lanterns blink in turn, odd and even.
        const turn = blink * Math.max(0, Math.sin(blinkClock + (l.order % 2) * Math.PI));
        l.material.color.copy(mixed); l.material.emissive.copy(mixed);
        l.material.emissiveIntensity = .6 + Math.sin(time * 1.3 + l.order) * .08 + passing * 1.1 + turn * 1.2;
      }
      flagClock += dt * (2.5 + stream * 3 + flagWave * 1.5);
      for (let i = 0; i < flagPositions.count; i++) {
        const fx = flagRest[i * 3];
        flagPositions.setZ(i, Math.sin(flagClock - fx * 2.4) * fx * (.12 + stream * .1 + flagWave * .25) * calm);
      }
      flagPositions.needsUpdate = true;
      flag.rotation.y = Math.sin(flagClock * .3) * .2 + stream * .3;
    },
    reset() { lanternReaction.reset(); flagReaction.reset(); },
  };
}

/**
 * The prince dancing with the girl from the beach. They turn slowly round each
 * other as they dance. Taps: a twirl (she spins under his arm as they turn), then
 * they bow to each other.
 */
export function createDancingCouple({ THREE, kit, sound = () => {}, reducedMotion = () => false }, parent, { x, z }) {
  const root = addGroup(THREE, parent, 'Dancing couple', x, 0, z);
  const prince = createPrinceCharacter({ expression: 'smile' }), girl = createKindGirl();
  const he = addGroup(THREE, root, 'Prince dancing', -.42, 0, 0, Math.PI / 2);
  const she = addGroup(THREE, root, 'Girl dancing', .42, 0, 0, -Math.PI / 2);
  he.add(prince.root); she.add(girl.root);
  const turnHim = createRigRotator(prince), turnHer = createRigRotator(girl);
  const hit = createHitBox(THREE, root, { radius: .95, y: .9, name: 'dancers hit area' });
  let waltz = 0, spin = 0, spinRate = 0, bow = 0, step = 0;
  const duration = 2.6;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      spinRate = variation ? 0 : pulse(t) * TAU * Math.PI / (2 * duration) * (reducedMotion() ? .25 : 1); // her full spin
      bow = variation ? hold(t, 0, .75, .25) : 0;
    },
    rest() { spinRate = 0; bow = 0; } });
  // Story travel (scene 9's opening): `apart` stops the waltz and puts the girl at
  // `x`/`z` (couple space) facing `yaw`, `walk` swings her legs as she comes up;
  // `know` opens his arms as he knows her.
  const travel = { apart: 0, x: .42, z: 0, yaw: -Math.PI / 2, walk: 0, know: 0 };
  let walkClock = 0;
  return {
    id: 'dancers', object: root, hit, travel,
    get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() ? 'bowCouple' : 'partyDance'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .3 : 1, apart = travel.apart, together = 1 - apart;
      waltz += dt * (.45 + spinRate * .25) * calm * (1 - bow) * together;
      step += dt * 2.6; walkClock += dt * 7;
      spin += spinRate * dt;
      root.rotation.y = waltz;
      she.position.set(.42 + (travel.x - .42) * apart, 0, travel.z * apart);
      she.rotation.y = -Math.PI / 2 + spin + Math.atan2(Math.sin(travel.yaw + Math.PI / 2), Math.cos(travel.yaw + Math.PI / 2)) * apart;
      const sway = Math.sin(step) * .05 * calm;
      prince.reset(); girl.reset();
      prince.life(dt); girl.life(dt);
      for (const [turn, lead] of [[turnHim, 1], [turnHer, -1]]) {
        turn('spine', .02 + .45 * bow, 0, sway * lead);
        turn('head', -.05 + .15 * bow, 0, 0);
        // One hand joined with the partner's at shoulder height, the other on the partner's shoulder.
        turn('rightShoulder', -1.15 * (1 - bow) - .4 * spinRate * (lead > 0 ? 1 : 0), 0, -.25);
        turn('rightElbow', -.6 * (1 - bow));
        turn('leftShoulder', -1 * (1 - bow), 0, .35 * (1 - bow));
        turn('leftElbow', -1 * (1 - bow));
        turn('leftHip', Math.sin(step) * .18 * calm * lead * (1 - bow) * together); turn('rightHip', -Math.sin(step) * .18 * calm * lead * (1 - bow) * together);
      }
      if (apart) {
        // Apart: arms down by their sides; she walks up; he opens his arms, knowing her.
        for (const turn of [turnHim, turnHer]) {
          turn('rightShoulder', 1.15 * apart, 0, .1 * apart); turn('rightElbow', .5 * apart);
          turn('leftShoulder', 1 * apart, 0, -.25 * apart); turn('leftElbow', .9 * apart);
        }
        const stride = Math.sin(walkClock) * .45 * travel.walk;
        turnHer('leftHip', -stride); turnHer('rightHip', stride);
        const know = travel.know;
        turnHim('rightShoulder', -1.2 * know, 0, -.5 * know); turnHim('leftShoulder', -1.2 * know, 0, .5 * know);
        turnHim('head', -.15 * know);
      }
    },
    reset() { reaction.reset(); spin = 0; waltz = 0; travel.apart = travel.walk = travel.know = 0; },
  };
}

/**
 * The Little Mermaid at the ship's rail, on her legs, in her dress. Idle: leaning
 * on the rail, looking out to sea. Taps: she gazes down at the sea and sighs, then
 * lifts her face; then she turns to the dancers, hand on her heart, and wishes
 * them joy with a few soft sparkles.
 */
export function createRailMermaid({ THREE, sparkles, sound = () => {}, reducedMotion = () => false }, parent, { x, z, yaw = 0, couple }) {
  const { character } = createDressedMermaid(THREE);
  const root = addGroup(THREE, parent, 'Little Mermaid at the rail', x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character);
  const hit = createHitBox(THREE, root, { radius: .9, y: 1, name: 'little-mermaid hit area' });
  let gaze = 0, wish = 0, breathe = 0, sparkled = false;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      gaze = variation ? 0 : hold(t, 0, .75, .25);
      wish = variation ? hold(t, 0, .75, .25) : 0;
      if (variation && !sparkled && t > .45) { sparkled = true; sparkles?.emit(character.joints.get('chest').getWorldPosition(at), { amount: 10, spread: .4, speed: .5, tint: 0xffd6ec }); }
    },
    rest() { gaze = 0; wish = 0; } });
  const at = new THREE.Vector3();
  // Story travel (scene 9's film): `x` moves her along the rail, `yaw` turns her,
  // `away` lets go of the rail and `walk` swings her legs.
  const travel = { x: 0, yaw, away: 0, walk: 0 };
  let steps = 0;
  // Which way the dancers are, as a head turn (they are behind her, to one side).
  const towardCouple = couple ? Math.atan2(Math.sin(Math.atan2(couple.x - x, couple.z - z) - yaw), Math.cos(Math.atan2(couple.x - x, couple.z - z) - yaw)) : 1;
  return {
    id: 'little-mermaid', object: root, hit, travel,
    get busy() { return reaction.active; },
    onTap() { sparkled = false; sound(reaction.trigger() ? 'wish' : 'railSigh'); },
    update(dt) {
      reaction.update(dt);
      breathe += dt * 1.1;
      const calm = reducedMotion() ? .4 : 1;
      character.reset();
      character.life(dt);
      steps += dt * 6.5;
      const lean = 1 - travel.away, stride = Math.sin(steps) * .4 * travel.walk;
      root.position.x = x + travel.x;
      root.rotation.y = travel.yaw;
      turn('leftHip', -stride); turn('rightHip', stride);
      // Leaning on the rail: forearms resting on it, a little bent forward.
      turn('spine', .22 * lean + .04 * travel.away - .1 * wish + Math.sin(breathe) * .02 * calm);
      turn('chest', .03 * Math.sin(breathe) - .08 * gaze * Math.max(0, Math.sin(breathe * 1.5)));
      const look = Math.max(-.9, Math.min(.9, towardCouple));
      turn('head', .05 + .35 * gaze - .1 * wish, look * .9 * wish, .1 * gaze);
      turn('spine', 0, look * .3 * wish, 0);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.9 * lean + .1 * gaze, 0, -sign * (.2 * lean - .1 * travel.away));
        turn(`${side}Elbow`, -1.3 * lean - .25 * travel.away);
      }
      if (wish) { turn('rightShoulder', .35 * wish, 0, .45 * wish); turn('rightElbow', -.4 * wish); } // a hand to her heart
    },
    reset() { reaction.reset(); steps = 0; travel.x = travel.away = travel.walk = 0; travel.yaw = yaw; },
  };
}

/**
 * Details for the party ship (scenery, batched): deck planks with a hatch, round
 * portholes and a carved stern gallery on the hull, a shell figurehead at the bow,
 * the ship's wheel, barrels, coiled ropes, life rings, rigging from the mast to the
 * rails and lamps on the rail posts. Added to the ship group, so they rock with it.
 */
export function createShipDetails({ THREE, kit }, ship) {
  const { mesh, matte } = kit;
  const { length: L, width: W } = DECK_SIZE;
  const group = addGroup(THREE, ship, 'Ship details');
  const plank = [matte(0xa47a4c), matte(0xc29a68)], seam = matte(0x6e5034), gold = matte(0xe0b04a), dark = matte(0x1d2c4a), glass = matte(0xffd27a);
  // Deck planks: long boards in two tones with dark seams, and a hatch grate.
  for (let k = 0; k < 14; k++) {
    const z = -W / 2 + .3 + k * (W - .6) / 13;
    mesh(kit.box, plank[k % 2], 0, DECK + .006, z, L - .1, .012, (W - .6) / 13 - .03, group);
    mesh(kit.box, seam, ((k * 3.7) % 6) - 3, DECK + .014, z, .03, .01, (W - .6) / 13 - .03, group); // board ends
  }
  mesh(kit.box, seam, 2.2, DECK + .03, 0, 1.3, .05, 1, group);
  for (let k = 0; k < 4; k++) mesh(kit.box, plank[1], 2.2 - .45 + k * .3, DECK + .06, 0, .08, .03, .9, group);
  // Hull: portholes with warm light, a gold scroll line and the stern gallery windows.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const x = -L / 2 + 1.4 + k * 2;
      mesh(new THREE.CylinderGeometry(.2, .2, .06, 8).rotateX(Math.PI / 2), gold, x, DECK - .95, side * (W / 2 + .02), 1, 1, 1, group);
      mesh(new THREE.CylinderGeometry(.14, .14, .07, 8).rotateX(Math.PI / 2), glass, x, DECK - .95, side * (W / 2 + .03), 1, 1, 1, group);
    }
    mesh(kit.box, gold, 0, DECK - 1.6, side * (W / 2 + .02), L, .06, .03, group);
  }
  for (let k = 0; k < 4; k++) {
    mesh(kit.box, gold, -L / 2 - .03, DECK - .9, -1.8 + k * 1.2, .05, .7, .6, group);
    mesh(kit.box, glass, -L / 2 - .05, DECK - .9, -1.8 + k * 1.2, .04, .5, .42, group);
  }
  // Figurehead: a golden shell at the bow.
  mesh(new THREE.SphereGeometry(.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), gold, L / 2 + 3, DECK - .6, 0, 1, .9, .35, group).rotation.z = -.9;
  // The ship's wheel by the bow.
  const wheel = addGroup(THREE, group, 'Ship wheel', 6.1, DECK, 1.4);
  mesh(kit.box, seam, 0, .45, 0, .14, .9, .14, wheel);
  mesh(new THREE.TorusGeometry(.42, .05, 4, 12).rotateY(Math.PI / 2), plank[0], 0, 1.05, 0, 1, 1, 1, wheel);
  for (let k = 0; k < 8; k++) mesh(kit.box, plank[1], 0, 1.05, 0, .04, .04, 1.05, wheel).rotation.x = k * Math.PI / 8;
  mesh(kit.round, gold, .05, 1.05, 0, .08, .08, .08, wheel);
  // Barrels, a coiled rope and life rings on the rails.
  const barrel = new THREE.CylinderGeometry(.28, .28, .7, 8).translate(0, .35, 0);
  for (const [x, z] of [[-7, -.6], [-7, .2], [-6.5, -.2], [7, -.2]]) {
    mesh(barrel, plank[0], x, DECK, z, 1, 1, 1, group);
    mesh(new THREE.TorusGeometry(.29, .025, 3, 10).rotateX(Math.PI / 2), seam, x, DECK + .18, z, 1, 1, 1, group);
    mesh(new THREE.TorusGeometry(.29, .025, 3, 10).rotateX(Math.PI / 2), seam, x, DECK + .52, z, 1, 1, 1, group);
  }
  for (let k = 0; k < 3; k++) mesh(new THREE.TorusGeometry(.32 - k * .08, .04, 3, 12).rotateX(Math.PI / 2), matte(0xd9c48e), 4.4, DECK + .04 + k * .07, 2.4, 1, 1, 1, group);
  const ring = new THREE.TorusGeometry(.3, .08, 4, 12), red = matte(0xe5484d), white = matte(0xfafafa);
  for (const [x, side] of [[-2, -1], [0, 1], [5, -1]]) mesh(ring, side > 0 ? red : white, x, DECK + .35, side * (W / 2 + .06), 1, 1, 1, group);
  // Rigging: ropes from the mast top down to the rails (one line draw).
  const mast = new THREE.Vector3(3.4, DECK + 8.2, 0), points = [];
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) points.push(mast, new THREE.Vector3(1.4 + k * 1.3, DECK + .65, side * (W / 2 - .05)));
  const rigging = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0x4a3a2a }));
  rigging.name = 'Rigging';
  ship.add(rigging);
  // Lamps on the rail posts.
  for (let k = 0; k < 6; k++) for (const side of [-1, 1]) mesh(kit.round, glass, -L / 2 + 1 + k * 2.6, DECK + .78, side * (W / 2 - .05), .09, .12, .09, group);
  batchStaticMeshes(THREE, group);
  return group;
}

/** Small islands far out on the sea all round: sand, green hills, palms, a lighthouse (scenery, batched). */
export function createDistantIslands({ THREE, kit }, parent, { spots }) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, parent, 'Distant islands');
  const sand = matte(0xd8c08a), green = [matte(0x3f7a4e), matte(0x4f8a5a)], rock = matte(0x6c7684), trunk = matte(0x7a5a3a), leaf = matte(0x3f8f4e);
  const frond = new THREE.ConeGeometry(.3, 1.8, 4).rotateZ(Math.PI / 2).translate(.9, 0, 0);
  spots.forEach(({ x, z, size = 1, lighthouse = false }, n) => {
    mesh(new THREE.CylinderGeometry(3 * size, 3.6 * size, .8, 9), sand, x, .1, z, 1, 1, 1, group);
    mesh(kit.facet, green[n % 2], x, .9 * size, z, 2.4 * size, 1.6 * size, 2 * size, group).rotation.y = n;
    mesh(kit.facet, green[(n + 1) % 2], x + 1.2 * size, .6 * size, z - .6 * size, 1.4 * size, 1 * size, 1.3 * size, group);
    mesh(kit.facet, rock, x - 2.2 * size, .4, z + .8 * size, .8 * size, .6 * size, .7 * size, group);
    for (let k = 0; k < 2; k++) {
      const px = x + (k ? -1.6 : 1.9) * size, pz = z + (k ? 1.4 : .9) * size, h = 2.2 * size;
      mesh(kit.round, trunk, px, h / 2 + .4, pz, .12, h / 2, .12, group);
      for (let f = 0; f < 5; f++) mesh(frond, leaf, px, h + .4, pz, size, size * .3, size, group).rotation.set(0, f / 5 * Math.PI * 2 + n, -.4);
    }
    if (lighthouse) {
      mesh(new THREE.CylinderGeometry(.35, .5, 3.2, 8).translate(0, 1.6, 0), matte(0xfafafa), x - .8, .5, z - .4, 1, 1, 1, group);
      mesh(new THREE.CylinderGeometry(.52, .52, .3, 8), matte(0xe5484d), x - .8, 2.2, z - .4, 1, 1, 1, group);
      mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xfff1b0 }), x - .8, 3.9, z - .4, .32, .32, .32, group);
      mesh(new THREE.ConeGeometry(.5, .6, 8), matte(0xe5484d), x - .8, 4.4, z - .4, 1, 1, 1, group);
    }
  });
  batchStaticMeshes(THREE, group);
  return group;
}
