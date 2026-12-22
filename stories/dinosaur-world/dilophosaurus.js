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
  make(torso,sculpt(THREE,[[-1.42,.03,.16,.20],[-1.12,.02,.39*build,.43],[-.68,.02,.57*build,.62],[-.22,-.02,.60*build,.66],[.25,-.03,.53*build,.58],[.69,.04,.39*build,.45],[.98,.12,.27,.33],[1.12,.18,.20,.24]],tone,28));
  // Small raised skin scales across the flanks, not the armour of an ankylosaur.
  const scuteMat=matte(palette[2]);const count=Math.floor(42*detail);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,z=-.95+t*1.65,w=.54-.19*Math.abs((z+.18)/.95),a=(i%2?1:-1)*(.58+.96*((i*7%13)/13));
    const s=.035+.019*(i%3);ball(torso,scuteMat,Math.sin(a)*w,Math.cos(a)*(.57-.13*Math.abs(z)),z,s*.73,s,s*1.12);
  }
  const neck=group(root,'Neck',0,2.02,.82);
  make(neck,sculpt(THREE,[[0,0,.29,.31],[.21,.12,.27,.29],[.39,.32,.20,.24],[.52,.56,.15,.19],[.73,.73,.14,.16],[.91,.75,.16,.17]],tone,23));
  const head=group(neck,'Head',0,.73,.87);
  make(head,sculpt(THREE,[[-.21,.00,.13,.18],[-.07,.035,.23,.25],[.16,.025,.25,.23],[.39,-.025,.20,.17],[.54,-.073,.145,.09],[.63,-.032,.15,.13],[.85,-.06,.13,.12],[1.03,-.07,.07,.08]],tone,26));
  const crestShape=new THREE.Shape();
  crestShape.moveTo(-.18,.13);crestShape.bezierCurveTo(-.19,.33,-.13,.67,.06,.75);
  crestShape.bezierCurveTo(.27,.88,.51,.54,.63,.19);crestShape.lineTo(.38,.15);crestShape.closePath();
  for(const side of [-1,1]){
    const g=new THREE.ExtrudeGeometry(crestShape,{depth:.045,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.021,bevelThickness:.022,curveSegments:11});
    g.translate(0,0,-.0225);g.rotateY(-Math.PI/2);
    const p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const c=accent.clone().lerp(edge,Math.max(0,(p.getY(i)-.20)/.56)*.74).lerp(dark,.10+.08*Math.sin(p.getZ(i)*22));colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const c=make(head,g);c.name=side<0?'Left cranial crest':'Right cranial crest';c.position.x=side*.145;c.scale.y=crestSize;
  }
  const jaw=group(head,'Lower jaw',0,-.14,.08);
  make(jaw,sculpt(THREE,[[0,-.035,.16,.064],[.22,-.045,.18,.075],[.47,-.045,.13,.054],[.72,-.052,.11,.048],[.91,-.047,.045,.025]],()=>belly.clone(),20));
  const teeth=matte(0xece0c3),claw=dark,black=matte(0x33261e),gold=matte(0xe4ae49),white=matte(0xfff4d5),rim=matte(palette[2]);
  const eyes=[];
  const toothGeo=new THREE.ConeGeometry(.023,.084,6);
  for(const side of [-1,1]){
    ball(head,rim,side*.223,.071,.14,.048,.078,.091);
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
  const tail=group(root,'Balancing tail',0,1.91,-1.12);
  tube(tail,[[0,0,0],[0,-.02,-.43],[0,-.09,-.95],[0,-.13,-1.55],[0,-.10,-2.12],[.025,-.04,-2.62],[.09,.015,-3.13]],[.37,.30,.225,.15,.092,.041,.008],base,22);
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=group(root,'Forelimb',side*.33,1.86,.72);
    tube(arm,[[0,0,0],[side*.09,-.27,-.13],[side*.12,-.44,-.06],[side*.15,-.48,.23]],[.16,.12,.082,.065]);
    for(let k=0;k<4;k++){
      const s=k===3?.64:1,x=side*(.095+k*.038);
      tube(arm,[[x,-.48,.20],[x,-.51,.34*s],[x,-.57,.42*s]],[.044*s,.029*s,.017*s],base,9);
      tube(arm,[[x,-.57,.42*s],[x,-.60,.46*s],[x,-.66,.47*s]],[.026*s,.023*s,.003],claw,8);
    }
    arms.push({arm,side});
    const leg=group(root,'Hind leg',side*.39,1.84,-.48);
    tube(leg,[[0,.04,0],[side*.08,-.35,.30],[side*.12,-.69,.40]],[.34,.27,.16],base,22);
    const shin=group(leg,'Lower leg',side*.12,-.69,.40);
    tube(shin,[[0,0,0],[0,-.43,-.40],[0,-.74,-.46],[0,-1.03,-.26]],[.16,.105,.085,.084],base,16);
    const foot=group(shin,'Foot',0,-1.03,-.26);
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
    neck.position.y=2.02-.12*rest-.48*food;
    neck.rotation.x=.97*food-.23*call-.12*display+.045*Math.sin(u*1.45)*blend;
    neck.rotation.y=.13*Math.sin(u*.8)*blend+(behavior?.social??0)*blend+.46*display*Math.sin(t*3);
    head.rotation.x=.10*Math.sin(u*1.4)*blend-.25*call+.14*display;
    jaw.rotation.x=.58*call*(.78+.22*Math.sin(t*8))+.26*food*(.5+.5*Math.sin(u*8));
    tail.rotation.y=.14*Math.sin(u*.84)*blend+.14*display*Math.sin(t*3)+.07*walk*Math.sin(stride);
    tail.rotation.x=.035*Math.sin(u*.74)+.09*food;tail.position.y=1.91-.08*rest;
    for(const {arm,side} of arms){arm.rotation.z=side*(.05+.28*display+.03*Math.sin(u*1.8));arm.rotation.x=.12*call+.17*walk*Math.sin(stride+side);}
    for(const {leg,shin,foot,side} of legs){const swing=Math.sin(stride+(side>0?0:Math.PI)),lift=Math.max(0,swing)*walk;
      leg.position.y=1.84+.20*lift-.035*rest;leg.rotation.x=.32*walk*swing+.045*rest;shin.rotation.x=-.33*lift;foot.rotation.x=.12*lift;}
    const blink=1-.94*Math.max(0,Math.cos(u*1.03))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh&&o!==hit){o.castShadow=true;o.receiveShadow=true;}});
  update(0);return {id,object:root,hit,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;update(0);}};
}
