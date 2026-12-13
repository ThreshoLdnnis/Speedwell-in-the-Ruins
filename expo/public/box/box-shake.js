// 箱框是手拉着的有质量的弹簧。箱内仍在局部坐标里模拟，把框的加速度换成惯性力。
export function boxShake(frame) {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const rails = document.createElement("div");
  rails.className = "grips";
  rails.setAttribute("aria-hidden","true");
  rails.innerHTML = ["top","right","bottom","left"].map(side =>
    `<i class="grip ${side}"><svg viewBox="0 0 40 16"><path d="M7 13q10-5 25-1M13 6q10-3 15-1"/></svg></i>`).join("");
  frame.append(rails);
  const limit = (value,max) => Math.max(-max,Math.min(max,value));
  const position = [0,0,0], speed = [0,0,0], pull = [0,0,0];
  let hold, last, anchor, wake, moving=false;
  function release() {
    if (hold && moving) wake();
    hold=null;
    last=null;
    pull.fill(0);
    frame.classList.remove("shaking");
  }
  function edge(e) {
    const rect=frame.getBoundingClientRect();
    return { x:limit((e.clientX-rect.left)/rect.width*2-1,1),
             y:limit((e.clientY-rect.top)/rect.height*2-1,1) };
  }
  function tug(dx,dy,point) {
    pull[0]=limit(dx, Math.min(132,frame.clientWidth*.23));
    pull[1]=limit(dy,76);
    pull[2]=limit((point.x*pull[1] - point.y*pull[0]*.52)*.00091,.082);
    moving=true;
    wake();
  }
  rails.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || quiet.matches) return;
    e.preventDefault();
    hold={ x:e.clientX-position[0], y:e.clientY-position[1] };
    anchor=edge(e);
    rails.setPointerCapture(e.pointerId);
    frame.classList.add("shaking");
  };
  rails.onpointermove=e=>{
    if(!e.isPrimary || quiet.matches) return;
    if(hold) {
      tug(e.clientX-hold.x,e.clientY-hold.y,anchor);
    } else if(e.pointerType==="mouse" && !e.buttons) {
      // 划过边缘轻推，停下时自行回正。上一次离开后不累计位移。
      if(last && e.timeStamp-last.timeStamp<100)
        tug(.74*pull[0]+(e.clientX-last.clientX)*.86,.74*pull[1]+(e.clientY-last.clientY)*.86,edge(e));
      last=e;
    }
  };
  rails.onpointerleave=()=>{ if(!hold) last=null; };
  rails.onlostpointercapture=rails.onpointerup=rails.onpointercancel=release;
  function reset() {
    release();
    position.fill(0);
    speed.fill(0);
    moving=false;
    frame.style.transform="";
  }
  return {
    connect(start) { wake=start; },
    reset,
    get active() { return moving; },
    step({things,engine,W,H},dt) {
      if(!moving) return;
      const gravity=engine.gravity;
      // 用物件数量和标注的实物尺寸估手感，不随屏幕缩放改变负载。
      const load=things.reduce((sum,t)=>sum+.035+Math.min(t.item.cm,30)*.002,0);
      const mass=.76+load*load*.44;
      const stiffness=255+116*mass;
      const damping=(1.04+.075*mass)*Math.sqrt(stiffness*mass);
      const acceleration=position.map((pos,i)=>{
        if(!hold) pull[i]*=Math.exp(-dt*13);
        const force=(i===1?192:255)*pull[i]-stiffness*pos-damping*speed[i];
        const a=limit(force/mass,[6800,3550,5][i]);
        speed[i]+=a*dt;
        position[i]+=speed[i]*dt;
        return a;
      });
      if(!hold && position.every((v,i)=>Math.abs(v)+Math.abs(speed[i])*.1+Math.abs(pull[i])<(i === 2 ? .00015 : .075))) {
        gravity.x=0; gravity.y=1;
        reset();
        return;
      }
      const [ax,ay,alpha]=acceleration, angle=position[2];
      const c=Math.cos(angle),s=Math.sin(angle);
      gravity.x=s-(ax*c+ay*s)/1000;
      gravity.y=c+(ax*s-ay*c)/1000;
      // 绕箱心转动时，两边物件受力相反。Matter 的力采用毫秒作为时间单位。
      for(const {body} of things) {
        const torque=body.mass*alpha/1e6;
        body.force.x+=torque*(body.position.y-H/2);
        body.force.y-=torque*(body.position.x-W/2);
      }
    },
    draw() {
      if(moving) frame.style.transform=`translate(${position[0]}px,${position[1]}px) rotate(${position[2]}rad)`;
    }
  };
}
