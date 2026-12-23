import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { lively } from './lively.js';
import { joinColored } from './shapes.js';

// A cheering crowd (scene 10). Each body part of all people is one instanced mesh, so
// sixty neighbours cost about a dozen draw calls instead of seventy each. The parts are
// placed from one small skeleton per person every step, so arms and heads stay attached.
const TAU=Math.PI*2;
const CLOTH=[0xd9483f,0xf0a63a,0x3f8f8a,0x4a76b8,0xb8568f,0x6aa352,0xe57a4a,0x7a62b0,0x2f9ab0,0xe6c04c],TRIM=[0xf6d77a,0xfff0d0,0xf2b23e,0xffe2a8],TROUSERS=[0x5a4636,0x3f4a66,0x6b3a3a,0x44584c],SKIN=[0xf0c39a,0xe7b58c,0xd9a277,0xc88f65];
const HIP=.80,SHOULDER=1.30,UPPER=.27,FORE=.25;
/** What the hands do; the last two carry a flag or a small lantern on a stick. */
const STYLES=['wave','clap','pump','wave','flag','clap','wave','lantern'];

/** `spots` is a list of [x, z]; everybody faces the middle of the square. `ground` is the floor height. */
export function createCheeringCrowd(THREE,scene,{spots,ground=0,seed=29}){
  const random=seededRandom(seed),pick=list=>list[Math.floor(random()*list.length)%list.length],COUNT=spots.length;
  const people=spots.map(([x,z],i)=>{const child=random()<.24;return {x,z,yaw:Math.atan2(-x,-z)+.35*(random()-.5),size:child?.64+.10*random():.92+.12*random(),child,robe:random()<.45,hair:child?2:i%3===0?1:0,style:STYLES[Math.floor(random()*STYLES.length)],
    phase:random()*TAU,pace:4.4+1.3*random(),place:Math.atan2(x,z),cloth:pick(CLOTH),trim:pick(TRIM),legs:pick(TROUSERS),skin:pick(SKIN),eager:.8+.35*random()};});
  const lathe=(points,sides=10)=>new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),sides),ball=(r,x=1,y=1,z=1)=>new THREE.SphereGeometry(r,r>.1?10:r>.06?8:6,r>.1?7:r>.06?5:4).scale(x,y,z),at=(x,y,z)=>g=>g.translate(x,y,z);
  const root=addGroup(THREE,scene,'Cheering crowd'),parts=[],white=0xffffff,ink=new THREE.Color();
  const add=(name,pieces,members,tint,each=1)=>{
    if(!members.length)return null;
    const mesh=new THREE.InstancedMesh(joinColored(THREE,pieces),new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}),members.length*each);
    mesh.name='Crowd '+name;mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(mesh);
    members.forEach((p,i)=>{for(let k=0;k<each;k++)mesh.setColorAt(i*each+k,ink.set(tint?p[tint]:white));});const part={mesh,index:new Map(members.map((p,i)=>[p,i*each]))};parts.push(part);return part;
  };
  const oval=g=>g.scale(1,1,.72);
  // Bodies from the hips up: a short tunic over trousers, or a long festival robe.
  const tunic=add('tunics',[[lathe([[.235,-.24],[.20,-.02],[.165,.12],[.20,.34],[.215,.47],[.13,.56],[.055,.60]]),white,oval]],people.filter(p=>!p.robe),'cloth');
  const robe=add('robes',[[lathe([[.30,-.70],[.25,-.36],[.185,.02],[.155,.13],[.19,.34],[.205,.47],[.12,.56],[.055,.60]]),white,oval]],people.filter(p=>p.robe),'cloth');
  const sash=add('sashes',[[new THREE.CylinderGeometry(.180,.195,.085,10,1,true),white,g=>{oval(g);g.translate(0,.10,0);}],[new THREE.BoxGeometry(.035,.34,.02),white,g=>{g.rotateZ(.42);g.translate(.055,.39,.137);}],[new THREE.BoxGeometry(.035,.34,.02),white,g=>{g.rotateZ(-.42);g.translate(-.055,.39,.137);}],[new THREE.BoxGeometry(.06,.26,.02),white,at(.05,-.05,.165)]],people,'trim');
  const leg=add('legs',[[new THREE.CylinderGeometry(.085,.065,.72,7,1,true),white,at(0,-.36,0)],[ball(.075,.95,.62,1.55),0x5a4a44,at(0,-.755,.035)]],people,'legs',2);
  // Heads look like the other neighbours: ears, nose, bright eyes and an open, laughing mouth.
  const head=add('heads',[[new THREE.CylinderGeometry(.050,.058,.12,8),0xf3e4da,at(0,-.02,0)],[new THREE.SphereGeometry(.135,12,8),white,g=>{g.scale(.94,1.06,.96);g.translate(0,.155,0);}],...[-1,1].flatMap(s=>[[ball(.034,.5,1,.8),0xf6e2d8,at(s*.128,.145,0)],[ball(.021,1,1.25,.6),0x2a2226,at(s*.049,.178,.119)],[new THREE.BoxGeometry(.046,.010,.012),0x3a2c28,g=>{g.rotateZ(-s*.16);g.translate(s*.050,.222,.117);}],[ball(.024,1.1,.7,.4),0xf29a8c,at(s*.078,.118,.103)]]),
    [ball(.019,.9,1,1),0xf4ddd0,at(0,.142,.134)],[ball(.040,1,.72,.4),0x8c2f34,at(0,.090,.116)],[new THREE.BoxGeometry(.050,.011,.010),0xfffaf0,at(0,.106,.130)]],people,'skin');
  const cap=[new THREE.SphereGeometry(.146,12,6,0,TAU,0,1.75),0x2f2728,g=>{g.rotateX(-.66);g.translate(0,.170,-.012);}];
  const buns=add('hair buns',[cap,[ball(.068),0x2f2728,at(0,.335,-.045)],[new THREE.TorusGeometry(.052,.014,4,9),0xd9453d,g=>{g.rotateX(Math.PI/2);g.translate(0,.292,-.035);}],[ball(.030),0xf6c64f,at(.105,.262,.030)]],people.filter(p=>p.hair===0));
  const hats=add('festival hats',[cap,[new THREE.CylinderGeometry(.118,.142,.10,12),0xb8342f,at(0,.285,-.005)],[new THREE.CylinderGeometry(.150,.150,.030,12),0xf0bd4c,at(0,.238,-.005)],[ball(.032),0xf0bd4c,at(0,.350,-.005)]],people.filter(p=>p.hair===1));
  const knots=add('children topknots',[cap,...[-1,1].flatMap(s=>[[ball(.058),0x2f2728,at(s*.090,.300,-.020)],[new THREE.TorusGeometry(.040,.013,4,8),0xe2483e,g=>{g.rotateX(Math.PI/2);g.translate(s*.082,.262,-.018);}]])],people.filter(p=>p.hair===2));
  const upper=add('sleeves',[[ball(.080),white,at(0,0,0)],[new THREE.CylinderGeometry(.074,.070,UPPER,7,1,true),white,at(0,-UPPER/2,0)],[ball(.070),white,at(0,-UPPER,0)]],people,'cloth',2);
  const cuff=add('forearm sleeves',[[new THREE.CylinderGeometry(.068,.092,FORE*.82,7,1,true),white,at(0,-FORE*.41,0)]],people,'cloth',2);
  const palm=add('hands',[[new THREE.CylinderGeometry(.032,.034,.10,6,1,true),white,at(0,-FORE*.82,0)],[ball(.048,.85,1.15,.62),white,at(0,-FORE-.030,0)],...[-1,0,1].map(k=>[new THREE.CylinderGeometry(.012,.013,.070,4),white,g=>{g.rotateZ(k*.20);g.translate(k*.026,-FORE-.095,0);}])],people,'skin',2);
  const stick=[new THREE.CylinderGeometry(.013,.013,.74,6),0x7a4a34,at(0,-FORE-.30,.02)];
  const flags=add('flags',[stick,[new THREE.CylinderGeometry(.21,.21,.012,3),0xe0453c,g=>{g.rotateX(Math.PI/2);g.scale(1,.72,1);g.translate(.16,-FORE-.52,.02);}],[new THREE.CylinderGeometry(.09,.09,.020,3),0xf6c64f,g=>{g.rotateX(Math.PI/2);g.scale(1,.72,1);g.translate(.14,-FORE-.52,.02);}]],people.filter(p=>p.style==='flag'),null);
  const lamps=add('hand lanterns',[stick,[ball(.115,1,.86,1),0xff6a3c,at(0,-FORE-.72,.02)],[new THREE.CylinderGeometry(.052,.052,.215,8),0xffd36a,at(0,-FORE-.72,.02)]],people.filter(p=>p.style==='lantern'),null);
  if(lamps){lamps.mesh.material.emissive.set(0xff5a20);lamps.mesh.material.emissiveIntensity=.45;}

  const base=new THREE.Matrix4(),torso=new THREE.Matrix4(),joint=new THREE.Matrix4(),low=new THREE.Matrix4(),local=new THREE.Matrix4(),turn=new THREE.Quaternion(),euler=new THREE.Euler(),place=new THREE.Vector3(),unit=new THREE.Vector3(1,1,1),scale=new THREE.Vector3();
  const pose=(out,parent,x,y,z,rx=0,ry=0,rz=0)=>out.multiplyMatrices(parent,local.compose(place.set(x,y,z),turn.setFromEuler(euler.set(rx,ry,rz)),unit));
  const set=(part,p,matrix,k=0)=>{const i=part?.index.get(p);if(i!==undefined)part.mesh.setMatrixAt(i+k,matrix);};
  let time=0,wait=1,mood=.5,level=.5,wave=0;
  function draw(){
    for(const p of people){
      // A cheer runs round the square like a wave; `joy` is how high this person goes along with it.
      const joy=Math.min(1,p.eager*(level+.42*(1-level)*Math.max(0,Math.sin(p.place*2-time*1.1))**2+wave)),beat=time*p.pace+p.phase,s=Math.sin(beat),hop=Math.max(0,s)*joy;
      base.compose(place.set(p.x,ground+.20*hop*p.size,p.z),turn.setFromEuler(euler.set(0,p.yaw+.16*Math.sin(time*.8+p.phase),0)),scale.setScalar(p.size));
      pose(torso,base,0,HIP,0,.03+.05*joy*Math.sin(beat+.6),0,.075*Math.sin(beat*.5));
      set(tunic,p,torso);set(robe,p,torso);set(sash,p,torso);
      pose(joint,torso,0,.61,0,-.12*joy+.06*Math.sin(beat+1),.22*Math.sin(time*.9+p.phase*2),.07*Math.sin(beat*.5+1));
      set(head,p,joint);set(buns,p,joint);set(hats,p,joint);set(knots,p,joint);
      for(const [k,side] of [[0,1],[1,-1]]){
        pose(joint,base,side*.085,HIP-.02,0,-.30*hop*(side>0?1:.45)+.05*side*s*(1-joy));set(leg,p,joint,k);
        let rx,rz,bend;
        const held=p.style==='flag'||p.style==='lantern';
        if(held&&side<0){rx=-2.25-.35*joy;rz=.12+.30*Math.sin(beat*.5);bend=-.25;}
        else if(p.style==='clap'){rx=-1.30-.75*joy;rz=-.16+.20*Math.sin(beat*1.5);bend=-.72;}
        else if(p.style==='pump'){rx=-1.55-1.05*joy+.38*Math.sin(beat+(side>0?0:Math.PI));rz=.22;bend=-.75+.35*Math.sin(beat+(side>0?0:Math.PI));}
        else{rx=-1.35-1.40*joy;rz=.30+.30*Math.sin(beat+(side>0?0:.7));bend=-.30-.14*s;}
        pose(joint,torso,side*.205,SHOULDER-HIP,0,rx,0,side*rz);set(upper,p,joint,k);
        pose(low,joint,0,-UPPER,0,bend,0,p.style==='clap'?-side*.34:0);set(cuff,p,low,k);set(palm,p,low,k);
        if(side<0){set(flags,p,low);set(lamps,p,low);}
      }
    }
    for(const {mesh} of parts)mesh.instanceMatrix.needsUpdate=true;
  }
  draw();
  return {object:root,people,
    /** 0 watching happily .. 1 everybody jumps and waves. */
    cheer(value){mood=value;},
    /** A shout of joy that fades by itself. */
    shout(){wave=.8;},
    update(dt){time+=dt;wait+=dt;level+=(mood-level)*Math.min(1,dt*2.2);wave=Math.max(0,wave-dt*.28);if(wait>=1/30){wait%=1/30;draw();}},
    reset(){time=0;wait=1;mood=level=.5;wave=0;draw();}};
}

/** An invisible spot over a part of the crowd: tapping it makes everybody cheer. */
export function createCrowdSpot(THREE,scene,crowd,{id,x,z,radius=1.7,sound}){
  const object=addGroup(THREE,scene,'Crowd spot '+id,x,0,z);
  return lively({id,object,hit:createHitBox(THREE,object,{radius,y:1.2}),sound,cue:'cheer',duration:2.6,onStart:()=>crowd.shout(),pose(){}});
}
