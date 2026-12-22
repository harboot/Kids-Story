import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const ease=(a,b,dt,rate=3.2)=>a+(b-a)*(1-Math.exp(-rate*dt));
// Long, readable activities and a quiet opening. No missions or automatic camera moves.
const routine=[
  {task:'observe',seconds:4.1,target:0},
  {task:'photograph',seconds:4.0,target:0},
  {task:'notes',seconds:4.5,target:0},
  {task:'point',seconds:3.2,target:2},
  {task:'observe',seconds:3.8,target:5},
  {task:'photograph',seconds:3.7,target:5},
  {task:'notes',seconds:4.6,target:1},
  {task:'observe',seconds:4.2,target:3},
];
const period=routine.reduce((n,s)=>n+s.seconds,0);

export function createExplorer(THREE,scene,kit,spot,{flyer=null,mainHeight=2.8}={}){
  const homeYaw=Math.atan2(-spot[0],-spot[2]);
  const root=new THREE.Group();root.name='Time explorer';root.position.set(...spot);root.rotation.y=homeYaw;scene.add(root);
  const rig=createHumanoidCharacter({version:1,id:'time-explorer',body:{preset:'normal',height:1.7},
    face:{preset:'round',expression:'smile'},skin:{color:'#c99770'},
    clothing:{top:{style:'long_sleeve_shirt',color:'#bc9c65'},bottom:{style:'trousers',color:'#53705b'},footwear:{style:'boots',color:'#674b38'}}});
  root.add(rig.root);
  const {mesh,matte,box}=kit,hat=matte(0xc7ab71),band=matte(0x694b32),dark=matte(0x394144);
  const head=rig.joints.get('head');
  mesh(new THREE.CylinderGeometry(.24,.24,.045,20),hat,0,.19,0,1,1,1,head);
  mesh(new THREE.CylinderGeometry(.13,.175,.14,16),hat,0,.26,0,1,1,1,head);
  mesh(new THREE.CylinderGeometry(.177,.177,.035,16),band,0,.21,0,1,1,1,head);
  const chest=rig.joints.get('chest');
  mesh(kit.round,band,0,.10,-.18,.19,.25,.15,chest);
  for(const side of [-1,1]){
    mesh(box,band,side*.145,.04,.133,.039,.28,.022,chest).rotation.z=side*.08;
    mesh(box,matte(0xb7a384),side*.145,-.05,.149,.051,.037,.019,chest);
  }
  const prop=(name)=>{const g=new THREE.Group();g.name=name;root.add(g);return g;};
  // Small compact camera, lens and viewfinder; carried near the chest between photos.
  const camera=prop('Explorer field camera'),lensGeo=new THREE.CylinderGeometry(1,1,1,12);
  mesh(box,dark,0,0,0,.25,.13,.085,camera);
  mesh(lensGeo,matte(0x25282a),0,0,.068,.077,.06,.077,camera).rotation.x=Math.PI/2;
  mesh(lensGeo,matte(0x6997ad),0,0,.105,.052,.017,.052,camera).rotation.x=Math.PI/2;
  mesh(box,matte(0xc6c4b3),.074,.075,0,.06,.024,.046,camera);
  mesh(box,matte(0x344d5a),-.081,.026,-.045,.047,.032,.01,camera);
  // A field notebook, paper edges, spine and harmless decorative ink marks.
  const book=prop('Explorer field notebook'),paper=matte(0xfff1cf),ink=matte(0x8f8a77);
  mesh(box,band,0,0,0,.235,.036,.18,book);
  mesh(box,paper,0,.025,0,.214,.024,.164,book);
  mesh(box,band,-.112,.024,0,.013,.023,.169,book);
  for(let i=0;i<3;i++)mesh(box,ink,.005,.039,-.04+i*.035,.125-.02*i,.003,.009,book);
  const pencil=prop('Explorer pencil');
  mesh(box,matte(0xd9a845),0,0,0,.13,.013,.013,pencil);
  mesh(new THREE.ConeGeometry(.009,.026,6),dark,.078,0,0,1,1,1,pencil).rotation.z=-Math.PI/2;

  const turn=createRigRotator(rig),face=createNpcFace(rig,{blinkInterval:4.3,initialPhase:.8});
  const left=rig.sockets.get('leftHand'),right=rig.sockets.get('rightHand');
  const lp=new THREE.Vector3(),rp=new THREE.Vector3(),desired=new THREE.Vector3();
  const weights={photo:0,note:0,point:0,shield:0,sky:0};
  let time=0,lookYaw=0,lookPitch=0,activity='observe',focusId=null;
  function update(dt,animals=[],weather={}){
    if(!Number.isFinite(dt)||dt<0)return;
    time+=dt;
    let local=time%period,entry=routine[0];
    for(const item of routine){if(local<item.seconds){entry=item;break;}local-=item.seconds;}
    const reaction=animals.find(a=>a.task==='reaction');
    const target=reaction??animals[entry.target]??animals[0];
    activity=weather.flyover>.22?'skywatch':weather.wind>.45||weather.rain>.35?'shelter':reaction?'point':entry.task;
    focusId=activity==='skywatch'?'pterosaur':target?.id??null;
    if(activity==='skywatch'&&flyer)desired.copy(flyer.position);
    else desired.set(target?.x??0,target?mainHeight*(target.scale??1):2.05,target?.z??0);
    const yaw=Math.atan2(desired.x-spot[0],desired.z-spot[2]);
    const targetYaw=homeYaw+clamp(angle(yaw-homeYaw),-1.2,1.2);
    root.rotation.y+=clamp(angle(targetYaw-root.rotation.y),-.68*dt,.68*dt);
    const pitch=Math.atan2(desired.y-1.5,Math.hypot(desired.x-spot[0],desired.z-spot[2]));
    lookYaw=ease(lookYaw,clamp(angle(yaw-root.rotation.y),-.72,.72),dt,3);
    lookPitch=ease(lookPitch,clamp(-pitch,-.5,.18),dt,3);
    const wanted={photo:activity==='photograph',note:activity==='notes',point:activity==='point',shield:activity==='shelter',sky:activity==='skywatch'};
    for(const key of Object.keys(weights))weights[key]=ease(weights[key],+wanted[key],dt,2.8);
    // A crossfade between readable poses, all rig joints restored before adding offsets.
    const {photo:p,note:n,point:q,shield:w,sky:s}=weights;
    const busy=Math.min(1,p+n+q+w+s);
    rig.reset();
    turn('chest',.012*Math.sin(time*2)+.045*n,.06*lookYaw,.018*Math.sin(time*.8)*(1-busy));
    turn('head',lookPitch*(1-n)+.37*n-.05*s+.025*Math.sin(time*1.9)*(1-busy),lookYaw*(1-.8*n),-.07*w);
    turn('leftShoulder',-1.20*p-.80*n-.06*w,0,-.50*p-.48*n);
    turn('leftElbow',-1.67*p-1.10*n-.06*w);
    turn('rightShoulder',-1.20*p-.79*n-1.55*q-1.85*w-1.85*s,-.22*n,.50*p+.66*n+.12*q+.24*w+.15*s);
    turn('rightElbow',-1.67*p-1.05*n-.25*q-1.0*w-.4*s+.10*n*Math.sin(time*7));
    turn('rightWrist',.12*n*Math.sin(time*7),0,.08*n*Math.cos(time*7));
    face.update(dt,{expression:'smile',lookYaw:lookYaw*.7,lookPitch:-lookPitch});
    root.updateMatrixWorld(true);
    root.worldToLocal(left.getWorldPosition(lp));root.worldToLocal(right.getWorldPosition(rp));
    camera.position.set(0,1.19,.18).lerp(desired.copy(lp).add(rp).multiplyScalar(.5),p);
    camera.position.y+=.045*p;camera.position.z+=.033*p;
    camera.rotation.x=lookPitch*p*.45;
    book.position.set(.25,.94,.12).lerp(lp,n);
    book.position.y+=.038*n;
    book.rotation.set(1.24*(1-n)+.12*n,0,-.10*(1-n));
    pencil.position.copy(book.position).add(desired.set(0,.047,.015).applyQuaternion(book.quaternion)).lerp(rp,n);
    pencil.position.x+=.055*n;pencil.position.y-=.014*n;
    pencil.rotation.set(0,0,-.30*n+.09*n*Math.sin(time*7));
  }
  function reset(){
    time=lookYaw=lookPitch=0;root.rotation.y=homeYaw;activity='observe';focusId=null;
    for(const key of Object.keys(weights))weights[key]=0;
    face.reset();rig.reset();update(0);
  }
  reset();
  return {id:'explorer',object:root,hit:createHitBox(THREE,root,{radius:.83,y:.85}),onTap(){},reset,update,
    get state(){return {activity,focusId,...weights};}};
}
