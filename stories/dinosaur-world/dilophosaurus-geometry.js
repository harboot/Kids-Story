// Surfaces of the Dilophosaurus. Everything is closed and smoothly resampled:
// the model is seen from very near and from all sides in AR.

const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};

// Catmull-Rom through rows of numbers, `steps` rows for every given span.
function resample(rows,steps){
  const out=[],n=rows.length-1;
  for(let i=0;i<n;i++){
    const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(n,i+2)];
    for(let s=0;s<steps;s++){
      const t=s/steps,t2=t*t,t3=t2*t;
      out.push(b.map((v,k)=>.5*(2*v+(c[k]-a[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t2+(3*v-a[k]-3*c[k]+d[k])*t3)));
    }
  }
  out.push([...rows[n]]);return out;
}

// [centerY, halfWidth, halfHeight] of rings [z, y, w, h] at a given z.
export function ringAt(rings,z){
  let i=1;while(i<rings.length-1&&rings[i][0]<z)i++;
  const a=rings[i-1],b=rings[i],t=Math.min(1,Math.max(0,(z-a[0])/(b[0]-a[0])));
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*t);
}

function toGeometry(THREE,positions,colors,indices){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

// Joins consecutive loops of `sides` vertices and closes both ends. `flip` is for
// loops that run the other way round, so that every face looks outward.
function stitch(loops,sides,flip=false){
  const indices=[];
  for(let r=1;r<loops;r++)for(let i=0;i<sides;i++){
    const j=(i+1)%sides,a=(r-1)*sides,b=r*sides;
    indices.push(a+i,b+i,a+j,a+j,b+i,b+j);
  }
  const end=(loops-1)*sides;
  for(let i=1;i<sides-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i);
  if(flip)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
  return indices;
}

// A point on ring r at angle a (0 = back). Rings stand square to the centre line.
function ringPoint(rows,r,a){
  const [z,y,w,h]=rows[r],p=rows[Math.max(0,r-1)],q=rows[Math.min(rows.length-1,r+1)];
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),dz=(q[0]-p[0])/length,dy=(q[1]-p[1])/length;
  const up=Math.cos(a)*h;
  return [Math.sin(a)*w,y+up*dz,z-up*dy];
}

function loftData(rows,colorAt,sides){
  const positions=[],colors=[];
  for(let r=0;r<rows.length;r++)for(let i=0;i<sides;i++){
    const a=i/sides*Math.PI*2,c=colorAt(rows[r][0],Math.cos(a),i);
    positions.push(...ringPoint(rows,r,a));colors.push(c.r,c.g,c.b);
  }
  return {positions,colors,indices:stitch(rows.length,sides)};
}

export function loft(THREE,rings,colorAt,{sides=28,steps=3}={}){
  const {positions,colors,indices}=loftData(resample(rings,steps),colorAt,sides);
  return toGeometry(THREE,positions,colors,indices);
}

// One limb part with a dome at each end. A radius is a number or
// [front-to-back (or height), sideways].
export function limb(THREE,points,radii,colorAt,{sides=14,steps=4}={}){
  const rows=resample(points.map((p,i)=>[...p,...(Array.isArray(radii[i])?radii[i]:[radii[i],radii[i]])]),steps);
  const last=rows.length-1,X=new THREE.Vector3(1,0,0),positions=[],colors=[];
  const point=i=>new THREE.Vector3(...rows[i].slice(0,3));
  const loop=(i,along,size)=>{
    const tangent=point(Math.min(last,i+1)).sub(point(Math.max(0,i-1))).normalize();
    const u=X.clone().cross(tangent).normalize(),v=tangent.clone().cross(u),[ru,rv]=rows[i].slice(3);
    const center=point(i).addScaledVector(tangent,along*(ru+rv)/2);
    for(let j=0;j<sides;j++){
      const a=j/sides*Math.PI*2,q=center.clone().addScaledVector(u,Math.cos(a)*ru*size).addScaledVector(v,Math.sin(a)*rv*size);
      positions.push(q.x,q.y,q.z);const c=colorAt(i/last,j);colors.push(c.r,c.g,c.b);
    }
  };
  const dome=[80,55,28].map(d=>d*Math.PI/180);
  for(const a of dome)loop(0,-Math.sin(a),Math.cos(a));
  for(let i=0;i<=last;i++)loop(i,0,1);
  for(const a of [...dome].reverse())loop(last,Math.sin(a),Math.cos(a));
  return toGeometry(THREE,positions,colors,stitch(last+7,sides,true));
}

// A thin blade along the skull roof: thick at its root, sharp at its rim. It keeps
// to the narrowing snout, `center` from the middle where the mesh is placed.
export function crest(THREE,skullRings,colorAt,{size=1,side=1,center=0}={}){
  const columns=22,rows=5,positions=[],colors=[],from=-.17,to=.80;
  for(let k=0;k<=columns;k++){
    const u=k/columns,z=from+(to-from)*u,[y,w,h]=ringAt(skullRings,z),root=y+h*.80-.035;
    // Steep behind, highest over the eyes, then a long slope toward the nose.
    const height=.06+.33*size*(u<.34?Math.sin(u/.34*Math.PI/2)**.62:Math.cos((u-.34)/.66*Math.PI/2)**.9);
    const loop=[];
    for(let r=0;r<=rows;r++)loop.push([1,r/rows]);
    for(let r=rows;r>=0;r--)loop.push([-1,r/rows]);
    for(const [face,v] of loop){
      const ends=Math.min(1,.35+4*Math.min(u,1-u)),half=(.034-.020*v)*ends;
      // The upper part leans back a little, like the fossil's rear edge.
      positions.push(side*(w*.46-center)+face*half,root+height*v,z-.07*size*v*v*(1-u));
      const c=colorAt(v*Math.min(1,height/.30),z);colors.push(c.r,c.g,c.b);
    }
  }
  const sides=(rows+1)*2;
  return toGeometry(THREE,positions,colors,stitch(columns+1,sides,true));
}

// Tail, trunk and neck as one skin that follows the neck and tail pivots.
// Positions are local to the torso; a pivot is its resting [y, z] there.
export function createBodySkin(THREE,rings,colorAt,{neckPivot,tailPivot,sides,steps,scales}){
  const rows=resample(rings,steps),{positions,colors,indices}=loftData(rows,colorAt,sides);
  const along=[];for(const row of rows)for(let i=0;i<sides;i++)along.push(row[0]);
  // Low scales lie on the skin in staggered lines beside the spine.
  for(let line=0;line<scales;line++)for(const side of [-1,1])for(let r=2+line%2;r<rows.length-3;r+=2){
    const [z,,w]=rows[r];if(w<.13||z>1.2)continue;
    const a=side*(.20+line*.27),size=Math.min(.036,w*.10)*(1-.09*line)*(.80+.28*((r*5+line*3)%4)/3),center=ringPoint(rows,r,a);
    const f=new THREE.Vector3(...ringPoint(rows,r+1,a)).sub(new THREE.Vector3(...ringPoint(rows,r-1,a))).normalize();
    const s=new THREE.Vector3(...ringPoint(rows,r,a+.05)).sub(new THREE.Vector3(...ringPoint(rows,r,a-.05))).normalize();
    const n=f.clone().cross(s).normalize(),first=positions.length/3,color=colorAt(z,Math.cos(a)).multiplyScalar(.86);
    const add=(p,c)=>{positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);along.push(z);};
    const at=new THREE.Vector3(...center);
    add(at.clone().addScaledVector(n,size*.32),color);
    for(let k=0;k<6;k++){
      const b=k/6*Math.PI*2;
      add(at.clone().addScaledVector(f,Math.cos(b)*size*1.35).addScaledVector(s,Math.sin(b)*size).addScaledVector(n,-size*.22),color);
      indices.push(first,first+1+k,first+1+(k+1)%6);
    }
  }
  const geometry=toGeometry(THREE,positions,colors,indices),position=geometry.attributes.position,rest=position.array.slice();
  position.setUsage(THREE.DynamicDrawUsage);
  const neckWeight=along.map(z=>smooth((z-.42)/.70)),tailWeight=along.map(z=>smooth((-.75-z)/1.0));
  const m=new THREE.Matrix4(),out=position.array;
  const follow=(pivot,weights,node,torso)=>{
    const e=m.makeRotationFromQuaternion(node.quaternion).elements,[py,pz]=pivot;
    const ox=node.position.x-torso.position.x,oy=node.position.y-torso.position.y,oz=node.position.z-torso.position.z;
    for(let i=0;i<weights.length;i++){
      const w=weights[i];if(!w)continue;
      const k=i*3,x=rest[k],y=rest[k+1]-py,z=rest[k+2]-pz;
      out[k]=x+w*((e[0]*x+e[4]*y+e[8]*z+ox)/torso.scale.x-x);
      out[k+1]=rest[k+1]+w*((e[1]*x+e[5]*y+e[9]*z+oy)/torso.scale.y-rest[k+1]);
      out[k+2]=rest[k+2]+w*((e[2]*x+e[6]*y+e[10]*z+oz)/torso.scale.z-rest[k+2]);
    }
  };
  // The material is flat shaded, so moving vertices need no new normals.
  function deform(torso,neck,tail){
    follow(neckPivot,neckWeight,neck,torso);follow(tailPivot,tailWeight,tail,torso);
    position.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere();
  }
  return {geometry,deform};
}
