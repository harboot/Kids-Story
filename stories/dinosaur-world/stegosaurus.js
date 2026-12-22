import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';

// Thick, beveled, irregular diamond plates with a warm edge and fine surface
// color variations. The local x-axis represents the plate's thickness.
function plateGeometry(THREE,w,h,base,edge){
  const outline=[[-.40,0],[-.63,.19],[-.53,.47],[-.30,.77],[-.06,1],[.23,.83],[.53,.53],[.58,.22],[.35,0]];
  const shape=new THREE.Shape();
  outline.forEach(([z,y],i)=>shape[i?'lineTo':'moveTo'](z*w,y*h));
  shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:true,bevelSize:.065,bevelThickness:.055,bevelSegments:1,steps:1,curveSegments:1});
  g.translate(0,0,-.065);g.rotateY(Math.PI/2);
  const p=g.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
    const k=Math.max(0,Math.min(1,p.getY(i)/h));
    const c=base.clone().lerp(edge,k**1.3).multiplyScalar(.94+.07*Math.sin(p.getZ(i)*13+p.getY(i)*7));
    colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}

export function createStegosaurus(THREE,scene,kit,sound,options={}){
  const {mesh,matte}=kit;
  const {id='stegosaurus',position=[0,0,0],yaw=0,scale=1,build=1,plateSize=1,
    palette=[0x75805b,0xc4b17f,0x4b6141,0x98583d,0xe4a65e],phase=0,feeding=false,detail=1}=options;
  const group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const torso=group(root,'Breathing torso',0,2,0);
  const [base,bottom,back,plate,edge]=palette.map(c=>new THREE.Color(c));
  const skinMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const spikeMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const skin=matte(palette[0]),dark=matte(palette[2]),beak=matte(0x5c5341),toe=matte(0x615c4c),gold=matte(0xc99b43),black=matte(0x1b251b),white=matte(0xfff7dc);
  const sphere=new THREE.SphereGeometry(1,detail===1?18:12,detail===1?12:8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m)=>mesh(g,m,0,0,0,1,1,1,p);
  const surface=(_t,c,i,r)=>base.clone().lerp(c<0?bottom:back,c<0?-c*.57:c*.48).multiplyScalar(.94+.055*Math.sin(i*3.7+r*2.2)+.045*Math.cos(i*.9+r));
  const ivory=new THREE.Color(0xe5d5b4),spikeRoot=new THREE.Color(0x81705a);
  const spikeColor=(t,j)=>spikeRoot.clone().lerp(ivory,Math.min(1,t*1.8+.12)).multiplyScalar(.92+.06*Math.sin(j*1.7+t*20));
  // Tall, arched hips and lowered shoulders: distinct from Triceratops.
  const rings=[[-2.02,.20,.20,.25],[-1.75,.29,.61,.75],[-1.35,.34,.93,1.07],[-.91,.37,1.04,1.18],[-.43,.27,1.07,1.11],[.13,.10,.98,.95],[.66,-.10,.81,.80],[1.15,-.29,.62,.61],[1.63,-.46,.42,.44],[1.90,-.55,.23,.26]];
  make(torso,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),surface),skinMat);
  for(const side of [-1,1])for(let r=1;r<rings.length-1;r++){
    const [z,y,w,h]=rings[r];
    for(let j=0;j<(detail===1?5:3);j++){
      const a=side*(.55+j*.37),m=mesh(pebble,(r+j)%4===0?dark:skin,Math.sin(a)*w*build,y+Math.cos(a)*h,z,.071,.055,.105,torso);m.rotation.z=-a;
    }
  }
  // Alternating staggered rows; largest plates stand above the hips, not on a
  // single line. The smaller plates taper toward the head and tail.
  const plates=[
    [1.62,-.12,.47,.42],[1.22,.24,.58,.68],[.80,.61,.72,.91],[.37,.83,.84,1.11],[-.07,1.03,.94,1.35],
    [-.54,1.31,1.07,1.55],[-1.01,1.48,1.14,1.63],[-1.47,1.20,.94,1.32],[-1.87,.61,.73,.93]
  ];
  for(const [i,[z,y,w,h]] of plates.entries()){
    const p=make(torso,plateGeometry(THREE,w*plateSize,h*plateSize,plate,edge),skinMat);
    p.name='Dorsal plate '+(i+1);p.position.set((i%2?1:-1)*.24*build,y-.1,z);p.rotation.z=(i%2?1:-1)*.13;
  }
  const tail=group(root,'Tail',0,2.18,-1.82);
  make(tail,curved(THREE,[[0,0,0],[0,.01,-.4],[0,.01,-.91],[0,-.03,-1.45],[0,-.14,-2.04],[0,-.23,-2.60],[0,-.16,-3.05],[0,-.08,-3.47]],[.5,.43,.35,.27,.19,.12,.065,.005],(t,j)=>surface(t,Math.cos(j/16*Math.PI*2),j,Math.round(t*10))),skinMat);
  for(let i=0;i<4;i++){
    const p=make(tail,plateGeometry(THREE,.53-i*.08,.67-i*.12,plate,edge),skinMat);
    p.name='Tail plate '+(i+1);p.position.set((i%2?1:-1)*.12,.28-i*.055,-.45-i*.44);p.rotation.z=(i%2?1:-1)*.2;
  }
  // Four defensive spikes: two pairs, tapering to ivory tips.
  for(const side of [-1,1])for(let pair=0;pair<2;pair++){
    const z=-2.28-pair*.53,y=-.12+pair*.02,s=pair?.88:1;
    const g=curved(THREE,[[side*.12,y,z],[side*.34,y+.15,z-.10],[side*.62*s,y+.31,z-.19],[side*.91*s,y+.46,z-.27],[side*1.05*s,y+.55,z-.34]],[.14,.13,.095,.048,.004],spikeColor,12);
    make(tail,g,spikeMat).name='Tail spike '+side+' '+pair;
  }
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const y=front?1.02:1.70,z=front?1.15:-1.24,x=side*(front?.53:.75)*build;
    const leg=group(root,front?'Foreleg':'Hindleg',x,y,z),length=y;
    ball(leg,skin,0,.14,0,front?.31:.47,front?.46:.71,front?.36:.56);
    ball(leg,skin,0,-length*.34,.03,front?.23:.32,length*.34,front?.26:.37);
    ball(leg,dark,0,-length*.69,.04,front?.22:.27,length*.23,.26);
    ball(leg,skin,0,-length+.16,.11,front?.30:.38,.16,.37);
    for(let k=-1;k<=1;k++)ball(leg,toe,k*(front?.145:.18),-length+.095,.35,.078,.09,.12);
    legs.push({leg,y});
  }
  const neck=group(root,'Neck and head',0,1.52,1.53);
  make(neck,sculpt(THREE,[[0,0,.34,.38],[.32,-.12,.34,.34],[.65,-.25,.27,.28],[.94,-.32,.28,.29],[1.23,-.37,.29,.26],[1.48,-.44,.21,.17],[1.63,-.46,.07,.09]],surface,22),skinMat);
  ball(neck,beak,0,-.47,1.52,.20,.13,.19);
  const jaw=group(neck,'Lower jaw',0,-.42,1.05);
  ball(jaw,skin,0,-.085,.27,.24,.105,.31);ball(jaw,beak,0,-.09,.47,.15,.073,.12);
  const eyes=[];
  for(const side of [-1,1]){
    ball(neck,dark,side*.257,-.24,1.05,.075,.105,.13);
    const eye=ball(neck,gold,side*.307,-.22,1.07,.038,.074,.085);eye.name='Eye';
    const pupil=ball(neck,black,side*.332,-.22,1.08,.021,.047,.045);pupil.name='Pupil';
    const glint=ball(neck,white,side*.349,-.195,1.095,.009,.015,.014);glint.name='Eye glint';
    eyes.push([eye,.074],[pupil,.047],[glint,.015]);
    ball(neck,dark,side*.15,-.44,1.43,.039,.035,.065);
  }
  const actions=createDinosaurActions(['nod','tail','eat'],sound);
  const pace=.83+.20*(.5+.5*Math.sin(phase*1.45)),idleTime=()=>actions.phase*pace+phase*1.59;
  const graze=t=>feeding?.18+.79*(.5+.5*Math.cos(t*.55+.5)):0;
  let feed=graze(idleTime()),behavior=null;
  const foot=phase%2>1?1:3;
  function update(dt){
    actions.update(dt);
    const [nod,sweep,eat]=actions.weights,t=actions.phase+phase,u=idleTime(),idle=1-Math.max(nod,sweep,eat);
    const walk=(behavior?.walk??0)*idle,drink=(behavior?.drink??0)*idle,rest=(behavior?.rest??0)*idle,stride=behavior?.stride??0;
    const forage=behavior?behavior.eat*(.78+.20*Math.sin(u*.52)):graze(u);
    feed+=(forage*idle-feed)*(1-Math.exp(-3.5*dt));
    const chew=Math.max(eat,feed),breath=Math.sin(u*1.55),alert=(.5+.5*Math.sin(u*.47+1.2))**3;
    torso.scale.set(1+.031*breath,1+.026*breath,1+.012*breath);torso.rotation.z=.02*idle*Math.sin(u*.8)+.025*walk*Math.sin(stride);
    torso.position.y=2+.055*walk*Math.sin(stride*2)-.15*rest;neck.position.y=1.52-.30*drink-.075*rest;tail.position.y=2.18-.075*rest;
    tail.rotation.y=idle*(1-rest*.65)*(.21*Math.sin(u*.92)+.07*Math.sin(u*1.6))+.62*sweep*Math.sin(t*4.4)+.10*walk*Math.sin(stride);
    tail.rotation.x=.065*idle*Math.sin(u*.8+.7)-.13*sweep;
    neck.rotation.y=idle*(1-.65*Math.max(chew,drink))*(1-.65*rest)*(.24*Math.sin(u*.68)+.09*Math.sin(u*1.14))+.25*nod*Math.sin(t*3.2);
    neck.rotation.y+=idle*((behavior?.social??0)+.22*(behavior?.weather??0)*Math.sin(u*.9));
    neck.rotation.x=Math.max(.49*chew,.91*drink)+.15*rest+idle*(.08*Math.sin(u*1.1)-.13*alert)-.24*nod+.045*walk*Math.sin(stride*2);
    neck.rotation.x-=idle*.23*(behavior?.weather??0)*(1-.55*Math.max(chew,drink));
    neck.rotation.z=.04*idle*Math.sin(u*.8);jaw.rotation.x=-.22*chew*(.5+.5*Math.sin(t*7))-.07*drink*(.5+.5*Math.sin(t*5));
    const step=(.5+.5*Math.cos(u*.72+1.1))**8;
    for(let i=0;i<legs.length;i++){
      const {leg,y}=legs[i],swing=Math.sin(stride+((i===0||i===3)?0:Math.PI));
      const lift=i===foot?idle*(1-walk)*(1-rest)*.13*step*(1-chew):0;
      leg.position.y=y+lift+.16*walk*Math.max(0,swing);leg.rotation.x=-.9*lift+.23*walk*swing;
    }
    const blink=1-.9*Math.pow(Math.max(0,Math.cos(u*1.2)),100);
    for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  update(0);
  return {id,object:root,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;feed=graze(idleTime());update(0);}};
}
