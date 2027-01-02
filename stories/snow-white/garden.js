import { addGroup } from '../../core/geometry.js';
import { createGreenery } from '../../core/greenery.js';
import { createPainter } from '../../core/painter.js';
import { createPatternGround, hash2 } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { FLOWER_BEDS, createFlowerGarden } from './flower-garden.js';
import { createRoyalCastle } from './castle.js';
const TAU = Math.PI * 2;

export function gardenGround(x, z) {
  // Keep the whole playable orbit flat; the castle's hill is outside it (its front slope is lower: a film may look over the gate).
  return Math.abs(x) < 18 && z < -18 && z > -46 ? (z > -25.5 ? 6.5 : 30) : 0;
}
/** True where the paving, a bed, the fountain or a bench keeps the grass away. */
const built = (x, z) => Math.hypot(x, z) < 3.5 || (Math.abs(x) < 1.5 && Math.abs(z) < 15.6) || (Math.abs(z) < 1 && Math.abs(x) < 12.6) ||
  FLOWER_BEDS.some(bed => ((x - bed.x) / (bed.rx + .45)) ** 2 + ((z - bed.z) / (bed.rz + .45)) ** 2 < 1) || Math.hypot(x + 3.55, z + 1.5) < 1.9 || (Math.abs(Math.abs(x) - 9) < .7 && (Math.abs(z + 3) < 1.2 || Math.abs(z - 4) < 1.2));
const castleView = (x, z) => Math.abs(x) < 27 && z < -11 && z > -50;

/** Round and spiral box trees in pots, and rose arches where the garden paths end: one painted mesh. */
function topiary(THREE, scene) {
  const paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), drum = new THREE.CylinderGeometry(1, 1, 1, 12), pot = new THREE.CylinderGeometry(.3, .22, .42, 12), leaf = (x, y) => (y < -.2 ? 0x3f7a42 : y < .5 ? 0x55954a : 0x76b05a), rose = [0xf6a6b8, 0xfff2ea, 0xe4637f];
  for (const [x, z, kind] of [[-3.1, 2.35, 0], [3.1, 2.35, 0], [-3.1, -6.3, 1], [3.1, -6.3, 1], [-8.1, 1.9, 1], [8.1, 1.9, 1], [-8.1, -1.9, 0], [8.1, -1.9, 0], [-2.6, 12.2, 0], [2.6, 12.2, 0]]) {
    paint.add(pot, 0xcf8a5e, { at: [x, .21, z] }); paint.add(drum, 0xdc9a6c, { at: [x, .42, z], scale: [.34, .07, .34] }); paint.add(drum, 0x7a5638, { at: [x, .6, z], scale: [.045, .4, .045] });
    if (kind) for (let i = 0; i < 9; i++) paint.add(ball, leaf, { at: [x + .1 * Math.cos(i * 1.5), .72 + i * .125, z + .1 * Math.sin(i * 1.5)], scale: [.34 - .031 * i, .13, .34 - .031 * i] });
    else { paint.add(ball, leaf, { at: [x, .98, z], scale: [.36, .35, .36] }); paint.add(ball, leaf, { at: [x, 1.45, z], scale: [.22, .22, .22] }); }
  }
  for (const [x, z, yaw] of [[0, 14.9, 0], [0, -14.9, 0], [-12.9, 0, Math.PI / 2], [12.9, 0, Math.PI / 2]]) {
    const place = (u, y, d) => [x + u * Math.cos(yaw) + d * Math.sin(yaw), y, z - u * Math.sin(yaw) + d * Math.cos(yaw)];
    for (const d of [-.38, .38]) { for (const s of [-1, 1]) paint.add(drum, 0xf3ead6, { at: place(s * 1.5, 1.1, d), scale: [.06, 2.2, .06] }); paint.add(new THREE.TorusGeometry(1.5, .055, 6, 20, Math.PI), 0xf3ead6, { at: place(0, 2.2, d), turn: [0, yaw, 0] }); }
    for (let i = 0; i < 54; i++) {
      const u = i / 53, on = u * 7.6 - 3.8, bow = Math.abs(on) < 2.36, a = on / 1.5, side = Math.sign(on), h = hash2(i, x + z), at = bow ? [Math.sin(a) * 1.5, 2.2 + Math.cos(a) * 1.5] : [side * 1.5, 2.2 - (Math.abs(on) - 2.36) * 1.5], r = .2 + .1 * h;
      paint.add(ball, leaf, { at: place(at[0], at[1], (h - .5) * .5), scale: [r, r * .85, r] });
      if (i % 2) for (const d of [-.44, .44]) paint.add(new THREE.IcosahedronGeometry(.1, 0), rose[i % 3], { at: place(at[0] + (h - .5) * .2, at[1] + .05, d) });
    }
  }
  return paint.mesh('Topiary and rose arches', scene, { flatShading: true });
}

export function createRoyalGarden(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, stone = matte(0xe4cfaa), wood = matte(0xa8714c);
  scene.add(createPatternGround(THREE, { size: 220, segments: 104, tint(x, z, h) {
    const palette = Math.hypot(x, z) < 15 ? [0x8fb86f, 0x92bb72, 0x95bd74, 0x8eb86e] : [0x8ebc73, 0x99c77b, 0x85ae71, 0x94bb77];
    return palette[Math.floor(h * 4)];
  } }));
  const castle = createRoyalCastle(THREE, scene, kit);
  createGreenery(THREE, scene, { open: (x, z) => !built(x, z) && !(z < -17 && Math.abs(x) < 20), trees: (x, z) => !castleView(x, z), from: 17, to: 58, count: 170, tufts: 1300, reach: 18, near: [-1, 1].flatMap(s => [[s * 12.4, -5.2, 4.4], [s * 12.8, 5.4, 4.8], [s * 11.6, 10.2, 5.6, 'poplar'], [s * 15, -9.6, 5.8, 'poplar']]) });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, g = addGroup(THREE, scene, 'Cloud', Math.cos(a) * 44, 18 + i % 3 * 3, Math.sin(a) * 44); for (let j = 0; j < 4; j++) mesh(round, matte(0xffffff), (j - 1.5) * 1.6, Math.sin(j) * .4, 0, 2.1, 1.05, 1.25, g); }
  createFlowerGarden(THREE, scene, kit); topiary(THREE, scene);
  // Stone benches with curved backs in the middle ground.
  for (const x of [-9, 9]) for (const z of [-3, 4]) {
    const bench = addGroup(THREE, scene, 'Garden bench', x, 0, z, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    for (let i = 0; i < 3; i++) mesh(box, wood, 0, .56, -.16 + .17 * i, 1.8, .06, .14, bench);
    for (let i = 0; i < 9; i++) mesh(box, wood, (i - 4) * .2, .86 + .03 * Math.cos((i - 4) * .5), -.27, .07, .5 + .1 * Math.cos((i - 4) * .36), .04, bench).rotation.x = -.12;
    mesh(box, wood, 0, 1.14, -.31, 1.84, .09, .08, bench);
    for (const s of [-1, 1]) { mesh(box, stone, s * .72, .27, 0, .16, .54, .5, bench); mesh(box, stone, s * .9, .8, -.05, .09, .07, .5, bench); mesh(round, stone, s * .9, .82, .2, .08, .08, .08, bench); }
  }
  return castle;
}
export function createFountain(THREE,scene,kit,{x=-3.55,z=-1.5,sound}){
  const {mesh,matte,round}=kit, object=addGroup(THREE,scene,'Royal fountain',x,0,z);
  const stone = matte(0xe8dcc6), shade = matte(0xcdbfa6), water = matte(0x5baec7), pale = matte(0xbfe6ee), leaf = matte(0x5f9a55), lily = matte(0xf9d6e0);
  const turned = (points, n = 26) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n);
  mesh(turned([[1.56, 0], [1.56, .1], [1.42, .16], [1.4, .36], [1.5, .46], [1.54, .56], [1.44, .6], [1.3, .56], [1.28, .3]]), stone, 0, 0, 0, 1, 1, 1, object);
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; mesh(round, shade, Math.sin(a) * 1.42, .27, Math.cos(a) * 1.42, .1, .12, .05, object).rotation.y = a; }
  mesh(new THREE.CylinderGeometry(1.31, 1.31, .05, 28), water, 0, .42, 0, 1, 1, 1, object);
  mesh(turned([[.42, .4], [.38, .52], [.2, .62], [.15, .9], [.24, 1.06], [.15, 1.2], [.2, 1.36]], 16), stone, 0, 0, 0, 1, 1, 1, object);
  mesh(turned([[0, 1.34], [.24, 1.36], [.6, 1.5], [.74, 1.62], [.7, 1.66], [.6, 1.58], [0, 1.54]], 22), stone, 0, 0, 0, 1, 1, 1, object);
  mesh(new THREE.CylinderGeometry(.62, .62, .03, 22), water, 0, 1.6, 0, 1, 1, 1, object);
  mesh(turned([[.16, 1.6], [.1, 1.72], [.09, 1.9], [.17, 2], [.12, 2.06], [0, 2.07]], 14), stone, 0, 0, 0, 1, 1, 1, object);
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7; mesh(round, stone, Math.sin(a) * .09, 2.13, Math.cos(a) * .09, .05, .11, .03, object).rotation.set(.4, a, 0, 'YXZ'); } mesh(round, matte(0xf2c45c), 0, 2.17, 0, .07, .08, .07, object);
  // Water lilies float in the basin.
  for (const [a, r, flower] of [[.5, 1, 1], [1.05, .82, 0], [2.7, 1.02, 1], [3.9, .88, 0], [5, 1.04, 1]]) { const px = Math.sin(a) * r, pz = Math.cos(a) * r; mesh(new THREE.CylinderGeometry(.17, .17, .018, 10, 1, false, a, 5.6), leaf, px, .455, pz, 1, 1, 1, object); if (flower) for (let i = 0; i < 6; i++) { const b = i * TAU / 6; mesh(round, i % 2 ? lily : matte(0xffffff), px + Math.sin(b) * .05, .5, pz + Math.cos(b) * .05, .03, .07, .02, object).rotation.set(.6, b, 0, 'YXZ'); } }
  for (const r of [.5, .9]) mesh(new THREE.TorusGeometry(r, .012, 4, 30).rotateX(Math.PI / 2), pale, 0, .448, 0, 1, 1, 1, object);
  const droplets=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055,0),matte(0xa3e4ee),72);
  droplets.name='Flowing fountain droplets';droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);droplets.frustumCulled=false;object.add(droplets);
  const dummy=new THREE.Object3D();
  let time=0,react=3,strength=0;
  function update(dt){time+=dt;react+=dt;const target=hold(react,[0,2.4],.65);strength+=Math.max(-dt*2,Math.min(dt*2,target-strength));
    for(let i=0;i<72;i++){const a=Math.floor(i/9)*TAU/8,u=(time*.85+i%9/9)%1;const r=.13+(1.15+.10*strength)*u;dummy.position.set(Math.sin(a)*r,2.13+(1+strength*.45)*Math.sin(Math.PI*u)-1.7*u,Math.cos(a)*r);dummy.scale.setScalar(.75+.25*Math.sin(Math.PI*u));dummy.updateMatrix();droplets.setMatrixAt(i,dummy.matrix);}droplets.instanceMatrix.needsUpdate=true;}
  const hit=createHitBox(THREE,object,{radius:1.5,y:1});
  update(0);
  return{id:'fountain',object,hit,onTap(){react=0;sound('water');},update,reset(){time=0;react=3;strength=0;update(0);}};
}
