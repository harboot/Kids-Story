import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';
import {createHitBox} from '../../core/story-scene.js';

// Fossil-informed, original Spinosaurus: short hindlimbs, elongated low skull,
// a rounded rosette at the snout, tall sail, and a deep, laterally narrow tail.
export function createSpinosaurus(THREE,scene,kit,sound,options={}){
  const {id='spinosaurus',position=[0,0,0],yaw=Math.PI,scale=1,phase=0,build=1,sailSize=1,detail=1,
    palette=[0x6c9a8a,0xd2c9a1,0x3e655a,0xa96343,0xe0bb78],canFish=()=>false,waterAt=()=>false}=options;
  const {mesh,matte}=kit,group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const [base,belly,dark,accent,edge]=palette.map(c=>new THREE.Color(c)),skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const sphere=new THREE.SphereGeometry(1,12,8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p),make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.56:c*(.22+.14*Math.sin(r*1.7+i*.32))).multiplyScalar(.97+.05*Math.sin(i*3.1+r*2.6));
  const tube=(p,points,radii,color=base,n=16)=>make(p,curved(THREE,points,radii,(t,j)=>color.clone().lerp(dark,.11+.1*Math.sin(t*18+j*.8)),n));
  const body=group(root,'Breathing torso',0,2.55,0),rings=[[-2.43,.08,.30,.38],[-2.04,.11,.66,.73],[-1.57,.13,.92,.97],[-1.03,.13,1.05,1.09],[-.40,.12,1.09,1.10],[.26,.08,1.02,1.01],[.95,.05,.89,.91],[1.54,.09,.70,.76],[2.03,.19,.49,.54],[2.43,.29,.28,.32]];
  const torsoSurface=make(body,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,36));torsoSurface.name='Torso surface';
  const shade=matte(palette[2]),scaleMat=matte(palette[0]),scuteShade=matte(base.clone().lerp(dark,.22).getHex());
  for(let r=1;r<rings.length-1;r++)for(const side of [-1,1])for(let j=0;j<(detail===1?8:4);j++){
    const [z,y,w,h]=rings[r],a=side*(.52+j*(detail===1?.26:.52)),s=.033+.014*Math.sin(r*2+j*3)**2;
    const n=mesh(pebble,(r+j)%4===0?scuteShade:scaleMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.11*Math.sin(j*2),s,s*.48,s*1.24,body);n.rotation.z=-a;
  }
  // A long, thin dorsal membrane with an uneven high outline and subtle
  // vertical spine bands. The lower margin is embedded in the ribcage.
  const sailRings=[[-2.35,.18,.16],[-2.05,.40,.55],[-1.78,.62,1.08],[-1.50,.76,1.55],[-1.17,.84,1.94],[-.82,.85,2.16],[-.47,.85,2.26],[-.12,.81,2.21],[.24,.77,2.19],[.59,.73,2.02],[.93,.62,1.72],[1.25,.54,1.38],[1.58,.43,.95],[1.90,.36,.48],[2.16,.30,.12]];
  const sail=make(body,sculpt(THREE,sailRings.map(([z,b,h],i)=>[z,b+h*sailSize*.5,.04+.075*Math.sin(i/(sailRings.length-1)*Math.PI)+.013*(i%2),Math.max(.035,h*sailSize*.5)]),
    (t,c,i,r)=>accent.clone().lerp(c>0?edge:dark,c>0?c*.58:-c*.32).multiplyScalar(.91+.10*Math.cos(r*Math.PI)+.025*Math.cos(i*1.6)),24));
  sail.name='Dorsal sail';
  const tail=group(root,'Paddle tail',0,2.66,-1.83);
  // A continuous laterally compressed paddle, thick at its buried root,
  // progressively deeper then smoothly tapered at the distal tip.
  make(tail,sculpt(THREE,[[-5.75,-.28,.014,.042],[-5.30,-.23,.07,.15],[-4.76,-.14,.13,.30],[-4.10,-.06,.18,.48],[-3.38,.04,.23,.68],[-2.67,.17,.30,.87],[-1.93,.26,.39,.96],[-1.22,.24,.48,.94],[-.61,.15,.58,.81],[0,.04,.60,.62],[.35,.07,.46,.47]],(t,c,i,r)=>tone(t,c,i,r).lerp(accent,Math.max(0,c)*.20),32)).name='Deep tail surface';
  const neck=group(root,'Neck',0,2.67,1.37);
  const neckSurface=make(neck,sculpt(THREE,[[-.32,-.015,.43,.43],[-.09,.015,.57,.59],[.24,.06,.58,.62],[.65,.13,.50,.53],[1.06,.27,.43,.47],[1.48,.39,.37,.40],[1.95,.39,.33,.34],[2.37,.34,.30,.29]],tone,32));
  neckSurface.name='Neck surface';
  const head=group(neck,'Head',0,.34,2.26);
  const skull=make(head,sculpt(THREE,[[-.40,.05,.30,.35],[-.22,.10,.41,.46],[.12,.12,.43,.44],[.43,.055,.36,.35],[.77,-.015,.27,.25],[1.12,-.05,.225,.19],[1.40,-.09,.255,.19],[1.64,-.10,.33,.21],[1.84,-.09,.34,.20],[2.08,-.105,.24,.145],[2.19,-.12,.115,.08]],tone,32));
  skull.name='Skull surface';
  // The low nasal ridge is part of the skull silhouette.
  ball(head,scaleMat,0,.35,.36,.12,.12,.48);
  const jaw=group(head,'Lower jaw',0,-.18,.12);
  const jawSurface=make(jaw,sculpt(THREE,[[-.16,-.025,.31,.14],[.02,-.045,.32,.13],[.37,-.08,.28,.11],[.82,-.09,.20,.085],[1.25,-.10,.24,.075],[1.58,-.10,.31,.085],[1.92,-.095,.22,.060],[2.08,-.07,.09,.04]],(t,c)=>base.clone().lerp(belly,c<0?.67:.34),28));
  jawSurface.name='Jaw surface';
  const teeth=matte(0xece2c7),black=matte(0x172b28),gold=matte(0xdca341),white=matte(0xfff8d8),eyes=[];
  const tooth=new THREE.ConeGeometry(.039,.145,6);
  for(const side of [-1,1]){
    ball(head,shade,side*.36,.20,.17,.085,.124,.154);
    const eye=ball(head,gold,side*.423,.20,.20,.034,.078,.082);eye.name='Eye';
    const pupil=ball(head,black,side*.453,.20,.218,.018,.055,.032);pupil.name='Pupil';
    const glint=ball(head,white,side*.467,.227,.240,.007,.015,.013);glint.name='Eye glint';eyes.push([eye,.078],[pupil,.055],[glint,.015]);
    ball(head,black,side*.213,.095,.84,.028,.028,.083);
    for(let i=0;i<13;i++){
      const z=.39+i*.128,x=side*(.22+.09*Math.max(0,(z-1.25)/.68));
      const t=mesh(tooth,teeth,x,-.19,z,1,i>7?1.12:.87,1,head);t.rotation.x=Math.PI;
      if(i%2===0)mesh(tooth,teeth,x*.88,.024,z-.095,.78,.76,.78,jaw);
    }
  }
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=group(root,'Forelimb',side*.52*build,2.58,1.30);
    const upper=tube(arm,[[-side*.24,.20,-.02],[-side*.05,.02,0],[side*.10,-.30,-.14],[side*.15,-.51,-.18],[side*.15,-.63,-.18]],[.15,.29,.24,.16,.12],base,22);
    upper.name='Upper arm surface';
    const forearm=group(arm,'Forearm',side*.15,-.51,-.18);
    const lower=tube(forearm,[[0,.12,-.02],[0,0,0],[side*.05,-.21,.15],[side*.07,-.31,.52],[side*.07,-.34,.58]],[.12,.16,.145,.105,.07],base,20);
    lower.name='Forearm surface';
    const hand=group(forearm,'Hand',side*.07,-.31,.52);
    ball(hand,scaleMat,0,-.035,.055,.13,.115,.18).name='Wrist and palm';
    for(let j=0;j<3;j++){
      const x=side*(j-1)*.10,len=[.31,.26,.21][j],s=j===0?1.32:1;
      tube(hand,[[x,-.03,.11],[x+side*(j-1)*.03,-.10,.11+len*.65],[x+side*(j-1)*.05,-.16,.11+len]],[.073,.056,.038],base,12);
      tube(hand,[[x+side*(j-1)*.05,-.16,.11+len],[x+side*(j-1)*.05,-.25,.19+len],[x+side*(j-1)*.05,-.37,.17+len]],[.067*s,.045*s,.004],dark,10);
    }
    arms.push({arm,forearm,hand,side});
    const leg=group(root,'Short hind leg',side*.70*build,2.40,-.93);
    const thigh=tube(leg,[[-side*.30,.40,-.03],[-side*.10,.15,.06],[side*.025,-.20,.23],[side*.05,-.43,.45],[side*.10,-.94,.59],[side*.10,-1.10,.59]],[.27,.57,.60,.49,.29,.22],base,26);thigh.name='Thigh surface';
    const shin=group(leg,'Lower leg',side*.10,-.94,.59);
    const lowerLeg=tube(shin,[[0,.17,.035],[0,0,0],[0,-.57,-.35],[0,-.91,-.41],[0,-1.40,-.13]],[.22,.28,.19,.16,.145],base,22);lowerLeg.name='Shin surface';
    const foot=group(shin,'Foot',0,-1.30,-.13);
    ball(foot,scaleMat,0,-.035,.035,.20,.17,.23).name='Ankle and foot';
    for(let k=-1;k<=1;k++){
      const x=k*.23,z=k===0?.64:.49;
      tube(foot,[[0,0,0],[x,-.022,.30],[x*1.25,-.045,z]],[.15,.12,.073],base,13);
      tube(foot,[[x*1.25,-.045,z],[x*1.28,-.07,z+.12],[x*1.30,-.086,z+.19]],[.077,.052,.004],dark,10);
    }
    legs.push({leg,shin,foot,side});
  }
  // Child-friendly fish lifted briefly at the mouth; hidden outside fishing
  // cycles, with no gore and no extra tap target. The scene supplies wet-bank checks.
  const fish=group(head,'Caught fish',0,-.20,1.65),fishMat=matte(0x8ab8b2),finMat=matte(0x507e83);
  fish.rotation.y=Math.PI/2;
  ball(fish,fishMat,0,0,0,.17,.22,.55);ball(fish,matte(0xcadfd2),0,-.10,.015,.14,.12,.47);
  mesh(new THREE.ConeGeometry(.21,.42,4),finMat,0,0,-.48,.33,1,1,fish).rotation.x=-Math.PI/2;
  for(const side of [-1,1])ball(fish,black,side*.146,.035,.31,.024,.027,.026);
  fish.visible=false;
  const hit=createHitBox(THREE,root,{radius:2.65,y:2.7});
  const actions=createDinosaurActions(['spinoCall','tail','fish'],sound,3.0);
  let behavior=null,wetCatch=false,previousDip=0;
  const mouthWorld=new THREE.Vector3();
  function update(dt){
    actions.update(dt);const [call,sweep,tapFood]=actions.weights,t=actions.phase,u=t*(.9+.10*Math.sin(phase))+phase*1.7,blend=1-Math.max(call,sweep,tapFood);
    const walk=(behavior?.walk??0)*blend,rest=(behavior?.rest??0)*blend,stride=behavior?.stride??0,drink=(behavior?.drink??0)*blend;
    const food=Math.max(tapFood,(behavior?.eat??0)*blend),cycle=.5+.5*Math.sin(u*2.1);
    const reach=4.85*root.scale.x,wetReach=waterAt(root.position.x+Math.sin(root.rotation.y)*reach,root.position.z+Math.cos(root.rotation.y)*reach);
    // Dry-land taps still show hunting motion, but stop the jaw above soil.
    const dip=Math.min(wetReach?1:.72,Math.max(food*(.25+.75*cycle),drink*.88));
    const breath=Math.sin(u*1.6);body.scale.set(1+.023*breath,1+.018*breath,1);
    body.position.y=2.55+.06*walk*Math.sin(stride*2)-.085*rest-.08*dip;
    neck.position.y=body.position.y+.12;neck.rotation.x=.73*dip-.20*call+.045*Math.sin(u*1.2)*blend;
    neck.rotation.y=.10*Math.sin(u*.81)*blend*(1-.8*dip)+.17*sweep*Math.sin(t*3)+(behavior?.social??0)*blend*(1-dip);
    head.rotation.x=-.02*dip-.14*call+.045*Math.sin(u*1.5)*blend;
    jaw.rotation.x=.46*call*(.8+.2*Math.sin(t*7))+.28*food*(.55+.45*Math.sin(u*7))+.08*drink;
    tail.position.y=body.position.y+.11;tail.rotation.y=.15*Math.sin(u*.75)*blend+.38*sweep*Math.sin(t*3.1)+.08*walk*Math.sin(stride);
    tail.rotation.x=.035*Math.sin(u*.7)+.07*dip;
    for(const {arm,forearm,hand,side} of arms){
      arm.position.y=body.position.y+.03;
      arm.rotation.z=side*(.08+.16*sweep+.03*Math.sin(u*1.3));arm.rotation.x=.13*call+.12*walk*Math.sin(stride+side)+.08*dip;
      forearm.rotation.x=-.09-.09*sweep+.06*dip;hand.rotation.x=.05+.06*Math.sin(u*1.4)*blend;
    }
    for(const {leg,shin,foot,side} of legs){const swing=Math.sin(stride+(side>0?0:Math.PI)),lift=Math.max(0,swing)*walk;
      leg.position.y=2.40+.22*lift-.055*dip;leg.rotation.x=.31*walk*swing+.055*dip;shin.rotation.x=-.30*lift;foot.rotation.x=.12*lift;}
    if(food>.65&&cycle>.83&&cycle>=previousDip&&canFish(root)){
      head.updateWorldMatrix(true,false);mouthWorld.set(0,-.24,2.05).applyMatrix4(head.matrixWorld);
      if(waterAt(mouthWorld.x,mouthWorld.z))wetCatch=true;
    }
    if(food<.42||cycle<.12)wetCatch=false;
    fish.visible=wetCatch&&food>.55&&cycle<.77&&cycle<previousDip;
    fish.scale.setScalar(.60+.40*Math.min(1,cycle*2));previousDip=cycle;
    const blink=1-.94*Math.max(0,Math.cos(u*.98))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;wetCatch=false;previousDip=0;fish.visible=false;update(0);}};
}
