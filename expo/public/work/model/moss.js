import {assembly} from './parts.js';
import {speedwellFlower} from './botany.js';
import {headphoneHardware} from './speaker.js';

export default function moss(scene,source) {
  const kit=assembly(scene,481);
  const {T,V,tau,random,metal,part,root,guide,spread:move,group,disk,ring,lathe,add,tube,instances,shadow,fabricGeometry}=kit;
  const {arch,screw,rubber,steel}=headphoneHardware(kit);
  const {handle,shell,leaf,bloom}=source.options;
  const [ear,strap]=source.retained;
  const [liner,tuft,stones,floral]=source.supplies;
  const finish=metal(!shell||shell==='#434441'?0x303034:shell,.28,.54);
  const ceramic=metal(0xe8e3d4,.05,.38);
  const compost=metal(0x423730,0,.94);
  const gravel=[0xbfa487,0x857a6f,0xd0ccc6].map(c=>metal(c,.01,.82));
  const hue=new T.Color(!leaf||leaf==='#a4bf6c'?0x7e9d36:leaf);
  const greens=[.2,.53,1.1,1.5].map(k=>metal(hue.clone().multiplyScalar(k),0,.91));
  const flower=bloom&&speedwellFlower(kit,bloom);
  // Unit ellipsoid shared by the moss cushions and the little river stones.
  const profile=Array.from({length:11},(_,i)=>new T.Vector2(Math.sin(i*Math.PI/10),-Math.cos(i*Math.PI/10)));
  const oval=new T.LatheGeometry(profile,16);
  const blade=new T.CylinderGeometry(.002,.025,.124,3,1,true);
  const foliage=fabricGeometry(4,8,(u,v)=>V((u-.5)*.17*Math.sin(v*Math.PI)**.73,v*.34,.07*v*v+.045*Math.abs(u-.5)));
  const leafSurface=metal(hue.clone().multiplyScalar(1.18),0,.7,{side:T.DoubleSide});
  const band=handle?arch(2.53,1.87,V(0,2.49,-.9)):null;
  const labels=[];
  if (handle) labels.push({...strap,id:'band',anchor:band,pin:V(-1.81,2.33,.22),side:'left',row:.17});

  for (const side of [-1,1]) {
    const x=side*(handle?1.48:1.74);
    const cup=part('ear',V(x,0,0),V(side*.44,-2.05,0),0,.87);
    lathe(cup,[[0,.025],[1,.025],[1.16,.07],[1.32,.19],[1.4,.31],[1.45,.54],[1.45,1.12],
      [1.43,1.24],[1.35,1.31],[1.21,1.31],[1.2,.39],[1.04,.28],[0,.28]],finish);
    disk(cup,rubber,1.05,.04,.024);
    ring(cup,rubber,1.443,.021,.61);
    ring(cup,steel,1.34,.025,1.303);
    ring(cup,rubber,1.31,.077,1.349);
    const arc=new T.LatheGeometry([[1.445,.77],[1.477,.79],[1.477,1.09],[1.445,1.11]].map(p=>new T.Vector2(...p)),56,-.95,1.9);
    add(cup,arc,steel);
    for (const angle of [-.84,.84]) screw(cup,1.478*Math.sin(angle),.94,1.478*Math.cos(angle),angle);
    shadow(cup,4.9,4.4,.34);
    shadow(cup,3.2,3.2,.29);
    if (band) {
      for (const z of [-.29,.29]) tube(band,steel,[V(side*2.53,.05,z),V(side*2.73,-.2,z*1.63),V(side*2.72,-.56,z*1.86)],.072);
      guide(cup,band,V(side*2.72,1.32,.54));
    }

    const pot=part('liner',V(x,.3,0),V(side*.44,-.09,0),.12,.91);
    lathe(pot,[[0,0],[1.03,0],[1.088,.03],[1.174,.874],[1.197,1.02],[1.197,1.094],
      [1.17,1.115],[1.11,1.115],[1.085,1.055],[1.003,.127],[.976,.104],[0,.104]],ceramic);
    ring(pot,ceramic,1.164,.048,1.097);
    const bed=part('moss',V(x,1.33,0),V(side*.44,1.42,0),.03,.98);
    disk(bed,compost,1.079,.18,-.08);
    const pebble=part('stones',V(x,1.37,0),V(side*1.2,1.96,.35),0,.91);
    guide(cup,pot,V(x,.31,0));
    guide(pot,bed,V(x,1.32,0));
    guide(bed,pebble,V(x+side*.88,1.37,0));
    for (let i=0;i<18;i++) {
      const angle=i*tau/18;
      const stone=add(pebble,oval,gravel[i%3],Math.sin(angle)*.945,.037,Math.cos(angle)*.945);
      stone.scale.set(.09+random()*.083,.065+random()*.056,.105+random()*.083);
      stone.rotation.set(random()*.37,angle,random()*.36);
    }
    const clumps=[[-.26*side,-.18,.546,.45],[.36*side,.006,.45,.396],[-.11*side,.46,.391,.288],
      [.16*side,-.59,.28,.23],[-.607*side,.25,.258,.242],[.486*side,.524,.19,.208]];
    for (const [cx,cz,r,h] of clumps) add(bed,oval,greens[0],cx,.028,cz).scale.set(r,h,r);
    // Thousands of tapered tips on the surface of each cushion, batched by hue.
    for (const material of greens) instances(bed,blade,material,580,(pivot,i)=>{
      const [cx,cz,r,h]=clumps[i%clumps.length];
      const a=tau*random(),u=random(),v=Math.sqrt(1-u*u);
      const normal=V(Math.cos(a)*v,u,Math.sin(a)*v);
      pivot.position.set(cx+r*normal.x,.03+h*normal.y,cz+r*normal.z);
      normal.x+=random()*.36-.18;
      normal.z+=random()*.36-.18;
      pivot.quaternion.setFromUnitVectors(V(0,1,0),normal.normalize());
      pivot.scale.y=.68+random()*1.29;
    });
    const sprigs=flower?part('flower',V(x,1.33,0),V(side*.44,2.19,0),0,1):bed;
    if(flower) guide(bed,sprigs,V(x,1.62,0));
    for (let i=0;i<3;i++) {
      const tip=V((i-1)*.47,.88-.21*Math.abs(i-1)+random()*.135,-.13+i*.083);
      const stem=group(sprigs,tip.x*.74,0,tip.z);
      tube(stem,greens[1],[V(),V(.059,tip.y*.67,0),V(tip.x*.26,tip.y,0)],.014,12,6);
      for (let j=0;j<4;j++) {
        const leafMesh=add(stem,foliage,leafSurface,.044,tip.y*(.52+.1*j),0);
        leafMesh.rotation.set(.18,j*2.4+side,.87,'YXZ');
        leafMesh.scale.setScalar(.68-.1*j);
      }
      if (flower) flower(stem,V(tip.x*.26,tip.y,0),.204,i*.6).rotation.x=-.58;
    }
    if (side<0) {
      labels.push({...ear,id:'ear',anchor:cup,pin:V(-.77,.84,1.22),side:'left',row:.8});
      labels.push({...tuft,id:'moss',anchor:bed,pin:V(-.2,.39,.18),side:'left',row:.48});
    } else {
      labels.push({...liner,id:'liner',anchor:pot,pin:V(.72,.43,.81),side:'right',row:.77,reveal:.32});
      labels.push({...stones,id:'stones',anchor:pebble,pin:V(.46,.09,.83),side:'right',row:.52});
      if (floral) labels.push({...floral,id:'flower',anchor:sprigs,pin:V(0,.93,-.03),side:'right',row:.26});
    }
  }
  return {root,labels,seed:labels[0],spread(t){root.position.y=-(handle ? .28 : .42)*t;move(t)},
    target:V(0,handle?2.29:1.16,0),eye:V(4.8,9.4,18),
    size:t=>[7.49+1.63*t,(handle?6.44:4.25)+(handle?4.77:5.53)*t]};
}
