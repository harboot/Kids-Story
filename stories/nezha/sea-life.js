import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';
import { smooth } from '../../core/story-timeline.js';
import { aimUp,joinColored,leafGeometry,loftZ,scallopGeometry,taperTube } from './shapes.js';

// Everything alive in the Dragon Palace: shrimp and crab guards, fish, the old turtle,
// giant clams, coral gardens and jellyfish. All of them move by themselves.
const TAU=Math.PI*2;

// A reaction weight that eases in and out, with phase clocks that never jump.
function lively({id,object,hit,sound,cue,duration=2.4,variations=1,pose,onStart=()=>{}}){
  let time=0,amount=0,target=0,variation=0;
  const weights=Array(variations).fill(0);
  const reaction=createTapReaction({duration,variations,apply(t,v){target=pulse(t)**.7;variation=v;},rest(){target=0;}});
  return {id,object,hit,get busy(){return reaction.active||amount>.02;},
    onTap(){reaction.trigger();sound(cue);onStart(variation);},
    update(dt){
      time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*7);
      for(let i=0;i<variations;i++)weights[i]+=((i===variation?target:0)-weights[i])*Math.min(1,dt*7);
      pose(time,amount,weights,dt);
    },
    reset(){time=amount=target=variation=0;weights.fill(0);reaction.reset();pose(0,0,weights,0);}};
}

/** A palace halberd: red pole, crescent blade, gold collar and a tassel. */
function createHalberd(THREE,kit,parent,tall){
  const object=addGroup(THREE,parent,'Palace halberd'),{mesh,round,matte}=kit;
  const steel=matte(0xd5e6ea),gold=matte(0xf0bd4c),red=matte(0xb8313a);
  mesh(new THREE.CylinderGeometry(.026,.030,tall,8),red,0,tall*.5,0,1,1,1,object);
  mesh(new THREE.CylinderGeometry(.050,.042,.10,8),gold,0,tall-.02,0,1,1,1,object);
  mesh(new THREE.ConeGeometry(.058,.30,4),steel,0,tall+.18,0,1,1,.45,object);
  mesh(taperTube(THREE,[[.03,tall+.02,0],[.17,tall+.05,0],[.22,tall+.17,0],[.15,tall+.29,0]],u=>.012+.030*Math.sin(Math.PI*u),{segments:9,sides:5}),steel,0,0,0,1,1,1,object);
  mesh(taperTube(THREE,[[0,tall-.06,0],[-.07,tall-.14,.02],[-.075,tall-.32,.02]],u=>.024*(1-.55*u),{segments:6,sides:6}),matte(0xe5533f),0,0,0,1,1,1,object);
  mesh(round,gold,0,.02,0,.045,.045,.045,object);
  return object;
}

/** A shrimp guard: jointed coral shell curled upright, lacquered armor and a halberd. */
export function createShrimpGuard(THREE,kit,parent,{id,x,z,yaw=0,flip=1,sound}){
  const object=addGroup(THREE,parent,'Royal shrimp guard',x,0,z,yaw),body=addGroup(THREE,object,'Shrimp motion');
  object.scale.setScalar(1.06);
  const {mesh,round,matte}=kit,leaf=leafGeometry(THREE);
  const shell=matte(0xf07a5a),shade=matte(0xd65a46),cream=matte(0xffd9b8),gold=matte(0xf0bd4c),navy=matte(0x2f5a87),teal=matte(0x3f97a3),dark=matte(0x26303a),ivory=matte(0xfffaf0);
  const tuft=(target,material,at,direction,long,wide,thin)=>aimUp(THREE,mesh(leaf,material,...at,wide,long,thin,target),direction);
  // Legs of three pairs carry the curled body; the abdomen sweeps back and up behind.
  for(const s of [-1,1])for(let i=0;i<2;i++){
    mesh(taperTube(THREE,[[s*.09,.56,.02-i*.16],[s*.17,.30,.06-i*.18],[s*.15,.03,.05-i*.18]],u=>.045-.018*u,{segments:6,sides:6}),shade,0,0,0,1,1,1,body);
    mesh(round,shell,s*.15,.035,.09-i*.18,.060,.038,.090,body);
  }
  // Overlapping abdomen links, each one jointed to the last.
  const links=[];let part=addGroup(THREE,body,'Shrimp abdomen',0,.60,-.10);
  for(let i=0;i<6;i++){
    const next=i?addGroup(THREE,part,'Shrimp abdomen link '+i,0,0,-.125):part,r=.185-.021*i;
    mesh(round,i%2?shade:shell,0,0,-.055,r,r*.98,.115,next);
    mesh(new THREE.TorusGeometry(r*.90,.016,6,14),cream,0,0,-.105,1,1,1,next);
    if(i<4)for(const s of [-1,1])tuft(next,cream,[s*r*.45,-r*.70,-.05],[s*.3,-1,-.25],.13,.05,.025);
    links.push(next);part=next;
  }
  const fan=addGroup(THREE,part,'Shrimp tail fan',0,0,-.13);
  for(let i=-2;i<=2;i++)tuft(fan,i%2?shell:shade,[0,0,0],[i*.42,.05,-1],.34-.035*Math.abs(i),.14,.040);
  // Upright chest with a lamellar breastplate, belt and shoulder guards.
  const chest=addGroup(THREE,body,'Shrimp chest',0,.62,0);
  mesh(round,shell,0,.10,0,.215,.26,.205,chest);mesh(round,cream,0,.08,.075,.155,.21,.150,chest);
  mesh(round,shell,0,.34,.010,.195,.18,.185,chest);
  for(let row=0;row<4;row++)for(let i=-2;i<=2;i++)mesh(round,row%2?teal:navy,Math.sin(i*.42)*.215,.35-row*.095,Math.cos(i*.42)*.205,.058,.060,.022,chest).rotation.y=i*.42;
  mesh(new THREE.TorusGeometry(.200,.030,6,18),gold,0,.02,0,1,1,1,chest).rotation.x=Math.PI/2;
  mesh(round,gold,0,.02,.215,.055,.050,.025,chest);
  for(const s of [-1,1])for(let i=0;i<2;i++)tuft(chest,i?teal:navy,[s*.15,.43-i*.05,0],[s*1,-.25-i*.45,0],.20,.21,.12);
  // Head with stalk eyes, a horn, gold helmet and long antennae.
  const head=addGroup(THREE,chest,'Shrimp head',0,.55,.02);
  mesh(round,shell,0,.05,.02,.175,.175,.200,head);
  mesh(loftZ([[0,.13,.11,0],[.16,.09,.075,-.01],[.30,.035,.03,-.01]],8),shell,0,.02,.12,1,1,1,head);
  tuft(head,shade,[0,.13,.13],[0,.42,1],.30,.055,.045);
  mesh(taperTube(THREE,[[-.045,-.045,.235],[0,-.062,.262],[.045,-.045,.235]],()=>.010,{segments:6,sides:5}),dark,0,0,0,1,1,1,head);
  const eyes=[-1,1].map(s=>{
    const eye=addGroup(THREE,head,'Shrimp eye',s*.115,.105,.125);
    mesh(taperTube(THREE,[[0,-.03,-.03],[s*.03,.05,.02]],()=>.024),shade,0,0,0,1,1,1,eye);
    mesh(round,ivory,s*.035,.070,.030,.066,.072,.060,eye);mesh(round,dark,s*.038,.072,.076,.036,.044,.022,eye);mesh(round,ivory,s*.030,.088,.094,.012,.012,.008,eye);
    return eye;
  });
  const helmet=addGroup(THREE,head,'Shrimp helmet',0,.13,-.015);
  mesh(new THREE.SphereGeometry(.185,12,7,0,TAU,0,Math.PI*.5),navy,0,0,0,1,1,1,helmet);
  mesh(new THREE.TorusGeometry(.184,.020,6,20),gold,0,.005,0,1,1,1,helmet).rotation.x=Math.PI/2;
  mesh(round,gold,0,.190,0,.040,.050,.040,helmet);tuft(helmet,matte(0xe5533f),[0,.21,0],[0,1,-.35],.19,.095,.08);
  const feelers=[-1,1].map(s=>{
    const feeler=addGroup(THREE,head,'Shrimp antenna',s*.055,.060,.205);
    mesh(taperTube(THREE,[[0,0,0],[s*.13,.17,.14],[s*.31,.24,.02],[s*.46,.17,-.24]],u=>.013*(1-.70*u),{segments:12,sides:5}),shade,0,0,0,1,1,1,feeler);
    return {feeler,s};
  });
  // Arms with small pincers; one holds the halberd upright.
  const arms=[-1,1].map(s=>{
    const arm=addGroup(THREE,chest,'Shrimp arm',s*.175,.30,.045);
    mesh(round,shell,0,0,0,.070,.070,.070,arm);
    mesh(taperTube(THREE,[[0,0,0],[s*.11,-.12,.05],[s*.12,-.16,.19]],u=>.050-.012*u,{segments:7,sides:7}),shell,0,0,0,1,1,1,arm);
    const hand=addGroup(THREE,arm,'Shrimp pincer',s*.12,-.16,.20);
    mesh(round,shade,0,0,.02,.055,.050,.065,hand);
    for(const k of [-1,1])tuft(hand,shell,[0,k*.014,.045],[0,k*.38,1],.12,.050,.040);
    return {arm,hand,s};
  });
  const armed=arms.find(({s})=>s===flip),free=arms.find(({s})=>s!==flip);
  const halberd=createHalberd(THREE,kit,armed.hand,1.30);halberd.position.set(0,-.74,.045);
  return lively({id,object,hit:createHitBox(THREE,object,{radius:.72,y:.95}),sound,cue:'shrimp',duration:2.5,variations:2,pose(t,a,[salute,wobble]){
    // Salutes with a hop, or shakes until the helmet slides over the eyes.
    body.position.y=.012*Math.sin(t*2)+.28*salute*Math.sin(t*4.4)**2;
    body.rotation.set(.05*Math.sin(t*1.3)-.08*salute,.12*Math.sin(t*.7),.16*wobble*Math.sin(t*6));
    chest.rotation.y=.10*Math.sin(t*.9);head.rotation.set(.05*Math.sin(t*1.5),.26*Math.sin(t*.65+x),.10*wobble*Math.sin(t*6-1));
    links.forEach((link,i)=>{link.rotation.x=(i?.16:.30)+.05*Math.sin(t*1.6-i*.6)-(i?.13:0)*a*(.5+.5*Math.sin(t*5-i*.5));});
    fan.rotation.x=.12*Math.sin(t*1.8);fan.scale.x=1+.35*a;
    helmet.position.y=.13-.075*wobble;helmet.rotation.set(.30*wobble,0,.12*wobble*Math.sin(t*6-2));
    feelers.forEach(({feeler,s})=>feeler.rotation.set(.12*Math.sin(t*1.9+s)+.22*a*Math.sin(t*5+s),s*(.10*Math.sin(t*1.4)+.18*a),0));
    for(const eye of eyes)eye.scale.y=1+.22*wobble;
    armed.arm.rotation.set(.04*Math.sin(t*1.4),0,flip*.18*wobble);
    free.arm.rotation.set(-.06*Math.sin(t*1.4)-1.45*salute,0,-flip*(.10+.55*salute+.45*wobble*Math.sin(t*5)));
  }});
}

/** A crab guard: broad shell with a palace crest, eight jointed legs and snapping claws. */
export function createCrabGuard(THREE,kit,parent,{id,x,z,yaw=0,color=0xd9493c,range=.55,phase=0,sound}){
  const object=addGroup(THREE,parent,'Royal crab guard',x,0,z,yaw),body=addGroup(THREE,object,'Crab motion',0,.62,0);
  const {mesh,round,matte}=kit,leaf=leafGeometry(THREE);
  const red=matte(color),light=matte(0xf28a5c),shade=matte(0xb23a35),cream=matte(0xffdfbd),gold=matte(0xf0bd4c),navy=matte(0x2f5a87),dark=matte(0x26303a),ivory=matte(0xfffaf0);
  const tuft=(target,material,at,direction,long,wide,thin)=>aimUp(THREE,mesh(leaf,material,...at,wide,long,thin,target),direction);
  mesh(new THREE.SphereGeometry(1,14,8),red,0,0,0,.60,.36,.46,body);
  mesh(new THREE.SphereGeometry(1,14,7),cream,0,-.075,.035,.54,.29,.43,body);
  // Shell spines, bumps and the gold palace crest.
  for(let i=0;i<9;i++){const a=(i/8-.5)*3.7;tuft(body,light,[Math.sin(a)*.56,.04,-Math.cos(a)*.42],[Math.sin(a),.30,-Math.cos(a)],.15,.10,.09);}
  for(const [bx,bz] of [[-.30,.04],[.30,.04],[-.18,-.22],[.18,-.22],[0,-.06]])mesh(round,light,bx,.315-.35*(bx*bx+bz*bz),bz,.085,.040,.085,body);
  const helm=addGroup(THREE,body,'Crab captain hat',0,.33,-.02);
  mesh(new THREE.CylinderGeometry(.13,.235,.15,10),navy,0,.045,0,1,1,1,helm);mesh(new THREE.TorusGeometry(.225,.026,6,20),gold,0,-.02,0,1,1,1,helm).rotation.x=Math.PI/2;
  mesh(round,gold,0,.145,0,.062,.062,.062,helm);tuft(helm,matte(0x63c0ee),[0,.17,0],[0,1,-.25],.22,.12,.09);
  mesh(round,matte(0xfdfaf0),0,.045,.195,.045,.045,.030,helm);
  // Smile, cheeks and tall eyes.
  mesh(taperTube(THREE,[[-.15,-.045,.420],[-.075,-.100,.446],[.075,-.100,.446],[.15,-.045,.420]],()=>.016,{segments:10,sides:6}),dark,0,0,0,1,1,1,body);
  const eyes=[-1,1].map(s=>{
    mesh(round,light,s*.27,-.02,.385,.060,.040,.030,body);
    const eye=addGroup(THREE,body,'Crab eye stalk',s*.17,.20,.31);
    mesh(taperTube(THREE,[[0,-.05,-.02],[s*.02,.10,.02],[s*.03,.20,.035]],()=>.042,{segments:5,sides:7}),red,0,0,0,1,1,1,eye);
    mesh(round,ivory,s*.03,.255,.045,.100,.108,.088,eye);mesh(round,dark,s*.024,.258,.117,.054,.064,.030,eye);mesh(round,ivory,s*.008,.285,.142,.018,.018,.010,eye);
    return {eye,s};
  });
  const legs=[];
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const leg=addGroup(THREE,body,'Crab walking leg',s*(.44-.03*Math.abs(i-1.5)),-.10,.22-i*.17,-s*(i-1.5)*.24);
    mesh(round,red,0,0,0,.085,.085,.085,leg);
    mesh(taperTube(THREE,[[0,0,0],[s*.20,.13,0],[s*.33,-.12,0],[s*.38,-.50,0]],u=>.066-.046*u,{segments:10,sides:6}),i%2?red:shade,0,0,0,1,1,1,leg);
    mesh(round,light,s*.255,.075,0,.062,.050,.056,leg);
    legs.push({leg,s,i});
  }
  const claws=[-1,1].map(s=>{
    const arm=addGroup(THREE,body,'Crab claw arm',s*.44,.02,.24);
    mesh(round,red,0,0,0,.11,.11,.11,arm);
    mesh(taperTube(THREE,[[0,0,0],[s*.17,.02,.10],[s*.20,.14,.23]],()=>.080,{segments:7,sides:7}),shade,0,0,0,1,1,1,arm);
    const claw=addGroup(THREE,arm,'Crab great claw',s*.20,.16,.25);
    mesh(round,red,0,.09,.02,.155,.195,.125,claw);mesh(new THREE.TorusGeometry(.098,.022,6,14),gold,0,-.045,0,1,1,1,claw).rotation.x=Math.PI/2;
    mesh(taperTube(THREE,[[-s*.05,.18,.01],[-s*.125,.31,.02],[-s*.06,.43,.03]],u=>.085*(1-.82*u),{segments:7,sides:7}),red,0,0,0,1,1,1,claw);
    const jaw=addGroup(THREE,claw,'Crab claw finger',s*.065,.18,.02);
    mesh(taperTube(THREE,[[0,-.02,0],[s*.075,.12,.01],[-s*.015,.245,.02]],u=>.072*(1-.82*u),{segments:7,sides:7}),light,0,0,0,1,1,1,jaw);
    return {arm,claw,jaw,s};
  });
  let step=phase,walk=0;
  const guard=lively({id,object,hit:createHitBox(THREE,object,{radius:.82,y:.75}),sound,cue:'crab',duration:2.6,variations:2,pose(t,a,[dance,drum],dt){
    // Patrols sideways; a tap makes him dance with snapping claws or drum on his shell.
    walk+=dt*(1-a);step+=dt*(3.2+3*a);
    const shift=range*Math.sin(walk*.62+phase)+.34*dance*Math.sin(t*3.6);
    object.position.set(x+Math.cos(yaw)*shift,0,z-Math.sin(yaw)*shift);
    body.position.y=.62+.022*Math.sin(step*2)+.17*dance*Math.sin(t*5.2)**2;
    body.rotation.set(.03*Math.sin(t*1.4)-.12*drum,0,.05*Math.sin(t*1.7)+.20*dance*Math.sin(t*3.6));
    for(const {leg,s,i} of legs)leg.rotation.set(0,-s*(i-1.5)*.24+.15*Math.sin(step*2+i*1.7+(s>0?1:0)),s*(.07*Math.cos(step*2+i*1.7)-.10*a));
    for(const {arm,claw,jaw,s} of claws){
      arm.rotation.set(-.10*Math.sin(t*1.5+s)-.65*dance,0,s*(.05*Math.sin(t*1.3)+.35*dance)-s*.30*drum*Math.sin(t*6));
      claw.rotation.z=-s*(.10+.75*drum*(.5+.5*Math.sin(t*6)));
      jaw.rotation.z=-s*(.10+.08*Math.sin(t*2+s)+.42*a*(.5+.5*Math.sin(t*6.5+s)));
    }
    for(const {eye,s} of eyes)eye.rotation.set(.07*Math.sin(t*1.6),0,s*(.05*Math.sin(t*1.2)-.18*a*Math.sin(t*5)));
    helm.position.y=.33+.13*a*Math.sin(t*5.2)**2;helm.rotation.y=.8*dance*Math.sin(t*2);
  }});
  return {...guard,get busy(){return guard.busy;},reset(){walk=0;step=phase;guard.reset();}};
}

// --- fish -------------------------------------------------------------------
/** Vertex-coloured fish shapes, one draw call per kind. Local +Z is forward, about one unit long. */
export function fishGeometry(THREE,kind='reef'){
  const leaf=leafGeometry(THREE,3),ball=new THREE.IcosahedronGeometry(1,0),tall=kind==='angel',slim=kind==='silver';
  const deep=tall?.36:slim?.13:.21,wide=slim?.075:.105,parts=[];
  const fin=(at,dir,long,breadth,paint)=>parts.push([leaf,paint,g=>{
    const turn=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...dir).normalize());
    // Fins are thin across the fish (x) and broad along it.
    g.applyMatrix4(new THREE.Matrix4().makeScale(.035,long,breadth)).applyQuaternion(turn).translate(...at);
  }]);
  parts.push([loftZ([[-.34,.020,.035],[-.20,wide*.62,deep*.55],[0,wide,deep],[.18,wide*.96,deep*.88],[.33,wide*.66,deep*.52],[.44,.022,.045]],8),0xffffff]);
  if(!slim)for(const at of tall?[-.12,.10,.26]:[-.10,.17])parts.push([new THREE.CylinderGeometry(1,1,.055,7).rotateX(Math.PI/2),tall?0x35506b:0xfff3cf,g=>g.scale(wide*(1-Math.abs(at-.04)*1.1)+.007,deep*(1-Math.abs(at-.04)*1.15)+.007,1).translate(0,0,at)]);
  fin([0,0,-.30],[0,.75,-1],.30,tall?.17:.13,0xffd98a);fin([0,0,-.30],[0,-.75,-1],.30,tall?.17:.13,0xffd98a);
  fin([0,deep*.72,.10],[0,1,tall?-1.0:-1.3],tall?.62:.24,tall?.24:.22,0xffe6ae);
  fin([0,-deep*.72,.06],[0,-1,tall?-1.1:-1.3],tall?.55:.18,.18,0xffe6ae);
  for(const s of [-1,1]){
    parts.push([leaf,0xffe6ae,g=>g.scale(.09,.19,.03).rotateZ(-s*2.0).translate(s*wide*.75,-.03,.13)]);
    parts.push([ball,0xffffff,g=>g.scale(.022,.042,.042).translate(s*wide*.74,deep*.22,.30)],[ball,0x1c2733,g=>g.scale(.022,.026,.026).translate(s*(wide*.74+.012),deep*.22,.308)]);
  }
  return joinColored(THREE,parts);
}

/** Schools that swim by themselves in wide rings (one InstancedMesh per school). */
export function createSchools(THREE,parent,schools){
  const object=addGroup(THREE,parent,'Swimming fish'),ink=new THREE.Color();
  const matrix=new THREE.Matrix4(),turn=new THREE.Quaternion(),euler=new THREE.Euler(0,0,0,'YXZ'),at=new THREE.Vector3(),size=new THREE.Vector3();
  const groups=schools.map(({kind,count,center,radius,height,speed,scale,colors},index)=>{
    const mesh=new THREE.InstancedMesh(fishGeometry(THREE,kind),new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),count);
    mesh.name='School of '+kind+' fish '+index;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.raycast=()=>{};
    const fish=Array.from({length:count},(_,i)=>{
      mesh.setColorAt(i,ink.set(colors[i%colors.length]));
      const hash=n=>{const v=Math.sin((i+1)*12.9898+(index+1)*78.233+n*37.719)*43758.5453;return v-Math.floor(v);};
      return {a:-i/count*Math.PI*1.15+hash(1)*.24,r:(hash(2)-.5)*2.2,y:(hash(3)-.5)*1.7,s:scale*(.75+hash(4)*.5),p:hash(5)*TAU};
    });
    object.add(mesh);return {mesh,fish,center,radius,height,speed};
  });
  let time=0;
  function pose(){
    for(const {mesh,fish,center,radius,height,speed} of groups){
      fish.forEach((f,i)=>{
        const a=f.a+time*speed,r=radius+f.r+.5*Math.sin(a*3),wag=Math.sin(time*7+f.p);
        at.set(center[0]+Math.sin(a)*r,height+f.y+.35*Math.sin(a*2+f.p),center[1]+Math.cos(a)*r);
        // Heading along the ring, with a small body wag and a lean into the turn.
        euler.set(-.10*Math.cos(a*2+f.p),a+Math.sign(speed)*Math.PI/2+.17*wag,-.14*Math.sign(speed));
        mesh.setMatrixAt(i,matrix.compose(at,turn.setFromEuler(euler),size.setScalar(f.s)));
      });
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
  pose();
  return {object,update(dt){time+=dt;pose();},reset(){time=0;pose();}};
}

/** A tappable family of large reef fish with beating tails; a tap makes them loop. */
export function createReefFish(THREE,kit,parent,{id,x,y,z,radius=1.0,kind='reef',colors,sound,burst=()=>{}}){
  const object=addGroup(THREE,parent,'Reef fish family',x,y,z),geometry=fishGeometry(THREE,kind);
  const fish=colors.map((color,i)=>{
    const root=addGroup(THREE,object,'Reef fish '+i),body=addGroup(THREE,root,'Reef fish body');
    const item=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,color,flatShading:true}));
    item.name='Reef fish shape';body.add(item);
    root.scale.setScalar(i?.72+.10*(i%2):1.05);
    return {root,body,phase:i*TAU/colors.length};
  });
  let swim=0;
  const family=lively({id,object,hit:createHitBox(THREE,object,{radius:1.1}),sound,cue:'fish',duration:2.6,onStart:()=>burst([object.position.x,object.position.y,object.position.z]),pose(t,a,_,dt){
    swim+=dt*(.62+1.5*a);
    fish.forEach(({root,body,phase},i)=>{
      const p=swim+phase,r=radius*(1+.35*a);
      root.position.set(Math.sin(p)*r,.24*Math.sin(p*2+i)+.45*a*Math.sin(p*3),Math.cos(p)*r);
      root.rotation.y=p+Math.PI/2+.16*Math.sin(t*6+i*1.4);
      body.rotation.set(-.12*Math.cos(p*2+i),0,-.18-.35*a);
    });
  }});
  return {...family,get busy(){return family.busy;},reset(){swim=0;family.reset();}};
}

/** The old palace turtle: a domed, plated shell and four rowing flippers. */
export function createPalaceTurtle(THREE,kit,parent,{center=[0,0],radius=6,height=2.8,speed=.16,start=0,sound,burst=()=>{}}){
  const object=addGroup(THREE,parent,'Old sea turtle');object.scale.setScalar(.94);const body=addGroup(THREE,object,'Turtle body');
  const {mesh,round,matte}=kit,leaf=leafGeometry(THREE);
  const shell=matte(0x4f7f56),plate=matte(0x7fae67),edge=matte(0xc8a95c),skin=matte(0x9dbb8a),belly=matte(0xefe0b0),dark=matte(0x26332c),ivory=matte(0xfffaf0),moss=matte(0x3f9a78);
  mesh(new THREE.SphereGeometry(1,16,7,0,TAU,0,Math.PI/2),shell,0,0,0,.60,.40,.72,body);
  mesh(new THREE.SphereGeometry(1,16,5,0,TAU,Math.PI/2,Math.PI/2),belly,0,0,0,.56,.17,.68,body);
  const onShell=(a,q)=>[Math.sin(a)*Math.sin(q)*.60,Math.cos(q)*.40,Math.cos(a)*Math.sin(q)*.72];
  const put=(a,q,size)=>{const p=onShell(a,q);aimUp(THREE,mesh(new THREE.CylinderGeometry(.72,1,.35,6),plate,...p,size,.12,size,body),[p[0]/.36,p[1]/.16,p[2]/.52]);};
  put(0,0,.17);for(let i=0;i<6;i++)put(i*TAU/6,.62,.155);for(let i=0;i<10;i++)put((i+.5)*TAU/10,1.12,.120);
  for(let i=0;i<18;i++){const a=i*TAU/18;mesh(round,edge,Math.sin(a)*.60,-.01,Math.cos(a)*.72,.105,.055,.115,body).rotation.y=a;}
  for(const [a,q] of [[.7,.9],[2.6,.7],[4.4,1.0]])for(let i=-1;i<=1;i++){const p=onShell(a,q);aimUp(THREE,mesh(leaf,moss,...p,.05,.17,.03,body),[p[0]+i*.3,.6,p[2]]);}
  const neck=addGroup(THREE,body,'Turtle neck',0,.02,.60);
  mesh(taperTube(THREE,[[0,-.02,-.10],[0,.03,.13],[0,.10,.30]],()=>.120,{segments:6,sides:9}),skin,0,0,0,1,1,1,neck);
  const head=addGroup(THREE,neck,'Turtle head',0,.12,.34);
  mesh(round,skin,0,.02,.04,.165,.155,.205,head);mesh(round,belly,0,-.045,.13,.115,.075,.115,head);
  for(const s of [-1,1]){
    mesh(round,ivory,s*.115,.065,.125,.052,.058,.045,head);mesh(round,dark,s*.128,.065,.155,.030,.038,.024,head);
    mesh(taperTube(THREE,[[s*.05,.135,.16],[s*.12,.145,.13],[s*.17,.110,.07]],()=>.016),belly,0,0,0,1,1,1,head);
  }
  mesh(taperTube(THREE,[[-.065,-.012,.222],[0,-.030,.248],[.065,-.012,.222]],()=>.009),dark,0,0,0,1,1,1,head);
  const flippers=[];
  for(const s of [-1,1])for(const front of [true,false]){
    const flipper=addGroup(THREE,body,front?'Turtle front flipper':'Turtle rear flipper',s*(front?.44:.36),-.05,front?.36:-.46);
    const long=front?.66:.36;
    mesh(round,skin,0,0,0,.12,.075,.13,flipper);
    mesh(taperTube(THREE,[[0,0,0],[s*long*.50,0,front?.02:-.06],[s*long,0,front?-.22:-.20]],u=>.115*(1-.70*u),{segments:7,sides:7}),skin,0,0,0,1,.42,1,flipper);
    for(let i=0;i<3;i++)mesh(round,plate,s*long*(.28+i*.18),.040-.008*i,-.02-.03*i,.050,.018,.045,flipper);
    flippers.push({flipper,s,front});
  }
  aimUp(THREE,mesh(leaf,skin,0,-.03,-.66,.13,.20,.05,body),[0,0,-1]);
  let travel=start,stroke=0;
  const turtle=lively({id:'sea-turtle',object,hit:createHitBox(THREE,object,{radius:.95}),sound,cue:'turtle',duration:2.6,onStart:()=>burst(object.position.toArray()),pose(t,a,_,dt){
    travel+=dt*speed*(1+.8*a);stroke+=dt*(1.7+2.2*a);
    object.position.set(center[0]+Math.sin(travel)*radius,height+.32*Math.sin(travel*2.1)+.55*a,center[1]+Math.cos(travel)*radius);
    object.rotation.y=travel+Math.PI/2;
    // Tapped: a slow, happy roll to the side and back, with a nod.
    body.rotation.set(-.08+.05*Math.sin(stroke),0,-.13+.75*a*Math.sin(t*2.6));
    neck.rotation.set(.06*Math.sin(t*1.1)-.20*a,.22*Math.sin(t*.7),0);head.rotation.x=.18*a*Math.sin(t*5);
    for(const {flipper,s,front} of flippers){
      const w=Math.sin(stroke+(front?0:1.4));
      flipper.rotation.set(0,s*(front?.22:.12)*Math.cos(stroke),s*(front?.46:.26)*w);
    }
  }});
  return {...turtle,get busy(){return turtle.busy;},reset(){travel=start;stroke=0;turtle.reset();}};
}

/** A giant clam: ribbed shell halves on one hinge, soft mantle and a glowing pearl. */
export function createPearlClam(THREE,kit,parent,{id,x,z,yaw=0,size=1,colors=[0xe7b7cf,0xc88fb6],tilt=-.10,sound,burst=()=>{}}){
  const object=addGroup(THREE,parent,'Giant pearl clam',x,0,z,yaw);object.scale.setScalar(size);
  const {mesh,round,matte}=kit,radius=1.02,hinge=addGroup(THREE,object,'Clam shell',0,.36,-.52);hinge.rotation.x=tilt;
  const paint=color=>{const m=matte(color);m.side=THREE.DoubleSide;return m;};
  mesh(scallopGeometry(THREE,{radius,side:-1}),paint(colors[1]),0,0,0,1,1,1,hinge);
  mesh(scallopGeometry(THREE,{radius:radius*.93,side:-1,dome:.27}),paint(0xfdeeea),0,.012,0,1,1,1,hinge);
  // Wavy mantle along the rim.
  for(let i=0;i<13;i++){const a=(i/12-.5)*2.5;mesh(round,matte(i%2?0x7ad1c0:0x9a7fd0),Math.sin(a)*radius*.76,-.075,Math.cos(a)*radius*.78,.105,.075,.105,hinge);}
  mesh(round,matte(0xf6cfd8),0,-.17,.50,.52,.12,.40,hinge);
  for(const s of [-1,1])mesh(round,paint(colors[1]),s*.17,0,-.015,.16,.10,.10,hinge);
  const lid=addGroup(THREE,hinge,'Clam lid');
  mesh(scallopGeometry(THREE,{radius,side:1}),paint(colors[0]),0,0,0,1,1,1,lid);
  mesh(scallopGeometry(THREE,{radius:radius*.93,side:1,dome:.27}),paint(0xfdeeea),0,-.012,0,1,1,1,lid);
  const glow=new THREE.MeshLambertMaterial({color:0xfffdf6,emissive:0xa8dcea,emissiveIntensity:.35,flatShading:true});
  const pearl=addGroup(THREE,hinge,'Glowing pearl',0,.045,.50);
  mesh(new THREE.IcosahedronGeometry(1,2),glow,0,0,0,.215,.215,.215,pearl);
  // Pebbles and weed at the foot, so the shell rests on the reef.
  for(let i=0;i<7;i++){const a=i*TAU/7;mesh(kit.facet,matte(i%2?0x7f9a9b:0x9fb3ab),Math.sin(a)*.62,.08,Math.cos(a)*.52,.24,.17,.21,object).rotation.y=a;}
  return lively({id,object,hit:createHitBox(THREE,object,{radius:.95,y:.55}),sound,cue:'pearl',duration:2.6,onStart:()=>burst([x,.95*size,z]),pose(t,a){
    lid.rotation.x=-(.17+.05*Math.sin(t*1.1+x)+.98*a);
    pearl.position.y=.045+.34*a+.03*a*Math.sin(t*4);pearl.rotation.y=t*.4;pearl.scale.setScalar(1+.22*a);
    glow.emissiveIntensity=.35+.75*a;
  }});
}

// --- coral ------------------------------------------------------------------
const CORAL=[[0xf0705e,0xff9a80],[0xf2a33c,0xffc76a],[0xa66bd6,0xc99aee],[0xe95f93,0xff93b8],[0x3fb8b0,0x86e0d2]];
/** One coral head: `kind` is 'branch', 'fan', 'brain', 'tube' or 'table'. */
export function addCoral(THREE,kit,parent,{x,z,y=0,kind='branch',tint=0,size=1,yaw=0}){
  const root=addGroup(THREE,parent,'Coral '+kind,x,y,z,yaw);root.scale.setScalar(size);
  const {mesh,matte}=kit,[main,light]=CORAL[tint%CORAL.length].map(matte);
  mesh(kit.facet,matte(0x7d9595),0,.05,0,.42,.20,.38,root);
  if(kind==='branch')for(let i=0;i<6;i++){
    const a=i*TAU/6+.3,out=.30+.10*(i%2),tall=.95+.30*(i%3);
    const mid=[Math.sin(a)*out*.55,tall*.45,Math.cos(a)*out*.55],tip=[Math.sin(a+.3)*out*1.5,tall,Math.cos(a+.3)*out*1.5];
    mesh(taperTube(THREE,[[0,.05,0],mid,tip],u=>.105-.050*u,{segments:6,sides:6}),main,0,0,0,1,1,1,root);
    for(const s of [-1,1]){const end=[mid[0]+Math.sin(a+s)*.30,tall*.78,mid[2]+Math.cos(a+s)*.30];
      mesh(taperTube(THREE,[mid,[(mid[0]+end[0])/2,tall*.56,(mid[2]+end[2])/2],end],u=>.068-.025*u,{segments:4,sides:5}),main,0,0,0,1,1,1,root);mesh(kit.facet,light,...end,.078,.078,.078,root);}
    mesh(kit.facet,light,...tip,.092,.092,.092,root);
  }
  if(kind==='fan')for(let i=0;i<9;i++){
    const a=(i-4)*.27,tall=1.65-.05*(i-4)**2;
    mesh(taperTube(THREE,[[0,.06,0],[Math.sin(a)*tall*.45,Math.cos(a)*tall*.5,.03*Math.sin(i*2)],[Math.sin(a*1.12)*tall,Math.cos(a*1.12)*tall,.10*Math.sin(i*1.7)]],u=>.052-.030*u,{segments:6,sides:5}),main,0,0,0,1,1,1,root);
    if(i<8)for(let k=1;k<=3;k++){const b=a+.27,r=tall*(.32+k*.19);mesh(taperTube(THREE,[[Math.sin(a*1.06)*r,Math.cos(a*1.06)*r,.02],[Math.sin(b*1.06)*r,Math.cos(b*1.06)*r,.02]],()=>.020),light,0,0,0,1,1,1,root);}
  }
  if(kind==='brain'){
    mesh(new THREE.IcosahedronGeometry(1,2),main,0,.34,0,.68,.50,.62,root);
    for(let i=0;i<5;i++){const w=(i-2)*.21,r=Math.sqrt(1-(w/.68)**2);
      mesh(taperTube(THREE,Array.from({length:9},(_,k)=>{const q=-1.35+k*.3375;return [w+.045*Math.sin(k*2.1+i),.34+Math.cos(q)*.515*r,Math.sin(q)*.635*r];}),()=>.030,{segments:16,sides:5}),light,0,0,0,1,1,1,root);}
  }
  if(kind==='tube')for(let i=0;i<7;i++){
    const a=i*2.4,r=i?.17+.045*i:0,tall=.75+.13*((i*3)%5);
    mesh(new THREE.LatheGeometry([[.085,0],[.105,tall*.5],[.165,tall],[.120,tall],[.070,tall*.62]].map(p=>new THREE.Vector2(...p)),9),i%2?main:light,Math.sin(a)*r,.03,Math.cos(a)*r,1,1,1,root).rotation.set(Math.cos(a)*r*.45,0,-Math.sin(a)*r*.45);
  }
  if(kind==='table')for(let i=0;i<3;i++){
    const px=(i-1)*.30,tall=.55+.32*((i+1)%3),wide=.62-.08*i;
    mesh(taperTube(THREE,[[px*.4,.05,0],[px*.8,tall*.6,.03],[px*1.3,tall,.05*i]],()=>.085,{segments:4,sides:6}),main,0,0,0,1,1,1,root);
    mesh(new THREE.CylinderGeometry(1,.55,.16,12),main,px*1.3,tall+.04,.05*i,wide,1,wide*.88,root);
    for(let k=0;k<9;k++){const a=k*TAU/9;mesh(kit.facet,light,px*1.3+Math.sin(a)*wide*.72,tall+.14,.05*i+Math.cos(a)*wide*.62,.065,.060,.065,root);}
  }
  return root;
}

/** The tappable reef: bubbles rise from its sponges and little fish dart out and hide again. */
export function createCoralHome(THREE,kit,parent,{x,z,yaw=0,sound,burst=()=>{}}){
  const object=addGroup(THREE,parent,'Coral reef home',x,0,z,yaw),reef=addGroup(THREE,object,'Swaying reef');
  addCoral(THREE,kit,reef,{x:0,z:-.15,kind:'branch',tint:0,size:1.25});addCoral(THREE,kit,reef,{x:.85,z:.10,kind:'tube',tint:4,size:.95,yaw:.6});
  addCoral(THREE,kit,reef,{x:-.80,z:.12,kind:'brain',tint:1,size:.85,yaw:-.4});addCoral(THREE,kit,reef,{x:.15,z:-.75,kind:'fan',tint:2,size:1.05,yaw:.2});
  addCoral(THREE,kit,reef,{x:.12,z:.70,kind:'table',tint:3,size:.62,yaw:.9});
  const count=9,mesh=new THREE.InstancedMesh(fishGeometry(THREE,'reef'),new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),count);
  mesh.name='Little hiding fish';mesh.frustumCulled=false;mesh.raycast=()=>{};object.add(mesh);
  const ink=new THREE.Color();[0xffa33c,0x59c3f0,0xffe066].forEach((c,k)=>{for(let i=k;i<count;i+=3)mesh.setColorAt(i,ink.set(c));});
  const matrix=new THREE.Matrix4(),turn=new THREE.Quaternion(),axis=new THREE.Vector3(0,1,0),at=new THREE.Vector3(),scale=new THREE.Vector3();
  let swim=0;
  const home=lively({id:'coral-home',object,hit:createHitBox(THREE,object,{radius:1.25,y:.75}),sound,cue:'bubbles',duration:2.6,onStart:()=>burst([x,1.1,z]),pose(t,a,_,dt){
    swim+=dt*(.5+1.9*a);reef.rotation.z=.012*Math.sin(t*1.1)+.035*a*Math.sin(t*4);
    const out=smooth(a*1.15);
    for(let i=0;i<count;i++){
      const p=swim*(1+.10*(i%3))+i*TAU/count,r=.30+out*(1.15+.22*(i%3));
      at.set(Math.sin(p)*r,.55+.16*(i%3)+out*(.55+.28*Math.sin(p*2+i)),Math.cos(p)*r);
      const k=(.18+.82*out)*(.36+.05*(i%2));
      mesh.setMatrixAt(i,matrix.compose(at,turn.setFromAxisAngle(axis,p+Math.PI/2+.2*Math.sin(t*8+i)),scale.setScalar(k)));
    }
    mesh.instanceMatrix.needsUpdate=true;
  }});
  return {...home,get busy(){return home.busy;},reset(){swim=0;home.reset();}};
}

/** Drifting lantern jellyfish: pulsing bells with frilled rims and trailing arms. */
export function createJellyfish(THREE,kit,parent,spots){
  const object=addGroup(THREE,parent,'Lantern jellyfish'),{mesh,round}=kit;
  const tints=[[0xf3a6d8,0x8a3f86],[0x9ad8f6,0x2b6f9c],[0xc9b2f5,0x5a4aa0]].map(([color,emissive])=>new THREE.MeshLambertMaterial({color,emissive,emissiveIntensity:.55,flatShading:true}));
  const bell=new THREE.LatheGeometry([[.36,-.05],[.50,-.10],[.52,.05],[.42,.27],[.22,.42],[0,.47]].map(p=>new THREE.Vector2(...p)),14);
  const jellies=spots.map(([x,y,z,size=1],i)=>{
    const root=addGroup(THREE,object,'Jellyfish',x,y,z),dome=addGroup(THREE,root,'Jellyfish bell'),arms=[];root.scale.setScalar(size);
    const tint=tints[i%3],pale=tints[(i+1)%3];
    mesh(bell,tint,0,0,0,1,1,1,dome);mesh(round,pale,0,.05,0,.33,.22,.33,dome);
    for(let k=0;k<10;k++){const a=k*TAU/10;mesh(round,pale,Math.sin(a)*.49,-.08,Math.cos(a)*.49,.075,.060,.075,dome);}
    for(let k=0;k<5;k++){
      const a=k*TAU/5,arm=addGroup(THREE,root,'Jellyfish arm',Math.sin(a)*.26,0,Math.cos(a)*.26);
      mesh(taperTube(THREE,[[0,.05,0],[.07,-.38,.03],[-.05,-.82,-.03],[.04,-1.30,.02]],u=>.040*(1-.75*u),{segments:10,sides:5}),k%2?tint:pale,0,0,0,1,1,1,arm);arms.push(arm);
    }
    return {root,dome,arms,x,y,z,p:i*1.7};
  });
  let time=0;
  function pose(){for(const {root,dome,arms,x,y,z,p} of jellies){
    const beat=Math.sin(time*1.5+p);
    root.position.set(x+.6*Math.sin(time*.21+p),y+.55*Math.sin(time*.38+p)+.08*beat,z+.6*Math.cos(time*.19+p));
    dome.scale.set(1+.09*beat,1-.10*beat,1+.09*beat);
    arms.forEach((arm,k)=>arm.rotation.set(.13*Math.sin(time*1.2+p+k),0,.13*Math.cos(time*1.05+p+k*1.3)));
  }}
  pose();
  return {object,update(dt){time+=dt;pose();},reset(){time=0;pose();}};
}
