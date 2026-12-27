import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createRoom } from './neighborhood.js';
import { lamp,fan,tv } from './home-scene.js';

export const SAVING_LAYOUT=Object.freeze({niko:{x:-.8,z:1.55},lumi:{x:1.25,z:1.55},
  lamp:{x:-4.3,z:.85},fan:{x:4.2,z:.6},tv:{x:1.8,z:-2.65},display:{x:-2.85,z:2.55}});
export const SAVING_STEPS=Object.freeze({curtains:1.4,lamp:3.4,tv:5.8,fan:8.0,settle:13.5});
export const SAVING_DEVICES=Object.freeze(['lamp','tv','fan']);
export const SAVING_FINAL=Object.freeze({curtains:1,lamp:0,tv:0,fan:0});
const L=SAVING_LAYOUT,S=SAVING_STEPS;
// Illustrative demand, not a meter reading or numerical estimate of watts.
export function savingSequence(t){
  const ramp=start=>smooth(span(t,[start,start+.85]));
  return {curtains:ramp(S.curtains),lamp:1-ramp(S.lamp),tv:1-ramp(S.tv),fan:1-ramp(S.fan)};
}
export function createSavingModel(THREE,parent,kit,{hitAreas=true,miniature=false}={}){
  const object=addGroup(THREE,parent,'Sunny energy saving home');createRoom(THREE,object,kit);
  const light=lamp(THREE,object,kit,L.lamp),wind=fan(THREE,object,kit,L.fan),television=tv(THREE,object,kit,L.tv);
  const curtains=addGroup(THREE,object,'Opening curtains',0,0,-3.98),c=kit.shapes(curtains);
  c.pipe(0x916d4d,0,3.35,0,.055,.055,4.15).rotation.z=Math.PI/2;
  for(const x of [-2.12,2.12])c.ball(0x916d4d,x,3.35,0,.10);
  const fabric=[];
  for(const side of [-1,1]){
    const panel=addGroup(THREE,curtains,'Curtain panel',side*.9,0,0),s=kit.shapes(panel);
    for(let i=0;i<9;i++){
      const x=-.78+i*.195;
      s.box(i%2?0x92b7b0:0x78a79e,x,2.13,.02+Math.sin(i*Math.PI/2)*.055,.22,2.18,.12);
    }
    for(const x of [-.72,-.24,.24,.72])s.pipe(0xd1b291,x,3.29,0,.065,.065,.10,8);
    fabric.push({side,panel});
  }
  const curtainTarget={id:'saving-curtains',object:curtains,hit:hitAreas?createHitBox(THREE,curtains,{radius:1.05,y:2.3}):null};
  // Sunlight is an illustrative soft patch through the real rear window.
  const sunMat=new THREE.MeshBasicMaterial({color:0xffd78b,transparent:true,opacity:0,depthWrite:false});
  const patch=kit.mesh(kit.box,sunMat,-.35,.094,-1.0,3.15,.012,2.8,object);patch.rotation.y=-.16;patch.name='Natural daylight patch';patch.raycast=()=>{};
  // An educational usage display: each illuminated symbol corresponds to one of the three devices.
  const display=addGroup(THREE,object,'Appliance energy display',L.display.x,0,L.display.z),d=kit.shapes(display);
  d.box(0x8b775d,0,.12,0,1.9,.22,.72);d.box(0x78918f,0,.64,0,.16,1.0,.19);
  d.box(0x41696b,0,1.43,0,2.08,1.15,.22);d.box(0x233e47,0,1.44,.125,1.82,.91,.04);
  const indicators=[];
  for(let i=0;i<3;i++){
    const x=-.58+i*.58,id=SAVING_DEVICES[i],g=addGroup(THREE,display,'Energy display '+id,x,1.50,.16),s=kit.shapes(g);
    const m=new THREE.MeshLambertMaterial({color:0xf2c978,emissive:0xffbe55,emissiveIntensity:1.8});
    const icon=kit.mesh(kit.box,m,0,-.28,.025,.43,.13,.04,g);icon.name='Usage indicator '+id;
    if(id==='lamp'){
      s.ball(0xf5d5a4,0,.16,0,.18,.19,.035);s.box(0xe2d3b5,0,-.035,0,.14,.13,.065);
    }else if(id==='tv'){
      s.box(0xb5cfd0,0,.16,0,.42,.29,.045);s.box(0x668e99,0,.16,.035,.33,.20,.025);s.box(0xb5cfd0,0,-.025,0,.14,.065,.04);
    }else{
      s.ball(0xc3dad4,0,.16,0,.19,.19,.04);
      for(let j=0;j<3;j++)s.ball(0x618f91,.09*Math.sin(j*2.094),.16+.09*Math.cos(j*2.094),.04,.065,.07,.015);
    }
    indicators.push({id,mat:m});
  }
  const leaf=addGroup(THREE,display,'Energy saving leaf',0,2.29,0),ls=kit.shapes(leaf);
  ls.ball(0x87c58c,-.10,.05,0,.15,.32,.055).rotation.z=.64;
  ls.ball(0xb3d883,.11,.16,0,.15,.31,.055).rotation.z=-.65;
  ls.box(0x407e55,0,-.015,.055,.045,.44,.035);
  const leafGlow=new THREE.MeshLambertMaterial({color:0x78bf92,emissive:0x65df88,emissiveIntensity:0});
  kit.mesh(kit.round,leafGlow,0,0,.10,.055,.055,.035,leaf).name='Energy saving leaf indicator';
  const displayTarget={id:'saving-display',object:display,hit:hitAreas?createHitBox(THREE,display,{radius:.96,y:1.55}):null};
  const targets=[light,television,wind,curtainTarget,displayTarget];
  if(!hitAreas)for(const a of targets)if(a.hit)a.hit.removeFromParent();
  if(miniature)light.object.getObjectByName('Room lamp light').visible=false;
  const amber=new THREE.Color(0xf2c978);
  let state={curtains:0,lamp:1,tv:1,fan:1},time=0;
  function update(dt,wanted,{immediate=false,highlight=0}={}){
    time+=dt;
    for(const key of Object.keys(state)){
      const delta=wanted[key]-state[key],step=dt*2;
      state[key]=immediate||Math.abs(delta)<=step?wanted[key]:state[key]+Math.sign(delta)*step;
    }
    for(const {side,panel} of fabric){
      panel.position.x=side*(.9+.63*state.curtains);
      panel.scale.x=1-.66*state.curtains;
    }
    sunMat.opacity=.22*state.curtains;
    light.set(state.lamp);wind.update(dt,state.fan);television.update(time,state.tv);
    for(const {id,mat} of indicators){mat.color.setHex(0x536b68).lerp(amber,state[id]);mat.emissiveIntensity=state[id]*(1.7+highlight);}
    const savings=1-(state.lamp+state.tv+state.fan)/3;
    leafGlow.emissiveIntensity=savings*(1.8+highlight);leaf.scale.setScalar(.88+.12*savings+.08*highlight);
    return state.curtains;
  }
  function reset(){time=0;state={curtains:0,lamp:1,tv:1,fan:1};wind.reset();update(0,state,{immediate:true});}
  reset();return {object,targets,update,reset};
}
