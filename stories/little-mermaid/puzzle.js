import { createTreasureScene } from './treasure-scene.js';
import { disposeObjectTree } from '../../core/scene-loader.js';

// A puzzle-specific arrangement in the existing Scene 2 underwater setting.
export function createMermaidPuzzle({ THREE, audio, reducedMotion }) {
  const scene=new THREE.Scene();
  try {
    const storyScene=createTreasureScene({ THREE, scene, audio, reducedMotion });
    const objects=storyScene.puzzlePieces;
    const definitions=[
      ['spoon',[2.4,.8,2.1],1.2,.4],
      ['mirror',[-1.8,1,2.1],1.35,-.2],
      ['music-box',[1.1,.65,2.7],1.35,.2],
      ['chest',[-3.1,.7,.2],1.5,.35],
      ['crab-1',[3.1,.7,-.1],1.25,-.4],
      ['starfish-1',[-.25,.45,3.3],1.0,0],
      ['clownfish',[-2.6,3,-.7],1.1,1.1],
      ['blue-tang',[2.65,3.1,-1],1.15,-1.1],
      ['shipwreck',[-2.5,1.5,-4.2],2.8,.3],
      ['hero',[0,2.5,-.4],2.4,0],
    ];
    const pieces=definitions.map(([id,position,size,yaw])=>({id,object:objects[id],position,size,yaw,snapPixels:85}));
    if(pieces.some(p=>!p.object)) throw new Error('Missing Scene 2 puzzle model');
    return {
      scene, pieces,
      hide:pieces.map(p=>p.object.parent?.name?.startsWith('Fish school') ? p.object.parent : p.object),
      camera:{position:[0,6.5,14],target:[0,1.4,0],fov:45,referenceAspect:1.25},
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
