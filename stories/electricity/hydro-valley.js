import { createOutside } from '../../core/outside.js';
import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export function createHydroValley(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x739b91,horizon:0xc9eaf3,above:0x5ca9dc},
    tints:[0x6f9f66,0x82ac65,0x60975a],edge:0x829d89,land:-1.45,
  });
  // The river is lower than the meadow on either bank; the reservoir is behind the dam.
  const ground=addGroup(THREE,scene,'River valley terrain'),s=kit.shapes(ground);
  for(const side of [-1,1]){
    s.box(0x79a562,side*22,-.68,10,32,1.32,50);
    s.box(0x83ad70,side*22,1.07,-24,29,4.84,35);
    for(let i=0;i<8;i++){
      const x=side*(11+(i%3)*4.7),z=-12-i*4;
      s.ball(0x6f995e,x,1.9,z,4.9,4.1+i*.2,6.2);
    }
  }
  // Blue surfaces extend through the middle ground into the distance.
  s.box(0x4aabcf,0,-.39,18,12,.15,48);
  s.box(0x4ea9c9,0,2.84,-22.75,15.9,.14,34.5);
  // A continuous dam/powerhouse. The intake at x=-1.4 is aligned with
  // the open cutaway penstock; the gray foundation extends beneath the whole machine.
  const dam=addGroup(THREE,scene,'Concrete dam',0,0,-4.85),d=kit.shapes(dam);
  d.box(0xb0bdbe,5.85,1.05,0,11.3,4.3,1.8);
  d.box(0xb0bdbe,-7.40,1.05,0,8.8,4.3,1.8);
  d.box(0xcbd4d1,0,3.36,0,23.2,.28,2.18);
  const foundation=addGroup(THREE,scene,'Integrated dam and powerhouse foundation'),f=kit.shapes(foundation);
  f.box(0x83989e,0,-.79,-1.0,8.45,1.58,10.1);
  f.box(0x9eaeb2,0,-.05,-2.1,8.45,.12,7.92);
  // Abutments tie the reservoir banks and the dam to the machinery frame.
  for(const side of [-1,1]){
    f.box(0xa8b6b7,side*4.2,.54,-3.95,.56,1.10,3.45);
    f.box(0x83989e,side*9.35,1.0,-6.30,3.4,4.1,2.6);
    f.box(0x8c9fa2,side*4.0,.42,-.45,.32,.89,4.45);
  }
  // Open hydraulic throat reaches through the dam from reservoir to tank.
  const intake=addGroup(THREE,scene,'Reservoir to turbine intake channel',-1.4,0,-4.72),a=kit.shapes(intake);
  a.box(0x849ba1,0,2.45,0,3.13,.23,2.92);
  for(const side of [-1,1])a.box(0xa0b1b5,side*1.51,2.84,0,.22,.78,2.92);
  const inletWater=a.box(0x4ea9c9,0,2.855,0,2.79,.12,2.92);inletWater.name='Continuous intake water';
  // Raised tailrace turns into the lower river instead of ending at the platform.
  const tail=addGroup(THREE,scene,'Turbine outlet into river',-1.4,.10,5.04),q=kit.shapes(tail);
  const slope=Math.atan2(.83,2.60);
  q.box(0x7f9ba5,0,-.13,0,2.73,.22,2.73).rotation.x=slope;
  q.box(0x4aabcf,0,.015,0,2.40,.10,2.73).rotation.x=slope;
  for(const side of [-1,1])q.box(0xa0b2b5,side*1.33,.14,0,.22,.40,2.73).rotation.x=slope;

  for(let i=-5;i<=5;i++){
    if(i===-1||i===0)continue;
    d.box(0x8ba1a7,i*1.96,1.52,.97,.27,3.6,.52);
    d.box(0xe0e4dd,i*1.96,3.78,1.0,.10,.62,.10);
  }
  for(const z of [-.95,.95])for(const y of [3.60,3.93])d.box(0x627c84,0,y,z,21.5,.075,.075);
  // Separate stepped water discharge at the far end, not the source of the model's electricity.
  d.box(0x9eb1b6,7.4,.2,2.10,3.1,1.05,3.9).rotation.x=.38;
  const spill=addGroup(THREE,dam,'Spillway water',7.4,.78,2.18);
  kit.shapes(spill).box(0x73cde0,0,0,0,2.72,.12,3.6).rotation.x=.38;
  for(const side of [-1,1])d.box(0x7e9ba3,7.4+side*1.53,.7,2.1,.24,1.0,3.8).rotation.x=.38;
  // Surface currents follow each body of water, independent of the cutaway gate.
  // Low-poly foam ribbons are instanced; no per-frame geometry allocation.
  const currentGeo=new THREE.PlaneGeometry(1,1);
  const currentMat=new THREE.MeshBasicMaterial({color:0xd5f5f6,transparent:true,opacity:.65,
    depthWrite:false,side:THREE.DoubleSide});
  const makeCurrent=(name,count,parent=scene)=>{
    const mesh=new THREE.InstancedMesh(currentGeo,currentMat,count);
    mesh.name=name;mesh.frustumCulled=false;parent.add(mesh);return mesh;
  };
  const riverCurrent=makeCurrent('Flowing river foam',84);
  const reservoirCurrent=makeCurrent('Reservoir surface currents',42);
  const spillCurrent=makeCurrent('Spillway flowing water',28,spill);
  const rippleCurrent=makeCurrent('Turbulent discharge foam',24);
  const throatCurrent=makeCurrent('Connected intake flowing water',24);
  const tailCurrent=makeCurrent('Connected tailrace flowing water',24);
  const dummy=new THREE.Object3D();
  let riverPhase=0,reservoirPhase=0,spillPhase=0;
  function animateWater(dt,flow){
    riverPhase=(riverPhase+dt*(.045+.035*flow))%1;
    reservoirPhase=(reservoirPhase+dt*.025)%1;
    spillPhase=(spillPhase+dt*.65)%1;
    const place=(mesh,i,x,y,z,w,length,angle=-Math.PI/2)=>{
      dummy.position.set(x,y,z);dummy.rotation.set(angle,0,0);dummy.scale.set(w,length,1);
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    };
    for(let i=0;i<riverCurrent.count;i++){
      const p=(riverPhase+i*.61803399)%1;
      place(riverCurrent,i,-5.6+(i%14)*.86+.14*Math.sin(p*6.28+i),-.304,4.3+p*37,
        .07+(i%3)*.055,.75+(i%5)*.27);
    }
    for(let i=0;i<reservoirCurrent.count;i++){
      const p=(reservoirPhase+i*.381966)%1;
      place(reservoirCurrent,i,-7.3+(i%14)*1.1,2.925,-39+p*33.4,.08+(i%3)*.07,.8+(i%4)*.35);
    }
    for(let i=0;i<spillCurrent.count;i++){
      const p=(spillPhase+i*.381966)%1,z=-1.65+p*3.3;
      place(spillCurrent,i,-1.2+(i%7)*.4,.09-Math.tan(.38)*z,z,.12,.38+(i%3)*.14,-Math.PI/2+.38);
    }
    for(let i=0;i<rippleCurrent.count;i++){
      const p=(riverPhase*4+i*.61803399)%1;
      place(rippleCurrent,i,-3.3+(i%12)*.60,-.299,4.0+p*5.6,.17+(i%3)*.12,.19+(i%4)*.17);
    }
    for(let i=0;i<throatCurrent.count;i++){
      const p=(spillPhase*.55+i*.61803399)%1;
      place(throatCurrent,i,-2.65+(i%8)*.35,2.925,-6.12+p*2.67,.11,.38+(i%4)*.08);
    }
    for(let i=0;i<tailCurrent.count;i++){
      const p=(spillPhase*.8+i*.381966)%1,z0=3.77+p*2.58;
      place(tailCurrent,i,-2.42+(i%8)*.28,.53-.83*p,z0,.11,.33+(i%3)*.12,-Math.PI/2+slope);
    }
    throatCurrent.visible=tailCurrent.visible=flow>.025;
    for(const m of [riverCurrent,reservoirCurrent,spillCurrent,rippleCurrent,throatCurrent,tailCurrent])m.instanceMatrix.needsUpdate=true;
  }
  // Details at the dam: service walkway, maintenance building and intake grilles.
  for(const x of [-8.6,8.6]){
    d.box(0x82979a,x,3.58,-.1,2.1,.16,1.55);
    for(let i=0;i<5;i++)d.box(0xe4c779,x-.8+i*.4,3.67,-.1,.18,.025,1.4);
  }
  d.box(0xced8d2,-8.1,4.04,-1.9,2.6,1.3,2.2);
  d.box(0x67858b,-8.1,4.76,-1.9,2.85,.18,2.4);
  d.box(0x597c87,-8.1,4.08,-.77,1.7,.61,.07);
  for(let i=0;i<8;i++)d.box(0x6d858e,-7.1+i*.42,1.55,-1.0,.10,2.2,.12);
  for(let i=0;i<18;i++){
    const side=i%2?1:-1,z=-9.5-i*1.55;
    s.ball(0x879e96,side*(7.7+.4*Math.sin(i)),2.91,z,.55,.31,.82);
  }
  // Visitor deck with a continuous guardrail facing the cutaway.
  const deck=addGroup(THREE,scene,'Visitor viewing deck',-6.55,0,5.8),p=kit.shapes(deck);
  p.box(0xb08b61,0,-.11,0,6.5,.22,4.0);
  for(const x of [-2.65,0,2.65])for(const z of [-1.48,1.48])p.box(0x886d52,x,-.81,z,.24,1.18,.24);
  for(const x of [-3.35,3.35])for(const z of [-3.35,3.35])s.box(0x71858b,x,-.68,z,.65,1.36,.65);
  for(let i=0;i<12;i++)p.box(i%2?0xd3af7e:0xe0bb8b,-3+i*.55,.015,0,.535,.04,3.92);
  for(const z of [-1.97,1.97]){
    for(let i=0;i<9;i++)p.box(0x527c84,-3.05+i*.76,.57,z,.10,1.12,.10);
    for(const y of [.42,1.1])p.box(0x527c84,0,y,z,6.2,.09,.09);
  }
  for(const x of [-3.17,3.17]){
    for(let i=0;i<5;i++)p.box(0x527c84,x,.57,-1.9+i*.94,.10,1.12,.10);
    for(const y of [.42,1.1])p.box(0x527c84,x,y,0,.09,.09,3.9);
  }
  // Village houses and transmission pylons on the far bank (stylised).
  const village=addGroup(THREE,scene,'Power reaches the village',10.2,0,4.5),v=kit.shapes(village);
  const lit=new THREE.MeshLambertMaterial({color:0xe1cab0,emissive:0xffc04c,emissiveIntensity:0});
  for(let i=0;i<3;i++){
    const x=(i%2)*3.8,z=Math.floor(i/2)*4.1;
    v.box([0xf3d0ab,0xe0edae,0xb5dbe4][i],x,1.04,z,2.6,2.08,2.35);
    for(const side of [-1,1])v.box(0xaf6a54,x,2.42,z+side*.63,2.96,.17,1.6).rotation.x=side*.43;
    v.box(0x8d654c,x,.66,z+1.19,.63,1.27,.07);
    for(const dx of [-.78,.78]){
      v.box(0xffffff,x+dx,1.35,z+1.20,.59,.65,.08);
      const win=kit.mesh(kit.box,lit,x+dx,1.35,z+1.25,.45,.51,.06,village);win.name='Village window';
    }
  }
  const poles=[[5.7,-4.7],[11.6,-4.7],[17.5,-4.7],[16.0,1.1]];
  for(const [x,z] of poles){
    out.own.pipe(0x75868a,x,2.9,z,.13,.22,5.8,8);
    for(const y of [4.6,5.4])out.own.box(0x75868a,x,y,z,2.9,.12,.20);
    for(const side of [-1,1])out.own.ball(0xcdd9dd,x+side*1.26,5.45,z,.16,.19,.15);
  }
  // Suspended transmission wires are far above the fenced visitor area.
  const wires=addGroup(THREE,scene,'Overhead transmission wires');
  const w=kit.shapes(wires);
  function wire(a,b){
    const delta=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const mid=a.map((v,i)=>(v+b[i])/2);
    const mesh=w.pipe(0x667d86,...mid,.025,.025,delta.length(),6);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  }
  for(let i=0;i<poles.length-1;i++)for(const dx of [-1.22,1.22]){
    const [ax,az]=poles[i],[bx,bz]=poles[i+1];
    let last=[ax+dx,4.01,az];
    for(let j=1;j<=8;j++){
      const t=j/8,next=[ax+dx+(bx-ax)*t,4.01-.65*Math.sin(Math.PI*t),az+(bz-az)*t];
      wire(last,next);last=next;
    }
  }
  for(let i=0;i<9;i++){
    const x=(i%3)*4.4+10,z=15+Math.floor(i/3)*5.4;
    out.house(x,z,Math.PI,{wall:[0xf0e0b9,0xc8ddd4,0xf1ccb6][i%3],roof:0x916858});
  }
  out.trees(175,14,70,[0x4f8c56,0x70a767,0x3d815d],(x,z)=>Math.abs(x)>10);
  out.hills([0x6c9c84,0x729b92,0x87b0a1],27,10);
  out.clouds(0xf3fafa,14);
  // River stones and reeds, kept clear of the observation platform.
  for(let i=0;i<40;i++){
    const side=i%2?1:-1,z=9+(i*.97)%24,x=side*(5.5+.36*Math.sin(i*2.4));
    s.ball(0x9eaaa4,x,-.21,z,.45,.3,.65);
    for(let j=0;j<3;j++)s.cone(0x558c64,x+side*.35,.4+j*.12,z+j*.15,.075,.85+j*.15,5);
  }
  const target={id:'village',object:village,hit:createHitBox(THREE,village,{radius:1.4,y:1.4})};
  return {target,update:animateWater,reset(){riverPhase=reservoirPhase=spillPhase=0;animateWater(0,0);},setPower(amount){lit.emissiveIntensity=amount*2.5;}};
}
