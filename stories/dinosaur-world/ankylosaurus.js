import {createDinosaurActions} from './dinosaur-engine.js';
import {sculpt,curved} from './dinosaur-geometry.js';

// Low, broad ankylosaur with an integrated mosaic of osteoderms. The exact
// armour arrangement and colours are artistic interpretations of incomplete fossils.
function scuteGeometry(THREE,w,h,l,base,tip,seed){
  const points=[],colors=[],indices=[],sides=8;
  const rings=[[0,1],[.22,.94],[.60,.66],[1,.12]];
  for(let r=0;r<rings.length;r++)for(let j=0;j<sides;j++){
    const a=j/sides*Math.PI*2,[y,rad]=rings[r],ir=1+.10*Math.sin(j*2.7+seed);
    points.push(Math.sin(a)*w*rad*ir,y*h,Math.cos(a)*l*rad*ir);
    const c=base.clone().lerp(tip,y*.82).multiplyScalar(.87+.15*Math.sin(j*1.6+seed)+.06*y);colors.push(c.r,c.g,c.b);
    if(r){const i=(r-1)*sides+j,k=(r-1)*sides+(j+1)%sides;indices.push(i,k,i+sides,k,k+sides,i+sides);}
  }
  const last=(rings.length-1)*sides;for(let i=1;i<sides-1;i++)indices.push(last,last+i,last+i+1);
  // Close basal ring; armour roots sit just within the skin surface.
  for(let i=1;i<sides-1;i++)indices.push(0,i+1,i);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function createAnkylosaurus(THREE,scene,kit,sound,options={}){
  const {id='ankylosaurus',position=[0,0,0],yaw=0,scale=1,build=1,armour=1,clubSize=1,phase=0,feeding=false,detail=1,
    palette=[0x827855,0xc0ac81,0x4c5141,0x9b9068,0xc3ad7c]}=options;
  const {mesh,matte}=kit;
  const group=(parent,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
  const root=group(scene,id,...position);root.rotation.y=yaw;root.scale.setScalar(scale);
  const torso=group(root,'Breathing torso',0,1.38,0);
  const [base,bottom,dark,plate,edge]=palette.map(c=>new THREE.Color(c));
  const skinMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const armorMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const surface=(_t,c,i,r)=>base.clone().lerp(c<0?bottom:dark,c<0?-c*.65:c*.32).multiplyScalar(.93+.065*Math.sin(i*3.2+r*1.7)+.04*Math.cos(i*.82+r));
  const solid=(t,j)=>plate.clone().lerp(edge,t*.60).multiplyScalar(.90+.09*Math.sin(j*1.8+t*13));
  const skin=matte(palette[0]),shade=matte(palette[2]),beak=matte(0x514a36),toe=matte(0x6d6251),gold=matte(0xca9d41),black=matte(0x1a2119),white=matte(0xfff5d9);
  const sphere=new THREE.SphereGeometry(1,detail===1?16:12,detail===1?10:8),pebble=new THREE.IcosahedronGeometry(1,0);
  const ball=(p,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,p);
  const make=(p,g,m=skinMat)=>mesh(g,m,0,0,0,1,1,1,p);
  const rings=[[-2.04,.02,.28,.25],[-1.76,.04,.83,.62],[-1.37,.11,1.20,.81],[-.91,.13,1.40,.92],[-.40,.16,1.48,.98],[.14,.15,1.46,.96],[.67,.12,1.35,.89],[1.12,.08,1.10,.76],[1.53,.01,.81,.56],[1.80,-.09,.45,.35]];
  make(torso,sculpt(THREE,rings.map(([z,y,w,h])=>[z,y,w*build,h]),surface,28));
  const shell=group(torso,'Armoured back');
  // Rows of broad keeled osteoderms, small scutes between the larger plates.
  for(let r=1;r<rings.length-1;r++){
    const [z,y,w,h]=rings[r],count=7;
    for(let j=0;j<count;j++){
      const a=(j-3)*.40+(r%2?.10:-.08),x=Math.sin(a)*w*build,py=y+Math.cos(a)*h;
      const width=(.21+.033*Math.cos(a))*armour,length=(.24+.035*Math.sin(r))*armour,height=(.14+.17*Math.abs(Math.sin(a)))*armour;
      const sc=make(shell,scuteGeometry(THREE,width,height,length,plate,edge,r*7+j),armorMat);
      sc.position.set(x*.98,py-.045,z);sc.rotation.z=-a;sc.rotation.y=.10*Math.sin(r+j);
    }
    for(const side of [-1,1]){
      const flank=make(shell,scuteGeometry(THREE,.24,.34*armour,.33,plate,edge,r+11),armorMat);
      flank.position.set(side*w*build*.93,y+.17,z+.13);flank.rotation.z=-side*1.12;flank.rotation.x=.10;
      for(let k=0;k<(detail===1?4:2);k++){
        const a=side*(1.10+k*.22),node=mesh(pebble,shade,Math.sin(a)*w*build*.98,y+Math.cos(a)*h,z-.15,.075,.06,.11,shell);node.rotation.z=-a;
      }
    }
  }
  // Two broad neck half-rings, not stegosaurian upright plates.
  const collar=group(root,'Neck armour',0,1.30,1.42);
  for(let r=0;r<2;r++)for(let j=0;j<5;j++){
    const a=(j-2)*.43,sc=make(collar,scuteGeometry(THREE,.22,.19*armour,.24,plate,edge,r*5+j),armorMat);
    sc.position.set(Math.sin(a)*(.90-r*.13),.53*Math.cos(a),r*.35);sc.rotation.z=-a;
  }
  const tail=group(root,'Tail',0,1.25,-1.85);
  make(tail,curved(THREE,[[0,0,0],[0,-.02,-.37],[0,-.06,-.77],[0,-.10,-1.20],[0,-.14,-1.68],[0,-.15,-2.10],[0,-.15,-2.40]],[.48,.39,.30,.21,.17,.13,.10],(t,j)=>surface(t,Math.cos(j/16*Math.PI*2),j,Math.round(t*9))),skinMat);
  for(let i=0;i<6;i++)for(const side of [-1,1]){
    const s=make(tail,scuteGeometry(THREE,.15-i*.012,.15,.22-i*.012,plate,edge,7+i),armorMat);
    s.position.set(side*(.25-i*.029),.23-i*.026,-.17-i*.30);s.rotation.z=-side*.55;
  }
  // Two broad low lobes, conjoined into a single distinctive bony club.
  const club=group(tail,'Tail club',0,-.16,-2.39);
  const clubRings=[[-.64,0,.05,.05],[-.53,0,.36,.20],[-.29,0,.59,.30],[0,0,.66,.34],[.25,0,.54,.30],[.45,0,.27,.19],[.56,0,.11,.10]];
  make(club,sculpt(THREE,clubRings.map(([z,y,w,h])=>[z*clubSize,y,w*clubSize,h*clubSize]),(t,c,j,r)=>plate.clone().lerp(edge,.40+.24*c).multiplyScalar(.91+.10*Math.sin(j*2.5+r)),24),armorMat);
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const r=make(club,scuteGeometry(THREE,.16,.10,.18,plate,edge,j),armorMat);
    r.position.set(side*(.33-.034*j)*clubSize,.24*clubSize,(j-1)*.28*clubSize);r.rotation.z=-side*.55;
  }
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const leg=group(root,front?'Foreleg':'Hindleg',side*(front?.82:1.03)*build,1.00,front?1.04:-1.25);
    ball(leg,skin,0,.13,0,front?.37:.47,.49,front?.42:.55);
    ball(leg,skin,0,-.32,.025,front?.27:.34,.36,.33);
    ball(leg,shade,0,-.63,.04,.25,.25,.29);
    ball(leg,skin,0,-.86,.12,.34,.14,.40);
    for(let i=-1;i<=1;i++)ball(leg,toe,i*.17,-.87,.36,.085,.09,.14);
    for(let i=0;i<3;i++)mesh(pebble,shade,side*.22,-.20-i*.16,.20,.085,.07,.10,leg);
    legs.push({leg,front});
  }
  const neck=group(root,'Neck and head',0,1.20,1.63);
  const skull=[[-.16,.07,.43,.39],[.06,.07,.65,.41],[.39,.02,.67,.39],[.72,-.07,.54,.31],[1.03,-.13,.39,.22],[1.18,-.16,.31,.17],[1.33,-.17,.08,.082]];
  make(neck,sculpt(THREE,skull,surface,24));
  ball(neck,beak,0,-.17,1.24,.32,.14,.20);
  const jaw=group(neck,'Lower jaw',0,-.27,.46);
  ball(jaw,skin,0,-.045,.43,.41,.105,.50);ball(jaw,beak,0,-.04,.76,.26,.08,.20);
  // Low skull, brow bosses and four small rearward skull horns.
  const eyes=[];
  for(const side of [-1,1]){
    ball(neck,shade,side*.54,.13,.65,.135,.15,.19);
    const eye=ball(neck,gold,side*.641,.14,.68,.046,.083,.095);eye.name='Eye';
    const pupil=ball(neck,black,side*.679,.14,.70,.025,.055,.049);pupil.name='Pupil';
    const glint=ball(neck,white,side*.7,.166,.713,.009,.017,.014);glint.name='Eye glint';eyes.push([eye,.083],[pupil,.055],[glint,.017]);
    ball(neck,shade,side*.29,-.10,1.14,.044,.031,.073);
    make(neck,curved(THREE,[[side*.47,.26,.07],[side*.65,.32,-.04],[side*.84,.37,-.19],[side*.98,.42,-.31]],[.20,.16,.095,.005],solid,12),armorMat);
    make(neck,curved(THREE,[[side*.48,-.11,.13],[side*.67,-.19,.11],[side*.79,-.26,.03]],[.16,.09,.004],solid,10),armorMat);
    for(let i=0;i<3;i++){
      const s=make(neck,scuteGeometry(THREE,.16,.09,.17,plate,edge,i),armorMat);s.position.set(side*(.20+i*.075),.37-i*.035,.18+i*.22);s.rotation.z=-side*.35;
    }
  }
  const actions=createDinosaurActions(['tail','stomp','eat'],sound,2.7);
  let behavior=null,feed=feeding?.5:0;
  function update(dt){
    actions.update(dt);
    const [sweep,stomp,eat]=actions.weights,t=actions.phase+phase,u=t*(.83+.12*Math.sin(phase))+phase*1.3,idle=1-Math.max(sweep,stomp,eat);
    const walk=(behavior?.walk??0)*idle,drink=(behavior?.drink??0)*idle,rest=(behavior?.rest??0)*idle,stride=behavior?.stride??0;
    const forage=behavior?behavior.eat*(.83+.16*Math.sin(u*.65)):feeding?.35+.55*(.5+.5*Math.cos(u*.6)):0;
    feed+=(forage*idle-feed)*(1-Math.exp(-3.6*dt));const chew=Math.max(eat,feed);
    const breath=Math.sin(u*1.5);torso.scale.set(1+.025*breath,1+.022*breath,1+.01*breath);
    torso.position.y=1.38+.034*walk*Math.sin(stride*2)-.10*rest+.045*stomp*Math.sin(t*7);
    torso.rotation.z=.014*idle*Math.sin(u*.8)+.022*walk*Math.sin(stride);
    tail.position.y=1.25-.07*rest;
    tail.rotation.y=.19*idle*Math.sin(u*.94)+.055*idle*Math.sin(u*1.8)+.74*sweep*Math.sin(t*3.2)+.48*(behavior?.tail??0)*idle*Math.sin(t*1.8)+.11*walk*Math.sin(stride);
    tail.rotation.x=.026*idle*Math.sin(u*.7);
    neck.position.y=1.20-.24*drink-.08*rest;
    neck.rotation.x=Math.max(.68*chew,.90*drink)+.10*rest+.065*idle*Math.sin(u*1.25)-.13*(behavior?.weather??0)*idle;
    neck.rotation.y=idle*(1-.65*Math.max(chew,drink))*(.22*Math.sin(u*.69)+.055*Math.sin(u*1.25)+(behavior?.social??0));
    jaw.rotation.x=.24*chew*(.5+.5*Math.sin(t*7))+.07*drink*(.5+.5*Math.sin(t*5));
    for(let i=0;i<legs.length;i++){
      const {leg}=legs[i],swing=Math.sin(stride+((i===0||i===3)?0:Math.PI)),lift=Math.max(0,swing)*walk;
      const shift=i===Math.floor(phase)%4?.06*idle*(.5+.5*Math.cos(u*.8))**8:0;
      leg.position.y=1.00+.12*lift+shift+(i===3?.22*stomp:0);leg.rotation.x=.21*walk*swing-.55*shift-(i===3?.22*stomp:0);
    }
    const blink=1-.9*Math.max(0,Math.cos(u*1.2))**100;for(const [eye,y] of eyes)eye.scale.y=y*blink;
  }
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  update(0);
  return {id,object:root,actions,onTap:()=>actions.tap(),setBehavior(pose){behavior=pose;},update,reset(){actions.reset();behavior=null;feed=feeding?.5:0;update(0);}};
}
