import {assembly} from './parts.js';

// J1 · A horizontal concertina with the old ear pads as its end caps.
export default function accordion(scene,source) {
  const {T,V,tau,root,group,part,guide,spread:move,texture,metal,add,lathe,
    disk,ring,block,tube,instances,shadow,random} = assembly(scene,381);
  const {shell,light}=source.options;
  const [cups,band]=source.retained;
  const [shade,core,supply,clamps]=source.supplies;
  const tint=light && light!=='#ffdf82' ? light : '#ffc466';
  const enamel=metal(shell || '#454743',.3,.39);
  const graphite=metal(0x202124,.36,.52);
  const steel=metal(0xe0d2c3,.93,.29);
  const copper=metal(0xf0ad63,.86,.32);
  const grain=texture(256,(ctx,n)=>{
    const pixels=ctx.createImageData(n,n);
    for (let i=0;i<pixels.data.length;i+=4) {
      const c=82+random()*173;
      pixels.data.set([c,c,c,255],i);
    }
    ctx.putImageData(pixels,0,0);
  },6,2);
  const foam=metal(0x393637,.01,.96,{map:grain,bumpMap:grain,bumpScale:.013});
  const level=1.26;
  const hoop=part('band',V(),V(0,1.92,0),0,.79);
  // Brushed spring steel strip with a sliding plastic sleeve at either end.
  const arc=[];
  for(let i=0;i<=50;i++) {
    const a=Math.PI*i/50;
    arc.push(V(2.51*Math.cos(a),4.02+1.91*Math.sin(a),0));
  }
  const strip=add(hoop,new T.TubeGeometry(new T.CatmullRomCurve3(arc),95,.05,10),steel);
  strip.scale.z=2.8;
  const bodies=[],locks=[];
  for (const side of [-1,1]) {
    const x=2.51*side;
    block(hoop,enamel,[.24,1.12,.38],[x,3.85,0],.065);
    block(hoop,graphite,[.14,.85,.022],[x,3.85,.186],.01);
    block(hoop,steel,[.067,.67,.027],[x,3.94,.195],.012);
    for (const z of [-1,1]) {
      const joint=disk(hoop,steel,.063,.042,3.54,x,z*.19);
      joint.rotation.x=Math.PI/2;
    }
    const rail=tube(hoop,enamel,[V(x,3.42,0),V(side*2.56,2.86,0),V(x,level+.16,0)],.082,40,12);
    rail.scale.z=2;
    const body=part('cups',V(side*2.1,level,0),V(side*1.98,0,0),.02,.97);
    const end=group(body);
    end.rotation.z=-side*Math.PI/2;
    // The annular cushions have a cloth seam, an inset grille and a machined back.
    lathe(end,[[.64,-.24],[.69,-.32],[.84,-.353],[1.02,-.348],[1.15,-.31],
      [1.225,-.214],[1.26,-.055],[1.247,.09],[1.2,.18],[1.09,.251],
      [.79,.272],[.67,.21],[.64,.13],[.64,-.24]],foam);
    ring(end,graphite,1.26,.009,-.035);
    ring(end,graphite,.753,.015,-.329);
    lathe(end,[[0,-.135],[.73,-.135],[.84,.22],[.86,.273],[.819,.327],
      [.71,.375],[.68,.4],[0,.4]],enamel);
    disk(end,graphite,.647,.06,-.15);
    ring(end,steel,.805,.016,.338);
    disk(end,graphite,.62,.032,.416);
    disk(end,enamel,.56,.018,.437);
    ring(end,steel,.40,.009,.45);
    disk(end,steel,.21,.055,.462);
    disk(end,graphite,.118,.03,.493);
    block(end,steel,[.132,.01,.024],[0,.512,0],.004);
    for (const r of [.29,.41,.53]) {
      instances(end,new T.CylinderGeometry(.023,.023,.014,8),steel,32,radiusPoint);
      function radiusPoint(obj,i) {
        obj.position.set(r*Math.cos(tau*i/32),-.18,r*Math.sin(tau*i/32));
      }
    }
    const lock=part('clamps',V(side*1.746,level,0),V(side*1.28,0,0),.25,.95);
    const rim=group(lock);
    rim.rotation.z=-side*Math.PI/2;
    ring(rim,steel,.95,.046,0);
    ring(rim,copper,.857,.025,-.015);
    for(let i=0;i<4;i++) {
      const a=tau*i/4;
      const tab=group(rim,.915*Math.cos(a),0,.915*Math.sin(a));
      tab.rotation.y=-a;
      block(tab,graphite,[.18,.13,.25],[0,0,0],.03);
      disk(tab,steel,.055,.14,0);
    }
    guide(body,hoop,V(x,level,0));
    bodies.push(body);
    locks.push(lock);
    shadow(body,2.01,3.4,.32,0,-level+.003);
  }

  const paper=part('shade',V(0,level,0),V(0,.28,0),.44,1);
  // Each paper face has separate normals at the creases. The two end
  // collars stay circular while the folds fan out towards the middle.
  const faces=[[],[]],folds=12,panels=16;
  function node(i,j) {
    const u=i/folds-1;
    const theta=tau*j/panels;
    const arch=1-u*u;
    const radius=1.019+arch*.36+i%2*(.06+.174*arch);
    return [u*1.74+(j%2-.5)*.044*arch,arch*.355+Math.cos(theta)*radius,Math.sin(theta)*radius];
  }
  for(let i=0;i<folds*2;i++){
    for(let j=0;j<panels;j++) {
      const a=node(i,j),b=node(i,j+1),c=node(i+1,j),d=node(i+1,j+1);
      faces[i%2].push(...a,...b,...c,...c,...b,...d);
    }
  }
  const bloom=texture(128,ctx=>{
    const gradient=ctx.createRadialGradient(64,64,0,64,64,79);
    for (const [stop,color] of [[0,'#ffffff'],[.42,'#fff3d1'],[.83,'#ceba99'],[1,'#706956']]) gradient.addColorStop(stop,color);
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,128,128);
  });
  const stock=faces.map((vertices,i)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    const uv=[];
    for (let n=0;n<vertices.length;n+=3) uv.push(.5+vertices[n]/3.6,.5+(vertices[n+1]-.36)/3.4);
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const mat=metal(i?0xfff8ed:0xf0dfbf,0,.82,{emissive:tint,emissiveMap:bloom,side:T.DoubleSide});
    add(paper,geo,mat);
    return mat;
  });
  for(const side of [-1,1]) {
    const frame=group(paper,side*1.74,0,0);
    frame.rotation.z=-side*Math.PI/2;
    ring(frame,enamel,1.012,.032,0,panels);
    guide(frame,locks[side<0?0:1],V(side*1.74,level-.9,0));
  }

  const lamp=part('core',V(0,level,0),V(0,-1.94,0),.37,.92);
  const lampAxis=group(lamp);
  lampAxis.rotation.z=-Math.PI/2;
  const opal=metal(0xfff5dc,.1,.39,{emissive:tint});
  disk(lampAxis,opal,.204,2.65,0);
  for(const side of [-1,1]) {
    disk(lampAxis,steel,.214,.164,1.393*side);
    ring(lampAxis,copper,.209,.014,1.36*side);
    disk(lampAxis,graphite,.164,.083,1.5*side);
    disk(lampAxis,copper,.07,.102,1.552*side);
  }
  const lead=part('wire',V(1.59,level,0),V(0,-2.92,0),.34,1);
  block(lead,graphite,[.14,.22,.29],[.075,0,0],.034);
  tube(lead,graphite,[V(.08,0,0),V(.081,-.05,-.24),V(-.27,-.05,-.46),V(-1.44,.12,-.22),
    V(-2.01,.16,.05),V(-2.61,.17,.1)],.033,50);
  block(lead,enamel,[.41,.16,.235],[-2.75,.17,.1],.042);
  block(lead,steel,[.21,.082,.172],[-3.055,.17,.1],.034);
  guide(lamp,lead,V(1.58,level,0));
  const wash=shadow(root,6,4.9,0);
  wash.material.color.set(tint);
  wash.renderOrder=-1;
  const labels=[
    {...band,id:'band',anchor:hoop,pin:V(-1.98,5.19,0),row:.16,side:'left'},
    {...cups,id:'cups',anchor:bodies[1],pin:V(0,.12,1.24),row:.57,side:'right'},
    {...shade,id:'shade',anchor:paper,pin:V(-.73,.71,1.26),row:.51,side:'left'},
    {...clamps,id:'clamps',anchor:locks[1],pin:V(0,.9,0),row:.35,side:'right',reveal:.5},
    {...core,id:'core',anchor:lamp,pin:V(.87,0,.208),row:.81,side:'right',reveal:.59},
    {...supply,id:'wire',anchor:lead,pin:V(-2.75,.17,.1),row:.86,side:'left',reveal:.62}
  ];
  let power=0, opening=0, detached=0;
  function updateLight() {
    const amount=power*(.95+.15*opening)*(1-detached);
    stock[0].emissiveIntensity=amount*.36;
    stock[1].emissiveIntensity=amount*1.64;
    opal.emissiveIntensity=power*1.56;
    wash.material.opacity=amount*.55;
  }
  function illuminate(value) {
    power=value/100;
    updateLight();
  }
  function spread(t) {
    opening=T.MathUtils.smoothstep(t,0,.54);
    detached=T.MathUtils.smoothstep(t,.39,.75);
    root.position.y=-.16*t;
    move(t,()=>{
      paper.scale.x=1+.35*opening;
      paper.scale.y=paper.scale.z=1-.085*opening;
    });
    updateLight();
  }
  return {root,labels,spread,illuminate,seed:labels[2],target:V(0,2.98,0),eye:V(5.4,6.4,18),
    size:t=>[6.22+4.2*t,7.08+4.18*t]};
}
