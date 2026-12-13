// Sample the actual first WebGL frame. The canvas under this paper mask stays
// live, so the first touch can go straight to orbiting or picking a part.
export function cyanotype(canvas, paper, origin, onDone) {
  const scale = Math.min(1, 1150 / Math.max(canvas.clientWidth, canvas.clientHeight));
  const w = Math.max(1,Math.round(canvas.clientWidth*scale));
  const h = Math.max(1,Math.round(canvas.clientHeight*scale));
  const sample = document.createElement('canvas');
  sample.width = w;
  sample.height = h;
  const small = sample.getContext('2d',{willReadFrequently:true});
  small.drawImage(canvas,0,0,w,h);
  const pixels = small.getImageData(0,0,w,h).data;
  const ratio = Math.min(2,canvas.width/w);
  paper.width = Math.round(w*ratio);
  paper.height = Math.round(h*ratio);
  const ctx = paper.getContext('2d');
  ctx.scale(ratio,ratio);
  const style = getComputedStyle(document.documentElement);
  ctx.fillStyle = style.getPropertyValue('--paper');
  ctx.fillRect(0,0,w,h);
  const x0 = w*(1+origin.x)/2, y0 = h*(1-origin.y)/2;
  const far = Math.hypot(Math.max(x0,w-x0), Math.max(y0,h-y0));
  const dots = [], diff = new Float32Array(w*h);
  let seed = 73;
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for (let i=0; i<diff.length; i++) {
    const k = i*4;
    diff[i] = (1-(.299*pixels[k]+.587*pixels[k+1]+.114*pixels[k+2])/255)*pixels[k+3]/255;
  }
  // Accentuate the edges of the glass and the weave of the fabric on light faces.
  for (let y=1; y<h-1; y++) for (let x=1; x<w-1; x++) {
    const i = y*w+x;
    const a = pixels[4*i+3]/255;
    if (!a) continue;
    const edge = Math.abs(diff[i+1]-diff[i-1])+Math.abs(diff[i+w]-diff[i-w]);
    if (rand() < .036*a+.38*diff[i]+.92*edge) {
      dots.push([x+rand()-.5,y+rand()-.5,.35+.53*rand()+.21*diff[i]]);
    }
  }
  for (let i=dots.length-1; i>0; i--) {
    const j = Math.floor((i+1)*rand());
    [dots[i],dots[j]] = [dots[j],dots[i]];
  }
  let drawn = 0, frame, start;
  ctx.fillStyle = style.getPropertyValue('--blue');
  paper.hidden = false;
  function tick(now) {
    start ??= now;
    const ms = now-start;
    const buildup = 1-(1-Math.min(1,(ms+70)/560))**2;
    const stop = Math.round(buildup*dots.length);
    ctx.beginPath();
    for (; drawn<stop; drawn++) {
      const [x,y,r] = dots[drawn];
      ctx.moveTo(x+r,y);
      ctx.arc(x,y,r,0,Math.PI*2);
    }
    ctx.fill();
    const t = Math.max(0,Math.min(1,(ms-690)/940));
    if (t>0) {
      ctx.globalCompositeOperation = 'destination-out';
      const radius = (1-(1-t)**2)*far;
      ctx.beginPath();
      for (let i=0; i<512; i++) {
        const angle = i*Math.PI/256;
        const r = radius*(.96+.075*rand());
        ctx.lineTo(x0+r*Math.cos(angle), y0+r*Math.sin(angle));
      }
      ctx.closePath();
      ctx.fill();
      for (let i=0; i<420; i++) {
        const angle = rand()*Math.PI*2, r = radius+rand()**2*34;
        ctx.fillRect(x0+r*Math.cos(angle),y0+r*Math.sin(angle),1.8,1.8);
      }
    }
    if (t<1) frame = requestAnimationFrame(tick);
    else {
      remove();
      onDone();
    }
  }
  function remove() {
    cancelAnimationFrame(frame);
    paper.hidden = true;
    paper.width = paper.height = 1;
  }
  frame = requestAnimationFrame(tick);
  return remove;
}
