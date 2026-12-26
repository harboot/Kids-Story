// Jellyfish and little fish that glow in the dark water.
export const JELLIES = Object.freeze([[-4.6, 3, -3.2, 0xff9ad8], [1, 3.9, -3.6, 0x8ff0ff], [5.4, 4.4, -1.6, 0xc8a8ff]].map(Object.freeze));
export const FISH = Object.freeze([[-4, 1.9, -3, 1.3], [3.4, 2.6, -3.4, 1.5], [-.6, 1.6, -3.6, 1.1], [5.8, 1.9, .4, .8], [-6, 3.8, .6, .9]].map(Object.freeze));

export function createSeaLife(THREE, scene, kit) {
  const { group, mesh, shapes, round } = kit;
  const glow = tint => { const m = new THREE.MeshBasicMaterial({ color: tint }); m.userData.recolors = true; return m; };
  const jellies = JELLIES.map(([x, y, z, tint], i) => {
    const jelly = group(scene, `Jellyfish ${i + 1}`, x, y, z), skin = glow(tint), bell = group(jelly, 'Bell');
    mesh(new THREE.SphereGeometry(.45, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), skin, 0, 0, 0, 1, .8, 1, bell); for (let k = 0; k < 10; k++) mesh(round, skin, Math.sin(k / 10 * 6.283) * .43, -.02, Math.cos(k / 10 * 6.283) * .43, .08, .06, .08, bell);
    for (let k = 0; k < 6; k++) for (let n = 0; n < 5; n++) mesh(round, skin, Math.sin(k) * .24 + Math.sin(n + k) * .05, -.15 - n * .17, Math.cos(k) * .24, .04, .09, .04, jelly);
    return { jelly, bell, skin, tint, x, y, z };
  });
  const fish = FISH.map(([x, y, z, radius], i) => {
    const body = group(scene, `Fish ${i + 1}`), s = shapes(body), skin = glow([0xffd23a, 0x6cf0c0, 0xff9a5a, 0x8fd0ff, 0xf6e06a][i]);
    mesh(round, skin, 0, 0, 0, .12, .15, .28, body); s.ball(0x1d222b, .1, .03, .16, .03); s.ball(0x1d222b, -.1, .03, .16, .03);
    const tail = group(body, 'Fish tail', 0, 0, -.27); mesh(new THREE.ConeGeometry(.14, .22, 4), skin, 0, 0, -.08, .3, 1, 1, tail).rotation.x = Math.PI / 2;
    return { body, tail, x, y, z, radius, i };
  });
  let time = 0, lit = 0;
  return {
    /** `shine` 0..1: how brightly they glow. */
    update(dt, shine = 1) {
      time += dt; lit = shine;
      for (const [i, { jelly, bell, skin, tint, x, y, z }] of jellies.entries()) { jelly.position.set(x, y + .25 * Math.sin(time * .8 + i * 2), z); bell.scale.set(1 + .09 * Math.sin(time * 2.4 + i), 1 - .09 * Math.sin(time * 2.4 + i), 1 + .09 * Math.sin(time * 2.4 + i)); skin.color.set(tint).multiplyScalar(.45 + .55 * lit); }
      for (const { body, tail, x, y, z, radius, i } of fish) { const a = time * (.5 + i * .07) + i * 1.3; body.position.set(x + Math.cos(a) * radius, y + .1 * Math.sin(time * 1.4 + i), z + Math.sin(a) * .35); body.rotation.y = Math.atan2(-Math.sin(a) * radius, Math.cos(a) * .35); tail.rotation.y = .5 * Math.sin(time * 8 + i); }
    },
    reset() { time = lit = 0; },
  };
}
