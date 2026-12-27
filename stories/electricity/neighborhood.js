import { createOutside, wallWithHoles } from '../../core/outside.js';
import { addGroup } from '../../core/geometry.js';

export function createNeighborhood(THREE, scene, kit, { daylight=false }={}) {
  const out = createOutside(THREE,scene,kit.shapes,{
    sky:daylight?{below:0x91aeb2,horizon:0xe5eece,above:0x72b8e4}:{below:0x243957,horizon:0xf2ac82,above:0x566eaa},
    tints:[0x688d65,0x758e5d,0x72996c], edge:0x718476,
    tone:daylight?{color:0xbce2c6,amount:.08}:{color:0x526c99,amount:.22},
  });
  out.own.box(0x647284,0,.025,-10,150,.05,4.5);
  out.own.box(0xbec0b0,0,.07,-7,150,.13,1.3);
  for(let i=-17;i<=17;i++) out.own.box(0xf1df9c,i*4,.061,-10,1.8,.02,.10);
  for(let i=-5;i<=5;i++) {
    const x=i*10.5;
    out.house(x,-17,0,{wall:[0xe9cbb0,0xe3dfb8,0xc5dcec][(i+6)%3],roof:[0xb35e50,0x456d86][(i+6)%2],glass:0xffd286});
    if(i!==0) out.house(x,17,Math.PI,{wall:0xe7d4bf,roof:0x627c95});
    out.tree(x+4,-14,1.25,0x549162);
  }
  for(let i=0;i<10;i++) out.block(-38+i*8,-35,5,5+(i%4)*2.5,0x8798b0,0xffcf9a);
  out.trees(150,14,64,[0x4f8866,0x699d70,0x497a65],(x,z)=> Math.abs(z+10)>4 && Math.abs(z+17)>3 && Math.abs(z-17)>3);
  out.hills([0x697e91,0x7e8e9a],24,7);
  out.clouds(daylight?0xfff4e5:0xffd8be,12);
  for(let i=0;i<7;i++) out.car((i-3)*10,-10.3,Math.PI/2,[0xe06a4b,0x75bac6,0xe6ce79][i%3]);
  // A row of glowing streetlamps in the middle layer, not the family's outage.
  for(let i=-4;i<=4;i++){
    const x=i*12+2;
    out.own.pipe(0x41566c,x,1.8,-7.5,.07,.11,3.6,8);
    out.own.box(0x41566c,x,3.6,-7.7,.1,.1,.65);
    out.raw.ball(daylight?0xb5c4c4:0xffdc87,x,3.52,-8,.22,.12,.22);
  }
}

export function createRoom(THREE, scene, kit) {
  const room=addGroup(THREE,scene,'Living room'), s=kit.shapes(room);
  s.box(0xc4a37d,0,-.18,-.45,12,.36,8.2);
  for(let i=0;i<14;i++) s.box(i%2?0xe5bf8d:0xd6ae7c,-5.6+i*.86,.008,-.45,.84,.028,8.1);
  const wall=0xf3d9ba, trim=0x6f9697;
  // The front is open for the camera; side and back walls have actual window openings.
  wallWithHoles(s,wall,'x',{at:-4.5,from:-6,to:6,height:3.8,holes:[{c:0,y:2.15,w:3.5,h:1.9}]});
  for(const side of [-1,1]){
    wallWithHoles(s,wall,'z',{at:side*6,from:-4.5,to:3.6,height:3.8,holes:[{c:-1.3,y:2.15,w:2.2,h:1.7}]});
    for(const z of [-2.4,-1.3,-.2]) s.box(trim,side*6,2.15,z,.46,1.84,.09);
    for(const y of [1.3,2.15,3]) s.box(trim,side*6,y,-1.3,.46,.09,2.33);
    s.box(trim,side*5.77,.19,-.45,.09,.34,8.0);
  }
  for(const x of [-1.75,0,1.75]) s.box(trim,x,2.15,-4.5,.09,2.02,.46);
  for(const y of [1.2,2.15,3.1]) s.box(trim,0,y,-4.5,3.64,.10,.46);
  s.box(trim,0,.19,-4.27,11.5,.34,.08);
  // Complete the dollhouse silhouette without hiding the interactive interior.
  // Only missing construction is wireframe; roof and front remain non-solid.
  const segments=[];
  const edge=(a,b)=>segments.push(...a,...b);
  const rect=(a,b,c,d)=>{edge(a,b);edge(b,c);edge(c,d);edge(d,a);};
  const front=3.6, back=-4.5, eave=3.8, ridge=5.9, mid=(front+back)/2;
  rect([-6,0,front],[6,0,front],[6,eave,front],[-6,eave,front]);
  // Front door and two windows, including their frames and glazing bars.
  rect([3.2,0,front],[4.9,0,front],[4.9,2.8,front],[3.2,2.8,front]);
  rect([3.35,.15,front],[4.75,.15,front],[4.75,2.65,front],[3.35,2.65,front]);
  edge([4.5,1.37,front],[4.68,1.37,front]);
  for(const x of [-4,-.75]){
    rect([x-1.05,1.2,front],[x+1.05,1.2,front],[x+1.05,2.95,front],[x-1.05,2.95,front]);
    edge([x,1.2,front],[x,2.95,front]);
    edge([x-1.05,2.075,front],[x+1.05,2.075,front]);
  }
  // Gabled roof with eaves, ridge, rafters and longitudinal roof framing.
  for(const x of [-6.28,-3,0,3,6.28]){
    edge([x,eave,back-.25],[x,ridge,mid]);
    edge([x,ridge,mid],[x,eave,front+.25]);
  }
  for(const [y,z] of [[eave,back-.25],[ridge,mid],[eave,front+.25],
    [(eave+ridge)/2,(back-.25+mid)/2],[(eave+ridge)/2,(front+.25+mid)/2]]){
    edge([-6.28,y,z],[6.28,y,z]);
  }
  for(const x of [-6.28,6.28])edge([x,eave,back-.25],[x,eave,front+.25]);
  const wire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',
    new THREE.Float32BufferAttribute(segments,3)),
    new THREE.LineBasicMaterial({color:0x836c52,transparent:true,opacity:.66,depthWrite:false}));
  wire.name='House roof, front wall and door wireframe';
  wire.raycast=()=>{};room.add(wire);
  s.box(0x527d83,0,.04,.2,5.6,.045,3.8);
  s.box(0xe3a76d,0,.067,.2,5.3,.012,3.5);
  for(let i=-3;i<=3;i++) s.box(0xf0d0a2,i*.58,.08,.2,.18,.012,3.2);
  // Sofa, cushions, book shelf, framed pictures and plants.
  s.box(0x426e78,-3.7,.49,-2.9,3.3,.75,1.5);
  s.box(0x426e78,-3.7,1.05,-3.55,3.3,1.1,.42);
  for(const x of [-5.2,-2.2]) s.box(0x426e78,x,.85,-2.87,.32,.7,1.5);
  for(let i=0;i<3;i++) s.box(0x7fb0a6,-4.63+i*.91,.95,-2.8,.87,.25,.95);
  for(const x of [-4.75,-2.65]) s.box(0xe9ab61,x,1.28,-3.2,.48,.5,.23).rotation.z=.2;
  s.box(0x8a6047,4.85,1.18,-3.75,1.4,2.35,.5);
  for(const y of [.35,.98,1.62,2.27]) s.box(0xc79565,4.85,y,-3.48,1.35,.10,.55);
  for(let row=0;row<3;row++) for(let j=0;j<6;j++) s.box([0x8baf9e,0xe6b05e,0xa95e60,0x6b91be][j%4],4.36+j*.18,.64+row*.63,-3.43,.15,.48,.34);
  for(const x of [-4.25,4.25]){
    s.box(0x9e7155,x,2.65,-4.26,.9,.82,.1);
    s.box(0xece2ca,x,2.65,-4.20,.76,.68,.035);
    s.ball(0x6b9a9e,x,2.64,-4.17,.23,.2,.02);
  }
  for(const x of [-5.35,5.35]){
    s.pipe(0xb77757,x,.25,2.6,.31,.23,.5);
    for(let i=0;i<7;i++) s.ball(0x619a64,x+Math.sin(i*2.4)*.22,.65+(i%3)*.14,2.6+Math.cos(i*2.4)*.16,.20,.32,.13);
  }
}
