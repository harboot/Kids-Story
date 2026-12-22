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
  const skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const sphere=new THREE.SphereGeometry(1,12,8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.48:c*.23)
    .lerp(accent,.12*Math.max(0,Math.sin(r*1.82+i*.73))).multiplyScalar(.97+.045*Math.sin(i*3.3+r*2.2));
  const tube=(p,points,radii,n=16)=>make(p,curved(THREE,points,radii,(t,j)=>tone(t,Math.cos(j/n*2*Math.PI),j,Math.round(t*14)),n));
  const body=group(root,'Breathing torso',0,4.14,0);
  // Deep ribcage, sloping back, broad shoulder girdle and rounded rump.
  const rings=[[-4.25,-.38,.35,.42],[-3.75,-.37,.96,1.09],[-3.15,-.34,1.48,1.52],[-2.45,-.25,1.75,1.78],[-1.55,-.08,1.97,1.95],[-.55,.16,2.02,2.03],[.45,.40,1.92,1.98],[1.45,.61,1.76,1.82],[2.26,.69,1.48,1.51],[2.92,.66,1.03,1.15],[3.40,.65,.57,.74],[3.63,.66,.30,.43]];
  const torsoSurface=make(body,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,40));torsoSurface.name="Torso surface";
  const scaleMat=matte(base.clone().lerp(accent,.22).getHex()),scaleShade=matte(base.clone().lerp(dark,.21).getHex()),shadowMat=matte(palette[2]);
  for(let r=1;r<rings.length-1;r++)for(const side of [-1,1])for(let j=0;j<(detail===1?8:4);j++){
    const [z,y,w,h]=rings[r],a=side*(.42+j*(detail===1?.25:.48)),s=.045+.016*Math.sin(r*3+j*2)**2;
    const m=mesh(pebble,(r+j)%5===0?scaleShade:scaleMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.09*Math.sin(j*3),s,s*.44,s*1.15,body);
    m.rotation.z=-a;
  }
  // Broad tail root begins well inside the rump, then tapers continuously.
  const tail=group(root,'Balancing tail',0,3.77,-3.30);
  const tailSurface=tube(tail,[[0,0,.30],[0,0,0],[0,-.015,-.60],[0,-.08,-1.30],[0,-.22,-2.25],[0,-.47,-3.45],[0,-.75,-4.65],[0,-.96,-5.95],[.12,-1.04,-7.1],[.25,-.96,-8.25],[.38,-.8,-9.10]],[.76,.91,.89,.78,.63,.48,.34,.23,.14,.075,.012],32);
  tailSurface.name='Tail surface';
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const y=front?4.72:3.78,x=side*(front?1.12:1.27)*build,z=front?2.0:-2.55;
    const leg=group(root,front?'Foreleg':'Hindleg',x,y,z),kneeY=front?-2.12:-1.62,kneeZ=front?.08:.36;
    // A small buried upper cap, a broad muscular shoulder/hip, overlapping
    // knee rings and columnar shins; no exposed circular joint caps.
    const upper=tube(leg,[[-side*.56,.78,-.03],[-side*.28,.42,0],[-side*.02,-.04,.02],[0,-.52,kneeZ*.35],[0,-1.17,kneeZ*.72],[0,kneeY,kneeZ],[0,kneeY-.25,kneeZ]],[.34,front?.64:.79,front?.78:.97,front?.69:.83,front?.53:.63,front?.48:.51,.39],28);
    upper.name='Upper leg surface';
    const shin=group(leg,'Lower leg',0,kneeY,kneeZ),h=y+kneeY-.26;
    const lower=tube(shin,[[0,.31,0],[0,.10,0],[0,-h*.27,-.055],[0,-h*.62,-.10],[0,-h*.86,-.07],[0,-h-.10,.01]],[.35,.46,.45,.41,.40,.43],26);
    lower.name='Lower leg surface';
    const foot=group(shin,'Foot',0,-h,0);
    const pad=tube(foot,[[0,.19,0],[0,.07,.025],[0,-.09,.07],[0,-.22,.10],[0,-.25,.10]],[.36,.43,front?.50:.59,front?.53:.64,front?.47:.57],28);
    pad.name='Foot surface';
    // The forefoot has a single small inner claw, the hindfoot three.
    for(const j of front?[-side]:[-1,0,1])ball(foot,shadowMat,j*.20,-.14,front?.46:.55,.083,.084,.12);
    legs.push({leg,shin,foot,side,front,y});
  }
  const neck=group(root,'Long neck',0,4.60,2.19);
  // A single dynamic indexed tube: interpolate the centreline, not stacked
  // spheres or hinges. Fixed topology and reusable typed buffers avoid churn.
  const ringsN=32,sides=32,ringSin=Array.from({length:sides},(_,j)=>Math.sin(j/sides*2*Math.PI)),ringCos=Array.from({length:sides},(_,j)=>Math.cos(j/sides*2*Math.PI)),vertices=new Float32Array((ringsN+1)*sides*3),normals=new Float32Array(vertices.length),cols=[],indices=[];
  for(let i=0;i<=ringsN;i++)for(let j=0;j<sides;j++){
    const a=j/sides*2*Math.PI,c=tone(i/ringsN,Math.cos(a),j,i);cols.push(c.r,c.g,c.b);
    if(i){const a0=(i-1)*sides+j,b0=(i-1)*sides+(j+1)%sides;indices.push(a0,a0+sides,b0,b0,a0+sides,b0+sides);}
  }
  const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(vertices,3),normal=new THREE.BufferAttribute(normals,3);
  pos.setUsage(THREE.DynamicDrawUsage);normal.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(indices);
  const neckMesh=make(neck,geo);neckMesh.name='Continuous neck surface';neckMesh.frustumCulled=false;
  const head=group(neck,'Head');
  const skull=make(head,sculpt(THREE,[[-.48,-.015,.28,.33],[-.25,.035,.43,.43],[.04,.11,.46,.50],[.30,.15,.42,.43],[.53,.06,.39,.31],[.77,-.075,.35,.20],[1.02,-.10,.30,.16],[1.18,-.12,.16,.10]],tone,28));
  skull.name='Skull surface';
  const jaw=group(head,'Lower jaw',0,-.18,.06);
  const jawSurface=make(jaw,sculpt(THREE,[[-.16,-.005,.26,.12],[-.02,-.012,.34,.14],[.30,-.055,.35,.13],[.70,-.055,.29,.09],[1.06,-.020,.15,.065]],(t,c)=>base.clone().lerp(belly,c<0?.63:.32),24));
  jawSurface.name='Jaw surface';
  const eyeMat=matte(0xd9aa57),pupilMat=matte(0x201f17),glintMat=matte(0xfff4d8),eyes=[];
  for(const side of [-1,1]){
    ball(head,scaleShade,side*.395,.15,.03,.08,.13,.14);
    const eye=ball(head,eyeMat,side*.46,.105,.062,.045,.093,.098);eye.name='Eye';
    const pupil=ball(head,pupilMat,side*.498,.105,.087,.024,.066,.044);pupil.name='Pupil';
    const glint=ball(head,glintMat,side*.516,.137,.111,.009,.021,.016);glint.name='Eye glint';eyes.push([eye,.093],[pupil,.066],[glint,.021]);
    ball(head,shadowMat,side*.34,.095,.70,.04,.03,.07);
  }
  // Capped centreline ends are covered by the overlapping torso and skull.
  function bend(u,reaching,drink,call,look){
    const lateral=.23*Math.sin(u*.66)+.58*look;
    // control points describe an upright neck, browsing reach and low drinking
    // pose. The long arc bends gradually instead of scaling the neck.
    const dy=(6.4-1.25*reaching-10.6*drink+.32*call)*neckScale+.25;
    const dz=(4.05+1.30*reaching+2.20*drink-.34*call)*neckScale+.54;
    const y1=3.45-1.75*drink,z1=.92+1.65*drink;
    const y2=6.20-8.75*drink-.75*reaching,z2=2.65+3.1*drink+.9*reaching;
    for(let i=0;i<=ringsN;i++){
      const t=i/ringsN,s=1-t,b=3*s*t*t,c=t*t*t,a=3*s*s*t;
      const x=lateral*t*t,y=(a*y1+b*y2)*neckScale+c*dy,z=(a*z1+b*z2)*neckScale+c*dz;
      const ty=3*s*s*y1+6*s*t*(y2-y1)+3*t*t*(dy/neckScale-y2),tz=3*s*s*z1+6*s*t*(z2-z1)+3*t*t*(dz/neckScale-z2);
      const len=Math.hypot(ty,tz)||1,ny=tz/len,nz=-ty/len,r=.85*(1-t)**1.55+.255+.14*Math.sin(Math.PI*t)*Math.max(0,1-2*t);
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
    tail.position.y=body.position.y-.37;
    neck.position.y=body.position.y+.46;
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
