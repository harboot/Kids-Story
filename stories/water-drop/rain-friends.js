import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createPropSet, flyRound, lambert, shapesOf } from './props.js';

// Who is out in the rain in scene 5. RUMBLE is a gentle thundercloud; the others live on
// the meadow. All stay more than 10.2 m from Plip, off the ring where the camera turns.
export const RUMBLE = Object.freeze([-9, 4.9, -12]);
export const RAIN_PLACES = Object.freeze({ marmot: Object.freeze([5.4, -9.8]), mushrooms: Object.freeze([-4.4, -10.4]), bluebells: Object.freeze([11.4, -2.6]), goat: Object.freeze([10.4, -12.6]), hedgehog: Object.freeze([-11.2, 1.4]), ducks: Object.freeze([11.4, 6.6]), cabin: Object.freeze([-13.6, 8.8]) });
export const SWALLOWS = Object.freeze({ radius: 15.5, height: 5.4, speed: -.22 });
const inward = ([x, z]) => Math.atan2(-x, -z);
/** One soft flash, never a flicker: up in .15 s, then a slow fade. */
export const flashAt = s => (s < 0 ? 0 : smooth(s / .15) * (1 - smooth((s - .25) / .9)));

export function createRumble(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, scene, sound), INK = 0x1c2333, rumble = { light: 0, strike() { since = 0; } }; let since = 9, tapped = false;
  set.prop('rumble', 'Rumble', [RUMBLE[0], RUMBLE[2]], inward([RUMBLE[0], RUMBLE[2]]), { y: 0, radius: 2.7 }, 'storm', object => {
    object.position.y = RUMBLE[1]; const body = addGroup(THREE, object, 'Rumble body'), dark = lambert(THREE, 0x78839c, { emissive: 0x10141c }), pale = lambert(THREE, 0x98a4bc, { emissive: 0x181c26 }), glow = new THREE.Color(0xfff0a0);
    for (const [x, y, z, r, skin] of [[0, .1, 0, 1.6, pale], [-1.5, 0, -.3, 1.15, dark], [1.5, 0, -.3, 1.15, dark], [-.8, 1, -.5, 1.15, dark], [.7, 1.1, -.5, 1.25, dark], [-2.35, -.35, -.4, .7, pale], [2.35, -.35, -.4, .7, pale], [0, -.7, -.3, 1.2, dark]]) mesh(round, skin, x, y, z, r, r * .82, r * .8, body);
    const { ball } = own(body), eyes = [-1, 1].map(s => { const eye = addGroup(THREE, body, 'Rumble eye', s * .52, .42, 1.14), e = own(eye); e.ball(0xffffff, 0, 0, 0, .24, .28, .12); e.ball(INK, 0, -.03, .08, .14, .18, .07); e.ball(0xffffff, .05, .05, .15, .045, .055, .02); return eye; }), brows = [-1, 1].map(s => { const brow = addGroup(THREE, body, 'Rumble brow', s * .52, .84, 1.06); own(brow).ball(0x4c566c, 0, 0, 0, .3, .07, .09); return { brow, s }; });
    for (const s of [-1, 1]) ball(0xf0a0b0, s * .98, .02, 1.02, .2, .13, .08); const mouth = addGroup(THREE, body, 'Rumble mouth', 0, -.12, 1.27); own(mouth).ball(0x6c2438, 0, 0, 0, .24, .2, .07);
    const zigzag = new THREE.Shape(); [[.1, 0], [-.55, -1.5], [-.05, -1.4], [-.45, -3.1], [.6, -1.05], [.1, -1.15], [.55, 0]].forEach(([x, y], i) => zigzag[i ? 'lineTo' : 'moveTo'](x, y));
    const bolt = addGroup(THREE, object, 'Lightning', 0, -1.15, .3), skin = new THREE.MeshBasicMaterial({ color: 0xffe45c }), strike = new THREE.Mesh(new THREE.ExtrudeGeometry(zigzag, { depth: .16, bevelEnabled: false }), skin); strike.name = 'Lightning bolt'; bolt.add(strike);
    return (k, t, phase, dt) => { since = dt ? since + dt : 9; if (k > 0 && !tapped) since = 0; tapped = k > 0; const light = rumble.light = flashAt(since), roar = Math.max(k * .8, Math.min(1, smooth(since / .3)) * (1 - smooth((since - 1.6) / .7)));
      body.position.set(.06 * roar * Math.sin(t * 17), .16 * Math.sin(t * .8), 0); body.scale.setScalar(1 + .07 * roar + .02 * Math.sin(t * 1.4)); body.rotation.z = .04 * Math.sin(t * .6); mouth.scale.set(.6 + .7 * roar, .25 + 1.1 * roar, 1); for (const eye of eyes) eye.scale.y = t % 4.6 > 4.45 ? .1 : 1; for (const { brow, s } of brows) { brow.rotation.z = s * (-.18 + .4 * roar); brow.position.y = .84 + .08 * roar; }
      for (const one of [dark, pale]) one.emissive.copy(glow).multiplyScalar(.08 + .5 * light); bolt.visible = light > .02; bolt.scale.set(1, Math.max(.001, Math.min(1, light * 1.5)), 1); };
  }, { duration: 2.8 });
  return Object.assign(rumble, { targets: set.targets, update: set.update, reset() { since = 9; tapped = false; rumble.light = 0; set.reset(); } });
}

export function createRainFriends(THREE, world, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), INK = 0x1c2333, WHITE = 0xffffff, both = extra => ({ side: THREE.DoubleSide, ...extra });
  const prop = (id, name, hit, cue, build, options) => set.prop(id, name, RAIN_PLACES[id], inward(RAIN_PLACES[id]), hit, cue, build, options);

  // A marmot keeps dry under a big leaf.
  prop('marmot', 'Marmot', { y: 1.4, radius: 1.8 }, 'marmot', object => {
    const body = addGroup(THREE, object, 'Marmot body'), b = own(body), fur = 0xb07c4c, light = 0xe8c89c; b.ball(fur, 0, .85, 0, .62, .85, .55); b.ball(light, 0, .8, .2, .44, .64, .4); b.ball(fur, 0, 1.75, .06, .46, .42, .44); b.ball(light, 0, 1.63, .36, .26, .2, .2); b.ball(INK, 0, 1.73, .56, .08, .06, .05); b.box(WHITE, 0, 1.49, .52, .13, .13, .04);
    for (const s of [-1, 1]) { b.ball(fur, s * .33, 2.1, 0, .13); b.ball(INK, s * .19, 1.87, .43, .06); b.ball(WHITE, s * .17, 1.89, .485, .02); b.ball(fur, s * .28, .08, .28, .2, .12, .32); } b.ball(fur, 0, .3, -.6, .17, .15, .42); own(addGroup(THREE, body, 'Marmot arm', -.45, 1.1, .3)).ball(fur, 0, -.12, .1, .13, .3, .14);
    const hand = addGroup(THREE, body, 'Marmot leaf', .55, 1.15, .35), h = own(hand); h.ball(fur, -.05, -.08, 0, .14, .22, .14); h.pipe(0x5c9c40, 0, .75, 0, .05, .06, 1.8, 6); const leaf = mesh(new THREE.ConeGeometry(1.35, .5, 9, 1, true), lambert(THREE, 0x74c84c, both({ emissive: 0x102406 })), -.35, 1.75, -.2, 1, 1, 1, hand); leaf.name = 'Leaf roof';
    return (k, t, phase) => { body.position.y = .5 * k * Math.abs(Math.sin(phase * .55)); body.rotation.z = .04 * Math.sin(t * 1.1) + .1 * k * Math.sin(phase * .55); hand.rotation.set(0, .8 * k * Math.sin(phase * .4), .05 * Math.sin(t * .9) - .12 * k); };
  });

  // Raindrops drum on three mushrooms.
  prop('mushrooms', 'Mushrooms', { y: 1.3, radius: 2 }, 'drum', object => {
    const caps = [[-1.05, .2, 1.9, .95, 0xf0a03c], [.25, -.3, 2.7, 1.3, 0xe04c40], [1.35, .5, 1.4, .8, 0xe87898]].map(([x, z, h, r, tint], i) => { own(object).pipe(0xfff0d8, x, h / 2, z, r * .2, r * .3, h, 9); const cap = addGroup(THREE, object, 'Mushroom cap', x, h - .1, z); mesh(new THREE.SphereGeometry(r, 14, 6, 0, TAU, 0, Math.PI / 2).scale(1, .72, 1), lambert(THREE, tint), 0, 0, 0, 1, 1, 1, cap); mesh(new THREE.CircleGeometry(r, 14).rotateX(Math.PI / 2), lambert(THREE, 0xffe4c8), 0, 0, 0, 1, 1, 1, cap); for (let n = 0; n < 6; n++) { const a = n * 1.05 + i, up = n % 2 ? .55 : 1.0; own(cap).ball(WHITE, Math.sin(a) * r * Math.sin(up), r * .72 * Math.cos(up), Math.cos(a) * r * Math.sin(up), r * .13, r * .07, r * .13); } return { cap, r, h, x, z, i }; });
    const beads = createInstances(THREE, object, 'Drum drops', new THREE.IcosahedronGeometry(.09, 1), lambert(THREE, 0x8cd4fa, { emissive: 0x183848 }), 15);
    return (k, t, phase) => caps.forEach(({ cap, r, h, x, z, i }) => { const beat = Math.max(0, Math.sin(phase * .9 - i * 1.4)) ** 3, soft = .04 * Math.sin(t * 2 + i * 2); cap.scale.set(1 + .14 * k * beat, 1 - .32 * k * beat - soft, 1 + .14 * k * beat); for (let n = 0; n < 5; n++) { const u = (t * .9 + n / 5 + i * .3) % 1, a = n * 2.4 + i; beads.put(i * 5 + n, [x + Math.sin(a) * r * (.3 + .9 * u), h + r * .6 + (1 + .8 * k) * 4 * .5 * u * (1 - u) - .3 * u, z + Math.cos(a) * r * (.3 + .9 * u)], (.5 + .6 * k) * Math.sin(Math.PI * u) + .0001); } });
  });

  // Bluebells ring.
  prop('bluebells', 'Bluebells', { y: 1.8, radius: 2 }, 'bluebells', object => {
    const bells = [[-.8, .2, 2.5], [.1, -.3, 3.2], [.9, .3, 2.2]].flatMap(([x, z, h], i) => { const plant = addGroup(THREE, object, 'Bluebell plant', x, 0, z), b = own(plant); b.pipe(0x58a848, 0, h / 2, 0, .05, .08, h, 6); for (const s of [-1, 1]) b.ball(0x6cc054, s * .3, .45, 0, .36, .06, .14).rotation.z = s * .7; return [0, 1, 2].map(n => { const s = n % 2 ? 1 : -1, y = h - n * .55, bell = addGroup(THREE, plant, 'Bluebell', s * .36, y, .1), c = own(bell); own(plant).box(0x58a848, s * .18, y + .02, .05, .38, .05, .05); mesh(new THREE.CylinderGeometry(.13, .36, .55, 6, 1, true), lambert(THREE, [0x6c84f0, 0x8c74f0, 0x5c9cf4][i], both({ emissive: 0x141838 })), 0, -.28, 0, 1, 1, 1, bell); c.ball(0xffe070, 0, -.55, 0, .09); return { bell, n: i * 3 + n }; }); });
    return (k, t, phase) => { for (const { bell, n } of bells) bell.rotation.set(.1 * Math.sin(t * 1.3 + n), 0, .12 * Math.sin(t * 1.1 + n * 1.7) + .5 * k * Math.sin(phase * .8 + n)); };
  });

  // A mountain goat on its rock.
  prop('goat', 'Mountain goat', { y: 2.6, radius: 2.3 }, 'goat', object => {
    const rock = new THREE.DodecahedronGeometry(1.5, 0); mesh(rock, lambert(THREE, 0x98a0ac), 0, .4, 0, 1.2, .9, 1, object); mesh(rock, lambert(THREE, 0x848c9a), 1.5, 0, -.5, .7, .6, .7, object);
    const goat = addGroup(THREE, object, 'Goat', 0, 1.6, 0, .9), g = own(goat), coat = 0xfaf4e8, horn = 0x8c7050; g.ball(coat, 0, 1.15, 0, .48, .48, .8); g.ball(coat, 0, 1.3, -.8, .12, .22, .12); for (const s of [-1, 1]) for (const z of [-.5, .5]) { g.pipe(coat, s * .26, .45, z, .13, .09, .9, 7); g.pipe(0x4c4440, s * .26, .06, z, .1, .12, .14, 7); }
    const head = addGroup(THREE, goat, 'Goat head', 0, 1.5, .75), h = own(head); h.ball(coat, 0, .05, .05, .24, .4, .26); h.ball(coat, 0, .4, .26, .25, .25, .34); h.ball(0xe8c0b0, 0, .32, .54, .13, .1, .09); h.cone(coat, 0, .02, .42, .1, .4, 6).rotation.x = Math.PI; for (const s of [-1, 1]) { h.ball(INK, s * .19, .48, .42, .05); h.ball(coat, s * .34, .46, .16, .18, .07, .09); const one = mesh(new THREE.TorusGeometry(.36, .065, 6, 10, 2.1), lambert(THREE, horn), s * .12, .5, -.14, 1, 1, 1, head); one.rotation.y = Math.PI / 2; }
    return (k, t, phase) => { goat.position.y = 1.6 + .75 * k * Math.abs(Math.sin(phase * .5)); goat.rotation.z = .1 * k * Math.sin(phase); head.rotation.set(.1 * Math.sin(t * .9) - .1 * k, .3 * Math.sin(t * .5) + .3 * k * Math.sin(phase * .8), 0); };
  });

  // A hedgehog tucks in its nose and rocks.
  prop('hedgehog', 'Hedgehog', { y: .8, radius: 1.6 }, 'hedgehog', object => {
    const body = addGroup(THREE, object, 'Hedgehog body', 0, .8, 0), b = own(body), brown = lambert(THREE, 0x8c6444); b.ball(0x7a5438, 0, 0, -.1, .85, .78, .95); const up = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion(), angles = new THREE.Euler();
    const ways = Array.from({ length: 130 }, (_, i) => { const y = 1 - 2 * (i + .5) / 130, a = i * 2.39996, r = Math.sqrt(1 - y * y); return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r); }).filter(way => way.z < .5 && way.y > -.45); // none on its face or belly
    const spines = createInstances(THREE, body, 'Spines', new THREE.ConeGeometry(.09, .42, 4).translate(0, .2, 0), brown, ways.length); ways.forEach((way, i) => { angles.setFromQuaternion(turn.setFromUnitVectors(up, way), 'YXZ'); spines.put(i, [way.x * .78, way.y * .72, way.z * .88 - .1], 1, [angles.x, angles.y, angles.z]); });
    const face = addGroup(THREE, body, 'Hedgehog face', 0, -.12, .6), f = own(face); f.ball(0xf0d0a4, 0, 0, .1, .5, .46, .45); f.cone(0xf0d0a4, 0, -.05, .6, .22, .5, 9).rotation.x = Math.PI / 2; f.ball(INK, 0, -.03, .86, .1); for (const s of [-1, 1]) { f.ball(INK, s * .22, .14, .48, .06); f.ball(WHITE, s * .2, .17, .53, .02); f.ball(0xe0b888, s * .42, .3, .1, .15, .16, .08); f.ball(0xffa8a0, s * .33, -.08, .44, .08, .05, .04); own(object).ball(0xe0b888, s * .4, .1, .35, .17, .11, .24); }
    return (k, t, phase) => { face.scale.setScalar(1 - .75 * smooth(k)); face.position.z = .6 - .4 * smooth(k); body.rotation.x = .03 * Math.sin(t * 1.4) + .45 * k * Math.sin(phase * .5); body.position.y = .8 + .03 * Math.sin(t * 1.4) + .2 * k * Math.sin(phase * .5) ** 2; };
  });

  // A duck and three ducklings go round their pond.
  prop('ducks', 'Duck family', { y: .7, radius: 2.1 }, 'ducks', object => {
    mesh(new THREE.CircleGeometry(2.3, 26).rotateX(-Math.PI / 2), lambert(THREE, 0x62b4dc), 0, .03, 0, 1, 1, 1, object); const flock = [0, 1, 2, 3].map(i => { const duck = addGroup(THREE, object, 'Duck'), d = own(duck), small = i > 0, tint = small ? 0xffdc58 : 0xf6f0e4, s = small ? .5 : 1; duck.scale.setScalar(s); d.ball(tint, 0, .3, 0, .42, .34, .62); d.cone(tint, 0, .5, -.62, .2, .4, 6).rotation.x = -.9; d.ball(tint, 0, .75, .4, .16, .32, .18); d.ball(tint, 0, 1.08, .46, .25); d.ball(0xff9c34, 0, 1.03, .74, .14, .05, .18); for (const e of [-1, 1]) d.ball(INK, e * .15, 1.14, .62, .045); const wings = [-1, 1].map(e => { const wing = addGroup(THREE, duck, 'Duck wing', e * .36, .42, .1); own(wing).ball(small ? 0xffc83c : 0xe0d4c0, e * .06, -.05, -.15, .1, .2, .42); return { wing, e }; }); return { duck, wings, i }; }); let turn = 0;
    return (k, t, phase, dt) => { turn = dt ? turn + dt * (.35 + .5 * k) : 0; for (const { duck, wings, i } of flock) { const a = turn - i * .72 - (i ? .25 : 0); duck.position.set(Math.sin(a) * 1.5, .02 * Math.sin(t * 2 + i) + .35 * k * Math.max(0, Math.sin(phase * .7 + i)), Math.cos(a) * 1.5); duck.rotation.y = a + Math.PI / 2; for (const { wing, e } of wings) wing.rotation.z = e * (.06 + .9 * k * Math.sin(phase * .7 + i) ** 2); } };
  });

  // The cabin: warm windows, and a rabbit looks out of the door.
  prop('cabin', 'Cabin', { y: 2, radius: 3 }, 'cabin', object => {
    const { box, pipe } = own(object); for (let i = 0; i < 6; i++) box(i % 2 ? 0xa87448 : 0x986640, 0, .3 + i * .45, 0, 4.2, .43, 3.2); for (const s of [-1, 1]) { const roof = box(0xc85444, 0, 3.55, s * .98, 4.9, .2, 2.6); roof.rotation.x = s * .62; } const gable = new THREE.Shape(); gable.moveTo(-1.6, 0); gable.lineTo(1.6, 0); gable.lineTo(0, 1.2); mesh(new THREE.ExtrudeGeometry(gable, { depth: 4, bevelEnabled: false }).rotateY(Math.PI / 2), lambert(THREE, 0x986640), -2, 2.76, 0, 1, 1, 1, object); pipe(0x9aa2ac, 1.2, 4.3, -.6, .3, .32, 1.6, 6);
    const warm = new THREE.MeshLambertMaterial({ color: 0xffdc7c, emissive: 0xb07820 }); for (const s of [-1, 1]) { mesh(kit.box, warm, s * 1.4, 1.6, 1.62, .8, .8, .06, object); box(0xfff0d8, s * 1.4, 1.6, 1.66, .08, .8, .05); box(0xfff0d8, s * 1.4, 1.6, 1.66, .8, .08, .05); box(0xff7a90, s * 1.4, 1.1, 1.75, .9, .2, .25); }
    box(0x3c2818, 0, 1.05, 1.6, 1.1, 1.9, .06); const door = addGroup(THREE, object, 'Cabin door', -.55, 1.05, 1.68); mesh(kit.box, lambert(THREE, 0x4a90b8), .55, 0, 0, 1.1, 1.9, .1, door); const bunny = addGroup(THREE, object, 'Cabin rabbit', 0, .1, 1.35), r = own(bunny); r.ball(WHITE, 0, .5, 0, .34, .45, .3); r.ball(WHITE, 0, 1.12, .05, .3); r.ball(0xff9ab0, 0, 1.08, .34, .05); for (const s of [-1, 1]) { r.ball(WHITE, s * .13, 1.55, 0, .09, .34, .07); r.ball(INK, s * .12, 1.18, .3, .045); }
    const smoke = createInstances(THREE, object, 'Chimney smoke', new THREE.IcosahedronGeometry(.4, 1), lambert(THREE, 0xe8ecf4, { emissive: 0x404448 }), 9); return (k, t, phase) => { const open = smooth(k); door.rotation.y = -1.9 * open; bunny.position.set(0, .1 + .25 * k * Math.abs(Math.sin(phase * .5)), 1.2 + .8 * open); bunny.scale.setScalar(Math.max(.001, smooth(k * 1.4))); for (let i = 0; i < 9; i++) { const u = (t * .16 + i / 9) % 1; smoke.put(i, [1.2 + 1.2 * u * u + .15 * Math.sin(t + i), 5.1 + 3.2 * u, -.6], (.4 + 1.1 * u) * Math.min(1, 6 * u) * Math.min(1, 5 * (1 - u)) + .0001); } };
  }, { duration: 3.4 });

  // Swallows hunt under the clouds.
  flyRound(set, 'swallows', 'Swallows', SWALLOWS, { y: 0, radius: 2.2 }, 'swallows', 1.2, object => {
    const birds = [[0, 0, .6], [1.3, .5, -.9], [-1.1, -.3, -1]].map(([x, y, z], i) => { const bird = addGroup(THREE, object, 'Swallow', x, y, z), b = own(bird); b.ball(0x2c4478, 0, 0, 0, .2, .19, .5); b.ball(WHITE, 0, -.07, .03, .16, .15, .42); b.ball(0xd85c3c, 0, -.02, .42, .12, .11, .12); b.cone(0xffb040, 0, .02, .62, .04, .16, 5).rotation.x = Math.PI / 2; const wings = [-1, 1].map(s => { b.box(0x2c4478, s * .1, 0, -.68, .05, .03, .55).rotation.y = -s * .25; const wing = addGroup(THREE, bird, 'Swallow wing', s * .14, .05, .05); own(wing).ball(0x2c4478, s * .5, 0, -.1, .55, .035, .2); return { wing, s }; }); return { bird, wings, y, i }; });
    return (k, t, phase) => { for (const { bird, wings, y, i } of birds) { bird.position.y = y + .25 * Math.sin(t * 1.2 + i * 2) + 1 * k * Math.sin(phase * .45 + i) ** 2; bird.rotation.z = .4 * k * Math.sin(phase * .45 + i); for (const { wing, s } of wings) wing.rotation.z = s * (.1 + .4 * Math.sin(t * 5 + i) + .2 * k * Math.sin(phase + i)); } };
  });
  return { targets: set.targets, update: set.update, reset: set.reset };
}
