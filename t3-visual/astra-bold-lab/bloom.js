(() => {
  const { $,sound,reduced }=lab;
  const canvas=$('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:false});
  // Perspective point sprites. Each has a depth, a phase and a location along a petal.
  const program=gl.createProgram();
  function shader(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,'#version 300 es\n'+source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  shader(gl.VERTEX_SHADER,`
    precision highp float;
    layout(location=0) in vec4 seed;
    uniform vec2 pointer;
    uniform float aspect,clock,bloom,pixel;
    out float blur,opacity,blue;
    void main(){
      float phase=seed.w*6.28318;
      float depth=1.15+seed.z*4.7;
      float t=clock*(.025+.032*seed.z);
      vec2 pos=vec2(seed.x+sin(phase+clock*.32)*.035,fract(seed.y+t)*1.24-.12);
      pos=(pos-.5)*vec2(aspect,1.)*depth;
      float burst=sin(bloom*3.14159);
      float petal=pow(abs(cos(2.*phase)),.63);
      float radius=(.12+.84*seed.y)*petal*(.06+.55*bloom);
      vec2 flower=vec2(.19*aspect,.0)+vec2(cos(phase+.4),sin(phase+.4))*radius;
      float gather=burst*burst*smoothstep(.1,.75,seed.x);
      pos=mix(pos,flower*3.,gather);
      depth=mix(depth,3.+.35*sin(phase),gather);
      pos+=pointer*.07;
      gl_Position=vec4(2.*pos/vec2(aspect,1.),0.,depth);
      blur=smoothstep(.3,2.,abs(depth-(3.6-.8*bloom)));
      blue=step(.68,seed.w);
      gl_PointSize=pixel*(2.+3.*seed.w+blur*14.+6.*burst)*2.6/depth;
      opacity=(.28+.65*burst+.16*bloom)*(.58+.42*sin(phase*13.+clock*1.3))*(1.-.69*blur);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    in float blur,opacity,blue;
    uniform float bloom;
    out vec4 outColor;
    void main(){
      float d=length(2.*gl_PointCoord-1.);
      float falloff=1.-smoothstep(.08,.86+blur*.14,d);
      vec3 dust=mix(vec3(.65,.88,1.),vec3(1.,.69,.25),bloom);
      outColor=vec4(mix(dust,vec3(.29,.54,1.),blue),opacity*falloff);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const count=1800;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,Float32Array.from({length:count*4},Math.random),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const loc=name=>gl.getUniformLocation(program,name);
  const u={time:loc('clock'),pointer:loc('pointer'),bloom:loc('bloom')};
  const style=document.body.style, slider=$('input'),button=$('#perform');
  const original="小时候的铁皮机器人，漆都掉了。\n想再给它一个家。";
  let x=0,y=0,px=0,py=0,progress=0,playing=false,start,raf,second=false;
  function resize(){
    const dpr=Math.min(devicePixelRatio,1.5);
    canvas.width=Math.round(canvas.clientWidth*dpr);canvas.height=Math.round(canvas.clientHeight*dpr);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(loc('aspect'),canvas.width/canvas.height);
    gl.uniform1f(loc('pixel'),dpr);
  }
  function draw(now){
    px+=(x-px)*.055;py+=(y-py)*.055;
    style.setProperty('--dx',px*9+'px');style.setProperty('--dy',-py*8+'px');
    gl.uniform2f(u.pointer,px,py);
    gl.uniform1f(u.time,now*.001);gl.uniform1f(u.bloom,progress);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);
  }
  function update(value){
    progress=value;
    const amount=Math.min(1,Math.max(0,(value-.26)*2.2));
    style.setProperty('--radius',value*118+'%');
    style.setProperty('--progress',value*100+'%');
    slider.value=value*1000;
    $('#before').style.opacity=1-amount;
    $('#after').style.opacity=amount;
    if(!reduced){
      $('#before').style.transform='translateY('+(-amount*28)+'px)';
      $('#after').style.transform='translateY('+((1-amount)*28)+'px)';
    }
    if(second!==(value>=.5)){
      second=value>=.5;
      const anchors=document.querySelectorAll('#anchor span');
      anchors[Number(!second)].removeAttribute('aria-current');
      anchors[Number(second)].setAttribute('aria-current','step');
      $('#before').setAttribute('aria-hidden',second);
      $('#after').setAttribute('aria-hidden',!second);
      $('#story').textContent=second?'铁皮人留着旧漆，住进了苔藓。\n另配药瓶玻璃罩和回收瓶盖底座。':original;
      if(playing && second){sound(523,.9);sound(784,1,.14);sound(1046,1,.34)}
    }
    if(reduced)draw(0);
  }
  function state(){
    button.dataset.playing=String(playing);
    button.querySelector('i').textContent=playing?'':progress===1?'↻':'↗';
    const action=playing?'暂停':progress===1?'再看一次':progress>0?'继续播放':'让它开花';
    button.querySelector('span').textContent=action;
    button.setAttribute('aria-label',action);
  }
  function tick(now){
    if(playing){
      update(Math.min(1,Math.max(0,(now-start)/4750)));
      if(progress===1){playing=false;state()}
    }
    draw(now);raf=requestAnimationFrame(tick);
  }
  function play(delay){
    if(progress===1)update(0);
    start=performance.now()+delay-progress*4750;playing=true;state();
  }
  button.onclick=()=>{
    sound(410,.18);
    if(reduced){update(progress<.5?1:0);state();return}
    if(playing){playing=false;state()}else play(progress===1?1300:0);
  };
  slider.oninput=()=>{playing=false;update(+slider.value/1000);state();sound(340+progress*530,.06)};
  addEventListener('pointermove',e=>{x=e.clientX/innerWidth*2-1;y=1-e.clientY/innerHeight*2});
  addEventListener('resize',()=>{resize();if(reduced)draw(0)});
  resize();update(reduced?1:0);state();
  if(!reduced){
    play(2200);raf=requestAnimationFrame(tick);
    addEventListener('pagehide',()=>cancelAnimationFrame(raf));
    addEventListener('pageshow',e=>{if(e.persisted)raf=requestAnimationFrame(tick)});
  }
})();
