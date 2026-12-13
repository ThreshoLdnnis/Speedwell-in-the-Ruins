// 百宝箱那种墨线：一笔画完，边上有点抖，角收得不齐。
// Creator: Yaobii <github.com/yaobii-lab>
export function stroke(W,H,gap=5,c=18,shake=4){
 let n=7;const jig=()=>{n=(n*16807)%2147483647;return (n/2147483647-.5)*shake};
 const l=gap,t=gap,r=W-gap,b=H-gap,f=x=>x.toFixed(1);
 const side=(x1,y1,x2,y2)=>{
  const k=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/150));let d='';
  for(let i=1;i<=k;i++){
   const at=u=>[x1+(x2-x1)*u+(y1===y2?0:jig()),y1+(y2-y1)*u+(x1===x2?0:jig())],[mx,my]=at((i-.5)/k),[x,y]=i===k?[x2,y2]:at(i/k);
   d+=`Q${f(mx)} ${f(my)} ${f(x)} ${f(y)}`;
  }
  return d;
 };
 const bend=(cx,cy,x,y)=>`Q${f(cx+jig()/2)} ${f(cy+jig()/2)} ${f(x)} ${f(y)}`;
 return `M${l+c} ${t}${side(l+c,t,r-c,t)}${bend(r,t,r,t+c)}${side(r,t+c,r,b-c)}${bend(r,b,r-c,b)}${side(r-c,b,l+c,b)}${bend(l,b,l,b-c)}${side(l,b-c,l,t+c)}${bend(l,t,l+c+5,t-.8)}`;
}
// 给一个容器描边，尺寸变了就重画
export function inkFrame(box,{gap=3,corner=18,shake=4,twice=false}={}){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','ink');svg.setAttribute('aria-hidden','true');box.prepend(svg);
 new ResizeObserver(()=>{
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  svg.innerHTML=`<path d="${stroke(w,h,gap,corner,shake)}"/>`+(twice?`<path class="again" d="${stroke(w,h,gap+1,corner+2,shake*1.5)}"/>`:'');
 }).observe(box);
}
