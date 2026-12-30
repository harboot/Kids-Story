import { createTreasureScene } from './treasure-scene.js';
import { disposeObjectTree } from '../../core/scene-loader.js';

// A puzzle-specific arrangement in the existing Scene 2 underwater setting.
export function createMermaidPuzzle({ THREE, audio, reducedMotion }) {
  const scene=new THREE.Scene();
  try {
    const storyScene=createTreasureScene({ THREE, scene, audio, reducedMotion });
    const objects=storyScene.puzzlePieces;
    // The two layouts keep the same seven objects large and reachable in either orientation.
    const definitions=[
      ['spoon',[-2.5,3.1,0],[-.7,4,0],1.2,.4],
      ['mirror',[0,3.3,0],[.7,4,0],1.25,-.2],
      ['music-box',[2.5,3.1,0],[-.7,2.7,0],1.3,.2],
      ['chest',[-2.5,1.5,0],[.7,2.7,0],1.35,.35],
      ['crab-1',[0,1.6,0],[-.7,1.4,0],1.2,-.4],
      ['starfish-1',[2.5,1.5,0],[.7,1.4,0],1.2,0],
      ['hero',[0,.15,0],[0,.2,0],1.5,0],
    ];
    const pieces=definitions.map(([id,position,portraitPosition,size,yaw])=>({id,object:objects[id],position,portraitPosition,size,yaw,portraitScale:.88,snapPixels:90}));
    if(pieces.some(p=>!p.object)) throw new Error('Missing Scene 2 puzzle model');
    // Keep the original backdrop, but clear obstructions and all original story actors.
    const hide=Object.values(objects).map(object=>object.parent?.name?.startsWith('Fish school') ? object.parent : object);
    scene.traverse(object=>{if(['Light ray','Kelp','Rock cliffs','Sea palace'].includes(object.name))hide.push(object);});
    return {
      scene, pieces, hide,
      outlineColor:0x135767,
      camera:{position:[0,3.1,8.8],target:[0,2.1,0],fov:42,
        portrait:{position:[0,3.1,8.8],target:[0,2.1,0],fov:42}},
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
