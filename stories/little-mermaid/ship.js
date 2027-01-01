import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createFigure } from './figure.js';
import { createTreasureFinish } from './treasure-finish.js';

// Scene 3's sailing ship, strung with lanterns, and the young prince on its deck.
// Original designs: a navy hull with a gold rail, cream sails and red pennants.
const TAU = Math.PI * 2;
const LANTERN_COLORS = [0xffc857, 0xff7b7b, 0x8fd3ff, 0xa6f08c, 0xffa94d];

function hullGeometry(THREE) {
  // Side profile extruded across the beam, then narrowed toward bow and stern.
  const shape = new THREE.Shape();
  [[-3.3, 1.7], [-3.5, .6], [-2.6, -.25], [2.4, -.25], [3.6, .6], [4.1, 2], [2.9, 1.7]].forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 2.3, bevelEnabled: false }).translate(0, 0, -1.15);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), k = x > 1.6 ? 1 - (x - 1.6) / 2.5 * .88 : x < -2.3 ? 1 - (-2.3 - x) / 1.2 * .3 : 1;
    p.setZ(i, p.getZ(i) * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** The prince's look, shared by every scene he appears in: a blue coat with gold cords and a red sash. */
export function createPrinceCharacter({ expression = 'smile', pilot = false } = {}) {
  return createFigure({
    version: 1, id: 'prince',
    body: { preset: 'slim', height: 1.75, headSize: 1.1 },
    face: { preset: 'round', expression, eyeSize: 1.15, eyeColor: '#4a7a4a' },
    skin: { color: '#e3b08c' },
    hair: { style: 'side_parted', color: '#3b2a1f' },
    clothing: { top: { style: 'jacket', color: '#2f5fb3', trimColor: '#e8b84a' }, bottom: { style: 'trousers', color: '#f1ead8' }, footwear: { style: 'boots', color: '#4a3024' } },
  }, { buttons: 0xffd873, braidRows: true, epaulettes: 0xe8b84a, ribbonSash: 0xc93a45, belt: 0x5a3a28, stripe: 0xe8b84a, cuffs: 0x7a5238 }, { pilot });
}

/**
 * The ship. `storm` (scene 4) heels it over and rocks it hard, with dimmer
 * lanterns; a tap then makes it lean further with flapping sails. `prince: false`
 * leaves the deck empty.
 */
export function createShip(ctx, { x, z, yaw = 0, storm = false, prince: onDeck = true, pilot = false }) {
  const { THREE, scene, kit, sea, sound = () => {}, reducedMotion = () => false } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Ship', x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Ship body');
  const finish = pilot ? (ctx.finish ?? createTreasureFinish(THREE)) : null;
  const navy = finish?.wood(0x27406b) ?? matte(0x27406b);
  const gold = finish?.metal(0xe0b04a) ?? matte(0xe0b04a);
  const deckWood = finish?.wood(0xb48a5a) ?? matte(0xb48a5a);
  const cream = pilot
    ? new THREE.MeshStandardMaterial({ color: 0xf3ead2, side: THREE.DoubleSide, roughness: .92 })
    : new THREE.MeshLambertMaterial({ color: 0xf3ead2, side: THREE.DoubleSide, flatShading: true });
  mesh(hullGeometry(THREE), navy, 0, 0, 0, 1, 1, 1, body);
  mesh(kit.box, deckWood, 0, 1.62, 0, 5.8, .1, 2.1, body);
  for (const side of [-1, 1]) mesh(kit.box, gold, -.1, 1.95, side * 1.08, 5.6, .08, .08, body); // gold rails
  for (let k = 0; k < 9; k++) for (const side of [-1, 1]) mesh(kit.box, gold, -2.7 + k * .65, 1.8, side * 1.08, .06, .32, .06, body);
  // Stern cabin with warm windows.
  const glow = new THREE.MeshLambertMaterial({ color: 0xffd98a, emissive: 0xffb43c, emissiveIntensity: .8, flatShading: true });
  mesh(kit.box, navy, -2.6, 2.15, 0, 1.4, 1, 2, body);
  mesh(kit.box, gold, -2.6, 2.7, 0, 1.55, .1, 2.15, body);
  for (const side of [-1, 1]) for (const wx of [-2.95, -2.25]) mesh(kit.box, glow, wx, 2.2, side * 1.01, .32, .36, .04, body);
  // One warm fill attached to the deck, not a light per lantern. No shadow pass.
  if (pilot && !storm) {
    const fill = new THREE.PointLight(0xffbd70, 15, 7, 2);
    fill.name = 'Birthday lantern fill';
    fill.position.set(-1.4, 3.4, 1.1);
    body.add(fill);
  }
  // Masts, sails, crow's nest and pennants.
  const masts = [], sails = [];
  for (const [mx, h, sail] of [[.6, 6, 1], [2.5, 4.6, .8]]) {
    const mast = addGroup(THREE, body, 'Ship mast', mx, 1.6, 0);
    mesh(new THREE.CylinderGeometry(.08, .11, 1, 6).translate(0, .5, 0), deckWood, 0, 0, 0, 1, h, 1, mast);
    for (const [y, w, hh] of [[h * .42, 2.2 * sail, 1.6 * sail], [h * .75, 1.7 * sail, 1.1 * sail]]) {
      const s = new THREE.Mesh(pilot ? birthdaySail(THREE) : new THREE.PlaneGeometry(1, 1, 2, 1), cream);
      if (pilot) s.name = storm ? 'Curved storm sail' : 'Curved birthday sail';
      s.scale.set(w, hh, 1);
      sails.push({ sail: s, w });
      s.position.set(0, y, 0);
      s.rotation.y = Math.PI / 2;
      mast.add(s);
      mesh(kit.box, deckWood, 0, y + hh / 2, 0, .06, .06, w + .2, mast);
    }
    const pennantShape = new THREE.Shape();
    pennantShape.moveTo(0, 0); pennantShape.lineTo(1, -.18); pennantShape.lineTo(0, -.36);
    const flag = addGroup(THREE, mast, 'Ship pennant', 0, h + .05, 0);
    const cloth = new THREE.Mesh(new THREE.ShapeGeometry(pennantShape), new THREE.MeshLambertMaterial({ color: 0xe5484d, side: THREE.DoubleSide, flatShading: true }));
    cloth.position.y = .36;
    flag.add(cloth);
    masts.push({ mast, flag, h });
  }
  mesh(kit.box, deckWood, .6, 1.6 + 6 * .88, 0, .55, .25, .55, body);
  mesh(new THREE.CylinderGeometry(.06, .07, 1, 5).translate(0, .5, 0), deckWood, 3.9, 1.9, 0, 1, 2.2, 1, body).rotation.z = -1.15; // bowsprit
  // Lantern strings: bowsprit → foremast → mainmast → stern, sagging between.
  const anchors = [[5.8, 2.75], [2.5, 1.6 + 4.6], [.6, 1.6 + 6], [-3.2, 3]];
  const lanterns = [], rope = [];
  for (let a = 0; a < anchors.length - 1; a++) {
    const [x0, y0] = anchors[a], [x1, y1] = anchors[a + 1];
    for (let k = 0; k < 7; k++) {
      const t = (k + .5) / 7, lx = x0 + (x1 - x0) * t, ly = y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * .6;
      rope.push(new THREE.Vector3(lx, ly + .12, 0));
      const color = LANTERN_COLORS[lanterns.length % LANTERN_COLORS.length];
      const material = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .55, flatShading: true });
      const lantern = mesh(kit.round, material, lx, ly, 0, .16, .2, .16, body);
      lanterns.push({ material, lantern, base: storm ? .3 : .55, order: lanterns.length });
    }
  }
  const ropeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(rope), new THREE.LineBasicMaterial({ color: 0x3a2f2a }));
  body.add(ropeLine);
  // Pick area: the hull only, so the prince on deck stays tappable.
  const hit = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2, 2.6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'ship hit area';
  hit.position.set(.2, .8, 0);
  body.add(hit);

  let ripple = -1, blink = 0, flutter = 0, flagClock = 0, lean = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      flutter = pulse(t);
      // In the storm the first tap heels the ship over; otherwise light runs along the lanterns.
      lean = storm && !variation ? pulse(t) : 0;
      ripple = !variation && !storm ? t : storm && variation ? t : -1;
      blink = variation && !storm ? pulse(t) : 0;
    },
    rest() { ripple = -1; blink = 0; flutter = 0; lean = 0; } });

  // The prince: a Universal Humanoid in a blue jacket on the deck.
  const prince = onDeck ? createPrinceCharacter({ pilot }) : null;
  const princeRoot = onDeck ? addGroup(THREE, body, 'Prince', -.6, 1.67, .55, .35) : null;
  if (onDeck) princeRoot.add(prince.root);
  const turn = onDeck ? createRigRotator(prince) : null;
  const princeHit = onDeck ? createHitBox(THREE, princeRoot, { radius: .75, y: 1, name: 'prince hit area' }) : null;
  let laugh = 0, cheer = 0, laughClock = 0, waveClock = 0;
  const princeReaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      laugh = variation ? 0 : pulse(t);
      cheer = variation ? pulse(t) : 0;
      if (variation && t > .25 && !princeReaction.fired) { princeReaction.fired = true; ctx.burst?.(root.localToWorld(new THREE.Vector3(.6, 10, 0))); }
    },
    rest() { laugh = 0; cheer = 0; } });

  return {
    ship: {
      id: 'ship', root, object: root, hit,
      onTap() { sound(reaction.trigger() ? 'shipFlag' : 'ship'); },
    },
    // A point on the deck (ship body space) in world space, as the ship rolls (scene 4).
    deckPoint(x, y, z, out = new THREE.Vector3()) { body.updateWorldMatrix(true, false); return body.localToWorld(out.set(x, y, z)); },
    prince: onDeck && {
      id: 'prince', root: princeRoot, object: princeRoot, hit: princeHit,
      onTap() { princeReaction.fired = false; sound(princeReaction.trigger() ? 'princeCheer' : 'prince'); },
    },
    update(dt, time) {
      reaction.update(dt);
      princeReaction.update(dt);
      const calm = reducedMotion() ? .3 : 1;
      body.position.y = sea.height(root.position.x, root.position.z) * .7 - .15;
      if (storm) body.rotation.set(Math.sin(time * .7) * .07 * calm, 0, .3 + Math.sin(time * .9) * .08 * calm + lean * .22);
      else body.rotation.set(Math.sin(time * .7) * .03 * calm, 0, Math.sin(time * .55) * .025 * calm);
      flagClock += dt * (storm ? 5 + flutter * 2 : 3 + flutter * 2);
      for (const { flag } of masts) flag.rotation.y = Math.sin(flagClock) * (.25 + flutter * .45 + (storm ? .2 : 0)) * calm;
      for (const { sail, w } of sails) sail.scale.x = w * (1 + Math.sin(flagClock * 1.3) * (storm ? .05 + flutter * .08 : 0));
      for (const l of lanterns) {
        // A wave of light runs along the string (tap 1), or every other lantern blinks (tap 2).
        const wave = ripple < 0 ? 0 : Math.max(0, 1 - Math.abs(ripple * 1.4 * lanterns.length - l.order) / 3);
        const alternate = blink * (l.order % 2 ? Math.max(0, Math.sin(time * 5)) : Math.max(0, -Math.sin(time * 5)));
        l.material.emissiveIntensity = l.base + Math.sin(time * 1.3 + l.order) * .08 + wave * 1.1 + alternate * 1.1;
        l.lantern.scale.setScalar(.16 * (1 + wave * .3));
        l.lantern.scale.y = .2 * (1 + wave * .3);
      }
      if (!onDeck) return;
      laughClock += dt * 8;
      waveClock += dt * 6;
      prince.reset();
      prince.life(dt);
      turn('spine', .02 + Math.sin(time * .9) * .02 - laugh * .15);
      turn('head', -.05 - laugh * .35 - cheer * .3, Math.sin(time * .4) * .15 * calm, 0);
      turn('chest', Math.sin(laughClock) * .05 * laugh);
      // Laughing, he waves up at the sky; on the second tap both arms go up and a firework bursts.
      turn('rightShoulder', -.1 - 2.4 * Math.max(laugh, cheer), 0, -.15 - .2 * laugh);
      turn('rightElbow', -.3 - .4 * laugh * (1 + Math.sin(waveClock)) * .5);
      turn('leftShoulder', -.1 - 2.4 * cheer, 0, .15 + .25 * laugh);
      turn('leftElbow', -.3 - (laugh ? .9 * laugh : 0));
    },
    reset() { reaction.reset(); princeReaction.reset(); },
  };
}

// A modest curved cloth silhouette. Static geometry; existing mast animation stays intact.
function birthdaySail(THREE) {
  const geometry = new THREE.PlaneGeometry(1, 1, 8, 4);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + .5, v = p.getY(i) + .5;
    p.setZ(i, .32 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v));
  }
  geometry.computeVertexNormals();
  return geometry;
}
