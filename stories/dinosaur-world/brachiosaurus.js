import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';
import {createHitBox} from '../../core/story-scene.js';

// A North American brachiosaur: high shoulders, longer forelegs, deep torso,
// relatively short tail and a continuous, gently deforming long neck.
export function createBrachiosaurus(THREE,scene,kit,sound,options={}){
  const {id='brachiosaurus',position=[0,0,0],yaw=0,scale=1,phase=0,build=1,neckScale=1,
    palette=[0x878a63,0xcbbd91,0x4e644d,0xaa986f],detail=1}=options;
  const {mesh,matte}=kit;
  const group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const [base,belly,dark,accent]=palette.map(c=>new THREE.Color(c));
  const skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const sphere=new THREE.SphereGeometry(1,12,8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.66:c*.35)
    .lerp(accent,.16*Math.max(0,Math.sin(r*1.82+i*.73))).multiplyScalar(.93+.09*Math.sin(i*3.3+r*2.2));
  const tube=(p,points,radii,n=16)=>make(p,curved(THREE,points,radii,(t,j)=>tone(t,Math.cos(j/n*2*Math.PI),j,Math.round(t*14)),n));
  const body=group(root,'Breathing torso',0,4.14,0);
  const rings=[[-4.25,-.38,.38,.44],[-3.65,-.37,1.02,1.22],[-2.82,-.29,1.57,1.65],[-1.8,-.12,1.92,1.94],[-.65,.12,2.02,2.05],[.45,.37,1.94,2.02],[1.55,.61,1.65,1.83],[2.48,.67,1.18,1.40],[3.15,.67,.70,.88],[3.54,.72,.37,.54]];
  make(body,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,32));
  const scaleMat=matte(palette[3]),shadowMat=matte(palette[2]);
  for(let r=1;r<rings.length-1;r++)for(const side of [-1,1])for(let j=0;j<(detail===1?8:4);j++){
    const [z,y,w,h]=rings[r],a=side*(.42+j*(detail===1?.25:.48)),s=.075+.025*Math.sin(r*3+j*2)**2;
    const m=mesh(pebble,(r+j)%5===0?shadowMat:scaleMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.09*Math.sin(j*3),s,s*.73,s*1.2,body);
    m.rotation.z=-a;
  }
  const tail=group(root,'Balancing tail',0,3.65,-3.85);
  tube(tail,[[0,0,0],[0,-.01,-.75],[0,-.16,-1.7],[0,-.45,-2.8],[0,-.75,-4.0],[0,-.96,-5.3],[.12,-1.04,-6.5],[.25,-.96,-7.65],[.38,-.8,-8.55]],[.93,.78,.63,.48,.34,.23,.14,.075,.012],24);
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const y=front?4.72:3.78,x=side*(front?1.17:1.34)*build,z=front?2.0:-2.55;
    const leg=group(root,front?'Foreleg':'Hindleg',x,y,z),kneeY=front?-2.12:-1.62,kneeZ=front?.08:.36;
    tube(leg,[[0,.25,0],[0,-.52,0],[0,-1.17,kneeZ*.7],[0,kneeY,kneeZ]],[front?.80:1.05,front?.65:.85,front?.52:.65,front?.46:.49],20);
    const shin=group(leg,'Lower leg',0,kneeY,kneeZ),h=y+kneeY-.26;
    tube(shin,[[0,0,0],[0,-h*.4,-.09],[0,-h*.82,-.10],[0,-h,0]],[.47,.43,.39,.43],18);
    const foot=group(shin,'Foot',0,-h,0);
    ball(foot,matte(palette[0]),0,-.035,.10,front?.53:.67,.25,front?.58:.72);
    for(let j=-1;j<=1;j++)ball(foot,shadowMat,j*.22,-.10,.48,.11,.13,.15);
    legs.push({leg,shin,foot,side,front,y});
  }
  const neck=group(root,'Long neck',0,4.85,2.73);
  // A single dynamic indexed tube: interpolate the centreline, not stacked
  // spheres or hinges. Fixed topology and reusable typed buffers avoid churn.
  const ringsN=24,sides=24,ringSin=Array.from({length:sides},(_,j)=>Math.sin(j/sides*2*Math.PI)),ringCos=Array.from({length:sides},(_,j)=>Math.cos(j/sides*2*Math.PI)),vertices=new Float32Array((ringsN+1)*sides*3),normals=new Float32Array(vertices.length),cols=[],indices=[];
  for(let i=0;i<=ringsN;i++)for(let j=0;j<sides;j++){
    const a=j/sides*2*Math.PI,c=tone(i/ringsN,Math.cos(a),j,i);cols.push(c.r,c.g,c.b);
    if(i){const a0=(i-1)*sides+j,b0=(i-1)*sides+(j+1)%sides;indices.push(a0,a0+sides,b0,b0,a0+sides,b0+sides);}
  }
  const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(vertices,3),normal=new THREE.BufferAttribute(normals,3);
  pos.setUsage(THREE.DynamicDrawUsage);normal.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(indices);
  const neckMesh=make(neck,geo);neckMesh.name='Continuous neck surface';neckMesh.frustumCulled=false;
  const head=group(neck,'Head');
  make(head,sculpt(THREE,[[-.43,-.015,.30,.33],[-.20,.04,.43,.45],[.10,.07,.47,.48],[.37,-.055,.41,.30],[.65,-.14,.39,.22],[.95,-.15,.30,.17],[1.15,-.13,.16,.11]],tone,24));
  const jaw=group(head,'Lower jaw',0,-.22,.02);
  make(jaw,sculpt(THREE,[[-.02,-.015,.28,.12],[.29,-.045,.37,.13],[.70,-.045,.32,.09],[1.04,-.015,.16,.06]],()=>belly.clone(),20));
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
    const dy=(6.4-1.25*reaching-10.6*drink+.32*call)*neckScale;
    const dz=(4.05+1.30*reaching+2.20*drink-.34*call)*neckScale;
    const y1=3.2-1.75*drink,z1=.65+1.65*drink;
    const y2=5.95-8.75*drink-.75*reaching,z2=2.25+3.1*drink+.9*reaching;
    for(let i=0;i<=ringsN;i++){
      const t=i/ringsN,s=1-t,b=3*s*t*t,c=t*t*t,a=3*s*s*t;
      const x=lateral*t*t,y=(a*y1+b*y2)*neckScale+c*dy,z=(a*z1+b*z2)*neckScale+c*dz;
      const ty=3*s*s*y1+6*s*t*(y2-y1)+3*t*t*(dy/neckScale-y2),tz=3*s*s*z1+6*s*t*(z2-z1)+3*t*t*(dz/neckScale-z2);
      const len=Math.hypot(ty,tz)||1,ny=tz/len,nz=-ty/len,r=.92*(1-t)**1.55+.255;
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
  const hit=createHitBox(THREE,root,{radius:3.5,y:4.2});
  const actions=createDinosaurActions(['brachioCall','nod','eat'],sound,3.2);
  let behavior=null;
  function update(dt){
    actions.update(dt);const [call,look,eat]=actions.weights,t=actions.phase,u=t*(.9+.10*Math.sin(phase))+phase*1.7,blend=1-Math.max(call,look,eat);
    const walk=(behavior?.walk??0)*blend,rest=(behavior?.rest??0)*blend,drink=(behavior?.drink??0)*blend,stride=behavior?.stride??0;
    const food=Math.max(eat,(behavior?.eat??0)*blend);
    const breath=Math.sin(u*1.1);body.scale.set(1+.023*breath,1+.018*breath,1);
    body.position.y=4.14+.08*walk*Math.sin(stride*2)-.07*rest;
    tail.rotation.y=.10*Math.sin(u*.8)*blend+.15*look*Math.sin(t*2)+.07*walk*Math.sin(stride);
    tail.rotation.x=.023*Math.sin(u*.7)+.035*call;
    neck.position.y=4.85+.055*walk*Math.sin(stride*2)-.09*rest;
    bend(u,food*.78,drink,call,look+(behavior?.social??0)*blend+.13*(behavior?.weather??0)*blend);
    jaw.rotation.x=.30*call*(.7+.3*Math.sin(t*6))+.13*food*(.6+.4*Math.sin(u*6))+.08*drink*(.6+.4*Math.sin(u*5));
    for(const {leg,shin,foot,side,front,y} of legs){
      const swing=Math.sin(stride+((side>0)===front?0:Math.PI)),lift=Math.max(0,swing)*walk;
      leg.position.y=y+.22*lift;leg.rotation.x=.16*walk*swing;shin.rotation.x=-.17*lift;foot.rotation.x=.08*lift;
    }
    const blink=1-.94*Math.max(0,Math.cos(u*.91))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;update(0);}};
}
