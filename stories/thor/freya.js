import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, createReaction, lambert } from './props.js';

// Freya, who loves flowers and cats, built once for every scene (an original design): long
// golden hair in two thick braids, a crown of flowers, a rose dress with a golden hem and her
// famous necklace of amber, which swings and shines when she is angry.
//
// Pose channels, blended 0..1 through `travel` or a tap reaction: walk, wave (left hand),
// sniff (a flower at her nose), refuse (fists down, leaning forward: "No!"), shake (her head),
// proud (arms crossed, chin up, looking away), giggle (a hand at her mouth).
export const FREYA_POSES = Object.freeze(['walk', 'wave', 'sniff', 'refuse', 'shake', 'proud', 'giggle']);
export const FREYA_HEIGHT = 1.66;
const REACTION = 2.6, SPEED = 1.5, REACTIONS = Object.freeze(['giggle', 'proud']);

export function createFreya(THREE, scene, kit, { x = 0, z = 0, yaw = 0, necklace = true, sound = () => {} } = {}) {
  const { mesh, round } = kit;
  const rig = createHumanoidCharacter({
    version: 1, id: 'freya',
    body: { height: FREYA_HEIGHT, headSize: 1.26, handSize: 1.05 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.3, eyeColor: '#3f9a7a' },
    skin: { color: '#f8d2b0' }, hair: { style: 'long', color: '#f0bc48' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f0e4ec', trimColor: '#e2ab3e' }, bottom: { style: 'trousers', color: '#c8607c' }, footwear: { style: 'boots', color: '#a8763e' } },
  });
  const object = addGroup(THREE, scene, 'Freya', x, 0, z, yaw), body = addGroup(THREE, object, 'Freya body');
  body.add(rig.root);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1.7 });
  const hips = joint('hips'), chest = joint('chest'), head = joint('head');
  const rose = lambert(THREE, 0xd8708c, { side: THREE.DoubleSide }), deep = lambert(THREE, 0xb84c6c), cream = lambert(THREE, 0xfff0dc), hair = lambert(THREE, 0xf0bc48), light = lambert(THREE, 0xf8d474), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), leaf = lambert(THREE, 0x6cae5a);
  // The dress: a wide skirt with a golden hem and small flowers, a bodice and a sash.
  const skirt = addGroup(THREE, hips, 'Freya skirt', 0, .08, 0);
  mesh(new THREE.CylinderGeometry(.165, .42, .8, 18, 1, true), rose, 0, -.4, 0, 1, 1, .9, skirt); mesh(new THREE.CylinderGeometry(.412, .43, .055, 18), gold, 0, -.785, 0, 1, 1, .9, skirt); mesh(new THREE.CylinderGeometry(.385, .39, .02, 18), cream, 0, -.71, 0, 1, 1, .9, skirt);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, r = .35; mesh(round, i % 2 ? cream : gold, Math.sin(a) * r, -.56 - (i % 2) * .06, Math.cos(a) * r * .9, .034, .034, .018, skirt).rotation.y = a; }
  mesh(new THREE.CylinderGeometry(.185, .17, .2, 16), deep, 0, .15, 0, 1, 1, .8, hips); mesh(new THREE.CylinderGeometry(.18, .18, .05, 16), gold, 0, .075, 0, 1, 1, .84, hips);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, i % 2 ? cream : rose, Math.sin(a) * .16, .19, Math.cos(a) * .115, .055, .04, .05, chest); }
  // Her hair down her back, two braids over her shoulders, and the crown of flowers.
  mesh(round, hair, 0, .02, -.115, .16, .2, .08, head); mesh(round, light, 0, -.18, -.13, .13, .2, .06, head); mesh(round, hair, 0, -.36, -.12, .09, .14, .05, head);
  const braids = [-1, 1].map(s => { const braid = addGroup(THREE, head, 'Freya braid', s * .135, -.03, .06); for (let i = 0; i < 7; i++) for (const w of [-1, 1]) mesh(round, (i + (w > 0 ? 1 : 0)) % 2 ? hair : light, w * .016, -i * .055, 0, .036 - i * .0018, .036, .036, braid).rotation.z = w * .5; mesh(new THREE.CylinderGeometry(.032, .032, .03, 10), gold, 0, -.385, 0, 1, 1, 1, braid); mesh(new THREE.ConeGeometry(.032, .09, 6).rotateX(Math.PI), light, 0, -.44, 0, 1, 1, 1, braid); return { braid, s }; });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, petal = lambert(THREE, [0xf27a9a, 0xffffff, 0xf8cc58, 0xb49af0][i % 4]); mesh(round, petal, Math.sin(a) * .148, .19 + .012 * Math.cos(a), Math.cos(a) * .138, .042, .036, .042, head); mesh(round, i % 4 === 2 ? cream : gold, Math.sin(a) * .178, .2, Math.cos(a) * .168, .014, .014, .014, head); mesh(round, leaf, Math.sin(a + .26) * .15, .175, Math.cos(a + .26) * .14, .034, .012, .02, head).rotation.y = a; }

  // The necklace: a golden band with five drops of amber that swing (hidden while Thor borrows it).
  const jewel = addGroup(THREE, chest, 'Freya necklace'); jewel.visible = necklace;
  const amber = lambert(THREE, 0xffb030, { emissive: 0x000000 }), shine = new THREE.Color(0xff9a20);
  mesh(new THREE.TorusGeometry(.098, .014, 5, 18).rotateX(Math.PI / 2 - .5), gold, 0, .165, .055, 1, 1, 1, jewel);
  const drops = [-2, -1, 0, 1, 2].map(i => { const drop = addGroup(THREE, jewel, 'Amber drop', i * .042, .118 + Math.abs(i) * .014, .148 - Math.abs(i) * .011), big = i ? .021 : .03; mesh(round, gold, 0, -.008, 0, .011, .011, .011, drop); mesh(round, amber, 0, -.02 - big, 0, big, big * 1.3, big * .8, drop); return { drop, i }; });
  // The flower she smells.
  const flower = addGroup(THREE, joint('rightWrist'), 'Freya flower', 0, -.08, .02); flower.rotation.x = 2.4; mesh(new THREE.CylinderGeometry(.008, .01, .26, 5), leaf, 0, .06, 0, 1, 1, 1, flower); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, cream, Math.sin(a) * .04, .2, Math.cos(a) * .04, .032, .016, .032, flower); } mesh(round, gold, 0, .21, 0, .026, .02, .026, flower);

  const travel = createTravel({ x, z, yaw }, FREYA_POSES), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7 });
  const wanted = Object.fromEntries(FREYA_POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: REACTIONS.length,
    apply(t, v) { for (const name of REACTIONS) wanted[name] = name === REACTIONS[v] ? hold(t * REACTION, [.05, 1.7], .8) : 0; }, rest() { for (const name of REACTIONS) wanted[name] = 0; } });
  let time = 0, swing = 0;
  const freya = {
    id: 'freya', name: 'Freya', object, travel, joint, height: FREYA_HEIGHT, expression: 'smile', gaze: { yaw: 0, pitch: 0 },
    hit: createHitBox(THREE, object, { y: FREYA_HEIGHT * .55, radius: FREYA_HEIGHT * .4, name: 'Freya hit area' }),
    get busy() { return tap.active || FREYA_POSES.some(name => shown[name] > .03); },
    /** In turn: she giggles, or turns up her nose. */
    onTap() { const name = REACTIONS[tap.trigger()]; sound(name === 'giggle' ? 'giggle' : 'hmph'); return name; },
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; swing += step * 6;
      tap.update(step);
      for (const name of REACTIONS) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      const p = name => Math.max(travel[name], shown[name]), refuse = p('refuse'), proud = p('proud') * (1 - refuse), giggle = p('giggle') * (1 - refuse) * (1 - proud), sniff = p('sniff'), shake = p('shake'), wave = p('wave'), walk = p('walk');
      const busy = Math.min(1, refuse + proud + giggle), breath = Math.sin(time * 1.8), jolly = Math.sin(swing * 1.7) * giggle;
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { hip: .28, knee: .3, armFree: 1 - Math.min(1, busy + sniff + wave) }) + .008 * jolly;
      turn('chest', .015 * breath + .2 * refuse - .1 * proud + .05 * giggle + .02 * jolly); turn('spine', .1 * refuse - .05 * proud);
      turn('head', .05 * refuse - .28 * proud + .12 * giggle + .12 * sniff + freya.gaze.pitch, .42 * shake * Math.sin(swing * .95) + .5 * proud + freya.gaze.yaw + .08 * Math.sin(time * .6) * (1 - busy), .1 * giggle);
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        const right = s < 0 ? 1 : 0;
        turn(`${side}Shoulder`, .5 * refuse - .8 * proud - 1.25 * right * giggle - .95 * right * sniff * (1 - busy), -s * (.6 * proud + .45 * right * giggle + .5 * right * sniff * (1 - busy)), s * (.16 + .22 * refuse));
        turn(`${side}Elbow`, -.14 - .12 * refuse - 1.45 * proud - 1.75 * right * giggle - 1.75 * right * sniff * (1 - busy));
      }
      wavePose(turn, wave * (1 - busy), swing, { side: 'left' });
      flower.scale.setScalar(Math.max(.01, Math.min(1, sniff * 3)));
      skirt.rotation.x = .03 * Math.sin(time * 1.3) - .12 * refuse; skirt.rotation.z = .025 * Math.sin(time * 1.1) + .05 * shake * Math.sin(swing * .95 - 1);
      for (const { braid, s } of braids) { braid.rotation.x = -.16 + .05 * Math.sin(time * 1.5 + s) - .12 * refuse; braid.rotation.z = s * .08 + .3 * shake * Math.sin(swing * .95 - .8) + .05 * jolly; }
      for (const { drop, i } of drops) { drop.rotation.z = .06 * Math.sin(time * 1.8 + i) + .75 * refuse * Math.sin(swing * 1.05 + i * .5); drop.rotation.x = -.22 * refuse; }
      amber.emissive.copy(shine).multiplyScalar(.12 + .9 * refuse);
      face.update(step, { expression: refuse > .4 ? 'surprised' : 'smile', closed: proud > .5 || giggle > .5 || sniff > .6, talking: refuse > .4 });
    },
    reset() { tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); face.reset(); for (const name of FREYA_POSES) shown[name] = 0; time = swing = 0; freya.gaze.yaw = freya.gaze.pitch = 0; freya.update(0); },
  };
  freya.update(0);
  return freya;
}


const CAT_SCALE = .8;
/**
 * One of the two big cats who pull Freya's wagon: a soft row of cushions between two pairs of
 * paws. `cat.held` (a height, or 0) lifts only its middle: the paws stay on the ground and the
 * cat gets longer and longer, as in the old tale where Thor could not lift a cat.
 */
export function createCat(THREE, scene, kit, { id, name, x, z, yaw = 0, coat, stripe, awake = 1, sound = () => {} }) {
  const { mesh, round } = kit, object = addGroup(THREE, scene, name, x, 0, z, yaw), fur = lambert(THREE, coat), mark = lambert(THREE, stripe), white = lambert(THREE, 0xfff6e8), black = lambert(THREE, 0x2a2024), pink = lambert(THREE, 0xf09aa4), green = lambert(THREE, 0x9ad46a, { emissive: 0x1c3408 }), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 });
  object.scale.setScalar(CAT_SCALE);
  const N = 9, spine = Array.from({ length: N }, (_, i) => { const link = addGroup(THREE, object, 'Cat cushion'); const k = i / (N - 1), r = .3 + .07 * Math.sin(Math.PI * k); mesh(round, i % 2 ? mark : fur, 0, 0, 0, r, r * .95, .27, link); mesh(round, white, 0, -.09, 0, r * .8, r * .78, .24, link); return { link, k }; });
  const legs = [[-1, .1], [1, .1], [-1, .92], [1, .92]].map(([s, k]) => { const leg = addGroup(THREE, object, 'Cat leg', s * .2, 0, -.62 + 1.24 * k), paw = mesh(round, white, s * .2, .07, -.56 + 1.24 * k, .12, .08, .16, object); paw.name = 'Cat paw'; mesh(new THREE.CylinderGeometry(.105, .085, 1, 8), fur, 0, .5, 0, 1, 1, 1, leg); return { leg, k }; });
  const head = addGroup(THREE, object, 'Cat head'); mesh(round, fur, 0, 0, 0, .33, .29, .28, head); mesh(round, white, 0, -.1, .2, .17, .12, .12, head); mesh(round, pink, 0, -.045, .31, .035, .025, .02, head); mesh(round, mark, 0, .2, .08, .06, .09, .17, head);
  const lids = [-1, 1].map(s => { mesh(new THREE.ConeGeometry(.12, .25, 4), fur, s * .2, .3, -.02, 1, 1, .6, head).rotation.z = -s * .28; mesh(new THREE.ConeGeometry(.07, .16, 4), pink, s * .195, .285, .035, 1, 1, .4, head).rotation.z = -s * .28; mesh(round, mark, s * .29, -.05, .06, .05, .04, .1, head); const eye = addGroup(THREE, head, 'Cat eye', s * .125, .045, .245); mesh(round, green, 0, 0, 0, .055, .06, .025, eye); mesh(round, black, 0, 0, .02, .018, .048, .012, eye); for (const w of [-1, 0, 1]) mesh(kit.box, white, s * .27, -.1 + w * .035, .24, .22, .008, .008, head).rotation.z = s * w * .16; return eye; });
  mesh(new THREE.TorusGeometry(.24, .04, 6, 16), gold, 0, -.17, -.1, 1, .9, 1, head).rotation.x = Math.PI / 2 - .5; mesh(round, gold, 0, -.33, .13, .065, .07, .065, head);
  const tail = []; let at = addGroup(THREE, object, 'Cat tail'); for (let i = 0; i < 5; i++) { if (i) at = addGroup(THREE, at, 'Cat tail link', 0, .2, 0); mesh(round, i % 2 ? mark : i === 4 ? white : fur, 0, .1, 0, .09, .14, .09, at); tail.push(at); }
  const react = createReaction(v => sound(v ? 'purr' : 'meow'), { duration: 2.6, variations: 2 });
  let time = x, phase = 0, up = 0, middle = 0;
  const cat = {
    id, name, object, held: 0, purr: 0, look: 0, /** The height of its middle. */ get middle() { return middle * CAT_SCALE; }, hit: createHitBox(THREE, object, { y: .6, radius: .9, name: `${name} hit area` }), onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step); time += step; phase += step * 6;
      const stretching = react.variation === 0 ? amount : 0, purring = Math.max(cat.purr, react.variation === 1 ? amount : 0);
      const base = .36 + .24 * Math.max(awake, stretching) + .008 * Math.sin(time * 1.6), rest = base + .32 * stretching;
      middle = Math.max(rest, cat.held / CAT_SCALE); up = middle - base;
      const y = k => base + up * Math.sin(Math.PI * k) ** 1.15;
      for (const { link, k } of spine) link.position.set(.015 * purring * Math.sin(phase * 3 + k * 5), y(k), -.62 + 1.24 * k);
      for (const { leg, k } of legs) leg.scale.y = Math.max(.1, y(k));
      const lift = up * .16;
      head.position.set(0, base + .36 + lift, .86 - .05 * up); head.rotation.x = .12 * (1 - awake) - .16 * Math.min(1, up) + .04 * Math.sin(time * .9); head.rotation.y = cat.look + .15 * Math.sin(time * .5) * awake; head.rotation.z = .16 * purring * Math.sin(phase * .5);
      const sleepy = Math.max(1 - awake, 0) * (1 - Math.min(1, up * 1.6 + amount)), shut = Math.max(sleepy, purring) > .5 ? .12 : time % 3.4 < .14 ? .12 : 1;
      for (const eye of lids) eye.scale.y += Math.max(-9 * step, Math.min(9 * step, shut - eye.scale.y));
      tail[0].position.set(0, y(0) + .04, -.8); tail.forEach((link, i) => { const tall = Math.min(1, awake + up); link.rotation.x = i ? .3 * tall : -1.35 + .65 * tall; link.rotation.z = (i ? .62 : .5) * (1 - tall) + (.08 + .14 * Math.min(1, amount + up)) * Math.sin(time * 1.7 - i * .7); });
    },
    reset() { react.reset(); time = x; phase = 0; cat.held = cat.purr = cat.look = 0; for (const eye of lids) eye.scale.y = 1; cat.update(0); },
  };
  cat.update(0);
  return cat;
}
