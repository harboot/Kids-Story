// The festival's long neon tubes: upright ones round the back and sides, arches over the stage
// and strips on the floor. Each colour glows and swells on its own.
const TINTS = [0xff3d9a, 0x33e6ff, 0xffe53d, 0x5cff7a, 0xb46bff];

export function createNeon(THREE, scene, kit, { half, back, front }) {
  const hall = kit.group(scene, 'Neon'), posts = kit.shapes(kit.group(hall, 'Neon posts', .0013, .0021, .0017));
  const tubes = TINTS.map(tint => { const material = new THREE.MeshBasicMaterial({ color: tint }); material.userData.recolors = true; return material; });
  const glows = TINTS.map(tint => new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .16, depthWrite: false }));
  const up = new THREE.CylinderGeometry(1, 1, 1, 8), arch = [new THREE.TorusGeometry(half - .2, .07, 6, 56, Math.PI), new THREE.TorusGeometry(half - .2, .19, 6, 56, Math.PI)];
  const tube = (i, x, y, z, length, turn = 0, lie = 0) => {
    for (const [material, r] of [[tubes[i % 5], .07], [glows[i % 5], .19]]) kit.mesh(up, material, x, y, z, r, length, r, hall).rotation.set(lie, 0, turn);
  };
  // Upright tubes on dark feet: a whole row at the back and more down both sides.
  for (let i = 0; i <= 16; i++) { const x = -half + .3 + i * (half * 2 - .6) / 16, high = 3.2 + 1.3 * Math.abs(Math.sin(i * .9)); tube(i, x, high / 2 + .2, back - .15, high); posts.box(0x262c48, x, .1, back - .15, .34, .2, .34); }
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) { const z = back + 1.2 + i * 1.45; tube(i + 2, side * (half - .12), 1.9, z, 3.2); posts.box(0x262c48, side * (half - .12), .1, z, .34, .2, .34); }
  // Arches high over the stage.
  [back + .4, back + 3, back + 5.6, back + 8.2].forEach((z, i) => { kit.mesh(arch[0], tubes[(i + 1) % 5], 0, 0, z, 1, 1, 1, hall); kit.mesh(arch[1], glows[(i + 1) % 5], 0, 0, z, 1, 1, 1, hall); });
  // Flat strips along the front edge and the sides of the floor.
  for (let i = 0; i < 8; i++) tube(i, -half + 1.1 + i * 2.1, .09, front - .12, 1.8, Math.PI / 2);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) tube(i + 3, side * (half - .5), .09, back + 1.6 + i * 2.3, 2, 0, Math.PI / 2);
  let time = 0;
  function draw() { tubes.forEach((material, i) => material.color.set(TINTS[i]).multiplyScalar(.85 + .15 * Math.sin(time * 3 + i * 1.3))); glows.forEach((material, i) => { material.opacity = .16 + .07 * Math.sin(time * 3 + i * 1.3); }); }
  return { update(dt) { time += dt; draw(); }, reset() { time = 0; draw(); } };
}
