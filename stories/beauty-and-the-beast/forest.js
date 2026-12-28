import {addGroup} from '../../core/geometry.js';
import {createPatternGround,hash2} from '../../core/terrain.js';
import {createHitBox} from '../../core/story-scene.js';
import {hold} from '../../core/story-timeline.js';
import {castle} from './castle.js';

const TAU=2*Math.PI;

export function forestGround(x,z){
  if(Math.abs(x)<9&&z<-11&&z>-20)return 10;
  return Math.hypot(x,z)>13?8:0;
}
export function woodland(THREE,scene,{mesh,box,matte,facet,round},snow=false,{avenue=false,openGarden=false}={}){
  scene.add(createPatternGround(THREE,{size:224,segments:144,tint(x,z,h){
    const road=Math.abs(x-1.45*Math.sin(z*.52))<1.6||Math.abs(z+1)<1.15;
    if(snow)return (road?[0xc8d9e2,0xc0d4e1]:[0xeeeefc,0xfafaff])[+(h>.5)];
    return (road?[0xb09679,0xc2a687]:[0x496e62,0x587d68])[+(h>.5)];
  }}));
  const rows=[[],[],[],[],[],[]];
  for(let i=0;i<960;i++){
    const a=i*2.4,r=13+81*hash2(i,5)**2,x=r*Math.sin(a),z=r*Math.cos(a);
    if(z<0&&((Math.abs(x)<10&&r<24)||(avenue&&Math.abs(x)<13)))continue;
    const h=4+hash2(i,6)*8;
    const removable=openGarden&&r<56&&i%5!==0;
    rows[removable?4:0].push([x,h*.29,z,.52,h*.58,.52]);
    for(let j=0;j<3;j++)rows[removable?5:1].push([x,h*(.45+j*.19),z,h*(.24-j*.04),h*.55,h*(.24-j*.04)]);
    if(i<70)rows[2].push([88*Math.sin(a),0,88*Math.cos(a),17,h*2,16]);
  }
  for(let i=0;i<1100;i++){
    const x=hash2(i,12)*30-15,z=hash2(i,13)*30-15;
    if(Math.abs(x)<3||Math.abs(z+1)<1.4)continue;
    const s=.06+.32*hash2(i,17);
    rows[3].push([x,.04,z,s,s*1.4,s]);
  }
  const dummy=new THREE.Object3D();
  function batch(index,name,geo,palette){
    const list=rows[index],group=new THREE.InstancedMesh(geo,matte(0xffffff),list.length);
    group.name=name;
    list.forEach(([x,y,z,w,h,d],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
      group.setMatrixAt(i,dummy.matrix);group.setColorAt(i,new THREE.Color(palette[i%palette.length]));
    });
    scene.add(group);
    return group;
  }
  batch(0,'Pine trunks',box,[0x584454,0x654951]);
  batch(1,'Forest canopy',new THREE.ConeGeometry(1,1,8),[0x214657,0x305865,snow?0xd8e5ec:0x3c706d,0x2d5655]);
  batch(2,'Violet peaks',round,[0x605c80,0x747699]);
  batch(3,'Heather and moss',facet,snow?[0xe7edf7,0xb8cfdf]:[0x6c9151,0x849762,0xbe839a,0x486d53]);
  if(openGarden){
    const trunks=batch(4,'Trees outside the small garden',box,[0x584454,0x654951]);
    const crowns=batch(5,'Canopy outside the small garden',new THREE.ConeGeometry(1,1,8),[0x214657,0x305865,0x3c706d,0x2d5655]);
    return expanded=>{trunks.visible=crowns.visible=!expanded;};
  }
}
export function forest(THREE,scene,kit,sound){
  woodland(THREE,scene,kit);
  const {mesh,box,round,matte}=kit,keep=castle(THREE,scene,kit,-14);
  const post=addGroup(THREE,scene,'Fork marker',-2.3,0,-1.4);
  mesh(box,matte(0x654845),0,1,0,.17,2,.17,post);
  const signs=addGroup(THREE,post,'Turning arrows',0,1.55,0);
  for(const s of [-1,1]){
    mesh(box,matte(0xcc935b),s*.18,s*.23,0,1.35,.32,.22,signs);
    mesh(new THREE.ConeGeometry(.3,.43,4),matte(0xe9c18c),s*.96,s*.23,0,1,1,1,signs).rotation.z=-s*Math.PI/2;
  }
  const swarm=addGroup(THREE,scene,'Firefly trail',2,1,-2);
  const lights=new THREE.MeshBasicMaterial({color:0xffee90});
  const bugs=Array.from({length:19},(_,i)=>{
    const b=addGroup(THREE,swarm,'Glow '+i);
    mesh(round,lights,0,0,0,.045,.055,.045,b);return b;
  });
  // The guiding swarm stays readable against a wider field of drifting lights.
  const fieldCount=184;
  const field=new THREE.InstancedMesh(kit.facet,lights,fieldCount);
  field.name='Fireflies among the pines';
  field.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  field.frustumCulled=false;
  scene.add(field);
  const mote=new THREE.Object3D(),lightColor=new THREE.Color();
  const points=Array.from({length:fieldCount},(_,i)=>{
    const near=i<54,spread=near?8.9:35;
    return [(hash2(i,34)*2-1)*spread,
      .33+hash2(i,42)*(near?3.3:7.1),
      near?hash2(i,21)*15-9:hash2(i,29)*45-37,
      hash2(i,19)*TAU];
  });

  const garden=addGroup(THREE,scene,'Luminous castle flowers',0,0,-8.65);
  const petals=[0xd688ae,0xceabfa,0xffc084].map(color=>
    new THREE.MeshLambertMaterial({color,emissive:color,emissiveIntensity:.32}));
  const core=new THREE.MeshLambertMaterial({color:0xffdfa4,emissive:0xffbd63,emissiveIntensity:.75});
  const green=matte(0x416953);
  const stem=new THREE.CylinderGeometry(.021,.031,1,6);
  for(let i=0;i<24;i++){
    const side=i%2?1:-1;
    const x=side*(2.6+hash2(i,116)*3.6),z=hash2(i,117)*4-2;
    const h=.31+hash2(i,118)*.59,r=.085+hash2(i,119)*.069;
    mesh(stem,green,x,h/2,z,1,h,1,garden);
    mesh(round,green,x+side*.09,h*.51,z,.126,.044,.071,garden).rotation.z=side*.38;
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      mesh(round,petals[i%petals.length],x+r*Math.sin(a),h,z+r*Math.cos(a),r*.85,r*.52,r*.85,garden);
    }
    mesh(kit.facet,core,x,h+.037,z,r*.69,r*.74,r*.69,garden);
  }
  const clocks=[5,5,5,5];
  const targets=[keep.object,post,swarm].map((object,i)=>({
    id:['castle','sign','fireflies'][i],object,hit:createHitBox(THREE,object,{radius:i===0?3:1,y:[3,1.4,0][i]}),
    onTap(){clocks[i]=0;sound(['hello','book','greet'][i]);}
  }));
  targets.push({id:'luminous-flowers',object:garden,hit:createHitBox(THREE,garden,{radius:3.15,y:.6}),
    onTap(){clocks[3]=0;sound('hello');}});
  function update(dt,t,guide,shine){
    const [light,turn,lift,bloom]=clocks.map((v,i)=>hold(clocks[i]=v+dt,[0,1.6],.65));
    keep.light(Math.max(light,shine));signs.rotation.y=turn*1.35;
    swarm.position.set(2-guide*2,1+lift+guide,-2-guide*8);
    const ready=Math.max(bloom,shine*.62);
    petals.forEach((material,i)=>{material.emissiveIntensity=.25+.10*Math.sin(t*.9+i*1.8)+.87*ready;});
    core.emissiveIntensity=.6+.12*Math.sin(t*1.2)+1.1*ready;
    points.forEach(([x,y,z,phase],i)=>{
      const pulse=.42+.58*Math.pow(.5+.5*Math.sin(t*1.66+phase),3);
      mote.position.set(x+.56*Math.sin(t*.46+phase),y+.41*Math.cos(t*.68+phase),z+.48*Math.cos(t*.39+phase));
      mote.scale.setScalar((i<54?.054:.087)*(.55+.74*pulse));
      mote.updateMatrix();
      field.setMatrixAt(i,mote.matrix);
      field.setColorAt(i,lightColor.setHex(i%4===0?0xccefb0:0xffdf7d).multiplyScalar(.29+.87*pulse));
    });
    field.instanceMatrix.needsUpdate=true;
    field.instanceColor.needsUpdate=true;
    bugs.forEach((b,i)=>b.position.set(Math.sin(i*4+t*.8),.57*Math.cos(i+t),1.2*Math.cos(i*3+t*.55)));
  }
  return {targets,update,reset(){clocks.fill(5);}};
}
