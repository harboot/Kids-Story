import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';
import {createHitBox} from '../../core/story-scene.js';

// A colossal South American titanosaur: broad barrel, nearly level shoulders,
// strong columnar legs, long tapering tail and a continuous deforming neck.
export function createArgentinosaurus(THREE,scene,kit,sound,options={}){
  const {id='argentinosaurus',position=[0,0,0],yaw=0,scale=1,phase=0,build=1,neckScale=1,
    palette=[0x93866e,0xd7c0a0,0x61574c,0xb29874],detail=1}=options;
  const {mesh,matte}=kit;
  const group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const [base,belly,dark,accent]=palette.map(c=>new THREE.Color(c));
  const skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const sphere=new THREE.SphereGeometry(1,12,8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.49:c*.24)
    .lerp(accent,.16*Math.max(0,Math.sin(r*1.82+i*.73))).multiplyScalar(.97+.045*Math.sin(i*3.3+r*2.2));
  const tube=(p,points,radii,n=16)=>make(p,curved(THREE,points,radii,(t,j)=>tone(t,Math.cos(j/n*2*Math.PI),j,Math.round(t*14)),n));
  const body=group(root,'Breathing torso',0,5.35,0);
  const rings=[[-6.05,-.25,.32,.40],[-5.66,-.08,1.01,1.15],[-5.05,.08,1.78,1.85],[-4.25,.16,2.39,2.39],[-3.2,.19,2.81,2.68],[-2.1,.06,3.12,2.91],[-.45,-.12,3.25,3.02],[1.1,-.20,3.05,2.86],[2.45,-.08,2.65,2.60],[3.35,.14,2.20,2.17],[4.05,.27,1.61,1.68],[4.55,.34,.92,1.10],[4.93,.34,.34,.44]];
  make(body,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,40)).name='Torso surface';
  const scaleMat=matte(base.clone().lerp(accent,.23).getHex()),scaleShade=matte(base.clone().lerp(dark,.18).getHex()),shadowMat=matte(palette[2]);
  for(let r=1;r<rings.length-1;r++)for(const side of [-1,1])for(let j=0;j<(detail===1?8:4);j++){
    const [z,y,w,h]=rings[r],a=side*(.42+j*(detail===1?.25:.48)),s=.044+.021*Math.sin(r*3+j*2)**2;
    const m=mesh(pebble,(r+j)%5===0?scaleShade:scaleMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.09*Math.sin(j*3),s,s*.45,s*1.2,body);
    m.rotation.z=-a;
  }
  // The tail begins inside the broad rump, with an elongated taper and no
  // exposed circular cap at the hip during its side-to-side movement.
  const tail=group(root,'Balancing tail',0,5.31,-4.52);
  tube(tail,[[0,0,.46],[0,0,0],[0,-.04,-.88],[0,-.16,-2.0],[0,-.45,-3.48],[0,-.93,-5.28],[0,-1.40,-7.13],[0,-1.83,-9.03],[.12,-2.23,-10.93],[.35,-2.33,-13.03],[.55,-2.08,-13.93]],[1.22,1.58,1.52,1.26,1.04,.81,.59,.40,.24,.10,.016],32).name='Tail surface';
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const y=front?5.2:5.45,x=side*(front?1.64:1.90)*build,z=front?2.7:-3.25;
    const leg=group(root,front?'Foreleg':'Hindleg',x,y,z),kneeY=front?-2.45:-2.57,kneeZ=front?.08:.36;
    // Buried shoulder/hip, rounded columnar thigh and overlapping knee.
    tube(leg,[[-side*.82,.78,-.04],[-side*.38,.44,0],[-side*.07,.06,.02],[0,-.52,0],[0,-1.17,kneeZ*.7],[0,kneeY,kneeZ],[0,kneeY-.30,kneeZ]],[.44,front?.92:1.09,front?1.21:1.40,front?1.05:1.22,front?.84:.96,front?.67:.76,.52],28).name='Upper leg surface';
    const shin=group(leg,'Lower leg',0,kneeY,kneeZ),h=y+kneeY-.26;
    tube(shin,[[0,.32,0],[0,.10,0],[0,-h*.4,-.09],[0,-h*.82,-.10],[0,-h-.12,0]],[.53,.74,.67,.59,.65],26).name='Lower leg surface';
    const foot=group(shin,'Foot',0,-h,0);
    tube(foot,[[0,.25,0],[0,.12,.025],[0,-.065,.06],[0,-.22,.08],[0,-.25,.08]],[.57,.68,front?.78:.86,front?.84:.92,front?.75:.83],28).name='Foot surface';
    // Rounded padded feet; titanosaur forefeet lack prominent claws.
    if(!front)for(let j=-1;j<=1;j++)ball(foot,shadowMat,j*.29,-.13,.80,.13,.15,.16);
    legs.push({leg,shin,foot,side,front,y});
  }
  const neck=group(root,'Long neck',0,5.85,3.12);
  // A single dynamic indexed tube: interpolate the centreline, not stacked
  // spheres or hinges. Fixed topology and reusable typed buffers avoid churn.
  const ringsN=36,sides=32,ringSin=Array.from({length:sides},(_,j)=>Math.sin(j/sides*2*Math.PI)),ringCos=Array.from({length:sides},(_,j)=>Math.cos(j/sides*2*Math.PI)),vertices=new Float32Array((ringsN+1)*sides*3),normals=new Float32Array(vertices.length),cols=[],indices=[];
  for(let i=0;i<=ringsN;i++)for(let j=0;j<sides;j++){
    const a=j/sides*2*Math.PI,c=tone(i/ringsN,Math.cos(a),j,i);cols.push(c.r,c.g,c.b);
    if(i){const a0=(i-1)*sides+j,b0=(i-1)*sides+(j+1)%sides;indices.push(a0,a0+sides,b0,b0,a0+sides,b0+sides);}
  }
  const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(vertices,3),normal=new THREE.BufferAttribute(normals,3);
  pos.setUsage(THREE.DynamicDrawUsage);normal.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(indices);
  const neckMesh=make(neck,geo);neckMesh.name='Continuous neck surface';neckMesh.frustumCulled=false;
  const head=group(neck,'Head');
  make(head,sculpt(THREE,[[-.49,-.015,.30,.34],[-.25,.07,.46,.49],[.05,.12,.51,.51],[.32,.10,.48,.42],[.59,-.015,.42,.29],[.82,-.09,.38,.22],[1.03,-.12,.30,.17],[1.20,-.12,.16,.10]],tone,32)).name='Skull surface';
  const jaw=group(head,'Lower jaw',0,-.18,.06);
  make(jaw,sculpt(THREE,[[-.16,.0,.29,.12],[-.02,-.015,.35,.14],[.29,-.045,.38,.14],[.70,-.045,.32,.10],[1.08,-.015,.16,.07]],(t,c)=>base.clone().lerp(belly,c<0?.57:.28),24)).name='Jaw surface';
  const eyeMat=matte(0xd9aa57),pupilMat=matte(0x201f17),glintMat=matte(0xfff4d8),eyes=[];
  for(const side of [-1,1]){
    ball(head,shadowMat,side*.395,.105,.03,.09,.15,.16);
    const eye=ball(head,eyeMat,side*.46,.105,.062,.045,.093,.098);eye.name='Eye';
    const pupil=ball(head,pupilMat,side*.498,.105,.087,.024,.066,.044);pupil.name='Pupil';
    const glint=ball(head,glintMat,side*.516,.137,.111,.009,.021,.016);glint.name='Eye glint';eyes.push([eye,.093],[pupil,.066],[glint,.021]);
    ball(head,shadowMat,side*.31,-.055,.81,.04,.03,.07);
  }
  // Capped centreline ends are covered by the overlapping torso and skull.
  function bend(u,reaching,drink,call,look){
    const lateral=.23*Math.sin(u*.66)+.58*look;
    // control points describe an upright neck, browsing reach and low drinking
    // pose. The long arc bends gradually instead of scaling the neck.
    const dy=(4.95-1.6*reaching-10.15*drink+.50*call)*neckScale;
    const dz=(10.55+.70*reaching-5.85*drink-.2*call)*neckScale+1.13;
    const y1=2.1-1.5*drink,z1=3.8-1.1*drink;
    const y2=4.65-8.35*drink-.8*reaching,z2=8.45-3.7*drink+.5*reaching;
    for(let i=0;i<=ringsN;i++){
      const t=i/ringsN,s=1-t,b=3*s*t*t,c=t*t*t,a=3*s*s*t;
      const x=lateral*t*t,y=(a*y1+b*y2)*neckScale+c*dy,z=(a*z1+b*z2)*neckScale+c*dz;
      const ty=3*s*s*y1+6*s*t*(y2-y1)+3*t*t*(dy/neckScale-y2),tz=3*s*s*z1+6*s*t*(z2-z1)+3*t*t*(dz/neckScale-z2);
      const len=Math.hypot(ty,tz)||1,ny=tz/len,nz=-ty/len,r=1.47*(1-t)**1.60+.255+.16*Math.sin(Math.PI*t)*Math.max(0,1-2*t);
      for(let j=0;j<sides;j++){
        const cs=ringCos[j],sn=ringSin[j],k=(i*sides+j)*3;
        vertices[k]=x+sn*r;vertices[k+1]=y+cs*ny*r;vertices[k+2]=z+cs*nz*r;
        normals[k]=sn;normals[k+1]=cs*ny;normals[k+2]=cs*nz;
      }
    }
    pos.needsUpdate=normal.needsUpdate=true;geo.computeBoundingSphere();geo.computeBoundingBox();
    head.position.set(lateral,dy,dz);head.rotation.x=.27*reaching+.45*drink-.18*call+.035*Math.sin(u);
    head.rotation.y=.20*look+.10*Math.sin(u*.78);
  }
  const hit=createHitBox(THREE,root,{radius:5.1,y:5.3});
  const actions=createDinosaurActions(['argentinoCall','stomp','eat'],sound,3.2);
  let behavior=null;
  function update(dt){
    actions.update(dt);const [call,step,eat]=actions.weights,t=actions.phase,u=t*(.9+.10*Math.sin(phase))+phase*1.7,blend=1-Math.max(call,step,eat);
    const walk=(behavior?.walk??0)*blend,rest=(behavior?.rest??0)*blend,drink=(behavior?.drink??0)*blend,stride=behavior?.stride??0;
    const food=Math.max(eat,(behavior?.eat??0)*blend);
    const breath=Math.sin(u*1.1);body.scale.set(1+.023*breath,1+.018*breath,1);
    body.position.y=5.35+.08*walk*Math.sin(stride*2)-.07*rest;
    tail.rotation.y=.10*Math.sin(u*.8)*blend+.10*step*Math.sin(t*2)+.07*walk*Math.sin(stride);
    tail.rotation.x=.023*Math.sin(u*.7)+.035*call;
    tail.position.y=body.position.y-.04;
    neck.position.y=body.position.y+.50;
    bend(u,food*.78,drink,call,.3*step+(behavior?.social??0)*blend+.13*(behavior?.weather??0)*blend);
    jaw.rotation.x=.30*call*(.7+.3*Math.sin(t*6))+.13*food*(.6+.4*Math.sin(u*6))+.08*drink*(.6+.4*Math.sin(u*5));
    for(const {leg,shin,foot,side,front,y} of legs){
      const swing=Math.sin(stride+((side>0)===front?0:Math.PI)),lift=Math.max(0,swing)*walk;
      leg.position.y=y+.34*lift+(front&&side>0?.7*step:0);leg.rotation.x=.16*walk*swing+(front&&side>0?.10*step:0);shin.rotation.x=-.17*lift;foot.rotation.x=.08*lift;
    }
    const blink=1-.94*Math.max(0,Math.cos(u*.91))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;update(0);}};
}
