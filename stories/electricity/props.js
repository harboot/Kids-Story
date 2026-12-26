import { createSceneKit } from '../../core/scene-kit.js';

export function createKit(THREE, scene) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round } = kit;
  const shapes = parent => ({
    box: (c,x,y,z,w,h,d) => mesh(box, matte(c), x,y,z,w,h,d,parent),
    ball: (c,x,y,z,a,b=a,d=a) => mesh(round, matte(c), x,y,z,a,b,d,parent),
    pipe: (c,x,y,z,a,b,h,n=12) => mesh(new THREE.CylinderGeometry(a,b,h,n),matte(c),x,y,z,1,1,1,parent),
    cone: (c,x,y,z,r,h,n=10) => mesh(new THREE.ConeGeometry(r,h,n), matte(c),x,y,z,1,1,1,parent),
  });
  return { ...kit, shapes };
}
