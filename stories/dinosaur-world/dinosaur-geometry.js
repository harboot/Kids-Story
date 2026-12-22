// Organic cross-sections form a single closed surface instead of stacked spheres.
// Each ring is [z, centerY, halfWidth, halfHeight]; shaped and colored at build time.
export function sculpt(THREE, rings, colorAt, sides=28) {
  const vertices=[], colors=[], indices=[];
  for(let r=0;r<rings.length;r++) {
    const [z,y,w,h]=rings[r];
    for(let i=0;i<sides;i++){
      const a=i/sides*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
      const texture=1+.009*Math.sin(i*5.1+r*3.7);
      vertices.push(w*s*texture,y+h*c*texture,z);
      const color=colorAt(r/(rings.length-1),c,i,r);
      colors.push(color.r,color.g,color.b);
      if(r){const j=(i+1)%sides, a0=(r-1)*sides+i,b0=(r-1)*sides+j;
        indices.push(a0,r*sides+i,b0,b0,r*sides+i,r*sides+j);}
    }
  }
  for(let i=1;i<sides-1;i++){indices.push(0,i,i+1);const n=(rings.length-1)*sides;indices.push(n,n+i+1,n+i);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

// A curved tapered tube with an orthogonal frame; no stacked cone seam.
export function curved(THREE, points, radii, colorAt, segments=16) {
  const vertices=[],colors=[],indices=[];
  for(let i=0;i<points.length;i++){
    const p=new THREE.Vector3(...points[i]), tangent=new THREE.Vector3(...points[Math.min(i+1,points.length-1)]).sub(new THREE.Vector3(...points[Math.max(0,i-1)])).normalize();
    const u=new THREE.Vector3(1,0,0).cross(tangent).normalize(),v=tangent.clone().cross(u);
    for(let j=0;j<segments;j++){
      const a=j/segments*Math.PI*2,q=p.clone().addScaledVector(u,Math.cos(a)*radii[i]).addScaledVector(v,Math.sin(a)*radii[i]);
      vertices.push(...q.toArray());const c=colorAt(i/(points.length-1),j);colors.push(c.r,c.g,c.b);
      if(i){const k=(j+1)%segments,a0=(i-1)*segments+j,b0=(i-1)*segments+k;indices.push(a0,b0,i*segments+j,b0,i*segments+k,i*segments+j);}
    }
  }
  const n=(points.length-1)*segments;
  for(let i=1;i<segments-1;i++)indices.push(0,i+1,i,n,n+i,n+i+1);
  const g=new THREE.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}


// Merge only the authored, rigid, vertex-colored surfaces of an individual
// dinosaur. Keep every animated parent (tail, neck, torso, legs), eyes and hit
// volumes. Unlike the generic merge helper this preserves indexed colors and
// normals, so the detailed sculpts and plates retain exactly their appearance.
export function batchDinosaurSurfaces(THREE,root){
  const groups=new Map();
  const rigidName=name=>!name||/^(Dorsal plate|Tail plate|Tail spike) /.test(name);
  root.traverse(node=>{
    if(!node.isMesh||!rigidName(node.name)||!node.material?.vertexColors||!node.geometry.attributes.color||
      !node.geometry.attributes.normal||node.children.length)return;
    const key=node.parent.uuid+'/'+node.material.uuid;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(node);
  });
  const v=new THREE.Vector3(),normal=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
  for(const nodes of groups.values()){
    if(nodes.length<2)continue;
    const first=nodes[0],parent=first.parent,positions=[],normals=[],colors=[],indices=[];
    let offset=0;
    for(const node of nodes){
      node.updateMatrix();normalMatrix.getNormalMatrix(node.matrix);
      const geo=node.geometry,{position:p,normal:n,color:c}=geo.attributes;
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(node.matrix);positions.push(v.x,v.y,v.z);
        normal.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);normals.push(normal.x,normal.y,normal.z);
        colors.push(c.getX(i),c.getY(i),c.getZ(i));
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)indices.push(offset+geo.index.getX(i));
      else for(let i=0;i<p.count;i++)indices.push(offset+i);
      offset+=p.count;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);
    geo.computeBoundingBox();geo.computeBoundingSphere();
    const merged=new THREE.Mesh(geo,first.material);merged.name='Batched dinosaur surfaces';
    merged.castShadow=nodes.some(n=>n.castShadow);merged.receiveShadow=nodes.some(n=>n.receiveShadow);
    merged.userData.surfaceParts=nodes.length;
    for(const n of nodes){n.removeFromParent();n.geometry.dispose();}
    parent.add(merged);
  }
}
