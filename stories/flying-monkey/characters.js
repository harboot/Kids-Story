import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTravel, createTravelMover } from '../../core/story-travel.js';

export const PALETTES = Object.freeze({
  miko: { fur: 0xad6338, dark: 0x78401f, face: 0xf1c58d, inner: 0xda926e, eyes: 0x45291b },
  lulu: { fur: 0x886049, dark: 0x5d3d2b, face: 0xe4b98e, inner: 0xc48c74, eyes: 0x382c25 },
  koko: { fur: 0xc38a48, dark: 0x87542d, face: 0xffd5a0, inner: 0xe8a478, eyes: 0x4f3221 },
});

// All anatomy pivots are separate for later climbing, flight and the magical changes.
// +Z is forward. Miko's unenchanted proportions are the default, never shared mutable geometry.
export function createMonkey(THREE, scene, kit, { id, name, x=0, z=0, yaw=0, size=1, palette=PALETTES.miko, phase=0, sound=()=>{} }) {
  const { mesh, matte, round, facet } = kit;
  const m = (g, color, x,y,z,sx,sy,sz, parent) => mesh(g, matte(color), x,y,z,sx,sy,sz,parent);
  const { fur, dark, face, inner, eyes } = palette;
  const object = addGroup(THREE, scene, name, x,0,z,yaw);
  object.scale.setScalar(size);
  const body = addGroup(THREE, object, 'Pelvis', 0,.98,0);
  const torso = addGroup(THREE, body, 'Chest', 0,.06,0);
  m(round, fur,0,.28,0,.43,.53,.34,torso);
  m(round, face,0,.27,.24,.30,.38,.15,torso);
  m(round, dark,0,.01,-.015,.37,.24,.31,torso);
  m(round, fur,0,.62,0,.26,.17,.25,torso);
  const head = addGroup(THREE, torso,'Head',0,.98,.01);
  m(round, fur,0,0,-.04,.56,.53,.48,head);
  m(round, face,0,-.095,.32,.40,.34,.20,head);
  for (const side of [-1,1]) {
    const cheek = m(round, face,side*.19,.10,.31,.22,.28,.17,head);
    cheek.rotation.z=side*.19;
    const ear=addGroup(THREE,head,'Ear',side*.51,.02,-.02);
    m(round, dark,0,0,0,.20,.22,.12,ear);
    m(round, inner,side*.025,0,.086,.137,.156,.055,ear);
    m(round, face,side*.10,-.20,.38,.16,.13,.10,head);
  }
  // Eye whites, amber irises, large pupils and the catchlights; blink is an entire eye pivot.
  const lids=[];
  for (const side of [-1,1]) {
    const eye=addGroup(THREE,head,'Eye',side*.185,.105,.451);
    lids.push(eye);
    m(round,0xfff6df,0,0,0,.143,.173,.067,eye);
    m(round,eyes,side*-.012,-.006,.054,.096,.118,.042,eye);
    m(round,0x181215,side*-.012,-.004,.083,.058,.078,.023,eye);
    m(round,0xffffff,-.034,.048,.103,.030,.035,.009,eye);
    const brow=m(round,dark,side*.19,.315,.403,.131,.035,.046,head); brow.rotation.z=side*-.15;
  }
  const muzzle=addGroup(THREE,head,'Muzzle',0,-.20,.39);
  m(round,face,0,0,.02,.235,.155,.154,muzzle);
  m(round,dark,0,.07,.145,.073,.046,.034,muzzle);
  // Small curved smile, drawn as three chunky segments, not a flat painted sticker.
  m(round,0x643b2c,0,-.079,.143,.094,.019,.012,muzzle);
  for(const s of [-1,1]) { const smile=m(round,0x643b2c,s*.072,-.06,.14,.054,.017,.014,muzzle); smile.rotation.z=s*.42; }
  for(const [tx,ty,rz] of [[-.10,.48,.28],[.03,.51,-.18],[.16,.46,-.42]]) {
    const tuft=m(facet,fur,tx,ty,-.045,.13,.23,.14,head); tuft.rotation.z=rz;
  }
  const arms=[], legs=[];
  for(const side of [-1,1]) {
    const shoulder=addGroup(THREE,torso,'Shoulder '+side,side*.37,.44,0);
    m(round,fur,0,-.17,0,.147,.28,.145,shoulder);
    const elbow=addGroup(THREE,shoulder,'Elbow '+side,0,-.39,0);
    m(round,fur,0,-.17,0,.12,.25,.12,elbow);
    const hand=addGroup(THREE,elbow,'Hand '+side,0,-.37,.012);
    m(round,face,0,-.02,.015,.117,.115,.083,hand);
    for(let j=0;j<3;j++) m(round,face,(j-1)*.063,-.100,.026,.034,.077,.043,hand);
    m(round,face,-side*.10,-.005,.052,.049,.077,.041,hand).rotation.z=-side*.45;
    arms.push({shoulder,elbow,hand});
    const hip=addGroup(THREE,body,'Hip '+side,side*.20,-.055,0);
    m(round,fur,0,-.18,0,.18,.275,.17,hip);
    const knee=addGroup(THREE,hip,'Knee '+side,0,-.40,0);
    m(round,fur,0,-.16,0,.125,.245,.125,knee);
    const foot=addGroup(THREE,knee,'Foot '+side,0,-.40,.025);
    m(round,face,0,0,.075,.138,.086,.20,foot);
    for(let j=0;j<3;j++) m(round,face,(j-1)*.076,-.004,.224,.044,.062,.080,foot);
    legs.push({hip,knee,foot});
  }
  const tail=[];
  let p=addGroup(THREE,body,'Tail base',0,.02,-.27);
  for(let i=0;i<9;i++){
    const part=addGroup(THREE,p,'Tail link '+i,0,0,i?-.155:0);
    const radius=.092-i*.006;
    m(round,fur,0,0,-.083,radius,radius,.134,part);
    tail.push(part);p=part;
  }
  // Reserved mount keeps the character silhouette independent of the future wings.
  const wingMount=addGroup(THREE,torso,'Wing mount',0,.41,-.32);
  const hit=createHitBox(THREE,object,{y:1.22,radius:1.04});
  object.traverse(n=>{if(n.isMesh&&n!==hit){n.castShadow=true;n.receiveShadow=true;}});
  let age=phase, reaction=0, wanted=0;
  const tap=createTapReaction({duration:2.2,apply(p){wanted=hold(p*2.2,[0,1.45],.55);},rest(){wanted=0;}});
  const desired=new THREE.Quaternion(), euler=new THREE.Euler();
  let poseDelta=0;
  const turn=(g,a=0,b=0,c=0)=>{
    desired.setFromEuler(euler.set(a,b,c));
    if(poseDelta>0)g.quaternion.rotateTowards(desired,6.4*poseDelta);
    else g.quaternion.copy(desired);
  };
  const mover=createTravelMover(object,{x,z,yaw});
  const state=createTravel({x,z,yaw},['y','walk','climb','leap','joy','look']);
  function resetState(){mover.reset();Object.assign(state,{weight:1,x,y:0,z,yaw,walk:0,climb:0,leap:0,joy:0,look:0});}
  function update(dt){
    age+=dt;poseDelta=dt;tap.update(dt);
    reaction+=Math.max(-dt*2.6,Math.min(dt*2.6,wanted-reaction));
    const {walk,climb,leap,look}=state, joy=Math.max(reaction,state.joy);
    mover.update(state);
    object.position.y=state.y;
    const moving=Math.max(walk,climb,leap);
    const gait=age*8, lift=climb*.11+leap*.15;
    body.position.y=.98+.023*Math.sin(age*2.4)+walk*.035*Math.cos(gait*2)-lift;
    turn(torso,walk*.09-climb*.12-leap*.15,0,.035*Math.sin(age*1.7)*(1-moving));
    turn(head,-.15*climb-.18*joy-.16*look,.16*Math.sin(age*.8)*(1-moving),.045*Math.sin(age*1.3));
    for(let i=0;i<2;i++){
      const s=i?1:-1, wave=Math.sin(gait+i*Math.PI), stride=wave*walk;
      const {shoulder,elbow,hand}=arms[i],{hip,knee,foot}=legs[i];
      turn(shoulder,-.32*walk-stride*.48-climb*(2.55+.33*wave)-leap*1.3-joy*.88*(1-moving),0,s*(.14+leap*.45+climb*.10));
      turn(elbow,-.22-.28*walk-climb*(.32+.20*wave)-leap*.38-.28*joy*(1-moving));
      turn(hand,-.08+.16*climb);
      turn(hip,stride*.62-climb*(.78+.36*wave)-leap*.78,0,s*.08);
      turn(knee,.15+Math.max(0,-stride)*.77+climb*(.8+.3*wave)+leap*.85);
      turn(foot,-.12-climb*.25-leap*.28);
    }
    for(let i=0;i<tail.length;i++) turn(tail[i],i===0?-.65:i<5?.27:.40,.13*Math.sin(age*2+i*.65),0);
    const blink = Math.abs((age%4.7)-4.25);
    for(const eye of lids) eye.scale.y=.15+.85*smooth(blink/.095);
  }
  const monkey={id,object,hit,body,torso,head,arms,legs,muzzle,wingMount,state,travel:state,
    get busy(){return tap.active||reaction>.01;},onTap(){tap.trigger();sound('chatter');},
    update,reset(){age=phase;reaction=wanted=0;tap.reset();resetState();update(0);}};
  monkey.reset();return monkey;
}
