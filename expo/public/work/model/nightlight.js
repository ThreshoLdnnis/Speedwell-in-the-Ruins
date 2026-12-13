import {assembly} from './parts.js';
import {handset} from './phone-parts.js';

export default function makeNightlight(scene,source) {
  const kit=assembly(scene,708);
  const {T,V,root,part,guide,spread,metal,add,block,instances,wood,shadow,texture}=kit;
  const {shell,steel,gasket}=handset(kit);
  const {light,shell:color}=source.options;
  const tint=light&&light!=='#ffdf82'?light:'#ffb662';
  const phone=part('case',V(0,3.5,0),V(.7,.46,-1.18),.04,.95);
  const panel=part('panel',V(0,3.5,0),V(.08,.57,.9),.09,.93);
  const lens=part('diffuser',V(0,3.5,0),V(-.77,.62,3.14),0,1);
  const stand=part('stand',V(),V(0,-1.17,0),0,.8);
  shell(phone,color);
  block(phone,gasket,[3.04,5.55,.07],[0,0,-.129],.033);
  const ceramic=metal(0xeceae0,.07,.69);
  const copper=metal(0xd2a45a,.67,.42);
  block(panel,steel,[3,5.01,.089],[0,0,-.04],.038);
  block(panel,ceramic,[2.95,4.98,.031],[0,0,.019],.014);
  const chips=metal(0xffe6b7,.04,.38,{emissive:tint});
  for (let x=-3;x<=3;x++) {
    block(panel,copper,[.017,4.7,.004],[x*.39,0,.036],0);
  }
  instances(panel,new T.BoxGeometry(.16,.115,.034),chips,84,(p,i)=>{
    p.position.set((i%7-3)*.39,(Math.floor(i/7)-5.5)*.4,.055);
  });
  const falloff=texture(256,(c,s)=>{
    const g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s*.67);
    g.addColorStop(0,'#fff4de');g.addColorStop(.53,'#d8c4a0');g.addColorStop(1,'#544337');
    c.fillStyle=g;c.fillRect(0,0,s,s);
  });
  const frost=metal(0xaca9a5,.03,.69,{emissive:tint,emissiveMap:falloff});
  block(lens,frost,[2.97,4.98,.046],[0,0,.105],.02);
  const oak=wood('#965f3e');
  block(stand,oak,[3.95,.46,1.73],[0,.235,0],.122,4);
  for(const s of [-1,1]) {
    block(stand,oak,[3.91,.235,.59],[0,.499,s*.56],.077,4);
    block(stand,oak,[.28,.235,.71],[s*1.81,.5,0],.071,4);
    block(stand,gasket,[.084,.1,.41],[s*1.655,.5,0],.021);
    guide(stand,phone,V(s*1.39,.49,0));
    guide(phone,lens,V(s*1.3,5.77,.18));
    guide(phone,lens,V(s*1.3,1.23,.18));
  }
  block(stand,gasket,[3.55,.035,.53],[0,.451,0],.012);
  block(stand,gasket,[.4,.131,.065],[0,.239,-.858],.029);
  shadow(stand,6,2.67,.36);shadow(stand,7,3.6,.18,.32);
  const spill=new T.PointLight(tint,1,3.6);
  spill.position.set(0,-2.34,.53);
  lens.add(spill);
  const wash=shadow(stand,5,3.3,0,0,.001,1.14);
  wash.material.color.set(tint);
  let power=.85,connection=1;
  function update(){
    chips.emissiveIntensity=power*2.5;
    frost.emissiveIntensity=power*connection*3.25;
    spill.intensity=power*connection*1.4;
    wash.material.opacity=power*connection*.44;
  }
  const [lightPanel,diffuser,base]=source.supplies;
  const labels=[
    {...source.retained[0],id:'case',anchor:phone,pin:V(1.42,2.68,.192),side:'right',row:.21},
    {...lightPanel,id:'panel',anchor:panel,pin:V(1.17,.61,.071),side:'right',row:.58,reveal:.45},
    {...diffuser,id:'diffuser',anchor:lens,pin:V(-.86,.38,.128),side:'left',row:.42},
    {...base,id:'stand',anchor:stand,pin:V(-1.21,.34,.852),side:'left',row:.85}
  ];
  return {root,labels,seed:labels[2],target:V(0,3.28,0),eye:V(8,7,15),
    size:t=>[5+4*t,8.16+2.42*t],
    illuminate(value){power=value/100;update();},
    spread(t){connection=1-T.MathUtils.smoothstep(t,.04,.58);spread(t);update();}};
}
