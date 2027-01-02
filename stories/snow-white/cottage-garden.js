import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createCottage } from './cottage.js';
import { DWARF_COLORS, roses } from './cottage-details.js';
import { forestGround,createSnowForest } from './forest.js';
import { hold } from '../../core/story-timeline.js';

export const GARDEN_COTTAGE_Z=-15.0;
export const cottageGardenGround=forestGround;
export const gardenClear=(x,z)=>Math.abs(x)<6.9&&z>GARDEN_COTTAGE_Z-5.6&&z<5.8||Math.hypot(x,z)<4.3||x>6&&x<13&&z<-6.5&&z>-12;
const TAU=Math.PI*2;
export function createCottageGarden(THREE,scene,kit,sound){
  const {mesh,box,round,matte,facet}=kit;
  createSnowForest(THREE,scene,kit,{dense:true,clear:gardenClear});
  const cottage=createCottage(THREE,scene,kit,sound,{exterior:true,z:GARDEN_COTTAGE_Z});
  const root=addGroup(THREE,scene,'Cottage flower garden');
  const b=(t,x,y,z,sx,sy,sz,p=root)=>mesh(box,matte(t),x,y,z,sx,sy,sz,p);
  const wood=0xa68b65,edge=0x80684e,soil=0x94765b;
  // Low fence around the flower garden, with both gates open to walking paths.
  for(const s of [-1,1]){
    for(let i=0;i<13;i++){const z=-9.6+i*.90,x=s*6.30;b(wood,x,.49,z,.14,.98,.15);mesh(new THREE.ConeGeometry(.12,.18,4),matte(edge),x,1.04,z,1,1,1,root);}
    for(const y of [.38,.76])b(wood,s*6.30,y,-4.20,.11,.115,10.8);
    for(let i=0;i<5;i++){const x=s*(2.0+i*.87),z=2.14;b(wood,x,.49,z,.15,.98,.14);mesh(new THREE.ConeGeometry(.12,.18,4),matte(edge),x,1.04,z,1,1,1,root);}
    for(const y of [.38,.76])b(wood,s*3.74,y,2.14,3.65,.115,.11);
  }
  // The central meeting takes place in front of the fence, not inside a wall of props.
  const steps=[];for(let i=0;i<19;i++){const z=-11.05+i*.60,x=.32*Math.sin(i*.42);const stone=mesh(facet,matte([0xb6ad9b,0xc7bdab,0xa9a89e][i%3]),x,.055,z,.63,.105,.37,root);stone.rotation.y=i*.65;steps.push(stone);}
  // Flowerbeds are batched and kept near the side fences and cottage.
  const parts=new Map(),dummy=new THREE.Object3D(),paint=new THREE.Color();
  function put(name,geo,t,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){let group=parts.get(name);if(!group){group={geo,items:[]};parts.set(name,group);}dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();group.items.push({matrix:dummy.matrix.clone(),t});}
  const stem=new THREE.CylinderGeometry(.7,1,1,5),cone=new THREE.ConeGeometry(1,1,4);
  const palettes=[[0xeaa6ad,0xd982a1,0xf1c17e],[0xeec46e,0xf5e8c4,0xe6a769],[0xa9a7db,0xd2b1dc,0x94afd6]];
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const cx=s*4.45,cz=-1.8-i*2.62;
    mesh(round,matte(soil),cx,.045,cz,1.55,.092,1.03,root);
    for(let k=0;k<12;k++){const a=k*TAU/12;mesh(facet,matte(0xb2a792),cx+1.55*Math.cos(a),.095,cz+1.03*Math.sin(a),.25,.19,.22,root).rotation.y=a;}
    for(let f=0;f<36;f++){
      const a=f*2.399963,r=Math.sqrt((f+.5)/36),x=cx+1.26*r*Math.cos(a),z=cz+.78*r*Math.sin(a),h=.29+(f%5)*.075;
      put('Cottage flower stems',stem,0x67935c,x,h/2,z,.018,h,.018);
      for(const sign of [-1,1])put('Cottage flower leaves',round,0x699650,x+sign*.067,h*.5,z,.075,.024,.036,0,a,-sign*.30);
      for(let j=0;j<5;j++){const t=j*TAU/5+a;put('Cottage flower petals',round,palettes[i][f%3],x+.078*Math.cos(t),h+.025,z+.078*Math.sin(t),.070,.033,.070);}
      put('Cottage flower hearts',facet,0xe8be64,x,h+.055,z,.049,.03,.049);
    }
  }
  // Raised kitchen garden with carrots and cabbage, behind the flowerbeds.
  for(const s of [-1,1]){
    const x=s*3.15,z=-9.55;
    b(soil,x,.105,z,2.55,.20,1.45);
    for(const q of [-1,1]){b(edge,x+q*1.30,.13,z,.12,.26,1.58);b(wood,x,.13,z+q*.76,2.65,.26,.12);}
    for(let i=0;i<12;i++){
      const xx=x-1.00+i%4*.66,zz=z-.46+Math.floor(i/4)*.46;
      if(s<0){put('Garden cabbages',round,0x8baa6b,xx,.32,zz,.21,.18,.21);for(let j=0;j<5;j++){const a=j*TAU/5;put('Cabbage leaves',round,0x729955,xx+.13*Math.sin(a),.235,zz+.13*Math.cos(a),.17,.06,.11,0,a,.2);}}
      else{put('Garden carrots',cone,0xe0a15d,xx,.23,zz,.08,.20,.08,Math.PI,0,0);for(let j=0;j<4;j++){const a=j*TAU/4;put('Carrot leaves',cone,0x5a8952,xx+.035*Math.sin(a),.40,zz+.035*Math.cos(a),.04,.24,.04,.24*Math.sin(a),a,.2);}}
    }
  }
  // Low grass and five-petal wildflowers flank, but don't cover, the sleeping area.
  for(let i=0;i<100;i++){
    const a=i*2.399963,r=3.25+(i%13)*.22,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(Math.abs(x)<1.35||x>0&&z>0||z<0&&Math.abs(x)>3.2)continue;
    for(let j=0;j<3;j++)put('Garden meadow grass',cone,[0x739556,0x83a664,0x6d8e50][j],x+.13*Math.sin(j*2.1),.14,z+.13*Math.cos(j*2.1),.04,.30,.04,.19,j*2.1,.14);
  }
  for(const [name,{geo,items}] of parts){const m=new THREE.InstancedMesh(geo,matte(0xffffff),items.length);m.name=name;items.forEach(({matrix,t},i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,paint.set(t));});root.add(m);}
  // A soft picnic quilt on an even grassy patch. The princess settles onto
  // it gently instead of striking the ground.
  const quilt=addGroup(THREE,root,'Garden picnic quilt',-2.42,.027,.20);
  b(0x8b6e72,0,0,0,3.25,.045,1.55,quilt);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)b((i+j)%2?0xd7bea0:0xd5a5a7,-1.39+i*.397,.024,-.59+j*.392,.382,.014,.38,quilt);
  for(const s of [-1,1])b(0xe8d4b5,0,.032,s*.755,3.17,.013,.035,quilt);
  // Rustic seat and watering can beside the bed of flowers.
  const bench=addGroup(THREE,root,'Garden bench',-4.58,0,-.55,.16);
  b(wood,0,.51,0,1.8,.14,.60,bench);for(const s of [-1,1]){b(edge,s*.70,.26,0,.16,.52,.43,bench);b(edge,s*.70,.78,-.24,.13,.78,.13,bench);}
  b(wood,0,1.04,-.25,1.8,.21,.12,bench);
  const can=addGroup(THREE,root,'Garden watering can',-4.12,0,1.35);
  mesh(new THREE.CylinderGeometry(.24,.27,.42,12),matte(0x8eb1b0),0,.24,0,1,1,1,can);
  mesh(new THREE.TorusGeometry(.25,.033,7,20,Math.PI),matte(0x6c9397),0,.43,0,1,1,1,can);
  mesh(new THREE.CylinderGeometry(.045,.065,.42,10),matte(0x8eb1b0),.34,.37,0,1,1,1,can).rotation.z=-1.02;
  mesh(new THREE.CylinderGeometry(.10,.075,.06,10),matte(0x6c9397),.52,.48,0,1,1,1,can).rotation.z=-1.02;
  const hit=createHitBox(THREE,can,{radius:.6,y:.35});let time=0,tap=4,amt=0;
  const drops=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.026,0),new THREE.MeshBasicMaterial({color:0x9bd7e3}),16);drops.name='Garden watering droplets';drops.frustumCulled=false;can.add(drops);
  const watering={id:'garden-watering-can',object:can,hit,onTap(){tap=0;sound('watering');},reset(){time=amt=0;tap=4;can.rotation.z=0;},update(dt){time+=dt;tap+=dt;const want=hold(tap,[0,1.55],.65);amt+=Math.max(-dt*1.8,Math.min(dt*1.8,want-amt));can.rotation.z=-.35*amt;drops.visible=amt>.04;
    for(let i=0;i<16;i++){const u=(time*1.3+i/16)%1;dummy.position.set(.56+u*.48,.49-u*u*.42,.035*Math.sin(i*2.4));dummy.scale.setScalar(amt*(1-u));dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);}drops.instanceMatrix.needsUpdate=true;}};
  // A rose arch over the path to the cottage.
  const arch=addGroup(THREE,root,'Garden rose arch',0,0,-5.4);
  for(const q of [-1,1]){for(const d of [-.22,.22])b(wood,q*1.45,1.3,d,.11,2.6,.11,arch);for(let i=0;i<5;i++)b(edge,q*1.45,.4+i*.48,0,.06,.06,.44,arch);}
  for(const d of [-.22,.22])mesh(new THREE.TorusGeometry(1.45,.055,7,24,Math.PI),matte(wood),0,2.58,d,1,.62,1,arch);
  roses(THREE,arch,'Arch roses',[-1,1].map(q=>[[q*1.45,0,.26],[q*1.42,1.3,.28],[q*1.4,2.5,.28],[q*1.02,3.2,.26],[q*.4,3.46,.24],[0,3.5,.24]]));
  // Washing day: seven little shirts, one for each dwarf, far to the side of the cottage.
  const line=addGroup(THREE,root,'Seven little shirts',9.3,0,-9.2,-.2),shirts=[];
  for(const q of [-1,1]){mesh(new THREE.CylinderGeometry(.07,.09,2.5,8),matte(edge),q*2.9,1.25,0,1,1,1,line);b(edge,q*2.9,2.35,0,.07,.07,.7,line);}
  b(0xe9dfc8,0,2.36,0,5.8,.025,.025,line);
  DWARF_COLORS.slice(0,7).forEach((tone,i)=>{const shirt=addGroup(THREE,line,'Little shirt '+i,-2.28+i*.76,2.35,0);b(tone,0,-.34,0,.4,.62,.07,shirt);for(const q of [-1,1]){b(tone,q*.27,-.17,0,.26,.17,.065,shirt).rotation.z=q*-.5;b(0xf3ead4,q*.13,0,0,.035,.12,.05,shirt);}b(0xf3ead4,0,-.05,.012,.16,.05,.06,shirt);shirts.push(shirt);});
  let wind=0;const laundry={reset(){wind=0;laundry.update(0);},update(dt){wind+=dt;shirts.forEach((shirt,i)=>{shirt.rotation.x=.16+.14*Math.sin(wind*1.7-i*.55);});}};
  // A straw beehive on a stool; a tap sends the bees round in a bigger circle.
  const hive=addGroup(THREE,root,'Garden beehive',4.6,0,.55,-.3),straw=matte(0xd9b063),band=matte(0xb98a45);
  b(wood,0,.5,0,.95,.08,.8,hive);for(const q of [-1,1])for(const d of [-1,1])b(edge,q*.36,.24,d*.28,.09,.48,.09,hive);
  mesh(new THREE.LatheGeometry([[.4,0],[.43,.12],[.42,.3],[.36,.48],[.24,.62],[.1,.69],[0,.7]].map(one=>new THREE.Vector2(...one)),18),straw,0,.54,0,1,1,1,hive);
  for(const [y,r] of [[.06,.425],[.19,.437],[.32,.42],[.45,.38],[.57,.3]])mesh(new THREE.TorusGeometry(r,.022,6,22).rotateX(Math.PI/2),band,0,.54+y,0,1,1,1,hive);
  mesh(round,matte(0x5d4630),0,.66,.4,.09,.075,.06,hive);
  const bees=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),matte(0xffffff),16);bees.name='Garden bees';bees.frustumCulled=false;hive.add(bees);
  for(let i=0;i<16;i++)bees.setColorAt(i,paint.set(i%2?0xf6f4ea:0xe8b23c));
  const hiveHit=createHitBox(THREE,hive,{radius:.62,y:.85});let buzz=0,call=4,busy=0;
  const beehive={id:'garden-beehive',object:hive,hit:hiveHit,onTap(){call=0;sound('bees');},reset(){buzz=busy=0;call=4;beehive.update(0);},update(dt){buzz+=dt;call+=dt;busy+=Math.max(-dt*1.6,Math.min(dt*1.6,hold(call,[0,2],.6)-busy));
    dummy.rotation.set(0,0,0);
    for(let i=0;i<8;i++){const a=buzz*(1.1+.1*(i%3))+i*TAU/8,r=.62+.12*(i%3)+.3*busy,y=.95+.16*Math.sin(buzz*1.7+i*2)+.4*busy*(i%3)/2;dummy.rotation.y=-a;dummy.position.set(r*Math.cos(a),y,r*Math.sin(a));dummy.scale.set(.03,.03,.045);dummy.updateMatrix();bees.setMatrixAt(i*2,dummy.matrix);dummy.position.y+=.035;dummy.scale.set(.05,.008,.022);dummy.updateMatrix();bees.setMatrixAt(i*2+1,dummy.matrix);}
    dummy.rotation.set(0,0,0);bees.instanceMatrix.needsUpdate=true;}};
  return {root,cottage,watering,beehive,laundry};
}
