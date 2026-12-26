import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The cuddle robot: a small furry fox (original design, no real product). Lying like a loaf,
// with big eyes that close, ears that twitch, a long soft tail and a little heart light.
export const FOX = Object.freeze({ scale: 1.35, half: .42, length: 1.5 });
const METAL = 0xb4c0d0, SEAM = 0x6c7488, LIGHT = 0x66f0ff, FUR = 0xf0893a, DEEP = 0xd96a22, CREAM = 0xfff3dd, DARK = 0x4a2c26, INK = 0x2a1d22, PINK = 0xff9db0, TEAL = 0x3fb0a8;

export function createFox(THREE, parent, kit, { name = 'Fox', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), figure = group(object, `${name} figure`), body = group(figure, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  s.ball = s.orb;
  figure.scale.setScalar(FOX.scale);
  s.ball(FUR, 0, .26, -.06, .29, .24, .36); s.ball(CREAM, 0, .22, .18, .19, .18, .17);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; s.ball(i % 2 ? FUR : DEEP, Math.sin(a) * .2, .36 + .06 * Math.cos(a * 3), -.08 + Math.cos(a) * .24, .09, .07, .11); }
  for (const side of [-1, 1]) {
    // Front leg with a metal ankle and toe beans, and the folded back leg.
    s.ball(FUR, side * .15, .18, .22, .085, .15, .09); s.ball(CREAM, side * .13, .07, .34, .085, .07, .14);
    s.ring(METAL, side * .14, .085, .275, .07, .013, 28);
    for (const d of [-.035, 0, .035]) s.ball(DARK, side * .13 + d, .055, .465 - Math.abs(d) * .3, .014, .018, .012);
    s.ball(DEEP, side * .234, .16, -.24, .12, .15, .19); s.ball(CREAM, side * .24, .055, -.11, .07, .048, .11);
  }
  s.ring(TEAL, 0, .43, .2, .17, .032, 22).rotation.x = Math.PI / 2 + .3;
  // A robot under the fur: round joints with screws, a neck of metal rings, seams along the
  // back and a little hatch for charging.
  for (const side of [-1, 1]) for (const [x, y, z, r] of [[.35, .16, -.24, .068], [.232, .2, .22, .048]]) {
    // A joint set into the leg: a rim, a dark hub, a light in the middle and four screws.
    s.pipe(METAL, side * x, y, z, r, r, .024, 32).rotation.z = Math.PI / 2; s.ring(SEAM, side * (x + .013), y, z, r * .72, .006, 32).rotation.y = Math.PI / 2;
    s.pipe(SEAM, side * (x + .014), y, z, r * .42, r * .5, .012, 24).rotation.z = -side * Math.PI / 2; s.ball(LIGHT, side * (x + .022), y, z, .008, r * .18, r * .18);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; s.ball(INK, side * (x + .013), y + Math.sin(a) * r * .84, z + Math.cos(a) * r * .84, .007); }
  }
  // A small chest panel under the collar, round the heart.
  s.ring(METAL, 0, .378, .385, .062, .009, 32).rotation.x = -.45;
  for (let i = 0; i < 3; i++) s.ring(i % 2 ? SEAM : METAL, 0, .45 + i * .035, .22 + i * .008, .125 - i * .006, .016, 40).rotation.x = Math.PI / 2 + .2;
  for (let i = 0; i < 5; i++) s.box(METAL, 0, .515 - (i - 1.5) ** 2 * .016, -.24 + i * .09, .09, .014, .07);
  s.pipe(METAL, 0, .34, -.4, .07, .07, .03, 18).rotation.x = Math.PI / 2 - .3; s.ball(INK, -.02, .345, -.42, .014); s.ball(INK, .02, .345, -.42, .014);
  const heart = new THREE.MeshBasicMaterial({ color: 0x6a3040 }); heart.userData.recolors = true;
  for (const [x, y, r] of [[-.022, .39, .03], [.022, .39, .03], [0, .365, .028]]) mesh(kit.round, heart, x, y, .395, r, r, .018, body).name = 'Fox heart';
  const head = group(body, `${name} head`, 0, .6, .24), h = shapes(head);
  h.ball = h.orb;
  h.ball(FUR, 0, 0, 0, .27, .23, .23); for (const side of [-1, 1]) { h.ball(CREAM, side * .15, -.07, .11, .13, .11, .11); h.cone(FUR, side * .24, -.08, .04, .07, .17, 6).rotation.z = side * -1.9; }
  h.cone(CREAM, 0, -.06, .24, .1, .2, 14).rotation.x = Math.PI / 2; h.ball(INK, 0, -.045, .35, .038, .032, .03); h.ball(PINK, 0, -.115, .24, .035, .015, .03);
  for (const x of [-.04, 0, .04]) h.cone(DEEP, x, .23, .04, .025, .1, 5).rotation.z = -x * 6;
  // An antenna with a light, screws at the cheeks and a seam over the forehead.
  h.pipe(METAL, 0, .28, -.07, .012, .014, .18, 8); h.pipe(SEAM, 0, .2, -.07, .04, .05, .03, 14);
  const beacon = new THREE.MeshBasicMaterial({ color: LIGHT }); beacon.userData.recolors = true;
  mesh(kit.round, beacon, 0, .39, -.07, .04, .04, .04, head).name = 'Fox antenna light';
  for (const side of [-1, 1]) { h.pipe(METAL, side * .258, .02, .02, .045, .045, .022, 32).rotation.z = Math.PI / 2; h.ring(SEAM, side * .27, .02, .02, .028, .005, 28).rotation.y = Math.PI / 2; h.ball(LIGHT, side * .27, .02, .02, .008, .016, .016);
    for (const [y, tilt] of [[-.055, .14], [-.085, -.1]]) h.pipe(SEAM, side * .25, y, .19, .003, .004, .17, 6).rotation.set(0, side * .45, Math.PI / 2 + side * tilt);
    h.ball(CREAM, side * .1, .115, .19, .045, .018, .02).rotation.z = -side * .25; h.ring(METAL, side * .15, .19, -.02, .096, .012, 36).rotation.x = Math.PI / 2; }
  for (let i = 0; i < 4; i++) h.box(SEAM, 0, .222 - i * i * .006, .03 + i * .045, .014, .008, .035);
  const ears = [-1, 1].map(side => {
    const ear = group(head, `${name} ear`, side * .15, .17, -.02), e = shapes(ear);
    e.cone(FUR, 0, .12, 0, .11, .28, 8); e.cone(PINK, 0, .11, .045, .06, .18, 8); e.cone(DARK, 0, .23, 0, .045, .08, 8);
    ear.rotation.z = -side * .22;
    return ear;
  });
  const eyes = [-1, 1].map(side => {
    const lid = group(head, `${name} eye line`, side * .105, .03, .205), l = shapes(lid);
    l.ring(DARK, 0, .01, .012, .045, .009, 12, Math.PI).rotation.z = Math.PI;
    const eye = group(head, `${name} eye`, side * .105, .03, .208), e = shapes(eye);
    e.ball = e.orb;
    e.ball(INK, 0, 0, 0, .06, .068, .028); e.ball(0x9a5a2a, 0, -.018, .018, .034, .028, .016); e.ball(0xffffff, -.018, .024, .028, .018); e.ball(0xffffff, .02, -.012, .03, .008);
    return { eye, lid };
  });
  // The tail sweeps from behind round one side.
  const tail = group(body, `${name} tail`, 0, .17, -.36), t = shapes(tail);
  t.ball = t.orb;
  for (let i = 0; i < 13; i++) {
    // Soft fur segments with two metal joints between them, and a cream tip.
    const k = i / 12, at = q => [.38 * Math.sin(q * 2.2), .01 + .1 * Math.sin(q * 3), -.24 * Math.sin(q * 2.6)], size = .075 + .075 * Math.sin(k * 3);
    t.ball(i > 9 ? CREAM : i % 2 ? FUR : DEEP, ...at(k), size, size * .9, size);
    if (i === 3 || i === 8) {
      const ring = t.ring(METAL, ...at(k + 1 / 24), size * .97, .012, 32), ahead = new THREE.Vector3(...at(k + 1 / 12)), behind = new THREE.Vector3(...at(k));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ahead.sub(behind).normalize());
    }
  }
  const hit = hitArea ? createHitBox(THREE, object, { radius: .85, y: .55, name: `${name} hit area` }) : null;
  let time = 0, swing = 0, glow = 0;
  const pose = { open: 1, turn: 0, joy: 0, sleep: 0 };
  return {
    object, hit, pose,
    /** `open` 0..1 the eyes, `turn` the head (radians), `joy` 0..1, `sleep` 0..1 the head sinks. */
    set(channels) { Object.assign(pose, { open: 1, turn: 0, joy: 0, sleep: 0 }, channels); },
    update(dt) {
      time += dt; swing += dt * 6; glow += dt * 4;
      const { turn, joy, sleep } = pose, open = clamp01(pose.open) * (1 - sleep);
      body.scale.y = 1 + .03 * Math.sin(time * (1.9 - sleep));
      head.position.y = .6 - .17 * sleep; head.position.z = .24 + .06 * sleep;
      head.rotation.set(.3 * sleep - .15 * joy, turn + .1 * Math.sin(time * .6) * (1 - sleep), .1 * Math.sin(time * .9) * (1 - sleep) + .12 * joy * Math.sin(swing * .5));
      for (const { eye, lid } of eyes) { eye.scale.y = Math.max(.02, open); eye.visible = open > .12; lid.visible = open <= .12; }
      ears.forEach((ear, i) => { ear.rotation.x = .12 * joy * Math.sin(swing + i * 2) - .35 * sleep; });
      tail.rotation.y = .18 * Math.sin(time * 1.4) * (1 - sleep) + .3 * joy * Math.sin(swing);
      beacon.color.set(LIGHT).multiplyScalar(.45 + .55 * Math.max(open * .6, .5 + .5 * Math.sin(glow * .7)));
      heart.color.set(0x6a3040).lerp(glowColor, clamp01(Math.max(joy, .25 * sleep) * (.75 + .25 * Math.sin(glow))));
    },
    reset() { time = swing = glow = 0; },
  };
}
const glowColor = { r: 1, g: .36, b: .5, isColor: true };
