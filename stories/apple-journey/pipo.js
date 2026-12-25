import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { lerp } from './props.js';

// Pipo, a cheerful piece of apple: red peel at the back and round the edge, cream flesh with
// his face in front, a stem and two leaves for hair. His skin is smooth, not faceted.

/** The outline of an apple, [radius, height] from its foot to the dimple on top (about 1.5 high). */
const OUTLINE = [[.001, .1], [.3, .02], [.52, .1], [.72, .34], [.84, .7], [.86, 1], [.76, 1.28], [.56, 1.44], [.34, 1.47], [.16, 1.4], [.001, 1.3]];
const MIDDLE = .76, INNER = .87, PEEL = .3, FLESH = .55; // the flesh is a smaller apple that bulges out in front
/** How wide the apple is at height y (its side, not the dimples). */
export function radiusAt(y) {
  const side = OUTLINE.slice(1, 9), i = Math.max(1, side.findIndex(([, top]) => top >= y)), [r0, y0] = side[i - 1], [r1, y1] = side[i];
  return lerp(r0, r1, Math.max(0, Math.min(1, (y - y0) / (y1 - y0))));
}
/** A point on the flesh, `out` in front of it. */
export function onFlesh(x, y, out = 0) {
  const r = INNER * radiusAt((y - MIDDLE) / INNER + MIDDLE);
  return [x, y, FLESH * Math.sqrt(Math.max(0, r * r - x * x)) + out];
}

/** An apple; `front` flattens its front half, `size` scales it round its middle. */
export function appleGeometry(THREE, { front = 1, back = 1, size = 1, sides = 32 } = {}) {
  const geometry = new THREE.LatheGeometry(OUTLINE.map(([r, y]) => new THREE.Vector2(r, y)), sides).rotateY(Math.PI), at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) { const z = at.getZ(i); at.setXYZ(i, at.getX(i) * size, (at.getY(i) - MIDDLE) * size + MIDDLE, z * size * (z > 0 ? front : back)); }
  geometry.computeVertexNormals();
  // The lathe's first and last column share a place (at the back): one normal for both, so no seam shows.
  const normal = geometry.attributes.normal, one = new THREE.Vector3(), two = new THREE.Vector3(), end = sides * OUTLINE.length;
  for (let j = 0; j < OUTLINE.length; j++) { one.fromBufferAttribute(normal, j).add(two.fromBufferAttribute(normal, end + j)).normalize(); for (const i of [j, end + j]) normal.setXYZ(i, one.x, one.y, one.z); }
  return geometry;
}

/** What Pipo does, all at rest. A scene sets these channels every frame. */
export const REST = Object.freeze({
  x: 0, y: 0, z: 0, yaw: 0, lean: 0, roll: 0, // where he is; lean forward, roll to his side
  size: 1, squash: 0, // squash > 0 is flat and wide, < 0 is long and thin
  left: 0, right: 0, wave: 0, step: 0, // arms up, 0..1; wave of the right arm; feet that skip
  open: 0, glow: 0, // mouth open, shining with energy
  soft: 0, // chewed: he wobbles like jelly, his peel is paler and his leaves hang down
  gold: 0, // golden Pipo, the sugar and vitamins that go on into the blood (from scene 5)
  brown: 0, // the leftover of scene 9: brown all over, and his leaves gone
});

export function createPipo(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Pipo'), body = addGroup(THREE, object, 'Pipo body');
  object.rotation.order = body.rotation.order = 'YXZ';
  const shiny = (color, shininess = 60) => new THREE.MeshPhongMaterial({ color, specular: 0x6a5048, shininess });
  const peel = shiny(0xe5322d), flesh = shiny(0xfff0c4, 20), limb = shiny(0xc9302c), warm = new THREE.Color(0xffa826), fresh = peel.color.clone(), chewed = new THREE.Color(0xf0705a);
  const gold = [[peel, 0xffb81e], [flesh, 0xfff08a], [limb, 0xf29a12]].map(([skin, tint]) => ({ skin, own: skin.color.clone(), tint: new THREE.Color(tint) }));
  const mud = [[peel, 0x7a4a24], [flesh, 0xa97840], [limb, 0x5e3818]].map(([skin, tint]) => ({ skin, tint: new THREE.Color(tint) }));
  mesh(appleGeometry(THREE, { front: PEEL }), peel, 0, 0, 0, 1, 1, 1, body).name = 'Pipo peel';
  mesh(appleGeometry(THREE, { front: FLESH, back: .8, size: INNER }), flesh, 0, 0, 0, 1, 1, 1, body).name = 'Pipo flesh';
  // Light on his peel, yellow freckles on his back.
  const gleam = new THREE.MeshBasicMaterial({ color: 0xffe4dc });
  for (const [x, y, a, b] of [[-.6, 1.2, .06, .12], [.62, 1.18, .04, .07]]) { const r = radiusAt(y), spark = mesh(round, gleam, x, y, -Math.sqrt(Math.max(0, r * r - x * x)), a, b, .03, body); spark.name = 'Gleam'; }
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * .3, y = .45 + (i * 5 % 9) * .09, r = radiusAt(y) - .008; mesh(round, matte(0xffb04a), Math.sin(a) * r, y, Math.cos(a) * r, .03, .035, .03, body); }

  // Face.
  const ball = new THREE.SphereGeometry(1, 16, 12), ink = new THREE.MeshLambertMaterial({ color: 0x33211c }), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x606060 });
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, body, 'Pipo eye', ...onFlesh(s * .25, .95), s * .18), lid = addGroup(THREE, body, 'Pipo closed eye', ...onFlesh(s * .25, .93, .03), s * .18);
    mesh(ball, white, 0, 0, 0, .165, .205, .08, eye); mesh(ball, ink, -s * .02, -.01, .05, .112, .15, .05, eye); mesh(ball, white, -.045, .06, .09, .04, .052, .02, eye); mesh(ball, white, .035, -.06, .094, .02, .026, .013, eye);
    mesh(new THREE.TorusGeometry(.125, .023, 6, 14, Math.PI), ink, 0, -.04, 0, 1, 1, 1, lid);
    return { eye, lid };
  });
  for (const s of [-1, 1]) mesh(ball, matte(0xff9a8a), ...onFlesh(s * .46, .68, -.005), .11, .07, .03, body).rotation.y = s * .4;
  const smile = addGroup(THREE, body, 'Pipo smile', ...onFlesh(0, .68, .01)), mouth = addGroup(THREE, body, 'Pipo mouth', ...onFlesh(0, .62, -.01));
  mesh(new THREE.TorusGeometry(.13, .024, 6, 16, Math.PI * .9).rotateZ(Math.PI * 1.05), ink, 0, 0, 0, 1, 1, 1, smile);
  mesh(ball, matte(0x8c2430), 0, 0, 0, .16, .14, .05, mouth); mesh(ball, matte(0xff7a86), 0, -.06, .03, .1, .055, .03, mouth);

  // Stem and leaves, which swing after his moves.
  const tuft = addGroup(THREE, body, 'Pipo leaves', 0, 1.32, -.04), stem = mesh(new THREE.CylinderGeometry(.035, .05, .36, 7), matte(0x7a4e2c), .02, .16, 0, 1, 1, 1, tuft); stem.rotation.z = -.12;
  const leaves = [[1, .3, 0x5cb344], [-1, .2, 0x7fcb54]].map(([s, y, tint]) => {
    const leaf = addGroup(THREE, tuft, 'Pipo leaf', .02, y, 0), blade = mesh(ball, matte(tint), s * .24, .02, 0, .26, .035, .13, leaf); blade.rotation.z = s * .1;
    mesh(ball, matte(0x3f8f34), s * .24, .045, 0, .22, .02, .012, leaf).rotation.z = s * .1; return { leaf, s };
  });

  // Arms and feet.
  const bone = new THREE.CylinderGeometry(.075, .065, .42, 10).translate(0, -.2, 0);
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, s < 0 ? 'Pipo left arm' : 'Pipo right arm', s * .8, .74, .06); mesh(bone, limb, 0, 0, 0, 1, 1, 1, arm).name = 'Arm'; mesh(ball, limb, 0, -.45, 0, .12, .12, .12, arm).name = 'Hand'; return arm; });
  const feet = [-1, 1].map(s => { const foot = addGroup(THREE, body, 'Pipo foot', s * .3, .06, .12); mesh(ball, limb, 0, 0, 0, .17, .1, .23, foot).name = 'Foot'; return foot; });

  const hit = createHitBox(THREE, object, { radius: 1.1, y: .9, name: 'Pipo hit area' }), pose = { ...REST };
  let time = 0, blink = 0;
  const swing = raise => .4 + 2.25 * raise; // 0 hangs down beside the body, 1 points up
  return {
    id: 'pipo', object, hit, pose, onTap() { sound('hello'); },
    /** Puts every channel back at rest, then sets the given ones. */
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt; blink = (blink + dt) % 4.1;
      const p = pose, flat = p.squash + .014 * Math.sin(time * 2.2) + .035 * p.soft * Math.sin(time * 4.6), sway = Math.sin(time * 1.7);
      object.visible = p.size > .02; object.position.set(p.x, p.y, p.z); object.rotation.y = p.yaw; object.scale.setScalar(object.visible ? p.size : 1);
      body.rotation.set(p.lean, 0, p.roll + .025 * Math.sin(time * 1.3)); body.scale.set(1 + flat * .5, 1 - flat, 1 + flat * .5);
      arms[0].rotation.set(-.25, 0, -swing(p.left) - .06 * sway); arms[1].rotation.set(-.25, 0, swing(Math.max(p.right, p.wave * .85)) + .06 * sway + p.wave * .3 * Math.sin(time * 7));
      feet.forEach((foot, i) => { foot.position.y = .06 + .14 * p.step * Math.max(0, Math.sin(time * 9 + i * Math.PI)); });
      tuft.rotation.set(-.45 * Math.sin(p.lean), 0, .05 * sway); for (const { leaf, s } of leaves) leaf.rotation.z = s * (.22 - .5 * p.soft + .08 * Math.sin(time * 2.3 + s) + .5 * Math.max(-.4, Math.min(.6, -flat * 2)));
      const shut = blink > 3.92 ? 1 - Math.abs(blink - 4.01) / .09 : 0;
      for (const { eye, lid } of eyes) { eye.scale.y = Math.max(.06, 1 - shut); eye.visible = shut < .9; lid.visible = !eye.visible; }
      mouth.visible = p.open > .05; mouth.scale.set(.7 + .3 * p.open, Math.max(.05, p.open), 1); smile.visible = !mouth.visible;
      peel.color.copy(fresh).lerp(chewed, p.soft);
      for (const { skin, own, tint } of gold) { if (skin !== peel) skin.color.copy(own); skin.color.lerp(tint, p.gold); skin.emissive.copy(warm).multiplyScalar(.42 * p.glow + .22 * p.gold); }
      for (const { skin, tint } of mud) skin.color.lerp(tint, p.brown);
      tuft.scale.setScalar(Math.max(.001, 1 - p.brown));
    },
    reset() { time = blink = 0; Object.assign(pose, REST); },
  };
}
