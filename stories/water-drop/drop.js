import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createInstances, lerp } from './props.js';

// The water drops with a face. Their bodies are smooth and shiny, not faceted like the
// rest of the world: they are made of water (stories/water-drop/SCENES.md).

/** The outline of a drop, [radius, height] from its foot to its tip (about 2.1 high). */
const OUTLINE = [[.001, 0], [.34, .03], [.6, .16], [.76, .36], [.82, .6], [.8, .84], [.71, 1.07], [.57, 1.3], [.42, 1.52], [.28, 1.73], [.16, 1.92], [.07, 2.06], [.001, 2.12]];
const CURL = .34; // how far the tip bends to the side
/** How wide the drop is at height y. */
export function radiusAt(y) {
  const i = Math.max(1, OUTLINE.findIndex(([, top]) => top >= y)), [r0, y0] = OUTLINE[i - 1], [r1, y1] = OUTLINE[i];
  return lerp(r0, r1, (y - y0) / (y1 - y0));
}
const curlAt = y => CURL * Math.max(0, y - 1.15) ** 2;

/** A drop's body: a lathe with a curled tip, painted from `deep` at its foot to `light` at its tip. */
export function dropGeometry(THREE, { deep, light, round = 1, sides = 28 }) {
  const geometry = new THREE.LatheGeometry(OUTLINE.map(([r, y]) => new THREE.Vector2(r, y)), sides).rotateY(Math.PI), at = geometry.attributes.position;
  const low = new THREE.Color(deep), high = new THREE.Color(light), c = new THREE.Color(), colors = [];
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i); c.copy(low).lerp(high, Math.min(1, (y / 2.1) ** .8)); colors.push(c.r, c.g, c.b);
    at.setXYZ(i, (at.getX(i) + curlAt(y)) * round, y, at.getZ(i) * round);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  // The lathe's first and last column share a place (now at the back): one normal for both, so no seam shows.
  const normal = geometry.attributes.normal, one = new THREE.Vector3(), two = new THREE.Vector3(), end = sides * OUTLINE.length;
  for (let j = 0; j < OUTLINE.length; j++) { one.fromBufferAttribute(normal, j).add(two.fromBufferAttribute(normal, end + j)).normalize(); for (const i of [j, end + j]) normal.setXYZ(i, one.x, one.y, one.z); }
  return geometry;
}

const LOOKS = Object.freeze({
  plip: Object.freeze({ name: 'Plip', size: 1, round: 1, deep: 0x1c7fe0, light: 0xa8ecff, limb: 0x49b4f4, cheek: 0xff8fb0, shell: 0xff9ec4 }),
  plop: Object.freeze({ name: 'Plop', size: .76, round: 1.12, deep: 0x14a89a, light: 0xb8fbe4, limb: 0x46d0bc, cheek: 0xffa08a, shell: null }),
});

/** What a drop does, all at rest. A scene sets these channels on `drop.pose` every frame. */
export const REST = Object.freeze({
  x: 0, y: 0, z: 0, yaw: 0, lean: 0, roll: 0, // where it is; lean forward, roll to its side
  size: 1, squash: 0, // squash > 0 is flat and wide, < 0 is long and thin
  left: 0, right: 0, wave: 0, // arms up, 0..1; wave of the right arm
  sleep: 0, open: 0, warm: 0, clear: 0, vapour: 0, mud: 0, shell: 1, // eyes shut, mouth open, glowing in the sun, see-through, pale and footless like mist, brown with mud; Plip's shell clip
});

export function createDrop(THREE, scene, kit, who, { sound = () => {} } = {}) {
  const look = LOOKS[who], { mesh, round, matte } = kit, object = addGroup(THREE, scene, look.name), body = addGroup(THREE, object, `${look.name} body`);
  object.rotation.order = body.rotation.order = 'YXZ';
  const wet = extra => new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0xa8dcf4, shininess: 70, transparent: true, opacity: .93, ...extra });
  const water = wet({ vertexColors: true }), limb = wet({ color: look.limb }), glow = new THREE.Color(0xffa040), pale = new THREE.Color(0xd8f0ff), mud = new THREE.Color(0xb88a50), own = [water, limb].map(skin => skin.color.clone()), wide = look.round;
  mesh(dropGeometry(THREE, look), water, 0, 0, 0, 1, 1, 1, body).name = `${look.name} water`;
  const onSkin = (x, y, out = 0) => { const r = radiusAt(y) * wide; return [x, y, Math.sqrt(Math.max(0, r * r - x * x)) + out]; };
  const put = (parent, tint, [x, y, z], a, b, c) => mesh(round, matte(tint), x, y, z, a, b, c, parent);
  // Light on its skin.
  const gleam = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const [x, y, a, b] of [[-.36, 1.24, .07, .15], [-.45, .99, .045, .06]]) { const spark = mesh(round, gleam, ...onSkin(x, y), a, b, .03, body); spark.name = 'Gleam'; spark.rotation.set(-.5, Math.asin(x / radiusAt(y)), 0, 'YXZ'); }
  // Face.
  const smooth = new THREE.SphereGeometry(1, 16, 12), ink = new THREE.MeshLambertMaterial({ color: 0x17284a }), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x707070 });
  const eyes = [-1, 1].map(s => {
    const [x, y, z] = onSkin(s * .27, .96), eye = addGroup(THREE, body, 'Eye', x, y, z, s * .3), lid = addGroup(THREE, body, 'Closed eye', x, y - .02, z + .05, s * .3);
    for (const one of [eye, lid]) { one.rotation.order = 'YXZ'; one.rotation.x = -.36; } // along the slope of its skin
    mesh(smooth, white, 0, 0, 0, .165, .21, .08, eye); mesh(smooth, ink, -s * .02, -.01, .05, .115, .155, .055, eye); mesh(smooth, white, -.05, .06, .095, .042, .055, .022, eye); mesh(smooth, white, .035, -.06, .1, .02, .026, .014, eye);
    mesh(new THREE.TorusGeometry(.13, .024, 6, 14, Math.PI).rotateZ(Math.PI), ink, 0, .03, 0, 1, 1, 1, lid);
    return { eye, lid };
  });
  for (const s of [-1, 1]) { const cheek = put(body, look.cheek, onSkin(s * .5, .7), .12, .075, .04); cheek.rotation.y = s * .65; }
  const [, my, mz] = onSkin(0, .66), smile = addGroup(THREE, body, 'Smile', 0, my + .05, mz + .01), mouth = addGroup(THREE, body, 'Mouth', 0, my, mz - .01);
  mesh(new THREE.TorusGeometry(.12, .024, 6, 16, Math.PI * .9).rotateZ(Math.PI * 1.05), ink, 0, 0, 0, 1, 1, 1, smile);
  mesh(smooth, matte(0x8c2440), 0, 0, 0, .15, .13, .05, mouth); mesh(smooth, matte(0xff7a90), 0, -.055, .03, .09, .055, .03, mouth);
  // Arms and feet.
  const bone = new THREE.CylinderGeometry(.1, .075, .42, 10).translate(0, -.2, 0);
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, s < 0 ? 'Left arm' : 'Right arm', s * .72 * wide, .8, .14); mesh(bone, limb, 0, 0, 0, 1, 1, 1, arm).name = 'Arm'; mesh(smooth, limb, 0, -.46, 0, .125, .125, .125, arm).name = 'Hand'; return arm; });
  const feet = [-1, 1].map(s => { const foot = mesh(smooth, limb, s * .3, .05, .22, .17, .1, .23, body); foot.name = 'Foot'; return foot; });
  let clip = null;
  if (look.shell) { // the pink shell that travels all the way round and home again
    const y = 1.62, shell = addGroup(THREE, body, 'Shell clip', curlAt(y) + .02, y, radiusAt(y) + .02); shell.rotation.set(-.5, 0, -.35); clip = shell;
    for (let i = 0; i < 5; i++) { const a = (i - 2) * .42, rib = put(shell, i % 2 ? 0xffc4dc : look.shell, [Math.sin(a) * .12, Math.cos(a) * .12, 0], .055, .13, .045); rib.rotation.z = -a; }
    put(shell, 0xfff0d8, [0, 0, .03], .05, .05, .04);
  }
  const hit = createHitBox(THREE, object, { radius: 1.15 * look.size, y: 1 * look.size, name: `${look.name} hit area` });
  const pose = { ...REST }; let time = 0, blink = 0;
  /** Arms: 0 hangs down beside the body, 1 points up. */
  const swing = raise => .42 + 2.25 * raise;
  const drop = {
    id: who, object, hit, pose, onTap() { sound('hello'); },
    /** Puts every channel back at rest, then sets the given ones. */
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt; blink = (blink + dt) % 4.3;
      const p = pose, size = Math.max(.001, p.size) * look.size, flat = p.squash + .018 * Math.sin(time * 2.1);
      object.visible = p.size > .02; object.position.set(p.x, p.y, p.z); object.rotation.y = p.yaw; object.scale.setScalar(size);
      body.rotation.set(p.lean, 0, p.roll + .025 * Math.sin(time * 1.3)); body.scale.set(1 + flat * .5, 1 - flat, 1 + flat * .5);
      arms[0].rotation.set(-.25, 0, -swing(p.left) - .06 * Math.sin(time * 1.7)); arms[1].rotation.set(-.25, 0, swing(Math.max(p.right, p.wave * .85)) + .06 * Math.sin(time * 1.7) + p.wave * .3 * Math.sin(time * 7));
      const shut = Math.max(p.sleep, blink > 4.12 ? 1 - Math.abs(blink - 4.21) / .09 : 0);
      for (const { eye, lid } of eyes) { eye.scale.y = Math.max(.06, 1 - shut); eye.visible = shut < .9; lid.visible = !eye.visible; }
      mouth.visible = p.open > .05; mouth.scale.set(.7 + .3 * p.open, Math.max(.05, p.open), 1); smile.visible = !mouth.visible;
      for (const [i, skin] of [water, limb].entries()) { skin.color.copy(own[i]).lerp(mud, p.mud); skin.opacity = lerp(.93, .5, Math.max(p.clear, .8 * p.vapour)); skin.emissive.copy(glow).multiplyScalar(.34 * p.warm); skin.emissive.r += pale.r * .4 * p.vapour; skin.emissive.g += pale.g * .4 * p.vapour; skin.emissive.b += pale.b * .4 * p.vapour; }
      if (clip) clip.visible = p.shell > .5;
      for (const foot of feet) foot.visible = p.vapour < .5;
    },
    reset() { time = blink = 0; Object.assign(pose, REST); },
  };
  return drop;
}

/** Eight tiny drops with faces that dance in a ring: `show(place)` with place(i) = [position, size, yaw]. */
export function createLittleDrops(THREE, scene, { count = 8, misty = false, tints = null } = {}) {
  const { size, ...look } = LOOKS.plip, tiny = dropGeometry(THREE, { ...look, sides: 14 }), smooth = new THREE.SphereGeometry(1, 10, 8);
  const bodies = createInstances(THREE, scene, 'Little drops', tiny, new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xa8dcf4, shininess: 70, ...(misty ? { transparent: true, opacity: .6, emissive: 0x4a5c66 } : {}) }), count);
  if (tints) for (let i = 0; i < count; i++) bodies.color(i, tints[i % tints.length]);
  const eyes = createInstances(THREE, scene, 'Little eyes', smooth, new THREE.MeshLambertMaterial({ color: 0x17284a }), count * 2);
  const smiles = createInstances(THREE, scene, 'Little smiles', new THREE.TorusGeometry(.12, .03, 5, 10, Math.PI).rotateZ(Math.PI), new THREE.MeshLambertMaterial({ color: 0x17284a }), count);
  const eyeZ = Math.sqrt(radiusAt(.96) ** 2 - .27 ** 2), all = [bodies, eyes, smiles];
  return {
    count,
    hide() { for (const { mesh } of all) mesh.visible = false; },
    show(place) {
      for (const { mesh } of all) mesh.visible = true;
      for (let i = 0; i < count; i++) {
        const [at, s, yaw] = place(i), on = (x, y, z) => [at[0] + s * (x * Math.cos(yaw) + z * Math.sin(yaw)), at[1] + s * y, at[2] + s * (z * Math.cos(yaw) - x * Math.sin(yaw))];
        bodies.put(i, at, s, [0, yaw, 0]); smiles.put(i, on(0, .74, radiusAt(.7) + .01), s, [0, yaw, 0]);
        for (const side of [0, 1]) eyes.put(i * 2 + side, on(side ? .27 : -.27, .96, eyeZ), [.12 * s, .17 * s, .06 * s], [0, yaw, 0]);
      }
    },
  };
}
