// Morrison floodplain: exposed sediment and a shallow secondary river channel.
// The channel is on the far side of the main river, clear of the herd routes.
export const MORRISON_CHANNEL={start:-3,end:35,level:-.28};
const clamp=v=>Math.max(0,Math.min(1,v));
export function morrisonChannel(x,course){
  const t=(x-MORRISON_CHANNEL.start)/(MORRISON_CHANNEL.end-MORRISON_CHANNEL.start);
  const taper=Math.sin(Math.PI*clamp(t))**.55;
  return {z:course(x)-7.6-1.1*Math.sin(t*Math.PI*2),width:2.05*taper};
}
export function morrisonChannelDepth(x,z,course){
  const c=morrisonChannel(x,course);
  if(x<=MORRISON_CHANNEL.start||x>=MORRISON_CHANNEL.end||c.width<.01)return 0;
  const d=Math.abs(z-c.z)/c.width;
  return 1.43*Math.min(1,c.width/.9)*Math.max(0,1-d**4);
}
export function morrisonWetMargin(x,z,course){
  const c=morrisonChannel(x,course);
  return c.width>.15&&Math.abs(z-c.z)<c.width+.65;
}
export function createMorrisonHabitat(THREE,scene,kit,{course,ground,water}){
  const {mesh}=kit;
  // A second water ribbon cuts through the exposed sediment; no overlay soil layer.
  const vertices=[],indices=[],steps=76;
  for(let i=0;i<=steps;i++){
    const x=MORRISON_CHANNEL.start+i*(MORRISON_CHANNEL.end-MORRISON_CHANNEL.start)/steps;
    const c=morrisonChannel(x,course),w=c.width*.86;
    vertices.push(x,MORRISON_CHANNEL.level,c.z-w,x,MORRISON_CHANNEL.level,c.z+w);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  // Share the main river material so weather changes affect both surfaces.
  mesh(geo,water.material,0,0,0,1,1,1).name='Morrison secondary channel';
  // Low, broad terraces with exposed bands of mudstone and resistant sandstone.
  // Each terrace is a single solid mesh, not several overlapping flat layers.
  const shades=[0xad795e,0xd2a478,0xa57865,0xc2af89,0xd5bc95];
  const rings=[[0,1],[.22,.96],[.43,.88],[.64,.75],[.83,.58],[1,.35]];
  const terraces=[[-32,-23,12,4.0,7,.2],[-13,-39,10,3.5,6,.3],[7,-40,14,4.2,7,-.2],[35,-39,9,3.3,6,.5],[39,6,8,3.2,9,.7],[-37,11,9,3.7,10,-.5],[4,42,15,3,7,0]];
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  for(const [n,[x,z,sx,h,sz,yaw]] of terraces.entries()){
    const p=[],colors=[],sides=12;
    const point=(ring,j)=>{
      const [y,r]=rings[ring],a=j/sides*Math.PI*2;
      const irregular=1+.10*Math.sin(a*3+n)+.065*Math.cos(a*5+n*.7);
      return [Math.cos(a)*r*irregular*sx,y*h*(1+.035*Math.cos(a*3+n)),Math.sin(a)*r*irregular*sz];
    };
    const tri=(a,b,c,color)=>{p.push(...a,...b,...c);for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);};
    for(let k=0;k<rings.length-1;k++)for(let j=0;j<sides;j++){
      const a=point(k,j),b=point(k,j+1),c=point(k+1,j),d=point(k+1,j+1);
      const color=new THREE.Color(shades[k]).multiplyScalar(.94+.10*Math.sin(j*1.7+n));
      tri(a,c,b,color);tri(b,c,d,color);
    }
    for(let j=0;j<sides;j++)tri([0,h,0],point(5,j+1),point(5,j),new THREE.Color(shades[4]));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    const hill=mesh(g,mat,x,ground(x,z)-.2,z,1,1,1);
    hill.name='Morrison sediment terrace '+(n+1);hill.rotation.y=yaw;hill.receiveShadow=true;
  }
}
