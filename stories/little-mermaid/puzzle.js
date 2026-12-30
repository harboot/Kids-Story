import { createTreasureScene } from './treasure-scene.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { seaFloorHeight } from './sea-floor.js';

// A puzzle-specific arrangement in the existing Scene 2 underwater setting.
export function createMermaidPuzzle({ THREE, audio, reducedMotion }) {
  const scene=new THREE.Scene();
  try {
    const storyScene=createTreasureScene({ THREE, scene, audio, reducedMotion });
    const objects=storyScene.puzzlePieces;
    // The same arrangement is used in both orientations.
    // Stone tops follow the actual sand height. Every piece rests on its own stone.
    const definitions=[
      ['spoon',[-2.0,1.4],2.2,.4,1.2],
      ['mirror',[2.3,1],2.2,-.2,.85],
      ['music-box',[-3.6,-1.1],2.25,.2,1.15],
      ['chest',[-2.3,-2.5],2.4,.35,1.25],
      ['crab-1',[3.6,-1.1],1.9,-.4,1.0],
      ['starfish-1',[1.3,2.2],2,0,1.1],
      ['hero',[0,-1.0],3,0,1.05],
    ];
    const pieces=definitions.map(([id,[x,z],size,yaw,radius])=>({id,object:objects[id],position:[x,seaFloorHeight(x,z)+.22,z],size,yaw,radius,grounded:true,snapPixels:90}));
    if(pieces.some(p=>!p.object)) throw new Error('Missing Scene 2 puzzle model');
    // Keep the original backdrop, but clear obstructions and all original story actors.
    const hide=Object.values(objects).map(object=>object.parent?.name?.startsWith('Fish school') ? object.parent : object);
    scene.traverse(object=>{if(['Light ray','Kelp','Kelp segments','Rock cliffs','Sea palace','Coral garden','Pebbles','Water dome'].includes(object.name))hide.push(object);});
    const backgroundFish=[];
    return {
      scene, pieces, hide,
      camera:{position:[0,4.7,9.6],target:[0,1.1,0],fov:42,yawLimit:.85},
      createDecor(target,items) {
        target.background=new THREE.Color(0x55b9d2);
        const stoneGeo=new THREE.CylinderGeometry(1,1.1,.24,12);
        const stoneMat=new THREE.MeshStandardMaterial({color:0x8da8a4,roughness:.9,flatShading:true});
        for(const item of items) {
          const {position,radius}=item.piece;
          const stone=new THREE.Mesh(stoneGeo,stoneMat);
          stone.name='Treasure stone'; stone.position.set(position[0],position[1]-.12,position[2]);
          stone.scale.set(radius,1,radius*.78); target.add(stone);
        }
        // Coral and rounded plants frame the play area without crossing target positions.
        const coralGeo=new THREE.SphereGeometry(1,12,8);
        const colors=[0xff8e9f,0xffc67e,0xb6a5e9,0x74c6ae];
        const locations=[[-5.7,-3.9],[5.7,-3.9],[-6.2,0],[6.2,0],[-5,-5.5],[5,-5.5]];
        locations.forEach(([x,z],i)=>{
          const y=seaFloorHeight(x,z), group=new THREE.Group();
          group.position.set(x,y,z);
          const stone=new THREE.Mesh(new THREE.SphereGeometry(.65,10,7),stoneMat);
          stone.scale.set(1,.38,.7);stone.position.y=.16;group.add(stone);
          for(let j=0;j<3;j++) {
            const coral=new THREE.Mesh(coralGeo,new THREE.MeshStandardMaterial({color:colors[(i+j)%colors.length],roughness:.8}));
            coral.position.set((j-1)*.3,.42+j*.08,(j%2)*.16);
            coral.scale.set(.19,.4+j*.08,.19);group.add(coral);
          }
          // Rounded flowing fronds sit behind the play area.
          const grassMat=new THREE.MeshStandardMaterial({color:i%2?0x258b79:0x3da58a,roughness:.8});
          for(let j=0;j<3;j++) {
            const x0=(j-1)*.24, h=1.0+j*.22;
            const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0,.15,-.35),new THREE.Vector3(x0+.25,h*.55,-.35),new THREE.Vector3(x0+.1,h,-.35));
            group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,8,.055,6,false),grassMat));
          }
          target.add(group);
        });
        for(let i=0;i<4;i++) {
          const source=objects[i%2?'blue-tang':'clownfish'], fish=source.clone(true);
          fish.name='Puzzle background fish'; fish.visible=true; fish.scale.multiplyScalar(.65);
          target.add(fish); backgroundFish.push(fish);
        }
      },
      update(time) {
        backgroundFish.forEach((fish,i)=>{
          const phase=time*.23+i*1.5;
          fish.position.set(Math.sin(phase)*5,2.4+(i%2)*.7+Math.sin(phase*1.6)*.15,-6.5-(i%2)*.6);
          fish.rotation.y=Math.cos(phase)>=0?Math.PI/2:-Math.PI/2;
          fish.traverse(node=>{if(node.name?.includes('tail')&&node.isGroup)node.rotation.y=Math.sin(time*5+i)*.28;});
        });
      },
      celebrate(target) {
        const group=new THREE.Group(), geometry=new THREE.SphereGeometry(.075,8,6);
        const material=new THREE.MeshBasicMaterial({color:0xe4ffff,transparent:true,opacity:.8,depthTest:false});
        for(let i=0;i<24;i++) group.add(new THREE.Mesh(geometry,material));
        target.add(group);
        return {
          update(t) {
            group.visible=t<2;
            group.children.forEach((bubble,i)=>bubble.position.set(Math.sin(i*7.3)*4.5,.4+((t*2+i*.37)%5),2));
          },
          dispose(){group.removeFromParent();geometry.dispose();material.dispose();},
        };
      },
      dispose(){storyScene.unload?.();},
    };
  } catch(error) { disposeObjectTree(scene); throw error; }
}
