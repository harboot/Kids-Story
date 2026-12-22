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
  const [base,belly,dark,accent]=palette.map(c=>new THREE.Color(c)),skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const sphere=new THREE.SphereGeometry(1,14,9),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p),make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.74:c*(.25+.12*Math.sin(r*1.6+i*.37)))
    .lerp(accent,.12*Math.max(0,Math.cos(r*2.1+i*.4))).multiplyScalar(.97+.045*Math.sin(i*3.2+r*2.8));
  const tube=(p,points,radii,color=base,n=18)=>make(p,curved(THREE,points,radii,(t,j)=>color.clone().lerp(dark,.12+.10*Math.sin(t*17+j*.8)),n));
  const torso=group(root,'Breathing torso',0,3.48,0);
  const rings=[[-2.37,.05,.30,.36],[-2.02,.10,.72,.80],[-1.64,.12,1.03,1.01],[-1.23,.12,1.22,1.16],[-.70,.11,1.31,1.24],[-.12,.08,1.24,1.18],[.53,.05,1.05,1.01],[1.10,.12,.84,.82],[1.56,.17,.67,.66],[1.82,.15,.44,.45],[1.99,.11,.21,.23],[2.06,.09,.065,.08]];
  make(torso,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,36)).name='Torso surface';
  const shade=matte(palette[2]),scaleMat=matte(palette[0]),accentMat=matte(palette[3]);
  for(let r=1;r<rings.length-1;r++)for(const s of [-1,1])for(let j=0;j<(detail===1?9:5);j++){
    const [z,y,w,h]=rings[r],a=s*(.42+j*(detail===1?.235:.42)),rad=.029+.019*Math.sin(r*2+j*3)**2;
    const n=mesh(pebble,(r+j)%5===0?shade:scaleMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.10*Math.sin(j*2),rad,rad*.50,rad*1.22,torso);n.rotation.z=-a;
  }
  // One continuous tapered tail, buried inside the hip rather than attached
  // to its outer cap. The chest and back are a continuous anatomical silhouette.
  const tail=group(root,'Balancing tail',0,3.54,-1.72);
  make(tail,sculpt(THREE,[[-5.98,-.20,.012,.027],[-5.38,-.26,.060,.09],[-4.72,-.34,.14,.16],[-4.01,-.37,.22,.25],[-3.25,-.34,.32,.36],[-2.50,-.26,.43,.49],[-1.77,-.16,.55,.63],[-1.03,-.06,.68,.77],[-.38,.02,.76,.84],[.12,.04,.78,.82],[.40,.04,.62,.66]],tone,32)).name='Tail surface';
  // Deep, curved cervical muscles overlap the torso and the back of the skull.
  // The joint stays anchored during the low feeding pose.
  const neck=group(root,'Muscular neck',0,3.60,1.02);
  make(neck,sculpt(THREE,[[-.42,-.025,.49,.48],[-.17,.025,.70,.72],[.12,.075,.74,.75],[.45,.20,.69,.70],[.80,.39,.57,.62],[1.15,.57,.49,.55],[1.48,.66,.46,.48],[1.78,.64,.38,.37]],tone,32)).name='Neck surface';
  const head=group(neck,'Head',0,.64,1.68);head.scale.set(headSize*1.07,headSize*1.06,1.04);
  // Deep rear skull, muscular cheek, substantial squared snout and jaw.
  make(head,sculpt(THREE,[[-.59,.08,.38,.46],[-.37,.15,.65,.74],[-.12,.18,.79,.86],[.19,.17,.82,.88],[.50,.13,.75,.79],[.79,.09,.64,.68],[1.08,.04,.57,.59],[1.37,.01,.53,.53],[1.58,.00,.50,.48],[1.75,.015,.39,.37],[1.86,.025,.21,.22]],tone,36)).name='Skull surface';
  const jaw=group(head,'Lower jaw',0,-.39,.05);
  make(jaw,sculpt(THREE,[[-.32,.035,.39,.22],[-.14,-.035,.60,.28],[.18,-.10,.65,.29],[.53,-.115,.57,.26],[.91,-.105,.48,.23],[1.25,-.085,.43,.19],[1.53,-.065,.39,.17],[1.70,-.035,.30,.135],[1.79,-.025,.15,.075]],(t,c,i,r)=>tone(t,c,i,r).lerp(belly,c<0?.43:.14),32)).name='Jaw surface';
  const mouth=matte(0x534337),teeth=matte(0xf0e3c7),black=matte(0x211d16),gold=matte(0xdba84b),white=matte(0xfff4d8),eyes=[];
  // Inner mouth is dark but neutral and illustrated; no gore.
  ball(jaw,mouth,0,.03,.67,.43,.048,.86);
  const tooth=new THREE.ConeGeometry(.062,.19,7);
  for(const side of [-1,1]){
    ball(head,shade,side*.70,.36,.18,.10,.16,.25);
    const brow=ball(head,scaleMat,side*.68,.53,.19,.17,.11,.33);brow.rotation.z=side*.16;
    const eye=ball(head,gold,side*.79,.36,.21,.045,.097,.102);eye.name='Eye';
    const pupil=ball(head,black,side*.83,.36,.23,.023,.071,.045);pupil.name='Pupil';
    const glint=ball(head,white,side*.848,.391,.257,.008,.019,.015);glint.name='Eye glint';eyes.push([eye,.097],[pupil,.071],[glint,.019]);
    ball(head,shade,side*.47,.19,1.53,.048,.042,.10);
    for(let i=0;i<12;i++){
      const z=.10+i*.137,x=side*(.60-.24*i/11);
      const t=mesh(tooth,teeth,x,-.43,z,1,1+(i%3)*.11,1,head);t.rotation.x=Math.PI;
      if(i%2===0)mesh(tooth,teeth,x*.87,.14,z-.06,.77,.87,.77,jaw);
    }
    for(let i=0;i<8;i++){const z=.34+i*.17,x=side*(.55-.22*i/7);mesh(pebble,shade,x,.20+.12*Math.sin(i*.8),z,.037,.045,.050,head);}
  }
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=group(root,'Two-finger forelimb',side*.49*build,3.30,1.36);
    tube(arm,[[-side*.17,.15,-.02],[0,0,0],[side*.08,-.24,-.08],[side*.11,-.40,.04],[side*.12,-.41,.29]],[.10,.20,.15,.12,.078],base,18).name='Upper arm surface';
    ball(arm,scaleMat,side*.12,-.41,.28,.15,.12,.14).name='Palm';
    for(let j=0;j<2;j++){
      const x=side*(.073+j*.088);
      tube(arm,[[x,-.41,.26],[x,-.49,.39],[x,-.55,.45]],[.060,.045,.031],base,12).name='Finger '+(j+1);
      tube(arm,[[x,-.55,.45],[x,-.60,.51],[x,-.67,.49]],[.037,.025,.003],dark,10);
    }
    arms.push({arm,side});
    const leg=group(root,'Powerful hind leg',side*.79*build,3.39,-.88);
    tube(leg,[[-side*.34,.24,-.03],[-side*.10,.10,.03],[side*.04,-.40,.32],[side*.10,-.86,.58],[side*.15,-1.42,.64],[side*.15,-1.56,.63]],[.30,.74*legBuild,.76*legBuild,.60*legBuild,.36*legBuild,.25*legBuild],base,28).name='Thigh surface';
    const shin=group(leg,'Lower leg',side*.15,-1.42,.64);
    tube(shin,[[0,.22,.02],[0,0,0],[0,-.46,-.24],[0,-.85,-.45],[0,-1.20,-.52],[0,-1.79,-.20],[0,-1.88,-.17]],[.24*legBuild,.38*legBuild,.31*legBuild,.22*legBuild,.185,.18,.13],base,24).name='Shin surface';
    const foot=group(shin,'Foot',0,-1.79,-.20);
    ball(foot,scaleMat,0,-.025,.08,.23,.16,.27).name='Ankle and foot';
    for(let k=-1;k<=1;k++){
      const x=k*.26,z=k===0?.72:.56;
      tube(foot,[[0,0,0],[x,-.027,.31],[x*1.24,-.052,z]],[.18,.14,.079],base,14);
      tube(foot,[[x*1.24,-.052,z],[x*1.25,-.075,z+.13],[x*1.28,-.09,z+.22]],[.085,.053,.004],dark,10);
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
    neck.position.y=torso.position.y+.12;neck.rotation.x=.99*dip+.035*drink-.24*call+.065*stomp+.045*Math.sin(u*1.1)*blend;
    neck.rotation.y=.15*Math.sin(u*.78)*blend*(1-.82*dip)+.17*call*Math.sin(t*2.2);
    head.rotation.x=.11*dip-.16*call+.05*Math.sin(u*1.32)*blend;
    jaw.rotation.x=.64*call*(.78+.22*Math.sin(t*7))+.28*food*(.60+.40*Math.sin(u*7))+.085*drink;
    tail.position.y=torso.position.y+.06;tail.rotation.y=.12*Math.sin(u*.81)*blend+.20*stomp*Math.sin(t*2.8)+.085*walk*Math.sin(stride);
    tail.rotation.x=.030*Math.sin(u*.7)+.10*dip-.06*call;
    for(const {arm,side} of arms){arm.position.y=torso.position.y-.18;arm.rotation.z=side*(.075+.09*call+.02*Math.sin(u*1.4));arm.rotation.x=.14*call+.11*walk*Math.sin(stride+side);}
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
