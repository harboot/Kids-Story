import { addGroup } from '../../core/geometry.js';
import { createPatternGround, waves } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
const TAU=Math.PI*2;

export function gardenGround(x,z) {
  // Keep the whole playable orbit flat; the castle is outside it.
  if(Math.abs(x)<10 && z < -13 && z > -24)return 12;
  return 0;
}
export function createRoyalGarden(THREE,scene,kit){
  const {mesh,box,round,facet,matte}=kit;
  const stone=matte(0xe4cfaa),trim=matte(0xf5e3c2),roof=matte(0x376c75),dark=matte(0x425065),gold=matte(0xe1b477);
  scene.add(createPatternGround(THREE,{size:220,segments:104,tint(x,z,h){
    const r=Math.hypot(x,z), path=Math.abs(x)<1.22||Math.abs(z)<1.15||Math.abs(r-5.3)<.65;
    return path&&r<17 ? (h>.5?0xd7c7a5:0xe1d0b0): [0x8ebc73,0x99c77b,0x85ae71,0x94bb77][Math.floor(h*4)];
  }}));
  const castle=addGroup(THREE,scene,'Royal castle',0,0,-19);
  const cylinder=new THREE.CylinderGeometry(1,1,1,12);
  const cone=new THREE.ConeGeometry(1,1,12);
  const arched=(x,y,z,w,h,parent)=>{
    mesh(box,dark,x,y-h*.12,z,w,h*.76,.06,parent);
    mesh(new THREE.CylinderGeometry(w/2,w/2,.07,12),dark,x,y+h*.25,z,1,1,1,parent).rotation.x=Math.PI/2;
    mesh(box,trim,x,y-h*.53,z+.05,w+.24,.13,.24,parent);
  };
  mesh(box,stone,0,3.4,0,16,6.8,7,castle);
  mesh(box,trim,0,6.85,0,16.6,.42,7.6,castle);
  mesh(box,stone,0,6.2,-1.2,7.5,5.7,5.4,castle);
  mesh(box,trim,0,9.15,-1.2,7.85,.32,5.8,castle);
  const ridge=mesh(new THREE.CylinderGeometry(3.2,3.2,8.1,3),roof,0,10.4,-1.2,1,1,1,castle);ridge.rotation.z=Math.PI/2;ridge.rotation.x=Math.PI;
  for(let x=-7;x<8;x+=1.3)mesh(box,stone,x,7.35,3.35,.65,.8,.75,castle);
  for(const x of [-7.8,7.8,-3.75,3.75]){
    const h=Math.abs(x)>5?8.3:10.5,z=Math.abs(x)>5?2:-2.3;
    const tower=addGroup(THREE,castle,'Turret',x,0,z);
    mesh(cylinder,stone,0,h/2,0,1.65,h,1.65,tower);
    mesh(cylinder,trim,0,h-.15,0,1.85,.45,1.85,tower);
    mesh(cone,roof,0,h+1.9,0,2.03,4.05,2.03,tower);
    mesh(cylinder,gold,0,h+4.15,0,.055,.72,.055,tower);
    mesh(box,matte(0xa24c64),.39,h+4.34,0,.7,.36,.045,tower);
    for(const y of [2.3,5.1,h-1.65])arched(0,y,1.64,.48,1.23,tower);
  }
  for(const x of [-5.4,-2.7,2.7,5.4])for(const y of [2.65,5.1])arched(x,y,3.52,.9,1.55,castle);
  arched(0,1.75,3.53,2.4,3.35,castle);
  mesh(box,matte(0x765044),0,1.15,3.59,2.1,2.3,.14,castle);
  for(let i=-3;i<=3;i++)mesh(box,gold,i*.29,1.17,3.67,.035,2.22,.035,castle);
  for(const x of [-1.3,1.3])mesh(box,trim,x,1.75,3.65,.22,3.5,.32,castle);
  // Royal banners and flower terraces.
  for(const x of [-2,2]){mesh(box,matte(0x9b4663),x,4.8,3.7,.73,1.9,.1,castle);mesh(box,gold,x,5.79,3.75,1.02,.12,.13,castle);mesh(new THREE.OctahedronGeometry(.22),gold,x,4.95,3.79,1,1.3,.2,castle);}
  const leaf=[0x4d925f,0x68a96c,0x7bb66e], bark=matte(0x936c49);
  const tree=(x,z,s)=>{const g=addGroup(THREE,scene,'Garden tree',x,0,z);mesh(cylinder,bark,0,s*.48,0,.16*s,.96*s,.16*s,g);for(let i=0;i<4;i++){const a=i*2.4;mesh(round,matte(leaf[i%3]),Math.cos(a)*s*.33,s*(.99+i*.12),Math.sin(a)*s*.32,s*.51,s*.59,s*.48,g);} };
  for(let i=0;i<72;i++){const a=i*2.399963, r=15+((i*13)%40);const x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.abs(x)<11&&z<-11&&z>-26)continue;tree(x,z,1.8+(i%5)*.32);}
  for(let i=0;i<24;i++){const a=i/24*TAU;const r=68+i%3*9;mesh(round,matte([0x81a99a,0x90b7a2,0x7da795][i%3]),Math.cos(a)*r,2,Math.sin(a)*r,12+i%4*3,8+i%5*2,12+i%3*5);}
  for(let i=0;i<10;i++){const a=i/10*TAU;const g=addGroup(THREE,scene,'Cloud',Math.cos(a)*44,18+i%3*3,Math.sin(a)*44);for(let j=0;j<4;j++)mesh(round,matte(0xf8f5e9),(j-1.5)*1.6,Math.sin(j)*.4,0,2.1,1.05,1.25,g);}
  // Symmetric flower beds with low hedges and short rose standards; open sightlines.
  const flowers=[0xe8949c,0xf3d38a,0xf5ece2,0xb47fc1];
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const bed=addGroup(THREE,scene,'Rose bed',sx*6.8,0,sz*3.5);
    mesh(box,matte(0x9d7758),0,.045,0,2.5,.09,3.55,bed);
    for(const x of [-1.25,1.25])mesh(box,stone,x,.13,0,.18,.24,3.65,bed);
    for(const z of [-1.78,1.78])mesh(box,stone,0,.13,z,2.65,.24,.17,bed);
    for(let i=0;i<24;i++){
      const x=(i%4-1.5)*.57,z=(Math.floor(i/4)-2.5)*.53,h=.36+.09*(i%3);
      mesh(cylinder,matte(0x548c4b),x,h*.5,z,.025,h,.025,bed);
      mesh(facet,matte(0x6da44f),x+.07,h*.55,z,.16,.06,.1,bed);
      mesh(round,matte(flowers[(i+sx+sz+4)%4]),x,h,z,.16,.13,.16,bed);
    }
  }
  for(const x of [-10,10])for(const z of [-7,0,7])tree(x,z,2.35);
  // Stone benches and ornamental lanterns in the middle ground.
  for(const x of [-9,9])for(const z of [-3,4]){
    const bench=addGroup(THREE,scene,'Garden bench',x,0,z,x<0?Math.PI/2:-Math.PI/2);
    mesh(box,matte(0x996a4d),0,.56,0,1.8,.13,.48,bench);
    mesh(box,matte(0x996a4d),0,.96,-.22,1.8,.46,.12,bench);
    for(const s of [-1,1])mesh(box,stone,s*.64,.28,0,.24,.55,.38,bench);
  }
  return castle;
}
export function createFountain(THREE,scene,kit,{x=-3.55,z=-1.5,sound}){
  const {mesh,matte,round}=kit, object=addGroup(THREE,scene,'Royal fountain',x,0,z);
  const stone=matte(0xe2d5bd),water=matte(0x5baec7),cyl=new THREE.CylinderGeometry(1,1,1,28);
  mesh(cyl,stone,0,.19,0,1.45,.38,1.45,object);
  mesh(cyl,water,0,.405,0,1.30,.055,1.30,object);
  mesh(new THREE.TorusGeometry(1.36,.105,8,40),stone,0,.47,0,1,1,1,object).rotation.x=Math.PI/2;
  mesh(cyl,stone,0,.86,0,.23,1.05,.23,object);
  mesh(new THREE.CylinderGeometry(.66,.24,.22,20),stone,0,1.45,0,1,1,1,object);
  mesh(cyl,water,0,1.585,0,.55,.04,.55,object);
  mesh(new THREE.CylinderGeometry(.10,.16,.55,12),stone,0,1.83,0,1,1,1,object);
  mesh(round,stone,0,2.16,0,.19,.19,.19,object);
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
