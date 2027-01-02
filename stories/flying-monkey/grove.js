import { addGroup } from '../../core/geometry.js';
import { createGroundMesh, hash2, waves } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { hold } from '../../core/story-timeline.js';

export const TREES = Object.freeze([
  { x:-2.95,z:-2.35,side:1,branchX:-1.62,branchZ:-1.25,branchY:2.74 },
  { x:2.95,z:-2.35,side:-1,branchX:1.62,branchZ:-1.25,branchY:2.74 },
]);
export const groundHeight = (x,z) => Math.max(0, Math.min(1,(Math.hypot(x,z)-9)/13)) * (1.4 + 2.1*waves(x,z,.6));
export function groveCameraGround(x,z){
  for(const tree of TREES) if(Math.hypot(x-tree.x,z-tree.z)<.66) return 8;
  return groundHeight(x,z);
}

function beam(THREE,kit,parent,a,b,r,color){
  const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),v=to.clone().sub(from), c=from.clone().add(to).multiplyScalar(.5);
  const branch=kit.mesh(kit.trunk,kit.matte(color),c.x,c.y,c.z,r,v.length(),r,parent);
  branch.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  return branch;
}
const greens=[0x487d39,0x5d9942,0x7cad49,0x8fb94e,0x386c41];

function storyTree(THREE,scene,kit,info,index,sound){
  const {x,z,side}=info, {mesh,matte,round,facet}=kit;
  const object=addGroup(THREE,scene,'Mango tree '+(index+1),x,0,z);
  const bark=0x856043, old=0x69482e;
  beam(THREE,kit,object,[0,0,0],[0,2.85,0],.58,bark);
  beam(THREE,kit,object,[0,2.62,0],[-side*.16,5.35,-.12],.46,bark);
  beam(THREE,kit,object,[0,4.8,0],[side*.28,7.55,-.35],.33,bark);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    beam(THREE,kit,object,[.04,.47,0],[Math.sin(a)*1.20,.06,Math.cos(a)*1.20],.23,old);
  }
  // Accessible branch: two units of open timber in front of leaves; top at y≈2.78.
  beam(THREE,kit,object,[0,2.53,0],[0,2.55,1.02],.34,bark);
  beam(THREE,kit,object,[0,2.55,1.02],[side*1.49,2.55,1.20],.32,bark);
  beam(THREE,kit,object,[side*.62,2.53,.5],[side*1.47,2.95,.42],.19,bark);
  for(const [a,b,r] of [
    [[0,4.0,0],[-side*1.85,5.5,.1],.29],
    [[0,4.85,0],[side*1.65,6.25,-.1],.28],
    [[0,5.0,0],[.1,6.1,-1.55],.24],
  ])beam(THREE,kit,object,a,b,r,bark);
  for(let i=0;i<7;i++){
    const a=i*2.4, barkDetail=mesh(facet,matte(old),Math.cos(a)*.49,.7+(i%4)*.50,Math.sin(a)*.49,.04,.37,.07,object);
    barkDetail.rotation.y=a;
  }
  const crown=addGroup(THREE,object,'Leaf crown',-side*.35,7.05,-.2);
  for(let i=0;i<12;i++){
    const a=i*2.39996, rad=i<8?1.55:.66, y=i<8?-.02:1.14;
    mesh(round,matte(greens[i%greens.length]),Math.cos(a)*rad,y+.19*Math.sin(i*1.7),Math.sin(a)*rad,1.40,1.05,1.34,crown);
  }
  // A few individually shaped broad leaves around the edge.
  for(let i=0;i<18;i++){
    const a=i*2.39996,r=2.25;
    const leaf=mesh(facet,matte(greens[(i+2)%greens.length]),Math.cos(a)*r,-.52+.22*Math.sin(i),Math.sin(a)*r,.24,.12,.62,crown);
    leaf.rotation.set(.42,a,-.25*Math.sin(a));
  }
  for(let i=0;i<5;i++){
    const a=(i-2)*.5;
    const fruit=mesh(round,matte(i%2?0xe9a936:0xf4bd4b),Math.sin(a)*1.7,-.92,Math.cos(a)*1.75,.18,.25,.17,crown);
    fruit.rotation.z=.18*Math.sin(a);
  }
  let time=index*.9,reaction=0,want=0;
  const rustle=createTapReaction({duration:2.2,apply(p){want=hold(p*2.2,[0,1.3],.5);},rest(){want=0;}});
  const hit=createHitBox(THREE,object,{y:2.0,radius:.78});
  return {id:'tree-'+(index+1),object,hit,onTap(){rustle.trigger();sound('leaves');},
    update(dt){time+=dt;rustle.update(dt);reaction+=Math.max(-dt*2,Math.min(dt*2,want-reaction));
      crown.rotation.z=.015*Math.sin(time*1.3)+reaction*.045*Math.sin(time*5);
      crown.rotation.x=.012*Math.cos(time*.9);},
    reset(){time=index*.9;reaction=want=0;rustle.reset();crown.rotation.set(0,0,0);}
  };
}

export function createGrove(THREE,scene,kit,{sound}){
  const {mesh,matte,round,facet,trunk}=kit;
  addSkyDome(THREE,scene,{top:0x75b8db,horizon:0xe8ebc8,radius:145,sun:{direction:[.45,.68,-.45],color:0xfff0b6,size:4.8}});
  const ground=createGroundMesh(THREE,{size:[180,180],segments:[90,90],height:groundHeight,name:'Forest ground',tint(x,z,c){
    const r=Math.hypot(x,z),h=hash2(x,z),w=waves(x,z,1.6);
    if(r<7&&Math.abs(z-1)<1.8) return c.setHex(h>.54?0xb5bc74:0xc0c67c);
    return c.setHex(w>.58?0x81a84e:h>.55?0x77a151:0x71994c);
  }});
  scene.add(ground);
  const far=addGroup(THREE,scene,'Forest scenery');
  // Ring-shaped woodland around the clearing. Low-detail instanced foliage and tapered
  // trunks leave the two climbing trees as the readable focal objects.
  for(let ring=0;ring<3;ring++){
    const count=[23,38,54][ring],radius=[14,29,51][ring];
    for(let i=0;i<count;i++){
      const a=(i+ring*.38)*Math.PI*2/count;
      const r=radius+3*(hash2(i,ring)-.5),x=Math.cos(a)*r,z=Math.sin(a)*r;
      const y=groundHeight(x,z),h=5.8+hash2(i+9,ring)*4.1,wide=.8+hash2(i,ring+1)*.7;
      mesh(trunk,matte(0x745b3c),x,y+h*.44,z,.36*wide,h*.88,.36*wide,far);
      for(let j=0;j<4;j++){
        const t=j*2.4+a,rr=j===3?0:1.02*wide;
        mesh(round,matte(greens[(j+i+ring)%5]),x+Math.cos(t)*rr,y+h*(j===3?.93:.79),z+Math.sin(t)*rr,1.65*wide,h*.24,1.65*wide,far);
      }
    }
  }
  for(let i=0;i<15;i++){
    const a=i*2.39996,r=69+hash2(i,3)*14;
    mesh(round,matte(i%2?0x759e86:0x86a88c),Math.cos(a)*r,2,Math.sin(a)*r,16+hash2(i,2)*15,10+hash2(i,9)*8,16,far);
  }
  for(let i=0;i<9;i++){
    const a=i*2.4;
    for(let j=0;j<4;j++) mesh(round,matte(0xfff5df),Math.cos(a)*52+(j-1.5)*3,23+4*Math.sin(i)+.5*Math.sin(j),Math.sin(a)*52,3.8,1.1,2.4,far);
  }
  batchStaticMeshes(THREE,far);
  const border=addGroup(THREE,scene,'Clearing plants');
  for(let i=0;i<65;i++){
    const angle=i*2.39996,r=6.3+hash2(i,4)*6.2,x=Math.cos(angle)*r,z=Math.sin(angle)*r;
    const y=groundHeight(x,z),scale=.7+hash2(i,7)*.9;
    for(let j=0;j<4;j++){
      const t=angle+j*1.57;
      const leaf=mesh(facet,matte(greens[(j+i)%5]),x+Math.sin(t)*.26*scale,y+.4*scale,z+Math.cos(t)*.26*scale,.15*scale,.49*scale,.055*scale,border);
      leaf.rotation.set(.6*Math.cos(t),t,.75*Math.sin(t));
    }
    if(i%4===0) {
      mesh(round,matte(i%8?0xffc75a:0xeeb2bc),x,y+.70*scale,z,.19*scale,.14*scale,.19*scale,border);
      mesh(round,matte(0xa76538),x,y+.79*scale,z,.075*scale,.055*scale,.075*scale,border);
    }
    if(i%6===0) mesh(facet,matte(0xb4b6a0),x+.5,y+.20,z,.49,.28,.38,border);
  }
  batchStaticMeshes(THREE,border);
  const trees=TREES.map((info,i)=>storyTree(THREE,scene,kit,info,i,sound));
  // Three large mangoes on a low stone, within the opening view and easy to tap.
  const fruit=addGroup(THREE,scene,'Mangoes',.25,.16,2.6);
  mesh(round,matte(0xa6a18a),0,-.09,0,.65,.22,.53,fruit);
  const basket=addGroup(THREE,fruit,'Fruit motion',0,.24,0);
  for(let i=0;i<3;i++){
    const f=mesh(round,matte(i===1?0xe89435:0xf1b743),(i-1)*.27,0,i===1?-.16:.1,.23,.28,.20,basket);f.rotation.z=(i-1)*.30;
    mesh(facet,matte(0x608c39),(i-1)*.27+.07,.23,i===1?-.16:.1,.12,.03,.11,basket);
  }
  let time=0,reaction=0,want=0;
  const bounce=createTapReaction({duration:2,apply(p){want=hold(p*2,[0,1.2],.4);},rest(){want=0;}});
  const mangoes={id:'mangoes',object:fruit,hit:createHitBox(THREE,fruit,{radius:.66,y:.25}),onTap(){bounce.trigger();sound('fruit');},
    update(dt){time+=dt;bounce.update(dt);reaction+=Math.max(-dt*3,Math.min(dt*3,want-reaction));basket.position.y=.24+reaction*.30*Math.abs(Math.sin(time*6));basket.rotation.y=reaction*.3*Math.sin(time*3);},
    reset(){time=reaction=want=0;bounce.reset();basket.position.y=.24;basket.rotation.y=0;}};
  return {trees,mangoes};
}
