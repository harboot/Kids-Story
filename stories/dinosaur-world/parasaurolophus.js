import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';

// Original hadrosaur model: muscular hips, deep neck, narrow duckbill and
// a long backward-sweeping crest. Colours and crest markings are interpretive.
export function createParasaurolophus(THREE,scene,kit,sound,options={}){
  const {id='parasaurolophus',position=[0,0,0],yaw=.04,scale=1,build=1,crestSize=1,phase=0,feeding=false,detail=1,
    palette=[0x788d75,0xd1bf94,0x3e6559,0xb66c42,0xe4b877]}=options;
  const {mesh,matte}=kit;
  const group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const torso=group(root,'Breathing torso',0,2.15,0);
  const [base,belly,dark,crest,edge]=palette.map(c=>new THREE.Color(c));
  const skinMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),crestMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const surface=(_t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.65:c*.40)
    .lerp(dark,Math.max(0,Math.cos(r*1.86+i*.20))*.27*Math.max(0,1-Math.abs(c-.38)))
    .multiplyScalar(.95+.07*Math.sin(i*3.4+r*2.1)+.035*Math.cos(i*.9+r));
  const crestColor=(t,j)=>crest.clone().lerp(edge,Math.max(0,Math.sin(t*Math.PI))*.62).lerp(dark,Math.max(0,t-.82)*1.4)
    .multiplyScalar(.93+.06*Math.cos(j*.65+t*14));
  const skin=matte(palette[0]),shade=matte(palette[2]),bill=matte(0x68644b),toe=matte(0x665c47),gold=matte(0xe0ad55),black=matte(0x19241b),white=matte(0xfff5d9);
  const sphere=new THREE.SphereGeometry(1,detail===1?18:12,detail===1?12:8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m=skinMat)=>mesh(g,m,0,0,0,1,1,1,p);
  const bodyRings=[[-2.0,.10,.22,.23],[-1.72,.13,.65,.62],[-1.31,.17,.89,.94],[-.84,.17,1.04,1.11],[-.25,.06,1.08,1.09],[.35,-.03,.96,.97],[.88,-.11,.78,.82],[1.34,-.12,.61,.65],[1.75,-.06,.39,.46],[1.94,-.03,.22,.27]];
  make(torso,sculpt(THREE,bodyRings.map(([z,y,w,h])=>[z,y,w*build,h]),surface,detail===1?30:24));
  // Fine pebbled scutes follow the skin instead of oversized armour.
  for(let r=1;r<bodyRings.length-1;r++)for(const side of [-1,1]){
    const [z,y,w,h]=bodyRings[r];
    for(let j=0;j<(detail===1?8:4);j++){
      const a=side*(.38+j*(detail===1?.225:.42)),s=.040+.018*Math.sin(r*3+j*1.5)**2;
      const n=mesh(pebble,(r+j)%5===0?shade:skin,Math.sin(a)*w*build*.995,y+Math.cos(a)*h,z+(j%2?.07:-.05),s,s*.72,s*1.18,torso);n.rotation.z=-a;
    }
  }
  // Tapered long horizontally carried tail, with a thick muscular root.
  const tail=group(root,'Tail',0,2.22,-1.81);
  make(tail,curved(THREE,[[0,0,0],[0,-.04,-.40],[0,-.12,-.90],[0,-.23,-1.47],[0,-.30,-2.05],[0,-.34,-2.65],[0,-.35,-3.20],[0,-.29,-3.58]],[.49,.43,.33,.25,.18,.11,.048,.004],(t,j)=>surface(t,Math.cos(j/16*Math.PI*2),j,Math.round(t*11))));
  // Strong hindquarters; forelimbs are slimmer and reach the ground.
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const y=front?1.64:2.09,z=front?1.18:-1.12,x=side*(front?.54:.79)*build;
    const leg=group(root,front?'Foreleg':'Hindleg',x,y,z),knee=group(leg,'Lower leg',0,-y*.48,front?.03:.24);
    ball(leg,skin,0,.08,0,front?.27:.52,front?.45:.74,front?.31:.56);
    ball(leg,skin,0,-y*.24,front?.035:.17,front?.19:.35,y*.31,front?.20:.38);
    ball(knee,skin,0,-y*.22,front?.02:-.14,front?.14:.23,y*.27,front?.16:.25);
    const foot=group(knee,'Foot',0,-y*.52+.13,front?.10:-.10);
    ball(foot,skin,0,0,.14,front?.20:.31,.13,front?.24:.38);
    for(let j=-1;j<=1;j++)ball(foot,toe,j*(front?.09:.145),-.045,front?.29:.40,front?.055:.082,.075,.12);
    legs.push({leg,knee,foot,y,front});
  }
  const neck=group(root,'Neck',0,2.24,1.56);
  make(neck,sculpt(THREE,[[0,-.04,.48,.53],[.28,.06,.48,.60],[.64,.29,.40,.59],[.95,.55,.33,.49],[1.20,.75,.29,.37],[1.42,.83,.31,.30]],surface,24));
  const head=group(neck,'Head',0,.85,1.27);
  make(head,sculpt(THREE,[[-.28,.08,.24,.26],[-.04,.12,.37,.37],[.24,.09,.38,.32],[.51,.02,.32,.23],[.78,-.085,.29,.15],[1.03,-.115,.30,.12],[1.18,-.12,.19,.083]],surface,24));
  // Wide blunt bill with flattened top and separately animated lower jaw.
  ball(head,bill,0,-.10,1.02,.31,.105,.24);
  const jaw=group(head,'Lower jaw',0,-.17,.26);
  ball(jaw,skin,0,-.045,.36,.30,.085,.44);ball(jaw,bill,0,-.05,.77,.305,.066,.23);
  // Crest is one swept bony tube, rooted in the skull and projecting back.
  const crown=group(head,'Hollow crest',0,.34,-.02);
  const points=[[0,0,.10],[0,.16,-.08],[0,.34,-.36],[0,.51,-.68],[0,.63,-1.02],[0,.70,-1.34],[0,.69,-1.55]];
  make(crown,curved(THREE,points.map(([x,y,z])=>[x,y*crestSize,z*crestSize]),[.29,.30,.25,.194,.15,.108,.018].map(r=>r*Math.sqrt(crestSize)),crestColor,detail===1?22:16),crestMat).name='Crest surface';
  const eyes=[];
  for(const side of [-1,1]){
    ball(head,shade,side*.32,.17,.22,.095,.14,.18);
    ball(head,skin,side*.33,.27,.20,.10,.085,.17);
    const eye=ball(head,gold,side*.401,.17,.24,.045,.087,.099);eye.name='Eye';
    const pupil=ball(head,black,side*.439,.17,.26,.021,.058,.053);pupil.name='Pupil';
    const glint=ball(head,white,side*.457,.196,.279,.009,.018,.015);glint.name='Eye glint';
    eyes.push([eye,.087],[pupil,.058],[glint,.018]);
    ball(head,shade,side*.25,-.04,.87,.037,.033,.07);
  }
  const actions=createDinosaurActions(['trumpet','nod','eat'],sound,2.8);
  let behavior=null,feed=feeding?.52:0;
  function update(dt){
    actions.update(dt);
    const [call,look,eat]=actions.weights,t=actions.phase,u=t*(.86+.12*Math.sin(phase))+phase*1.67,idle=1-Math.max(call,look,eat);
    const walk=(behavior?.walk??0)*idle,drink=(behavior?.drink??0)*idle,rest=(behavior?.rest??0)*idle,stride=behavior?.stride??0;
    const forage=behavior?behavior.eat*(.80+.18*Math.sin(u*.63)):feeding?.32+.64*(.5+.5*Math.cos(u*.6)):0;
    feed+=(forage*idle-feed)*(1-Math.exp(-3.6*dt));const chew=Math.max(eat,feed);
    const breath=Math.sin(u*1.55);
    torso.scale.set(1+.032*breath,1+.026*breath,1+.009*breath);
    torso.position.y=2.15+.045*walk*Math.sin(stride*2)-.13*rest;
    torso.rotation.z=.019*idle*Math.sin(u*.85)+.025*walk*Math.sin(stride);
    tail.position.y=2.22-.075*rest;
    tail.rotation.y=.19*idle*Math.sin(u*.88)+.07*idle*Math.sin(u*1.61)+.11*walk*Math.sin(stride)+.16*look*Math.sin(t*2.6);
    tail.rotation.x=.038*idle*Math.sin(u*.8)+.045*call;
    neck.position.y=2.24-.47*drink-.16*chew-.08*rest;
    neck.rotation.x=Math.max(.91*chew,1.18*drink)-.28*call+.13*rest-.16*(behavior?.showCrest??0)*idle+.07*idle*Math.sin(u*1.25)-.15*(behavior?.weather??0)*idle;
    neck.rotation.y=idle*(1-.65*Math.max(chew,drink))*(.20*Math.sin(u*.68)+.08*Math.sin(u*1.13)+(behavior?.social??0))+.35*look*Math.sin(t*2.4);
    head.rotation.x=-.15*call+.13*look*Math.sin(t*3.2)-.16*chew;
    jaw.rotation.x=.23*chew*(.5+.5*Math.sin(t*7))+.10*drink*(.5+.5*Math.sin(t*5))+.18*call*(.74+.26*Math.sin(t*5));
    for(let i=0;i<legs.length;i++){
      const {leg,knee,foot,y,front}=legs[i],swing=Math.sin(stride+((i===0||i===3)?0:Math.PI)),lift=Math.max(0,swing)*walk;
      const shift=i===Math.floor(phase)%4?.08*idle*(.5+.5*Math.cos(u*.78))**8:0;
      leg.position.y=y+.18*lift+shift;leg.rotation.x=.28*walk*swing-.55*shift;
      knee.rotation.x=-.22*lift;foot.rotation.x=.12*lift;
    }
    const blink=1-.9*Math.max(0,Math.cos(u*1.18))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  update(0);
  return {id,object:root,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;feed=feeding?.52:0;update(0);}};
}
