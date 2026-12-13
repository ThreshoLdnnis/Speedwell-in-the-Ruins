import {assembly, displayGlass, materialUV} from './parts.js';
import {speedwellFlower} from './botany.js';
// The pin locations are local to the three named parts, not screen coordinates.
export default function makeToy(scene,source) {
  const kit = assembly(scene,207);
  const {T,V,part,root,guide,spread:move,metal,add,lathe,ring,disk,wood,shadow,glow} = kit;
  const stone = part('base',V(),V(0,-2.63,0),.06,1);
  const moss = part(null,V(0,1.135,0),V(0,-1.803,0),.07,1);
  const robot = part('robot',V(.02,1.684,.086),V(0,-.19,0),.09,1);
  robot.rotation.y = -.045;
  const cover = part('glass',V(0,1.146,0),V(0,3.25,0),.018,1);
  const cap = part(null,V(0,5.55,0),V(0,3.96,0),0,.965);
  makeTerrazzo(kit,stone,source.options.shell);
  const bedShadow = makeMoss(kit,moss,source.options);
  makeTinRobot(kit,robot);

  const clear = displayGlass(.059,0x74868b);
  const rim = metal(0xacb9c1,.4,.23,{transparent:true,opacity:.6,depthWrite:false});
  const profile = [[1.639,.035],[1.647,0],[1.684,0],[1.699,.021],[1.7,2.985]];
  for (let i=1; i<=26; i++) {
    const a = i/26*1.384;
    profile.push([.411+1.289*Math.cos(a),2.985+1.289*Math.sin(a)]);
  }
  profile.push([.643,4.279],[.643,4.372],[.678,4.393],[.676,4.442],[.659,4.458],[.587,4.458],[.584,4.402]);
  const dome = lathe(cover,profile,clear,96);
  dome.renderOrder = 6;
  dome.userData.through = true;
  ring(cover,rim,1.671,.028,.023);
  ring(cover,rim,.659,.016,4.412);
  // Broad, soft window reflections on the curved bottle, behind the highlight at its lip.
  const reflection = kit.paint(256,256,(c,w,h) => {
    c.fillStyle = '#ffffff';
    c.shadowColor = 'white';
    c.shadowBlur = 9;
    for (const x of [14,131]) for (const y of [14,131]) c.fillRect(x,y,106,106);
  });
  const reflected = new T.MeshBasicMaterial({map:reflection,color:0xffffff,
    transparent:true,depthWrite:false,opacity:.59,side:T.FrontSide});
  const windowPatch = kit.fabricGeometry(20,12,(u,v) => {
    const theta = -.91+.48*u+.12*v;
    const a = .113+v*.543;
    const r = .411+1.298*Math.cos(a);
    return V(Math.sin(theta)*r,2.985+1.298*Math.sin(a),Math.cos(theta)*r);
  });
  const glint = add(cover,windowPatch,reflected);
  glint.userData.through = true;
  glint.renderOrder = 7;

  const maple = wood('#bf9369');
  const cork = lathe(cap,[[0,-.218],[.533,-.218],[.563,-.186],[.563,.052],[.729,.052],[.753,.069],
    [.759,.583],[.749,.625],[.705,.642],[0,.642]],maple);
  materialUV(cork,.752,4.8,1.8);
  const powered = source.options.power;
  const bezel = metal(0xbc8e5f,.8,.23);
  const pinLight = metal(0xffdf9a,.02,.38,{emissive:0xffc263});
  if (powered) {
    disk(cap,bezel,.404,.034,-.227);
    disk(cap,pinLight,.335,.035,-.238);
    ring(cap,bezel,.347,.019,-.246);
  }
  const led = new T.PointLight(0xffdb96,1,5.3);
  led.position.y = -.321;
  cap.add(led);
  const halo = glow(cap,V(0,-.276,0),1.83,.83,0xffcf79);
  for (const side of [-1,1]) {
    guide(cover,cap,V(side*.554,5.541,0));
    guide(moss,stone,V(side*1.358,1.132,0));
  }
  guide(moss,robot,V(.024,1.875,0));

  function illuminate(value) {
    const power = powered ? value/100 : 0;
    led.intensity = 3.55*power;
    pinLight.emissiveIntensity = 2.37*power;
    halo.material.opacity = .6*power;
  }
  const [toy,glass,base] = source.mats;
  const labels = [
    {...toy,id:'robot',anchor:robot,pin:V(-.297,1.207,.33),side:'left',row:.49},
    {...glass,id:'glass',anchor:cover,pin:V(1.349,2.39,1.01),side:'right',row:.265},
    {...base,id:'base',anchor:stone,pin:V(1.517,.685,1.223),side:'right',row:.804}
  ];
  return {root,labels,illuminate,seed:labels[0],spread(t) {
      root.position.y = -.54*t;
      bedShadow.material.opacity = .4*Math.max(0,1-3*t);
      move(t);
    },
    target:V(0,3.17,0),eye:V(4.6,6.18,17),size:t => [5.15,7.36+7.42*t]};
}

function makeTerrazzo({T,tau,random,metal,paint,lathe,shadow,disk},stone,shell) {
  const flecks = paint(1024,384,(c,w,h) => {
    const colors = ['#dedddb','#304873','#7194c7','#f6f5e8','#254699','#1a2e51','#e5e4dc','#788189','#ffffff'];
    c.fillStyle = shell&&shell!=='#c6bba7'?shell:'#a9b1b9';
    c.fillRect(0,0,w,h);
    for (let j=0;j<14400;j++) {
      const x = random()*w, y = random()*h, r = .41+random()**7*10.7;
      c.fillStyle = colors[Math.floor(random()*colors.length)];
      c.globalAlpha = .5+random()*.5;
      c.beginPath();
      for (let n=0;n<6;n++) {
        const d = r*(.43+random()*.73);
        c.lineTo(x+d*Math.cos(n*tau/6),y+d*Math.sin(n*tau/6));
      }
      c.fill();
    }
  });
  const composite = metal(0xffffff,.038,.72,{map:flecks,bumpMap:flecks,bumpScale:.005});
  const plinth = lathe(stone,[[0,.028],[1.849,.028],[1.93,.04],[1.972,.077],[1.989,.137],[1.989,1.194],
    [1.966,1.237],[1.925,1.253],[1.767,1.253],[1.723,1.241],[1.702,1.209],[1.701,1.13],[0,1.13]],composite,128);
  materialUV(plinth,1.989,4.84,1.815);
  disk(stone,metal(0x353739,.04,.8),1.805,.038,.022);
  shadow(stone,5.95,5.95,.45);
  shadow(stone,8.75,7.6,.2,.43);
}

function makeTinRobot({T,V,tau,random,metal,paint,add,group,lathe,block,disk,tube},robot) {
  // Weathered enamel pools in the centre, with exposed brass at the corners.
  const enamel = paint(384,384,(c,w,h) => {
    c.fillStyle = '#74a6a8';
    c.fillRect(0,0,w,h);
    for (let j=0; j<14800; j++) {
      const x = random()*w, y = random()*h;
      const near = Math.min(x,w-x,y,h-y);
      const wear = near<7+(random()**6)*39 || random()<.014;
      c.globalAlpha = wear ? .58+random()*.41 : .04+random()*.15;
      c.fillStyle = wear ? (random()<.49 ? '#713418' : '#c09261') :
        (random()<.65 ? '#fffbe3' : '#053135');
      const d = wear ? 1+random()**2*7 : 2.5;
      c.fillRect(x,y,d,d*(.6+random()));
    }
    c.strokeStyle = '#ffecd6';
    for (let j=0;j<60;j++) {
      c.globalAlpha = .2+random()*.36;
      const x = random()*w, y = random()*h;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+random()*21,y-random()*25);
      c.stroke();
    }
  });
  const blue = metal(0xffffff,.52,.48,{map:enamel,bumpMap:enamel,bumpScale:.005});
  const brass = metal(0xb37943,.78,.345);
  const red = metal(0xad3324,.52,.46);
  const black = metal(0x1d2427,.31,.45);
  const silver = metal(0xa19889,.9,.295);
  const ivory = metal(0xe2d9bf,.22,.42);
  function face(parent,mat,x,y,z,r,h) {
    const obj = disk(parent,mat,r,h,y,x,z,26);
    obj.rotation.x = Math.PI/2;
    return obj;
  }
  for (const s of [-1,1]) {
    block(robot,blue,[.328,.154,.501],[.232*s,.086,.051],.037);
    block(robot,black,[.335,.036,.509],[.232*s,.022,.051],.011);
    block(robot,blue,[.212,.398,.265],[.222*s,.314,-.029],.025);
    block(robot,brass,[.246,.049,.295],[.222*s,.407,-.029],.013);
  }
  block(robot,blue,[.957,1.086,.609],[0,.993,0],.078,3);
  block(robot,brass,[.784,.043,.486],[0,.449,0],.017);
  disk(robot,black,.242,.114,1.564);
  disk(robot,brass,.267,.041,1.571);
  const head = group(robot,0,1.966,0);
  head.rotation.z = -.055;
  block(head,blue,[.728,.661,.62],[0,0,0],.079,3);
  for (const s of [-1,1]) {
    disk(head,brass,.14,.056,.028,.366*s,0,32).rotation.z = Math.PI/2;
    disk(head,red,.105,.055,.028,.382*s,0,32).rotation.z = Math.PI/2;
    face(head,brass,.162*s,.078,.309,.125,.043);
    face(head,ivory,.162*s,.078,.334,.101,.034);
    face(head,silver,.162*s,.078,.358,.064,.029);
    face(head,black,.162*s,.078,.375,.049,.025);
    face(head,ivory,.162*s-.012,.091,.39,.012,.008);
  }
  block(head,brass,[.438,.11,.039],[0,-.155,.318],.014);
  block(head,red,[.401,.077,.041],[0,-.155,.331],.008);
  for (let i=-5;i<=5;i++) block(head,ivory,[.016,.021,.008],[i*.032,-.154,.353],0);
  const nose = add(head,new T.CylinderGeometry(.008,.049,.108,4),brass,0,-.037,.343);
  nose.rotation.y = Math.PI/4;
  for (const s of [-1,1]) {
    const arm = group(robot,s*.498,1.313,0);
    arm.rotation.z = s*.052;
    disk(arm,brass,.062,.372,0,.054*s,0,16).rotation.z = Math.PI/2;
    disk(arm,silver,.116,.037,0,.21*s,0,22).rotation.z = Math.PI/2;
    block(arm,blue,[.077,.745,.183],[.121*s,-.293,0],.03);
    for (let i=0;i<4;i++) block(arm,brass,[.088,.019,.19],[.121*s,-.184-i*.124,0],.006);
    face(arm,brass,.121*s,-.664,.001,.083,.119);
    for (const side of [-1,1]) tube(arm,silver,[V(.119*s,-.645,0),
      V(.119*s+.065*side,-.735,.016),V(.119*s+.066*side,-.811,.043),
      V(.119*s+.039*side,-.875,.071)],.021,12,6);
  }

  // Mechanical dials, screws and coloured keys remain legible when zoomed.
  block(robot,brass,[.397,.243,.046],[-.181,1.293,.314],.021);
  block(robot,black,[.346,.199,.038],[-.181,1.293,.331],.017);
  for (let i=-3;i<=3;i++) {
    const a = i*.32;
    const tick = block(robot,ivory,[.01,.026,.01],[-.181+Math.sin(a)*.138,1.232+Math.cos(a)*.128,.353],.002,1);
    tick.rotation.z = -a;
  }
  block(robot,ivory,[.013,.105,.012],[-.209,1.271,.362],.003,1).rotation.z = .51;
  face(robot,red,-.178,1.226,.366,.021,.014);
  face(robot,brass,.215,1.287,.317,.154,.064);
  face(robot,ivory,.215,1.287,.354,.122,.028);
  for (let i=0;i<12;i++) {
    const a = i*tau/12;
    const mark = block(robot,black,[.008,.024,.009],[.215+Math.sin(a)*.099,1.287+Math.cos(a)*.099,.369],0);
    mark.rotation.z = -a;
  }
  block(robot,red,[.015,.148,.009],[.231,1.301,.378],0).rotation.z = -.84;
  face(robot,black,.215,1.287,.383,.021,.011);
  block(robot,brass,[.744,.508,.056],[0,.847,.309],.024);
  block(robot,black,[.682,.443,.044],[0,.847,.329],.018);
  const keys = [red,metal(0x619476),metal(0xd5aa4d),ivory,red];
  for (let i=-2;i<=2;i++) block(robot,keys[i+2],[.089,.071,.035],[i*.122,.706,.364],.01);
  block(robot,red,[.108,.204,.019],[-.227,.916,.363],.008);
  for (let i=0;i<7;i++) block(robot,blue,[.248,.012,.031],[-.008,.817+i*.029,.361],0);
  face(robot,silver,.206,.916,.368,.09,.023);
  face(robot,black,.206,.916,.385,.056,.022);
  for (const x of [-.383,.383]) for (const y of [.557,1.444]) face(robot,silver,x,y,.307,.02,.018);
  for (let i=0;i<6;i++) block(robot,black,[.54,.027,.017],[0,.792+i*.087,-.304],.008,1);
}

function makeMoss(kit,parent,options) {
  const herb=options.leaf && options.leaf!=='#a4bf6c'?options.leaf:null;
  const {T,V,tau,random,metal,add,paint,lathe,fabricGeometry,instances,tube,shadow} = kit;
  const soil = paint(384,384,(c,w,h) => {
    c.fillStyle = '#2a2b1a';
    c.fillRect(0,0,w,h);
    for (let i=0;i<16000;i++) {
      c.fillStyle = ['#464728','#526431','#191913','#8c7f50','#65553d'][i%5];
      c.fillRect(random()*w,random()*h,1+random()*4,1+random()*6);
    }
  },5,1);
  const earth = metal(0xffffff,.01,.96,{map:soil,bumpMap:soil,bumpScale:.035});
  lathe(parent,[[0,0],[1.46,0],[1.53,.053],[1.545,.381],[1.523,.453],[0,.475]],earth);
  const bedShadow = shadow(parent,4.38,4.38,.4,0,.005);
  function height(x,z) {
    const d = Math.hypot(x,z);
    return .681-.26*(d/1.53)**6 + .052*Math.sin(x*9+z)*Math.cos(z*7+x)
      +.064*Math.cos(x*5.6-z*4.71) +.028*Math.sin(x*15+z*14)+.027*Math.sin(z*16-x*5);
  }
  const carpet = metal(herb??0x39431a,0,.98,{side:T.DoubleSide});
  add(parent,fabricGeometry(82,32,(u,v) => {
    const x = 1.54*v*Math.sin(tau*u), z = 1.54*v*Math.cos(tau*u);
    return V(x,height(x,z),z);
  }),carpet);
  // Randomised rosettes use instancing rather than one draw call per blade.
  const blade = fabricGeometry(2,3,(u,v) => V((u-.5)*.56*Math.sin(v*Math.PI)**.48,v,.46*v*v+.08*Math.sin(u*Math.PI)));
  for (const tone of [0x283b12,0x697623,0x455915,0x929e39,0x354913]) {
    const leaf = metal(tone,.01,.92,{side:T.DoubleSide});
    if (herb) leaf.color.lerp(new T.Color(herb),.8);
    instances(parent,blade,leaf,870,(p,n) => {
      const a = random()*tau, r = Math.sqrt(random())*1.527;
      const x = Math.sin(a)*r, z = Math.cos(a)*r;
      const size = .074+.138*random()**2;
      p.position.set(x,height(x,z)-.021,z);
      p.scale.setScalar(size);
      p.rotation.set(random()*.68,n*tau*.381966+random()*.65,.53*random()-.26,'YXZ');
    });
  }
  if (options.bloom===null) return bedShadow;
  const sprig = metal(0x597036,.02,.8);
  const leaf = metal(0x7e933f,.02,.79,{side:T.DoubleSide});
  const bloom = speedwellFlower(kit,options.bloom);
  const stems = [[-1.29,-.23,.854],[-1.01,.405,.497],[-.86,-.838,.944],[.92,-.813,.934],
    [1.263,.219,.687],[.785,.65,.412],[.593,-1.055,.614],[-1.303,.278,.376]];
  for (const [x,z,h] of stems) {
    const head = V(x,height(x,z)+h,z);
    const foot = V(.9*x,height(.9*x,.9*z)-.019,.9*z);
    const mid = head.clone().lerp(foot,.5).add(V(.074*(random()-.5),0,.077));
    const stem = [foot,mid,head];
    tube(parent,sprig,stem,.011,13,5);
    const path = new T.CatmullRomCurve3(stem);
    for (let j=0;j<7;j++) {
      const p = path.getPoint(j*.112+.08);
      const shoot = add(parent,blade,leaf,...p.toArray());
      shoot.rotation.set(.72+random()*.39,j*2.4+z,.08,'YXZ');
      shoot.scale.setScalar(.105+random()*.109);
    }
    const flower = bloom(parent,head,.115+random()*.091,random()*.81-.34);
    flower.rotation.y = x*.26+random()*.64-.25;
    flower.rotation.x = -.34-random()*.61;
  }
  return bedShadow;
}
