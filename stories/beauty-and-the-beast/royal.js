import {createVillagePerson} from './characters.js';

// A woodland guardian with lynx ears, a silver ruff and budding antlers.
const beast={name:'Beast',height:2.35,preset:'heavy',skin:'#956554',hair:'short',hairColor:'#513646',coat:'#385865',trousers:'#39384b',face:'square'};
export function createRoyal(THREE,scene,kit,id,home,sound){
  const actor=createVillagePerson(THREE,scene,kit,id,home,{costume:'court',spec:beast,sound});
  actor.object.scale.setScalar(1.13);
  const {mesh,round,matte,box}=kit,head=actor.rig.joints.get('head'),chest=actor.rig.joints.get('chest');
  const fur=matte(0x513646),cream=matte(0xe2c6aa),gold=matte(0xeab76e),silver=matte(0xbaa9b4);
  for(const s of [-1,1]){
    mesh(round,fur,s*.204,.24,0,.097,.18,.09,head).rotation.z=-s*.47;
    mesh(round,matte(0xcf8877),s*.225,.265,.055,.05,.1,.04,head).rotation.z=-s*.47;
    for(const [x,y,h,a] of [[.12,.34,.32,.45],[.22,.52,.22,.68],[.17,.54,.21,-.22]]){
      mesh(new THREE.CylinderGeometry(.023,.045,h,7),gold,s*x,y,-.08,1,1,1,head).rotation.z=-s*a;
    }
    for(let i=0;i<4;i++)mesh(round,i%2?fur:silver,s*(.245-i*.022),.02-i*.065,.01,.105,.15,.15,head).rotation.z=s*.35;
    mesh(round,cream,s*.065,-.065,.233,.1,.09,.105,head);
    mesh(round,fur,s*.31,.13,0,.21,.135,.24,chest);
    mesh(box,gold,s*.102,.055,.23,.034,.36,.038,chest).rotation.z=-s*.57;
  }
  mesh(round,matte(0x392936),0,-.008,.316,.075,.048,.056,head);
  mesh(round,gold,0,-.09,.255,.09,.105,.04,chest);
  mesh(round,matte(0x52bfad),0,-.09,.29,.06,.075,.026,chest);
  return actor;
}
