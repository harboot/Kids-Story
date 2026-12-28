import {createVillagePerson} from './characters.js';

// A woodland guardian with lynx ears, a silver ruff and budding antlers.
const beast={name:'Beast',height:2.35,preset:'heavy',skin:'#956554',hair:'short',hairColor:'#513646',coat:'#385865',trousers:'#39384b',face:'square'};
export function createRoyal(THREE,scene,kit,id,home,sound,{ceremonial=false}={}){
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
    if(!ceremonial)mesh(round,cream,s*.065,-.065,.233,.1,.09,.105,head);
    mesh(round,fur,s*.31,.13,0,.21,.135,.24,chest);
    mesh(box,gold,s*.102,.055,.23,.034,.36,.038,chest).rotation.z=-s*.57;
  }
  if(ceremonial){
    // The bridge joins the brow to one snout and covers the rig's human nose.
    mesh(round,matte(0x9d705e),0,-.028,.215,.139,.158,.127,head);
    mesh(round,cream,0,-.115,.28,.157,.086,.115,head);
    mesh(round,matte(0x382936),0,-.065,.365,.082,.047,.052,head);
    const teal=matte(0x214650),trim=matte(0x9c633f);
    const hips=actor.rig.joints.get('hips');
    mesh(box,teal,0,-.018,.146,.41,.105,.09,hips);
    mesh(box,gold,0,-.016,.201,.10,.079,.029,hips);
    mesh(round,matte(0x52bfad),0,-.016,.221,.033,.027,.015,hips);
    for(const side of [-1,1]){
      const hand=actor.rig.joints.get(side<0?'leftElbow':'rightElbow');
      const boot=actor.rig.joints.get(side<0?'leftAnkle':'rightAnkle');
      // Back panels and embroidered collar keep the coat readable in a full orbit.
      mesh(round,teal,side*.154,-.145,-.155,.212,.273,.096,chest).rotation.z=-side*.31;
      mesh(box,gold,side*.175,.102,-.186,.147,.027,.047,chest).rotation.z=-side*.63;
      for(let i=0;i<3;i++){
        mesh(round,gold,side*.113,-.113-i*.084,.196,.027,.025,.017,chest);
        mesh(round,matte(i%2?0xbda9ae:0xd7c7c0),side*(.204-i*.042),-.127-i*.059,-.027,.116,.154,.146,head).rotation.z=side*.47;
      }
      if(hand)mesh(round,gold,0,-.185,0,.092,.036,.086,hand);
      if(boot){
        mesh(round,trim,0,.064,.055,.126,.123,.195,boot);
        mesh(box,gold,0,.102,.2,.077,.055,.034,boot);
      }
    }
  }else{
    mesh(round,matte(0x392936),0,-.008,.316,.075,.048,.056,head);
  }
  mesh(round,gold,0,-.09,.255,.09,.105,.04,chest);
  mesh(round,matte(0x52bfad),0,-.09,.29,.06,.075,.026,chest);
  return actor;
}
