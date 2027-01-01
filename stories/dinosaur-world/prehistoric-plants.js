// Reusable procedural plants for Mesozoic dioramas. The scene chooses the mix,
// size and density for the species' actual habitat rather than reusing one forest.
export function createPlantLibrary(THREE,scene,kit,{lowDetail=false}={}){
  const {mesh,matte,round,facet}=kit;
  const trunk=new THREE.CylinderGeometry(.58,1,1,9),branch=new THREE.CylinderGeometry(.36,1,1,7);
  const crown=new THREE.IcosahedronGeometry(1,1),distantCrown=new THREE.IcosahedronGeometry(1,0),frond=new THREE.SphereGeometry(1,lowDetail?4:8,lowDetail?3:5);
  const bark=matte(0x6f5139),barkDark=matte(0x503c2c),barkLight=matte(0x9b7751);
  const greens=[matte(0x2b573b),matte(0x3c7044),matte(0x54804a),matte(0x759650),matte(0x9bad60)];
  const make=(geo,mat,x,y,z,sx,sy,sz,p=scene)=>mesh(geo,mat,x,y,z,sx,sy,sz,p);
  const limb=(p,a,b,r,mat=bark)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start),mid=start.clone().addScaledVector(dir,.5);
    const m=make(branch,mat,...mid.toArray(),r,dir.length(),r,p);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  };
  function tree({x,z,y=0,height=13,type='broadleaf',seed=1}){
    let state=seed>>>0;const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const g=new THREE.Group();g.name=type+' tree';g.position.set(x,y,z);scene.add(g);
    const h=height,base=h*.035,crownShape=Math.hypot(x,z)>=29?distantCrown:crown;
    make(trunk,bark,0,h*.31,0,base,h*.68,base,g);
    make(trunk,barkLight,.06,h*.66,0,base*.58,h*.48,base*.58,g);
    // Buttressed roots, irregular branch forks and a crown shape unique to each tree.
    for(let k=0;k<5;k++){const a=k*Math.PI*2/5+rnd()*.14;limb(g,[0,h*.12,0],[Math.sin(a)*base*2.1,.02,Math.cos(a)*base*2.1],base*.48,barkDark);}
    if(type==='conifer'){
      for(let level=0;level<6;level++){
        const yy=h*(.43+level*.092),radius=h*(.24-level*.028);
        for(let j=0;j<5;j++){const a=j*Math.PI*2/5+level*.55;
          const x=Math.sin(a)*radius*.69,z=Math.cos(a)*radius*.69;
          limb(g,[0,yy,0],[x,yy+.14,z],base*.21);
          const c=make(crownShape,greens[(j+level)%3],x,yy+.35,z,radius*.64,h*.085,radius*.64,g);c.rotation.y=a+rnd()*.5;
        }
      }
      make(crownShape,greens[2],0,h*.94,0,h*.065,h*.14,h*.065,g);
    } else if(type==='ginkgo'){
      // Ginkgo-like broad, spreading branches with flattened, fan-like
      // foliage clusters in olive and yellow-green rather than palms.
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4+rnd()*.2,r=h*(.16+rnd()*.06),x=Math.sin(a)*r,z=Math.cos(a)*r,yy=h*(.64+rnd()*.2);
        limb(g,[0,h*.48,0],[x,yy,z],base*.29);
        for(let k=0;k<3;k++){
          const b=a+(k-1)*.64,leaf=make(crownShape,greens[2+(j+k)%3],x+Math.sin(b)*r*.43,yy+h*.045,z+Math.cos(b)*r*.43,r*.59,h*.065,r*.49,g);
          leaf.rotation.y=b;
        }
      }
      make(crownShape,greens[3],0,h*.91,0,h*.14,h*.08,h*.14,g);
    } else if(type==='palm'){
      for(let j=0;j<9;j++){const a=j*Math.PI*2/9;
        const p=make(frond,greens[2+j%2],Math.sin(a)*h*.15,h*.92,Math.cos(a)*h*.15,h*.055,h*.058,h*.22,g);
        p.rotation.y=a;p.rotation.x=.34;
      }
      make(round,greens[0],0,h*.91,0,base*1.5,h*.065,base*1.5,g);
    } else {
      const radius=h*.23;
      for(let j=0;j<7;j++){
        const a=j*Math.PI*2/7+rnd()*.32,rx=Math.sin(a)*radius*(.63+rnd()*.28),rz=Math.cos(a)*radius*(.63+rnd()*.28),yy=h*(.68+rnd()*.19);
        limb(g,[0,h*.53,0],[rx,yy,rz],base*.40);
        make(crownShape,greens[j%4],rx,yy,rz,radius*(.70+rnd()*.25),h*(.13+rnd()*.05),radius*(.68+rnd()*.25),g).rotation.y=rnd()*6;
      }
      make(crownShape,greens[2],0,h*.91,0,radius*.88,h*.16,radius*.82,g);
    }
    return g;
  }
  function fern({x,z,y=0,size=1,leaves=7}){
    // Individual leaflets give an unmistakable fern silhouette.
    const g=new THREE.Group();g.name='Fern';g.position.set(x,y,z);scene.add(g);
    for(let i=0;i<leaves;i++){
      const a=i*Math.PI*2/leaves,dx=Math.sin(a),dz=Math.cos(a),sideX=Math.cos(a),sideZ=-Math.sin(a);
      const stemX=dx*.36*size,stemZ=dz*.36*size;
      limb(g,[0,0,0],[stemX,.38*size,stemZ],.013*size,greens[1]);
      for(let j=1;j<=4;j++){
        const t=j/5,px=dx*t*.72*size,pz=dz*t*.72*size,py=Math.sin(t*Math.PI*.8)*.50*size;
        for(const s of [-1,1]){
          const spread=(.19-.09*t)*size,c=make(frond,greens[(j+i)%3+1],px+sideX*s*spread*.68,py,pz+sideZ*s*spread*.68,spread,.027*size,.064*size,g);
          c.rotation.y=-a;c.rotation.z=s*.20;
        }
      }
      const tip=make(frond,greens[3],dx*.74*size,.27*size,dz*.74*size,.047*size,.027*size,.15*size,g);tip.rotation.y=a;
    }
    return g;
  }
  function cycad({x,z,y=0,size=1}){
    const g=new THREE.Group();g.name='Cycad';g.position.set(x,y,z);scene.add(g);
    make(trunk,bark,0,.29*size,0,.21*size,.58*size,.21*size,g);
    for(let i=0;i<10;i++){const a=i*Math.PI/5,c=make(frond,greens[1+i%3],Math.sin(a)*.38*size,.60*size,Math.cos(a)*.38*size,.10*size,.07*size,.56*size,g);c.rotation.y=a;c.rotation.x=.38;}
    return g;
  }
  function horsetail({x,z,y=0,size=1}){
    for(let i=0;i<6;i++){const a=i*Math.PI/3,px=x+Math.sin(a)*.14*size,pz=z+Math.cos(a)*.14*size,h=(.42+.08*(i%3))*size;
      make(trunk,greens[2],px,y+h/2,pz,.025*size,h,.025*size);
      for(let k=1;k<4;k++)make(facet,greens[1],px,y+h*k/4,pz,.095*size,.025*size,.095*size);
    }
  }
  return {tree,fern,cycad,horsetail};
}
export function createFeedingPatch(THREE,scene,kit,{x,z,y=0,size=1,lowDetail=false}){
  const plants=createPlantLibrary(THREE,scene,kit,{lowDetail});
  plants.fern({x,z,y,size:size*1.12,leaves:6});
  plants.cycad({x:x+.35*size,z:z-.25*size,y,size:size*.76});
}


// Plants are static in this scene. Keep four spatial batches so distant
// quadrants can be culled, while sharing material draw calls inside each batch.
export function batchStaticVegetation(THREE,scene){
  const plants=scene.children.filter(o=>o.isGroup&&!o.userData.liveVegetation&&(/ tree$/.test(o.name)||o.name==='Fern'||o.name==='Cycad'));
  const batches=new Map();
  for(const plant of plants){
    const k=(plant.position.x<0?'W':'E')+(plant.position.z<0?'N':'S');
    let batch=batches.get(k);
    if(!batch){batch=new THREE.Group();batch.name='Static vegetation '+k;scene.add(batch);batches.set(k,batch);}
    for(const part of [...plant.children])batch.attach(part);
    scene.remove(plant);
  }
}
