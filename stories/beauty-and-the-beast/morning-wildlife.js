import {addGroup} from '../../core/geometry.js';
import {createHitBox} from '../../core/story-scene.js';
import {between} from '../../core/story-watch.js';

export function morningWildlife(THREE,scene,kit,sound){
  const {mesh,matte,round,facet}=kit;
  const bark=matte(0x83604c),leaf=matte(0x619570),green=matte(0x567641);
  const tree=addGroup(THREE,scene,'Monkey’s lookout',4.85,0,-3.3);
  mesh(new THREE.CylinderGeometry(.24,.45,4.8,9),bark,0,2.4,0,1,1,1,tree);
  mesh(new THREE.CylinderGeometry(.09,.16,1.48,8),bark,-.64,2.54,.08,1,1,1,tree).rotation.z=1.19;
  for(let i=0;i<8;i++){
    const a=i*2.4;
    mesh(round,matte(i%2?0x4e876c:0x78a675),.98*Math.sin(a),4.4+.47*Math.sin(i),.89*Math.cos(a),1.03,.67,.92,tree);
  }
  const monkey=addGroup(THREE,tree,'Peeking monkey',0,2.82,.12);
  const fur=matte(0x875639),face=matte(0xe7b886),eye=matte(0x34283a);
  mesh(round,fur,0,-.15,0,.26,.35,.22,monkey);
  const head=addGroup(THREE,monkey,'Monkey head',0,.24,0);
  mesh(round,fur,0,0,0,.28,.25,.24,head);
  mesh(round,face,0,-.042,.173,.212,.155,.103,head);
  for(const side of [-1,1]){
    mesh(round,fur,side*.26,.045,.036,.098,.12,.085,head);
    mesh(round,face,side*.28,.045,.089,.057,.071,.033,head);
    mesh(round,eye,side*.084,.04,.252,.031,.038,.024,head);
    mesh(round,fur,side*.22,-.135,.064,.075,.24,.078,monkey).rotation.z=side*.42;
  }
  const tail=addGroup(THREE,monkey,'Monkey tail',.12,-.33,-.08);
  mesh(new THREE.TorusGeometry(.16,.036,6,14,Math.PI*1.45),fur,.16,-.10,0,1,1,1,tail).rotation.z=-.86;

  const rock=addGroup(THREE,scene,'Cricket’s stone',2.67,0,1.75);
  mesh(round,matte(0x969a88),0,.16,0,.62,.29,.43,rock);
  mesh(round,leaf,-.22,.29,-.04,.31,.15,.37,rock);
  const cricket=addGroup(THREE,rock,'Garden cricket',-.57,.14,-.44);
  mesh(round,green,0,0,0,.112,.096,.225,cricket);
  mesh(round,matte(0xb1af5d),0,.046,.17,.102,.099,.11,cricket);
  for(const side of [-1,1]){
    mesh(round,green,side*.098,-.013,-.041,.042,.117,.16,cricket).rotation.x=.75;
    mesh(round,eye,side*.078,.092,.215,.03,.031,.028,cricket);
    mesh(new THREE.CylinderGeometry(.006,.01,.20,5),bark,side*.045,.181,.211,1,1,1,cricket).rotation.z=-side*.37;
  }
  const dew=addGroup(THREE,scene,'Dew on garden leaves',-2.22,0,1.24);
  const glass=new THREE.MeshPhongMaterial({color:0xb1eded,emissive:0x21464a,shininess:80});
  const pearl=new THREE.MeshBasicMaterial({color:0xf9fff4});
  for(let i=0;i<13;i++){
    const a=i*2.4,r=.18+(i%5)*.13,x=r*Math.sin(a),z=r*Math.cos(a),y=.17+(i%3)*.089;
    mesh(round,leaf,x,y-.041,z,.16,.045,.081,dew).rotation.y=a;
    mesh(facet,glass,x,y,z,.053,.064,.048,dew);
    mesh(facet,pearl,x-.017,y+.031,z+.019,.017,.023,.015,dew);
  }

  const flock=addGroup(THREE,scene,'Morning songbirds',-3.45,1.28,-1.25);
  const birds=Array.from({length:3},(_,i)=>{
    const bird=addGroup(THREE,flock,'Garden bird '+i);
    const blue=matte([0x418ea1,0x577a9e,0x498d78][i]);
    mesh(round,blue,0,0,0,.16,.15,.22,bird);
    mesh(round,matte(0xffda8f),0,-.012,.15,.132,.12,.129,bird);
    mesh(round,blue,0,.126,.112,.121,.116,.109,bird);
    mesh(new THREE.ConeGeometry(.038,.092,7),matte(0xd79141),0,.12,.246,1,1,1,bird).rotation.x=Math.PI/2;
    const wings=[-1,1].map(side=>{
      mesh(round,eye,side*.077,.164,.184,.021,.023,.02,bird);
      const wing=addGroup(THREE,bird,'Songbird wing',side*.137,.017,0);
      mesh(round,blue,side*.12,0,-.058,.155,.041,.142,wing);
      return wing;
    });
    return {bird,wings};
  });
  const ages=[4,4,4,4];
  const ids=['morning-birds','morning-dew','cricket','monkey'];
  const targets=[flock,dew,rock,tree].map((object,i)=>({
    id:ids[i],object,hit:createHitBox(THREE,object,{radius:[.75,.69,.62,.96][i],y:[0,.24,.25,2.7][i]}),
    onTap(){if(ages[i]>=2.5){ages[i]=0;sound(['bird','dew','cricket','greet'][i]);}},
  }));
  function update(dt,t,playing){
    const [flutter,shine,hop,peek]=ages.map((v,i)=>between(ages[i]=v+dt,0,2.5,.9));
    const flight=Math.max(flutter,playing?between(t,3,11,2):.23+.16*Math.sin(t*.62));
    for(const [i,{bird,wings}] of birds.entries()){
      const a=t*.63+i*1.1;
      bird.position.set(i*.57+flight*.47*Math.sin(a),flight*(.68+.21*Math.sin(a)),flight*.43*Math.cos(a));
      bird.rotation.y=.54*Math.sin(a);
      wings[0].rotation.z=.5*flight*Math.sin(t*8+i);
      wings[1].rotation.z=-wings[0].rotation.z;
    }
    const exits=Math.max(hop,playing?between(t,5,15,2):.5+.5*Math.sin(t*.65));
    cricket.position.set(-.53-.24*exits,.13+.19*Math.sin(Math.PI*exits),-.43+.88*exits);
    cricket.rotation.y=-.5+.19*Math.sin(t*2.4);
    const curious=Math.max(peek,playing?between(t,7,19,2):.36+.32*Math.sin(t*.68));
    monkey.position.set(-.21-.47*curious,2.82,.05+.21*curious);
    head.rotation.z=.27*curious;
    head.rotation.y=.27*Math.sin(t*.84);
    tail.rotation.z=.24*Math.sin(t*2);
    glass.emissiveIntensity=.68+.28*Math.sin(t*2)+1.35*shine;
  }
  return {targets,update,reset(){ages.fill(4);}};
}
