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

