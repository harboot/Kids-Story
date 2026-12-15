import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';

export function addMountainFlanks(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const range = addGroup(THREE, scene, 'Mountain ranges around the village');
  const high = matte(0x7d8e76), slopes = matte(0x728963), foothills = matte(0x849569);
  for (const [x,z,w,h,d] of [[-29,-9,11,11,12],[-32,-22,15,15,16],[-19,-34,13,14,11],
    [15,-35,13,13,13],[29,-24,14,16,17],[33,-6,13,12,13],[-31,14,11,9,11],[32,15,12,10,12]]) {
    mesh(facet,high,x,-.7,z,w,h,d,range);
    mesh(round,slopes,x+2.7,-1.8,z+2.65,w*.85,h*.68,d*.93,range);
    mesh(facet,foothills,x-3.6,-.6,z+5.4,w*.66,h*.49,d*.73,range);
  }
}

function addTropicalTree(THREE, kit, parent, x, z, h, i, bark, greens, trunk) {
  const { mesh, round, facet } = kit;
  mesh(trunk,bark,x,h*.48,z,.14+h*.042,h,.14+h*.042,parent).rotation.z = .08*Math.sin(i);
  if (i % 3 === 0) {
    for (let k=0;k<6;k++) {
      const angle = k*Math.PI/3+i;
      const frond = mesh(facet,greens[k%3],x+Math.cos(angle)*.87,h-.09,z+Math.sin(angle)*.87,1.13,.122,.27,parent);
      frond.rotation.set(0,-angle, .14);
    }
  } else {
    for (let k=0;k<3;k++) {
      const angle = k*2.1+i;
      mesh(round,greens[(i+k)%3],x+.78*Math.cos(angle),h+.28*k,z+.82*Math.sin(angle),1.43,.91+ .09*k,1.34,parent);
    }
  }
  for (let k=0;k<3;k++) {
    const angle = k*2.1+i;
    mesh(facet,greens[k],x+.52*Math.cos(angle),.24,z+.49*Math.sin(angle),.67,.39,.4,parent).rotation.y = angle;
  }
}

export function addTropicalFlanks(THREE, scene, kit, { river = false } = {}) {
  const { mesh, matte, round, facet } = kit;
  const forest = addGroup(THREE,scene,'Tropical forest along the clearing');
  const trunk = new THREE.CylinderGeometry(.3,.52,1,7);
  const bark = matte(0x665441);
  const greens = [0x486b48,0x5e844d,0x729753].map(matte);
  for (const side of [-1,1]) for (let row=0;row<3;row++) for (let i=0;i<9;i++) {
    const x = side*(16.7+row*3.72+.81*Math.sin(i*2.11+row));
    const z = -19.8+i*4.52+1.11*Math.cos(i*2.4+row);
    if (river && side === 1 && z < -2 && row === 0) continue;
    addTropicalTree(THREE,kit,forest,x,z,3.96+.25*((i*7+row)%8),i+row,bark,greens,trunk);
  }
  if (!river) return;
  const channel = addGroup(THREE,scene,'Meandering forest river');
  const center = z => 26+2.74*Math.sin(z*.133)+.94*Math.sin(z*.289);
  const strip = (half,y,color,name) => {
    const points=[], triangles=[];
    for(let i=0;i<=96;i++){
      const z = -41+i*.84;
      const x = center(z);
      points.push(x-half,y,z,x+half,y,z);
      if(i<96){const k=i*2;triangles.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    const geo = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setIndex(triangles);geo.computeVertexNormals();
    mesh(geo,matte(color),0,0,0,1,1,1,channel).name=name;
  };
  strip(3.27,.011,0x73826d,'River banks');
  strip(2.8,.026,0x487f85,'River water');
  strip(2.15,.034,0x4d8d92,'River current');
  const glints = matte(0x75a7a2);
  for(let i=0;i<26;i++){
    const z=-36+i*2.8;
    mesh(round,glints,center(z)+1.78*Math.sin(i*2.13),.041,z,.09,.011,.44,channel).rotation.y=.21;
    mesh(facet,bark,center(z)+ (i%2?3:-3.1),.12,z+.61,.24,.15,.33,channel);
  }
}

export function addTropicalForestRing(THREE, scene, kit, centerX, centerZ, innerRadius) {
  const forest = addGroup(THREE, scene, 'Outer tropical forest ring');
  const trunk = new THREE.CylinderGeometry(.3, .52, 1, 7);
  const bark = kit.matte(0x665441);
  const greens = [0x486b48, 0x5e844d, 0x729753].map(kit.matte);
  for (const [row, count] of [48, 56].entries()) {
    for (let i = 0; i < count; i++) {
      const angle = (i + row * .5) * 2 * Math.PI / count;
      const radius = innerRadius + row * 4 + .74 * Math.sin(i * 2.11);
      addTropicalTree(THREE, kit, forest, centerX + radius * Math.cos(angle),
        centerZ + radius * Math.sin(angle), 3.8 + .25 * ((i * 7 + row) % 8),
        i + row, bark, greens, trunk);
    }
  }
}

export function addFinaleAtmosphere(THREE, scene, kit, canPlant, reducedMotion) {
  const random = seededRandom(402);
  const grassShape = new THREE.BufferGeometry();
  grassShape.setAttribute('position', new THREE.Float32BufferAttribute([
    -.065, 0, 0, .035, 0, .025, -.14, .49, 0,
    -.035, 0, .025, .045, 0, -.03, .02, .65, .04,
    .01, 0, -.025, .08, 0, .012, .19, .39, -.065,
  ], 3));
  grassShape.computeVertexNormals();
  const windTime = { value: 0 };
  const grassMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  // Bend the tips in spatial waves while keeping the roots fixed.
  grassMaterial.onBeforeCompile = shader => {
    shader.uniforms.windTime = windTime;
    shader.vertexShader = 'uniform float windTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vec2 root = instanceMatrix[3].xz;
      float gust = sin(windTime * 1.7 - root.x * .56 - root.y * .31);
      transformed.x += position.y * position.y * (.35 + .57 * gust);
      transformed.z += position.y * position.y * .22 * gust;`,
    );
  };
  const locations = [];
  for (let i = 0; i < 2600; i++) {
    const x = (random() - .5) * 62;
    const z = (random() - .5) * 63 - 4;
    if (canPlant(x, z)) locations.push([x, z]);
  }
  const grass = new THREE.InstancedMesh(grassShape, grassMaterial, locations.length);
  grass.name = 'Windblown grass';
  grass.receiveShadow = true;
  const pose = new THREE.Object3D();
  const greens = [0x557640, 0x688c45, 0x859e54, 0x9ca852].map(color => new THREE.Color(color));
  locations.forEach(([x, z], i) => {
    pose.position.set(x, 0, z);
    pose.rotation.y = (random() - .5) * 1.2;
    pose.scale.setScalar(.43 + random() * .8);
    pose.updateMatrix();
    grass.setMatrixAt(i, pose.matrix);
    grass.setColorAt(i, greens[i % greens.length]);
  });
  scene.add(grass);
  const clouds = [[-26, 10, -33], [-10, 14, -40], [9, 12, -32], [29, 15, -37],
    [35, 11, -14], [-30, 13, 9], [21, 15, 15]].map(([x, y, z], i) => {
    const cloud = addGroup(THREE, scene, 'Drifting sunrise cloud', x, y, z);
    const cream = kit.matte(i % 2 ? 0xffebd0 : 0xffe0cd);
    for (const [px, py, w, h] of [[-2.4, 0, 2.65, .65], [0, .33, 3.5, 1.02],
      [2.4, -.04, 2.8, .68], [.95, .55, 2.2, .86]]) {
      kit.mesh(kit.round, cream, px, py, 0, w, h, 1.46, cloud);
    }
    return { cloud, x };
  });
  return {
    update(dt) {
      if (reducedMotion()) return;
      windTime.value += dt;
      for (const { cloud, x } of clouds) cloud.position.x = x + 4 * Math.sin(windTime.value * .09);
    },
    reset() {
      windTime.value = 0;
      for (const { cloud, x } of clouds) cloud.position.x = x;
    },
  };
}

export function addVillageLake(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const lake = addGroup(THREE, scene, 'Clear woodland lake', 11.8, 0, 13.1);
  const contour = new THREE.Shape();
  for (let i = 0; i < 40; i++) {
    const angle = i * Math.PI / 20;
    const radius = 1 + .09 * Math.sin(angle * 3) + .045 * Math.cos(angle * 5);
    const x = 6.4 * radius * Math.cos(angle), z = 5.2 * radius * Math.sin(angle);
    if (i === 0) contour.moveTo(x, z);
    else contour.lineTo(x, z);
  }
  contour.closePath();
  const shape = new THREE.ShapeGeometry(contour);
  const surface = (material, y, scale) =>
    mesh(shape, material, 0, y, 0, scale, scale, 1, lake).rotation.x = -Math.PI / 2;
  surface(matte(0xd1bb87), .015, 1.1);
  surface(matte(0x73cbbc), .022, 1);
  surface(matte(0x3b9fa7), .028, .78);
  const glint = matte(0xa8e5d5);
  for (let i = 0; i < 23; i++) {
    mesh(round, glint, 4.1 * Math.sin(i * 2.4), .038,
      3.4 * Math.cos(i * 1.53), .25 + (i % 4) * .21, .012, .045, lake);
  }
  const bark = matte(0x665441), trunk = new THREE.CylinderGeometry(.3, .52, 1, 7);
  const greens = [0x486b48, 0x5e844d, 0x729753].map(matte);
  for (let i = 0; i < 15; i++) {
    const angle = -.25 + i * .23;
    addTropicalTree(THREE, kit, lake, 8.6 * Math.cos(angle),
      7.5 * Math.sin(angle), 3.3 + (i % 5) * .29, i, bark, greens, trunk);
  }
  const caps = [0xe16959, 0xe4b84f, 0xa06bb8, 0xd781a5].map(matte);
  const stem = matte(0xf0dfbd);
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.39996;
    const x = (7.1 + (i % 3) * .32) * Math.cos(angle);
    const z = (5.9 + (i % 4) * .23) * Math.sin(angle);
    const h = .16 + (i % 5) * .055;
    mesh(round, stem, x, h * .56, z, .072, h * .64, .07, lake);
    mesh(round, caps[i % caps.length], x, h, z, h * .75, h * .36, h * .68, lake);
    mesh(facet, stem, x + .04, h * 1.32, z, .028, .014, .027, lake);
  }
}
