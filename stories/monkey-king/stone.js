import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The magic stone of scene 1, on its rocky ledge: a big round grey boulder veined
// with gold. `pose({ glow, crack, open })` drives it (0..1 each): it glows, golden
// cracks spread over it, and it opens like an egg (two halves fall apart, the cap
// pops off and lands beside it). A tap (once open or not) makes it glow and wobble.
export const STONE_HEIGHT = 2.6;

export function createMagicStone(THREE, scene, kit, { x = 0, z = 0, ledge = .45, sound = () => {} } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const rock = matte(0x9a958a), rock2 = matte(0x86817a), moss = matte(0x6f9a4a);
  const object = addGroup(THREE, scene, 'Magic stone', x, 0, z);
  // The ledge: a low flat rock platform with steps of rock round it.
  const base = addGroup(THREE, object, 'Stone ledge');
  mesh(new THREE.CylinderGeometry(1.9, 2.2, ledge, 9), rock2, 0, ledge / 2, 0, 1, 1, 1, base);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + .3;
    mesh(facet, i % 2 ? rock : rock2, Math.sin(a) * 2.1, .2, Math.cos(a) * 2.1, .55, .35, .5, base).rotation.y = a;
    if (i % 3 === 0) mesh(facet, moss, Math.sin(a) * 2.05, .45, Math.cos(a) * 2.05, .4, .12, .35, base);
  }
  // The boulder in three pieces: a glowing material of its own (named parts: they move).
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0xb4ada0, emissive: 0x000000, flatShading: true });
  const gold = new THREE.MeshLambertMaterial({ color: 0xf2c440, emissive: 0x6a4a00, flatShading: true });
  const egg = addGroup(THREE, object, 'Stone egg', 0, ledge, 0);
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const halves = [-1, 1].map(s => {
    const pivot = addGroup(THREE, egg, 'Stone half', s * .95, 0, 0);
    const half = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8, s < 0 ? Math.PI * 1.5 : Math.PI * .5, Math.PI, Math.PI * .28, Math.PI * .72), stoneMat);
    half.name = 'Stone shell';
    half.scale.set(1.05, 1.25, 1);
    half.position.set(-s * .95, 1.25, 0);
    pivot.add(half);
    // Gold veins on each half.
    for (let i = 0; i < 3; i++) {
      const vein = new THREE.Mesh(new THREE.BoxGeometry(.05, .7, .05), gold);
      vein.name = 'Gold vein';
      vein.position.set(-s * .95 + s * (.55 + i * .12), 1 + i * .35, .75 - i * .2);
      vein.rotation.set(.3, 0, s * (.5 - i * .3));
      pivot.add(vein);
    }
    return pivot;
  });
  const cap = addGroup(THREE, egg, 'Stone cap', 0, 2.15, 0);
  const capMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI * .28), stoneMat);
  capMesh.name = 'Stone cap shell';
  capMesh.scale.set(1.05, 1.25, 1);
  capMesh.position.y = -1.25 + .1;
  cap.add(capMesh);
  // Golden cracks that spread over the front before it opens.
  const cracks = addGroup(THREE, egg, 'Golden cracks', 0, 1.3, 0);
  const crackLines = [[0, .4, .95, .7, .2], [-.25, .05, .98, .6, -.6], [.3, -.2, .95, .5, .7], [0, -.45, .9, .55, .1], [-.5, .4, .8, .4, 1]].map(([cx, cy, cz, len, rot]) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(.06, len, .04), gold);
    line.name = 'Golden crack';
    line.position.set(cx, cy, cz);
    line.rotation.z = rot;
    cracks.add(line);
    return line;
  });
  const glowColor = new THREE.Color(0xffc23a), dark = new THREE.Color(0x000000);
  let state = { glow: 0, crack: 0, open: 0 }, wobble = 0, flash = 0, clock = 0;
  const tap = createTapReaction({ duration: 2.2, apply(p) { flash = pulse(p); wobble = hold(p, [.05, .6], .3); }, rest() { flash = 0; wobble = 0; } });
  const stone = {
    id: 'magic-stone', object, egg, halves, cap,
    hit: createHitBox(THREE, object, { y: 1.5, radius: 1.6, name: 'Stone hit area' }),
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound('stone'); },
    pose({ glow = 0, crack = 0, open = 0 } = {}) { state = { glow, crack, open }; },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step; tap.update(step);
      const { glow, crack, open } = state;
      stoneMat.emissive.copy(dark).lerp(glowColor, Math.min(1, .45 * glow + .35 * flash + .05 * Math.sin(clock * 2) * glow));
      gold.emissive.copy(dark).lerp(glowColor, Math.min(1, .3 + .5 * Math.max(glow, flash)));
      cracks.visible = crack > .01 && open < .05; // gone once the shell breaks open
      crackLines.forEach((line, i) => { line.scale.y = Math.max(.01, Math.min(1, crack * 1.6 - i * .15)); });
      // Opening: the halves tip outward, the cap pops up, turns and lands on the ledge.
      halves.forEach((pivot, i) => { pivot.rotation.z = (i ? -1 : 1) * .95 * open; });
      const capT = open;
      cap.position.set(1.4 * capT, 2.15 + 1.4 * Math.sin(Math.PI * Math.min(1, capT)) - 1.35 * capT, .6 * capT);
      cap.rotation.set(0, 0, -2.4 * capT);
      egg.rotation.z = .05 * wobble * Math.sin(clock * 5) + .03 * crack * (1 - open) * Math.sin(clock * 6);
    },
    reset() { state = { glow: 0, crack: 0, open: 0 }; wobble = 0; flash = 0; clock = 0; tap.reset(); stone.update(0); },
  };
  stone.update(0);
  return stone;
}
