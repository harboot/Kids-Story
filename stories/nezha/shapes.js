import { loftGeometry } from '../../core/humanoid/geometry.js';

// Curved building blocks shared by the dragon, the sea life and the palace of the
// Eastern Sea. All of them create geometry at build time only.
const TAU=Math.PI*2;

/** A closed, tapered tube along `points` ([x,y,z] or Vector3); `radius(u)` for u in 0..1. */
export function taperTube(THREE,points,radius,{segments=10,sides=7,smooth=true}={}){
  const list=points.map(p=>Array.isArray(p)?new THREE.Vector3(...p):p);
  const curve=smooth&&list.length>2?new THREE.CatmullRomCurve3(list):null;
  const path=curve?curve.getPoints(segments):list;
  const n=path.length,data=[],index=[];
  const tangent=new THREE.Vector3(),normal=new THREE.Vector3(),across=new THREE.Vector3();
  for(let i=0;i<n;i++){
    tangent.copy(path[Math.min(n-1,i+1)]).sub(path[Math.max(0,i-1)]).normalize();
    // The previous normal is carried along the curve, so the tube never twists.
    if(i===0)normal.set(Math.abs(tangent.y)>.9?1:0,Math.abs(tangent.y)>.9?0:1,0);
    normal.addScaledVector(tangent,-normal.dot(tangent)).normalize();
    across.crossVectors(normal,tangent);
    const r=radius(i/(n-1));
    for(let k=0;k<sides;k++){
      const a=k*TAU/sides,c=Math.cos(a)*r,s=Math.sin(a)*r;
      data.push(path[i].x+normal.x*c+across.x*s,path[i].y+normal.y*c+across.y*s,path[i].z+normal.z*c+across.z*s);
    }
  }
  for(let i=0;i<n-1;i++)for(let k=0;k<sides;k++){
    const a=i*sides+k,b=i*sides+(k+1)%sides;
    index.push(a,a+sides,b,b,a+sides,b+sides);
  }
  const start=data.length/3;
  data.push(...path[0].toArray(),...path[n-1].toArray());
  for(let k=0;k<sides;k++){const next=(k+1)%sides;index.push(start,k,next,start+1,(n-1)*sides+next,(n-1)*sides+k);}
  return finish(THREE,data,index);
}

/** Cross-sections along +Z: each row is [z, half width, half height, y offset]. */
export function loftZ(rows,segments=10){
  return loftGeometry(rows.map(([z,w,h,y=0])=>[z,w,h,-y]),segments).rotateX(Math.PI/2);
}

/** A leaf or flame tuft growing from the origin along +Y, one unit long and wide. */
export function leafGeometry(THREE,sides=5){
  return new THREE.LatheGeometry([[0,0],[.34,.10],[.5,.34],[.30,.70],[0,1]].map(p=>new THREE.Vector2(...p)),sides);
}

/**
 * One half of a scallop shell. The hinge is at the origin and the fan opens toward +Z;
 * `side` 1 is the domed lid, -1 the bowl. Both halves share the wavy rim and close exactly.
 */
export function scallopGeometry(THREE,{radius=1,ribs=9,dome=.34,side=1}={}){
  const columns=ribs*4,rows=9,data=[],index=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const v=j/rows,u=i/columns,a=(u-.5)*2.9,wave=Math.cos(u*ribs*TAU);
    const r=radius*(.06+.94*v)*(1+.035*wave*v)*(1-.10*Math.abs(Math.sin(a))**3);
    const height=dome*radius*Math.sin(Math.PI*v**.8)*Math.cos((u-.5)*Math.PI);
    data.push(r*Math.sin(a),side*height+radius*.05*wave*v*(1-.45*v),r*Math.cos(a));
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;
    index.push(a,c,b,b,c,d);
  }
  return finish(THREE,data,index);
}

/** Joins [geometry, colour, transform?] parts into one vertex-coloured geometry (one draw call). */
export function joinColored(THREE,parts){
  const position=[],color=[],ink=new THREE.Color();
  for(const [source,paint,change] of parts){
    let geometry=source.clone();
    change?.(geometry);
    if(geometry.index)geometry=geometry.toNonIndexed();
    const from=geometry.attributes.position;
    ink.set(paint);
    for(let i=0;i<from.count;i++){position.push(from.getX(i),from.getY(i),from.getZ(i));color.push(ink.r,ink.g,ink.b);}
    geometry.dispose();
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geometry.computeVertexNormals();
  return geometry;
}

/** Turns `mesh` so that its +Y axis points along `direction` ([x,y,z]). */
export function aimUp(THREE,mesh,direction){
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...direction).normalize());
  return mesh;
}

/** Moves every mesh of a rigid set directly under `root`, so CORE merges it by material. */
export function flattenStatic(root){
  root.updateMatrixWorld(true);
  const parts=[];
  root.traverse(node=>{if(node.isMesh&&node.parent!==root)parts.push(node);});
  for(const part of parts)root.attach(part);
  for(const child of [...root.children])if(child.isGroup)child.removeFromParent();
  return root;
}

function finish(THREE,data,index){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
