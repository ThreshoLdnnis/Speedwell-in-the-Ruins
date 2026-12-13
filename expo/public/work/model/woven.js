import {assembly, materialUV, displayGlass} from './parts.js';
// The original photo supplies the weave and the pocket. The clean exploded view
// supplies the wire loops, separate fabric panels and the layers below them.
export default function makeWoven(scene, source) {
  const kit = assembly(scene,812);
  const {shell, light:color} = source.options;
  const dyeRGB=shell && shell!=='#496383' ? shell.slice(1).match(/../g).map(hex=>parseInt(hex,16)) : null;
  const hue=color && color!=='#ffdf82'?color:null;
  const {T,V,tau,part,group,guide,root,spread:move,random,metal,add,block,ring,tube,lathe,
    paint,fabricGeometry,wood,shadow,glow} = kit;
  const base = part(null,V(0,0,0),V(0,-3.13,0));
  const bowl = part(null,V(0,.406,0),V(0,-2.66,0),.06,.96);
  const bulb = part(null,V(0,.785,0),V(0,-2.19,0),.11,.92);
  const frame = part('ribs',V(),V(0,.153,0));
  const shade = part('cotton',V(),V(0,4.29,0),.065,1);
  const pocket = part('pocket',V(),V(-1.87,4.22,1.29),.065,1);

  const oak = wood('#987052');
  const woodcut = paint(512,512,(c,w,h) => {
    c.fillStyle = '#b7875b';
    c.fillRect(0,0,w,h);
    for (let i=0;i<220;i++) {
      const r = i*1.9;
      c.strokeStyle = i%7===0?'#573220':'#f5d099';
      c.globalAlpha = .05+random()*.29;
      c.beginPath();
      for (let n=0; n<=160; n++) {
        const a = n*tau/160;
        const d = r*(1+.034*Math.sin(5*a)+.05*Math.sin(2*a+i*.02))+random()*2;
        c.lineTo(291+Math.cos(a)*d,201+Math.sin(a)*d);
      }
      c.stroke();
    }
  });
  const endgrain = metal(0xffffff,.02,.78,{map:woodcut,bumpMap:woodcut,bumpScale:.013});
  const stump = lathe(base,[[0,.01],[1.53,.01],[1.591,.039],[1.615,.096],[1.617,.348],
    [1.608,.381],[1.55,.405],[0,.405]],oak);
  materialUV(stump,1.617,5.14,1.93);
  const top = add(base,new T.CircleGeometry(1.55,96),endgrain,0,.407);
  top.rotation.x = -Math.PI/2;
  shadow(base,5.1,5.1,.42);
  shadow(base,8,7,.17,.48);
  const terracotta = metal(0xb36b41,.02,.87,{bumpMap:woodcut,bumpScale:.009});
  lathe(bowl,[[0,.004],[.555,.004],[.648,.052],[.699,.115],[.782,.345],[.791,.39],
    [.766,.408],[.729,.396],[.65,.188],[.592,.14],[0,.139]],terracotta);
  const bowlShadow = shadow(bowl,2.34,2.34,.37,0,.006);
  const wire = metal(0x282322,.79,.38);
  const brass = metal(0xe7a358,.83,.29);
  const globe = displayGlass(.23,0xffdd9c);
  globe.emissive.set(hue??0xff9837);
  const filament = metal(0xffe088,.15,.4,{emissive:hue??0xffbd59});
  lathe(bulb,[[0,-.023],[.124,-.023],[.166,.019],[.173,.339],[.209,.361],[.22,.404],[0,.404]],brass);
  for (let i=0;i<5;i++) ring(bulb,brass,.173,.022,.062*i+.052,42);
  lathe(bulb,[[.187,.39],[.197,.48],[.226,.564],[.341,.69],[.431,.791],[.47,.903],
    [.485,1.02],[.458,1.171],[.36,1.302],[.255,1.388],[.133,1.434],[0,1.45]],globe);
  for (let i=0;i<5;i++) {
    const dir = a => V(Math.cos(a)*.13,.53,Math.sin(a)*.13);
    const a = i*tau/5;
    tube(bulb,filament,[dir(a),dir(a).add(V(0,.56,0)),dir(a+.5).add(V(0,.612,0)),
      dir(a+1).add(V(0,.56,0)),dir(a+1)],.012,18,5);
  }
  const halo = glow(bulb,V(0,1,0),2.66,2.66,hue??0xffaa42);
  const light = new T.PointLight(hue??0xffaa58,1,5.7);
  light.position.set(0,1.24,0);
  bulb.add(light);

  // Each diagonal rib bends down to the wooden foot and back to the inner ring.
  const low = 1.24, tall = 4.35;
  const point = (a,r,y) => V(Math.sin(a)*r,y,Math.cos(a)*r);
  ring(frame,wire,1.275,.033,tall);
  ring(frame,wire,1.983,.03,low);
  ring(frame,wire,.875,.035,low-.08);
  for (let i=0;i<4;i++) {
    const a = (i+.5)*Math.PI/2;
    tube(frame,wire,[point(a,1.275,tall),point(a,1.983,low)],.034,4);
    tube(frame,wire,[point(a,1.983,low),point(a,1.78,.694),point(a,1.571,.452),
      point(a,1.374,.49),point(a,.875,low-.08)],.034);
    tube(frame,wire,[point(a,.868,low-.08),point(a,.64,low-.064),point(a,.52,low+.128)],.026,8);
  }

  // Warp/weft, worn edges and the diagonal denim twill share fixed yarn noise.
  function weave(denim, plaid = false) {
    return paint(768,768,(ctx,w,h) => {
      const img = ctx.createImageData(w,h);
      const warp = Array.from({length:w},() => random()-.5);
      const weft = Array.from({length:h},() => random()-.5);
      for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
        const u = x/w, v = y/h, k = (y*w+x)*4;
        const edge = Math.min(x,w-x,y,h-y);
        const yarn = (warp[x]+weft[y])*.19 + (random()-.52)*.38;
        const diagonal = (x+2*y+Math.floor(y/11))%9;
        const wear = Math.exp(-edge/27)*(.3+random()*.85);
        const fade = .5+.2*Math.cos(u*15+v*2)+.16*Math.sin(u*31+v*7)+.15*Math.cos(v*21);
        const grid = (x%5===0 || y%6===0) ? .77 : 1;
        let r,g,b;
        if (denim) {
          const dye = 31*fade+wear*71+(diagonal<2?38:-8)+(edge<5?-28:0);
          if (dyeRGB) {
            const wash = dye-24;
            r = dyeRGB[0]+wash; g = dyeRGB[1]+wash; b = dyeRGB[2]+wash;
          } else {
            r = 23+dye; g = 50+dye; b = 75+dye;
          }
        } else {
          const blue = (u>.632 && u<.662) || (u>.677 && u<.692) || (u>.709 && u<.717);
          const check = plaid && ((x%105<35) || (y%112<27));
          const stripe = blue ? .63 : check ? .29 : u<.21 ? .015 : .08;
          r = 220-stripe*162; g = 195-stripe*109; b = 160-stripe*61;
          if (edge<8) { r+=23; g+=23; b+=23; }
        }
        const value = grid*(1+yarn);
        img.data[k] = r*value;
        img.data[k+1] = g*value;
        img.data[k+2] = b*value;
        img.data[k+3] = 255;
      }
      ctx.putImageData(img,0,0);
    });
  }
  const denim = weave(true);
  const jeans = metal(0xffffff,0,.9,{map:denim,bumpMap:denim,bumpScale:.009,side:T.DoubleSide});
  const panels = [false,true].map(check => {
    const map = weave(false,check);
    const transmission = paint(512,512,(c,w,h) => {
      c.drawImage(map.image,0,0,w,h);
      c.globalCompositeOperation = 'multiply';
      const through = c.createRadialGradient(245,336,14,245,336,342);
      through.addColorStop(0,'#fffdfa');
      through.addColorStop(.43,'#ffd68b');
      through.addColorStop(.84,'#522e18');
      through.addColorStop(1,'#0e0705');
      c.fillStyle = through;
      c.fillRect(0,0,w,h);
    });
    return metal(0xc1b6ac,0,.91,{map,bumpMap:map,bumpScale:.017,side:T.DoubleSide,
      emissiveMap:transmission,emissive:hue??0xff9e42});
  });

  const cord = metal(0x628aaf,.07,.72);
  const hem = metal(0xe6caa5,.01,.87);
  const thread = metal(0xe4b372,.02,.9);
  const trim = metal(dyeRGB?shell:0x1d3346,.02,.91);
  const surface = (u,v) => {
    const a = (u-.5)*1.514, r = 2.054-.726*v;
    const ripple = Math.sin(u*29+v*4)*.016+Math.sin(u*74-v*6)*.008+.008*Math.cos(22*v+u*33);
    return V(Math.sin(a)*r,low+(tall-low)*v+.017*Math.cos(u*18+v*5),
      Math.cos(a)*r+ripple-.09*Math.sin(v*Math.PI)*Math.sin(u*Math.PI));
  };
  const panels3d = [];
  const bows = [];
  function bow(parent, at) {
    const knot = group(parent,...at.toArray());
    for (const s of [-1,1]) {
      tube(knot,cord,[V(0,0,.01),V(.18*s,.121,.066),V(.298*s,.152,.08),V(.31*s,.046,.084),
        V(.21*s,.005,.045),V(0,0,0)],.018,20,6);
      tube(knot,cord,[V(0,0,.008),V(.055*s,-.117,.054),V(.108*s,-.245,.069),V(.131*s,-.32+s*.053,.105)],.017,12,6);
    }
    ring(knot,cord,.041,.021,0,16).rotation.x = 0;
    return knot;
  }
  for (let i=0; i<4; i++) {
    const panel = group(shade);
    const angle = i*Math.PI/2;
    panel.rotation.y = angle;
    panels3d.push(panel);
    add(panel,fabricGeometry(64,32,surface),panels[i%2]);
    for (const side of [0,1]) {
      const across = [], vertical = [];
      for (let n=0;n<=36;n++) {
        across.push(surface(n/36,side));
        vertical.push(surface(side,n/36));
      }
      tube(panel,hem,across,.031,66,7);
      tube(panel,hem,vertical,.019,52,6);
    }
    for (const v of [.085,.55,.904]) {
      const a = surface(.95,v), b = surface(1,v);
      const end = surface(.042,v).applyAxisAngle(V(0,1,0),Math.PI/2);
      tube(panel,cord,[a,b.clone().add(V(.046,0,.06)),end],.019,14,6);
      if (v!==.55 && i%2===1) continue;
      const tie = bow(panel,b);
      tie.rotation.y = .78;
      tie.rotation.z = .36*random()-.18;
      bows.push({tie,b});
    }
    for (let n=0; n<9; n++) {
      const u = n/9;
      tube(panel,cord,[surface(u+.015,.042),surface(u+.056,.042).add(V(0,.006,.028)),
        surface(u+.093,.042)],.011,7,5);
    }
  }

  // The pocket follows the curvature of the cloth. Its folded lip, twin seams
  // and individual stitches stay with the denim when the panel lifts away.
  const patch = (u,v) => {
    const edge = Math.abs(u-.5)*2, t = .151+v*.734+edge*(1-v)*.106;
    const w = .325+.132*v;
    const p = surface(.5+(u-.5)*w*2,t);
    p.z += .036+.082*(1-edge**2)*(.23+v);
    return p;
  };
  add(pocket,fabricGeometry(54,34,patch),jeans);
  const stitchPoints = [];
  for (const d of [0,.032,.055]) for (let edge=0;edge<4;edge++) {
    const seam = [];
    for (let n=0;n<=36;n++) {
      const t=d+(1-2*d)*n/36;
      const p = [() => patch(t,d),() => patch(t,1-d),() => patch(d,t),() => patch(1-d,t)][edge]();
      p.z += d===0 ? .007 : .015;
      seam.push(p);
    }
    if (!d) tube(pocket,trim,seam,edge===1 ? .031 : .019,64,7);
    else for (let i=0;i<36;i++) stitchPoints.push([seam[i],seam[i+1]]);
  }
  kit.instances(pocket,new T.CylinderGeometry(.006,.006,1,5),thread,stitchPoints.length,(p,i) => {
    const [a,b] = stitchPoints[i];
    p.position.copy(a).lerp(b,.5);
    p.scale.y = a.distanceTo(b)*.64;
    p.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
  });
  for (const u of [.04,.96]) {
    const pin = patch(u,.955);
    const stud = kit.disk(pocket,brass,.027,.019,pin.y,pin.x,pin.z+.03,14);
    stud.rotation.x = Math.PI/2;
  }
  const seam = Array.from({length:32},(_,i) => patch(i/31,.91).add(V(0,0,.011)));
  tube(pocket,trim,seam,.014,50,6);

  for (const s of [-1,1]) {
    guide(frame,shade,point(s*Math.PI/4,1.275,tall));
    guide(shade,pocket,patch(s>0?.92:.08,.6));
  }
  guide(base,bulb,V(0,.411,0),V(0,.808,0));
  guide(bulb,frame,V(0,1.7,0),V(0,low,0));
  let power = .8;
  let amount = 0;
  function transmit() {
    const strength = power*1.44*Math.max(0,1-amount*2.6);
    for (const panel of panels) panel.emissiveIntensity = strength;
  }
  function spread(t) {
    amount = t;
    bowlShadow.material.opacity = .37*Math.max(0,1-3*t);
    transmit();
    panels3d.forEach((panel,i) => {
      const shift = point(i*Math.PI/2,.218*t,0);
      panel.position.copy(shift);
    });
    for (const {tie,b} of bows) {
      tie.position.copy(b).add(V(.53*t,.17*t,.4*t));
      tie.rotation.x = -.47*t;
    }
    move(t);
  }
  function illuminate(value) {
    const k = value/100;
    power = k;
    transmit();
    filament.emissiveIntensity = k*4;
    globe.emissiveIntensity = k*1.22;
    light.intensity = 4.6*k;
    halo.material.opacity = .59*k;
  }
  const [denimPart, cotton, ribs] = source.mats;
  const labels = [
    {...denimPart,id:'pocket',anchor:pocket,pin:patch(.232,.649),side:'left',row:.31},
    {...cotton,id:'cotton',anchor:panels3d[1],pin:surface(.345,.64),side:'right',row:.273},
    {...ribs,id:'ribs',anchor:frame,pin:point(-Math.PI/4,1.755,.654),side:'left',row:.713}
  ];
  return {root,labels,spread,illuminate,seed:labels[0],
    target:V(0,2.41,0),eye:V(5.68,5.44,16),size:t => [5.78+1.53*t,5.93+7.91*t]};
}
