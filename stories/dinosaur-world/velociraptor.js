import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';
import {createHitBox} from '../../core/story-scene.js';

// Original feathered dromaeosaur: horizontal torso, long balancing tail,
// narrow toothed muzzle, feathered forelimbs and raised second-toe claws.
export function createVelociraptor(THREE,scene,kit,sound,options={}){
  const {id='velociraptor',position=[0,0,0],yaw=0,scale=1,phase=0,build=1,
    palette=[0x98714c,0xd9bb85,0x55483d,0xba8050],feeding=false}=options;
  const {mesh,matte}=kit;
  const group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const [base,belly,dark,accent]=palette.map(c=>new THREE.Color(c));
  const skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
  const plumage=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true});
  const sphere=new THREE.SphereGeometry(1,12,8);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.43:c*.25).multiplyScalar(.97+.045*Math.sin(i*3.7+r*2.1));
  const tube=(p,points,radii,color=base,n=10)=>make(p,curved(THREE,points,radii,(t,j)=>color.clone().multiplyScalar(.97+.045*Math.sin(t*16+j*.8)),n));
  // Individual folded vanes combine into one feather surface per animated limb.
  // A raised centre ridge and shaded shaft produce a readable layered silhouette.
  function feathers(p,name,specs){
    const points=[],colors=[];
    const tri=(a,b,c,color)=>{points.push(...a.toArray(),...b.toArray(),...c.toArray());for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);};
    for(const [start,end,width,index] of specs){
      const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),dir=b.clone().sub(a);
      const lateral=new THREE.Vector3(0,1,0).cross(dir).normalize().multiplyScalar(width);
      if(lateral.lengthSq()<1e-9)lateral.set(width,0,0);
      const center=a.clone().lerp(b,.46).add(new THREE.Vector3(0,.014,0));
      const left=a.clone().lerp(b,.40).add(lateral),right=a.clone().lerp(b,.52).sub(lateral);
      const c=base.clone().lerp(accent,.4+.18*Math.sin(index*1.8)),tip=c.clone().lerp(dark,.6);
      tri(a,left,center,c);tri(a,center,right,c.clone().multiplyScalar(.78));tri(left,b,center,tip);tri(center,b,right,tip.clone().multiplyScalar(.84));
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    const m=make(p,g,plumage);m.name=name;return m;
  }
  const torso=group(root,'Breathing torso',0,.58,0);
  // A single indexed skin from the rump through the chest to the neck tip.
  // Only the cervical rings deform; there is no forward torso cap to expose
  // under the throat even when the head is lifted, twisted or lowered.
  const bodyRings=[[-.38,.01,.035,.045],[-.28,.025,.105,.11],[-.16,.02,.145*build,.155],[-.04,.01,.148*build,.15],[.07,.016,.133*build,.138],[.135,.034,.110*build,.112]];
  const neckRings=[[-.015,.008,.103,.107],[.045,.045,.093,.098],[.11,.105,.076,.084],[.19,.163,.066,.073],[.265,.18,.058,.061]];
  const sides=28,bodyGeo=sculpt(THREE,[...bodyRings,...neckRings.map(([z,y,w,h])=>[z+.18,y+.04,w,h])],tone,sides);
  const torsoSurface=make(torso,bodyGeo);torsoSurface.name='Torso surface';
  const skinPos=bodyGeo.attributes.position,restSkin=skinPos.array.slice(),vertex=new THREE.Vector3(),restVertex=new THREE.Vector3();
  skinPos.setUsage(THREE.DynamicDrawUsage);bodyGeo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  torsoSurface.frustumCulled=false;
  const coat=[];
  for(let r=0;r<6;r++)for(let j=0;j<10;j++){
    const a=j*Math.PI*2/10,z=.105-r*.075,radius=.108+.027*Math.sin(r*.65);
    const x=Math.sin(a)*radius*build,y=Math.cos(a)*radius+.012;
    coat.push([[x,y,z],[x*1.035,y+.004,z-.12],.031,j+r*10]);
  }
  feathers(torso,'Layered body plumage',coat);
  const neck=group(root,'Neck',0,.62,.18);
  function deformNeck(){
    const start=bodyRings.length*sides;
    for(let i=start;i<skinPos.count;i++){
      vertex.fromArray(restSkin,i*3);vertex.y-=.04;vertex.z-=.18;
      vertex.applyQuaternion(neck.quaternion).add(neck.position).sub(torso.position).divide(torso.scale);
      // The first deforming ring follows the chest partly, keeping a round
      // transition while the distal rings follow the animated cervical pivot.
      if(i<start+sides){
        const blend=.66;
        vertex.lerp(restVertex.fromArray(restSkin,i*3),1-blend);
      }
      skinPos.setXYZ(i,vertex.x,vertex.y,vertex.z);
    }
    skinPos.needsUpdate=true;bodyGeo.computeVertexNormals();bodyGeo.computeBoundingBox();bodyGeo.computeBoundingSphere();
  }
  const head=group(neck,'Head',0,.17,.225);
  const skull=make(head,sculpt(THREE,[[-.075,0,.061,.078],[0,.012,.083,.091],[.08,.008,.073,.072],[.16,-.018,.044,.048],[.24,-.027,.035,.032],[.285,-.031,.021,.024]],tone,28));skull.name='Skull surface';
  featherHead(head);
  function featherHead(p){const crest=[];for(let i=0;i<7;i++)crest.push([[0,.073,.06-i*.02],[(i%2?1:-1)*.025,.108+.018*Math.sin(i*.8),-.075-i*.018],.022,i]);feathers(p,'Crown feathers',crest);}
  const jaw=group(head,'Lower jaw',0,-.052,.018);
  make(jaw,sculpt(THREE,[[-.035,.006,.044,.023],[.005,-.005,.054,.028],[.07,-.012,.050,.025],[.15,-.021,.043,.019],[.24,-.015,.032,.014],[.275,-.012,.012,.008]],(t,c)=>base.clone().lerp(belly,c<0?.56:.23),24)).name='Jaw surface';
  const teeth=matte(0xeee4cd),claw=matte(0x504034),gold=matte(0xe7ae40),black=matte(0x241d19),white=matte(0xffefcf),eyeRim=matte(0x704a33);
  const eyes=[];
  for(const side of [-1,1]){
    ball(head,eyeRim,side*.072,.026,.065,.023,.033,.039);
    const eye=ball(head,gold,side*.09,.026,.068,.012,.024,.025);eye.name='Eye';
    const pupil=ball(head,black,side*.099,.026,.073,.007,.017,.012);pupil.name='Pupil';
    const glint=ball(head,white,side*.106,.036,.079,.0035,.005,.004);glint.name='Eye glint';
    eyes.push([eye,.024],[pupil,.017],[glint,.005]);
    ball(head,black,side*.035,-.013,.24,.007,.006,.012);
    for(let i=0;i<5;i++){
      const t=mesh(new THREE.ConeGeometry(.007,.025-i*.002,5),teeth,side*(.046-i*.003),-.04,.105+i*.035,1,1,1,head);
      t.rotation.x=Math.PI;
    }
  }
  // One tapered anatomical tail. Short overlapping coverts follow its
  // centreline and end before the single pointed tip, never forming forks.
  const tail=group(root,'Balancing tail',0,.59,-.24);
  const tailSkin=tube(tail,[[0,0,.045],[0,0,-.06],[0,-.015,-.18],[0,-.035,-.38],[0,-.035,-.63],[0,-.015,-.85],[0,.005,-1.12]],[.093,.089,.069,.047,.030,.015,.003],base,16);
  tailSkin.name='Single tail surface';
  const tailFeathers=[];
  for(let i=0;i<9;i++)for(const side of [-1,1]){
    const z=-.04-i*.087,r=.068*(1-i/10)+.006,y=-.005-.029*Math.sin(i/8*Math.PI);
    tailFeathers.push([[side*r*.58,y+r*.52,z],[side*r*.71,y+r*.39,z-.15],.024*(1-i/11),i]);
  }
  feathers(tail,'Long tail feathers',tailFeathers);
  const arms=[],legs=[],jointMat=matte(palette[0]);
  for(const side of [-1,1]){
    // Shoulder, elbow and wrist overlap. Feathers are attached to the
    // forearm rather than floating from an isolated dark triangular limb.
    const arm=group(root,'Feathered forelimb',side*.075*build,.612,.12);
    const upper=tube(arm,[[-side*.033,.026,-.01],[0,.006,0],[side*.027,-.056,-.036],[side*.048,-.112,-.06],[side*.048,-.135,-.06]],[.027,.059,.042,.034,.024],base,20);
    upper.name='Upper arm surface';
    const forearm=group(arm,'Forearm',side*.048,-.112,-.06);
    const lower=tube(forearm,[[0,.022,0],[0,0,0],[side*.012,-.043,.06],[side*.018,-.071,.128],[side*.018,-.077,.14]],[.024,.035,.027,.019,.013],base,18);
    lower.name='Forearm surface';
    const vanes=[];
    for(let i=0;i<8;i++){
      const f=i/7,x=side*(.003+.013*f),y=-.004-.063*f,z=.012+.106*f;
      vanes.push([[x,y,z],[x+side*(.052+.035*f),y-.069-.018*f,z-.115-.025*f],.024+.009*f,i]);
    }
    // A small layered covert row softens the wing-to-arm transition.
    for(let i=0;i<5;i++){
      const f=i/4,x=side*(.006+.012*f),y=-.008-.055*f,z=.014+.09*f;
      vanes.push([[x,y,z],[x+side*.043,y-.042,z-.055],.018,i+8]);
    }
    feathers(forearm,'Wing feathers',vanes);
    const hand=group(forearm,'Hand',side*.018,-.071,.128);
    ball(hand,jointMat,0,-.005,.009,.024,.022,.032).name='Wrist and palm';
    for(let k=0;k<3;k++){
      const x=side*(k-1)*.015,len=[.045,.061,.048][k];
      tube(hand,[[x,-.004,.019],[x+side*(k-1)*.004,-.017,.019+len*.65],[x+side*(k-1)*.006,-.029,.019+len]],[.010,.008,.005],base,8);
      tube(hand,[[x+side*(k-1)*.006,-.029,.019+len],[x+side*(k-1)*.006,-.041,.029+len],[x+side*(k-1)*.006,-.047,.027+len]],[.006,.004,.001],dark,8);
    }
    arms.push({arm,forearm,hand,side});
    const leg=group(root,'Hind leg',side*.087*build,.56,-.115);
    tube(leg,[[-side*.055,-.025,0],[-side*.006,.014,0],[side*.011,-.087,.045],[side*.018,-.16,.10],[side*.03,-.25,.06],[side*.03,-.275,.05]],[.018,.090,.084,.065,.043,.030],base,22).name='Thigh surface';
    const shin=group(leg,'Lower leg',side*.03,-.25,.06);
    tube(shin,[[0,.030,.012],[0,0,0],[0,-.08,-.067],[0,-.16,-.105],[0,-.22,-.11],[0,-.295,-.055],[0,-.307,-.047]],[.030,.043,.033,.026,.023,.022,.013],base,20).name='Shin surface';
    const foot=group(shin,'Foot',0,-.295,-.055);
    ball(foot,jointMat,0,-.002,.008,.027,.025,.034).name='Ankle and foot';
    for(const [k,s] of [[0,0],[1,1]]){
      const x=side*(s*.043-.008);
      tube(foot,[[0,0,0],[x,-.006,.08],[x+side*.012,-.009,.135]],[.022,.014,.003],accent,8);
    }
    const sickle=tube(foot,[[side*-.044,.008,.025],[side*-.055,.055,.075],[side*-.055,.063,.12],[side*-.055,.025,.146]],[.023,.019,.010,.001],dark,10);
    sickle.name='Raised sickle claw';
    legs.push({leg,shin,foot,side});
  }
  const hit=createHitBox(THREE,root,{radius:.49,y:.57});
  const actions=createDinosaurActions(['chirp','display','eat'],sound,2.5);
  let behavior=null;
  function update(dt){
    actions.update(dt);const [call,display,eat]=actions.weights,t=actions.phase,u=t*(.89+.11*Math.sin(phase))+phase*1.7;
    const blend=1-Math.max(call,display,eat),walk=(behavior?.walk??0)*blend,rest=(behavior?.rest??0)*blend,stride=behavior?.stride??0;
    const food=Math.max(eat,(behavior?.eat??(feeding?.65*(.5+.5*Math.sin(u*.8)):0))*blend);
    torso.scale.set(1+.035*Math.sin(u*2.3),1+.025*Math.sin(u*2.3),1);
    torso.position.y=.58+.028*walk*Math.sin(stride*2)-.065*rest;
    neck.position.y=torso.position.y+.04;
    neck.rotation.x=1.04*food-.20*call+.07*Math.sin(u*1.55)*blend-.16*(behavior?.weather??0)*blend;
    neck.rotation.y=.25*Math.sin(u*.82)*blend+(behavior?.social??0)*blend+.20*call*Math.sin(t*3.2);
    deformNeck();
    head.rotation.x=.10*Math.sin(u*1.6)*blend-.16*call+.12*food;
    jaw.rotation.x=.47*call*(.65+.35*Math.sin(t*9))+.25*food*(.5+.5*Math.sin(u*9));
    tail.rotation.y=.19*Math.sin(u*.95)*blend+.23*display*Math.sin(t*3)+.08*walk*Math.sin(stride);
    tail.rotation.x=.055*Math.sin(u*.8)*blend+.12*display;
    tail.position.y=torso.position.y+.01;
    for(const {arm,forearm,hand,side} of arms){
      arm.position.y=torso.position.y+.032;
      arm.rotation.z=side*(.10+.66*(display+(behavior?.display??0)*blend)+.04*Math.sin(u*1.7));
      arm.rotation.x=.12*call+.12*walk*Math.sin(stride+side)+.10*food;
      forearm.rotation.x=-.12-.15*display+.10*food;
      hand.rotation.x=.08+.08*Math.sin(u*1.4)*blend;
    }
    for(const {leg,shin,foot,side} of legs){
      const swing=Math.sin(stride+(side>0?0:Math.PI)),lift=Math.max(0,swing)*walk;
      leg.position.y=.56+.10*lift-.03*rest;leg.rotation.x=.39*walk*swing+.09*rest;
      shin.rotation.x=-.43*lift;foot.rotation.x=.14*lift;
    }
    const blink=1-.94*Math.max(0,Math.cos(u*1.03))**100;
    for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);
  return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;update(0);}};
}
