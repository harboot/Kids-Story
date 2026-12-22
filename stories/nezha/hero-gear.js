import { addGroup } from '../../core/geometry.js';
import { aimUp,leafGeometry,taperTube } from './shapes.js';

// What Nezha receives when he is reborn (scene 8, worn again in scenes 9 and 10): lotus
// armour, the Fire-Tipped Spear and the Wind Fire Wheels. Sizes are in his own units.
const TAU=Math.PI*2;

export function addLotusArmor(THREE,kit,rig,h){
  const {mesh,round,matte}=kit,leaf=leafGeometry(THREE,6),j=key=>rig.joints.get(key);
  const pink=matte(0xf08fa6),rose=matte(0xd9607f),pale=matte(0xffd9dc),gold=matte(0xefb23f),green=matte(0x3f9a82),deep=matte(0x2b7265);
  const petal=(parent,mat,at,dir,long,wide)=>aimUp(THREE,mesh(leaf,mat,...at,wide,long,wide*.34,parent),dir);
  const part=(joint,name)=>{const group=addGroup(THREE,j(joint),name);group.scale.setScalar(h);return group;};
  // A collar of lotus petals over a golden band.
  const collar=part('chest','Lotus collar');
  for(let i=0;i<12;i++){const a=i*TAU/12,x=Math.sin(a),z=Math.cos(a);petal(collar,i%2?pink:pale,[x*.085,.215,z*.070],[x*.95,-.42,z*.80],.145,.115);}
  mesh(new THREE.TorusGeometry(.088,.016,6,20),gold,0,.222,0,1,.86,1,collar).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    const shoulder=part(s>0?'leftShoulder':'rightShoulder','Lotus shoulder guard');
    for(let i=0;i<4;i++)petal(shoulder,i%2?pale:pink,[s*.012,.035-i*.012,(i-1.5)*.040],[s*.9,-.42,(i-1.5)*.38],.165,.105);
    mesh(round,gold,s*.02,.045,0,.036,.030,.036,shoulder);
    const arm=part(s>0?'leftElbow':'rightElbow','Golden bracer');
    mesh(new THREE.CylinderGeometry(.050,.044,.10,10),gold,0,-.135,0,1,1,1,arm);mesh(round,rose,0,-.135,.048,.020,.030,.012,arm);
    const shin=part(s>0?'leftKnee':'rightKnee','Lotus greave');
    mesh(new THREE.CylinderGeometry(.074,.062,.13,10),gold,0,-.19,0,1,1,1,shin);petal(shin,pink,[0,-.17,.060],[0,1,.24],.15,.10);
  }
  // Skirt: lotus leaves under two rows of petals.
  const skirt=part('hips','Lotus petal skirt');
  for(let i=0;i<10;i++){const a=(i+.5)*TAU/10,x=Math.sin(a),z=Math.cos(a);petal(skirt,i%2?green:deep,[x*.125,.045,z*.088],[x*.50,-1,z*.50],.330,.170);}
  for(let i=0;i<10;i++){const a=i*TAU/10,x=Math.sin(a),z=Math.cos(a);petal(skirt,i%2?pale:pink,[x*.135,.060,z*.096],[x*.62,-1,z*.62],.225,.140);}
  mesh(new THREE.TorusGeometry(.150,.022,6,22),gold,0,.062,0,1,.70,1,skirt).rotation.x=Math.PI/2;
  mesh(round,rose,0,.062,.118,.036,.036,.020,skirt);
  // A small lotus crown between the two buns.
  const crown=addGroup(THREE,j('head'),'Lotus crown',0,.232*h*1.45,.045*h*1.45);crown.scale.setScalar(h*1.45);
  for(let i=0;i<5;i++)petal(crown,i%2?pale:pink,[0,0,0],[(i-2)*.42,1,.18],i===2?.092:.076,.050);
  mesh(round,gold,0,.006,.012,.026,.020,.022,crown);
}

const flames=(THREE)=>[0xff6a1f,0xffa42b,0xffdf66].map(color=>new THREE.MeshBasicMaterial({color,fog:false}));

/** The Fire-Tipped Spear, held upright in the right hand; `aim` points it ahead, `spin` twirls it. */
export function createFireSpear(THREE,kit,hand){
  const pivot=addGroup(THREE,hand,'Fire-Tipped Spear',0,0,.015),object=addGroup(THREE,pivot,'Spinning spear'),{mesh,round,matte}=kit;
  const red=matte(0xb5282f),gold=matte(0xf2b63f),steel=matte(0xfff0cf),leaf=leafGeometry(THREE,5),fire=flames(THREE);
  mesh(new THREE.CylinderGeometry(.017,.019,1.50,8),red,0,.28,0,1,1,1,object);
  for(const y of [-.44,-.10,.12,.62,.98])mesh(new THREE.CylinderGeometry(.025,.025,.035,10),gold,0,y,0,1,1,1,object);
  mesh(new THREE.ConeGeometry(.028,.10,8),gold,0,-.52,0,1,1,1,object).rotation.x=Math.PI;
  // A wavy, flame-shaped blade between two golden guards.
  mesh(round,gold,0,1.04,0,.046,.040,.046,object);
  for(const s of [-1,1])mesh(taperTube(THREE,[[0,1.04,0],[s*.075,1.07,0],[s*.105,1.15,0]],u=>.020*(1-.75*u),{segments:5,sides:6}),gold,0,0,0,1,1,1,object);
  const blade=mesh(taperTube(THREE,[[0,1.05,0],[.024,1.13,0],[-.022,1.22,0],[.014,1.31,0],[0,1.41,0]],u=>.046*Math.sin(Math.PI*Math.min(1,.22+.80*u))+.003,{segments:12,sides:6}),steel,0,0,0,1,1,.42,object);blade.name='Spear blade';
  for(let i=0;i<7;i++){const a=i*TAU/7;aimUp(THREE,mesh(leaf,red,Math.sin(a)*.018,1.00,Math.cos(a)*.018,.038,.17,.030,object),[Math.sin(a)*.42,-1,Math.cos(a)*.42]);}
  const burning=addGroup(THREE,object,'Spear fire',0,1.10,0),tongues=[];
  for(let i=0;i<6;i++){const a=i*TAU/6,t=addGroup(THREE,burning,'Fire tongue',Math.sin(a)*.040,.02+.05*(i%2),Math.cos(a)*.040);aimUp(THREE,mesh(leaf,fire[i%3],0,0,0,.075,.25,.055,t),[Math.sin(a)*.32,1,Math.cos(a)*.32]);tongues.push(t);}
  let time=0,size=1,spin=0,aim=0;
  return {object,pivot,tip:burning,
    /** 0 hides the spear, 1 full size. */ setSize(k){size=k;},
    /** `turn` in radians round the middle of the shaft, `forward` 0..1 lowers the point ahead. */
    pose(turn,forward=0){spin=turn;aim=forward;},
    update(dt,shoulder=0,elbow=0){
      time+=dt;pivot.visible=size>.02;pivot.scale.setScalar(Math.max(.001,size));
      // The palm looks down and a raised arm tips the spear: the wrist holds it upright again.
      pivot.rotation.set(shoulder+elbow+1.20*aim-1.08,0,.25);object.rotation.z=spin;
      const k=Math.min(1,Math.abs(Math.sin(spin/2))*1.6);object.position.set(.34*Math.sin(spin)*k,-.34*Math.cos(spin)*k,0);
      tongues.forEach((t,i)=>t.scale.set(1,.85+.28*Math.sin(time*7+i*2.1),1));
    },
    reset(){time=spin=aim=0;size=1;}};
}

/** The Wind Fire Wheels: one burning, spinning golden wheel under each foot. */
export function createWindFireWheels(THREE,kit,parent){
  const object=addGroup(THREE,parent,'Wind Fire Wheels'),{mesh,round,matte}=kit,gold=matte(0xf2b63f),light=matte(0xffe39a),red=matte(0xcf3b32),leaf=leafGeometry(THREE,5),fire=flames(THREE),radius=.185;
  const wheels=[-1,1].map(s=>{
    const mount=addGroup(THREE,object,'Wind Fire Wheel',s*.135,radius+.055,0),wheel=addGroup(THREE,mount,'Turning wheel');
    const flat=m=>{m.rotation.y=Math.PI/2;return m;};
    flat(mesh(new THREE.TorusGeometry(radius,.030,8,28),gold,0,0,0,1,1,1,wheel));flat(mesh(new THREE.TorusGeometry(radius*.74,.012,6,24),red,0,0,0,1,1,1,wheel));
    mesh(round,light,0,0,0,.050,.046,.046,wheel);
    for(let i=0;i<8;i++){
      const a=i*TAU/8,c=Math.cos(a),q=Math.sin(a),n=a+.55;
      mesh(taperTube(THREE,[[0,c*.03,q*.03],[0,Math.cos(a+.22)*radius*.55,Math.sin(a+.22)*radius*.55],[0,Math.cos(n)*radius,Math.sin(n)*radius]],()=>.0095,{segments:5,sides:5}),light,0,0,0,1,1,1,wheel);
      // Flames stream back from the rim against the turn.
      aimUp(THREE,mesh(leaf,fire[i%3],0,c*radius,q*radius,.055,.135+.03*(i%2),.075,wheel),[0,c*.75-q*.9,q*.75+c*.9]);
    }
    return {mount,wheel,s};
  });
  let time=0,turn=0;
  return {object,/** How far the wheels lift him, in his own units. */ top:radius*2+.085,
    update(dt,ride,rush=0){
      time+=dt;turn=(turn+dt*(2.6+4.2*rush)*ride)%TAU;object.visible=ride>.02;
      for(const {mount,wheel,s} of wheels){mount.scale.setScalar(Math.max(.001,ride));wheel.rotation.x=turn;mount.rotation.set(0,0,s*.05*Math.sin(time*2.1));}
    },
    reset(){time=turn=0;}};
}
