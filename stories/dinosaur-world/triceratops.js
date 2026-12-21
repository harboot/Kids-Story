import { createDinosaurActions } from './dinosaur-engine.js';

// Organic cross-sections form a single closed surface instead of stacked spheres.
// Each ring is [z, centerY, halfWidth, halfHeight]; shaped and colored at build time.
function sculpt(THREE, rings, colorAt, sides=28) {
  const vertices=[], colors=[], indices=[];
  for(let r=0;r<rings.length;r++) {
    const [z,y,w,h]=rings[r];
    for(let i=0;i<sides;i++){
      const a=i/sides*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
      const texture=1+.009*Math.sin(i*5.1+r*3.7);
      vertices.push(w*s*texture,y+h*c*texture,z);
      const color=colorAt(r/(rings.length-1),c,i,r);
      colors.push(color.r,color.g,color.b);
      if(r){const j=(i+1)%sides, a0=(r-1)*sides+i,b0=(r-1)*sides+j;
        indices.push(a0,r*sides+i,b0,b0,r*sides+i,r*sides+j);}
    }
  }
  for(let i=1;i<sides-1;i++){indices.push(0,i,i+1);const n=(rings.length-1)*sides;indices.push(n,n+i+1,n+i);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

// A curved tapered tube with an orthogonal frame; no stacked cone seam.
function curved(THREE, points, radii, colorAt, segments=16) {
  const vertices=[],colors=[],indices=[];
  for(let i=0;i<points.length;i++){
    const p=new THREE.Vector3(...points[i]), tangent=new THREE.Vector3(...points[Math.min(i+1,points.length-1)]).sub(new THREE.Vector3(...points[Math.max(0,i-1)])).normalize();
    const u=new THREE.Vector3(1,0,0).cross(tangent).normalize(),v=tangent.clone().cross(u);
    for(let j=0;j<segments;j++){
      const a=j/segments*Math.PI*2,q=p.clone().addScaledVector(u,Math.cos(a)*radii[i]).addScaledVector(v,Math.sin(a)*radii[i]);
      vertices.push(...q.toArray());const c=colorAt(i/(points.length-1),j);colors.push(c.r,c.g,c.b);
      if(i){const k=(j+1)%segments,a0=(i-1)*segments+j,b0=(i-1)*segments+k;indices.push(a0,b0,i*segments+j,b0,i*segments+k,i*segments+j);}
    }
  }
  const n=(points.length-1)*segments;
  for(let i=1;i<segments-1;i++)indices.push(0,i+1,i,n,n+i,n+i+1);
  const g=new THREE.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}

// Solid bony frill with a gently scalloped outline, central ridge and colored edge.
function frillGeometry(THREE,width,height,baseColor,edgeColor){
  const vertices=[],colors=[],indices=[],N=48,R=7;
  for(let side=0;side<2;side++)for(let r=0;r<=R;r++)for(let i=0;i<N;i++){
    const a=i/N*Math.PI*2, f=Math.max(.001,r/R), scallop=1+.027*Math.cos(a*13);
    const x=Math.sin(a)*width*f*scallop,y=.48+Math.cos(a)*height*f*scallop;
    const z=.28+(side===0?.13:-.13)*Math.sqrt(Math.max(0,1-f*f))+.13*f*f-.12*y;
    vertices.push(x,y,z);
    const color=baseColor.clone().lerp(edgeColor,Math.min(1,Math.max(0,(f-.69)*3.3)));
    color.multiplyScalar(.93+.075*Math.cos(a*9+r*.45)+.045*Math.cos(a*19));
    colors.push(color.r,color.g,color.b);
    if(r){const off=side*(R+1)*N,a0=off+(r-1)*N+i,b0=off+(r-1)*N+(i+1)%N,c0=off+r*N+i,d0=off+r*N+(i+1)%N;
      if(side===0)indices.push(a0,b0,c0,b0,d0,c0);else indices.push(a0,c0,b0,b0,c0,d0);}
  }
  // The front and back perimeter share an identical position; stitch them by
  // using the same edge vertices, without placing a second coplanar surface.
  const g=new THREE.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}

export function createTriceratops(THREE, scene, kit, sound, options={}) {
  const {mesh,matte}=kit;
  const {id='triceratops',position=[0,0,0],yaw=0,scale=1,hornSize=1,frillWidth=1,build=1,
    palette=[0x687b43,0xbdb17a,0x394b32,0xa35337,0xd6a65d],phase=0,feeding=false,detail=1}=options;
  const group=(parent,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const torso=group(root,'Breathing torso',0,1.68,0);
  const [bodyColor,bottomColor,backColor,frillColor,edgeColor]=palette.map(c=>new THREE.Color(c));
  const skinMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const hornMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const surface=(t,c,i,r)=>bodyColor.clone().lerp(c<0?bottomColor:backColor,c<0?-c*.48:c*.64)
    .multiplyScalar(.94+.065*Math.sin(i*2.9+r*1.83)+.04*Math.cos(i*.7-r*.85));
  const ivory=new THREE.Color(0xe8dbb6),rootHorn=new THREE.Color(0x887856);
  const hornColor=(t,j)=>rootHorn.clone().lerp(ivory,Math.min(1,t*2.7+.12)).multiplyScalar(.91+.06*Math.cos(t*70)+.035*Math.cos(j*1.7));
  const skin=matte(palette[0]),light=matte(palette[1]),dark=matte(palette[2]),beak=matte(0x514b36),toe=matte(0x71674c),black=matte(0x171e19),gold=matte(0xcda044),glint=matte(0xfff9e5);
  const sphere=new THREE.SphereGeometry(1,detail===1?18:12,detail===1?12:8), pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m)=>mesh(g,m,0,0,0,1,1,1,p);
  const bodyRings=[[-2.05,.04,.22,.3],[-1.77,.1,.66,.66],[-1.37,.14,.98,.91],[-.9,.17,1.14,1.03],[-.35,.16,1.23,1.09],[.23,.13,1.18,1.08],[.8,.11,1.01,.96],[1.27,.14,.84,.8],[1.62,.18,.59,.6],[1.9,.2,.3,.37]];
  make(torso,sculpt(THREE,bodyRings.map(([z,y,w,h])=>[z,y,w*build,h]),surface),skinMat);
  // Raised scutes follow the body surface rather than floating as loose spheres.
  for(const sign of [-1,1])for(let r=1;r<bodyRings.length-1;r++){
    const [z,y,w,h]=bodyRings[r];
    for(let j=0;j<(detail===1?5:3);j++){
      const a=sign*(.46+j*(detail===1?.32:.55)),x=Math.sin(a)*w*build,py=y+Math.cos(a)*h;
      const sc=mesh(pebble,(r+j)%4===0?dark:skin,x,py,z,.068,.06,.10,torso);
      sc.rotation.z=-a;
    }
  }
  const tail=group(root,'Tail',0,1.72,-1.84);
  make(tail,curved(THREE,[[0,0,0],[0,-.07,-.38],[0,-.17,-.8],[0,-.29,-1.3],[0,-.38,-1.8],[0,-.38,-2.22],[0,-.3,-2.55],[0,-.22,-2.67]],[.42,.39,.32,.235,.14,.075,.027,.005],
    (t,j)=>surface(t,Math.cos(j/16*Math.PI*2),j,Math.round(t*10))),skinMat);
  const legs=[];
  for(const side of [-1,1])for(const z of [-1.28,1.02]){
    const front=z>0,leg=group(root,front?'Foreleg':'Hindleg',side*(front?.76:.89)*build,1.24,z);
    ball(leg,skin,0,.15,0,front?.42:.53,.66,front?.47:.64);
    ball(leg,skin,0,-.42,.06,front?.30:.35,.48,.35);
    ball(leg,dark,0,-.78,.10,.28,.32,.31);
    ball(leg,skin,0,-1.04,.18,.37,.20,.46);
    for(let i=-1;i<=1;i++){
      ball(leg,toe,i*.19,-1.075,.45+(i===0?.04:0),.092,.115,.15);
      for(let k=0;k<2;k++)mesh(pebble,dark,i*.19,-.88+k*.12,.36,.047,.04,.055,leg);
    }
    legs.push(leg);
  }
  const neck=group(root,'Neck and head',0,1.95,1.44);
  ball(neck,skin,0,.04,.12,.77,.7,.82);
  make(neck,frillGeometry(THREE,1.28*frillWidth,1.17,new THREE.Color(palette[3]),new THREE.Color(palette[4])),skinMat);
  // Small bony epoccipitals and soft concentric color on the shield.
  for(let i=0;i<17;i++){
    const a=-Math.PI*.73+i/16*Math.PI*1.46;
    const x=Math.sin(a)*1.27*frillWidth,y=.48+Math.cos(a)*1.17;
    const node=ball(neck,matte(0xc3a16c),x,y,.42-.12*y,.105,.13,.10);node.rotation.z=-a;
  }
  const headRings=[[-.08,.12,.21,.2],[.16,.13,.56,.54],[.53,.12,.72,.63],[.91,.11,.70,.56],[1.23,-.02,.53,.43],[1.57,-.14,.38,.30],[1.82,-.22,.28,.22],[1.98,-.28,.09,.1]];
  make(neck,sculpt(THREE,headRings,surface),skinMat);
  ball(neck,beak,0,-.24,1.89,.32,.22,.28);
  const jaw=group(neck,'Lower jaw',0,-.30,1.00);
  ball(jaw,skin,0,-.11,.46,.43,.18,.67);
  ball(jaw,beak,0,-.10,.92,.25,.105,.18);
  const eyes=[];
  for(const side of [-1,1]){
    const x=side*.65;
    ball(neck,dark,x,.29,.91,.15,.22,.27);
    ball(neck,skin,side*.63,.43,.89,.18,.12,.26);
    const e=ball(neck,gold,side*.755,.30,.96,.066,.115,.14);e.name='Eye';
    const p=ball(neck,black,side*.811,.30,.991,.036,.076,.069);p.name='Pupil';
    const h=ball(neck,glint,side*.841,.338,1.012,.015,.025,.022);h.name='Eye glint';
    eyes.push([e,.115],[p,.076],[h,.025]);
    ball(neck,dark,side*.35,-.035,1.67,.071,.054,.105);
    for(let i=0;i<5;i++)mesh(pebble,skin,side*(.70-i*.055),.05-.02*i,1.04+i*.11,.05,.07,.08,neck);
    const hSize=hornSize,pts=[[side*.48,.58,.75],[side*.51,.76,.91],[side*.54,.96,1.13],[side*.57,1.17,1.42],[side*.59,1.33,1.74],[side*.60,1.43,2.06],[side*.61,1.46,2.29]];
    const start=pts[0], scaled=pts.map(p=>p.map((v,i)=>start[i]+(v-start[i])*hSize));
    ball(neck,dark,...start,.29,.24,.26);
    make(neck,curved(THREE,scaled,[.235,.212,.177,.132,.082,.035,.004].map(v=>v*Math.sqrt(hSize)),hornColor),hornMat);
  }
  const nosePts=[[0,.05,1.55],[0,.21,1.68],[0,.40,1.79],[0,.52,1.86],[0,.61,1.94]];
  make(neck,curved(THREE,nosePts.map(p=>[p[0],.05+(p[1]-.05)*hornSize,1.55+(p[2]-1.55)*hornSize]),[.18,.14,.09,.045,.004],hornColor),hornMat);
  const actions=createDinosaurActions(['nod','stomp','eat'],sound);
  // Every animal has its own steady clock. Keep feet planted except for a
  // small occasional weight shift, and blend the idle out under tap reactions.
  const pace=.85+.18*(.5+.5*Math.sin(phase*1.53)),idleTime=()=>actions.phase*pace+phase*1.65;
  const graze=t=>feeding? .22+.74*(.5+.5*Math.cos(t*.55+.4)):0;
  let feed=graze(idleTime());
  const restingFoot=phase%2>1?1:3;
  function update(dt){
    actions.update(dt);
    const [nod,stomp,eat]=actions.weights,t=actions.phase+phase,u=idleTime();
    const idle=1-Math.max(nod,stomp,eat);
    const alert=(.5+.5*Math.sin(u*.47+1.2))**3;
    const step=(.5+.5*Math.cos(u*.72+1.1))**8;
    const idleFeed=graze(u)*idle;
    feed+=(idleFeed-feed)*(1-Math.exp(-3.5*dt));
    const chew=Math.max(eat,feed);
    const breath=Math.sin(u*1.65);
    // Visible breathing, gentle weight sway, and broad tail sweeps.
    torso.scale.set(1+.035*breath,1+.035*breath,1+.012*breath);
    torso.position.x=.035*idle*Math.sin(u*.85);
    torso.rotation.z=.025*idle*Math.sin(u*.85);
    tail.rotation.y=idle*(.23*Math.sin(u*.98)+.07*Math.sin(u*1.65))+.19*nod*Math.sin(t*4);
    tail.rotation.x=.065*idle*Math.sin(u*.8+.9);
    // Glance to either side, raise the muzzle, then lower it again. Grazing
    // animals alternate chewing and lifting their heads near their food.
    neck.rotation.y=idle*(1-.65*chew)*(.25*Math.sin(u*.66)+.12*Math.sin(u*1.15))+.31*nod*Math.sin(t*4);
    neck.rotation.x=idle*(.085*Math.sin(u*1.13)-.16*alert)+.83*chew-.12*nod;
    neck.rotation.z=.045*idle*(1-chew)*Math.sin(u*.8+.4);
    jaw.rotation.x=-.24*chew*(.5+.5*Math.sin(t*7))-.035*idle*alert*(1-chew);
    // Alternate forefeet according to each individual's phase. No travelling
    // root motion, so the herd and the established camera framing stay intact.
    for(let i=0;i<legs.length;i++){
      const lift=i===restingFoot?idle*(feeding?.07:.17)*step*(1-chew):0;
      legs[i].position.y=1.24+lift+(i===3?.24*stomp:0);
      legs[i].rotation.x=-.9*lift-(i===3?.22*stomp:0);
    }
    const blink=1-.9*Math.pow(Math.max(0,Math.cos(u*1.2)),100);
    for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  update(0);
  return {id,object:root,actions,onTap:()=>actions.tap(),update,reset(){actions.reset();feed=graze(idleTime());update(0);}};
}
