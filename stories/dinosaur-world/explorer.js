import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createHitBox } from '../../core/story-scene.js';
export function createExplorer(THREE, scene, kit, spot) {
  const root=new THREE.Group();root.name='Time explorer';root.position.set(...spot);root.rotation.y=Math.atan2(-spot[0],-spot[2]);scene.add(root);
  const rig=createHumanoidCharacter({version:1,id:'time-explorer',body:{preset:'normal',height:1.7},
    face:{preset:'round',expression:'smile'},skin:{color:'#c99770'},
    clothing:{top:{style:'long_sleeve_shirt',color:'#bc9c65'},bottom:{style:'trousers',color:'#53705b'},footwear:{style:'boots',color:'#674b38'}}});
  root.add(rig.root);
  const {mesh,matte}=kit, hat=matte(0xc7ab71), band=matte(0x694b32);
  const head=rig.joints.get('head');
  mesh(new THREE.CylinderGeometry(.24,.24,.045,20),hat,0,.19,0,1,1,1,head);
  mesh(new THREE.CylinderGeometry(.13,.175,.14,16),hat,0,.26,0,1,1,1,head);
  mesh(new THREE.CylinderGeometry(.177,.177,.035,16),band,0,.21,0,1,1,1,head);
  const chest=rig.joints.get('chest');
  mesh(kit.round,band,0,.1,-.18,.19,.25,.15,chest);
  return {id:'explorer',object:root,hit:createHitBox(THREE,root,{radius:.83,y:.85}),onTap(){},reset(){rig.reset();},update(){/* deliberately quiet during wide shots */}};
}
