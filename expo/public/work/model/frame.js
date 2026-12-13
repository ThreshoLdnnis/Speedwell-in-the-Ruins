import {assembly} from './parts.js';
import {handset} from './phone-parts.js';
import {speedwellFlower} from './botany.js';

// A small landscape print. The same ridges and trees are reflected below the waterline.
function landscape({paint,random}) {
  return paint(700,410,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [v,tone] of [[0,'#83badb'],[.56,'#eeeade'],[.61,'#bdd4ce'],[1,'#325f6a']]) sky.addColorStop(v,tone);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle='#fff1be';c.beginPath();c.arc(464,82,30,0,2*Math.PI);c.fill();
    const shore=249;
    for(let i=0;i<4;i++){
      const tone=['#7295a0','#587978','#42654f','#314933'][i];
      c.fillStyle=tone;
      for(let x=0;x<w;x++){
        const height=139-i*40+Math.sin(x/91+2.3*i)*22+Math.sin(x/42+i)*7+Math.abs(x-315)*.19;
        const y=shore-Math.max(0,height);
        c.fillRect(x,y,1,shore-y);
        if(i<2||height<5||x%3)continue;
        const r=9+random()*25;
        c.fillStyle=['#849855','#4a682e','#58703a','#a0a850'][Math.floor(random()*4)];
        c.beginPath();
        c.moveTo(x,y-r);
        for(const s of [1,-1]) {
          for(let n=1;n<9;n++){
            c.lineTo(x+s*n*.9,y-r+r*n*.12);
            c.lineTo(x+s*n*.37,y-r+r*n*.1);
          }
          c.lineTo(x,y+r*.24);
          c.fill();c.beginPath();c.moveTo(x,y-r);
        }
        c.fillStyle=tone;
        c.fillRect(x,y,1,shore-y);
      }
    }
    for(let y=0;y<h-shore;y++) {
      const dx=(random()-.5)*(3+y*.23);
      c.globalAlpha=.49-y/600;
      c.drawImage(c.canvas,0,shore-1-y,w,1,dx,shore+y,w,1);
      c.fillStyle='#f2ffec';c.globalAlpha=random()*.43;
      c.fillRect(random()*w,shore+y,random()*74,1);
    }
  });
}

export default function makeFrame(scene,source) {
  const kit=assembly(scene,117);
  const {T,V,root,part,guide,spread,metal,block,add,wood,shadow,group}=kit;
  const {shell,steel}=handset(kit);
  const {bloom,shell:color}=source.options;
  const [trim,picture,flower]=source.supplies;
  const casePart=part('case',V(0,2,0),V(-.35,-.65,1.67),.03,.86);
  const phone=group(casePart);
  phone.rotation.z=Math.PI/2;
  shell(phone,0x29282a);
  const frame=part('wood',V(0,2,0),V(.7,-.55,-1.62),0,.9);
  const oak=wood(color||'#b37949');
  for(const sign of [-1,1]){
    block(frame,oak,[6.78,.34,.54],[0,sign*1.81,0],.047,3);
    const edge=block(frame,oak,[3.31,.33,.54],[sign*3.225,0,0],.036,3);
    edge.rotation.z=Math.PI/2;
    guide(frame,casePart,V(sign*2.93,3.45,.08));
  }
  block(frame,wood('#855d3d'),[6.29,3.39,.096],[0,0,-.25],.038);
  const prop=block(frame,oak,[1.55,2.86,.2],[0,-.78,-1.052],.047);
  prop.rotation.x=.54;
  kit.disk(frame,steel,.099,1.58,.437,0,-.358).rotation.z=Math.PI/2;
  for(const side of [-1,1])block(frame,steel,[.19,.44,.037],[side*.59,.2,-.355],.014);
  shadow(frame,9,2.33,.35,0,-1.99,0);
  shadow(frame,5,2.53,.22,0,-1.99,-1.18);
  const print=part('print',V(0,2,0),V(-2.15,1.59,-.04),.2,1);
  block(print,metal(0xfffaf0,.02,.87),[5.19,3.01,.072],[0,0,.038],.023);
  const image=metal(0xffffff,0,.89,{map:landscape(kit)});
  add(print,new T.PlaneGeometry(4.98,2.918),image,0,0,.075);
  guide(print,frame,V(-2.5,1,.04));
  const labels=[
    {...source.retained[0],id:'case',anchor:casePart,pin:V(-2.73,-.28,.21),side:'left',row:.6},
    {...trim,id:'wood',anchor:frame,pin:V(3.21,-.74,.265),side:'right',row:.72},
    {...picture,id:'print',anchor:print,pin:V(-1.18,1.03,.076),side:'left',row:.23}
  ];
  if(flower){
    const pressed=part('flower',V(1.79,1.17,.094),V(.6,.35,2.51),0,.98);
    speedwellFlower(kit,bloom)(pressed,V(),.41,-.29,true);
    guide(pressed,print,V(1.79,1.17,.094));
    labels.push({...flower,id:'flower',anchor:pressed,pin:V(0,0,.02),side:'right',row:.44});
  }
  return {root,labels,seed:labels[2],target:V(0,2.03,0),eye:V(6.4,7.9,16),
    spread,size:t=>[7.98+3.53*t,5.6+3.35*t]};
}
