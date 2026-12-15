import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { createPalacePerson } from './characters.js';
import { metadata } from './metadata.js';
import { createBuilders, createDistantTemples, midnightGround, TEMPLE_SITES } from './midnight-scene.js';
import { createTemple, createUnfinishedStone } from './temple.js';
import { addForest, createWoodenHouse } from './village.js';

const settle = 13.7;
export const DAWN_POSE = { position: [-2.45, 4.18, 10.1], target: [1.05, 1.62, -.65] };
export const DAWN_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-1.72,1.38,1.35], angle: .14, distance: 7.4, height: 1.82 },
    { t: 3.04, look: [-2.2,1.2,1.94], angle: -.26, distance: 5.43, height: 1.35 },
    { t: 6.38, look: [1.77,1.43,.72], angle: .26, distance: 6.37, height: 1.8 },
    { t: 9.1, look: [3.13,2.76,-3.4], angle: -.34, distance: 10.49, height: 3.68 },
    { t: 11.46, look: [3.72,2.26,-2.45], angle: -.27, distance: 9.77, height: 2.96 },
  ],
};
const ring = Array.from({length: 16}, (_, i) => (i+.28)*Math.PI/8)
  .map((a,i) => [TEMPLE_SITES[0][0]+7.35*Math.cos(a), TEMPLE_SITES[0][1]+7.35*Math.sin(a), 1.15+.09*(i%4)])
  .filter(([x,z]) => TEMPLE_SITES.slice(1).every(([tx,tz]) => Math.hypot(x-tx,z-tz)>2.5))
  .slice(0,12);
export function dawnGround(x,z) {
  for (const [tx,tz,h] of ring) if (Math.abs(tx-x)<.79 && Math.abs(tz-z)<.79) return 1.35*h;
  return midnightGround(x,z);
}

export function createDawnScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x30394e, fogColor: 0x414961, fog: [8, 38],
    hemisphere: [0xc5d2ee, 0x807a7f, 1.62],
    sun: { color: 0xffc087, intensity: 1.24, position: [9, 4, -8] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const sky = scene.background.clone(), paintedDawn = new THREE.Color(0xcf947e);
  const fog = scene.fog.color.clone(), paleFog = new THREE.Color(0xb68482);
  const land = addGroup(THREE, scene, 'Village edge at false dawn');
  mesh(box, matte(0x6d795c), 0,-.19,0,88,.37,108,land);
  mesh(box, matte(0xa8967d), -.34,-.02,1.65,10.7,.055,9.2,land);
  mesh(box, matte(0x8a8277), 4.42,-.03,-4.02,17.8,.066,9.1,land);
  addForest(THREE, scene, kit).position.z = -28;
  for (const [x,z,scale] of TEMPLE_SITES) createTemple(THREE, scene, kit, x,z,scale);
  createDistantTemples(THREE, scene, kit, ring);
  const torchRack = addGroup(THREE,scene,'Torches around the temple courtyard');
  const torchWood = matte(0x674936), torchIron = matte(0x544441);
  const flameGold = new THREE.MeshBasicMaterial({color:0xffbc55});
  const flameCore = new THREE.MeshBasicMaterial({color:0xffe7a0});
  const flameShape = new THREE.ConeGeometry(.143,.45,7);
  const torches = [...ring.map(([x,z])=>[x*.88+.55,z*.88-.53]),[-3.76,3.64],[-.63,4.12],[1.66,3.4],[4.52,3.62],[6.37,.82],[.49,-2.12]].map(([x,z],i) => {
    mesh(box,torchWood,x,.71,z,.058,1.42,.058,torchRack);
    mesh(box,torchIron,x,1.36,z,.17,.143,.17,torchRack);
    const flame = addGroup(THREE,torchRack,'Torch flame',x,1.57,z,i*.52);
    mesh(flameShape,flameGold,0,0,0,1,1,1,flame);
    mesh(flameShape,flameCore,0,-.075,.015,.53,.62,.52,flame);
    return flame;
  });
  for (const [x,z,scale,yaw] of [[-7.4,-4.25,1,.23],[-8.6,-8.55,.87,.26],[-12.1,-6.53,.92,.18]]) {
    createWoodenHouse(THREE,scene,kit,x,z,scale,yaw,0);
  }

  const rara = createPalacePerson(THREE,scene,kit,'rara',-.65,1.12,-1.03,sound);
  const workers = [
    createPalacePerson(THREE,scene,kit,'attendant',-2.92,1.44,.41,sound),
    createPalacePerson(THREE,scene,kit,'guard',-1.4,1.44,-.42,sound),
  ];
  const builders = createBuilders(THREE,scene,kit);
  const wood = matte(0x966746), rim = matte(0xb28a60), shade = matte(0x5d4340);
  const trough = addGroup(THREE,scene,'Wooden lesung',-2.17,0,2.19);
  mesh(box,wood,0,.24,0,2.83,.43,.72,trough);
  mesh(box,shade,0,.466,0,2.57,.033,.48,trough);
  for (const side of [-1,1]) {
    mesh(box,rim,0,.51,side*.312,2.88,.15,.133,trough);
    mesh(box,rim,side*1.31,.51,0,.304,.15,.731,trough);
    mesh(box,wood,side*.96,.087,0,.24,.171,.87,trough);
  }
  const grain = matte(0xf0cd84);
  for (let i=0;i<30;i++) {
    mesh(facet,grain,1.1*Math.sin(i*1.92),.495 + (i%3)*.013,.213*Math.cos(i*1.38),.051,.022,.036,trough);
  }
  const pestles = [-.75,.75].map(x => {
    const root = addGroup(THREE,trough,'Rice pestle',x,.83,0);
    mesh(new THREE.CylinderGeometry(.048,.062,1.07,8),wood,0,.15,0,1,1,1,root);
    mesh(round,rim,0,.685,0,.053,.067,.059,root);
    return root;
  });

  const bird = addGroup(THREE,scene,'Dawn rooster',2.62,0,2.13,.19);
  const body = addGroup(THREE,bird,'Rooster body');
  const russet = matte(0xb16045), crest = matte(0xc44d46), beak = matte(0xe7b258), plumage = matte(0x456e63);
  mesh(round,russet,0,.37,0,.226,.223,.269,body);
  mesh(round,russet,0,.57,.152,.122,.171,.123,body);
  mesh(facet,beak,0,.594,.299,.058,.04,.078,body);
  for (let i=0;i<3;i++) {
    mesh(round,crest,0,.73+.02*(i%2),.101+i*.058,.034,.064,.027,body);
    mesh(facet,plumage,-.08+i*.08,.475+i*.026,-.236-i*.025,.065,.184,.088,body).rotation.x = -.48;
  }
  for (const side of [-1,1]) {
    mesh(round,shade,side*.072,.628,.241,.022,.025,.018,body);
    mesh(box,beak,side*.085,.114,.039,.044,.226,.039,body);
  }
  const coop = addGroup(THREE,scene,'Woven chicken shelter',3.43,0,2.32);
  const wicker = matte(0xbca16a);
  for (let i=0;i<7;i++) mesh(new THREE.TorusGeometry(.46-i*.052,.019,4,12),
    wicker,0,.06+i*.078,0,1,1,1,coop).rotation.x = Math.PI/2;
  for (let i=0;i<8;i++) {
    const angle = i*Math.PI/4;
    const ribs = addGroup(THREE,coop,'Bamboo basket ribs',0,0,0,angle);
    mesh(box,wicker,.303,.302,0,.026,.622,.032,ribs).rotation.z = .53;
  }

  const block = createUnfinishedStone(THREE, scene, kit);
  const clock = createStoryClock({settle,reducedMotion});
  const pound = createActionClock(3.25), crow = createActionClock(2.25);
  let time = 0;
  function update(dt) {
    time += dt;
    torches.forEach((flame,i)=> {
      const phase = reducedMotion() ? i : time*8.3+i*1.29;
      flame.scale.y = .88+.21*Math.sin(phase)+.09*Math.sin(phase*1.81);
      flame.rotation.z = .14*Math.sin(phase*.83);
    });
    const t = clock.update(dt), banging = pound.update(dt), calling = crow.update(dt);
    const sunrise = smooth(span(t,[4.25,9.31]));
    const openingBeat = hold(t,[2.43,6.67],.54), tapBeat = hold(banging,[0,2.81],.42);
    const beat = Math.max(openingBeat,tapBeat), beatTime = banging < 0 ? t : banging;
    lights.sun.intensity = 1.24 + sunrise*.59;
    lights.hemisphere.intensity = 1.62 + sunrise*.19;
    scene.background.copy(sky).lerp(paintedDawn,sunrise);
    scene.fog.color.copy(fog).lerp(paleFog,sunrise);
    rara.object.rotation.y = -1.03 + 2.36*smooth(span(t,[5.32,7.34]));
    rara.pose(dt,{gesture:.71*hold(t,[.53,3.51],.53),field:.49*hold(t,[5.57,7.24],.56)});
    pestles.forEach((pestle,i) => {
      const thrust = beat * (.5+.5*Math.sin(beatTime*9.8+i*Math.PI));
      pestle.position.y = .86 + .49*thrust;
      workers[i].pose(dt,{gesture:beat*(.43+.39*thrust),bow:.24*beat*(1-thrust)});
    });
    const alarm = Math.max(hold(t,[6.33,7.74],.37),hold(calling,[0,1.62],.31));
    body.position.y = .21*alarm*Math.sin((calling < 0 ? t : calling)*9)**2;
    body.rotation.x = -.43*alarm;
    body.rotation.y = .32*alarm*Math.sin((calling < 0 ? t : calling)*7.1);
    const retreat = smooth(span(t,[7.42,10.87]));
    builders.forEach(({actor,arms},i) => {
      actor.position.set([2.55,-.18,5.66][i] + (i%2 ? -1.81 : 2.65)*retreat,.51 + 3.5*retreat, -.57-8.4*retreat);
      actor.rotation.y = -.08 + 2.61*retreat;
      actor.visible = retreat < .985;
      arms.forEach((arm,j) => { arm.rotation.z = (j ? 1 : -1) * .56 * hold(t,[6.87,9.47],.59); });
    });
    const raise = smooth(span(t,[1.12,4.16]));
    block.position.y = .16 + (1.59+.07*Math.sin(t*3.4)*(1-retreat))*raise;
    block.rotation.z = -.14*raise + .06*raise*(1-retreat)*Math.sin(t*2.8);
    if (clock.active && clock.passed(2.57)) sound('lesung');
    if (clock.active && clock.passed(6.45)) sound('roosterDawn');
    if (clock.active && clock.passed(8.1)) sound('spiritsLeave');
  }
  function reset() {
    time = 0;
    clock.reset(); pound.reset(); crow.reset(); rara.reset();
    for (const worker of workers) worker.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE,scene);
  return createStoryScene({...metadata.scenes[2], ...DAWN_POSE, renderScene:scene, intro:DAWN_INTRO}).complete({
    update,reset,
    tapTargets: [rara,...workers,
      {id:'lesung',object:trough,hit:createHitBox(THREE,trough,{y:.61,radius:.87}),
        onTap(){ if (!pound.active) { pound.start(); sound('lesung'); } }},
      {id:'dawn-rooster',object:bird,hit:createHitBox(THREE,bird,{y:.33,radius:.49}),
        onTap(){ if (!crow.active) { crow.start(); sound('roosterDawn'); } }},
    ].map(toTapTarget),
  });
}
