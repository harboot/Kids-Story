import {addGroup} from '../../core/geometry.js';
import {createVillagePerson} from './characters.js';

const beast={
  name:'Beast',height:2.35,preset:'muscular',skin:'#795342',hair:'bald',hairColor:'#513646',
  coat:'#2d5661',trousers:'#3e3a4e',face:'square',eyeColor:'#67462b',
  body:{chestScale:1.36,chestDepth:1.29,armThickness:1.35,handSize:1.28,neckThickness:1.28},
};

// Build the animal features as the rig's own parts so the eyes, mouth and paws
// use the same animation and contact points as the rest of the cast.
const parts={
  head({shaped,rounded}){
    shaped('head','Beast skull',[
      [-.042,.062,.072,.015],[-.008,.109,.097,.001],[.057,.129,.111],
      [.123,.135,.111],[.185,.111,.093],[.223,.066,.062],
    ],'skin',undefined,12);
    rounded('head','warm',[0,.074,.105],[.065,.073,.061],[-.22,0,0],'snout bridge');
    rounded('head','skin',[0,-.012,.097],[.078,.048,.067],undefined,'lower jaw');
    rounded('head','mouth',[0,.019,.144],[.04,.006,.017],undefined,'mouth');
    for(const side of [-1,1]){
      rounded('head','innerEar',[side*.046,.042,.147],[.055,.037,.042],[0,side*.22,side*.08],'whisker pad');
      rounded('head','warm',[side*.092,.099,.071],[.043,.057,.049],undefined,'fur cheek');
      rounded('head','brow',[side*.055,.158,.097],[.037,.012,.024],[0,0,side*.13],'eyebrow');
      rounded('head','eyes',[side*.052,.128,.101],[.027,.020,.016],undefined,'eye');
      rounded('head','iris',[side*.051,.129,.114],[.013,.014,.009],undefined,'iris');
      rounded('head','cream',[side*.051-.003,.134,.122],[.004,.004,.002],undefined,'cream');
      rounded('head','cream',[side*.066,.005,.164],[.010,.017,.010],[0,0,side*.24],'small fang');
    }
    rounded('head','brow',[0,.079,.161],[.046,.029,.033],undefined,'Beast nose');
  },
  hand({rounded},_default,side){
    const joint=side+'Wrist',sign=side==='left'?1:-1;
    rounded(joint,'skin',[0,-.043,.008],[.060,.064,.043],undefined,'furred paw');
    rounded(joint,'warm',[-sign*.046,-.050,.029],[.021,.036,.023],[0,0,-sign*.36]);
    for(let i=0;i<3;i++){
      const x=sign*(i-1)*.033,y=-.092+(i===1?0:.007);
      rounded(joint,'skin',[x,y,.023],[.022,.033,.022],[-.18,0,0]);
      rounded(joint,'cream',[x,y-.021,.032],[.011,.013,.011],[-.39,0,0]);
    }
  },
  foot({shaped,detail},_default,side){
    const joint=side+'Ankle';
    shaped(joint,'Beast boot',[
      [-.087,.091,.138,.058],[-.049,.092,.142,.06],[-.008,.075,.111,.035],
      [.06,.068,.072,.008],[.113,.062,.065,0],
    ],'boot',undefined,10);
    shaped(joint,'sole',[[-.106,.087,.136,.059],[-.080,.091,.142,.059]],'sole',undefined,10);
    detail(joint,'cream',[0,.024,.101],[.063,.012,.009],[.43,0,0]);
  },
};

export function createRoyal(THREE,scene,kit,id,home,sound,{ceremonial=false}={}){
  const actor=createVillagePerson(THREE,scene,kit,id,home,{costume:'court',spec:beast,sound,rigHooks:{parts}});
  actor.object.scale.setScalar(1.13);
  const {mesh,round,facet,matte,box}=kit,{joints}=actor.rig;
  const head=joints.get('head'),chest=joints.get('chest'),hips=joints.get('hips');
  const fur=matte(0x553746),dark=matte(0x412b42),silver=matte(0xb8a9ad);
  const brass=matte(0xcc9658),gold=matte(0xf2c87d),teal=matte(0x2d5661),lining=matte(0x662d46);
  const jewel=matte(ceremonial?0x75d7ba:0x58b59f);
  const hornBase=new THREE.CylinderGeometry(.027,.057,.30,7);
  const hornTip=new THREE.CylinderGeometry(.011,.029,.195,7);
  const mane=addGroup(THREE,head,'Layered Beast mane');
  const coat=addGroup(THREE,chest,'Tailored Beast coat');
  mesh(round,dark,0,.39,-.071,.302,.23,.259,mane);
  mesh(round,fur,0,.516,.029,.22,.09,.202,mane).rotation.z=-.16;
  for(const side of [-1,1]){
    mesh(round,dark,side*.291,.41,-.018,.118,.181,.102,mane).rotation.z=-side*.43;
    mesh(round,matte(0xc28d73),side*.315,.428,.057,.069,.108,.037,mane).rotation.z=-side*.43;
    mesh(hornBase,brass,side*.163,.631,-.123,1,1,1,mane).rotation.z=-side*.39;
    mesh(hornTip,gold,side*.224,.802,-.145,1,1,1,mane).rotation.z=-side*.28;
    mesh(hornTip,gold,side*.308,.744,-.123,1,1,1,mane).rotation.z=-side*.83;
    for(let i=0;i<4;i++){
      const x=side*(.27-.025*i),y=.26-.087*i;
      mesh(facet,i%2?fur:silver,x,y,.038-.043*i,.105,.15,.19,mane).rotation.z=side*.39;
    }
    mesh(round,fur,side*.237,.03,-.203,.16,.23,.117,mane).rotation.z=side*.24;
    const sleeve=joints.get(side<0?'leftShoulder':'rightShoulder');
    const forearm=joints.get(side<0?'leftElbow':'rightElbow');
    const boot=joints.get(side<0?'leftAnkle':'rightAnkle');
    mesh(round,dark,0,-.065,0,.18,.149,.18,sleeve);
    for(let i=0;i<3;i++){
      mesh(facet,i===0?silver:fur,side*(.12-.045*i),-.09-i*.055,.071,.091,.11,.11,sleeve).rotation.z=side*.37;
    }
    mesh(round,brass,0,-.199,0,.11,.058,.108,forearm);
    mesh(box,lining,0,-.204,.095,.119,.071,.024,forearm);
    mesh(round,gold,0,-.204,.113,.026,.023,.016,forearm);
    mesh(box,brass,0,.091,.133,.105,.064,.027,boot);
    mesh(box,dark,0,.091,.152,.052,.028,.019,boot);
    mesh(box,lining,side*.18,.023,.232,.136,.32,.049,coat).rotation.z=-side*.43;
    mesh(box,gold,side*.129,.032,.257,.029,.34,.034,coat).rotation.z=-side*.43;
    mesh(round,teal,side*.132,-.154,-.203,.207,.251,.104,coat).rotation.z=-side*.21;
    mesh(box,brass,side*.112,-.141,-.302,.038,.284,.025,coat).rotation.z=side*.14;
    for(let i=0;i<3;i++)mesh(round,gold,side*.119,-.08-i*.073,.229,.022,.022,.017,coat);
  }
  mesh(box,dark,0,-.045,.17,.45,.094,.126,hips);
  mesh(box,brass,0,-.045,.247,.118,.076,.04,hips);
  mesh(round,gold,0,-.077,.29,.104,.105,.039,coat);
  mesh(facet,jewel,0,-.077,.328,.068,.073,.033,coat);
  return actor;
}
