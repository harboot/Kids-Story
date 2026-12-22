import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';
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
  const make=(p,g,m=skin)=>mesh(g,m,0,0,0,1,1,1,p);
  const tone=(t,c,i,r)=>base.clone().lerp(c<0?belly:dark,c<0?-c*.75:c*(.24+.16*Math.sin(t*24+i*.31))).multiplyScalar(.94+.08*Math.sin(i*3.7+r*2.1));
  const tube=(p,points,radii,color=base,n=14)=>make(p,curved(THREE,points,radii,(t,j)=>color.clone().lerp(dark,.11+.10*Math.sin(t*16+j*.8)),n));
  const torso=group(root,'Breathing torso',0,1.88,0);
  const torsoSurface=make(torso,sculpt(THREE,[[-1.42,.035,.18,.21],[-1.12,.04,.38*build,.41],[-.68,.06,.54*build,.54],[-.22,.01,.55*build,.58],[.25,-.01,.46*build,.51],[.59,.045,.36*build,.42],[.83,.09,.27*build,.32],[1.02,.12,.16,.20]],tone,32));
  torsoSurface.name='Torso surface';
  // Small raised skin scales across the flanks, not the armour of an ankylosaur.
  const scuteMat=matte(base.clone().lerp(dark,.30).getHex());const count=Math.floor(64*detail);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,z=-.95+t*1.65,w=(.49-.15*Math.abs((z+.18)/.95))*build,a=(i%2?1:-1)*(.58+.96*((i*7%13)/13));
    const s=.022+.010*(i%3);ball(torso,scuteMat,Math.sin(a)*w,Math.cos(a)*(.51-.12*Math.abs(z)),z,s*.73,s,s*1.12);
  }
  // The neck turns about a buried chest pivot. Its broad root and the skull
  // overlap the neighbouring surfaces throughout feeding and display poses.
  const neck=group(root,'Neck',0,2.00,.66);
  const neckSurface=make(neck,sculpt(THREE,[[-.26,-.005,.23,.25],[-.09,.01,.31,.32],[.12,.075,.29,.30],[.32,.23,.24,.26],[.51,.45,.195,.22],[.73,.64,.17,.19],[.96,.71,.17,.18],[1.06,.70,.15,.16]],tone,28));
  neckSurface.name='Neck surface';
  const head=group(neck,'Head',0,.70,.96);
  const skull=make(head,sculpt(THREE,[[-.23,.02,.16,.18],[-.08,.035,.23,.24],[.15,.035,.24,.23],[.37,.005,.20,.18],[.53,-.045,.15,.115],[.63,-.015,.16,.14],[.84,-.035,.135,.12],[1.025,-.042,.10,.095],[1.10,-.05,.060,.07]],tone,28));
  skull.name='Skull surface';
  const crestShape=new THREE.Shape();
  // Low, elongated paired crests following the skull roof, with thicker
  // roots buried into the brow and a smoothly tapered upper edge.
  crestShape.moveTo(-.13,.105);crestShape.bezierCurveTo(-.12,.23,-.07,.48,.12,.55);
  crestShape.bezierCurveTo(.32,.61,.52,.43,.70,.15);crestShape.lineTo(.53,.095);crestShape.lineTo(.20,.11);crestShape.closePath();
  for(const side of [-1,1]){
    const g=new THREE.ExtrudeGeometry(crestShape,{depth:.065,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.021,bevelThickness:.022,curveSegments:11});
    g.translate(0,0,-.0325);g.rotateY(-Math.PI/2);
    const p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const c=accent.clone().lerp(edge,Math.max(0,(p.getY(i)-.14)/.42)*.74).lerp(dark,.10+.08*Math.sin(p.getZ(i)*22));colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const c=make(head,g);c.name=side<0?'Left cranial crest':'Right cranial crest';c.position.x=side*.116;c.scale.y=crestSize;
  }
  const jaw=group(head,'Lower jaw',0,-.12,.06);
  const jawSurface=make(jaw,sculpt(THREE,[[-.14,-.025,.14,.079],[-.035,-.027,.19,.092],[.20,-.048,.17,.075],[.46,-.047,.13,.057],[.75,-.04,.11,.046],[1.00,-.042,.053,.033]],(t,c)=>base.clone().lerp(belly,c<0?.63:.32),24));
  jawSurface.name='Jaw surface';
  const teeth=matte(0xece0c3),claw=dark,black=matte(0x33261e),gold=matte(0xe4ae49),white=matte(0xfff4d5),rim=matte(palette[2]);
  const eyes=[];
  const toothGeo=new THREE.ConeGeometry(.023,.084,6);
  for(const side of [-1,1]){
    ball(head,rim,side*.223,.071,.14,.042,.065,.082);
    const eye=ball(head,gold,side*.257,.077,.155,.025,.055,.056);eye.name='Eye';
    const pupil=ball(head,black,side*.279,.077,.168,.013,.038,.025);pupil.name='Pupil';
    const glint=ball(head,white,side*.29,.096,.185,.006,.012,.009);glint.name='Eye glint';
    eyes.push([eye,.055],[pupil,.038],[glint,.012]);
    ball(head,black,side*.114,-.036,.865,.017,.018,.043);
    for(let i=0;i<9;i++){
      const z=.23+i*.078;if(i===4)continue; // distinctive maxillary notch
      const x=side*(.177-.086*i/8);
      const t=mesh(toothGeo,teeth,x,-.143,z,1,1,1,head);t.rotation.x=Math.PI;
      if(i%2===0)mesh(toothGeo,teeth,x*.88,.005,z-.045,.8,.7,.8,jaw);
    }
  }
  const tail=group(root,'Balancing tail',0,1.91,-1.04);
  const tailSurface=tube(tail,[[0,0,.16],[0,0,0],[0,-.02,-.43],[0,-.09,-.95],[0,-.13,-1.55],[0,-.10,-2.12],[.025,-.04,-2.62],[.09,.015,-3.13]],[.39,.37,.30,.225,.15,.092,.041,.008],base,24);tailSurface.name='Tail surface';
  const arms=[],legs=[],jointMat=matte(palette[0]);
  for(const side of [-1,1]){
    const arm=group(root,'Forelimb',side*.28*build,1.90,.58);
    ball(arm,jointMat,0,0,0,.18,.17,.18).name='Shoulder joint';
    const upper=tube(arm,[[0,.075,0],[side*.06,-.14,-.10],[side*.10,-.35,-.13]],[.15,.12,.09],base,16);upper.name='Upper arm surface';
    const forearm=group(arm,'Forearm',side*.10,-.35,-.13);
    ball(forearm,jointMat,0,0,0,.095,.095,.093).name='Elbow joint';
    const lower=tube(forearm,[[0,0,0],[side*.025,-.055,.14],[side*.045,-.09,.36]],[.09,.073,.05],base,14);lower.name='Forearm surface';
    const hand=group(forearm,'Hand',side*.045,-.09,.36);
    ball(hand,jointMat,0,-.018,.04,.087,.065,.11).name='Wrist and palm';
    for(let k=0;k<4;k++){
      const x=side*(k-1.5)*.04,len=[.18,.23,.19,.095][k],s=k===3?.62:1;
      tube(hand,[[x,-.01,.08],[x+side*(k-1.5)*.01,-.045,.08+len*.65],[x+side*(k-1.5)*.016,-.083,.08+len]],[.036*s,.026*s,.016*s],base,9);
      tube(hand,[[x+side*(k-1.5)*.016,-.083,.08+len],[x+side*(k-1.5)*.016,-.116,.115+len],[x+side*(k-1.5)*.016,-.158,.11+len]],[.020*s,.014*s,.002],claw,8);
    }
    arms.push({arm,forearm,hand,side});
    const leg=group(root,'Hind leg',side*.39,1.84,-.48);
    tube(leg,[[0,.13,0],[side*.045,-.12,.13],[side*.08,-.35,.30],[side*.12,-.69,.40]],[.32,.31,.26,.16],base,24);
    const shin=group(leg,'Lower leg',side*.12,-.69,.40);
    ball(shin,jointMat,0,0,0,.172,.178,.17).name='Knee joint';
    tube(shin,[[0,0,0],[0,-.43,-.40],[0,-.74,-.46],[0,-1.03,-.26]],[.16,.105,.085,.084],base,16);
    const foot=group(shin,'Foot',0,-1.03,-.26);
    ball(foot,jointMat,0,0,0,.103,.103,.12);
    for(let k=-1;k<=1;k++){
      const x=k*.15,z=k===0?.46:.35;
      tube(foot,[[0,0,0],[x,-.025,.19],[x*1.24,-.045,z]],[.093,.065,.042],base,12);
      tube(foot,[[x*1.24,-.045,z],[x*1.25,-.065,z+.07],[x*1.26,-.078,z+.14]],[.047,.037,.003],claw,10);
    }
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
    neck.rotation.y=.13*Math.sin(u*.8)*blend+(behavior?.social??0)*blend+.46*display*Math.sin(t*3);
    head.rotation.x=.10*Math.sin(u*1.4)*blend-.25*call+.14*display-.25*food;
    jaw.rotation.x=.58*call*(.78+.22*Math.sin(t*8))+.26*food*(.5+.5*Math.sin(u*8));
    tail.rotation.y=.14*Math.sin(u*.84)*blend+.14*display*Math.sin(t*3)+.07*walk*Math.sin(stride);
    tail.rotation.x=.035*Math.sin(u*.74)+.09*food;tail.position.y=torso.position.y+.03;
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
