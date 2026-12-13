// A curved, four-petal speedwell with a pale throat, vein filaments and two stamens.
// Petals share geometry, material and the same locally painted texture.
export function speedwellFlower({T,V,tau,metal,paint,fabricGeometry,add,group,disk,tube,random},tone) {
  const hue=tone&&tone!=='#749ad2'?tone:null;
  const petal = paint(192,256,(ctx,w,h) => {
    const wash = ctx.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,hue||'#87b9ed');
    wash.addColorStop(.46,hue||'#6197d9');
    wash.addColorStop(.72,hue||'#97c1f4');
    wash.addColorStop(.9,'#f4f1dc');
    wash.addColorStop(1,'#f7d674');
    ctx.fillStyle = wash;
    ctx.fillRect(0,0,w,h);
    for (let i=0; i<34; i++) {
      const x = random()*w;
      ctx.strokeStyle = i%3===0 ? (hue?'#5a5350':'#235eab') : '#e6f2ff';
      ctx.globalAlpha = random()*.54;
      ctx.lineWidth = random()*2+.5;
      ctx.beginPath();
      ctx.moveTo(80+x*.14,h-9);
      ctx.bezierCurveTo(x*1.25-24,h*.72,x,h*.54,x+14*(random()-.5),random()**2*h*.75);
      ctx.stroke();
    }
  });
  const silk = metal(0xffffff,.02,.84,{map:petal,side:T.DoubleSide,emissive:0x071329});
  const pollen = metal(0xf4b64c,0,.68);
  const white = metal(0xfff5ce,0,.7);
  const leaf = fabricGeometry(12,18,(u,v) => {
    const x = (2*u-1)*.53*Math.pow(Math.sin(v**1.28*Math.PI),.42);
    return V(x,v*.97+.035,.035*Math.cos(u*tau)*v+.035*Math.sin(3*tau*u)*v*v+.16*v*v);
  });
  return (parent, position, radius, tilt = 0, pressed = false) => {
    const head = group(parent,...position.toArray());
    head.rotation.z = tilt;
    head.scale.set(radius,radius,pressed ? .04 : radius);
    for (let i=0; i<4; i++) {
      const mesh = add(head,leaf,silk);
      mesh.rotation.z = i*Math.PI/2+.68;
      if (i===2) mesh.scale.y = .84;
    }
    disk(head,white,.17,.048,0,0,.055,16).rotation.x = Math.PI/2;
    disk(head,pollen,.093,.072,0,0,.09,14).rotation.x = Math.PI/2;
    for (const s of [-1,1]) {
      tube(head,white,[V(0,0,.12),V(.11*s,.15,.24),V(.23*s,.22,.28)],.016,7,4);
      disk(head,pollen,.035,.066,.22,s*.23,.28,8);
    }
    return head;
  };
}
