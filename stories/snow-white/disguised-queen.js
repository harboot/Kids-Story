import { addGroup } from '../../core/geometry.js';
import { cleanFace, headdress, skirt, strand, tailor } from '../../core/wardrobe.js';
import { plain } from './characters.js';
import { createFigure } from './figure.js';

// The Queen in disguise (scenes 7 and 8): an original, kindly-looking old traveller in a patched
// moss cloak with a flowered shawl, an apron and silver hair. Not a film witch, nothing scary.
const TAU = Math.PI * 2, MOSS = 0x587262, DEEP = 0x41574d, LINEN = 0xe9dcc0, BROWN = 0x8a6f58, BERRY = 0xa9566a, SILVER = 0xd6d2c8;
const LOOK = Object.freeze({
  id: 'disguised-queen', name: 'Disguised Queen', height: 2, headSize: 1.2, skin: '#e0bfa5',
  hair: { style: 'bun', color: '#cfcabf' }, face: { preset: 'round', expression: 'smile', eyeColor: '#557c70', eyeSize: 1.08, noseShape: 'button', noseSize: 1.1, eyebrowColor: '#b9b4a8' },
  clothing: plain('#8a6f58', '#665b4c', '#59493d', 'boots'), reactions: Object.freeze([['wave', 'hello'], ['offer', 'hello']]),
  dress(tools) {
    const { THREE, kit, joint, k, head: s, options, rig } = tools, { mesh, round, matte, box } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), { on, part } = tailor(tools), bronze = matte(0xc79f58), top = part('chest', 'top'), waist = part('spine', 'waist');
    // A homespun dress, a linen apron with a pocket, and patches: she looks poor, but tidy.
    const worn = skirt(tools, { color: BROWN, hem: DEEP, top: .17, wide: .41, length: .78, pleats: 11, curve: .75 }); top.fit(BROWN, { grow: .012, high: .17 }); waist.fit(BROWN, { grow: .012 });
    const apron = (low, high, half) => { const points = [], index = [], n = 9, rows = 5; for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) points.push(...worn.spot(low + (high - low) * j / rows, -half + 2 * half * i / n, .03)); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; index.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const sheet = new THREE.BufferGeometry(); sheet.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); sheet.setIndex(index); sheet.computeVertexNormals(); return sheet; };
    const cloth = color => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }); mesh(apron(.01, .66, .62), cloth(LINEN), 0, 0, 0, 1, 1, 1, worn.skirt); mesh(apron(.6, .625, .62).translate(0, 0, .004 * k), cloth(BERRY), 0, 0, 0, 1, 1, 1, worn.skirt);
    for (const [down, a, color] of [[.56, 1.15, 0xb7924f], [.48, -1.3, 0x6d8a8a]]) { const [x, y, z] = worn.spot(down, a, .02); mesh(box, matte(color), x, y, z, .11 * k, .11 * k, .012 * k, worn.skirt).rotation.y = a; } on('hips', [[.06, .2, .172], [.115, .195, .168]], DEEP, { taper: false });
    for (const side of ['left', 'right']) { part(`${side}Elbow`, 'fore sleeve').fit(BROWN, { grow: .012 }); on(`${side}Elbow`, [[-.21, .066, .07], [-.16, .062, .064]], LINEN, { taper: false }); }
    // The cloak, and a berry-red shawl crossed on her chest with little flowers.
    const cloak = addGroup(THREE, chest, 'Traveller cloak', 0, .18 * k, -.03 * k), open = { from: 1.2, to: TAU - 1.2, folds: 12, amp: .05, segments: 48 }; on(cloak, [[-.95, .43, .41, -.05], [-.6, .36, .33, -.045], [-.25, .28, .23, -.03], [-.03, .2, .15, -.01]], MOSS, open); on(cloak, [[-.965, .435, .415, -.05], [-.91, .425, .405, -.049]], DEEP, { ...open, off: .005 });
    on('chest', [[-.06, .262, .215, -.005], [.06, .235, .18, -.005], [.16, .165, .135, 0], [.215, .105, .105, .008]], BERRY, { folds: 11, amp: .05, segments: 44 }); on('chest', [[-.075, .268, .22, -.005], [-.045, .262, .214, -.005]], LINEN, { folds: 11, amp: .05, segments: 44, taper: false });
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2, y = .0 + .06 * (i % 2), r = .262 - .1 * (y + .06); mesh(round, matte(i % 2 ? 0xf0cf80 : 0xf3e4d6), Math.sin(a) * r * k, y * k, Math.cos(a) * r * .82 * k, .016 * k, .016 * k, .01 * k, chest); } mesh(round, bronze, 0, .1 * k, .178 * k, .034 * k, .04 * k, .016 * k, chest);
    // Silver hair in soft waves under a hood, and round spectacles low on her nose.
    const silver = matte(SILVER), pale = matte(0xe9e6de); for (const q of [-1, 1]) for (const [lift, tone] of [[0, silver], [.016, pale]]) strand(tools, head, [[q * .006, .128 - lift, .078 + lift * .6], [q * .07, .104 - lift, .088], [q * .112, .03, .05 + lift], [q * .11, -.05, .03 + lift]].map(p => p.map(n => n * s)), .02 * s, tone);
    on(head, [[-.15, .15, .1, -.045], [-.06, .158, .135, -.03], [.06, .16, .145, -.022], [.15, .115, .11, -.02], [.195, .02, .03, -.03]].map(([y, x, z, d]) => [y * s / k, x * s / k, z * s / k, d * s / k]), MOSS, { from: .72, to: TAU - .72, folds: 9, amp: .03, segments: 40 });
    for (const q of [-1, 1]) mesh(new THREE.TorusGeometry(.03 * s, .004 * s, 5, 16), bronze, q * .047 * s, -.006 * s, .116 * s, 1, 1, 1, head); mesh(box, bronze, 0, -.002 * s, .12 * s, .034 * s, .005 * s, .005 * s, head);
    cleanFace(tools, head, { lips: 0xb9665f, lash: 0x6a5a52, eye: 1 });
    const basket = options.basket ? createAppleBasket(THREE, kit, rig.sockets.get('leftHand'), { x: 0, y: -.18, z: .06, apple: options.basketApple !== false, scale: .77 }) : null;
    return Object.assign(worn, { basket, cloak, update({ time, walk, phase }) {
      cloak.rotation.x = .04 + .016 * Math.sin(time * 1.2) + .1 * walk; cloak.rotation.z = .03 * walk * Math.sin(phase); if (basket) basket.rotation.x = -.2;
    } });
  },
});

/** `basket` puts the woven basket on her left arm, `basketApple: false` leaves the red apple out. Hide `basket` and the arm hangs free. */
export function createDisguisedQueen(THREE, scene, kit, options = {}) {
  let figure = null;
  const look = { ...LOOK, pose(turn, P) { // a little bent, looking up kindly
    turn('spine', .06); turn('chest', .09); turn('head', -.1);
    if (figure ? figure.gear.basket?.visible : options.basket) { const other = 1 - Math.max(P.carry, P.clap); turn('leftShoulder', -.48 * other, 0, .22 * other); turn('leftElbow', -.75 * other); }
  } };
  figure = createFigure(THREE, scene, kit, look, options);
  return Object.assign(figure, { basket: figure.gear.basket });
}

export function createMagicApple(THREE,kit,parent,{x=0,y=0,z=0,scale=1,color=0xb94743,name='Enchanted red apple'}={}){
  const {mesh,matte,round}=kit,apple=addGroup(THREE,parent,name,x,y,z);apple.scale.setScalar(scale);
  mesh(new THREE.LatheGeometry([[0,-.15],[.06,-.172],[.13,-.14],[.178,-.04],[.18,.06],[.14,.145],[.07,.168],[.02,.145],[0,.12]].map(p=>new THREE.Vector2(...p)),18),matte(color),0,0,0,1,1,1,apple);
  mesh(round,matte(0xf2b79a),.105,.07,.105,.035,.05,.03,apple).rotation.set(0,.8,-.2);
  const stem=mesh(new THREE.CylinderGeometry(.017,.024,.12,8),matte(0x74543d),0,.205,0,1,1,1,apple);stem.rotation.z=-.21;
  mesh(round,matte(0x81a46c),.07,.228,.004,.095,.028,.043,apple).rotation.z=.28;
  return apple;
}
export function createAppleBasket(THREE,kit,parent,{x=0,y=0,z=0,apple=false,scale=1}={}){
  const {mesh,matte,round}=kit,g=addGroup(THREE,parent,'Woven apple basket',x,y,z);g.scale.setScalar(scale);
  const wicker=matte(0xbe925d),trim=matte(0x9c7248);
  mesh(new THREE.CylinderGeometry(.38,.27,.36,18,1,true),new THREE.MeshLambertMaterial({color:0xb38a58,side:THREE.DoubleSide,flatShading:true}),0,.18,0,1,1,.83,g);
  mesh(new THREE.CylinderGeometry(.28,.28,.055,18),trim,0,.035,0,1,1,.83,g);
  for(let j=0;j<5;j++)mesh(new THREE.TorusGeometry(.27+j*.023,.023,5,24),wicker,0,.05+j*.069,0,1,.83,1,g).rotation.x=Math.PI/2;
  for(let i=0;i<14;i++){const a=i*Math.PI*2/14;mesh(round,trim,.322*Math.sin(a),.18,.267*Math.cos(a),.026,.19,.026,g).rotation.z=-.15*Math.sin(a);}
  mesh(new THREE.TorusGeometry(.38,.031,8,24),trim,0,.365,0,1,.83,1,g).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(.37,.033,7,22,Math.PI),trim,0,.34,0,1,1,1,g);
  for(const [ax,az] of [[-.16,.10],[.15,.09],[0,-.12]])createMagicApple(THREE,kit,g,{x:ax,y:.36,z:az,scale:.62,color:0xc8a66b,name:'Basket fruit'});
  if(apple)createMagicApple(THREE,kit,g,{x:.06,y:.49,z:.035,scale:.8});
  return g;
}
