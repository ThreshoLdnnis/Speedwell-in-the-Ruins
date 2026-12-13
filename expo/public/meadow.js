import { subjects } from './home.js';

// 拆成两层，第一批花茎从旧物背后探出，前景的花再盖住导航和整页。
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const main = document.querySelector('main');
const press = new Image();
press.src = 'objects/press.jpg';
const cut = new Path2D(document.querySelector('#petals path').getAttribute('d'));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const progress = t => Math.min(1, Math.max(0, t));
const ease = t => 1 - (1 - progress(t)) ** 3;

// 沿用页面压花的纹理，花梗由下方的曲线独立生长。色差和阴影只算一次。
function bloom(filter) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 384;
  const c = tile.getContext('2d');
  c.translate(192,192);
  c.scale(.46,.46);
  c.translate(-505,-443);
  c.clip(cut);
  const calyx = new Path2D('M0 0H1024V1024H516V560L499 536L470 560V1024H0Z');
  c.clip(calyx);
  c.filter = filter;
  c.drawImage(press, 0, 0, 1024, 1024);
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 384;
  const dest = sprite.getContext('2d');
  dest.shadowColor = 'rgba(13,25,81,.43)';
  dest.shadowBlur = 17;
  dest.shadowOffsetY = 9;
  dest.drawImage(tile,0,0);
  return sprite;
}
let flowers;
press.decode().then(() => {
  flowers = [
    'saturate(1.8) brightness(.68) contrast(1.13)',
    'hue-rotate(-12deg) saturate(1.45) brightness(.8)',
    'contrast(1.08) saturate(1.22)',
    'hue-rotate(13deg) saturate(1.4) brightness(.92)',
    'saturate(.8) brightness(1.1)',
    'hue-rotate(-7deg) contrast(1.13) saturate(1.7)',
    'hue-rotate(6deg) brightness(.86) saturate(1.5)'
  ].map(bloom);
}).catch(() => { /* 图片不可用时保持原生链接。 */ });

function layer(parent, z, w, h) {
  const el = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(2500000/(w*h)));
  el.width = w*dpr;
  el.height = h*dpr;
  el.setAttribute('aria-hidden','true');
  Object.assign(el.style, { position:'fixed', inset:'0', width:'100%', height:'100%', zIndex:z });
  parent.append(el);
  const ctx = el.getContext('2d');
  ctx.scale(el.width/w, el.height/h);
  return ctx;
}
function showFlower(ctx, f, x, y, size, roll) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(f.rotation+roll);
  ctx.scale(f.flip, f.tilt);
  ctx.drawImage(flowers[f.tint],-size/2,-size/2,size,size);
  ctx.restore();
}
function head(tint) {
  return { tint, rotation:rand(-Math.PI,Math.PI), flip:Math.random()<.5 ? -1 : 1, tilt:rand(.78,1.05) };
}
const leaf = new Path2D('M0 0Q.08-.24 .26-.23L.25-.29Q.38-.36 .51-.29L.54-.35Q.82-.31 1-.1Q.79 .1 .56 .1L.5 .06Q.23 .17 0 0');
function shoots(ctx,w,h,unit) {
  const count = Math.ceil(w / (unit*.84));
  const stalks = Array.from({length:count}, (_,i) => ({
    ...head(Math.floor(rand(2,7))), x:(i+rand(.12,.88))*w/count, bend:rand(-.8,.8)*unit,
    tall:rand(.31,.56)*h, start:rand(0,140), size:unit*rand(.58,1.06),
    green:Math.random()<.5?'#788549':'#536b43', curve:rand(-.38,.38),
    joints:[rand(.34,.43),rand(.52,.66),rand(.72,.83)],
    twig:Math.random() < .5 ? 1 : -1
  }));
  return ms => {
    ctx.clearRect(0,0,w,h);
    for (const s of stalks) {
      const age = ms-s.start;
      if (age<=0) continue;
      const t = 1-(1-progress(age/620))**2;
      const at = u => s.x+s.bend*u*u+Math.sin(u*6)*unit*s.curve;
      const y = u => h-s.tall*u;
      ctx.strokeStyle = ctx.fillStyle = s.green;
      ctx.lineWidth = Math.max(1.1, unit*.016);
      ctx.beginPath();
      ctx.moveTo(s.x,h);
      for (let k=1;k<=18;k++) ctx.lineTo(at(t*k/18),y(t*k/18));
      ctx.stroke();
      for (const u of s.joints) {
        if (u>=t) break;
        const length = unit*(1.19-u)*.47*ease((t-u)*6);
        for(const side of [-1,1]) {
          ctx.save();
          ctx.translate(at(u),y(u));
          ctx.scale(side*length,length*(.8+.22*side*s.twig));
          ctx.rotate(-.24-u*.35+s.curve*side);
          ctx.fill(leaf);
          ctx.strokeStyle='#dae3aa';
          ctx.lineWidth=.022;
          ctx.beginPath();
          ctx.moveTo(0,0);
          ctx.quadraticCurveTo(.42,-.18,.86,-.12);
          ctx.stroke();
          ctx.restore();
        }
      }
      const joint=s.joints[1];
      if (t>joint) {
        const k=ease((t-joint)*2.5);
        const tipX=at(joint)+s.twig*unit*k*.62;
        const tipY=y(joint)-s.tall*k*.25;
        ctx.beginPath();
        ctx.moveTo(at(joint),y(joint));
        ctx.quadraticCurveTo(tipX,y(joint)-unit*k*.42,tipX,tipY);
        ctx.stroke();
        showFlower(ctx,s,tipX,tipY,s.size*k*.52,1.7);
      }
      showFlower(ctx,s,at(t),y(t),s.size*(.08+.92*ease((age-220)/345)),(t-1)*.9);
    }
  };
}

function field(ctx,w,h,unit) {
  const sea = [];
  const phase = rand(0,6);
  // 多种几排在屏幕下方。花海提前上移，换页时仍能遮住底边。
  const extra = .22*h + 1.1*unit;
  const bottom = h + extra;
  // 波峰先后抵达，每排都在同一条不规则的生长线上展开。
  const reach = (x,y) => 330+820*(1-y/h)+60*Math.sin(x/w*9+phase)+34*Math.sin(x/w*17);
  for (let depth=0;depth<3;depth++) {
    const pitch = unit*[.73,1,1.58][depth];
    for (let row=-Math.ceil(extra/pitch);row<=Math.ceil(h/pitch)+1;row++) {
      for (let col=-1;col<=Math.ceil(w/pitch)+1;col++) {
        const x=(col+.46*(row%2)+rand(-.31,.31))*pitch;
        const y=h-(row+rand(-.28,.28))*pitch;
        if (x < -unit || x>w+unit || y < -unit || y>bottom) continue;
        const size=unit*rand(...[[1.24,1.94],[1.48,2.34],[1.55,2.75]][depth]);
        sea.push({...head(Math.floor(depth ? rand(2,7) : rand(0,3))),
          x,y,size,depth,start:reach(x,Math.min(y,h))+depth*57+rand(-56,47), drift:rand(-.23,.23), roll:rand(-.65,.65)});
      }
    }
  }
  const shade = ctx.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#5777bb');
  shade.addColorStop(1,'#283d73');
  // 用同一片花继续往上走。下沿随花的位置起伏，近处的花略快一点。
  const travel = bottom + unit*1.65;
  function lift(x, t) {
    return travel*t + unit*.54*Math.sin(t*Math.PI)*Math.sin(phase + x/w*8);
  }
  return (ms,t) => {
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=shade;
    ctx.beginPath();
    for(let i=0;i<=48;i++) {
      const x=i*w/48;
      ctx.lineTo(x,Math.min(h,h-(ms-reach(x,h)-218)*h/820)-lift(x,t));
    }
    for(let i=48;i>=0;i--) {
      const x=i*w/48;
      ctx.lineTo(x,bottom-lift(x,t));
    }
    ctx.closePath();
    ctx.fill();
    const swell=Math.sin(t*Math.PI);
    for(const f of sea) {
      const u=progress((ms-f.start)/365);
      if (!u) continue;
      const left=(1-u)**3;
      const y=f.y+f.size*.65*left-lift(f.x,t)-swell*unit*.22*(f.depth-1);
      if (y < -f.size || y>h+f.size) continue;
      showFlower(ctx,f,f.x+f.size*f.drift*(left+swell),y,
        f.size*(1-left), f.roll*(left-.39*swell));
    }
  };
}

// 仅挂载页面上已有的目标，地址栏只存对应的短名。
const pages = new Map();
for (const a of document.querySelectorAll('nav [data-page]')) {
  pages.set(a.dataset.page, {url:a.href, title:a.title});
}
for (const [name,id,url] of subjects) {
  pages.set(id, {url, title:name+'能做什么？'});
}
const boardingTitle = document.title;
const boarding = document.querySelectorAll('body > nav, body > aside, body > main');
let active;

function disposeAnimation() {
  cancelAnimationFrame(active.frame);
  active.back?.canvas.remove();
  active.front?.canvas.remove();
  active.back = active.front = null;
  active.frame = null;
}
function clear() {
  if (!active) return;
  disposeAnimation();
  active.page.remove();
  active=null;
  document.title=boardingTitle;
  for (const el of boarding) el.inert=false;
  document.body.classList.remove('leaving');
  window.dispatchEvent(new Event('boarding-transition'));
}
function mount(key, animate) {
  const {url,title}=pages.get(key);
  const page=document.createElement('iframe');
  page.className='destination';
  page.title=title;
  page.inert=true;
  const view={page, key};
  active=view;
  page.src=url;
  // 第一次转场后，后续页面用主窗口导航，避免重复嵌套。
  page.addEventListener('load', () => {
    if (active !== view || !page.contentDocument) return;
    const base = page.contentDocument.createElement('base');
    base.target = '_top';
    page.contentDocument.head.prepend(base);
    if (page.contentDocument.title) document.title=page.contentDocument.title;
  });
  document.body.append(page);
  document.body.classList.add('leaving');
  for (const el of boarding) el.inert=true;
  window.dispatchEvent(new Event('boarding-transition'));

  function reveal() {
    page.classList.add('revealed');
    document.title=title+' · 废墟里的婆婆纳';
  }
  function finish() {
    disposeAnimation();
    page.inert=false;
    page.focus({preventScroll:true});
  }
  if (!animate) {
    reveal();
    finish();
    return;
  }

  const w=innerWidth, h=innerHeight;
  const unit=Math.max(62,Math.sqrt(w*h)/10);
  view.back=layer(main,1,w,h);
  view.front=layer(document.body,100,w,h);
  const roots=shoots(view.back,w,h,unit);
  const canopy=field(view.front,w,h,unit);
  const begin=performance.now();
  const liftStart=780, handoff=1180, duration=2300;
  let revealed=false;
  function draw(now) {
    const elapsed=now-begin;
    const ms=elapsed*1.15;
    if (ms<1150) roots(ms);
    if (elapsed>=handoff && !revealed) {
      revealed=true;
      reveal();
    }
    // 生长和揭页共用一条速度曲线，中途只换底下的页面。
    const t=progress((elapsed-liftStart)/(duration-liftStart));
    canopy(ms,t*t*(3-2*t));
    if (t<1) view.frame=requestAnimationFrame(draw);
    else finish();
  }
  view.frame=requestAnimationFrame(draw);
}

function restore() {
  const key=new URL(location.href).searchParams.get('page');
  if (active && active.key===key) return;
  clear();
  if (pages.has(key)) mount(key,false);
}
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link=e.target.closest('a[href]');
  if (!link || link.closest('.variants') || link.target || link.hasAttribute('download')) return;
  if (motion.matches || !flowers) return;
  const dest=[...pages].find(([,page]) => page.url===link.href);
  if (!dest) return;
  e.preventDefault();
  if (active) return;
  const url=new URL(location.href);
  url.searchParams.set('page',dest[0]);
  history.pushState(null,'',url);
  mount(dest[0],true);
});
window.addEventListener('keydown', e => {
  if (e.key==='Escape' && active?.frame) history.back();
});
window.addEventListener('popstate',restore);
window.addEventListener('pageshow',restore);
restore();
