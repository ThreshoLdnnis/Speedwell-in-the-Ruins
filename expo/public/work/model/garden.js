import {assembly} from './parts.js';
import {handset} from './phone-parts.js';
import {speedwellFlower} from './botany.js';

export default function makeGarden(scene,source) {
  const kit=assembly(scene,181);
  const {T,V,tau,root,part,guide,spread,group,metal,shadow,instances,random,add,fabricGeometry}=kit;
  const {shell,rim}=handset(kit);
  const {leaf,bloom,shell:color}=source.options;
  const [liner,green,stones,flower]=source.supplies;
  const cradle=part('case',V(0,.197,0),V(0,-2.06,0),0,.91);
  const phone=group(cradle);
  phone.rotation.x=-Math.PI/2;
  shell(phone,color||'#383936',true);
  for(const z of [-2,-1,0,1,2]) shadow(cradle,4.7,3.9,.2,0,-.196,z);
  shadow(cradle,6.2,9.2,.17,.26,-.196);
  const tray=part('tray',V(0,.15,0),V(0,-1.04,0),.04,.95);
  const linerPlane=group(tray);
  linerPlane.rotation.x=-Math.PI/2;
  const outer=[2.99,5.82,.355],inner=[2.89,5.72,.305];
  const cameraCut=[.82,1.24,.315,1,2.19];
  const innerCut=[.72,1.14,.265,1,2.19];
  const ceramic=metal(0x65604f,.25,.69);
  rim(linerPlane,ceramic,outer,inner,.214,.072);
  rim(linerPlane,ceramic,outer,innerCut,.052,-.021);
  rim(linerPlane,ceramic,cameraCut,innerCut,.196,.058);
  const soilMap=kit.texture(256,(c,s)=>{
    c.fillStyle='#524430';c.fillRect(0,0,s,s);
    for(let i=0;i<3600;i++){
      c.fillStyle=random()<.5?'#9f855a':'#251f11';
      c.globalAlpha=random()*.7;
      c.fillRect(random()*s,random()*s,random()*4,random()*4);
    }
  },6,1);
  const earth=rim(linerPlane,metal(0xffffff,0,.98,{map:soilMap,bumpMap:soilMap,bumpScale:.024}),inner,cameraCut,.12,.075);
  const {position,uv}=earth.geometry.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/12,position.getY(i)/2);
  const moss=part('moss',V(0,.284,0),V(-.89,1.33,0),.055,1);
  const path=part('path',V(0,.288,0),V(1.22,.4,0),.15,.9);
  const curve=z=>.29*Math.sin(z*1.67)-.125;
  const pebble=new T.RoundedBoxGeometry(.126,.084,.144,1,.038);
  for(const tone of [0xa28b71,0xd7c5ae,0xc5a781,0x817567]){
    instances(path,pebble,metal(tone,.08,.82),106,(p,i)=>{
      const z=-2.73+5.46*(i+random())/106;
      p.position.set(curve(z)+.43*(random()-.5),.02+random()*.046,z);
      p.scale.set(.47+random()*.63,.6+random()*.56,.51+random()*.53);
      p.rotation.set(random()*.5,random()*tau,random()*.46);
    });
  }
  // Two banks with a shared height field, so the sprouts follow the moss when it lifts out.
  function bank(side,u,v) {
    const z=-2.766+5.53*v;
    const limit=side>0 ? .5+.89*T.MathUtils.smoothstep(z,-1.54,-1.19) : 1.39;
    const x=(curve(z)+side*.27)*(1-u)+side*limit*u;
    const ridge=.51+.23*Math.sin(z*3.4+side*1.3)+.095*Math.cos(x*6+z);
    const crown=Math.sqrt(Math.max(0,Math.sin(u*Math.PI)*Math.min(1,v*18,(1-v)*18)));
    return V(x,.015+crown*ridge*.59,z);
  }
  const tone=new T.Color(leaf&&leaf!=='#a4bf6c'?leaf:'#90a63e');
  const turf=metal(tone.clone().multiplyScalar(.45),.02,.97,{side:T.DoubleSide});
  const blade=new T.CylinderGeometry(.002,.025,1,4,1);
  for(const side of [-1,1]) {
    add(moss,fabricGeometry(18,98,(u,v)=>bank(side,u,v)),turf);
    for(const shade of [.45,.69,1,1.34]){
      const greenTone=metal(tone.clone().multiplyScalar(shade),.03,.97);
      instances(moss,blade,greenTone,920,p=>{
        p.position.copy(bank(side,random(),random()));
        const length=.073+random()*.095;
        p.position.y+=length*.24;
        p.scale.set(1,length,1);
        p.rotation.set(random()-.5,tau*random(),random()-.5);
      });
    }
  }
  const stem=metal(0x748036,.04,.9);
  const buds=flower ? part('buds',V(0,.284,0),V(-.89,2.05,0),0,.9):null;
  const petal=flower&&speedwellFlower(kit,bloom);
  const tip=metal(tone.clone().multiplyScalar(1.64),0,.79,{side:T.DoubleSide});
  const frond=fabricGeometry(5,7,(u,v)=>V((u-.5)*.083*Math.sin(v*Math.PI),v*.109-v*v*.063,v*.139));
  let flowerPin;
  for (let i=0;i<22;i++){
    const point=bank(i%2?1:-1,.23+random()*.51,(.5+i)/22);
    const plant=group(moss,...point.toArray());
    const height=.22+random()*.25;
    kit.disk(plant,stem,.011,height,height/2,0,0,6);
    for(let k=0;k<4;k++)add(plant,frond,tip,0,height-.025,0).rotation.y=k*tau/4+i;
    if (buds&&[3,10,15].includes(i)) {
      flowerPin=point.clone().add(V(0,height+.038,0));
      petal(buds,flowerPin,.139,i*.35).rotation.x=-1.15;
    }
  }
  for(const x of [-1.31,1.31]){
    guide(cradle,tray,V(x,.219,2.58));
    guide(tray,moss,V(x,.284,.32));
    guide(tray,path,V(curve(x),.288,x));
  }
  const labels=[
    {...source.retained[0],id:'case',anchor:cradle,pin:V(-1.11,.093,3.058),side:'left',row:.8},
    {...liner,id:'tray',anchor:tray,pin:V(1.48,.163,.21),side:'right',row:.71},
    {...green,id:'moss',anchor:moss,pin:bank(-1,.5,.41),side:'left',row:.23},
    {...stones,id:'path',anchor:path,pin:V(curve(.2),.091,.2),side:'right',row:.46}
  ];
  if(buds) labels.push({...flower,id:'buds',anchor:buds,pin:flowerPin,side:'right',row:.2});
  return {root,labels,spread,seed:labels[2],target:V(0,.41,0),eye:V(8.4,13.1,12.3),
    size:t=>[7.18+1.34*t,6.2+(flower?4.2:3.2)*t]};
}
