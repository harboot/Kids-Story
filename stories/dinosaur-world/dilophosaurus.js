import {createDinosaurActions} from './dinosaur-engine.js';
import {createBodySkin,loft,limb,crest,ringAt} from './dilophosaurus-geometry.js';
import {createHitBox} from '../../core/story-scene.js';

// Original early Jurassic theropod; proportions and twin cranial crests are
// fossil-informed, skin/colour/living poses are interpretations.
export function createDilophosaurus(THREE,scene,kit,sound,options={}){
  const {id='dilophosaurus',position=[0,0,0],yaw=0,scale=1,phase=0,build=1,
    crestSize=1,palette=[0xa2784e,0xe3c696,0x664431,0xc56b43,0xe5a65a],feeding=false,detail=1}=options;
  const {mesh,matte}=kit;
  const group=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const [base,belly,dark,accent,edge]=palette.map(c=>new THREE.Color(c));
  const skin=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),sphere=new THREE.SphereGeometry(1,12,8);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,name='')=>{const m=mesh(g,skin,0,0,0,1,1,1,p);m.name=name;return m;};
  const fine=detail===1;
  // Pale throat and belly, a darker back and soft broken bands; c is 1 on the back, -1 below.
  const tone=(z,c,j=0)=>{
    const color=base.clone();
    if(c<0)color.lerp(belly,Math.min(.85,-c*1.05));
    else color.lerp(dark,c*.24+.30*Math.max(0,c-.15)*Math.max(0,Math.sin(z*7.2+.5*Math.sin(z*3)))**2);
    return color.multiplyScalar(.97+.035*Math.sin(j*2.7+z*5.1));
  };
  const limbTone=(t,j)=>base.clone().lerp(dark,.05+.05*Math.sin(t*9+j*1.3));
  const part=(p,points,radii,name='',sides=fine?16:12)=>make(p,limb(THREE,points,radii,limbTone,{sides,steps:fine?4:3}),name);
  const claw=(p,points,radii)=>make(p,limb(THREE,points,radii,()=>dark,{sides:8,steps:2}));
  const torso=group(root,'Breathing torso',0,1.88,0);
  // Tail, trunk and neck are one closed skin, so there are no part ends to see
  // when the reader walks round the model in AR. Pivots: see deform() below.
  const body=createBodySkin(THREE,[
    [-4.17,.05,.010,.012],[-3.60,-.02,.045,.052],[-3.10,-.07,.092,.105],[-2.55,-.09,.155,.175],[-2.00,-.06,.23,.265],
    [-1.50,-.01,.315,.36],[-1.10,.03,.39*build,.45],[-.70,.04,.465*build,.525],[-.25,.02,.485*build,.56],[.20,0,.445*build,.53],
    [.55,.04,.365*build,.46],[.80,.16,.285*build,.35],[1.00,.33,.22,.265],[1.17,.52,.185,.215],[1.34,.70,.168,.19],[1.50,.82,.172,.19],[1.64,.85,.14,.15],
  ],tone,{neckPivot:[.12,.66],tailPivot:[.03,-1.04],sides:fine?30:20,steps:fine?4:2,scales:fine?5:2});
  make(torso,body.geometry,'Body surface');
  const neck=group(root,'Neck',0,2.00,.66);
  const head=group(neck,'Head',0,.70,.96);
  const skullRings=[[-.27,-.02,.07,.09],[-.19,.01,.155,.175],[-.04,.04,.218,.232],[.13,.045,.228,.228],[.34,.005,.185,.178],[.52,-.033,.146,.128],[.66,-.030,.146,.130],[.84,-.036,.130,.116],[1.00,-.046,.100,.092],[1.08,-.055,.070,.066],[1.12,-.059,.036,.034],[1.135,-.06,.006,.006]];
  make(head,loft(THREE,skullRings,tone,{sides:fine?28:20,steps:3}),'Skull surface');
  // Two thin parallel crests grow out of the skull roof, highest above the eyes.
  for(const side of [-1,1]){
    const c=make(head,crest(THREE,skullRings,(v,z)=>accent.clone().lerp(edge,v*.8).lerp(dark,.10+.10*Math.sin(z*34+v*2.2)),{size:crestSize,side,center:.105}),side<0?'Left cranial crest':'Right cranial crest');
    c.position.x=side*.105;c.rotation.z=-side*.08;
  }
  const jaw=group(head,'Lower jaw',0,-.12,.06);
  const jawRings=[[-.17,-.02,.08,.045],[-.04,-.027,.18,.085],[.20,-.048,.17,.072],[.46,-.050,.135,.056],[.75,-.046,.112,.046],[.94,-.046,.076,.036],[1.01,-.043,.034,.018],[1.03,-.042,.006,.005]];
  make(jaw,loft(THREE,jawRings,(z,c)=>base.clone().lerp(belly,c<0?.68:.34),{sides:fine?24:18,steps:2}),'Jaw surface');
  const teeth=matte(0xece0c3),black=matte(0x33261e),gold=matte(0xe4ae49),white=matte(0xfff4d5),rim=matte(palette[2]);
  const eyes=[],toothGeo=new THREE.ConeGeometry(.019,.075,6);
  for(const side of [-1,1]){
    ball(head,rim,side*.205,.088,.15,.036,.066,.080);
    const eye=ball(head,gold,side*.226,.090,.158,.028,.053,.058);eye.name='Eye';
    const pupil=ball(head,black,side*.246,.090,.170,.013,.038,.027);pupil.name='Pupil';
    const glint=ball(head,white,side*.257,.108,.186,.006,.012,.010);glint.name='Eye glint';
    eyes.push([eye,.053],[pupil,.038],[glint,.012]);
    ball(head,black,side*.092,.002,.95,.014,.015,.030);
    // Every tooth is rooted on the edge of the jaw it belongs to.
    for(let i=0;i<9;i++){
      const z=.25+i*.085;if(i===4)continue; // distinctive maxillary notch
      const [y,w,h]=ringAt(skullRings,z),size=1.05-.05*i;
      mesh(toothGeo,teeth,side*w*.80,y-h*.60-.022*size,z,size,size,size,head).rotation.x=Math.PI;
      if(i%2===0){const [jy,jw,jh]=ringAt(jawRings,z-.02);mesh(toothGeo,teeth,side*jw*.72,jy+jh*.69+.014,z-.02,.7,.6,.7,jaw);}
    }
  }
  const tail=group(root,'Balancing tail',0,1.91,-1.04);
  const arms=[],legs=[];
  // Limb parts end in domes round the shared pivot, so every
  // joint stays closed and smooth at any bend; the first part starts in the body.
  for(const side of [-1,1]){
    const arm=group(root,'Forelimb',side*.28*build,1.90,.58);
    part(arm,[[-side*.05,.05,.02],[side*.02,-.04,-.02],[side*.07,-.20,-.09],[side*.10,-.35,-.13]],[[.12,.09],[.135,.105],[.098,.085],.072],'Upper arm surface');
    const forearm=group(arm,'Forearm',side*.10,-.35,-.13);
    part(forearm,[[0,0,0],[side*.02,-.035,.12],[side*.045,-.09,.36]],[.072,.070,.044],'Forearm surface');
    const hand=group(forearm,'Hand',side*.045,-.09,.36);
    part(hand,[[0,0,0],[0,-.010,.06],[0,-.022,.12]],[.044,[.040,.066],[.032,.070]],'Wrist and palm');
    for(let k=0;k<4;k++){
      const x=side*(k-1.5)*.038,out=side*(k-1.5)*.016,len=[.16,.21,.18,.085][k],s=k===3?.68:1;
      part(hand,[[x,-.020,.10],[x+out*.6,-.035,.10+len*.55],[x+out,-.075,.10+len]],[.030*s,.026*s,.020*s],'',9);
      claw(hand,[[x+out,-.075,.10+len],[x+out,-.105,.135+len],[x+out,-.150,.135+len]],[.018*s,.013*s,.002]);
    }
    arms.push({arm,forearm,hand,side});
    const leg=group(root,'Hind leg',side*.39,1.84,-.48);
    part(leg,[[-side*.14,.12,-.02],[-side*.01,-.06,.05],[side*.05,-.32,.20],[side*.10,-.56,.34],[side*.12,-.69,.40]],[[.27,.15],[.35,.20],[.29,.19],[.185,.160],.148],'Thigh surface',fine?22:14);
    const shin=group(leg,'Lower leg',side*.12,-.69,.40);
    part(shin,[[0,0,0],[0,-.20,-.17],[0,-.45,-.37],[0,-.66,-.45],[0,-.86,-.39],[0,-1.03,-.26]],[.141,[.148,.136],.102,.080,.072,.082],'Shin surface');
    const foot=group(shin,'Foot',0,-1.03,-.26);
    for(let k=-1;k<=1;k++){
      const x=k*.15,z=k===0?.46:.35;
      part(foot,[[0,0,0],[x*.75,-.030,.16],[x*1.24,-.066,z]],[.082,.066,.050],'',12);
      claw(foot,[[x*1.24,-.062,z],[x*1.27,-.072,z+.085],[x*1.29,-.108,z+.15]],[.042,.030,.003]);
    }
    // The small first toe sits on the inside of the foot, clear of the ground.
    part(foot,[[-side*.03,.05,-.02],[-side*.085,.015,-.02],[-side*.115,-.03,.02]],[.036,.032,.024],'',8);
    claw(foot,[[-side*.115,-.03,.02],[-side*.125,-.055,.045],[-side*.13,-.085,.05]],[.020,.013,.002]);
    legs.push({leg,shin,foot,side});
  }
  const hit=createHitBox(THREE,root,{radius:1.65,y:1.90});
  const actions=createDinosaurActions(['diloCall','display','eat'],sound,2.8);
  let behavior=null;
  function update(dt){
    actions.update(dt);
    const [call,display,eat]=actions.weights,t=actions.phase,u=t*(.90+.10*Math.sin(phase))+phase*1.7,blend=1-Math.max(call,display,eat);
    const walk=(behavior?.walk??0)*blend,rest=(behavior?.rest??0)*blend,stride=behavior?.stride??0,drink=(behavior?.drink??0)*blend;
    const food=Math.max(eat,(behavior?.eat??(feeding?.58*(.5+.5*Math.sin(u*.8)):0))*blend,drink);
    torso.scale.set(1+.027*Math.sin(u*2.0),1+.023*Math.sin(u*2.0),1);
    torso.position.y=1.88+.055*walk*Math.sin(stride*2)-.08*rest;
    neck.position.y=torso.position.y+.12;
    neck.rotation.x=1.05*food-.23*call-.12*display+.045*Math.sin(u*1.45)*blend;
    neck.rotation.y=.13*Math.sin(u*.8)*blend+(behavior?.social??0)*blend+.46*display*Math.sin(t*3)+.18*(behavior?.scan??0)*blend*Math.sin(u*.7);
    head.rotation.x=.10*Math.sin(u*1.4)*blend-.25*call+.14*display-.25*food;
    jaw.rotation.x=.58*call*(.78+.22*Math.sin(t*8))+.26*food*(.5+.5*Math.sin(u*8));
    tail.rotation.y=.14*Math.sin(u*.84)*blend+.14*display*Math.sin(t*3)+.07*walk*Math.sin(stride);
    tail.rotation.x=.035*Math.sin(u*.74)+.09*food;tail.position.y=torso.position.y+.03;
    body.deform(torso,neck,tail);
    for(const {arm,forearm,hand,side} of arms){
      arm.position.y=torso.position.y+.02;arm.rotation.z=side*(.08+.28*display+.03*Math.sin(u*1.8));
      arm.rotation.x=.12*call+.17*walk*Math.sin(stride+side)+.08*food;
      forearm.rotation.x=-.12-.13*display+.10*food;hand.rotation.x=.06+.07*Math.sin(u*1.4)*blend;
    }
    for(const {leg,shin,foot,side} of legs){const swing=Math.sin(stride+(side>0?0:Math.PI)),lift=Math.max(0,swing)*walk;
      leg.position.y=1.84+.20*lift-.035*rest;leg.rotation.x=.32*walk*swing+.045*rest;shin.rotation.x=-.33*lift;foot.rotation.x=.12*lift;}
    const blink=1-.94*Math.max(0,Math.cos(u*1.03))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;update(0);}};
}
