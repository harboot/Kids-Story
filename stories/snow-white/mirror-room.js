import { addGroup } from '../../core/geometry.js';
import { scatter, treeGeometry } from '../../core/greenery.js';
import { wallWithHoles } from '../../core/outside.js';
import { createPainter } from '../../core/painter.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createSnowWhite } from './characters.js';

export const ROOM={halfWidth:5.8,back:-5.6,front:6.3,height:7.2};
const TAU=Math.PI*2;

// A closed royal chamber with an open-front outline. The camera never needs a wide exterior map.
export function createMirrorRoom(THREE, scene, kit, sound){
  const {mesh,matte,box,round}=kit,room=addGroup(THREE,scene,'Queen royal chamber',.0013,.0008,.0017);
  const own={box:(t,x,y,z,sx,sy,sz)=>mesh(box,matte(t),x,y,z,sx,sy,sz,room)};
  const b=own.box,{halfWidth:X,back:B,front:F,height:H}=ROOM,D=F-B,Z=(F+B)/2;
  b(0xd1b4a0,0,-.12,Z,X*2,.24,D);
  // Individual marble tiles, offset joints and a burgundy runner with gold embroidery.
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)b((i+j)%2?0xe6d4ba:0xc8b7a6,-X+(i+.5)*X/6,.012,B+(j+.5)*D/12,X/6-.025,.025,D/12-.025);
  b(0x74324f,-.3,.048,.25,5.3,.035,6.05);b(0xe4bc73,-.3,.07,.25,5.00,.012,5.76);b(0x8c3e5e,-.3,.083,.25,4.77,.014,5.52);
  for(let i=0;i<8;i++)for(const s of [-1,1])mesh(new THREE.OctahedronGeometry(.12),matte(0xe4bc73),-.3+s*2.12,.095,-2.1+i*.67,1,.05,1,room);
  const wall=0x9a787e,trim=0xd4b188,panel=0x73566c;
  wallWithHoles(own,wall,'x',{at:B,from:-X,to:X,height:H,holes:[{c:-3.7,y:3.65,w:1.9,h:2.7}]});
  for(const s of [-1,1])b(wall,s*X,H/2,Z,.34,H,D);
  b(0xf0ddc6,0,H+.12,Z,X*2+.3,.25,D);
  for(const y of [.22,1.18,6.72]){
    b(trim,0,y,B+.23,X*2,.13,.13);
    for(const s of [-1,1])b(trim,s*(X-.22),y,Z,.13,.13,D);
  }
  for(const x of [-5.3,-2.1,1.8,5.1]){
    b(panel,x,3.65,B+.25,.32,6.5,.19);b(trim,x,6.72,B+.36,.52,.28,.35);b(trim,x,.25,B+.36,.55,.35,.35);
  }
  for(const side of [-1,1])for(const z of [-3.5,-.4,2.65]){
    b(panel,side*(X-.19),3.1,z,.07,3.5,2.35);
    for(const dz of [-1.09,1.09])b(trim,side*(X-.145),3.1,z+dz,.09,3.5,.07);
    for(const dy of [-1.72,1.72])b(trim,side*(X-.145),3.1+dy,z,.09,.07,2.2);
  }
  // The window looks over the garden to the hills under a morning sky.
  addSkyDome(THREE, scene, { top: 0x6fb8e8, horizon: 0xe6f2ee, radius: 80 });
  const view = createPainter(THREE), hill = new THREE.IcosahedronGeometry(1, 2);
  for (const [x, y, z, sx, sy, sz, c] of [[-14, -8, -38, 26, 12, 10, 0x9fc9b4], [12, -9, -42, 30, 12, 10, 0xaed2c4], [-4, -9.4, -26, 20, 9, 8, 0x8ab86e], [-20, -9, -22, 16, 10, 9, 0x7fae64]]) view.add(hill, c, { at: [x, y, z], scale: [sx, sy, sz] });
  view.mesh('Hills beyond the window', scene, { flatShading: true });
  scatter(THREE, scene, treeGeometry(THREE), 'Garden trees beyond the window', Array.from({ length: 16 }, (_, i) => [-12 + i * 1.3, -2.2 - (i % 3) * .5, -11.5 - (i % 4) * 2.3, 4.2 + (i % 3) * .5, 4.6 + (i % 2), 4.2, i * 2, [0xffffff, 0xe4edcf, 0xf4d4dc][i % 3]]), { painted: true });
  for(const x of [-4.68,-3.7,-2.72])b(trim,x,3.65,B+.25,.09,2.85,.12);
  for(const y of [2.28,3.5,5.02])b(trim,-3.7,y,B+.25,2.05,.10,.12);
  // Velvet curtains in real folds, held by golden cords.
  for (const q of [-1, 1]) {
    const folds = new THREE.PlaneGeometry(.78, 3.3, 24, 12), at = folds.attributes.position;
    for (let i = 0; i < at.count; i++) { const u = at.getX(i) / .78 + .5, v = at.getY(i) / 3.3 + .5, tied = Math.exp(-(((v - .36) / .16) ** 2)); at.setXYZ(i, q * (u - .5) * .78 * (1 - .55 * tied) + q * .17 * tied, at.getY(i), .07 * Math.sin(u * 26) * (1 - .4 * tied)); }
    if (q < 0) { const order = folds.index.array; for (let i = 0; i < order.length; i += 3) [order[i], order[i + 1]] = [order[i + 1], order[i]]; } folds.computeVertexNormals();
    mesh(folds, matte(0x8a3550), -3.7 + q * 1.18, 3.62, B + .5, 1, 1, 1, room); mesh(new THREE.TorusGeometry(.19, .03, 6, 16).rotateX(Math.PI / 2), matte(0xe4bc73), -3.7 + q * 1.35, 3.16, B + .5, 1, 1, .7, room);
  }
  b(trim,-3.7,5.3,B+.49,2.7,.10,.18);
  // Delicate wire outline for the missing front wall, including its double door.
  const lines=[];const line=(a,c)=>lines.push(...a,...c);
  for(const [x,y,w,h] of [[0,H/2,X*2,H],[0,1.65,2.3,3.3],[-3.7,3.6,1.7,2.5],[3.7,3.6,1.7,2.5]]){
    const a=[x-w/2,y-h/2,F],c=[x+w/2,y-h/2,F],d=[x+w/2,y+h/2,F],e=[x-w/2,y+h/2,F];line(a,c);line(c,d);line(d,e);line(e,a);
  }
  line([0,0,F],[0,3.3,F]);
  const wire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3)),new THREE.LineBasicMaterial({color:0xb99c9b,transparent:true,opacity:.24}));
  wire.name='Front wall and door wireframe';room.add(wire);
  // Furniture: a vanity with bottles and an oval glass, a tufted throne, tapestries and candle stands.
  const wood = 0x674653, brass = 0xc99a54, furniture = addGroup(THREE, scene, 'Chamber furniture'), lathe = (points, n = 14) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const at = (x, z, yaw) => { const group = addGroup(THREE, furniture, 'Furniture', x, 0, z, yaw); return { group, box: (c, px, py, pz, sx, sy, sz) => mesh(box, matte(c), px, py, pz, sx, sy, sz, group), ball: (c, px, py, pz, sx, sy, sz) => mesh(round, matte(c), px, py, pz, sx, sy, sz, group), turned: (points, c, px, py, pz, s = 1) => mesh(lathe(points), matte(c), px, py, pz, s, s, s, group) }; };
  const vanity = at(-4.35, -1.3, Math.PI / 2 - .12), LEG = [[.05, 0], [.08, .05], [.05, .12], [.09, .4], [.05, .55], [.08, .62]];
  vanity.box(wood, 0, .86, 0, 1.9, .5, .8); vanity.box(brass, 0, 1.13, 0, 2.02, .06, .9); vanity.box(0xf0dfd0, 0, 1.17, 0, 1.94, .03, .82); for (const x of [-.85, .85]) for (const z of [-.3, .3]) vanity.turned(LEG, wood, x, 0, z);
  for (const x of [-.6, 0, .6]) { vanity.box(0x926478, x, .87, .41, .54, .32, .04); vanity.ball(brass, x, .87, .45, .05, .04, .03); }
  mesh(new THREE.TorusGeometry(.46, .05, 8, 28), matte(brass), 0, 1.78, -.28, .82, 1.15, 1, vanity.group); mesh(new THREE.CircleGeometry(.44, 24), matte(0xb9d3dc), 0, 1.78, -.28, .82, 1.15, 1, vanity.group); vanity.ball(0xe48aa0, 0, 2.36, -.26, .08, .08, .05);
  for (let i = 0; i < 5; i++) { const x = -.75 + i * .36, tall = .8 + (i * 7 % 4) * .18; if (i !== 2) { vanity.turned([[.08, 0], [.1, .08], [.08, .18], [.025, .24], [.025, .3], [.05, .31]], [0x8ec4b4, 0xc88a9c, 0x0, 0x94a0d4, 0xe0b46c][i], x, 1.18, .1 - (i % 2) * .12, tall); vanity.ball(brass, x, 1.2 + .34 * tall, .1 - (i % 2) * .12, .04, .05, .04); } }
  const stool = at(-3.3, -1.15, .3); stool.turned([[.3, .46], [.34, .5], [.34, .58], [.3, .62], [0, .66]], 0x8a3550, 0, 0, 0); for (let i = 0; i < 4; i++) stool.turned(LEG, wood, .2 * Math.sin(i * 1.57 + .8), 0, .2 * Math.cos(i * 1.57 + .8), .8);
  const throne = at(4.25, -2.2, -.75); for (const x of [-.62, .62]) { for (const z of [-.5, .5]) throne.turned(LEG, wood, x, 0, z); throne.box(wood, x, 1.18, .05, .13, .1, 1.15); throne.ball(brass, x, 1.2, .64, .09, .09, .09); throne.turned(LEG, wood, x, .62, .5); }
  throne.box(wood, 0, .7, 0, 1.42, .18, 1.25); throne.ball(0x8a3550, 0, .84, .04, .62, .14, .56); const back = new THREE.Shape(); back.moveTo(-.66, 0); back.lineTo(-.7, 1.5); back.quadraticCurveTo(-.6, 1.95, 0, 2.15); back.quadraticCurveTo(.6, 1.95, .7, 1.5); back.lineTo(.66, 0); const plate = new THREE.ExtrudeGeometry(back, { depth: .14, bevelEnabled: false, curveSegments: 8 });
  mesh(plate, matte(brass), 0, .72, -.66, 1, 1, 1, throne.group); mesh(plate, matte(0x8a3550), 0, .8, -.58, .86, .9, 1, throne.group); for (const [x, y] of [[0, 1.3], [-.28, 1.6], [.28, 1.6], [0, 1.9], [-.28, 2.2], [.28, 2.2], [0, 2.45]]) throne.ball(brass, x, y, -.43, .035, .035, .02); for (const x of [-.5, 0, .5]) throne.ball(x ? brass : 0x36a78f, x, 2.9 - .5 * x * x * 1.6, -.58, .1, .16, .07);
  for (const [x, z] of [[-2.15, -4.4], [2.55, -4.5]]) { const stand = at(x, z, 0); stand.turned([[.28, 0], [.28, .05], [.08, .14], [.05, .5], [.09, .8], [.04, .95], [.045, 1.75], [.09, 1.8]], brass, 0, 0, 0); for (const [dx, y] of [[-.28, 1.9], [0, 2.05], [.28, 1.9]]) { if (dx) mesh(new THREE.TorusGeometry(.14, .02, 5, 12, Math.PI), matte(brass), dx / 2, 1.82, 0, 1, 1, 1, stand.group).rotation.z = Math.PI; stand.box(0xfff0d0, dx, y, 0, .07, .22, .07); mesh(round, new THREE.MeshBasicMaterial({ color: 0xffdb8a }), dx, y + .17, 0, .035, .07, .035, stand.group); } }
  for (const [x, c, edge] of [[.05, 0x4a5a86, 0xe4bc73]]) { mesh(box, matte(edge), x, 4.95, B + .24, 2.7, 2.1, .03, room); mesh(box, matte(c), x, 4.95, B + .26, 2.5, 1.9, .03, room); for (let i = 0; i < 9; i++) mesh(new THREE.OctahedronGeometry(.1 + .05 * (i % 2)), matte(i === 4 ? 0xf6ecd0 : 0xe4bc73), x - 1 + (i % 3), 4.35 + Math.floor(i / 3) * .6, B + .29, .8, 1.2, .2, room); mesh(new THREE.CylinderGeometry(.04, .04, 3, 8).rotateZ(Math.PI / 2), matte(brass), x, 6.05, B + .28, 1, 1, 1, room); }
  const fire=addGroup(THREE,room,'Royal fireplace',3.75,0,B+.38);
  const f=(t,x,y,z,sx,sy,sz)=>mesh(box,matte(t),x,y,z,sx,sy,sz,fire);
  f(0x42333f,0,.77,0,1.55,1.5,.20);for(const s of [-1,1])f(trim,s*.96,1.04,.19,.34,2.08,.51);
  f(trim,0,1.99,.19,2.24,.3,.55);f(trim,0,.14,.35,2.31,.24,.98);
  f(0x65442f,0,.35,.49,.96,.19,.37);
  const flames=Array.from({length:5},(_,i)=>{const m=mesh(new THREE.ConeGeometry(.25,.75,7),new THREE.MeshBasicMaterial({color:i%2?0xffcd65:0xf88f4c}),-.45+i*.22,.68,.37,.8,1,.7,fire);m.name='Fire flame '+i;return m;});
  const light=new THREE.PointLight(0xffae65,3.2,5);light.position.set(0,1.05,.8);fire.add(light);
  const hit=createHitBox(THREE,fire,{radius:.95,y:1});
  let time=0,flare=4;
  const fireplace={id:'fireplace',object:fire,hit,onTap(){flare=0;sound('fire');},reset(){time=0;flare=4;},update(dt){time+=dt;flare+=dt;const k=hold(flare,[0,1.55],.5);flames.forEach((m,i)=>{m.scale.y=.75+.15*Math.sin(time*5+i*1.8)+.35*k;m.rotation.z=.07*Math.sin(time*3+i);});light.intensity=2.6+.25*Math.sin(time*5)+1.2*k;}};
  // Brass chandelier above the camera's working height.
  const chandelier=addGroup(THREE,room,'Royal chandelier',0,5.75,-.3);
  mesh(new THREE.CylinderGeometry(.055,.055,1.1,8),matte(brass),0,.86,0,1,1,1,chandelier);
  mesh(new THREE.TorusGeometry(.84,.045,6,24),matte(brass),0,0,0,1,1,1,chandelier).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){const a=i*TAU/8,x=Math.sin(a)*.84,z=Math.cos(a)*.84;mesh(new THREE.CylinderGeometry(.055,.075,.30,8),matte(0xffe1a9),x,.16,z,1,1,1,chandelier);mesh(round,new THREE.MeshBasicMaterial({color:0xffd78c}),x,.37,z,.052,.10,.052,chandelier);}
  return fireplace;
}

// A standing oval mirror in a golden wreath, with a spirit's face and a shallow vision of the
// real Snow White in the glass (never a tappable NPC). `update(dt, { magic, reveal, talk, warm })`.
export const MIRROR_AT = Object.freeze({ x: .95, z: -2.75, yaw: -.08 });
export function createMagicMirror(THREE, scene, kit, sound) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, scene, 'Magic Mirror', MIRROR_AT.x, 0, MIRROR_AT.z, MIRROR_AT.yaw), gold = matte(0xe4b865), dark = matte(0x534263), shine = matte(0xf7dc9c), green = matte(0x5ab6af);
  const turned = (points, n = 24) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n);
  mesh(turned([[1, 0], [1, .12], [.86, .2], [.7, .26], [.62, .4], [.3, .5], [0, .52]], 28), dark, 0, 0, -.1, 1, 1, .62, object); mesh(new THREE.TorusGeometry(.98, .05, 6, 32).rotateX(Math.PI / 2), gold, 0, .13, -.1, 1, 1, .62, object);
  for (const q of [-1, 1]) { const foot = new THREE.CatmullRomCurve3([[.25, .45], [.7, .5], [.98, .8], [1.28, 1.2], [1.36, 1.7]].map(([x, y]) => new THREE.Vector3(q * x, y, -.06))); mesh(new THREE.TubeGeometry(foot, 14, .075, 7), gold, 0, 0, 0, 1, 1, 1, object); mesh(round, green, q * .98, .8, .04, .1, .13, .07, object); }
  mesh(new THREE.SphereGeometry(1, 28, 14), dark, 0, 2.04, -.1, 1.28, 1.56, .13, object);
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x34476d }); mesh(new THREE.CircleGeometry(1, 48), glassMat, 0, 2.04, .1, 1.13, 1.4, 1, object).name = 'Mirror glass';
  for (const [r, t, z] of [[1.17, .05, .13], [1.3, .085, .08]]) mesh(new THREE.TorusGeometry(1, t, 8, 56), gold, 0, 2.04, z, r, r * 1.22, 1, object);
  // A wreath of leaves round the frame, and a jewel at the top between two scrolls.
  for (let i = 0; i < 34; i++) { const a = (i + .5) * TAU / 34, out = i % 2 ? 1.4 : 1.32, leaf = mesh(new THREE.OctahedronGeometry(.1, 0), i % 2 ? gold : shine, Math.sin(a) * out, 2.04 + Math.cos(a) * out * 1.21, .1 + .03 * (i % 2), .62, 1.5, .4, object); leaf.rotation.z = -a + (a < Math.PI ? 1 : -1) * .7; }
  for (const q of [-1, 1]) mesh(new THREE.TorusGeometry(.17, .05, 7, 18, 4.6), gold, q * .25, 3.78, .06, 1, 1, 1, object).rotation.z = q > 0 ? .4 : Math.PI - 5; mesh(new THREE.OctahedronGeometry(.18), green, 0, 3.88, .1, .9, 1.4, .5, object);
  const aura = addGroup(THREE, object, 'Mirror magic stars', 0, 2.04, .17), stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.055), new THREE.MeshBasicMaterial({ color: 0xc8f4ff }), 30); stars.name = 'Mirror stars'; stars.frustumCulled = false; stars.instanceMatrix.setUsage(THREE.DynamicDrawUsage); aura.add(stars);
  // The spirit: a calm mask of light with eyes that blink and a mouth that speaks.
  const face = addGroup(THREE, object, 'Mirror oracle', 0, 2.04, .13), pale = new THREE.MeshBasicMaterial({ color: 0x8fc0dc }), light = new THREE.MeshBasicMaterial({ color: 0xd8f2f8 }), deep = new THREE.MeshBasicMaterial({ color: 0x35587e });
  const mask = new THREE.Shape(); mask.moveTo(0, -.78); mask.bezierCurveTo(.34, -.72, .6, -.3, .62, .12); mask.bezierCurveTo(.63, .6, .36, .82, 0, .82); mask.bezierCurveTo(-.36, .82, -.63, .6, -.62, .12); mask.bezierCurveTo(-.6, -.3, -.34, -.72, 0, -.78);
  mesh(new THREE.ShapeGeometry(mask, 14), pale, 0, 0, 0, 1, 1, 1, face);
  const eyes = [-1, 1].map(q => { const eye = addGroup(THREE, face, 'Oracle eye', q * .25, .17, .02); mesh(new THREE.CircleGeometry(.13, 18), light, 0, 0, 0, 1, .62, 1, eye); mesh(new THREE.CircleGeometry(.055, 14), deep, 0, 0, .006, 1, 1, 1, eye); mesh(new THREE.TorusGeometry(.17, .018, 5, 16, Math.PI * .7).rotateZ(Math.PI * .15), deep, q * .01, .04, .005, 1, .9, .3, face).position.set(q * .25, .27, .02); return eye; });
  mesh(new THREE.TorusGeometry(.06, .016, 5, 12, Math.PI), deep, 0, -.1, .02, 1, .7, .3, face).rotation.z = Math.PI;
  const lips = addGroup(THREE, face, 'Oracle mouth', 0, -.37, .02); mesh(new THREE.CircleGeometry(.15, 20), deep, 0, 0, 0, 1, .5, 1, lips); mesh(new THREE.CircleGeometry(.11, 20), light, 0, -.005, .006, 1, .3, 1, lips);
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.16 + .05 * i, .02, 5, 14, 3.9), light, q * (.5 + .1 * i), .55 - .34 * i, -.005, 1, 1, .3, face).rotation.z = q > 0 ? -.5 : 2.3; // curls of mist
  const vision = addGroup(THREE, object, 'Snow White mirror vision', 0, .99, .2), princess = createSnowWhite(THREE, vision, kit, { yaw: 0 }); princess.hit.removeFromParent(); princess.hit.geometry.dispose(); princess.hit.material.dispose();
  const hit = createHitBox(THREE, object, { radius: 1.5, y: 2.04 }), dummy = new THREE.Object3D(), blue = new THREE.Color(0x34476d), bright = new THREE.Color(0x6fa6d8), garden = new THREE.Color(0xa9dcb4);
  let time = 0, flash = 4, show = 0, speak = 0;
  const mirror = { id: 'magic-mirror', object, hit, princess,
    onTap() { flash = 0; sound('mirror'); },
    reset() { time = show = speak = 0; flash = 4; princess.reset(); mirror.update(0); },
    update(dt, { magic = 0, reveal = 0, talk = 0, greet = 0 } = {}) {
      time += dt; flash += dt; const k = Math.max(magic, hold(flash, [0, 1.5], .55)), want = Math.max(reveal, .8 * hold(flash, [.65, 1.65], .45));
      show += Math.max(-dt * 2, Math.min(dt * 2, want - show)); speak += (talk - speak) * Math.min(1, dt * 6);
      glassMat.color.copy(blue).lerp(bright, .7 * k).lerp(garden, .85 * show);
      aura.visible = k > .025; face.visible = k > .08 && show < .37; face.scale.setScalar(Math.max(.01, (.72 + .3 * k) * (1 - show))); face.position.y = 2.04 + .03 * Math.sin(time * 1.1); face.rotation.z = .04 * Math.sin(time * .7);
      const blink = Math.sin(time * 1.3) > .985 ? .12 : 1; for (const eye of eyes) eye.scale.y = blink; lips.scale.set(1 - .18 * speak * Math.abs(Math.sin(time * 4.2)), .45 + .95 * speak * Math.abs(Math.sin(time * 6.5)), 1);
      // The vision is a picture in the glass: nearly flat.
      vision.visible = show > .03; const size = .84 * Math.max(.08, show); vision.scale.set(size, size, size * .3); Object.assign(princess.travel, { weight: 1, x: 0, z: 0, yaw: .22 * Math.sin(time * .8), wave: greet, curtsy: 0, joy: 1 }); princess.update(dt);
      if (aura.visible) { for (let i = 0; i < 30; i++) { const a = i * 2.39996 + time * (.5 + .1 * (i % 3)), r = (i % 3 ? .93 : .78) + .05 * Math.sin(time * 2 + i); dummy.position.set(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.27, .02); dummy.rotation.z = time + i; dummy.scale.setScalar(k * (.7 + .4 * Math.sin(time * 3 + i))); dummy.updateMatrix(); stars.setMatrixAt(i, dummy.matrix); } stars.instanceMatrix.needsUpdate = true; }
    } };
  mirror.update(0);
  return mirror;
}
