import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';
import {createHitBox} from '../../core/story-scene.js';

// Original, horizontal-bodied tyrannosaur. The juvenile has a shallower skull
// and relatively longer, slimmer legs. Exact skin colour and calls are unknown.
export function createTyrannosaurus(THREE,scene,kit,sound,options={}){
  const {id='tyrannosaurus',position=[0,0,0],yaw=0,scale=1,phase=0,build=1,headSize=1,legBuild=1,detail=1,
    palette=[0x8b7651,0xd1bd8d,0x514c38,0xb59462],feedingSite=null}=options;
  const {mesh,matte}=kit,group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const [base,belly,dark,accent]=palette.map(c=>new THREE.Color(c)),skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const sphere=new THREE.SphereGeometry(1,14,9),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p),make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.74:c*(.29+.18*Math.sin(r*1.6+i*.37)))
    .lerp(accent,.12*Math.max(0,Math.cos(r*2.1+i*.4))).multiplyScalar(.94+.08*Math.sin(i*3.2+r*2.8));
  const tube=(p,points,radii,color=base,n=18)=>make(p,curved(THREE,points,radii,(t,j)=>color.clone().lerp(dark,.12+.10*Math.sin(t*17+j*.8)),n));
  const torso=group(root,'Breathing torso',0,3.48,0);
  const rings=[[-2.19,.05,.31,.42],[-1.81,.10,.80,.85],[-1.25,.12,1.16,1.12],[-.58,.11,1.29,1.20],[.12,.04,1.18,1.13],[.74,.06,.90,.91],[1.40,.20,.65,.69],[1.92,.32,.47,.47],[2.18,.37,.28,.34]];
  make(torso,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,32));
  const shade=matte(palette[2]),scaleMat=matte(palette[0]),accentMat=matte(palette[3]);
  for(let r=1;r<rings.length-1;r++)for(const s of [-1,1])for(let j=0;j<(detail===1?9:5);j++){
    const [z,y,w,h]=rings[r],a=s*(.42+j*(detail===1?.235:.42)),rad=.044+.034*Math.sin(r*2+j*3)**2;
    const n=mesh(pebble,(r+j)%5===0?shade:accentMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.10*Math.sin(j*2),rad,rad*.73,rad*1.22,torso);n.rotation.z=-a;
  }
  // Thick hip muscles taper into a long horizontal counterbalancing tail.
  const tail=group(root,'Balancing tail',0,3.50,-1.85);
  tube(tail,[[0,0,0],[0,-.04,-.57],[0,-.13,-1.32],[0,-.28,-2.08],[0,-.37,-2.89],[.02,-.40,-3.70],[.08,-.35,-4.50],[.16,-.27,-5.20],[.24,-.2,-5.87]],[.82,.68,.54,.40,.285,.18,.105,.045,.008],base,28);
  const neck=group(root,'Muscular neck',0,3.66,1.38);
  make(neck,sculpt(THREE,[[0,-.05,.67,.66],[.28,.10,.62,.62],[.54,.32,.53,.61],[.82,.55,.48,.55],[1.08,.70,.50,.51],[1.34,.67,.48,.44]],tone,28));
  const head=group(neck,'Head',0,.66,1.30);head.scale.set(headSize,headSize,1);
  // Deep boxy rear skull and progressively narrower rounded muzzle. The heavy
  // brow and cheek muscles are sculpted into the silhouette, not a crocodile snout.
  make(head,sculpt(THREE,[[-.50,.08,.47,.62],[-.30,.14,.69,.80],[0,.18,.75,.82],[.34,.16,.70,.76],[.63,.10,.59,.64],[.91,.04,.53,.55],[1.19,-.015,.50,.48],[1.49,-.055,.45,.38],[1.70,-.075,.29,.26],[1.81,-.08,.10,.12]],tone,32));
  const jaw=group(head,'Lower jaw',0,-.37,-.06);
  make(jaw,sculpt(THREE,[[-.24,-.06,.44,.19],[.0,-.10,.57,.23],[.33,-.11,.59,.24],[.76,-.10,.48,.20],[1.16,-.085,.41,.16],[1.56,-.065,.34,.13],[1.74,-.045,.17,.075]],()=>belly.clone(),26));
  const mouth=matte(0x534337),teeth=matte(0xf0e3c7),black=matte(0x211d16),gold=matte(0xdba84b),white=matte(0xfff4d8),eyes=[];
  // Inner mouth is dark but neutral and illustrated; no gore.
  ball(jaw,mouth,0,.03,.67,.43,.048,.86);
  const tooth=new THREE.ConeGeometry(.062,.19,7);
  for(const side of [-1,1]){
    ball(head,shade,side*.62,.35,.15,.16,.20,.29);
    const brow=ball(head,scaleMat,side*.61,.49,.17,.20,.15,.36);brow.rotation.z=side*.16;
    const eye=ball(head,gold,side*.73,.34,.19,.045,.097,.102);eye.name='Eye';
    const pupil=ball(head,black,side*.77,.34,.21,.023,.071,.045);pupil.name='Pupil';
    const glint=ball(head,white,side*.788,.371,.237,.008,.019,.015);glint.name='Eye glint';eyes.push([eye,.097],[pupil,.071],[glint,.019]);
    ball(head,shade,side*.37,.11,1.43,.048,.040,.11);
    for(let i=0;i<12;i++){
      const z=.10+i*.137,x=side*(.51-.21*i/11);
      const t=mesh(tooth,teeth,x,-.365,z,1,1+(i%3)*.11,1,head);t.rotation.x=Math.PI;
      if(i%2===0)mesh(tooth,teeth,x*.87,.087,z-.06,.77,.87,.77,jaw);
    }
    for(let i=0;i<8;i++){const z=.34+i*.17,x=side*(.55-.22*i/7);mesh(pebble,shade,x,.20+.12*Math.sin(i*.8),z,.037,.045,.050,head);}
  }
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=group(root,'Two-finger forelimb',side*.58,3.30,1.48);
    tube(arm,[[0,0,0],[side*.075,-.28,-.10],[side*.11,-.44,.08],[side*.12,-.43,.31]],[.18,.14,.10,.066],base,14);
    for(let j=0;j<2;j++){
      const x=side*(.077+j*.083);
      tube(arm,[[x,-.43,.28],[x,-.50,.39],[x,-.56,.43]],[.054,.040,.028],base,12).name='Finger '+(j+1);
      tube(arm,[[x,-.56,.43],[x,-.61,.49],[x,-.66,.47]],[.037,.025,.003],dark,10);
    }
    arms.push({arm,side});
    const leg=group(root,'Powerful hind leg',side*.89,3.39,-.88);
    tube(leg,[[0,.18,0],[side*.08,-.54,.38],[side*.13,-1.08,.65],[side*.15,-1.42,.64]],[.76*legBuild,.69*legBuild,.51*legBuild,.36*legBuild],base,24);
    const shin=group(leg,'Lower leg',side*.15,-1.42,.64);
    tube(shin,[[0,0,0],[0,-.73,-.42],[0,-1.20,-.52],[0,-1.79,-.20]],[.35*legBuild,.24*legBuild,.185,.18],base,18);
    const foot=group(shin,'Foot',0,-1.79,-.20);
    for(let k=-1;k<=1;k++){
      const x=k*.23,z=k===0?.69:.53;
      tube(foot,[[0,0,0],[x,-.027,.31],[x*1.24,-.052,z]],[.16,.12,.078],base,14);
      tube(foot,[[x*1.24,-.052,z],[x*1.25,-.075,z+.13],[x*1.28,-.09,z+.22]],[.079,.053,.004],dark,10);
    }
    legs.push({leg,shin,foot,side});
  }
  // Simple stylized food portion, no carcass or prey animal. It becomes
  // visible briefly in the mouth only at a nearby dry-land feeding site.
  const morsel=group(head,'Food morsel',0,-.38,1.25);
  ball(morsel,matte(0x876644),0,0,0,.38,.20,.37);
  ball(morsel,matte(0xc7bda0),.29,.02,0,.20,.085,.10);morsel.visible=false;
  const hit=createHitBox(THREE,root,{radius:2.75,y:3.25});
  const actions=createDinosaurActions(['rexCall','stomp','eat'],sound,3.0);
  let behavior=null;
  function update(dt){
    actions.update(dt);const [call,stomp,eat]=actions.weights,t=actions.phase,u=t*(.91+.09*Math.sin(phase))+phase*1.7,blend=1-Math.max(call,stomp,eat);
    const walk=(behavior?.walk??0)*blend,rest=(behavior?.rest??0)*blend,stride=behavior?.stride??0,drink=(behavior?.drink??0)*blend;
    const food=Math.max(eat,(behavior?.eat??0)*blend),cycle=.5+.5*Math.sin(u*2.0),dip=Math.max(food*(.25+.75*cycle),drink*.95);
    const step=stomp*Math.max(0,Math.sin(t*5.1)),breath=Math.sin(u*1.45);
    torso.scale.set(1+.026*breath,1+.021*breath,1);torso.position.y=3.48+.085*walk*Math.sin(stride*2)-.12*rest-.18*dip-.055*stomp;
    neck.position.y=3.66-.14*rest-.99*dip-.34*drink;neck.rotation.x=.65*dip+.035*drink-.24*call+.065*stomp+.045*Math.sin(u*1.1)*blend;
    neck.rotation.y=.15*Math.sin(u*.78)*blend*(1-.82*dip)+.17*call*Math.sin(t*2.2);
    head.rotation.x=.21*dip-.23*call+.05*Math.sin(u*1.32)*blend;
    jaw.rotation.x=.64*call*(.78+.22*Math.sin(t*7))+.28*food*(.60+.40*Math.sin(u*7))+.085*drink;
    tail.position.y=3.50-.10*rest-.10*dip;tail.rotation.y=.12*Math.sin(u*.81)*blend+.20*stomp*Math.sin(t*2.8)+.085*walk*Math.sin(stride);
    tail.rotation.x=.030*Math.sin(u*.7)+.10*dip-.06*call;
    for(const {arm,side} of arms){arm.rotation.z=side*(.075+.09*call+.02*Math.sin(u*1.4));arm.rotation.x=.14*call+.11*walk*Math.sin(stride+side);}
    for(const {leg,shin,foot,side} of legs){
      const swing=Math.sin(stride+(side>0?0:Math.PI)),lift=Math.max(0,swing)*walk,stamp=side>0?step:0;
      leg.position.y=3.39+.23*lift+.30*stamp-.08*dip;leg.rotation.x=.28*walk*swing+.11*stamp+.075*dip;shin.rotation.x=-.28*lift-.16*stamp;foot.rotation.x=.11*lift;
    }
    const nearFood=feedingSite&&Math.hypot(root.position.x-feedingSite.x,root.position.z-feedingSite.z)<.8;
    morsel.visible=!!nearFood&&food>.75&&cycle>.21&&cycle<.58&&Math.cos(u*2)<0;
    const blink=1-.94*Math.max(0,Math.cos(u*.97))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;morsel.visible=false;update(0);}};
}
