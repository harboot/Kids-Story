import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The characters of "The Three Little Pigs": Pip, Pod, Penny, Mother Pig and
// Wolfie. They walk upright: the Universal Humanoid body and rig (arms, legs,
// clothes, shoes) with an animal head of their own on the head joint, white
// gloves and a tail. The animal heads are this story's documented exception to
// the humanoid rule in AGENTS.md. All designs are original.
const TAU = Math.PI * 2;
const smoothStep = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const hex = n => '#' + n.toString(16).padStart(6, '0');

export const PIGS = Object.freeze({
  pip: Object.freeze({ id: 'pip', name: 'Pip', height: 1.22, preset: 'heavy', skin: 0xf7c6cf, cheek: 0xff8fa8,
    top: { style: 't_shirt', color: '#7bc8f6' }, bottom: { style: 'shorts', color: '#3f6fb0' }, shoes: '#8a5a3a', scarf: 0xffd23f }),
  pod: Object.freeze({ id: 'pod', name: 'Pod', height: 1.25, preset: 'heavy', skin: 0xf2a0b4, cheek: 0xff7a96,
    top: { style: 'long_sleeve_shirt', color: '#a58ad8' }, bottom: { style: 'trousers', color: '#4a4a7a' }, shoes: '#6a4a3a', hat: 0xe8c45a }),
  penny: Object.freeze({ id: 'penny', name: 'Penny', height: 1.28, preset: 'heavy', skin: 0xf5d9c4, cheek: 0xff9a9a,
    top: { style: 't_shirt', color: '#ff8a5c' }, bottom: { style: 'shorts', color: '#d0503a' }, shoes: '#7a4a2a', apron: 0x5fb35a }),
  mother: Object.freeze({ id: 'mother-pig', name: 'Mother Pig', height: 1.72, preset: 'female', skin: 0xf4b8c4, cheek: 0xff8fa8,
    top: { style: 'long_sleeve_shirt', color: '#5f8fd8' }, bottom: { style: 'trousers', color: '#5f8fd8' }, shoes: '#8a4a5a', dress: 0x5f8fd8, apron: 0xffffff, kerchief: 0xff6b6b }),
});
export const WOLFIE = Object.freeze({ id: 'wolfie', name: 'Wolfie', height: 1.6, preset: 'slim', fur: 0x8a9bb5, muzzle: 0xd7dde8,
  top: { style: 'sleeveless_vest', color: '#e0a83a' }, bottom: { style: 'trousers', color: '#4a6fa5' }, shoes: '#5a4030', scarf: 0xd8403a });

const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

function buildBody(THREE, look, skin) {
  const character = createHumanoidCharacter({
    version: 1, id: look.id,
    body: { preset: look.preset, height: look.height, headSize: 1 },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.2 },
    skin: { color: hex(skin) },
    hair: { style: 'bald', color: '#000000' },
    clothing: { top: look.top, bottom: look.bottom, footwear: { style: 'shoes', color: look.shoes } },
  }, { hooks: { parts: { head() {}, hair() {} } } }); // the animal head replaces the human one
  return character;
}

// White cartoon gloves over both hands.
function addGloves(THREE, character, size) {
  const glove = lambert(THREE, 0xffffff), geometry = new THREE.IcosahedronGeometry(1, 1);
  for (const side of ['left', 'right']) {
    const hand = character.joints.get(`${side}Wrist`);
    const mitt = new THREE.Mesh(geometry, glove);
    mitt.name = 'Glove';
    mitt.scale.set(size * 1.1, size * 1.25, size);
    mitt.position.y = -size * .5;
    hand.add(mitt);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(size * 1.05, size * 1.05, size * .5, 8), glove);
    cuff.position.y = size * .35;
    hand.add(cuff);
  }
}

/** A big round pig head: snout with nostrils, round eyes, pink cheeks, pointed ears that flick. */
function buildPigHead(THREE, parent, look, r) {
  const head = addGroup(THREE, parent, 'Pig head', 0, r * .78, r * .05);
  const skin = lambert(THREE, look.skin), dark = lambert(THREE, 0x6a3a44), white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x2a1e22);
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), skin);
  skull.scale.set(1.05, .95, 1);
  head.add(skull);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(r * .36, r * .4, r * .34, 12).rotateX(Math.PI / 2), lambert(THREE, look.cheek));
  snout.position.set(0, -r * .14, r * .93);
  head.add(snout);
  for (const s of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .07, 0), dark);
    nostril.position.set(s * r * .13, -r * .14, r * 1.1);
    nostril.scale.z = .4;
    head.add(nostril);
    const eye = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .17, 1), white);
    eye.position.set(s * r * .36, r * .22, r * .8);
    eye.scale.set(1, 1.15, .6);
    head.add(eye);
    const pupil = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .085, 1), black);
    pupil.position.set(s * r * .34, r * .2, r * .9);
    head.add(pupil);
    const shine = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .03, 0), white);
    shine.position.set(s * r * .31, r * .25, r * .95);
    head.add(shine);
    const cheek = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .16, 1), lambert(THREE, look.cheek));
    cheek.position.set(s * r * .6, -r * .2, r * .66);
    cheek.scale.set(1, .7, .4);
    head.add(cheek);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(r * .22, r * .035, 4, 10, Math.PI), dark);
  smile.position.set(0, -r * .42, r * .82);
  smile.rotation.set(-.3, 0, Math.PI);
  head.add(smile);
  const ears = [-1, 1].map(s => {
    const pivot = addGroup(THREE, head, 'Pig ear', s * r * .55, r * .72, 0);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(r * .26, r * .5, 4), skin);
    ear.position.y = r * .22;
    ear.rotation.y = Math.PI / 4;
    pivot.add(ear);
    pivot.rotation.z = -s * .45;
    return { pivot, s };
  });
  return { head, ears };
}

/** A friendly wolf head: long snout with a big round nose, round eyes, big droopy ears. No pointy teeth. */
function buildWolfHead(THREE, parent, look, r) {
  const head = addGroup(THREE, parent, 'Wolf head', 0, r * .75, r * .05);
  const fur = lambert(THREE, look.fur), light = lambert(THREE, look.muzzle), white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x22262e);
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), fur);
  skull.scale.set(1, .95, 1);
  head.add(skull);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(r * .3, r * .45, r * 1.1, 8).rotateX(Math.PI / 2), light);
  snout.position.set(0, -r * .22, r * 1.15);
  head.add(snout);
  const nose = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .2, 1), black);
  nose.position.set(0, -r * .12, r * 1.72);
  head.add(nose);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .18, 1), white);
    eye.position.set(s * r * .34, r * .25, r * .78);
    eye.scale.set(1, 1.1, .6);
    head.add(eye);
    const pupil = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .09, 1), black);
    pupil.position.set(s * r * .32, r * .24, r * .88);
    head.add(pupil);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(r * .2, r * .035, 4, 10, Math.PI), black);
  smile.position.set(0, -r * .5, r * 1.1);
  smile.rotation.set(-.6, 0, Math.PI);
  head.add(smile);
  // Cheeks that puff up when he huffs and puffs.
  const cheeks = [-1, 1].map(s => {
    const cheek = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .3, 1), fur);
    cheek.position.set(s * r * .52, -r * .3, r * .6);
    cheek.scale.setScalar(.3);
    head.add(cheek);
    return cheek;
  });
  const ears = [-1, 1].map(s => {
    const pivot = addGroup(THREE, head, 'Wolf ear', s * r * .6, r * .7, -r * .1);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(r * .3, r * .9, 4), fur);
    ear.position.y = r * .4;
    ear.rotation.y = Math.PI / 4;
    pivot.add(ear);
    pivot.rotation.z = -s * 1.1; // big ears that droop to the sides
    return { pivot, s };
  });
  return { head, ears, cheeks, nose };
}

/** Small music notes (a head and a stem) that float up and fade: from Pip's flute or Pod's fiddle. */
export function createMusicNotes(THREE, parent, { count = 10, color = 0x3a2f6a } = {}) {
  const material = lambert(THREE, color), head = new THREE.IcosahedronGeometry(.07, 0), stem = new THREE.BoxGeometry(.018, .16, .018).translate(.06, .08, 0);
  const notes = Array.from({ length: count }, () => {
    const group = addGroup(THREE, parent, 'Music note', 0, 0, 0);
    group.add(new THREE.Mesh(head, material), new THREE.Mesh(stem, material));
    group.visible = false;
    return { group, age: 0, life: 1.6, vx: 0, sway: 0 };
  });
  let cursor = 0;
  return {
    emit(point) {
      const n = notes[cursor];
      cursor = (cursor + 1) % count;
      n.group.position.copy(point);
      n.age = 0; n.vx = (Math.random() - .5) * .3; n.sway = Math.random() * TAU;
      n.group.visible = true;
    },
    update(dt) {
      for (const n of notes) {
        if (!n.group.visible) continue;
        n.age += dt;
        if (n.age >= n.life) { n.group.visible = false; continue; }
        n.group.position.y += dt * .55;
        n.group.position.x += dt * (n.vx + Math.sin(n.age * 3 + n.sway) * .15);
        n.group.scale.setScalar(Math.sin(Math.PI * n.age / n.life) * 1.3 + .05);
      }
    },
    clear() { for (const n of notes) n.group.visible = false; },
  };
}

const CHEER = 5; // seconds of jumping for joy

/**
 * A pig. `kind` picks the look and the tap reactions:
 * pip: plays his flute (notes float up), then waves; pod: throws his straw hat up
 * and catches it, then waves; penny: raises her shovel high, then salutes;
 * mother: waves her handkerchief, then hugs (arms open and close).
 * `freeHands`: Pip without his flute and Penny without her shovel (in AR they hold
 * their building materials, see ar-adapter.js).
 */
export function createPig({ THREE, scene, sound = () => {}, reducedMotion = () => false, notes = null }, kind, { x, z, yaw = 0, y = 0, scale = 1, dance = false, fiddle = false, laugh = false, build = false, run = false, pedestal = 0, panic = false, peek = false, ladle = false, party = null, freeHands = false }) {
  const look = PIGS[kind];
  const character = buildBody(THREE, look, look.skin);
  y += pedestal * scale; // standing on a little stack of bricks
  const root = addGroup(THREE, scene, look.name, x, y, z, yaw);
  root.scale.setScalar(scale); // a scene may show a pig bigger, when it is that scene's main character
  if (pedestal) { // the brick stack under the feet (part of the pig, so it turns and taps with it)
    const stack = addGroup(THREE, root, 'Brick stack', 0, -pedestal, 0);
    const courses = Math.max(1, Math.round(pedestal / .13)), brickH = pedestal / courses;
    const reds = [0xb84a32, 0xa8402c, 0xc85a3a, 0x9a3a28].map(c => lambert(THREE, c)), brick = new THREE.BoxGeometry(.28, brickH - .015, .14);
    for (let c = 0; c < courses; c++) for (let k = 0; k < 6; k++) {
      const m = new THREE.Mesh(brick, reds[(c + k) % 4]);
      const across = c % 2;
      m.position.set(across ? (k % 3 - 1) * .145 : (Math.floor(k / 3) - .5) * .29, (c + .5) * brickH, across ? (Math.floor(k / 3) - .5) * .29 : (k % 3 - 1) * .145);
      if (across) m.rotation.y = Math.PI / 2;
      stack.add(m);
    }
  }
  root.add(character.root);
  const turn = createRigRotator(character);
  const r = look.height * .23;
  const { head, ears } = buildPigHead(THREE, character.joints.get('head'), look, r);
  addGloves(THREE, character, look.height * .045);
  // Curly tail.
  const tail = addGroup(THREE, character.joints.get('hips'), 'Pig tail', 0, -look.height * .02, -look.height * .13);
  tail.add(new THREE.Mesh(new THREE.TorusGeometry(look.height * .04, look.height * .014, 4, 10, TAU * .8), lambert(THREE, look.skin)));
  tail.rotation.y = Math.PI / 2;
  const prop = {};
  if (look.scarf) { // Pip's yellow scarf with a little tail
    const scarf = lambert(THREE, look.scarf);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(look.height * .085, look.height * .03, 5, 12).rotateX(Math.PI / 2), scarf);
    character.joints.get('neck').add(ring);
    const end = new THREE.Mesh(new THREE.BoxGeometry(look.height * .06, look.height * .14, look.height * .02), scarf);
    end.position.set(look.height * .05, -look.height * .07, look.height * .08);
    end.rotation.z = .3;
    character.joints.get('neck').add(end);
    if (!freeHands) { // the flute in his right hand
      prop.flute = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .42, 6), lambert(THREE, 0xc89a5a));
      prop.flute.rotation.x = Math.PI / 2;
      prop.flute.position.set(0, -.06, .12);
      character.joints.get('rightWrist').add(prop.flute);
    }
  }
  if (look.hat) { // Pod's straw hat, which he throws up and catches
    prop.hat = addGroup(THREE, head, 'Straw hat', 0, r * .78, 0);
    const straw = lambert(THREE, look.hat);
    prop.hat.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.1, r * .06, 12), straw));
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(r * .55, r * .62, r * .45, 10), straw);
    crown.position.y = r * .24;
    prop.hat.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * .63, r * .63, r * .1, 10), lambert(THREE, 0xd8403a));
    band.position.y = r * .08;
    prop.hat.add(band);
    prop.hatRest = prop.hat.position.y;
  }
  if (fiddle) { // a fiddle under his chin (left hand) and a bow (right hand): he plays and turns round
    prop.fiddle = addGroup(THREE, character.joints.get('leftWrist'), 'Fiddle', 0, -.08, .06);
    const varnish = lambert(THREE, 0xa0522d), black = lambert(THREE, 0x2a2224);
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(.1, 1), varnish);
    body.scale.set(1, .45, 1.6);
    prop.fiddle.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .22), black);
    neck.position.z = .24;
    prop.fiddle.add(neck);
    prop.bow = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .5, 4), lambert(THREE, 0x6e4a2c));
    prop.bow.rotation.z = Math.PI / 2;
    prop.bow.position.set(0, -.08, .06);
    character.joints.get('rightWrist').add(prop.bow);
  }
  if (build) { // a brick in her left hand while she lays it
    prop.brick = new THREE.Mesh(new THREE.BoxGeometry(.22, .08, .11), lambert(THREE, 0xb84a32));
    prop.brick.position.set(0, -.1, .06);
    character.joints.get('leftWrist').add(prop.brick);
  }
  if (look.apron && kind === 'penny') { // Penny's green apron and her shovel
    const apron = new THREE.Mesh(new THREE.BoxGeometry(look.height * .26, look.height * .3, look.height * .02), lambert(THREE, look.apron));
    apron.position.set(0, -look.height * .05, look.height * .12);
    character.joints.get('hips').add(apron);
    const bib = new THREE.Mesh(new THREE.BoxGeometry(look.height * .18, look.height * .14, look.height * .02), lambert(THREE, look.apron));
    bib.position.set(0, look.height * .05, look.height * .13);
    character.joints.get('chest').add(bib);
    if (!freeHands) {
      prop.shovel = addGroup(THREE, character.joints.get('rightWrist'), 'Shovel', 0, -.05, .02);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .6, 6), lambert(THREE, 0xa77a4c));
      handle.position.y = -.12;
      prop.shovel.add(handle);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(.2, .24, .03), lambert(THREE, 0x9aa4b0));
      blade.position.y = -.5;
      prop.shovel.add(blade);
      prop.shovel.rotation.x = .2;
      if (ladle) { // at dinner (scene 10) she holds a soup ladle instead, and offers soup
        blade.visible = false;
        const scoop = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 4, 0, TAU, Math.PI / 2, Math.PI / 2), lambert(THREE, 0xc8ccd4, { side: THREE.DoubleSide }));
        scoop.position.y = -.44;
        scoop.rotation.x = Math.PI;
        prop.shovel.add(scoop);
      }
    }
  }
  if (kind === 'mother') { // a long dress, a white apron, a red kerchief and a handkerchief
    const dress = new THREE.Mesh(new THREE.CylinderGeometry(look.height * .14, look.height * .27, look.height * .42, 12, 1, true).translate(0, -look.height * .2, 0),
      lambert(THREE, look.dress, { side: THREE.DoubleSide }));
    character.joints.get('hips').add(dress);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(look.height * .2, look.height * .32, look.height * .02), lambert(THREE, look.apron));
    apron.position.set(0, -look.height * .17, look.height * .16);
    apron.rotation.x = -.18;
    character.joints.get('hips').add(apron);
    const kerchief = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.02, 1), lambert(THREE, look.kerchief));
    kerchief.scale.set(1.04, .6, 1.02);
    kerchief.position.y = r * .45;
    head.add(kerchief);
    prop.hanky = new THREE.Mesh(new THREE.PlaneGeometry(.2, .2), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }));
    prop.hanky.position.set(0, -.12, .05);
    character.joints.get('rightWrist').add(prop.hanky);
  }
  const hit = createHitBox(THREE, root, { radius: look.height * .5, y: look.height * .6, name: `${look.id} hit area` });
  const duration = 2.6;
  let catchArms = 0, play = 0, playing = 0, spin = 0, laughing = 0, lay = 0, laughClock = 0, running = 0, runAngle = 0, runClock = 0, fright = 0, panicking = panic, panicW = panic ? 1 : 0, paceClock = x, dash = null, partyClock = x * 2.3 + z, partyW = 1, partyNote = 0, ducking = 0, duckWant = false, cheerLeft = 0, cheering = 0, hopClock = 0, peekClock = x * 1.7, workClock = x, wave = 0, toss = 0, raise = 0, salute = 0, hanky = 0, hug = 0, hugClose = 0;
  let breathe = x * 1.3 + z, wiggle = 0, waveClock = 0, tossSpin = 0, noteWait = 0, danceClock = 0, walkClock = 0;
  // Story travel (the cinematic openings): `weight` blends the pig from its own spot
  // (0) to the spot the scene sets each frame (x, z, yaw; 1); `walk` (0..1) swings
  // the legs and arms in a calm walk; `wave` (0..1, whatever the weight) waves the
  // right hand high, goodbye; `fiddle` (0..1, Pod) plays his fiddle; `carry` (0..1)
  // holds both hands out in front (a pie); `run` (0..1, with `walk`) turns the walk
  // into a scurry (scene 7); `hush` (0..1) stops the party idle.
  const travel = { weight: 0, x, z, yaw, walk: 0, wave: 0, fiddle: 0, carry: 0, hush: 0, run: 0 };
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .4 : 1;
      play = kind === 'pip' && !laugh && !run && !variation ? hold(t, 0, .8) : 0;
      playing = fiddle && !variation ? hold(t, 0, .8) : 0;
      spin = fiddle && !variation ? smooth((t - .1) / .75) * TAU * (reducedMotion() ? 0 : 1) : 0; // one whole turn as he plays
      const scared = panicW > .5; // inside the house while the wolf huffs: a fright hop instead
      fright = scared ? Math.sin(Math.PI * smooth(t / .5)) * (t < .5 ? 1 : 0) : 0;
      laughing = !scared && laugh && (run ? variation : !variation) ? hold(t, 0, .78) : 0;
      running = !scared && run && !variation ? hold(t, 0, .85, .15) : 0;
      runAngle = !scared && run && !variation ? smooth(t) * TAU * (reducedMotion() ? 0 : 1) : 0; // once round a little loop, back where he started
      lay = build && !variation ? hold(t, 0, .75, .25) : 0;
      toss = kind === 'pod' && !fiddle && !laugh && !variation ? pulse(t) * calm : 0;
      catchArms = kind === 'pod' && !fiddle && !laugh && !variation ? hold(t, .1, .68, .3) : 0; // arms up to catch it
      tossSpin = kind === 'pod' && !fiddle && !laugh && !variation ? smooth(t) * TAU : 0; // one whole turn, ending where it began
      raise = kind === 'penny' && !build && !variation ? hold(t, 0, .7, .3) : 0;
      salute = kind === 'penny' && !build && variation ? hold(t, 0, .78) : 0;
      if (build && variation) raise = hold(t, 0, .7, .3); // lifts her shovel high, proud of her work
      hanky = kind === 'mother' && !variation ? hold(t, 0, .7, .3) : 0;
      hug = kind === 'mother' && variation ? hold(t, 0, .75, .25) : 0;
      hugClose = kind === 'mother' && variation ? smooth((t - .3) / .25) : 0;
      wave = (kind === 'pip' || kind === 'pod') && variation ? hold(t, 0, .7, .3) : 0;
    },
    rest() { play = 0; playing = 0; spin = 0; laughing = 0; lay = 0; running = 0; runAngle = 0; fright = 0; toss = 0; tossSpin = 0; catchArms = 0; raise = 0; salute = 0; hanky = 0; hug = 0; wave = 0; } });
  const sounds = { pip: ['flute', 'pigWave'], pod: ['hatToss', 'pigWave'], penny: [ladle ? 'potLid' : 'shovel', 'salute'], mother: ['hanky', 'hug'] }[kind];
  const at = new THREE.Vector3();
  return {
    id: look.id, root, object: root, hit, character, head, travel,
    /** True while a tap reaction plays (a story action should not tap it again then). */
    get busy() { return reaction.active; },
    /** Run to a new spot (x, z), then face `toYaw`; `panicky` says whether he panics there. */
    dashTo(tx, tz, toYaw = yaw, panicky = false, time = 1.6) { dash = { t: 0, time, fx: root.position.x, fz: root.position.z, fyaw: root.rotation.y, tx, tz, tyaw: toYaw, panic: panicky }; },
    get panicking() { return panicking; },
    /** Put him straight at a spot (no run). */
    /** Peeking from a window (scene 8): duck down out of sight while `on`. */
    duck(on) { duckWant = on; },
    /** Jumping for joy for a few seconds (scene 9, when Wolfie lands in the tub). */
    cheer() { if (!cheering) hopClock = 0; cheerLeft = CHEER; },
    place(tx, tz, toYaw = yaw, panicky = panicking) { dash = null; x = tx; z = tz; yaw = toYaw; panicking = panicky; panicW = panicky ? 1 : 0; },
    onTap() { const variation = reaction.trigger(); sound(panicW > .5 ? 'pigScared' : run && !variation ? 'pigRun' : laugh && (run ? variation : !variation) ? 'giggle' : fiddle && !variation ? 'fiddle' : build && !variation ? 'brickLay' : sounds[variation]); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      breathe += dt * 1.4;
      wiggle += dt * (3 + play * 2);
      waveClock += dt * 6;
      character.reset();
      turn('spine', Math.sin(breathe) * .025 * calm + .08 * hug);
      turn('chest', Math.sin(breathe) * .02 * calm);
      turn('head', -.05 + Math.sin(breathe * .6) * .05 * calm - .2 * play - .1 * toss, Math.sin(breathe * .35) * .2 * calm, Math.sin(breathe * .5) * .05 * calm);
      // Idle: arms relaxed at the sides.
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.1 + Math.sin(breathe + sign) * .04 * calm, 0, sign * .25);
        turn(`${side}Elbow`, -.35);
      }
      if (play && dance) { // a happy little dance while he plays: a bounce and a sway of the hips
        danceClock += dt * 5;
        const step = Math.sin(danceClock) * play * calm;
        character.root.position.y = Math.abs(step) * .06;
        turn('hips', 0, step * .2, step * .08);
        turn('leftHip', -.25 * Math.max(0, step)); turn('leftKnee', .4 * Math.max(0, step));
        turn('rightHip', -.25 * Math.max(0, -step)); turn('rightKnee', .4 * Math.max(0, -step));
      } else character.root.position.y = 0;
      if (play) { // the flute at his snout, fingers moving
        turn('rightShoulder', -1.3 * play, 0, .1 * play); turn('rightElbow', -1.5 * play);
        turn('leftShoulder', -1.2 * play, 0, -.15 * play); turn('leftElbow', -1.7 * play);
        noteWait -= dt;
        if (notes && play > .5 && noteWait <= 0) { noteWait = .32; notes.emit(head.localToWorld(at.set(.2, .1, r * 2))); }
      }
      // Where he is: home, plus a run loop, panicky pacing, or a dash to a new home.
      panicW += Math.max(-dt * 2, Math.min(dt * 2, (panicking && !dash ? 1 : 0) - panicW));
      paceClock += dt * 2.2;
      const pace = Math.sin(paceClock) * .6 * scale * panicW, paceTurn = Math.max(-1, Math.min(1, Math.cos(paceClock) * 1.5)) * Math.PI / 2 * panicW;
      let heading = yaw + spin + runAngle + paceTurn, dashing = 0;
      const loop = 1.3 * scale, side = loop * (1 - Math.cos(runAngle)) + pace, ahead = loop * Math.sin(runAngle);
      let px = x + Math.cos(yaw) * side + Math.sin(yaw) * ahead, pz = z - Math.sin(yaw) * side + Math.cos(yaw) * ahead;
      if (dash) { // a dash across to a new spot: turn to face it, run there, then face the way given
        dash.t = Math.min(1, dash.t + dt / dash.time);
        const go = smooth((dash.t - .15) / .75), turnTo = smooth(dash.t / .2) * (1 - smooth((dash.t - .85) / .15));
        px = dash.fx + (dash.tx - dash.fx) * go; pz = dash.fz + (dash.tz - dash.fz) * go;
        const toward = Math.atan2(dash.tx - dash.fx, dash.tz - dash.fz);
        const blend = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
        heading = blend(blend(dash.fyaw, toward, turnTo), dash.tyaw, smooth((dash.t - .85) / .15));
        dashing = Math.sin(Math.PI * dash.t);
        if (dash.t >= 1) { x = dash.tx; z = dash.tz; yaw = dash.tyaw; panicking = dash.panic; dash = null; }
      }
      if (peek) { // now and then he ducks below the window sill, then peeks out again
        peekClock += dt;
        const away = duckWant || (peekClock % 7) > 5.6;
        ducking += Math.max(-dt * 2.2, Math.min(dt * 2.2, (away ? 1 : 0) - ducking));
      }
      const tw = travel.weight;
      if (tw > 0) { px += (travel.x - px) * tw; pz += (travel.z - pz) * tw; heading += Math.atan2(Math.sin(travel.yaw - heading), Math.cos(travel.yaw - heading)) * tw; }
      root.position.set(px, y - smoothStep(ducking) * .75 * scale, pz);
      root.rotation.y = heading;
      const strolling = travel.walk * tw;
      if (strolling > .001) { // a calm walk: legs and arms swing from a phase clock
        const scurry = travel.run;
        walkClock += dt * (6.5 + 3.5 * scurry);
        const swing = Math.sin(walkClock) * strolling * calm;
        turn('leftHip', -(.4 + .2 * scurry) * swing); turn('rightHip', (.4 + .2 * scurry) * swing);
        turn('leftKnee', (.35 + .25 * scurry) * Math.max(0, swing)); turn('rightKnee', (.35 + .25 * scurry) * Math.max(0, -swing));
        turn('leftShoulder', (.3 + .2 * scurry) * swing); turn('rightShoulder', -(.3 + .2 * scurry) * swing);
        turn('spine', .16 * scurry * strolling); turn('head', -.1 * scurry * strolling);
        character.root.position.y += Math.abs(Math.sin(walkClock)) * (.025 + .045 * scurry) * strolling;
      }
      if (panicW > .01) { // hands on his head, looking this way and that
        turn('leftShoulder', -2.6 * panicW, 0, .35 * panicW); turn('rightShoulder', -2.6 * panicW, 0, -.35 * panicW);
        turn('leftElbow', -2 * panicW); turn('rightElbow', -2 * panicW);
        turn('head', 0, Math.sin(paceClock * 1.4) * .35 * panicW * calm, 0);
      }
      character.root.position.y += fright * .3 * calm;
      if (run || dash || panicW > .01) {
        runClock += dt * 9;
        const legs = Math.max(running, dashing, panicW * .6);
        if (legs) {
          const swing = Math.sin(runClock) * legs * calm;
          turn('leftHip', -.55 * swing); turn('rightHip', .55 * swing);
          turn('leftKnee', .5 * Math.max(0, swing)); turn('rightKnee', .5 * Math.max(0, -swing));
          turn('leftShoulder', .5 * swing * (1 - panicW)); turn('rightShoulder', -.5 * swing * (1 - panicW));
          turn('spine', .15 * legs); turn('head', -.1 * legs);
          character.root.position.y += Math.abs(Math.sin(runClock)) * .05 * legs;
        }
      }
      if (laugh) { // laughing: leaning back, hands on the tummy, bouncing with giggles
        laughClock += dt * 9;
        if (laughing) {
          turn('spine', -.22 * laughing); turn('head', -.25 * laughing);
          for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.7 * laughing, 0, -sign * .15 * laughing); turn(`${side}Elbow`, -1.7 * laughing); }
        }
        character.root.position.y += Math.abs(Math.sin(laughClock)) * .05 * laughing * calm;
      }
      if (build) { // busy all the time: bent over the wall, tapping bricks into place with the shovel
        workClock += dt * 3;
        const work = 1 - Math.max(lay, raise);
        turn('spine', .14 * work + .3 * lay);
        turn('head', .12 * work);
        turn('rightShoulder', (-.75 + Math.sin(workClock) * .15 * calm) * work, 0, 0); turn('rightElbow', -.5 * work);
        turn('leftShoulder', -1.15 * lay, 0, .1 * lay); turn('leftElbow', -.4 * lay); turn('rightShoulder', -.9 * lay); turn('rightElbow', -.6 * lay);
        prop.brick.visible = lay > .05;
      }
      if (party) { // at the dinner party (scene 10) everyone is busy, each in a different way, without a tap
        partyW += Math.max(-dt * 2, Math.min(dt * 2, (reaction.active || travel.hush > .5 ? 0 : 1) - partyW)); // a tap's reaction (or the story) takes over smoothly
        partyClock += dt;
        const k = partyW * calm, beat = partyClock * 2.4;
        if (party === 'sing') { // singing along, swaying, arms open; music notes float up
          const on = hold((partyClock % 6) / 6, 0, .75, .08) * k;
          turn('head', -.18 * on, 0, Math.sin(beat) * .16 * on);
          turn('spine', 0, 0, Math.sin(beat) * .06 * on);
          for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.55 * on, 0, sign * .45 * on); turn(`${side}Elbow`, -.5 * on); }
          partyNote -= dt;
          if (notes && on > .5 && partyNote <= 0) { partyNote = .7; notes.emit(head.localToWorld(at.set(0, .05, r * 1.6))); }
        } else if (party === 'laugh') { // bursts of laughter: leaning back, hands on the tummy, bouncing
          const on = hold((partyClock % 5) / 5, .05, .5, .08) * k;
          turn('spine', -.2 * on); turn('head', -.3 * on);
          for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.7 * on, 0, -sign * .15 * on); turn(`${side}Elbow`, -1.6 * on); }
          character.root.position.y += Math.abs(Math.sin(partyClock * 9)) * .05 * on;
        } else if (party === 'eat') { // spoonfuls of soup, chewing in between
          const lift = hold((partyClock % 3) / 3, .15, .55, .15) * k;
          turn('rightShoulder', -1.15 * lift, 0, .15 * lift); turn('rightElbow', -1.4 * lift);
          turn('head', .1 * k + Math.sin(partyClock * 7) * .05 * (1 - lift) * k);
        } else if (party === 'toast') { // raising a toast now and then, with a little cheer
          const up = hold((partyClock % 4) / 4, .1, .5, .15) * k;
          turn('rightShoulder', -2.1 * up, 0, -.2 * up); turn('rightElbow', -.4 * up);
          turn('head', -.15 * up);
        } else if (party === 'sway') { // swaying to the tune and clapping on the beat
          const clap = .5 + .5 * Math.sin(beat * 2);
          turn('spine', 0, 0, Math.sin(beat) * .1 * k);
          turn('hips', 0, Math.sin(beat) * .12 * k, 0);
          for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.95 * k, 0, -sign * (.15 + .25 * clap) * k); turn(`${side}Elbow`, -1.1 * k); }
          character.root.position.y += Math.abs(Math.sin(beat)) * .03 * k;
        }
      }
      if (prop.fiddle) {
        prop.fiddle.visible = true;
        const fiddling = Math.max(playing, travel.fiddle); // a tap, or the story (a dance with his fiddle)
        if (fiddling) { // fiddle up under the chin, the bow sawing to and fro
          turn('leftShoulder', -1.4 * fiddling, 0, .35 * fiddling); turn('leftElbow', -1.7 * fiddling);
          turn('rightShoulder', -1.1 * fiddling, 0, -.2 * fiddling); turn('rightElbow', (-1.2 - Math.sin(waveClock * .9) * .35) * fiddling);
          turn('head', 0, 0, .2 * fiddling);
          noteWait -= dt;
          if (notes && fiddling > .5 && noteWait <= 0) { noteWait = .3; notes.emit(head.localToWorld(at.set(-.2, .1, r))); }
        }
      }
      const waving = Math.max(wave, kind === 'mother' ? 0 : travel.wave);
      if (waving) { turn('rightShoulder', -2.4 * waving, 0, -.35 * waving); turn('rightElbow', -.4 * waving - .35 * waving * Math.sin(waveClock)); }
      if (prop.hat) { // up it goes, spinning, and back onto his head as he reaches up to catch it
        prop.hat.position.y = prop.hatRest + toss * 1.3;
        prop.hat.rotation.y = tossSpin;
        const reach = catchArms;
        turn('rightShoulder', -2.5 * reach, 0, -.2 * reach); turn('leftShoulder', -2.5 * reach, 0, .2 * reach);
      }
      if (raise) { turn('rightShoulder', -2.6 * raise, 0, -.2 * raise); turn('rightElbow', .2 * raise); turn('head', -.15 * raise); }
      if (salute) { turn('leftShoulder', -1.5 * salute, 0, .9 * salute); turn('leftElbow', -2.1 * salute); turn('spine', -.05 * salute); }
      const flutter = kind === 'mother' ? Math.max(hanky, travel.wave) : 0; // Mother Pig waves goodbye with her handkerchief
      if (flutter) {
        turn('rightShoulder', -2.5 * flutter, 0, -.3 * flutter);
        turn('rightElbow', -.3 * flutter - .3 * flutter * Math.sin(waveClock));
        prop.hanky.rotation.y = Math.sin(waveClock * .8) * .6 * flutter;
      }
      if (hug) for (const [side, sign] of [['left', 1], ['right', -1]]) { // arms open wide, then close round her little ones
        turn(`${side}Shoulder`, -1.25 * hug, 0, sign * .9 * (1 - hugClose) * hug);
        turn(`${side}Elbow`, -(.3 + .9 * hugClose) * hug);
      }
      cheerLeft = Math.max(0, cheerLeft - dt);
      cheering += Math.max(-dt * 1.2, Math.min(dt * 1.2, (cheerLeft ? 1 : 0) - cheering)); // eased in and out
      if (cheering > 0) { // little jumps, both arms up
        const k = smooth(cheering) * calm;
        hopClock += dt * 6;
        const hop = Math.sin(hopClock) ** 2; // soft at the floor and at the top
        character.root.position.y += hop * .3 * k;
        for (const [side, sign] of [['left', 1], ['right', -1]]) {
          turn(`${side}Shoulder`, -1.1 * k, 0, sign * .8 * k);
          turn(`${side}Knee`, .35 * (1 - hop) * k); turn(`${side}Hip`, -.18 * (1 - hop) * k);
        }
      }
      if (travel.carry) for (const [side, sign] of [['left', 1], ['right', -1]]) { // both hands out in front, holding something
        turn(`${side}Shoulder`, -1.05 * travel.carry, 0, -sign * .12 * travel.carry);
        turn(`${side}Elbow`, -.75 * travel.carry);
      }
      ears.forEach(({ pivot, s }) => { pivot.rotation.z = -s * (.45 + Math.max(0, Math.sin(breathe * .9 + s)) * .12 * calm); });
      tail.rotation.z = Math.sin(wiggle) * .25 * calm;
    },
    reset() { reaction.reset(); cheerLeft = 0; cheering = 0; travel.weight = 0; travel.walk = 0; travel.wave = 0; travel.fiddle = 0; travel.carry = 0; travel.hush = 0; travel.run = 0; },
  };
}

/**
 * Wolfie the wolf: lanky, friendly and funny. Taps: he takes a big breath, his
 * cheeks puff out and he blows (the scene can add wind); then a giant sneeze.
 */
export function createWolf({ THREE, scene, sound = () => {}, reducedMotion = () => false, onBlow = null, onSneeze = null }, { x, z, yaw = 0, scale = 1, huffs = 1, dinner = false }) {
  const look = WOLFIE;
  const character = buildBody(THREE, look, look.fur);
  const root = addGroup(THREE, scene, look.name, x, 0, z, yaw);
  root.scale.setScalar(scale);
  root.add(character.root);
  const turn = createRigRotator(character);
  const r = look.height * .17;
  const { head, ears, cheeks, nose } = buildWolfHead(THREE, character.joints.get('head'), look, r);
  addGloves(THREE, character, look.height * .04);
  // A pink tongue that flops out when he is out of breath.
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(r * .26, r * .05, r * .45), lambert(THREE, 0xf07890));
  tongue.geometry.translate(0, 0, r * .22);
  tongue.position.set(0, -r * .5, r * 1.3);
  tongue.rotation.x = .7;
  tongue.scale.setScalar(.01);
  head.add(tongue);
  // A patched red scarf and a big bushy tail.
  const scarf = lambert(THREE, look.scarf);
  character.joints.get('neck').add(new THREE.Mesh(new THREE.TorusGeometry(look.height * .07, look.height * .028, 5, 12).rotateX(Math.PI / 2), scarf));
  const patch = new THREE.Mesh(new THREE.BoxGeometry(look.height * .05, look.height * .05, look.height * .01), lambert(THREE, 0xf2c14e));
  patch.position.set(look.height * .03, -look.height * .01, look.height * .09);
  character.joints.get('neck').add(patch);
  const tail = addGroup(THREE, character.joints.get('hips'), 'Wolf tail', 0, -look.height * .02, -look.height * .1);
  const tailFur = lambert(THREE, look.fur), tailTip = lambert(THREE, look.muzzle);
  for (let k = 0; k < 3; k++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(look.height * (.07 + k * .015), 1), k === 2 ? tailTip : tailFur);
    puff.position.set(0, -look.height * (.04 + k * .09), -look.height * (.03 + k * .06));
    tail.add(puff);
  }
  tail.rotation.x = .5;
  const hit = createHitBox(THREE, root, { radius: look.height * .5, y: look.height * .6, name: 'wolfie hit area' });
  // Story travel (the cinematic openings), as for the pigs: `weight` blends him from
  // his spot to the scene's (x, z, yaw); `walk` swings his legs; `knock` (0..1) raises
  // his right fist and raps on a door. For scene 7: `run` turns the walk into a chase,
  // `flail` throws both arms up in surprise, `rub` rubs his bumped nose, `sit`
  // stretches his legs out in front (on his bottom) and `shake` shakes the dust off.
  const travel = { weight: 0, x, z, yaw, walk: 0, knock: 0, run: 0, flail: 0, rub: 0, shake: 0, sit: 0 };
  let walkClock = 0, flailClock = 0, shakeClock = 0, knockClock = 0, travelled = false;
  let inhale = 0, blow = 0, sneeze = 0, breathe = x, wag = 0, blew = false, tired = 0, pant = 0, blown = 0, sorry = 0, eat = 0, chew = 0, dinnerW = 1, dinnerClock = x;
  // At dinner (scene 10) he holds a spoon: a tap and his tummy rumbles, he bows his head,
  // sorry; then he eats his soup happily, his tail wagging.
  const spoon = dinner ? addGroup(THREE, character.joints.get('rightWrist'), 'Spoon', 0, -.06, .04) : null;
  if (spoon) {
    const steel = lambert(THREE, 0xc8ccd4);
    spoon.add(new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .26, 5).translate(0, -.1, 0), steel));
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 4), steel);
    bowl.position.y = -.24;
    bowl.scale.set(1, .4, 1.3);
    spoon.add(bowl);
  }
  // With huffs: 3 (scene 8) one tap is three big huffs and puffs in a row, and then he
  // is all out of breath: bent over, hands on knees, tongue out, panting.
  const HUFF = 1.4, huffing = huffs * HUFF, tiredTime = 3.2;
  const reaction = dinner ? createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .4 : 1;
      sorry = !variation ? hold(t, 0, .75, .25) * calm : 0; // back to 0 by the end, never a snap
      eat = variation ? hold(t, 0, .82, .2) * calm : 0;
    },
    rest() { sorry = 0; eat = 0; } }) : huffs > 1 ? createTapReaction({ duration: huffing + tiredTime, variations: 1,
    apply(t) {
      const calm = reducedMotion() ? .4 : 1, s = t * (huffing + tiredTime);
      if (s < huffing) {
        const k = Math.floor(s / HUFF), u = (s - k * HUFF) / HUFF, fade = 1 - .15 * k; // each huff a little weaker
        inhale = hold(u, 0, .42, .14) * calm * fade;
        blow = hold(u, .48, .86, .12) * calm * fade;
        if (u > .5 && blown <= k) { blown = k + 1; onBlow?.(k); }
      } else { inhale = 0; blow = 0; }
      tired = hold((s - huffing + .1) / tiredTime, 0, .86, .12) * calm;
      sneeze = 0;
    },
    rest() { inhale = 0; blow = 0; sneeze = 0; tired = 0; } }) : createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .4 : 1;
      inhale = !variation ? hold(t, 0, .45) * calm : 0;
      blow = !variation ? hold(t, .45, .82) * calm : 0;
      sneeze = variation ? pulse(Math.min(1, t / .75)) * calm : 0;
      if (!variation && t > .5 && !blew) { blew = true; onBlow?.(); }
      if (variation && t > .45 && !blew) { blew = true; onSneeze?.(); }
    },
    rest() { inhale = 0; blow = 0; sneeze = 0; } });
  return {
    id: look.id, root, object: root, hit, character, head,
    travel,
    get tired() { return tired; },
    /** True while a tap reaction plays (a story action should not tap it again then). */
    get busy() { return reaction.active; },
    /** A story blow (the openings): always the big huff, never the sneeze. Ignored while he is busy. */
    blow() {
      if (reaction.active || dinner) return false;
      if (huffs > 1) { this.onTap(); return true; }
      reaction.reset(); blew = false; reaction.trigger(); sound('huff');
      return true;
    },
    /** A story spoonful at dinner: straight to eating his soup, tail wagging. */
    eat() {
      if (!dinner || reaction.active) return false;
      reaction.reset(); reaction.trigger(); reaction.trigger(); sound('slurp');
      return true;
    },
    onTap() {
      if (huffs > 1) { if (reaction.active) return; blown = 0; reaction.trigger(); sound('huff'); return; }
      if (dinner) { sound(reaction.trigger() ? 'slurp' : 'rumble'); return; }
      blew = false; sound(reaction.trigger() ? 'sneeze' : 'huff');
    },
    update(dt) {
      const before = reaction.active;
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      breathe += dt * 1.2;
      pant += dt * 7;
      chew += dt * 6;
      wag += dt * (4 + 6 * eat + (dinner ? 3 : 0));
      character.reset();
      const gasp = Math.sin(pant) * .05 * tired * calm; // quick little pants
      turn('spine', Math.sin(breathe) * .03 * calm - .15 * inhale + .3 * blow + .25 * sneeze + .55 * tired + gasp);
      turn('chest', -.12 * inhale + .2 * tired);
      turn('head', -.05 - .25 * inhale + .15 * blow - .3 * sneeze + .45 * sneeze * sneeze - .45 * tired - .4 * sorry + .1 * eat * Math.sin(chew), Math.sin(breathe * .4) * .2 * calm * (1 - tired) * (1 - sorry), 0);
      turn('spine', .25 * sorry);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.1 + Math.sin(breathe + sign) * .04 * calm - .6 * blow - .55 * tired, 0, sign * (.25 + .6 * inhale - .1 * tired));
        turn(`${side}Elbow`, -.4 - .5 * inhale + .2 * tired - 1.2 * sorry);
        turn(`${side}Shoulder`, -.5 * sorry, 0, -sign * .2 * sorry); // hands on his rumbling tummy
        turn(`${side}Hip`, -.35 * tired);
        turn(`${side}Knee`, .45 * tired);
      }
      character.root.position.y = -.06 * tired * look.height;
      // Only while travelling (scenes such as the chimney place him themselves otherwise);
      // when the weight drops back to 0 he is put home once.
      const tw = travel.weight;
      if (tw > 0 || travelled) {
        root.position.x = x + (travel.x - x) * tw; root.position.z = z + (travel.z - z) * tw;
        root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * tw;
        travelled = tw > 0;
      }
      const strolling = travel.walk * tw;
      if (strolling > .001) { // a calm, loose-limbed walk from a phase clock
        walkClock += dt * (5.5 + 3.5 * travel.run);
        const swing = Math.sin(walkClock) * strolling * calm, chase = travel.run * strolling;
        turn('spine', .2 * chase); turn('head', -.15 * chase);
        turn('leftShoulder', -.7 * chase); turn('rightShoulder', -.7 * chase); // arms out, nearly got them
        turn('leftHip', -(.42 + .2 * travel.run) * swing); turn('rightHip', (.42 + .2 * travel.run) * swing);
        turn('leftKnee', .4 * Math.max(0, swing)); turn('rightKnee', .4 * Math.max(0, -swing));
        turn('leftShoulder', .3 * swing); turn('rightShoulder', -.3 * swing);
        character.root.position.y += Math.abs(Math.sin(walkClock)) * .03 * strolling;
      }
      if (travel.flail) { // both arms up and circling, head back
        flailClock += dt * 8;
        for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, (-1.7 + Math.sin(flailClock + sign) * .3 * calm) * travel.flail, 0, sign * .5 * travel.flail);
        turn('head', -.3 * travel.flail); turn('spine', -.15 * travel.flail);
      }
      if (travel.rub) { // a hand on his sore nose
        flailClock += dt * 5;
        turn('rightShoulder', -1.35 * travel.rub, 0, .25 * travel.rub); turn('rightElbow', (-1.35 + Math.sin(flailClock) * .15 * calm) * travel.rub);
        turn('head', .15 * travel.rub);
      }
      if (travel.sit) for (const [side, sign] of [['left', 1], ['right', -1]]) { // plop, legs out in front
        turn(`${side}Hip`, -1.55 * travel.sit, 0, sign * .2 * travel.sit);
        turn(`${side}Knee`, .05 * travel.sit);
      }
      if (travel.shake) { // shaking the dust off, from the head down to the tail
        shakeClock += dt * 10;
        const roll = travel.shake * calm;
        turn('head', 0, Math.sin(shakeClock) * .4 * roll, 0);
        turn('chest', 0, Math.sin(shakeClock - .7) * .25 * roll, 0);
        turn('hips', 0, Math.sin(shakeClock - 1.4) * .2 * roll, 0);
        turn('spine', .2 * travel.shake);
      }
      const knock = travel.knock * tw;
      if (knock > .001) { // fist up at the door, rapping: the forearm swings from a phase clock
        knockClock += dt * 9;
        turn('rightShoulder', -1.35 * knock, 0, .1 * knock);
        turn('rightElbow', (-1.1 + Math.max(0, Math.sin(knockClock)) * .4 * calm) * knock);
        turn('head', .08 * knock);
      } else knockClock = 0;
      if (dinner) { // between taps he keeps eating: spoonfuls of soup, chewing, tail wagging
        dinnerW += Math.max(-dt * 2, Math.min(dt * 2, (reaction.active ? 0 : 1) - dinnerW));
        dinnerClock += dt;
        const lift = hold((dinnerClock % 3.4) / 3.4, .15, .5, .15) * dinnerW * calm;
        turn('rightShoulder', -1.1 * lift); turn('rightElbow', -1.3 * lift);
        turn('head', Math.sin(chew) * .05 * (1 - lift) * dinnerW * calm);
      }
      if (eat) { const lift = eat * (.7 + .3 * Math.sin(chew)); turn('rightShoulder', -1.1 * lift); turn('rightElbow', -1.3 * lift); } // spoon up to his mouth
      tail.rotation.z = Math.sin(wag) * (.3 + .4 * eat) * calm;
      tongue.scale.setScalar(Math.max(.01, tired) * (1 + Math.sin(pant) * .1));
      if (before && !reaction.active) blown = 0;
      const puff = .3 + inhale * .9 + blow * .6;
      for (const cheek of cheeks) cheek.scale.setScalar(puff);
      nose.scale.setScalar(1 + sneeze * .25);
      ears.forEach(({ pivot, s }) => { pivot.rotation.z = -s * (1.1 - .5 * sneeze + Math.sin(breathe * .7 + s) * .05 * calm); });
    },
    reset() { reaction.reset(); travel.weight = 0; travel.walk = 0; travel.knock = 0; travel.run = 0; travel.flail = 0; travel.rub = 0; travel.shake = 0; travel.sit = 0; if (travelled) { root.position.x = x; root.position.z = z; root.rotation.y = yaw; travelled = false; } },
  };
}
