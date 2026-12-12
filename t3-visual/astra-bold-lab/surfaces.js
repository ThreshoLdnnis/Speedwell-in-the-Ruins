// All surface relief is painted in the same UV space as its colour.
const surfaces = (() => {
  const T=THREE;
  // Repeatable inclusions, patina and grain across the gallery and stage.
  let seed=187;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

  function layer(w,h) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    return canvas.getContext('2d');
  }
  function texture(ctx,colour=false) {
    const map=new T.CanvasTexture(ctx.canvas);
    if(colour)map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }

  function walnut(){
    const w=1024,h=160;
    const colour=layer(w,h),relief=layer(w,h);
    const rgb=colour.createImageData(w,h),height=relief.createImageData(w,h);
    for(let y=0;y<h;y++){
      let fibre=0;
      for(let x=0;x<w;x++){
        const i=4*(x+w*y);
        const dx=(x-365)/121,dy=(y-99)/23;
        const knot=Math.exp(-dx*dx-dy*dy);
        const warp=y+dy*11*knot+3.6*Math.sin(x*.009+y*.014)+1.5*Math.sin(x*.032-y*.017);
        const ring=Math.sin(warp*.49+Math.sin(warp*.27));
        fibre=fibre*.91+(random()-.5)*5;
        const pore=Math.pow(Math.abs(Math.sin(warp*1.29)),12);
        const value=12*ring+fibre+7*Math.sin(warp*.11)-18*pore-20*knot+(random()-.5)*12;
        rgb.data[i]=161+value;rgb.data[i+1]=105+value*.88;rgb.data[i+2]=66+value*.66;rgb.data[i+3]=255;
        height.data[i]=height.data[i+1]=height.data[i+2]=130+fibre-35*pore;
        height.data[i+3]=255;
      }
    }
    colour.putImageData(rgb,0,0);relief.putImageData(height,0,0);
    return new T.MeshStandardMaterial({
      map:texture(colour,true),bumpMap:texture(relief),bumpScale:.009,roughness:.62
    });
  }

  function laminate(){
    const w=600,h=1000;
    const colour=layer(w,h),rough=layer(w,h),relief=layer(w,h);
    const layers=[colour,rough,relief];
    const rect=(x,y,width,height,...inks)=>layers.forEach((c,i)=>{
      c.fillStyle=inks[i];c.fillRect(x,y,width,height);
    });
    function pad(x,y,r){
      layers.forEach((c,i)=>{
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);
        c.fillStyle=['#baaa81','#525252','#aeaeae'][i];c.fill();
        c.beginPath();c.arc(x,y,r*.45,0,Math.PI*2);
        c.fillStyle=['#14201e','#aaa','#333'][i];c.fill();
      });
    }
    rect(0,0,w,h,'#112e27','#888','#565656');
    // Parallel runs with 45-degree fanouts, finished in plated vias.
    for(let block=0;block<15;block++){
      const x=24+block%3*186,y=12+Math.floor(block/3)*194;
      for(let j=0;j<12;j++){
        const start=x+j*9,end=y+96+j*6;
        layers.forEach((c,i)=>{
          c.strokeStyle=['#285144','#717171','#747474'][i];c.lineWidth=3;
          c.beginPath();c.moveTo(start,y);c.lineTo(start,end-57);
          c.lineTo(start+38,end-19);c.lineTo(start+38,end);c.stroke();
        });
        pad(start+38,end,3.6);
      }
    }
    // Ceramic capacitors and resistors. End caps and solder have lower roughness.
    for(let row=0;row<36;row++)for(let col=0;col<13;col++){
      if(random()<.52)continue;
      const x=17+col*44,y=17+row*27;
      rect(x-2,y-2,34,17,'#0b1b17','#aaa','#606060');
      rect(x,y,30,13,'#bbbcb1','#454545','#bcbcbc');
      rect(x+6,y-1,18,15,random()<.48?'#977f5f':'#262929','#999','#e7e7e7');
      rect(x,y,30,2,'#dfdfcb','#333','#bbb');
    }
    for(let i=0;i<20;i++){
      const x=31+(i%4)*141,y=58+Math.floor(i/4)*206;
      colour.strokeStyle='#c7c8ae';colour.lineWidth=1.7;
      colour.strokeRect(x,y,78,45);
      colour.fillStyle='#d4d7bb';colour.font='14px monospace';
      colour.fillText((i%2?'C':'R')+(308+7*i),x+2,y-5);
      pad(x+97,y+16,7);
    }
    for(const x of [32,w-32])for(const y of [33,h-33])pad(x,y,19);
    return new T.MeshStandardMaterial({
      map:texture(colour,true),roughness:1,roughnessMap:texture(rough),
      bumpMap:texture(relief),bumpScale:.018,metalness:.36
    });
  }

  function packageLid(marking,metal){
    const c=layer(256,192),surface=layer(256,192);
    for(let y=0;y<192;y++){
      const v=(metal?155:42)+random()*(metal?31:9);
      c.fillStyle='rgb('+v+','+(v+2)+','+(v+1)+')';c.fillRect(0,y,256,1);
      surface.fillStyle='hsl(0 0% '+((metal?36:62)+random()*14)+'%)';surface.fillRect(0,y,256,1);
    }
    c.fillStyle=metal?'#5d625d':'#abab96';c.font='bold 25px monospace';c.fillText(marking,21,87);
    c.font='16px monospace';c.fillText('SW  ·  18 04',21,116);
    c.beginPath();c.arc(22,23,6,0,Math.PI*2);c.fill();
    c.strokeStyle=metal?'#d5d5c7':'#202221';c.lineWidth=4;c.strokeRect(8,8,240,176);
    const finish=texture(surface);
    return new T.MeshStandardMaterial({
      map:texture(c,true),metalness:metal ? .78 : .13,roughness:1,
      roughnessMap:finish,bumpMap:finish,bumpScale:.004
    });
  }

  // A pressed corolla has uneven margins and fine veins branching from the throat.
  function petal(){
    const w=192,h=256,c=layer(w,h),relief=layer(w,h);
    const rgb=c.createImageData(w,h),height=relief.createImageData(w,h);
    const skew=random()*.13-.065;
    for(let y=0;y<h;y++){
      const t=(y+.5)/h;
      const mid=w*(.5+skew*(1-t)+.012*Math.sin(t*9));
      const span=87*Math.pow(Math.sin(Math.PI*Math.pow(t,.76)),.54)*(1+.024*Math.cos(32*t));
      for(let x=0;x<w;x++){
        const side=(x-mid)/span;
        const i=(y*w+x)*4;
        const edge=Math.abs(side)+.018*Math.sin(29*side+17*t)+random()*.023;
        if(edge>=1)continue;
        const throat=Math.pow(t,3.1);
        const fold=Math.sin(17*side+t*2)*6+Math.cos(39*side-t*5)*4;
        const speck=(random()-.5)*25+fold;
        const dry=Math.max(0,edge-.78)*120;
        rgb.data[i]=92+142*throat+speck+dry;
        rgb.data[i+1]=129+92*throat+speck;
        rgb.data[i+2]=203-37*throat+speck-2*dry;
        rgb.data[i+3]=Math.min(249,(1-edge)*1450)-random()*13;
        height.data[i]=height.data[i+1]=height.data[i+2]=124+fold*3+speck;
        height.data[i+3]=255;
      }
    }
    c.putImageData(rgb,0,0);relief.putImageData(height,0,0);
    for(const ctx of [c,relief]){
      ctx.globalCompositeOperation='source-atop';
      ctx.strokeStyle=ctx===c?'rgba(30,49,115,.48)':'#484848';
      for(let k=-5;k<=5;k++){
        const tip=96+k*15,end=13+Math.abs(k)*16;
        ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(96,246);
        ctx.bezierCurveTo(96+k*4,193,tip+k*4,end+44,tip,end);ctx.stroke();
        ctx.lineWidth=.65;
        for(let j=1;j<7;j++){
          const u=j/8,px=96+k*15*u,py=246+(end-246)*u;
          ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px-4,py-13,px-11,py-21);ctx.stroke();
        }
      }
    }
    // Alpha hash keeps the petals in the opaque pass sampled through the acrylic.
    return new T.MeshStandardMaterial({
      map:texture(c,true),bumpMap:texture(relief),bumpScale:.007,
      roughness:.88,side:T.DoubleSide,alphaHash:true
    });
  }
  return {walnut,laminate,packageLid,petal};
})();
