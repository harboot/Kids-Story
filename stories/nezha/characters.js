import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { loftGeometry } from '../../core/humanoid/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createUniverseRing, createRedSash } from './magic.js';
import { addLotusArmor, createFireSpear, createWindFireWheels } from './hero-gear.js';

// Original, story-local costumes for the Universal Humanoid. +Z is forward.
export const CAST = Object.freeze({
  nezha: Object.freeze({ name: 'Nezha', height: 1.56, scale: 1.52, skin: '#efb58e', hair: '#29232c',
    top: '#c52e36', bottom: '#922c32', trim: '#f8c457', face: 'round' }),
  // Reborn from the lotus (scenes 8 to 10): the same child in lotus armour, with spear and wheels.
  'nezha-hero': Object.freeze({ name: 'Nezha', height: 1.56, scale: 1.52, skin: '#efb58e', hair: '#29232c',
    top: '#fbe6dc', bottom: '#2f7d70', trim: '#f0b444', face: 'round' }),
  'li-jing': Object.freeze({ name: 'Li Jing', height: 1.92, scale: 1, skin: '#d49b70', hair: '#30262a',
    top: '#334b61', bottom: '#2a3546', trim: '#dba44c', face: 'square' }),
  'lady-yin': Object.freeze({ name: 'Lady Yin', height: 1.79, scale: 1, skin: '#efbe9e', hair: '#34272d',
    top: '#568f8b', bottom: '#427575', trim: '#f2ce9b', face: 'oval' }),
});

function addCostume(THREE, kit, rig, id, look) {
  const { mesh, round, box, matte } = kit;
  const j = key => rig.joints.get(key);
  const gold = matte(0xe9b34d), ivory = matte(0xffe3b5), dark = matte(0x33272d);
  const red = matte(0xc52e36), deepRed = matte(0x8a2434);
  const h = look.height / 1.82, headSize = h * (id === 'nezha' ? 1.45 : 1);
  const head = addGroup(THREE, j('head'), 'Traditional hair ornaments');
  head.scale.setScalar(headSize);
  const torus = (parent, radius, tube, mat, x, y, z, horizontal = false) => {
    const part = mesh(new THREE.TorusGeometry(radius, tube, 6, 20), mat, x, y, z, 1, 1, 1, parent);
    if (horizontal) part.rotation.x = Math.PI / 2;
    return part;
  };
  const bead = (parent, mat, x,y,z,r) => mesh(round, mat, x,y,z,r,r,r,parent);
  const band = (parent, y, w, d, mat) => mesh(loftGeometry([[y-.022,w,d],[y+.022,w,d]], 12), mat, 0,0,0,1,1,1,parent);
  const waist = addGroup(THREE, j('hips'), 'Decorated waist');
  waist.scale.setScalar(h);
  const chest = addGroup(THREE, j('chest'), 'Traditional costume details');
  chest.scale.setScalar(h);
  if (id === 'nezha') {
    // Two distinct spiral buns, gold ties and red ribbons; no movie likeness.
    for (const s of [-1,1]) {
      mesh(round, dark, s*.105,.244,-.015,.077,.078,.074,head);
      torus(head,.055,.009,red,s*.105,.218,-.015,true);
      for (let i=0;i<4;i++) mesh(round,matte(0x41343e),s*.105+Math.cos(i*Math.PI/2)*.042,.274,-.015+Math.sin(i*Math.PI/2)*.042,.026,.026,.026,head);
      bead(head,gold,s*.105,.22,.048,.012);
      mesh(box,red,s*.154,.207,-.012,.026,.075,.016,head).rotation.z = s*.35;
      const wrist=j(s===1?'leftWrist':'rightWrist');
      torus(wrist,.045*h,.010*h,gold,0,.012,0,true);
      const ankle=j(s===1?'leftAnkle':'rightAnkle');
      torus(ankle,.057*h,.009*h,gold,0,.025,0,true);
    }
    // Gold-edged lotus emblem on the red tunic.
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      mesh(round,gold,Math.sin(a)*.056,.085+Math.cos(a)*.056,.135,.027,.048,.014,chest).rotation.z=-a;
    }
    bead(chest,ivory,0,.085,.15,.025);
    band(waist,.055,.16,.105,deepRed); bead(waist,gold,0,.055,.114,.037);
    for(const s of [-1,1]) mesh(box,red,s*.075,-.065,.09,.11,.22,.018,waist).rotation.z=-s*.15;
    return { sash: createRedSash(THREE,kit,j('chest'),{scale:h}), ring: createUniverseRing(THREE,kit,j('rightWrist'),{scale:.48*h}) };
  }
  if(id==='li-jing') {
    // A dark ceremonial helmet with gold ridges, cheek guards and a short plume.
    mesh(new THREE.SphereGeometry(.143,12,8,0,Math.PI*2,0,Math.PI*.58),matte(0x30495d),0,.145,-.006,1,1,1,head);
    torus(head,.137,.013,gold,0,.136,-.006,true);
    mesh(round,gold,0,.266,-.008,.045,.055,.045,head);
    mesh(round,deepRed,0,.31,-.028,.04,.085,.053,head);
    for(const s of [-1,1]) {
      mesh(box,matte(0x30495d),s*.119,.099,-.025,.033,.121,.082,head).rotation.z=s*.15;
      bead(head,gold,s*.13,.13,.018,.016);
      const shoulder=j(s===1?'leftShoulder':'rightShoulder');
      mesh(round,matte(0x30495d),0,-.025,.0,.115,.085,.13,shoulder);
      for(let i=0;i<3;i++) mesh(box,gold,0,-.016-i*.041,.12,.17-i*.02,.012,.025,shoulder);
    }
    // Overlapping lamellar plates, colored rivets, broad belt.
    for(let row=0;row<4;row++) for(let col=-1;col<=1;col++){
      const p=mesh(box,matte(row%2?0x48647a:0x3e566d),col*.105,.13-row*.055,.142,.098,.07,.028,chest);
      p.rotation.y=col*.18;
      bead(chest,gold,col*.105,.151-row*.055,.162,.009);
    }
    band(waist,.045,.17,.115,gold);
    mesh(box,deepRed,0,.04,.13,.095,.065,.035,waist);
    for(const s of [-1,1]) for(let i=0;i<3;i++) {
      const plate=mesh(box,matte(0x30495d),s*.12,-.05-i*.085,.065,.12,.1,.035,waist);
      plate.rotation.z=s*.12;
      mesh(box,gold,s*.12,-.075-i*.085,.087,.115,.013,.02,waist);
    }
  } else {
    // Rolled hair, jade pins and dangling gold-drop earrings.
    mesh(round,dark,0,.24,-.105,.085,.076,.08,head);
    mesh(box,gold,0,.245,-.085,.29,.014,.017,head).rotation.z=.13;
    for(const s of [-1,1]){
      bead(head,matte(0x78c6a4),s*.145,.245+s*.019,-.085,.025);
      bead(head,gold,s*.14,.061,.018,.013);
      mesh(round,matte(0x78c6a4),s*.14,.027,.018,.014,.027,.014,head);
    }
    // Crossed silk lapels, fitted skirt with pleats and embroidered hem.
    for(const s of [-1,1]) {
      mesh(box,ivory,s*.055,.122,.129,.043,.24,.02,chest).rotation.z=s*.43;
      mesh(box,matte(0xd59379),s*.07,.122,.143,.012,.23,.012,chest).rotation.z=s*.43;
    }
    const skirt=addGroup(THREE,waist,'Silk overskirt');
    mesh(loftGeometry([[-.60,.27,.20],[-.42,.22,.15],[-.13,.16,.11],[.06,.122,.09]],16),matte(0x578f8a),0,0,0,1,1,1,skirt);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6;
      const fold=mesh(box,matte(i%2?0x689f97:0x427975),Math.sin(a)*.215,-.38,Math.cos(a)*.157,.035,.36,.018,skirt);
      fold.rotation.set(0,a,-Math.sin(a)*.13);
      bead(skirt,ivory,Math.sin(a)*.253,-.55,Math.cos(a)*.192,.018);
    }
    band(waist,.04,.14,.10,matte(0xd59379)); bead(waist,gold,0,.042,.111,.027);
  }
  return {};
}

export function createCharacter(THREE, parent, kit, id, {x=0,z=0,y=0,yaw=0,scale=CAST[id]?.scale,sound=()=>{},equipment=true}={}) {
  const look=CAST[id];
  if(!look) throw new Error('Unknown Nezha character: '+id);
  const object=addGroup(THREE,parent,look.name,x,y,z,yaw);
  object.scale.setScalar(scale);
  const body=addGroup(THREE,object,'Character motion');
  const child=id.startsWith('nezha'), reborn=id==='nezha-hero', mother=id==='lady-yin';
  const rig=createHumanoidCharacter({
    id, body:{height:look.height,preset:child?'slim':mother?'female':'muscular',
      ...(child?{headSize:1.45,legLength:.83,armLength:.88,handSize:1.08}: {})},
    face:{preset:look.face,expression:'smile',eyeSize:child?1.5:1.12,
      noseShape:child?'button':'straight',facialHair:id==='li-jing'?'beard':'none'},
    skin:{color:look.skin},hair:{style:child?'short':mother?'bun':'short',color:look.hair},
    clothing:{top:{style:'long_sleeve_shirt',color:look.top,trimColor:look.trim},
      bottom:{style:'trousers',color:look.bottom},footwear:{style:child?'sandals':'boots',color:'#352a32'}},
  });
  body.add(rig.root);
  const details=addCostume(THREE,kit,rig,child?'nezha':id,look);
  if(reborn) {
    addLotusArmor(THREE,kit,rig,look.height/1.82);
    rig.joints.get('leftWrist').add(details.ring.object); // the right hand holds the spear
    details.spear=createFireSpear(THREE,kit,rig.sockets.get('rightHand'));
    details.wheels=createWindFireWheels(THREE,kit,object);
  }
  if(details.ring) details.ring.object.visible=equipment;
  if(details.sash) details.sash.object.visible=equipment;
  const face=createNpcFace(rig,{initialPhase:look.height});
  const hit=createHitBox(THREE,object,{radius:.7,y:.95});
  const travel=createTravel({x,z,yaw},['walk','wave','bow','jump','throw','swim','dive','tuck','ride','rush']);
  const mover=createTravelMover(object,{x,z,yaw}), walk=createWalkCycle(), turn=createRigRotator(rig);
  let time=0, amount=0, variation=0, target=0, targetVariation=0, paddle=0;
  const reaction=createTapReaction({duration:2.4,variations:2,apply(t,v){target=pulse(t);targetVariation=v;},rest(){target=0;}});
  function update(dt){
    time+=dt; reaction.update(dt);
    // Retapping blends from the current pose instead of snapping to rest.
    amount+=(target-amount)*Math.min(1,dt*9);
    variation+=(targetVariation-variation)*Math.min(1,dt*7);
    rig.reset();
    mover.update(travel);
    const step=walkPose(turn,walk.update(dt,travel.walk),travel.walk,{armFree:1-Math.max(amount,travel.wave)});
    body.position.y=.013*Math.sin(time*2)+step+(child?.24:0)*amount*(1-variation)+.24*travel.jump;
    turn('head',.035*Math.sin(time*1.6)+.25*amount*variation,.06*Math.sin(time*.9));
    turn('chest',.04*Math.sin(time*1.5)+.18*Math.max(travel.bow,amount*variation));
    wavePose(turn,Math.max(travel.wave,amount*(1-variation)),time*6,{side:'left',shoulder:-1.7});
    if(child) {
      turn('rightShoulder',-.65*amount-1.20*travel.throw); turn('rightElbow',-.65*amount-.45*travel.throw);
    } else {
      turn('rightShoulder',-.5*amount*variation); turn('rightElbow',-.85*amount*variation);
    }
    // Swimming (the Dragon Palace): the body lies along its path round the chest, legs
    // flutter and the arms pull; `dive` tips it further down. At 0 nothing changes.
    const swim=travel.swim, lean=swim*(1.22+.62*travel.dive), middle=look.height*.52;
    body.rotation.x=lean; body.position.z=-middle*Math.sin(lean); body.position.y+=middle*(1-Math.cos(lean));
    if(swim>.001) {
      paddle+=dt*5.4;
      turn('head',-.52*swim);
      for(const [side,s] of [['left',1],['right',-1]]) {
        const kick=Math.sin(paddle+(s>0?0:Math.PI)), pull=.5+.5*Math.sin(paddle*.5);
        turn(side+'Hip',.28*kick*swim); turn(side+'Knee',(.22+.20*Math.max(0,kick))*swim); turn(side+'Ankle',.5*swim);
        turn(side+'Shoulder',(-2.35+.95*pull)*swim,0,s*(.10+.75*pull)*swim); turn(side+'Elbow',-.35*pull*swim);
      }
    }
    // A high leap (the duel at sea): knees up, arms spread.
    if(travel.tuck>.001) for(const [side,s] of [['left',1],['right',-1]]) {
      turn(side+'Hip',-1.05*travel.tuck); turn(side+'Knee',1.35*travel.tuck); turn(side+'Shoulder',-.35*travel.tuck,0,s*.95*travel.tuck);
    }
    // On the Wind Fire Wheels: he stands on them, knees soft, and leans into a fast flight.
    if(details.wheels) {
      const {ride,rush}=travel;
      body.position.y+=details.wheels.top*ride; body.rotation.x+=.30*rush*ride;
      for(const [side,s] of [['left',1],['right',-1]]) { turn(side+'Hip',-.16*ride,0,s*.07*ride); turn(side+'Knee',.26*ride); turn(side+'Ankle',-.10*ride); }
      turn('leftShoulder',.25*rush,0,.42*ride*(1-travel.wave)); turn('leftElbow',-.35*ride*(1-travel.wave));
      details.wheels.update(dt,ride,rush); details.spear.update(dt,1.20*travel.throw+.65*amount,.45*travel.throw+.65*amount);
    }
    face.update(dt,{expression:amount>.65&&child?'surprised':'smile'});
    details.sash?.update(dt,amount);
    details.ring?.update(dt,amount);
  }
  function reset(){
    time=amount=variation=target=targetVariation=paddle=0; reaction.reset(); resetTravel(travel); mover.reset(); walk.reset();
    rig.reset(); face.reset(); body.position.y=0; details.sash?.reset(); details.ring?.reset(); details.spear?.reset(); details.wheels?.reset(); update(0);
  }
  return {id:child?'nezha':id,name:look.name,object,body,rig,head:rig.joints.get('head'),grip:rig.sockets.get('rightHand'),
    height:look.height*scale,hit,travel,...details,get busy(){return reaction.active||amount>.02;},onTap(){reaction.trigger();sound(child?'hero':'greet');},update,reset};
}
