import {addGroup} from '../../core/geometry.js';
import {createVillagePerson} from './characters.js';

const spec={name:'Prince',height:2.39,preset:'normal',skin:'#c58f70',hair:'side_parted',hairColor:'#513646',coat:'#385865',trousers:'#39384b',face:'square'};
export function spell(THREE,scene,kit,beast){
  const prince=createVillagePerson(THREE,scene,kit,'prince',{x:0,z:0,yaw:0},{spec,costume:'court'});
  beast.object.add(prince.object);
  const {mesh,box,round,matte}=kit,head=prince.rig.joints.get('head'),chest=prince.rig.joints.get('chest');
  const gold=matte(0xeab76e);
  const crown=addGroup(THREE,head,'Open golden crown',0,.389,-.012);
  mesh(new THREE.TorusGeometry(.178,.026,7,24),gold,0,0,0,1,1,.90,crown).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    mesh(new THREE.ConeGeometry(.050,.108,5),gold,.173*Math.sin(a),.058,.163*Math.cos(a),1,1,1,crown);
    if(i%2===0)mesh(kit.facet,matte(0xb27baf),.181*Math.sin(a),.028,.173*Math.cos(a),.024,.037,.027,crown);
  }
  for(const s of [-1,1]){
    mesh(box,gold,s*.092,.065,.194,.031,.31,.036,chest).rotation.z=-s*.61;
    mesh(round,gold,s*.25,.156,0,.145,.052,.17,chest);
  }
  mesh(round,gold,0,-.069,.204,.08,.092,.036,chest);
  mesh(round,matte(0x52bfad),0,-.069,.238,.054,.067,.023,chest);
  const halo=addGroup(THREE,scene,'Spell sparks');
  const light=new THREE.MeshBasicMaterial({color:0xffdf88});
  for(let i=0;i<72;i++){
    const a=i*2.4,r=.72+.16*Math.sin(i*1.7);
    mesh(kit.facet,light,r*Math.sin(a),1.65*Math.sin(i*.27),r*Math.cos(a),.063,.17,.063,halo);
  }
  const veil=new THREE.MeshBasicMaterial({color:0xfff2bc,transparent:true,opacity:0,depthWrite:false});
  mesh(round,veil,0,0,0,.96,1.74,.96,halo);
  function update(dt,changed,power,t){
    Object.assign(prince.travel,beast.travel);
    prince.update(dt);
    const {x,y,z}=beast.object.position;
    // Both forms share the same interactive root and shadow.
    prince.object.position.set(0,0,0);
    prince.object.rotation.set(0,0,0);
    prince.object.visible=changed;beast.rig.root.visible=!changed;
    halo.visible=power>.001;halo.position.set(x,y+1.5,z);halo.rotation.y=t*2.2;
    halo.scale.setScalar(.3+.75*power);veil.opacity=power**3;
  }
  function reset(){prince.reset();update(0,false,0,0);}
  reset();
  return {prince,halo,update,reset};
}
