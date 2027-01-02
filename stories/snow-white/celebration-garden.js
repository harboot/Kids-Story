import {addGroup} from '../../core/geometry.js';
import {createHitBox} from '../../core/story-scene.js';
import {createRoyalGarden,createFountain} from './garden.js';
import {createSparkles} from '../../core/effects/sparkles.js';
import {hold,smooth} from '../../core/story-timeline.js';

export const REST={x:-.40,z:-2.08,deck:.19};
const TAU=Math.PI*2,DWARF_TONES=[0xf4c76b,0xf2e1ba,0xe7839c,0x8fc3d6,0xd0587a,0xb39ad6,0xf09a62];
export function createCelebrationGarden(THREE,scene,kit,sound){
  const {mesh,box,round,matte}=kit;
  const castle=createRoyalGarden(THREE,scene,kit);
  const fountain=createFountain(THREE,scene,kit,{x:-7.0,z:0,sound});
  const gold=matte(0xd6ad64),wood=matte(0x99674b),cream=matte(0xffe4bd),rose=matte(0xb94d73);
  const cyl=new THREE.CylinderGeometry(1,1,1,16);
  const rest=addGroup(THREE,scene,'Royal rest cushion',REST.x,0,REST.z);
  mesh(box,wood,0,.085,0,3.10,.17,1.18,rest);
  mesh(box,cream,0,.172,0,3.02,.035,1.10,rest);
  for(const x of [-1.50,1.50])mesh(box,gold,x,.10,0,.055,.19,1.20,rest);
  for(const z of [-.56,.56])mesh(box,rose,0,.185,z,2.94,.03,.055,rest);
  mesh(round,rose,-1.12,.21,0,.42,.10,.42,rest);

  const festival=addGroup(THREE,scene,'Celebration garlands');
  const palette=[0xcf5278,0xf4c76b,0x6eabbb,0xa58acc,0xf2e1ba];
  // Festival decoration stands off the dance floor and the main north-south path.
  for(const side of [-1,1]){
    const arch=addGroup(THREE,festival,'Celebration arch '+side,side*3.4,0,-7.4);
    for(const x of [-1.0,1.0]){
      mesh(cyl,wood,x,1.3,0,.075,2.6,.075,arch);
      mesh(cyl,gold,x,.14,0,.18,.28,.18,arch);
      mesh(round,gold,x,2.64,0,.135,.135,.135,arch);
    }
    mesh(new THREE.TorusGeometry(1,.075,8,24,Math.PI),wood,0,2.55,0,1,1,1,arch);
    for(let i=0;i<13;i++){
      const a=i*Math.PI/12,x=Math.cos(a),y=2.55+Math.sin(a);
      mesh(round,matte(0x55906b),x,y,.022,.19,.13,.13,arch);
      mesh(round,matte(palette[i%5]),x,y+.04,.12,.095,.095,.065,arch);
    }
    for(let i=0;i<7;i++){
      const x=-.85+i*.28,y=2.47-.34*(1-x*x);
      const flag=mesh(new THREE.CylinderGeometry(.16,0,.33,3),matte(palette[i%5]),x,y-.16,.04,1,1,.3,arch);
      flag.rotation.y=Math.PI/2;
      if(i<6){const nx=x+.28,ny=2.47-.34*(1-nx*nx),rope=mesh(box,gold,(x+nx)/2,(y+ny)/2,0,Math.hypot(nx-x,ny-y),.024,.024,arch);rope.rotation.z=Math.atan2(ny-y,nx-x);}
    }
  }
  // Small flower baskets placed around the festival, outside the actors' paths.
  for(const [x,z] of [[-3.25,-3.0],[3.25,-3.0],[-3.9,2],[3.9,2]]){
    const bouquet=addGroup(THREE,scene,'Celebration flower basket',x,0,z);
    mesh(new THREE.CylinderGeometry(.35,.25,.44,14),wood,0,.22,0,1,1,1,bouquet);
    mesh(new THREE.TorusGeometry(.35,.048,6,16),gold,0,.44,0,1,1,1,bouquet).rotation.x=Math.PI/2;
    for(let i=0;i<9;i++){const a=i*2.39996,r=.12+.13*(i%2),h=.48+.11*(i%3);mesh(round,matte(0x5c9b64),Math.sin(a)*r,.48,Math.cos(a)*r,.13,.19,.13,bouquet);mesh(round,matte(palette[i%5]),Math.sin(a)*r,h+.15,Math.cos(a)*r,.12,.10,.12,bouquet);}
  }

  // One flower from each friend, laid along the front of the cushion.
  const gifts=DWARF_TONES.map((tone,i)=>{const g=addGroup(THREE,rest,'Friend flower '+i,-1.32+i*.4,.2,.34);g.rotation.y=.3*Math.sin(i*2);
    mesh(cyl,matte(0x5c9b64),0,.02,0,.014,.34,.014,g).rotation.x=Math.PI/2;for(const q of [-1,1])mesh(round,matte(0x6fae6c),q*.05,.02,.05,.055,.014,.03,g).rotation.y=q*.6;
    for(let j=0;j<6;j++){const a=j*TAU/6;mesh(round,matte(tone),Math.cos(a)*.062,.06,-.17+Math.sin(a)*.062,.046,.024,.046,g);}mesh(round,gold,0,.078,-.17,.036,.022,.036,g);return g;});
  // A cake with seven candles on a round table.
  const table=addGroup(THREE,scene,'Celebration cake',-3.45,0,.5),paste=matte(0xfff3e2),pink=matte(0xf2b4bf),berry=matte(0xc2344a);
  mesh(cyl,wood,0,.36,0,.09,.72,.09,table);mesh(cyl,wood,0,.04,0,.32,.08,.32,table);mesh(new THREE.CylinderGeometry(.66,.74,.34,22,1,true),new THREE.MeshLambertMaterial({color:0xfaf0dc,side:THREE.DoubleSide,flatShading:true}),0,.58,0,1,1,1,table);mesh(cyl,cream,0,.745,0,.67,.03,.67,table);mesh(cyl,gold,0,.785,0,.5,.03,.5,table);
  for(const [r,y,h] of [[.42,.92,.26],[.31,1.15,.22],[.2,1.35,.19]]){mesh(cyl,paste,0,y,0,r,h,r,table);const n=Math.round(r*36);for(let i=0;i<n;i++){const a=i*TAU/n;mesh(round,i%2?pink:paste,Math.sin(a)*r,y+h*.42,Math.cos(a)*r,.045,.05,.03,table).rotation.y=a;if(i%3===0)mesh(round,berry,Math.sin(a)*(r-.04),y+h*.5+.03,Math.cos(a)*(r-.04),.032,.032,.032,table);}}
  const flames=[];for(let i=0;i<7;i++){const a=i*TAU/7,x=Math.sin(a)*.13,z=Math.cos(a)*.13;mesh(cyl,matte(DWARF_TONES[i]),x,1.52,z,.014,.15,.014,table);const flame=mesh(round,new THREE.MeshBasicMaterial({color:0xffcf6a}),x,1.63,z,.018,.034,.018,table);flame.name='Cake candle flame '+i;flames.push(flame);}
  const cakeHit=createHitBox(THREE,table,{radius:.7,y:.95}),sparkles=createSparkles(THREE,scene,{count:150,name:'Celebration fireworks',fog:false}),spot={x:0,y:0,z:0};let cakeTap=4;
  const ribbons=addGroup(THREE,scene,'Celebration flower drum',3.35,0,.45);
  mesh(cyl,rose,0,.39,0,.40,.62,.40,ribbons);
  mesh(cyl,cream,0,.72,0,.44,.065,.44,ribbons);
  mesh(cyl,gold,0,.12,0,.45,.09,.45,ribbons);
  for(let i=0;i<12;i++){const a=i*TAU/12;mesh(box,gold,Math.sin(a)*.4,.40,Math.cos(a)*.4,.036,.55,.036,ribbons).rotation.z=.12*(i%2?1:-1);}
  const hit=createHitBox(THREE,ribbons,{radius:.54,y:.45});
  const petals=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),96);
  petals.name='Celebration falling petals';petals.frustumCulled=false;petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(petals);
  const stars=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({color:0xffe8a0}),24);
  stars.name='Fading enchantment stars';stars.frustumCulled=false;stars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(stars);
  const dummy=new THREE.Object3D(),color=new THREE.Color();let time=0,react=4;
  for(let i=0;i<petals.count;i++)petals.setColorAt(i,color.setHex(palette[i%5]));
  petals.instanceColor.needsUpdate=true;
  function update(dt,joy=0,magic=0,flowers=7){
    time+=dt;react+=dt;cakeTap+=dt;sparkles.update(dt);
    gifts.forEach((gift,i)=>{const u=smooth(Math.max(0,Math.min(1,flowers-i)));gift.visible=u>.01;gift.scale.setScalar(Math.max(.01,u));gift.position.y=.2+.5*(1-u);});
    const lively=hold(cakeTap,[0,1.8],.5);flames.forEach((flame,i)=>{flame.scale.set(.018*(1+.5*lively),.034*(1+.12*Math.sin(time*9+i*2)+.9*lively),.018*(1+.5*lively));});
    const burst=Math.max(joy,hold(react,[0,1.8],.65));
    petals.visible=burst>.005;stars.visible=magic>.005;
    if(petals.visible)for(let i=0;i<petals.count;i++){
      const a=i*2.39996,u=(time*.26+i*.61803)%1,r=1.1+(i%13)*.25;
      dummy.position.set(Math.cos(a)*r+.26*Math.sin(time+i),.12+(1-u)*4.2,Math.sin(a)*r+.22*Math.cos(time+i));
      dummy.rotation.set(time*.7+i,i*.5,time*.9+i);const s=.045*burst*Math.sin(Math.PI*u);dummy.scale.set(s*1.2,s*.24,s*.75);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix);
    }
    if(stars.visible)for(let i=0;i<stars.count;i++){
      const a=i*TAU/stars.count+time*.5,u=(time*.47+i*.37)%1;
      dummy.position.set(REST.x+Math.cos(a)*1.35,.4+u*1.85,REST.z+Math.sin(a)*.76);
      dummy.rotation.set(0,a,time);dummy.scale.setScalar(.069*magic*Math.sin(Math.PI*u));dummy.updateMatrix();stars.setMatrixAt(i,dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;stars.instanceMatrix.needsUpdate=true;
  }
  const tints=[0xffd86b,0xff8fb4,0x8fd8ff,0xc9a2ff,0xfff2c8];let shots=0;
  /** One firework over the castle. */
  const firework=()=>{const i=shots++;Object.assign(spot,{x:[-7,6,-2,9,2.5][i%5],y:19+i%3*2.4,z:-25});sparkles.emit(spot,{amount:26,sphere:4.2,size:.42,life:1.9,tint:tints[i%5]});};
  const cake={id:'celebration-cake',object:table,hit:cakeHit,onTap(){cakeTap=0;sound('gem');sparkles.emit(Object.assign(spot,{x:-3.45,y:1.6,z:.5}),{amount:16,sphere:.8,size:.06,life:1.1,tint:tints[shots++%5]});}};
  return {castle,fountain,rest,cake,firework,drum:{id:'celebration-drum',object:ribbons,hit,onTap(){react=0;sound('hello');}},update,reset(){time=0;react=cakeTap=4;shots=0;sparkles.clear();update(0);}};
}
