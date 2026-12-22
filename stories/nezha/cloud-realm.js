import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { lively } from './lively.js';
import { blossomTree,createFalls,createSkyDome,createSkyPavilion,joinRocks,rockGeometry } from './lotus-lake.js';
import { flattenStatic,loftZ } from './shapes.js';

// The realm above the clouds (scene 9): a rolling sea of clouds, floating mountains, storm
// clouds that can be blown away, and a sky that turns from storm to morning.
const TAU=Math.PI*2;
export const REALM_LAYOUT=Object.freeze({
  // [x, top, z, radius, depth, peak height, pavilion?, waterfall?]
  mountains:[[-20,-1,-15,4.6,9,7,1,1],[19,0,-18,4.8,10,9,0,1],[-23,1,5,4.0,8,6,0,1],[23,-1,3,4.4,9,7,1,1],[-8,3,-38,5.6,12,12,0,1],[13,6,-34,4.6,10,9,1,1],
    [-34,6,-20,5.6,12,12,0,1],[36,5,-10,5.4,12,11,0,1],[-31,3,20,5.2,11,10,1,1],[31,4,21,5.4,11,11,0,1],[-13,1,31,5.0,10,9,0,1],[14,3,33,5.2,11,10,1,1],[2,10,-52,7.0,15,16,0,0],[-50,8,2,6.6,14,15,0,0],[52,9,6,6.6,14,14,0,0]],
  lantern:[3.1,-1.5],cranes:[-9.5,6.2],
});
const L=REALM_LAYOUT;
export function realmGround(x,z){
  let h=-3.4;
  for(const [mx,top,mz,r,,peak] of L.mountains)if(Math.hypot(x-mx,z-mz)<r+1.4)h=Math.max(h,top+peak+.6);
  if(Math.hypot(x-L.lantern[0],z-L.lantern[1])<1.2)h=Math.max(h,2.8);
  return h;
}

export function createCloudRealm(THREE,kit,scene){
  const root=addGroup(THREE,scene,'Floating mountains'),{mesh,facet,matte}=kit,random=seededRandom(41),rocks=[],falls=[];
  const pine=(x,y,z,s)=>{mesh(new THREE.CylinderGeometry(.08,.14,.9,6),matte(0x6d5546),x,y+.4*s,z,s,s,s,root);for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry(.72-i*.17,.95,7),matte(i%2?0x5b9076:0x447a66),x,y+(.95+i*.48)*s,z,s,s,s,root);};
  L.mountains.forEach(([x,y,z,r,deep,peak,hall,fall],i)=>{
    const toward=Math.atan2(-x,-z),back=toward+Math.PI,bx=x+Math.sin(back)*r*.30,bz=z+Math.cos(back)*r*.30;
    rocks.push(rockGeometry(THREE,x,y,z,r,deep,i*2.1,{cap:i%2?0x86b57a:0x74a97d}));
    // Karst spires: steep tapering towers with green shoulders.
    for(const [k,w,dx] of [[1,.46,0],[.66,.36,.52],[.50,.32,-.50]]){
      const px=bx+Math.cos(toward)*dx*r,pz=bz-Math.sin(toward)*dx*r,h=peak*k;
      mesh(new THREE.CylinderGeometry(.30*w*r,w*r,h*.72,7),matte([0x93a3ab,0x84969f,0xa5b0b0][i%3]),px,y+h*.36,pz,1,1,1,root).rotation.y=i+dx;
      mesh(new THREE.ConeGeometry(.31*w*r,h*.32,7),matte(0x7fae86),px,y+h*.88,pz,1,1,1,root).rotation.y=i+dx;
      mesh(facet,matte(0x6c9f78),px+Math.sin(toward)*w*r*.6,y+h*.40,pz+Math.cos(toward)*w*r*.6,w*r*.42,.35,w*r*.36,root);
    }
    if(hall)createSkyPavilion(THREE,kit,root,x+Math.sin(toward)*r*.42,y+.28,z+Math.cos(toward)*r*.42,toward,i);
    else blossomTree(THREE,kit,root,x+Math.sin(toward+.5)*r*.58,y+.25,z+Math.cos(toward+.5)*r*.58,1.15,i);
    for(let k=0;k<4;k++){const a=toward+(k<2?-1:1)*(.95+.5*(k%2)),q=r*(.62+.14*random());pine(x+Math.sin(a)*q,y+.20,z+Math.cos(a)*q,.85+.5*random());}
    if(fall){const a=toward-.35;falls.push({x:x+Math.sin(a)*r*.98,y:y+.12,z:z+Math.cos(a)*r*.98,yaw:a,wide:1.2,tall:deep+3});}
  });
  // Small stepping stones float round the meeting place; one carries a lantern.
  rocks.push(rockGeometry(THREE,L.lantern[0],-.13,L.lantern[1],.85,1.3,3.1));
  for(let i=0;i<11;i++){const a=i*TAU/11+.3,r=7.5+3.5*random();rocks.push(rockGeometry(THREE,Math.sin(a)*r,-2.9-1.2*random(),Math.cos(a)*r,.6+.6*random(),1.2+.8*random(),i*1.7));}
  joinRocks(THREE,scene,rocks);flattenStatic(root);const flow=createFalls(THREE,scene,falls);
  // The sea of clouds: big soft billows close together, lit through one shared colour.
  const COUNT=330,skin=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.08,flatShading:true}),sea=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),skin,COUNT),ink=new THREE.Color(),matrix=new THREE.Matrix4();
  const puffs=Array.from({length:COUNT},(_,i)=>{const a=i*2.39996,r=78*Math.sqrt((i+.5)/COUNT),s=3.3+2.1*random()+r*.045;return {x:Math.sin(a)*r,z:Math.cos(a)*r,y:-7.4+1.1*random(),s,phase:random()*TAU};});
  sea.name='Sea of clouds';sea.frustumCulled=false;sea.raycast=()=>{};sea.instanceMatrix.setUsage(THREE.DynamicDrawUsage);puffs.forEach((_,i)=>sea.setColorAt(i,ink.set([0xffffff,0xeef1fb,0xfdeee6][i%3])));scene.add(sea);
  const morning=createSkyDome(THREE,scene);morning.material.transparent=true;morning.material.opacity=0;morning.renderOrder=-1;
  const dark=new THREE.Color(0x66748a),light=new THREE.Color(0xffffff),stormFog=new THREE.Color(0x66778a),fairFog=new THREE.Color(0xecd9dc),glowDark=new THREE.Color(0x2b3547),glowLight=new THREE.Color(0xffe6dc);
  let time=0,wait=1;
  const roll=()=>{puffs.forEach(({x,y,z,s,phase},i)=>sea.setMatrixAt(i,matrix.makeScale(s*1.25,s*(.50+.05*Math.sin(time*.5+phase)),s).setPosition(x+.8*Math.sin(time*.13+phase),y+.35*Math.sin(time*.42+phase),z)));sea.instanceMatrix.needsUpdate=true;flow(time);};
  roll();
  return {
    /** 0 storm .. 1 morning. */
    setCalm(k){skin.color.copy(dark).lerp(light,k);skin.emissive.copy(glowDark).lerp(glowLight,k);skin.emissiveIntensity=.10+.16*k;morning.material.opacity=k;morning.visible=k>.01;scene.fog?.color.copy(stormFog).lerp(fairFog,k);},
    update(dt){time+=dt;wait+=dt;if(wait>=1/30){wait%=1/30;roll();}},reset(){time=0;wait=1;roll();}};
}

/** Dark clouds round the meeting place. `blow` 0 thick .. 1 blown far away. */
export function createStormClouds(THREE,kit,parent,{sound,onTap}){
  const object=addGroup(THREE,parent,'Storm clouds'),tones=[0x56637a,0x465269,0x6d7a90].map(color=>new THREE.MeshLambertMaterial({color,emissive:0xaebfe6,emissiveIntensity:0,flatShading:true})),puff=new THREE.IcosahedronGeometry(1,1);
  const spots=[[2.62,15.5,3.2],[-2.75,16,5.6],[3.5,17.5,1.6],[1.95,15,5.2],[-1.9,14.8,2.8],[1.15,16,2.2],[-1.1,16.5,4.8],[.45,18.5,6.8],[-.5,18.5,6.4]];
  const banks=spots.map(([a,r,y],i)=>{const bank=addGroup(THREE,object,'Storm cloud '+i);for(let k=0;k<6;k++){const b=k*1.05+i;kit.mesh(puff,tones[k%3],(k-2.5)*1.15,.45*Math.sin(b*2),.55*Math.cos(b*3),1.65+.3*Math.sin(b),1.05,1.25,bank);}return {bank,a,r,y};});
  // The tap area sits on the cloud beside the Dragon King.
  const hit=createHitBox(THREE,object,{radius:2.0,y:3.2});hit.position.set(Math.sin(2.62)*15.5,3.2,Math.cos(2.62)*15.5);
  let time=0,flash=0;
  return {id:'storm-clouds',object,hit,onTap(){sound('thunder');flash=1;onTap();},
    pose(dt,blow){time+=dt;flash=Math.max(0,flash-dt/.9);const glow=.32*Math.sin(Math.PI*flash);for(const tone of tones)tone.emissiveIntensity=glow;
      banks.forEach(({bank,a,r,y},i)=>{const k=smooth(blow*1.35-.35*((i*.38)%1)),turn=a+.03*Math.sin(time*.3+i)+k*.5,far=r*(1+1.3*k);bank.visible=k<.985;bank.position.set(Math.sin(turn)*far,y+.25*Math.sin(time*.6+i)+k*2.5,Math.cos(turn)*far);bank.rotation.y=turn;bank.scale.setScalar(Math.max(.001,1-k));});},
    reset(){time=flash=0;}};
}

/** Rings of warm wind that spread from Nezha's spinning spear. */
export function createWindRings(THREE,parent){
  const object=addGroup(THREE,parent,'Fire wind rings'),rings=[0xffb347,0xfff0c2,0xff8a3c].map((color,i)=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.028,5,48).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,fog:false}));ring.name='Wind ring '+i;ring.raycast=()=>{};object.add(ring);return ring;});
  return {object,/** `u` 0..1 is one gust; outside it nothing shows. */ pose(u){object.visible=u>0&&u<1;if(!object.visible)return;rings.forEach((ring,i)=>{const k=Math.max(0,Math.min(1,u*1.5-i*.25)),r=1.2+17*k*(2-k)*.62;ring.visible=k>0&&k<1;ring.scale.set(r,1+3*k,r);ring.position.y=2.6+i*.35+1.2*k*(i-1);ring.material.opacity=.75*Math.sin(Math.PI*Math.min(1,k*1.02))**.7;});},reset(){object.visible=false;}};
}

/** Five white cranes flying in a V round the meeting place. */
export function createFlyingCranes(THREE,kit,parent,{sound}){
  const [reach,high]=L.cranes,object=addGroup(THREE,parent,'Flying cranes'),{mesh,round,matte}=kit,white=matte(0xfbf6ec),black=matte(0x39424a),red=matte(0xc9443c),beak=matte(0xc9a14c),flock=addGroup(THREE,object,'Crane flock');
  const wing=(s,parentGroup,length,tone)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.20,s*length,.02,.10,s*length,.02,-.14,0,0,.20,s*length,.02,-.14,0,0,-.26],3));g.computeVertexNormals();const material=new THREE.MeshLambertMaterial({color:tone,side:THREE.DoubleSide,flatShading:true}),m=new THREE.Mesh(g,material);m.name='Crane feather plane';parentGroup.add(m);};
  const birds=[0,1,2,3,4].map(i=>{
    const side=i?(i%2?1:-1):0,row=Math.ceil(i/2),bird=addGroup(THREE,flock,'Flying crane '+i,side*row*.95,-.1*row,-row*.95),body=addGroup(THREE,bird,'Crane in flight');
    mesh(loftZ([[-.55,.03,.02],[-.32,.10,.08],[0,.17,.15],[.24,.10,.10,.02],[.55,.045,.045,.07],[.80,.05,.055,.09],[.90,.03,.03,.09]],8),white,0,0,0,1,1,1,body);
    mesh(round,red,0,.135,.80,.035,.022,.05,body);mesh(new THREE.ConeGeometry(.022,.24,5),beak,0,.08,1.0,1,1,1,body).rotation.x=Math.PI/2;for(const s of [-1,1])mesh(kit.box,black,s*.045,-.03,-.72,.018,.018,.55,body);
    const wings=[-1,1].map(s=>{const inner=addGroup(THREE,body,'Crane inner wing',s*.10,.05,.02);wing(s,inner,.62,0xfbf6ec);const outer=addGroup(THREE,inner,'Crane outer wing',s*.60,.02,-.01);wing(s,outer,.55,0x39424a);return {inner,outer,s};});
    return {bird,body,wings};
  });
  const hit=createHitBox(THREE,flock,{radius:1.7});let turn=2.2;
  const life=lively({id:'cranes',object,hit,sound,cue:'crane',duration:2.6,pose(t,a,dt){
    turn=(turn+dt*(.16+.10*a))%TAU;const r=Math.abs(reach)+2.8;flock.position.set(Math.sin(turn)*r,high+.35*Math.sin(t*.7)+1.1*a,Math.cos(turn)*r);flock.rotation.y=turn+Math.PI/2;
    birds.forEach(({bird,body,wings},i)=>{body.position.y=.10*Math.sin(t*1.9+i);body.rotation.z=.10*Math.sin(t*.8+i)+a*.35*Math.sin(t*2.4+i);for(const {inner,outer,s} of wings){const beat=Math.sin(t*(4.2)+i*.8);inner.rotation.z=s*(.16+.42*beat);outer.rotation.z=s*(-.10+.40*Math.sin(t*4.2+i*.8-.8));}});
  }});
  return {...life,reset(){turn=2.2;life.reset();}};
}
