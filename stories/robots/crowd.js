// The festival's visitors, in front of the stage and at both sides, all looking at it and
// waving. Their bodies never move and are merged; the arms, hands and little lights are one
// instanced mesh each. Positions are on the meadow (y 0 there).
const SKIN = [0xf2c49a, 0xc98a5a, 0x8a5a3a, 0xe0a878], SHIRT = [0xe8493f, 0x3f8fd8, 0xffc21f, 0x57b85a, 0xc08af0, 0xff8a1f], HAIR = [0x3a2820, 0x6a4428, 0x2a2228, 0xb87838], GLOW = [0xff5a6a, 0xffd23a, 0x5ce08a, 0x6fb0f0, 0xc08af0];

/** Where everyone stands: { x, z, yaw (toward the stage), tall }. */
export const VISITORS = Object.freeze([
  // Three rows in front of the stage.
  ...Array.from({ length: 42 }, (_, i) => { const row = i % 3, n = Math.floor(i / 3); return { x: -8.8 + n * 1.36 + row * .45 + .12 * Math.sin(i * 3.1), z: 7.7 + row * 1.25 + .2 * Math.sin(i * 1.7), yaw: Math.PI, tall: 1 + .35 * ((i * .37) % 1) }; }),
  // And the crowds at both sides.
  ...[-1, 1].flatMap(side => Array.from({ length: 34 }, (_, i) => ({ x: side * (10.6 + (i % 5) * 1.35 + .3 * Math.sin(i * 3.1)), z: -5 + Math.floor(i / 5) * 1.75 + .4 * Math.sin(i * 1.7), yaw: -side * Math.PI / 2, tall: .8 + .35 * ((i * .37) % 1) }))),
].map(Object.freeze));

export function createCrowd(THREE, parent, kit) {
  const s = kit.shapes(kit.group(parent, 'Visitors', 0, 0, 0)), arms = [];
  VISITORS.forEach(({ x, z, yaw, tall }, i) => {
    const sin = Math.sin(yaw), cos = Math.cos(yaw), at = (side, ahead) => [x + side * cos + ahead * sin, z - side * sin + ahead * cos];
    const shirt = SHIRT[(i * 5) % 6];
    for (const leg of [-.12, .12]) { const [lx, lz] = at(leg, 0); s.box(0x3a4468, lx, tall * .22, lz, .16, tall * .46, .16); }
    s.pipe(shirt, x, tall * .72, z, .2, .27, tall * .62, 8); s.ball(SKIN[i % 4], x, tall * 1.22, z, .21);
    const [hx, hz] = at(0, -.05); s.ball(HAIR[(i * 3) % 4], hx, tall * 1.3, hz, .22, .19, .22);
    for (const eye of [-.07, .07]) { const [ex, ez] = at(eye, .2); s.ball(0x1d222b, ex, tall * 1.24, ez, .025); }
    // Both arms up in the front rows; most at the sides.
    for (const side of [-1, 1]) arms.push({ shoulder: at(side * .24, 0), y: tall * .96, yaw, side, length: .5 * tall, shirt, skin: SKIN[i % 4], phase: i * 1.7 + (side > 0 ? .5 : 0), speed: 3.2 + (i % 5) * .5, light: side > 0 && i % 2 === 0 ? GLOW[i % 5] : null });
  });
  const make = (name, geometry, material, tints) => {
    const mesh = new THREE.InstancedMesh(geometry, material, tints.length), color = new THREE.Color();
    tints.forEach((tint, i) => mesh.setColorAt(i, color.set(tint)));
    mesh.name = name; mesh.frustumCulled = false; parent.add(mesh);
    return mesh;
  };
  const lit = arms.filter(arm => arm.light !== null);
  const sleeves = make('Crowd arms', new THREE.BoxGeometry(.11, 1, .11), new THREE.MeshLambertMaterial(), arms.map(arm => arm.shirt));
  const hands = make('Crowd hands', new THREE.SphereGeometry(.085, 8, 6), new THREE.MeshLambertMaterial(), arms.map(arm => arm.skin));
  const lights = make('Crowd lights', new THREE.BoxGeometry(.13, .13, .13), new THREE.MeshBasicMaterial(), lit.map(arm => arm.light));
  const dummy = new THREE.Object3D(), matrix = new THREE.Matrix4(), up = new THREE.Vector3();
  let time = 0;
  function draw() {
    let glow = 0;
    arms.forEach((arm, i) => {
      // The hand swings from side to side above the shoulder.
      const lean = arm.side * .3 + .45 * Math.sin(time * arm.speed + arm.phase), [x, z] = arm.shoulder, across = Math.sin(lean);
      up.set(across * Math.cos(arm.yaw), Math.cos(lean), -across * Math.sin(arm.yaw));
      dummy.position.set(x + up.x * arm.length / 2, arm.y + up.y * arm.length / 2, z + up.z * arm.length / 2);
      dummy.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP, up); dummy.scale.set(1, arm.length, 1); dummy.updateMatrix(); sleeves.setMatrixAt(i, dummy.matrix);
      const hx = x + up.x * arm.length, hy = arm.y + up.y * arm.length, hz = z + up.z * arm.length;
      hands.setMatrixAt(i, matrix.makeTranslation(hx, hy, hz));
      if (arm.light !== null) lights.setMatrixAt(glow++, matrix.makeTranslation(hx + up.x * .14, hy + up.y * .14, hz + up.z * .14));
    });
    for (const mesh of [sleeves, hands, lights]) mesh.instanceMatrix.needsUpdate = true;
  }
  draw();
  return { update(dt) { time += dt; draw(); }, reset() { time = 0; draw(); } };
}
