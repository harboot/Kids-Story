// Scene-local, deterministic ambient environment shared by Dinosaur World.
// Instanced scenery keeps the mobile draw/triangle budget under control.
const TAU=Math.PI*2;
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function plantGeometry(THREE,kind){
  const positions=[],colors=[];
  const palette=(kind==='flowers'?[0x527643,0x94a962,0xf4dfae,0xeabf74]:[0x426b36,0x6d9244,0x9daf5b,0x315b38]).map(c=>new THREE.Color(c));
  const tri=(a,b,c,color)=>{positions.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);};
  // A raised midrib keeps each leaf three-dimensional from above and the side.
  function blade(a,b,w,color){
    const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=dz/l*w,nz=-dx/l*w;
    const m=[(a[0]+b[0])*.5,(a[1]+b[1])*.5+.055,(a[2]+b[2])*.5];
    const left=[m[0]+nx,m[1]-.04,m[2]+nz],right=[m[0]-nx,m[1]-.04,m[2]-nz];
    tri(a,left,m,color);tri(left,b,m,color);tri(a,m,right,color);tri(m,b,right,color);
  }
  if(kind==='fern'){
    for(let i=0;i<6;i++){
      const a=i/6*TAU,dx=Math.cos(a),dz=Math.sin(a),point=t=>[dx*t*.96,.12+Math.sin(t*Math.PI*.84)*.62,dz*t*.96];
      for(let j=1;j<=3;j++){
        const t=j/4,p=point(t),w=.26*(1-t*.7);
        for(const side of [-1,1])blade(p,[p[0]-dz*side*w+dx*.14,p[1]-.06,p[2]+dx*side*w+dz*.14],w*.25,palette[(i+j)%3]);
      }
      blade(point(0),point(.8),.025,palette[3]);blade(point(.65),point(1),.085,palette[1]);
    }
  }else if(kind==='cycad'){
    for(let i=0;i<9;i++){
      const a=i/9*TAU,dx=Math.cos(a),dz=Math.sin(a),p=[dx*.42,.58,dz*.42];
      blade([0,.18,0],p,.12,palette[i%3]);blade(p,[dx*.97,.30,dz*.97],.11,palette[(i+1)%3]);
    }
  }else if(kind==='horsetail'){
    for(let i=0;i<4;i++){
      const a=i*TAU/4,x=Math.cos(a)*.13,z=Math.sin(a)*.13,h=.65+i*.07;
      blade([x,0,z],[x+.018,h,z+.018],.027,palette[1]);
      for(let j=1;j<=3;j++)for(let k=0;k<4;k++){
        const a=k*TAU/4+i,y=h*j/4;
        blade([x,y,z],[x+Math.cos(a)*.20,y+.035,z+Math.sin(a)*.20],.04,palette[(k+j)%3]);
      }
    }
  }else{
    // Generic small Cretaceous angiosperm clusters, not modern garden species.
    for(let i=0;i<4;i++){
      const a=i*TAU/4,x=Math.cos(a)*.21,z=Math.sin(a)*.21,h=.33+i*.09;
      blade([x,0,z],[x+.015,h,z+.015],.018,palette[0]);
      blade([x,h*.4,z],[x+Math.cos(a)*.24,h*.47,z+Math.sin(a)*.24],.085,palette[1]);
      for(let j=0;j<5;j++){
        const b=j*TAU/5;blade([x,h,z],[x+Math.cos(b)*.115,h+.025,z+Math.sin(b)*.115],.052,palette[2+i%2]);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
}

export function createLivingEnvironment(THREE,scene,kit,{jurassic=false,course,ground,clear=()=>false,coastal=false,forestRadius=35}){
  const rnd=random(jurassic?1731:731),{mesh,matte,facet}=kit;
  const windPlants=[],canopies=[],fish=[],insects=[],flyers=[];
  const dummy=new THREE.Object3D(),matrix=(batch,i,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
  };
  const batch=(name,geo,mat,count,dynamic=false)=>{
    const m=new THREE.InstancedMesh(geo,mat,count);m.name=name;
    if(dynamic){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;}
    scene.add(m);return m;
  };
  // Dense clumps rather than uniform single plants; stay out of the main animal
  // footprints and keep a navigable, readable central clearing.
  const spots={fern:[],cycad:[],horsetail:[],flowers:[]};
  const addPlant=(x,z,size,kind)=>{
    if(Math.hypot(x,z)>39||clear(x,z)||Math.abs(z-course(x))<3.55)return;
    spots[kind].push({x,z,y:ground(x,z),size,yaw:rnd()*TAU,phase:rnd()*TAU});
  };
  for(let i=0;i<(jurassic?25:22);i++){
    const a=i/(jurassic?25:22)*TAU+rnd()*.12,r=9+rnd()*16,cx=Math.cos(a)*r,cz=Math.sin(a)*r;
    for(let j=0;j<6;j++){
      const b=rnd()*TAU,d=.30+rnd()*2.15,x=cx+Math.cos(b)*d,z=cz+Math.sin(b)*d;
      const kind=!jurassic&&i%6===0&&j<2?'flowers':j%4===0?'cycad':j%4===1?'horsetail':'fern';
      addPlant(x,z,.72+rnd()*1.25,kind);
    }
  }
  for(let i=0;i<38;i++){
    const x=-34+i*1.8,z=course(x)+(i%2?1:-1)*(3.6+rnd()*2.5);
    addPlant(x,z,.8+rnd()*1.15,i%3===0?'horsetail':'fern');
  }
  // Small low foreground clusters, not a uniform carpet; keep the explorer
  // and the central animals clear, while adding texture to near camera views.
  for(let i=0;i<12;i++){
    const a=i*TAU/12+.16,r=5.8+rnd()*3.3,cx=Math.cos(a)*r,cz=Math.sin(a)*r;
    for(let j=0;j<3;j++){
      const b=rnd()*TAU,d=.3+rnd()*.8;
      addPlant(cx+Math.cos(b)*d,cz+Math.sin(b)*d,.55+rnd()*.42,!jurassic&&i%4===0&&j===0?'flowers':j===0?'cycad':'fern');
    }
  }
  for(const [kind,points] of Object.entries(spots)){
    if(!points.length)continue;
    const m=batch('Living understory '+kind,plantGeometry(THREE,kind),
      new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),points.length,true);
    for(let i=0;i<points.length;i++){const p=points[i];m.setColorAt(i,new THREE.Color().setScalar(.83+rnd()*.23));matrix(m,i,p.x,p.y,p.z,p.size,p.size,p.size,0,p.yaw,0);}
    windPlants.push({m,points});
  }
  // A low-cost second forest layer adds visual depth behind the detailed trees.
  const forestCount=coastal?25:jurassic?26:29,stems=batch('Distant forest trunks',new THREE.CylinderGeometry(.55,1,1,6),matte(0x75573d),forestCount);
  const crowns=batch('Distant forest crowns',new THREE.IcosahedronGeometry(1,0),matte(0x315e3c),forestCount*3);
  for(let i=0;i<forestCount;i++){
    const base=i/forestCount*TAU,a=base+rnd()*.06+(jurassic?.19*Math.sin(base*4):0),r=forestRadius+rnd()*9,x=Math.sin(a)*r,z=Math.cos(a)*r,h=9+rnd()*10,y=ground(x,z);
    if(coastal&&y<-.15){matrix(stems,i,x,-5,z,.001,.001,.001);for(let k=0;k<3;k++)matrix(crowns,i*3+k,x,-5,z,.001,.001,.001);continue;}
    matrix(stems,i,x,y+h*.38,z,h*.027,h*.76,h*.027);
    for(let k=0;k<3;k++){
      const w=h*(.24-k*.053),yy=y+h*(.58+k*.17);
      matrix(crowns,i*3+k,x,yy,z,w,h*.19,w,0,a+k*.4,0);
      crowns.setColorAt(i*3+k,new THREE.Color([0xa1b699,0xc0ce9e,0x90aa86][(i+k)%3]));
    }
  }
  stems.instanceMatrix.needsUpdate=crowns.instanceMatrix.needsUpdate=true;
  // Animate selected detailed tree canopies only; leave the rooted trunk fixed.
  // Their upper branches are grouped before the scene's static merge.
  const trees=scene.children.filter(o=>o.isGroup&&o.name.endsWith(' tree'));
  for(let i=0;i<trees.length;i+=5){
    const tree=trees[i],upper=tree.children.slice(7);
    if(!upper.length)continue;
    const crown=new THREE.Group();crown.name='Wind canopy';const pivot=Math.min(...upper.map(m=>m.position.y))*.8;
    crown.position.y=pivot;tree.add(crown);tree.userData.liveVegetation=true;
    for(const part of upper){tree.remove(part);part.position.y-=pivot;crown.add(part);}
    canopies.push({crown,phase:rnd()*TAU});
  }
  // Boulders, weathered trunks and broken branches create foreground texture;
  // no colliders are needed and they remain tappable through normal object focus.
  const rocks=batch('River stones and boulders',facet,matte(jurassic?0xb39b78:0x88917b),32);
  for(let i=0;i<32;i++){
    const a=rnd()*TAU,r=12+rnd()*17,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(clear(x,z)||Math.abs(z-course(x))<3.35){matrix(rocks,i,x,-3,z,.001,.001,.001);continue;}
    const s=.32+rnd()*.9;matrix(rocks,i,x,ground(x,z)+s*.31,z,s,s*.60,s*.78,.1,rnd()*TAU,.05);
    rocks.setColorAt(i,new THREE.Color().setScalar(.75+rnd()*.32));
  }
  rocks.instanceMatrix.needsUpdate=true;
  const logs=batch('Weathered fallen trunks',new THREE.CylinderGeometry(.72,1,1,7),matte(0x75523a),6);
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.4,r=18+rnd()*5,x=Math.cos(a)*r,z=Math.sin(a)*r;
    matrix(logs,i,x,ground(x,z)+.19,z,.16+rnd()*.1,2.1+rnd()*2,.2,Math.PI/2,a,0);
  }
  logs.instanceMatrix.needsUpdate=true;

  // River currents: light elongated streaks glide with the actual meander,
  // physically above the water ribbon rather than in a coplanar overlay.
  const currents=batch('Flowing river ripples',new THREE.SphereGeometry(1,7,4),
    new THREE.MeshBasicMaterial({color:0xb5e0de}),65,true);
  const rippleData=Array.from({length:65},()=>({x:rnd()*90-45,offset:(rnd()-.5)*4.6,speed:.9+rnd()*1.1,size:.17+rnd()*.36,phase:rnd()*TAU}));

  // Small tributary entering the far bank over a weathered rocky ledge.
  // Position differs by period, outside the established orbit.
  const fx=jurassic?-23:-20,fz=course(fx)-4.7,fallHeight=jurassic?6.1:4.2;
  let droplets=null,splashData=[];
  if(!coastal){
  const cliff=new THREE.Group();cliff.name='Riverbank cascade';cliff.position.set(fx,0,fz);scene.add(cliff);
  const cliffMat=matte(jurassic?0xa58a68:0x89947d);
  for(let i=0;i<9;i++){
    const x=(i%3-1)*1.36,z=-1.2-Math.floor(i/3)*.85,y=fallHeight*.37+Math.floor(i/3)*.37;
    const r=mesh(facet,cliffMat,x,y,z,1.65,fallHeight*.53,1.5,cliff);r.rotation.y=rnd()*TAU;
  }
  const sheetGeo=new THREE.BufferGeometry(),vertices=[],idx=[];
  const levels=14;
  for(let i=0;i<=levels;i++){
    const t=i/levels,y=fallHeight*(1-t)-.20*t,z=-.68+.95*t+2.0*t*t,w=.78+.42*t;
    vertices.push(-w,y,z,w,y,z);
    if(i){const j=(i-1)*2;idx.push(j,j+1,j+2,j+1,j+3,j+2);}
  }
  sheetGeo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));sheetGeo.setIndex(idx);sheetGeo.computeVertexNormals();
  const sheet=mesh(sheetGeo,new THREE.MeshPhongMaterial({color:0x9bd6de,emissive:0x284b53,shininess:60,side:THREE.DoubleSide}),0,0,0,1,1,1,cliff);sheet.name='Falling water sheet';
  droplets=batch('Waterfall streaks and splash',new THREE.SphereGeometry(1,7,4),new THREE.MeshBasicMaterial({color:0xe1f7f4}),48,true);
  splashData=Array.from({length:48},(_,i)=>({phase:rnd(),x:(rnd()-.5)*1.6,s:rnd()*.075+.04,splash:i>=30,yaw:rnd()*TAU}));

  }
  // Small fish break the surface now and then. No permanent fish placed above
  // the waterline; jumps are smooth bounded cycles with the rest underwater.
  const fishGeo=new THREE.SphereGeometry(1,9,6),fishMat=matte(jurassic?0x849c94:0x7b9894),finMat=matte(0x536e6c);
  for(let i=0;i<6;i++){
    const g=new THREE.Group();g.name='River fish';scene.add(g);
    mesh(fishGeo,fishMat,0,0,0,.15,.10,.31,g);
    const tail=mesh(facet,finMat,0,0,-.31,.046,.14,.14,g);tail.name='Fish tail';
    fish.push({g,tail,x:-24+i*8,phase:rnd()*TAU,offset:(rnd()-.5)*2.9,period:8+i*.8});
  }
  // Small dragonfly-like insects, with paired wings; ornamental fauna rather
  // than identifying any specific fossil species.
  const wingMat=new THREE.MeshBasicMaterial({color:0xd5e2d0,side:THREE.DoubleSide,transparent:true,opacity:.78,depthWrite:false});
  const insectWing=new THREE.PlaneGeometry(1,1);
  for(let i=0;i<9;i++){
    const a=i*TAU/9,r=6+rnd()*6,g=new THREE.Group();g.name='Prehistoric insect';scene.add(g);
    mesh(fishGeo,matte(i%2?0xc8a45a:0x485d4a),0,0,0,.045,.046,.22,g);
    const wings=[];
    for(const side of [-1,1])for(let j=0;j<2;j++){
      const w=new THREE.Group();w.name='Insect wing';g.add(w);
      mesh(insectWing,wingMat,side*.13,0,.035-j*.11,.25,.12,1,w).rotation.x=-Math.PI/2;
      wings.push({w,side,j});
    }
    g.scale.setScalar(.58);
    insects.push({g,wings,x:Math.sin(a)*r,z:Math.cos(a)*r,phase:rnd()*TAU});
  }
  // Pterosaur-like distant silhouettes. Jurassic forms have a longer tail;
  // the Cretaceous forms have short tails and elongated heads.
  const bodyMat=matte(jurassic?0x756c58:0x6a6356),membrane=new THREE.MeshLambertMaterial({color:jurassic?0x9c805b:0xb29b79,side:THREE.DoubleSide,flatShading:true});
  for(let i=0;i<4;i++){
    const g=new THREE.Group();g.name='Passing pterosaur';scene.add(g);
    mesh(fishGeo,bodyMat,0,0,0,.24,.23,.65,g);mesh(facet,bodyMat,0,.05,.76,.15,.17,.42,g);
    mesh(facet,bodyMat,0,0,-.82,.08,.06,jurassic?.55:.20,g);
    const wings=[];
    for(const side of [-1,1]){
      const w=new THREE.Group();w.name='Pterosaur wing';g.add(w);
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.23,side*1.2,.1,.14,side*2.65,.03,-.12,side*.95,-.08,-.82,0,0,-.47],3));geo.setIndex([0,1,3,1,2,3,0,3,4]);geo.computeVertexNormals();
      mesh(geo,membrane,0,0,0,1,1,1,w);wings.push({w,side});
    }
    const s=.75+rnd()*.32;g.scale.setScalar(s);
    flyers.push({g,wings,phase:i*TAU/4,r:30+i*2.5,y:26+i*1.6,speed:.08+i*.007});
  }

  let time=0,windTime=0,plantClock=1;
  function update(dt,weather={}){
    time+=Math.max(0,dt);const t=time,wind=weather.wind??0,rain=weather.rain??0,flyover=weather.flyover??0;
    windTime+=Math.max(0,dt)*(1+.65*wind);
    plantClock+=Math.max(0,dt);
    // Low foliage bends slowly; update its instance matrices at 30 Hz.
    // Animals, water, weather and tap reactions retain their full frame rate.
    if(plantClock>=1/30-1e-8){
      plantClock=0;
      for(const {m,points} of windPlants){
      for(let i=0;i<points.length;i++){
        const p=points[i],sway=(1+1.6*wind)*(.10*Math.sin(windTime*1.15+p.phase)+.035*Math.sin(windTime*2.1+p.phase*.5));
        matrix(m,i,p.x,p.y,p.z,p.size,p.size,p.size,sway,p.yaw,sway*.53);
      }m.instanceMatrix.needsUpdate=true;
      }
    }
    for(const {crown,phase} of canopies){crown.rotation.x=(1+2.1*wind)*.016*Math.sin(windTime*.67+phase);crown.rotation.z=(1+2.1*wind)*.021*Math.cos(windTime*.57+phase);}
    for(let i=0;i<rippleData.length;i++){
      const p=rippleData[i],x=((p.x+45+t*p.speed)%90)-45,z=course(x)+p.offset;
      matrix(currents,i,x,-.255,z,p.size*(.85+.15*Math.sin(t*1.7+p.phase)),.006,.023,0,-Math.atan2(course(x+.1)-course(x-.1),.2),0);
    }currents.instanceMatrix.needsUpdate=true;
    for(let i=0;i<splashData.length;i++){
      const p=splashData[i],k=(p.phase+t*(p.splash?.88:.70))%1;
      if(p.splash){const spread=.22+k*1.4;matrix(droplets,i,fx+Math.cos(p.yaw)*spread,-.25+Math.sin(k*Math.PI)*.55,fz+2.25+Math.sin(p.yaw)*spread,p.s,p.s,p.s);}
      else matrix(droplets,i,fx+p.x*(.78+.42*k),fallHeight*(1-k)-.20*k,fz-.68+.95*k+2*k*k,p.s*.35,.14+p.s,p.s*.35);
    }if(droplets)droplets.instanceMatrix.needsUpdate=true;
    for(const f of fish){
      const a=t*.38+f.phase,x=f.x+Math.sin(a)*2.6,k=(t/f.period+f.phase/TAU)%1,jump=k>.82?Math.sin((k-.82)/.18*Math.PI)**2:0;
      f.g.position.set(x,-.38+jump*.78,course(x)+f.offset+.34*Math.cos(a));
      f.g.rotation.y=Math.PI/2+.62*Math.sin(a);f.g.rotation.x=-.26*jump;f.tail.rotation.y=.34*Math.sin(t*8+f.phase);
    }
    for(const f of insects){
      const a=t*.70+f.phase,x=f.x+Math.cos(a)*.9,z=f.z+Math.sin(a)*.8;
      f.g.position.set(x,ground(x,z)+1.0-.62*rain+(.50-.25*rain)*Math.sin(t*1.28+f.phase),z);f.g.rotation.y=-a;
      for(const {w,side,j} of f.wings)w.rotation.z=side*.45*Math.sin(t*17+f.phase+j*.5);
    }
    for(const f of flyers){
      const a=t*f.speed+f.phase,r=f.r*(1-.47*flyover);f.g.position.set(Math.sin(a)*r,f.y-9*flyover+.75*Math.sin(a*2+f.phase),Math.cos(a)*r);f.g.rotation.y=Math.PI/2+a;
      const flap=.25*Math.sin(t*1.65+f.phase)+.09*Math.sin(t*.55+f.phase);
      for(const {w,side} of f.wings)w.rotation.z=side*flap;
    }
  }
  update(0);
  return {update,reset(){time=windTime=0;plantClock=1;update(0);},counts:{plants:windPlants.reduce((n,p)=>n+p.points.length,0),trees:forestCount,insects:insects.length,fish:fish.length,pterosaurs:flyers.length}};
}
