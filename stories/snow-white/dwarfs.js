import { addGroup } from '../../core/geometry.js';
import { cleanFace, headdress, strand, tailor } from '../../core/wardrobe.js';
import { plain } from './characters.js';
import { createFigure } from './figure.js';

// Seven original dwarfs for the Grimms' tale, each with a hat, beard, clothes and trade of their
// own. The same seven appear in the mine, the cottage, the garden, the coloring page and AR.
export const DWARFS = Object.freeze([
  { id: 'oak', name: 'Oak', role: 'pick', height: 1.57, skin: '#d4a680', hair: '#e6ddcf', coat: '#6f8a52', cap: 0x55713f, trim: 0xd8c27a, preset: 'heavy', face: 'square', trousers: '#6b5645' },
  { id: 'pip', name: 'Pip', role: 'lantern', height: 1.42, skin: '#c78b65', hair: '#5d4133', coat: '#e0a548', cap: 0xd0702f, trim: 0xfbe6b4, preset: 'slim', face: 'round', trousers: '#5b6f86' },
  { id: 'flint', name: 'Flint', role: 'hammer', height: 1.54, skin: '#ad795c', hair: '#43353a', coat: '#66769c', cap: 0x7a5238, trim: 0xb9c6de, preset: 'muscular', face: 'square', trousers: '#4d5264' },
  { id: 'moss', name: 'Moss', role: 'shovel', height: 1.48, skin: '#e0b595', hair: '#9c7650', coat: '#4f9484', cap: 0x8a6a45, trim: 0xb9dcc0, preset: 'normal', face: 'oval', trousers: '#705f48' },
  { id: 'berry', name: 'Berry', role: 'gem', height: 1.50, skin: '#d3a17a', hair: '#b25e38', coat: '#b2505c', cap: 0x8c3a50, trim: 0xf3c9b8, preset: 'heavy', face: 'round', trousers: '#5f4a58' },
  { id: 'pebble', name: 'Pebble', role: 'sort', height: 1.5, skin: '#b9825e', hair: '#b8afa1', coat: '#8a78ac', cap: 0x5f4f80, trim: 0xe6d6ee, preset: 'normal', face: 'oval', trousers: '#57505f' },
  { id: 'spark', name: 'Spark', role: 'signal', height: 1.46, skin: '#ecc2a0', hair: '#6d4939', coat: '#cf6f45', cap: 0x3f7f98, trim: 0xf6cf86, preset: 'slim', face: 'round', trousers: '#6c5a4a' },
].map(Object.freeze));
const TAU = Math.PI * 2, hex = color => parseInt(color.slice(1), 16);

/** A soft felt cone that bends over: `x`, `z` move its tip. */
function bentCone(THREE, r, h, x, z, sides = 16) {
  const cone = new THREE.LatheGeometry([[r, 0], [r * .97, h * .16], [r * .8, h * .36], [r * .58, h * .56], [r * .34, h * .76], [r * .15, h * .92], [.001, h]].map(p => new THREE.Vector2(...p)), sides), at = cone.attributes.position;
  for (let i = 0; i < at.count; i++) { const u = at.getY(i) / h, bend = u ** 2.2; at.setXYZ(i, at.getX(i) + x * bend, at.getY(i) - .45 * Math.hypot(x, z) * bend, at.getZ(i) + z * bend); }
  cone.computeVertexNormals(); return cone;
}

/** Beard and moustache in locks; the mouth stays free. `long` 0 leaves the chin bare. */
function beard({ THREE, kit, head: s }, head, color, { long = 0, wide = 1, curl = .02, moustache = true, count = 9 } = {}) {
  const tone = new THREE.Color(color), light = kit.matte(tone.clone().lerp(new THREE.Color(0xffffff), .16).getHex()), dark = kit.matte(color), at = points => points.map(p => p.map(n => n * s)), thin = { sides: 4, steps: 5 };
  if (long) {
    kit.mesh(kit.round, dark, 0, -.1 * s, .052 * s, .078 * wide * s, .05 * s, .045 * s, head);
    for (let i = 0; i < count; i++) { const u = (i - (count - 1) / 2) / ((count - 1) / 2), a = u * 1.3, x = Math.sin(a), z = Math.cos(a), down = long * (1 - .5 * u * u); strand({ THREE }, head, at([[x * .098, -.055 - .03 * z, z * .078 + .01], [x * .1 * wide, -.1 - .3 * down, z * .08 + .016], [x * .075 * wide, -.11 - down, z * .066 + .012 + curl]]), .03 * s, i % 2 ? light : dark, thin); }
    for (const q of [-1, 1]) strand({ THREE }, head, at([[q * .112, .03, .03], [q * .113, -.02, .042], [q * .098, -.07, .058]]), .022 * s, dark, thin);
  }
  if (moustache) for (const q of [-1, 1]) for (const [lift, mat] of [[0, dark], [.007, light]]) strand({ THREE }, head, at([[q * .004, -.045 + lift, .106], [q * .035, -.05 + lift, .106], [q * .07, -.062 + lift, .085], [q * .09, -.046 + lift + curl, .07]]), .0165 * s, mat, thin);
}

/** Everyone's hat: `g` sits on the crown, `s` is the scale of the head. */
function hat(tools, g, spec) {
  const { THREE, kit, head: s } = tools, { mesh, matte, round, box } = kit, felt = matte(spec.cap), trim = matte(spec.trim), brass = matte(0xd8ab55), leaf = matte(0x6f9a4c);
  const put = (shape, material, x, y, z, sx = 1, sy = 1, sz = 1) => mesh(shape, material, x * s, y * s, z * s, sx, sy, sz, g), ball = (material, x, y, z, r, ry = r, rz = r) => put(round, material, x, y, z, r * s, ry * s, rz * s), roll = (r, thick, material, y = .01) => mesh(new THREE.TorusGeometry(r * s, thick * s, 7, 20).rotateX(Math.PI / 2), material, 0, y * s, 0, 1, 1, .96, g);
  const dome = (material, r = .146, h = .12) => put(new THREE.SphereGeometry(1, 18, 7, 0, TAU, 0, Math.PI / 2), material, 0, .005, 0, r * s, h * s, r * s);
  const lamp = (x, y, z) => { const one = put(new THREE.CylinderGeometry(.034 * s, .04 * s, .03 * s, 12).rotateX(Math.PI / 2), brass, x, y, z); put(new THREE.CylinderGeometry(.027 * s, .027 * s, .012 * s, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe6a6 }), x, y, z + .016); return one; };
  const tall = (h, x, z) => { put(bentCone(THREE, .142 * s, h * s, x * s, z * s), felt, 0, 0, 0); };
  if (spec.id === 'oak') { tall(.36, .05, -.16); roll(.142, .022, trim); for (const q of [-1, 0, 1]) { const one = ball(leaf, -.1 + q * .018, .055 + .02 * (q === 0), .104, .016, .038, .008); one.rotation.z = -q * .6; } ball(brass, -.1, .035, .115, .013); }
  else if (spec.id === 'pip') { tall(.4, -.2, -.05); roll(.142, .024, trim); ball(trim, -.2, .31, -.05, .04); for (const [h, r] of [[.1, .125], [.18, .1]]) mesh(new THREE.TorusGeometry(r * s, .009 * s, 5, 18).rotateX(Math.PI / 2), trim, -.2 * (h / .4) ** 2.2 * s, h * s, 0, 1, 1, 1, g); }
  else if (spec.id === 'flint') { dome(felt, .15, .13); put(new THREE.CylinderGeometry(.162 * s, .17 * s, .016 * s, 20), matte(0x5e3e2b), 0, .008, .006); mesh(new THREE.TorusGeometry(.135 * s, .009 * s, 5, 12, Math.PI), brass, 0, .006 * s, 0, 1, .98, 1, g).rotation.y = Math.PI / 2; lamp(0, .07, .135); }
  else if (spec.id === 'moss') { const brim = new THREE.CylinderGeometry(.13 * s, .225 * s, .05 * s, 20, 1, true); put(brim, matte(0x8a6a45), 0, .012, 0); put(new THREE.CircleGeometry(.222 * s, 20).rotateX(Math.PI / 2), matte(0x6d5236), 0, -.012, 0); dome(felt, .135, .13); mesh(new THREE.TorusGeometry(.137 * s, .012 * s, 6, 18).rotateX(Math.PI / 2), trim, 0, .04 * s, 0, 1, 1, 1, g); for (const [x, h] of [[.1, .05], [.126, .032]]) { put(new THREE.CylinderGeometry(.008 * s, .011 * s, h * s, 6), matte(0xf3e7cf), x, .03 + h / 2, .088); ball(matte(0xcf5a48), x, .032 + h, .088, .024, .016, .024); } ball(leaf, .07, .05, .12, .035, .012, .02); }
  else if (spec.id === 'berry') { dome(felt, .15, .16); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; const rib = ball(matte(0xa34a62), Math.sin(a) * .11, .095, Math.cos(a) * .11, .013, .075, .013); rib.rotation.set(-Math.cos(a) * .7, 0, Math.sin(a) * .7); } roll(.15, .028, trim, .012); for (const [x, y, z] of [[-.022, .172, 0], [.024, .172, .008], [0, .19, -.012]]) ball(matte(0xd23f50), x, y, z, .024); for (const q of [-1, 1]) { const one = ball(leaf, q * .045, .165, 0, .032, .01, .018); one.rotation.z = q * .5; } }
  else if (spec.id === 'pebble') { const top = ball(felt, 0, .05, .012, .165, .062, .17); top.rotation.x = .12; const visor = put(new THREE.CylinderGeometry(.14 * s, .15 * s, .014 * s, 16, 1, false, -1.1, 2.2), matte(0x4a3d66), 0, .01, .035); visor.rotation.x = .16; roll(.138, .016, trim, .006); ball(brass, 0, .112, .01, .015, .01, .015); }
  else { tall(.3, .03, .1); roll(.144, .02, trim); ball(brass, .03, .245, .1, .026); for (const [x, y] of [[-.05, .07], [.045, .1], [0, .15]]) put(new THREE.OctahedronGeometry(.017 * s, 0), trim, x, y, .125 - y * .22, 1, 1, .5); }
}

/** What each of them wears over the shirt. */
function dress(tools, spec) {
  const { THREE, kit, joint, k } = tools, { mesh, matte, round, box } = kit, { on, part } = tailor(tools), chest = joint('chest'), hips = joint('hips'), top = part('chest', 'top'), waist = part('spine', 'waist'), hem = part('hips', 'top hem'), coat = hex(spec.coat), shade = new THREE.Color(coat).lerp(new THREE.Color(0x2e2530), .25).getHex(), hide = 0x6f4a33, brass = matte(0xd8ab55), { id, trim } = spec;
  // A short tunic that swings a little, a belt with a big buckle, warm cuffs.
  const tunic = addGroup(THREE, hips, 'Tunic', 0, .06 * k, 0), ring = hem.ring(.06, .028), wide = ring[1], deep = ring[2];
  on(tunic, [[-.24, wide * 1.24, deep * 1.24], [-.11, wide * 1.1, deep * 1.12], [.02, wide, deep]], coat, { folds: 9, amp: .05, segments: 27 }); on(tunic, [[-.245, wide * 1.25, deep * 1.25], [-.205, wide * 1.215, deep * 1.215]], trim, { folds: 9, amp: .05, segments: 27, off: .005, taper: false });
  on('hips', [[.045, wide + .006, deep + .006], [.105, wide + .002, deep + .004]], hide, { taper: false }); mesh(box, brass, 0, .076 * k, (deep + ring[3] + .008) * k, .1 * k, .078 * k, .02 * k, hips); mesh(box, matte(hide), 0, .076 * k, (deep + ring[3] + .016) * k, .055 * k, .038 * k, .014 * k, hips);
  top.fit(coat, { grow: .012, high: .17 }); waist.fit(coat, { grow: .012 });
  for (const side of ['left', 'right']) on(`${side}Elbow`, [[-.17, .066, .068], [-.12, .07, .072]], trim, { taper: false, segments: 14 });
  const button = (y, a = 0, r = .016) => { const [x, h, z] = top.spot(y, a, .03); mesh(round, brass, x, h, z, r * k, r * k, r * .6 * k, chest); };
  if (id === 'oak' || id === 'pebble') { // a waistcoat
    const color = id === 'oak' ? 0x8a6a42 : 0x5b4a78; for (const q of [-1, 1]) { top.fit(color, { grow: .022, high: .165, from: q > 0 ? .17 : -2.6, to: q > 0 ? 2.6 : -.17, segments: 12 }); waist.fit(color, { grow: .022, from: q > 0 ? .17 : -2.6, to: q > 0 ? 2.6 : -.17, segments: 12 }); } for (const y of [-.06, .01, .08]) button(y, .26);
    if (id === 'pebble') for (let i = 0; i < 6; i++) { const u = i / 5, [x, y, z] = top.spot(-.07 - .035 * Math.sin(Math.PI * u), .3 + .55 * u, .036); mesh(round, brass, x, y, z, .01 * k, .01 * k, .008 * k, chest); }
  } else if (id === 'flint') { // a smith's leather apron
    top.fit(hide, { grow: .022, high: .1, from: -.75, to: .75, segments: 8 }); waist.fit(hide, { grow: .022, from: -.9, to: .9, segments: 8 }); on(tunic, [[-.3, wide * 1.28, deep * 1.3], [-.1, wide * 1.14, deep * 1.17], [.03, wide * 1.02, deep * 1.05]], hide, { from: -.95, to: .95, segments: 9, off: .008 }); for (const q of [-1, 1]) button(.085, q * .62, .018);
  } else if (id === 'moss') { // a hooded mantle
    on('chest', [[.03, .26, .2, -.005], [.12, .235, .175, -.005], [.2, .12, .115, .005]], shade, { folds: 9, amp: .06, segments: 27 }); on('chest', [[.08, .18, .11, -.13], [.16, .19, .12, -.11], [.23, .13, .09, -.06]], shade, { folds: 7, amp: .05, taper: false, segments: 21 }); const [, y, z] = top.spot(.12, 0, .06); mesh(round, matte(0x8ac07a), 0, y, z, .03 * k, .036 * k, .014 * k, chest);
  } else if (id === 'berry') { // a knitted jumper in bands
    for (const y of [-.07, .005, .08]) { const a = top.ring(y - .012, .017), b = top.ring(y + .014, .017); on('chest', [a, b], trim, { taper: false }); } on('chest', [top.ring(.14, .025), [.2, .11, .11, .005]], trim, { folds: 12, amp: .05, segments: 36, taper: false });
  } else if (id === 'pip') { // a long striped scarf
    for (const [low, high, r, c] of [[.145, .18, .128, trim], [.175, .21, .115, 0xc2533c], [.2, .235, .1, trim]]) on('chest', [[low, r, r * .95, .01], [high, r * .9, r * .86, .01]], c, { folds: 5, amp: .05, taper: false, segments: 20 }); for (let i = 0; i < 4; i++) { const [x, y, z] = top.spot(.11 - i * .055, .3, .03); mesh(box, matte(i % 2 ? trim : 0xc2533c), x, y, z, .075 * k, .058 * k, .022 * k, chest).rotation.z = .1; }
  } else { // Spark: a neckerchief and a satchel strap
    on('chest', [[.09, .17, .155, .012], [.16, .135, .13, .01], [.205, .105, .105, .008]], trim, { folds: 7, amp: .08, segments: 21 }); strand(tools, chest, [[.15, .16, .06], [.06, .06, .17], [-.08, -.08, .185], [-.19, -.2, .1]].map(p => p.map(n => n * k)), .018 * k, matte(hide), { sides: 5, steps: 8 }); const bag = addGroup(THREE, hips, 'Spark satchel', -.24 * k, -.04 * k, .03 * k, -1.3); mesh(box, matte(0x9a6a44), 0, 0, 0, .18 * k, .16 * k, .08 * k, bag); mesh(box, matte(hide), 0, .035 * k, .01 * k, .19 * k, .09 * k, .078 * k, bag);
  }
  return tunic;
}
function crystal(THREE,kit,parent,color,x,y,z,k=1){
  const {mesh,matte}=kit;
  mesh(new THREE.CylinderGeometry(.065,.075,.15,6),matte(color),x,y+.075*k,z,k,k,k,parent);
  mesh(new THREE.ConeGeometry(.065,.10,6),matte(color),x,y+.20*k,z,k,k,k,parent);
}
/** The tool of their trade, in the right hand. */
function makeTool(THREE,kit,rig,spec){
  const {mesh,matte,box,round}=kit,wood=matte(0x9b7349),iron=matte(0x81979b),brass=matte(0xceac65),hand=rig.sockets.get('rightHand');
  const g=addGroup(THREE,hand,spec.name+' mining tool',0,0,.03);
  if(spec.role==='pick'||spec.role==='hammer'||spec.role==='shovel'){
    const len=spec.role==='shovel'?.73:spec.role==='hammer'?.44:.67;
    mesh(new THREE.CylinderGeometry(.024,.032,len,9),wood,0,len*.24,0,1,1,1,g);
    if(spec.role==='pick'){
      mesh(box,iron,0,len*.74,0,.29,.075,.09,g);
      for(const s of [-1,1]){const point=mesh(new THREE.ConeGeometry(.054,.16,5),iron,s*.20,len*.71,0,1,1,1,g);point.rotation.z=-s*Math.PI*.58;}
    }else if(spec.role==='hammer'){
      mesh(box,iron,0,len*.79,0,.24,.13,.13,g);mesh(box,brass,.085,len*.79,0,.07,.145,.145,g);
    }else{
      mesh(round,iron,0,len*.76,0,.115,.19,.045,g);mesh(box,iron,0,len*.88,0,.16,.17,.075,g);
    }
  }else if(spec.role==='lantern'||spec.role==='signal'){
    // Hanging lantern with a bright inner core and protective cage.
    const l=addGroup(THREE,g,spec.name+' lantern',0,-.20,.02);
    mesh(new THREE.TorusGeometry(.12,.015,6,16,Math.PI),brass,0,.13,0,1,1,1,l);
    mesh(new THREE.CylinderGeometry(.11,.13,.065,10),brass,0,-.13,0,1,1,1,l);
    mesh(new THREE.CylinderGeometry(.105,.105,.18,10),new THREE.MeshBasicMaterial({color:0xffd38a}),0,-.012,0,1,1,1,l);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;mesh(box,brass,Math.cos(a)*.11,-.012,Math.sin(a)*.11,.025,.22,.025,l);}
    mesh(new THREE.ConeGeometry(.14,.11,10),brass,0,.13,0,1,1,1,l);
  }else if(spec.role==='gem'){
    crystal(THREE,kit,g,0xc68ee4,0,.015,.04,1.20);
  }else{
    mesh(box,wood,0,-.07,.075,.24,.06,.24,g);
    for(let i=0;i<3;i++)crystal(THREE,kit,g,[0x8fc8ce,0xe2b77a,0xb797d7][i],-.065+i*.066,-.035,.075,.60);
  }
  return g;
}


const BEARDS = { oak: { long: .2, wide: 1.15, count: 11 }, flint: { long: .075, wide: 1.1, curl: .005 }, moss: { curl: .03 }, berry: { long: .12, wide: 1.25, curl: .03, count: 11 }, pebble: { long: .06, wide: .55, count: 5 } };

/** What a dwarf can do besides figure.js: work (their trade), sit and eat, watch and hope (the vigil). */
function makeLook(spec, { mining, dinner, watching, celebrating }) {
  const index = DWARFS.indexOf(spec), { role } = spec, free = celebrating || watching ? 1 : 0;
  return {
    id: spec.id, name: spec.name, height: spec.height, headSize: 1.34, preset: spec.preset, skin: spec.skin, holds: mining || dinner, phase: index * .8 / 4.5,
    body: { legLength: .77, armLength: .87, handSize: 1.12, footSize: 1.12, ...(free && spec.preset !== 'heavy' && role !== 'hammer' ? {} : { handPose: 'grip' }) },
    hair: { style: 'short', color: spec.hair }, face: { preset: spec.face, eyeSize: 1.16, noseShape: 'button', noseSize: 1.3, eyebrowColor: spec.hair }, clothing: plain(spec.coat, spec.trousers, '#52402f', 'boots'),
    reactions: mining ? [['work', role === 'pick' || role === 'hammer' ? 'mine-tink' : role === 'lantern' || role === 'signal' ? 'miner-call' : 'gem'], ['wave', 'hello']] : dinner ? [['wave', 'hello'], ['eat', 'dishes']] : watching ? [['hope', 'relief'], ['heart', 'relief']] : [['wave', 'hello'], ['cheer', 'hello']],
    channels: ['work', 'sit', 'eat', 'watch', 'hope'],
    dress(tools) {
      const { THREE, kit, joint, head: s, rig } = tools, head = headdress(THREE, joint, s), tunic = dress(tools, spec);
      const cap = addGroup(THREE, head, `${spec.name} cap`, 0, .075 * s, -.008 * s); cap.rotation.x = -.1; hat(tools, cap, spec);
      if (BEARDS[spec.id]) beard(tools, head, hex(spec.hair), BEARDS[spec.id]);
      cleanFace(tools, head, { lips: 0xb9655a, lash: 0x3c2a26, eye: .95 });
      if (spec.id === 'pebble') { for (const q of [-1, 1]) kit.mesh(new THREE.TorusGeometry(.034 * s, .0045 * s, 5, 16), kit.matte(0xd8ab55), q * .05 * s, .012 * s, .112 * s, 1, 1, 1, head); kit.mesh(kit.box, kit.matte(0xd8ab55), 0, .016 * s, .116 * s, .032 * s, .006 * s, .006 * s, head); }
      const tool = mining ? makeTool(THREE, kit, rig, spec) : null, spoon = dinner ? addGroup(THREE, rig.sockets.get('rightHand'), `${spec.name} spoon`, 0, .02, .045) : null;
      if (spoon) { kit.mesh(new THREE.CylinderGeometry(.014, .014, .18, 8), kit.matte(0xc9b187), 0, .065, 0, 1, 1, 1, spoon); kit.mesh(kit.round, kit.matte(0xd7c6a2), 0, .166, 0, .034, .053, .016, spoon); spoon.visible = false; }
      return { tunic, tool, spoon, cap, work: 0, sit: 0, idle: 0, update({ time, walk, phase, P }) {
        tunic.rotation.x = .05 * walk; tunic.rotation.z = .04 * walk * Math.sin(phase) + .05 * P.dance * Math.sin(time * 4);
        tunic.scale.set(1 + .06 * P.sit, 1 - .62 * P.sit, 1 + .22 * P.sit);
      } };
    },
    pose(turn, P, { time, swing: beat }) {
      const { sin, max } = Math, gear = this.gear, phase = time * 4.5, swing = .5 + .5 * sin(phase), a = max(P.work, gear.idle) * (1 - P.walk), { sit } = P, eat = P.eat * sit;
      gear.work = a; gear.sit = sit;
      if (a > 0) {
        if (role === 'pick' || role === 'hammer') { turn('rightShoulder', a * (-.55 - 1.05 * swing), 0, -.22 * a); turn('rightElbow', -a * (.6 + .65 * swing)); turn('leftShoulder', -.36 * a); turn('leftElbow', -.62 * a); turn('chest', .11 * a * (1 - swing)); }
        else if (role === 'shovel') { turn('rightShoulder', a * (-.45 - .68 * swing), 0, -.2 * a); turn('rightElbow', -a * (.58 + .38 * swing)); turn('leftShoulder', -.68 * a); turn('leftElbow', -.78 * a); turn('chest', .22 * a * (1 - swing)); }
        else if (role === 'gem' || role === 'sort') { turn('rightShoulder', -a * (.78 + .17 * swing), 0, -.25 * a); turn('rightElbow', -1.25 * a); turn('leftShoulder', -.55 * a); turn('leftElbow', -.86 * a); turn('head', .2 * a, 0, .08 * a); }
        else { turn('rightShoulder', -a * (.83 + .28 * swing), 0, -.36 * a); turn('rightElbow', -.96 * a); turn('leftShoulder', -.25 * a, 0, .28 * a); }
      }
      const step = sin(beat * .8) * P.dance * (1 - P.sit); // a livelier step than a lady's
      turn('leftHip', -.14 * step); turn('rightHip', .14 * step); turn('leftKnee', .3 * max(0, step)); turn('rightKnee', .3 * max(0, -step));
      if (gear.tool) gear.tool.rotation.x = -.16 * a + .12 * a * sin(phase);
      // On the chair: thighs forward, boots over the footrest; the spoon goes up and down.
      if (sit > 0) {
        const sip = .5 + .5 * sin(phase * .69), still = 1 - max(P.wave, P.cheer, P.clap);
        for (const side of ['left', 'right']) { turn(`${side}Hip`, -1.48 * sit); turn(`${side}Knee`, 1.48 * sit); }
        turn('rightShoulder', -eat * (.65 + .4 * sip), 0, -.12 * eat); turn('rightElbow', -eat * (.4 + 1.45 * sip)); turn('leftShoulder', -.48 * sit * still); turn('leftElbow', -.62 * sit * still); turn('head', .12 * eat * (1 - sip), 0, .04 * eat);
        if (gear.spoon) gear.spoon.rotation.x = -.25 - .6 * sip;
      }
      if (gear.spoon) gear.spoon.visible = sit > .7;
      if (watching) { // worried beside the glass bed, then full of hope
        const hope = P.hope, concern = P.watch * (1 - .72 * hope) * (1 - P.heart);
        turn('head', .2 * concern + .065 * hope * sin(phase * .47), .05 * sin(time * .75), .045 * concern * (index % 2 ? 1 : -1)); turn('chest', .09 * concern);
        turn('rightShoulder', -(.38 + .16 * (index % 3)) * concern - .7 * hope, 0, .08 * hope); turn('rightElbow', -(.65 + .12 * (index % 3)) * concern - 1.03 * hope); turn('leftShoulder', -.36 * concern, 0, .1 * concern); turn('leftElbow', -.62 * concern);
      }
    },
  };
}

export function createDwarf(THREE, scene, kit, spec, { mining = false, dinner = false, watching = false, celebrating = false, ...options } = {}) {
  const look = makeLook(spec, { mining, dinner, watching, celebrating }), dressed = look.dress;
  look.gear = { idle: 0 }; look.dress = tools => Object.assign(look.gear, dressed(tools));
  const figure = createFigure(THREE, scene, kit, look, options), { gear } = figure, { update, reset } = figure;
  return {
    __proto__: figure, spec, tool: gear.tool,
    get activity() { return gear.work; },
    /** `idleWork` 0..1: how busy they are at their trade while nothing else happens. */
    update(dt, { idleWork = 0 } = {}) {
      gear.idle += Math.max(-dt * 1.6, Math.min(dt * 1.6, (mining ? idleWork : 0) - gear.idle));
      if (watching) figure.expression = figure.travel.watch > .4 && figure.travel.hope < .35 ? 'sad' : figure.travel.hope < .35 ? 'neutral' : 'smile';
      update(dt); figure.object.position.y += (.6 - figure.rig.joints.get('hips').position.y) * gear.sit;
    },
    reset() { gear.idle = gear.work = gear.sit = 0; reset(); },
  };
}
