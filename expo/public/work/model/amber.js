import {assembly, displayGlass} from './parts.js';
import {speedwellFlower} from './botany.js';
// The layers follow amber-keepsake.jpg and amber-clean-apart.png, in scene units.
export default function makeAmber(scene, source) {
  const kit = assembly(scene,305);
  const {T,V,tau,root,part,guide,spread:move,random,metal,add,block,disk,tube,paint,instances,
    fabricGeometry,wood,shadow} = kit;
  const graphite = metal(0x35383d,.72,.31);
  const smoked = metal(0x17191d,.65,.4);
  const gold = metal(0xf5bf69,.8,.28);
  const silver = metal(0xaaa79f,.94,.29);
  const solder = metal(0xc7bfac,.72,.43);
  const chip = metal(0x15181e,.18,.57);
  const ceramic = metal(0xded9c8,.15,.67);
  const gasket = metal(0x101419,.15,.76);
  const glassEdge = metal(0x86aeab,.31,.23,{transparent:true,opacity:.69,depthWrite:false});
  const glass = displayGlass(.05,0xb2d3d2);
  const {shell,bloom} = source.options;
  const oak = wood(shell && shell!=='#ae8254' ? shell : '#ac7954');
  const base = part(null,V(0,0,0),V(0,-.92,0),0,.84);
  block(base,oak,[7.85,.61,1.77],[0,.31,0],.06);
  for (const sign of [-1,1]) {
    block(base,oak,[7.85,.21,.395],[0,.697,sign*.687],.036);
    block(base,oak,[.194,.21,1.03],[sign*3.828,.697,0],.025);
  }
  block(base,smoked,[7.45,.025,1.02],[0,.612,0],.009);
  for (let i=-3; i<=3; i+=1.5) shadow(base,4.36,2.95,.27,i);
  shadow(base,12,4.9,.17,.25);

  function pane(parent,w,h,d,z,edge) {
    const plate = block(parent,glass,[w,h,d],[0,0,z],.018);
    plate.userData.through = true;
    plate.renderOrder = 4;
    for (const side of [-1,1]) {
      const vertical = block(parent,glassEdge,[edge,h,d],[side*w/2,0,z],.009);
      const horizontal = block(parent,glassEdge,[w,edge,d],[0,side*h/2,z],.009);
      vertical.renderOrder = horizontal.renderOrder = 5;
    }
  }
  for (const s of [-1,1]) {
    const sheet = part(null,V(0,2.776,.393*s),V(.14*s,s>0 ? .13 : 1.15,s*2.22),0,.82);
    pane(sheet,7.39,4.28,.108,0,.028);
    for (const side of [-1,1]) guide(base,sheet,V(side*3.58,.664,s*.393));
  }

  // The phone corners have a larger radius in the display plane than in depth.
  function plate(parent,material,w,h,depth,r,z) {
    const profile = [[.021,-depth/2],[0,-depth/2+.018],[0,depth/2-.018],[.021,depth/2]];
    const geo = fabricGeometry(52,3,(u,v) => {
      const i = Math.round(52*u)%52, quadrant = Math.floor(i/13);
      const angle = (quadrant+i%13/12)*Math.PI/2;
      const [bevel,d] = profile[Math.round(v*3)];
      return V((quadrant===0||quadrant===3?1:-1)*(w/2-r)+Math.cos(angle)*(r-bevel),
        (quadrant<2?1:-1)*(h/2-r)+Math.sin(angle)*(r-bevel),d);
    });
    const sides = Array.from(geo.index.array);
    for (let i=1; i<51; i++) sides.push(0,i+1,i,159,159+i,160+i);
    geo.setIndex(sides);
    const flat = geo.toNonIndexed();
    flat.computeVertexNormals();
    return add(parent,flat,material,0,0,z);
  }
  const phone = part('board',V(0,2.50,0),V(-.12,.6,-1.1));
  plate(phone,graphite,6.65,3.45,.35,.44,-.083);
  plate(phone,silver,6.57,3.37,.058,.408,.082);
  plate(phone,gasket,6.50,3.29,.062,.396,.115);
  plate(phone,smoked,6.48,3.27,.048,.37,-.273);
  for (const x of [-2.1,-1.59,-1.08]) block(phone,graphite,[.295,.072,.117],[x,1.738,-.062],.035);
  for (let j=-3; j<=3; j++) {
    disk(phone,gasket,.03,.014,j*.107,-3.322,-.09,10).rotation.z = Math.PI/2;
  }
  block(phone,chip,[.025,.45,.124],[-3.32,-.854,-.09],.012);

  const pcb = paint(512,640,(ctx,w,h) => {
    ctx.fillStyle = '#191d24';
    ctx.fillRect(0,0,w,h);
    for (let i=0;i<420;i++) {
      const x = Math.floor(random()*63)*8, y = Math.floor(random()*78)*8;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+17,y);
      ctx.lineTo(x+36,y+19);
      ctx.lineTo(x+36,y+55);
      ctx.strokeStyle = random()<.78 ? '#3d474a' : '#968366';
      ctx.lineWidth = random()<.92?1.3:2.4;
      ctx.stroke();
      ctx.fillStyle = '#b9a372';
      ctx.fillRect(x+33,y+52,5,5);
    }
  });
  const boardMat = metal(0xffffff,.37,.49,{map:pcb,bumpMap:pcb,bumpScale:.006});
  block(phone,boardMat,[2.22,3.01,.062],[-1.94,0,.168],.026);
  block(phone,boardMat,[.39,2.75,.044],[2.91,0,.17],.018);
  const modules = [[-1.69,.92,1.29,.96],[-1.65,-.52,1.37,1.66],[-2.717,.35,.49,1.48], [2.89,.32,.29,1.37]];
  const contacts = [];
  for (const [x,y,w,h] of modules) {
    block(phone,silver,[w,h,.054],[x,y,.206],.023);
    block(phone,boardMat,[w-.047,h-.047,.046],[x,y,.222],.018);
    const cols = w>1 ? 3 : 1, rows = h>1.1 ? 4 : 2;
    for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) {
      const dx = x+((i+.5)/cols-.5)*w, dy = y+((j+.5)/rows-.5)*h;
      const size = Math.min(w/cols,h/rows)*(.37+.46*random());
      if ((i+2*j)%5===2) {
        for (let k=-1; k<=1; k++) block(phone,k===0?solder:ceramic,[size*.74,.053,.051],[dx,dy+k*.084,.267],0);
        continue;
      }
      block(phone,random()<.75?chip:graphite,[size,size*.86,.056],[dx,dy,.27],.013,1);
      for (const s of [-1,1]) for (let n=-3;n<=3;n++) {
        contacts.push([dx+size*.55*s,dy+size*n/8,.26,.034,.011]);
      }
      for (let n=0;n<3;n++) contacts.push([dx+(n-1)*size*.37,dy+size*.54,.264,.049,.03]);
    }
  }
  for (const x of [-2.414,-.932,2.668,3.11]) {
    for (let j=0;j<31;j++) {
      if (random()<.18) continue;
      contacts.push([x,-1.25+j*.084,.228,.057+random()*.06,.046]);
    }
  }
  instances(phone,new T.BoxGeometry(1,1,.034),solder,contacts.length,(p,i) => {
    const [x,y,z,w,h] = contacts[i];
    p.position.set(x,y,z);
    p.scale.set(w,h,1);
  });
  const faceDisk = (obj,mat,r,d,x,y,z) => {
    const mesh = disk(obj,mat,r,d,y,x,z,40);
    mesh.rotation.x = Math.PI/2;
    return mesh;
  };
  for (const [x,y] of [[-2.38,1.48],[-2.38,-1.472],[-.887,1.48],[-.88,-1.47],
      [-3.07,.64],[-3.06,-.54],[2.72,1.43],[2.761,-1.43],[3.08,.76],[3.076,-.65]]) {
    faceDisk(phone,gold,.089,.028,x,y,.222);
    faceDisk(phone,smoked,.057,.036,x,y,.23);
    block(phone,silver,[.059,.011,.009],[x,y,.251],0).rotation.z = x+y;
  }
  block(phone,silver,[.55,.548,.076],[-2.749,-1.075,.238],.037);
  const crystal = metal(0x12293b,.46,.084);
  for (const [r,z,mat] of [[.234,.282,graphite],[.196,.295,gasket],[.15,.302,crystal],[.08,.311,smoked]]) {
    faceDisk(phone,mat,r,.03,-2.749,-1.075,z);
  }
  faceDisk(phone,ceramic,.023,.009,-2.826,-1.01,.326);
  faceDisk(phone,gold,.13,.037,-2.729,-.587,.227);
  faceDisk(phone,ceramic,.088,.058,-2.729,-.587,.238);
  // The retained part is the *bay*. The display is a distinct insert;
  // picking it reveals the recess, without tinting the new screen as reclaimed.
  const bay = part('bay',V(.261,2.5,0),V(-.12,.6,-1.1));
  const recess = metal(0x65666b,.79,.42);
  block(bay,recess,[2.16,3.12,.034],[0,0,.159],.016);
  for (const s of [-1,1]) {
    block(bay,silver,[.056,3.116,.116],[s*1.064,0,.209],.016);
    block(bay,silver,[2.166,.054,.116],[0,1.547*s,.209],.016);
    block(bay,graphite,[.04,1.26,.033],[s*.96,.383,.187],.012);
  }
  block(bay,smoked,[.387,.229,.048],[0,-1.36,.2],.015);
  for (let i=-5;i<=5;i++) block(bay,gold,[.015,.133,.02],[i*.03,-1.384,.23],0);
  const display = part(null,V(.261,2.5,.262),V(.48,-.155,1.37),.12,.93);
  display.userData.pick = 'bay';
  block(display,metal(0xe3e0d9,.37,.39),[2.028,2.965,.116],[0,0,0],.048);
  block(display,silver,[1.863,2.523,.027],[0,.003,.056],.013);
  block(display,gold,[.38,.12,.036],[0,-1.481,-.03],.01);
  const face = paint(680,896,(ctx,w,h) => {
    ctx.fillStyle = '#d0d8d8';
    ctx.fillRect(0,0,w,h);
    for (let i=0;i<70000;i++) {
      ctx.fillStyle = random()<.5?'#222e3911':'#ffffff50';
      ctx.fillRect(random()*w,random()*h,2,1);
    }
    // Same display reading as the reference photograph. No live clock or data feed.
    function bar(x,y,angle,length) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.beginPath();
      for (const [u,v] of [[0,0],[11,-11],[length-11,-11],[length,0],[length-11,11],[11,11]]) ctx.lineTo(u,v);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    function digit(x,segments) {
      const y = h/2-102;
      for (const [k,u,v,a] of [['a',4,0,0],['b',101,3,1],['c',101,105,1],['d',4,204,0],
        ['e',0,105,1],['f',0,3,1],['g',4,102,0]]) {
        ctx.fillStyle = segments.includes(k) ? '#1b2429' : '#cbd3d3';
        bar(x+u,y+v,a*Math.PI/2,95);
      }
    }
    digit(8,'bc');
    digit(149,'abcdef');
    digit(357,'bc');
    digit(498,'afgcd');
    ctx.fillStyle = '#1b2429';
    for (const y of [399,497]) {
      ctx.beginPath();
      ctx.arc(305,y,12,0,tau);
      ctx.fill();
    }
  });
  const screen = metal(0xffffff,.04,.81,{map:face});
  add(display,new T.PlaneGeometry(1.817,2.474),screen,0,.003,.071);
  for (const s of [-1,1]) guide(bay,display,V(.261+s*.94,1.09,.26));

  const windowBack = metal(0xc9d3cf,.37,.41);
  block(phone,windowBack,[1.253,3.03,.046],[1.995,0,.174],.022);
  const petal = part('flower',V(1.995,2.50,.253),V(1.04,.64,1.55),.1,.95);
  pane(petal,1.18,2.948,.046,-.033,.024);
  pane(petal,1.18,2.948,.032,.051,.023);
  if (bloom!==null) {
    const stem = metal(0x758441,0,.8);
    tube(petal,stem,[V(-.025,-1.07,0),V(.013,-.68,0),V(-.01,.135,.003)],.012);
    speedwellFlower(kit,bloom)(petal,V(0,.227,.014),.66,.01,true);
  }
  guide(phone,petal,V(1.994,1.104,.21));
  const [board,battery,flower] = source.mats;
  const labels = [
    {...board,id:'board',anchor:phone,pin:V(-2.135,.654,.308),side:'left',row:.354},
    {...battery,id:'bay',anchor:bay,pin:V(-.1,-1.416,.265),side:'right',row:.74,reveal:.35},
    {...flower,id:'flower',anchor:petal,pin:V(.293,.412,.067),side:'right',row:.325}
  ];
  return {root,labels,spread(t) { root.position.y = -.27*t; move(t); },seed:labels[2],
    target:V(.06,2.43,0),eye:V(-7.9,6.35,16),
    size:t => [8.6+1.28*t,6.15+3.26*t]};
}
