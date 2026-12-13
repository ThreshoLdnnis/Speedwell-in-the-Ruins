import {assembly} from './parts.js';

// The two headphone studies reuse the same bowed steel strips and hinge blocks.
export function headphoneHardware({T,V,metal,paint,random,part,block,add,disk,group}) {
  const brush = paint(384,128,(c,w,h)=>{
    c.fillStyle='#efeae2';
    c.fillRect(0,0,w,h);
    for (let i=0;i<1800;i++) {
      c.fillStyle=random()<.5?'#655342':'#fff';
      c.globalAlpha=random()**3*.33;
      c.fillRect(random()*w,random()*h,random()*62+.8,.65);
    }
  });
  const steel=metal(0xe3ded6,.85,.33,{map:brush,bumpMap:brush,bumpScale:.004});
  const rubber=metal(0x222326,.09,.68);
  function screw(parent,x,y,z,angle=0) {
    const pivot=group(parent,x,y,z);
    pivot.rotation.y=angle;
    disk(pivot,steel,.097,.05,0,0,0,20).rotation.x=Math.PI/2;
    for (const side of [-1,1]) block(pivot,rubber,[.021,.123,.009],[0,0,.026],0).rotation.z=side*.785;
  }
  function arch(radius,bottom,travel) {
    const band=part('band',V(0,bottom,0),travel,0,.81);
    // A partial cylinder is open on both edges. Lathe the rectangular section
    // instead, then rotate the resulting arc to stand in the vertical plane.
    for (const depth of [-.26,.26]) {
      const profile=[[0,-.19],[.044,-.19],[.054,-.18],[.054,.18],[.044,.19],[0,.19],[-.01,.18],[-.01,-.18],[0,-.19]];
      const geometry=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(radius+r,z)),96,0,Math.PI);
      const strip=add(band,geometry,steel,0,.53,depth);
      strip.rotation.set(-Math.PI/2,0,Math.PI/2,'ZYX');
    }
    for (const side of [-1,1]) {
      const join=group(band,side*radius,.33,0);
      block(join,rubber,[.32,.66,1.04],[0,0,0],.09);
      block(join,metal(0x353535,.22,.52),[.07,.56,.94],[side*.152,0,0],.034);
      for (const z of [-.28,.28]) screw(join,side*.185,0,z,side*Math.PI/2);
    }
    return band;
  }
  return {steel,rubber,screw,arch};
}

export default function speaker(scene,source) {
  const kit=assembly(scene,93);
  const {T,V,tau,root,part,group,guide,spread,metal,wood,block,disk,ring,lathe,instances,shadow,add,fabricGeometry}=kit;
  const {steel,rubber,screw,arch}=headphoneHardware(kit);
  const {handle,shell,dial}=source.options;
  const [drivers,strap]=source.retained;
  const volume=source.retained.at(-1);
  const [casework,receiver,amplifier,guards]=source.supplies;
  const oak=wood(!shell||shell==='#e5ad7c'?'#b97941':shell);
  const black=metal(0x131316,.07,.7);
  const graphite=metal(0x2f3033,.16,.46);
  const brass=metal(0xe9b572,.78,.39);
  const box=part('box',V(),V(0,0,0));
  const labels=[{...casework,id:'box',anchor:box,pin:V(2.78,1.77,.71),side:'right',row:.55}];
  // Hollow enclosure with a separate back cover, so the electronics can
  // come out without passing through the top panel.
  for (const y of [.19,2.79]) block(box,oak,[5.6,.38,2.14],[0,y,0],.15,4);
  for (const side of [-1,1]) {
    block(box,oak,[.34,2.35,2.12],[side*2.63,1.49,0],.1,3);
    for (const z of [-.72,.72]) disk(box,rubber,.22,.105,-.037,side*2.19,z);
  }
  shadow(box,9,4.75,.36,0,-.091);
  const back=part('box',V(0,1.49,-.96),V(0,0,-3.33),0,.72);
  block(back,oak,[5.09,2.37,.18],[0,0,0],.066);
  for (const s of [-1,1]) for (const y of [-1,1]) screw(back,s*2.32,y*.94,-.105,Math.PI);
  for (let i=-4;i<=4;i++) block(back,black,[.077,.54,.018],[i*.17,0,-.09],.008);
  if (handle) {
    const band=arch(2.34,2.98,V(0,1.5,0));
    labels.push({...strap,id:'band',anchor:band,pin:V(-1.73,2.11,.28),side:'left',row:.18});
    for (const side of [-1,1]) guide(box,band,V(2.34*side,2.98,0));
  }
  if (dial) {
    const knob=part('volume',V(2.79,1.49,0),V(1.59,0,0),.05,.91);
    knob.rotation.z=-Math.PI/2;
    knob.scale.set(dial,1,dial);
    disk(knob,black,.537,.09,.043);
    disk(knob,steel,.51,.39,.245);
    ring(knob,brass,.42,.012,.439);
    block(knob,rubber,[.13,.008,.031],[-.344,.442,0],0);
    instances(knob,new T.BoxGeometry(.014,.31,.017),steel,92,(pivot,i)=>{
      const angle=tau*i/92;
      pivot.position.set(.512*Math.sin(angle),.244,.512*Math.cos(angle));
      pivot.rotation.y=angle;
    });
    guide(box,knob,V(2.79,1.49,0));
    labels.push({...volume,id:'volume',anchor:knob,pin:V(0,.446,.17),side:'right',row:.78});
  }
  for (const side of [-1,1]) {
    const x=side*1.33;
    const board=part(side<0?'power':'bluetooth',V(x,1.41,-.39),V(0,1.8,-1.88),.17,1);
    const pcb=metal(side<0?0x1b5042:0x1f6479,.34,.51);
    block(board,pcb,[1.9,1.25,.074],[0,0,0],.03);
    block(board,black,[.64,.6,.08],[.26,0,.07]);
    for (const s of [-1,1]) {
      for (let i=0;i<9;i++) block(board,brass,[.03,.15,.02],[i*.067,-.375*s,.05],0);
      for (const z of [-1,1]) screw(board,.79*s,.46*z,.055);
      disk(board,graphite,.16,.22,.23*s,-.54,.133,18).rotation.x=Math.PI/2;
      disk(board,steel,.134,.013,.23*s,-.54,.248,18).rotation.x=Math.PI/2;
    }
    guide(box,back,V(x,1.53,-.92));
    labels.push({...(side<0?amplifier:receiver),id:board.userData.id,anchor:board,pin:V(0,.2,.14),
      side:side<0?'left':'right',row:side<0 ? .38 : .25,reveal:.47});

    // Rectangular baffle and flanged surround have true circular cut-outs.
    const front=group(box,x,1.49,0);
    function squareRim(parent,material,radius,w,h,z,power) {
      const geometry=fabricGeometry(100,1,(u,v)=>{
        const a=u*tau,dx=Math.cos(a),dy=Math.sin(a);
        const edge=(Math.abs(dx/w)**power+Math.abs(dy/h)**power)**(-1/power);
        const r=v?edge:radius;
        return V(r*dx,r*dy,z);
      });
      const {position,uv}=geometry.attributes;
      for (let i=0;i<position.count;i++) uv.setXY(i,.5+position.getX(i)/(2*w),.5+position.getY(i)/(2*h));
      material.side=T.DoubleSide;
      add(parent,geometry,material);
    }
    squareRim(front,oak,.991,1.331,1.198,1.04,24);
    const guard=part('guard',V(x,1.49,1.068),V(side*.29,0,1.45),0,.82);
    squareRim(guard,steel,1,1.106,1.112,5e-3,4);
    for (const sx of [-1,1]) for (const sy of [-1,1]) screw(guard,sx*.808,sy*.812,.033);
    const driver=part('driver',V(x,1.49,1.074),V(side*.61,0,3.12),0,.92);
    driver.rotation.x=Math.PI/2;
    lathe(driver,[[0,-.64],[.53,-.64],[.53,-.43],[.9,-.13],[1,-.13],[1,.01],[.92,.04],[.8,0],[.29,-.14],[0,-.14]],graphite);
    disk(driver,black,.548,.14,-.59);
    ring(driver,steel,.52,.016,-.539);
    ring(driver,rubber,.86,.108,.025);
    ring(driver,black,.99,.041,.017);
    for(let i=0;i<8;i++) ring(driver,rubber,.357+i*.052,.007,-.115+i*.0155,48);
    lathe(driver,[[.326,-.146],[.33,-.087],[.3,.009],[.24,.074],[.16,.115],[.08,.136],[0,.14]],black);
    guide(front,driver,V(x,1.49,1.05));
    if (side<0) labels.push({...drivers,id:'driver',anchor:driver,pin:V(0,.14,0),side:'left',row:.74});
    if (side>0) labels.push({...guards,id:'guard',anchor:guard,pin:V(.81,-.81,.06),side:'right',row:.92,reveal:.27});
  }
  return {root,labels,spread,seed:labels[0],target:V(0,handle?2.74:1.5,0),eye:V(8,7,17),
    size:t=>[7.3+3.82*t,(handle?7.3:5.2)+3.65*t]};
}
