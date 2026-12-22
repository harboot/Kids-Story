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
  const [base,belly,dark,accent,edge]=palette.map(c=>new THREE.Color(c)),skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const sphere=new THREE.SphereGeometry(1,12,8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p),make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.77:c*(.30+.22*Math.sin(r*1.7+i*.32))).multiplyScalar(.94+.08*Math.sin(i*3.1+r*2.6));
  const tube=(p,points,radii,color=base,n=16)=>make(p,curved(THREE,points,radii,(t,j)=>color.clone().lerp(dark,.11+.1*Math.sin(t*18+j*.8)),n));
  const body=group(root,'Breathing torso',0,2.55,0),rings=[[-2.42,.08,.37,.48],[-1.91,.12,.76,.80],[-1.30,.16,1.06,1.13],[-.60,.14,1.11,1.14],[.17,.06,1.02,1.01],[.95,.02,.86,.86],[1.68,.07,.61,.66],[2.15,.21,.42,.47],[2.43,.30,.28,.31]];
  make(body,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),tone,30));
  const shade=matte(palette[2]),scaleMat=matte(palette[0]);
  for(let r=1;r<rings.length-1;r++)for(const side of [-1,1])for(let j=0;j<(detail===1?8:4);j++){
    const [z,y,w,h]=rings[r],a=side*(.52+j*(detail===1?.26:.52)),s=.046+.025*Math.sin(r*2+j*3)**2;
    const n=mesh(pebble,(r+j)%4===0?shade:scaleMat,Math.sin(a)*w*build,y+Math.cos(a)*h,z+.11*Math.sin(j*2),s,s*.75,s*1.24,body);n.rotation.z=-a;
  }
  // The sail emerges from the back as one solid narrow surface with subtly
  // striped spine ridges. No disconnected spikes, no flat intersecting planes.
  const sailRings=[[-2.37,.31,.10],[-2.05,.59,.38],[-1.70,.95,.86],[-1.30,1.11,1.37],[-.95,1.16,1.85],[-.55,1.13,2.13],[-.14,1.07,2.14],[.25,1.00,2.0],[.60,.90,1.72],[.96,.79,1.37],[1.29,.67,.94],[1.65,.52,.44],[1.95,.40,.08]];
  const sail=make(body,sculpt(THREE,sailRings.map(([z,b,h],i)=>[z,b-.16+h*sailSize*.5,.045+.10*Math.sin(i/(sailRings.length-1)*Math.PI),Math.max(.035,h*sailSize*.5)]),
    (t,c,i,r)=>accent.clone().lerp(c>0?edge:dark,c>0?c*.73:-c*.42).multiplyScalar(.89+.12*Math.cos(r*2.45)+.04*Math.cos(i*1.6)),20));
  sail.name='Dorsal sail';
  const tail=group(root,'Paddle tail',0,2.58,-2.02);
  make(tail,sculpt(THREE,[[-5.56,-.38,.018,.055],[-5.10,-.36,.10,.32],[-4.52,-.33,.16,.56],[-3.80,-.30,.22,.81],[-3.0,-.25,.29,.97],[-2.14,-.16,.37,1.03],[-1.40,-.09,.49,.98],[-.69,.0,.65,.82],[0,.04,.76,.70]],(t,c,i,r)=>tone(t,c,i,r).lerp(accent,Math.max(0,c)*.26),28)).name='Deep tail surface';
  const neck=group(root,'Neck',0,2.77,1.83);
  make(neck,sculpt(THREE,[[0,.0,.57,.61],[.39,.10,.50,.54],[.83,.24,.43,.47],[1.24,.38,.37,.40],[1.62,.39,.32,.35],[1.91,.32,.31,.29]],tone,24));
  const head=group(neck,'Head',0,.31,1.80);
  make(head,sculpt(THREE,[[-.35,.06,.32,.35],[-.11,.105,.43,.47],[.20,.11,.43,.43],[.52,.02,.32,.30],[.82,-.04,.23,.23],[1.13,-.075,.23,.19],[1.47,-.11,.30,.19],[1.77,-.10,.35,.21],[2.03,-.12,.26,.16],[2.18,-.13,.13,.085]],tone,28));
  // Low nasal ridge, not a fantasy horn.
  ball(head,scaleMat,0,.35,.30,.13,.15,.51);
  const jaw=group(head,'Lower jaw',0,-.21,.12);
  make(jaw,sculpt(THREE,[[0,-.06,.30,.13],[.36,-.085,.29,.12],[.82,-.09,.20,.09],[1.25,-.105,.24,.075],[1.58,-.102,.32,.086],[1.92,-.095,.22,.060],[2.08,-.08,.09,.03]],()=>belly.clone(),24));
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
    const arm=group(root,'Forelimb',side*.68,2.56,1.44);
    tube(arm,[[0,0,0],[side*.14,-.46,-.19],[side*.20,-.83,-.02],[side*.21,-.86,.40]],[.27,.23,.15,.105],base,18);
    for(let j=0;j<3;j++){
      const x=side*(.12+j*.12),s=j===0?1.35:1;
      tube(arm,[[x,-.86,.35],[x,-.96,.54],[x,-1.06,.62]],[.082,.061,.043],base,12);
      tube(arm,[[x,-1.06,.62],[x,-1.15,.72*s],[x,-1.30,.71*s]],[.07,.047,.004],dark,10);
    }
    arms.push({arm,side});
    const leg=group(root,'Short hind leg',side*.77,2.40,-.93);
    tube(leg,[[0,.14,0],[side*.05,-.43,.45],[side*.10,-.94,.59]],[.63,.50,.29],base,22);
    const shin=group(leg,'Lower leg',side*.10,-.94,.59);
    tube(shin,[[0,0,0],[0,-.57,-.35],[0,-.91,-.41],[0,-1.30,-.13]],[.28,.19,.16,.16],base,18);
    const foot=group(shin,'Foot',0,-1.30,-.13);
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
    neck.position.y=2.77-.19*rest-.48*dip;neck.rotation.x=.56*dip-.20*call+.045*Math.sin(u*1.2)*blend;
    neck.rotation.y=.10*Math.sin(u*.81)*blend*(1-.8*dip)+.17*sweep*Math.sin(t*3)+(behavior?.social??0)*blend*(1-dip);
    head.rotation.x=.11*dip-.14*call+.045*Math.sin(u*1.5)*blend;
    jaw.rotation.x=.46*call*(.8+.2*Math.sin(t*7))+.28*food*(.55+.45*Math.sin(u*7))+.08*drink;
    tail.position.y=2.58-.08*rest;tail.rotation.y=.15*Math.sin(u*.75)*blend+.38*sweep*Math.sin(t*3.1)+.08*walk*Math.sin(stride);
    tail.rotation.x=.035*Math.sin(u*.7)+.07*dip;
    for(const {arm,side} of arms){arm.rotation.z=side*(.08+.16*sweep+.03*Math.sin(u*1.3));arm.rotation.x=.13*call+.12*walk*Math.sin(stride+side);}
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
