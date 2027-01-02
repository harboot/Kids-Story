import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createSnowForest,forestGround } from './forest.js';
import { hold } from '../../core/story-timeline.js';

const TAU=Math.PI*2;
export const REST={x:0,z:0,deck:.82,length:3.55,width:1.52};
export const clearingGround=forestGround;
export function createSleepingClearing(THREE,scene,kit,sound){
  const {mesh,matte,box,round,facet}=kit,root=addGroup(THREE,scene,'Sleeping princess woodland clearing');
  createSnowForest(THREE,scene,kit,{dense:true,beams:true,clear:(x,z)=>Math.hypot(x,z)<6.9});
  // An open glade with a winding stepping-stone path and a ring of flowers,
  // not a square crop of forest. Tall trunks remain outside the camera orbit.
  for(let i=0;i<13;i++){
    const z=2.8+i*.63,x=1.65+.32*Math.sin(i*.55)+i*.14;
    const p=mesh(facet,matte([0xb6b4a4,0xc7bcaa,0xa5a79c][i%3]),x,.055,z,.45,.105,.35,root);p.rotation.y=i*.72;
  }
  const groups=new Map(),dummy=new THREE.Object3D(),paint=new THREE.Color();
  function put(name,geo,t,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){let g=groups.get(name);if(!g){g={geo,items:[]};groups.set(name,g);}dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();g.items.push({matrix:dummy.matrix.clone(),t});}
  const stem=new THREE.CylinderGeometry(.65,1,1,5),grass=new THREE.ConeGeometry(1,1,3);
  const petals=[0xf1dec0,0xe4a9bc,0xb7acd9,0xeccd79,0x9fbcd5];
  // Six loosely elliptical flower clusters; a clear approach at the front-right.
  for(let bed=0;bed<7;bed++){
    const a=bed*TAU/8+.18;if(bed===1)continue;
    const cx=Math.sin(a)*4.85,cz=Math.cos(a)*4.25;
    for(let i=0;i<36;i++){
      const b=i*2.39996,r=Math.sqrt((i+.5)/36),x=cx+1.25*r*Math.cos(b),z=cz+.82*r*Math.sin(b),y=forestGround(x,z),h=.27+(i%6)*.065;
      put('Glade flower stems',stem,0x61884d,x,y+h/2,z,.019,h,.019);
      for(const s of [-1,1])put('Glade flower leaves',round,0x769b57,x+s*.058,y+h*.46,z,.076,.025,.035,0,b,-s*.26);
      for(let j=0;j<5;j++){const p=j*TAU/5+b;put('Glade flower petals',round,petals[(i+bed)%5],x+.074*Math.cos(p),y+h+.02,z+.074*Math.sin(p),.065,.033,.065);}
      put('Glade flower centers',facet,0xe2bd63,x,y+h+.052,z,.045,.029,.045);
    }
    for(let i=0;i<6;i++){const p=i*TAU/6,x=cx+1.13*Math.cos(p),z=cz+.82*Math.sin(p);put('Glade moss stones',facet,0xa5aa99,x,.09,z,.28,.17,.23,0,p,0);}
  }
  for(let i=0;i<130;i++){
    const a=i*2.39996,r=3.5+i%17*.23,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(x>0&&z>2.0&&x<4.6)continue;
    for(let j=0;j<3;j++){const p=j*2.4+a;put('Glade meadow grass',grass,[0x73985b,0x83a86d,0x689152][j],x+.13*Math.cos(p),.15,z+.13*Math.sin(p),.047,.31,.047,.15,p,.16);}
  }
  for(const [name,{geo,items}] of groups){const m=new THREE.InstancedMesh(geo,matte(0xffffff),items.length);m.name=name;items.forEach(({matrix,t},i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,paint.set(t));});root.add(m);}
  const flowers=addGroup(THREE,root,'Butterfly flower patch',-4.05,0,1.8),flies=[];
  for(let i=0;i<4;i++){
    const body=addGroup(THREE,flowers,'Glade butterfly '+i,Math.sin(i*2.39)*.6,.68+i*.14,Math.cos(i*2.39)*.45),wings=[];
    mesh(round,matte(0x715d4c),0,0,0,.025,.028,.090,body);
    for(const s of [-1,1]){
      const wing=addGroup(THREE,body,'Glade butterfly wing',s*.025,0,0);
      mesh(round,matte([0xe9c47b,0xc6a7d8,0xe9aabf,0x9abae1][i]),s*.092,0,.018,.115,.026,.125,wing);
      mesh(round,matte(0xf6dec5),s*.071,0,-.077,.077,.022,.080,wing);wings.push(wing);
    }
    flies.push({body,wings});
  }
  const hit=createHitBox(THREE,flowers,{radius:.86,y:.75});let time=0,tap=4,blend=0;
  const butterflies={id:'clearing-butterflies',object:flowers,hit,onTap(){tap=0;sound('forest');},reset(){time=blend=0;tap=4;},update(dt){
    time+=dt;tap+=dt;const want=hold(tap,[0,1.6],.65);blend+=Math.max(-dt*1.7,Math.min(dt*1.7,want-blend));
    flies.forEach(({body,wings},i)=>{const a=i*2.39+time*.58,r=.66+.18*blend;body.position.set(Math.sin(a)*r,.68+i*.14+.10*Math.sin(time*1.7+i)+.62*blend,Math.cos(a)*r);body.rotation.y=a+.8;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.40+.39*Math.sin(time*6+i)));});
  }};
  return{root,butterflies};
}

// A transparent, chamfered glass canopy over a padded ceremonial resting bed.
// Glass is lightly tinted, with narrow metal edges; it does not hide the princess.
export function createGlassRest(THREE,scene,kit,sound){
  const {mesh,matte,box,round,facet}=kit,object=addGroup(THREE,scene,'Glass resting place',REST.x,0,REST.z);
  const wood=matte(0x967957),brass=matte(0xcbb07b),dark=matte(0x80684f),cream=matte(0xe7d8bc),rose=matte(0xb58b9a);
  const frame=addGroup(THREE,object,'Glass resting place frame');
  const b=(m,x,y,z,sx,sy,sz,p=frame)=>mesh(box,m,x,y,z,sx,sy,sz,p);
  b(dark,0,.13,0,3.78,.26,1.73);
  b(wood,0,.35,0,3.58,.24,1.58);
  for(const s of [-1,1])for(const t of [-1,1]){
    b(dark,s*1.48,.28,t*.57,.20,.56,.20);
    mesh(round,brass,s*1.48,.53,t*.57,.125,.075,.125,frame);
  }
  b(wood,0,.60,0,3.56,.28,1.57);
  b(brass,0,.73,0,3.67,.11,1.67);
  b(rose,0,.79,0,3.31,.085,1.40);
  b(cream,-.86,1.01,.045,.77,.27,.78);
  // Eight narrow brass posts and a beveled transparent roof.
  const L=1.78,W=.77,Y=.76,H=1.96,R=2.21,bevel=.28;
  const glass=new THREE.MeshBasicMaterial({color:0xc5e5ed,transparent:true,opacity:.095,depthWrite:false,side:THREE.DoubleSide});
  const roofGlass=new THREE.MeshBasicMaterial({color:0xb6ddea,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide});
  const panes=addGroup(THREE,object,'Glass canopy panes');
  const rails=addGroup(THREE,frame,'Glass canopy rails');
  const panel=(name,verts,mat)=>{
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([...verts[0],...verts[1],...verts[2],...verts[0],...verts[2],...verts[3]],3));geo.computeVertexNormals();
    const m=mesh(geo,mat,0,0,0,1,1,1,panes);m.name=name;m.renderOrder=2;return m;
  };
  const beam=(a,c,r=.026)=>{const d=new THREE.Vector3(...c).sub(new THREE.Vector3(...a)),v=new THREE.Vector3(...a).addScaledVector(d,.5);const m=mesh(new THREE.CylinderGeometry(r,r,d.length(),8),brass,v.x,v.y,v.z,1,1,1,rails);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
  for(const s of [-1,1]){
    panel('Glass long wall '+s,[[-L,Y,s*W],[L,Y,s*W],[L,H,s*W],[-L,H,s*W]],glass);
    panel('Glass end wall '+s,[[s*L,Y,-W],[s*L,Y,W],[s*L,H,W],[s*L,H,-W]],glass);
    panel('Glass roof bevel '+s,[[-L,H,s*W],[L,H,s*W],[L,R,s*(W-bevel)],[-L,R,s*(W-bevel)]],roofGlass);
    panel('Glass roof end '+s,[[s*L,H,-W],[s*L,H,W],[s*L,R,W-bevel],[s*L,R,-W+bevel]],roofGlass);
    for(const t of [-1,1]){
      beam([s*L,Y,t*W],[s*L,H,t*W],.032);
      beam([s*L,H,t*W],[s*L,R,t*(W-bevel)],.028);
    }
    beam([-L,H,s*W],[L,H,s*W]);beam([-L,R,s*(W-bevel)],[L,R,s*(W-bevel)]);
    beam([s*L,H,-W],[s*L,H,W]);beam([s*L,R,-W+bevel],[s*L,R,W-bevel]);
  }
  panel('Glass top',[[-L,R,-W+bevel],[L,R,-W+bevel],[L,R,W-bevel],[-L,R,W-bevel]],roofGlass);
  // Small posies at the foot of the bed are tokens from the dwarfs, not
  // another wall around the clear central sleeping figure.
  for(const s of [-1,1]){
    const arrangement=addGroup(THREE,frame,'Vigil flower posy',s*1.60,0,.97);
    mesh(new THREE.CylinderGeometry(.16,.12,.23,12),matte(0x9b826a),0,.127,0,1,1,1,arrangement);
    for(let i=0;i<7;i++){
      const a=i*2.39,r=.035+.105*(i%3),x=r*Math.sin(a),z=r*Math.cos(a),h=.36+.065*(i%3);
      mesh(new THREE.CylinderGeometry(.014,.018,h,6),matte(0x73945e),x,.19+h/2,z,1,1,1,arrangement);
      for(let j=0;j<5;j++){const p=j*TAU/5;mesh(round,matte([0xf1dec0,0xe7a9c0,0xb7acd9][i%3]),x+.048*Math.cos(p),.19+h,z+.048*Math.sin(p),.048,.026,.048,arrangement);}
      mesh(facet,matte(0xe0bd68),x,.19+h+.033,z,.037,.024,.037,arrangement);
    }
  }
  // Carved leaves with red berries along the front, and a lantern at each end for the long nights.
  for(let i=0;i<15;i++){const x=-1.54+i*.22,up=i%2?1:-1,leaf=mesh(new THREE.OctahedronGeometry(.05),brass,x,.60+.035*up,.795,1.5,.62,.3,frame);leaf.rotation.z=.6*up;if(i%2)mesh(round,matte(0xb8394a),x+.11,.60,.8,.026,.026,.018,frame);}
  const halos=[];
  for(const s of [-1,1]){
    b(dark,s*1.98,1.92,.70,.36,.035,.035);b(dark,s*2.12,1.82,.70,.02,.18,.02);
    const lamp=addGroup(THREE,frame,'Vigil lantern',s*2.12,1.6,.70);
    b(dark,0,.13,0,.19,.04,.19,lamp);b(dark,0,-.13,0,.19,.04,.19,lamp);mesh(new THREE.ConeGeometry(.13,.1,4),dark,0,.19,0,1,1,1,lamp).rotation.y=Math.PI/4;
    mesh(box,new THREE.MeshBasicMaterial({color:0xffd98e}),0,0,0,.125,.23,.125,lamp);
    const halo=mesh(new THREE.SphereGeometry(.42,14,10),new THREE.MeshBasicMaterial({color:0xffc870,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),s*2.12,1.6,.70,1,1,1,object);halo.name='Vigil lantern halo';halos.push(halo);
  }
  const fireflies=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.032),new THREE.MeshBasicMaterial({color:0xfff0a0}),36);fireflies.name='Vigil fireflies';fireflies.frustumCulled=false;object.add(fireflies);
  // Small magical glints and low-opacity panes keep the princess visible.
  const glints=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.045),new THREE.MeshBasicMaterial({color:0xf5dfb1}),22);glints.name='Glass resting place glints';glints.frustumCulled=false;object.add(glints);
  const dummy=new THREE.Object3D(),hit=createHitBox(THREE,frame,{radius:.62,y:.50});let time=0,tap=4,blend=0;
  return{id:'glass-rest',object,frame,panes,rails,hit,onTap(){tap=0;sound('gem');},reset(){time=blend=0;tap=4;},update(dt,story=0,night=0){
    time+=dt;tap+=dt;const want=Math.max(story,hold(tap,[0,1.55],.65));blend+=Math.max(-dt*1.8,Math.min(dt*1.8,want-blend));
    glass.opacity=.085+.028*blend;roofGlass.opacity=.105+.035*blend;glints.visible=blend>.035;
    for(const halo of halos){halo.visible=night>.01;halo.material.opacity=.3*night*(1+.1*Math.sin(time*5));}fireflies.visible=night>.01;
    for(let i=0;fireflies.visible&&i<36;i++){const a=i*2.39996+.22*Math.sin(time*.5+i),r=2.1+(i%9)*.32;dummy.position.set(r*Math.sin(a),.5+(i%7)*.28+.18*Math.sin(time*.9+i*1.7),r*Math.cos(a));dummy.scale.setScalar(night*(.45+.55*Math.sin(time*2.2+i*2)**2));dummy.updateMatrix();fireflies.setMatrixAt(i,dummy.matrix);}fireflies.instanceMatrix.needsUpdate=true;
    for(let i=0;i<22;i++){const a=i*TAU/22+time*.64,v=(time*.46+i/22)%1;dummy.position.set(1.83*Math.cos(a),.87+v*1.52,.82*Math.sin(a));dummy.scale.setScalar(blend*(.55+.45*Math.sin(time*3+i)));dummy.updateMatrix();glints.setMatrixAt(i,dummy.matrix);}glints.instanceMatrix.needsUpdate=true;
  }};
}
