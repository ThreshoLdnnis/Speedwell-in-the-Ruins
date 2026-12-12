// Each group is one provenance label, with its own travel vector and pick point.
const workshop = (() => {
  const T=THREE, tau=2*Math.PI;
  function material(color,metalness=0,roughness=.5,options={}) {
    return new T.MeshStandardMaterial({color,metalness,roughness,...options});
  }
  function mesh(parent,geometry,mat,x=0,y=0,z=0) {
    const item = new T.Mesh(geometry,mat);
    item.position.set(x,y,z);
    parent.add(item);
    return item;
  }
  const box=(g,m,w,h,d,x,y,z,r=.03)=>mesh(g,new T.RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
  function disc(g,m,r,d,x,y,z) {
    const obj=mesh(g,new T.CylinderGeometry(r,r,d,48),m,x,y,z);
    obj.rotation.x=Math.PI/2;
    return obj;
  }
  function wire(g,m,points,width) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return mesh(g,new T.TubeGeometry(curve,32,width,8,false),m);
  }
  function paint(w,h,draw) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const t=new T.CanvasTexture(canvas);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;
    return t;
  }
  function assembly(){
    const root=new T.Group(),parts=[];
    function part(label,use,old,delta,pin){
      const group=new T.Group();
      root.add(group);
      parts.push({group,label,use,old,delta:new T.Vector3(...delta),pin:new T.Vector3(...pin)});
      return group;
    }
    return {root,parts,part};
  }
  const brass=material(0xe5af66,.8,.29),ink=material(0x101523,.4,.38);
  const silver=material(0xc1cbd6,.87,.36),wood=surfaces.walnut();
  const petals=Array.from({length:4},surfaces.petal);
  const pollen=material(0xc49d58,0,.86),filament=material(0xd2c196,0,.8);
  function flower(g,x,y,z,scale) {
    const bloom=new T.Group();
    bloom.position.set(x,y,z);
    bloom.scale.setScalar(scale);
    bloom.rotation.z=scale*.87;
    g.add(bloom);
    for(let i=0;i<4;i++){
      const a=i*tau/4+[.04,.12,-.03,-.09][i];
      const length=[.56,.51,.4,.52][i];
      const shape=new T.PlaneGeometry(length*.83,length,10,12);
      const p=shape.attributes.position;
      for(let j=0;j<p.count;j++){
        p.setZ(j,.006*Math.sin(31*p.getX(j)+4*p.getY(j))+.009*Math.cos(9*p.getY(j)));
      }
      shape.computeVertexNormals();
      const petal=mesh(bloom,shape,petals[i],-Math.sin(a)*length*.45,Math.cos(a)*length*.45,i*.004);
      petal.rotation.z=a;
    }
    disc(bloom,pollen,.041,.015,0,0,.028);
    for(const sign of [-1,1]){
      wire(bloom,filament,[[0,0,.029],[sign*.063,.077,.034],[sign*.108,.14,.042]],.006);
      disc(bloom,pollen,.017,.012,sign*.108,.14,.048);
    }
  }

  function amber(){
    const a=assembly();
    const board=a.part('主板和镜头','露出原来的电路',true,[-1.12,.14,.62],[-1.65,.15,.32]);
    const shell=a.part('电池仓','腾出位置放钟屏',true,[-.56,1.04,-1.4],[1.95,.98,-.05]);
    const face=a.part('时钟模组','显示时间',false,[.7,-.24,1.5],[.15,.04,.4]);
    const pane=a.part('亚克力和压花','封存婆婆纳',false,[2.85,.62,1.08],[1.69,.29,.58]);
    const base=a.part('木底座','固定透明夹板',false,[0,-.78,0],[0,-1.5,0]);
    const grain=paint(256,256,(c,w,h)=>{
      for(let i=0;i<h;i++){
        c.fillStyle='hsl(30 8% '+(50+Math.random()*30)+'%)';c.fillRect(0,i,w,1);
      }
    });
    const alu=material(0x988376,.84,.48,{roughnessMap:grain,bumpMap:grain,bumpScale:.006});
    box(shell,alu,5.07,2.45,.28,0,.13,-.14,.14);
    box(shell,ink,4.96,2.34,.07,0,.13,0);
    box(shell,silver,2.31,2.18,.09,.21,.13,.045);
    box(shell,ink,2.21,2.08,.09,.21,.13,.055);
    for(let i=0;i<3;i++)box(shell,alu,.34,.065,.11,-1.65+.5*i,1.37,-.14);
    for(const x of [-2.33,2.33])for(const y of [-.87,1.12]){
      disc(shell,brass,.07,.05,x,y,.055);
      box(shell,ink,.085,.012,.015,x,y,.082).rotation.z=.64;
    }
    box(board,surfaces.laminate(),1.27,2.12,.08,-1.65,.13,.1,.017);
    // Stamped shields and etched chip lids stand proud of the solder mask.
    for(const [x,y,w,h,mark,shield] of [
      [-1.69,.808,.85,.46,'RF 027',true],
      [-1.91,.283,.44,.29,'U4',false],
      [-1.29,.139,.34,.55,'IC 21',false],
      [-1.286,-.45,.31,.31,'EMI',true]
    ]){
      const top=surfaces.packageLid(mark,shield);
      box(board,shield?silver:ink,w+.026,h+.026,.077,x,y,.18,.017);
      mesh(board,new T.PlaneGeometry(w,h),top,x,y,.219);
      for(const side of [-1,1]){
        const count=Math.floor(w/.052);
        for(let j=0;j<count;j++){
          box(board,silver,.022,.057,.021,x+w*((j+.5)/count-.5),y+side*(h*.5+.023),.155,.004);
        }
      }
    }
    for(const [r,m,z] of [[.37,ink,.24],[.327,brass,.26],[.3,silver,.27],[.27,ink,.29],[.207,material(0x123984,.72,.13),.31],[.134,ink,.334],[.07,material(0x415784,.71,.12),.35]])disc(board,m,r,.055,-1.93,-.29,z);
    disc(board,material(0xaccfff),.031,.02,-2,-.18,.366);
    box(face,brass,2.2,2.04,.11,.21,.13,.163);
    box(face,ink,2.13,1.97,.084,.21,.13,.228);
    const display=paint(600,540,()=>{});
    mesh(face,new T.PlaneGeometry(2.06,1.87),new T.MeshBasicMaterial({map:display}),.21,.13,.274);
    a.adjust=minutes=>{
      const c=display.image.getContext('2d');
      const time=[Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
      c.fillStyle='#160e0b';c.fillRect(0,0,600,540);
      c.textAlign='center';c.fillStyle='#ffb877';c.shadowColor='#ff630d';c.shadowBlur=26;
      c.font='32px monospace';c.fillText('S P E E D W E L L',300,112);
      c.font='172px monospace';c.fillText(time,300,322);
      for(let i=0;i<49;i++)c.fillRect(60+i*10,412,3,i%6?12:28);
      display.needsUpdate=true;
      return time;
    };
    const glass=new MeshPhysicalMaterial({
      color:0xfffdf8,roughness:.095,ior:1.49,thickness:.14,transmission:.975,
      clearcoat:.28,clearcoatRoughness:.14,attenuationColor:0xe3eae3,attenuationDistance:2.8
    });
    box(pane,glass,5.57,2.94,.15,0,.13,.5,.065);
    box(pane,glass,5.57,2.94,.14,0,.13,-.38,.061);
    wire(pane,material(0x798440),[[1.56,-1.13,.32],[1.97,-.49,.32],[1.88,.33,.32]],.013);
    flower(pane,1.88,.36,.338,1.1);flower(pane,1.57,-.49,.34,.56);
    box(base,wood,5.9,.43,1.37,0,-1.51,0,.085);
    return a;
  }

  function woven(){
    const a=assembly();
    const pocket=a.part('牛仔后袋','从装钥匙到收照片',true,[-1.73,.23,1.06],[0,-.2,1.71]);
    const shade=a.part('旧棉布','滤出一层暖光',true,[2.3,.38,-.52],[.66,.5,.96]);
    const frame=a.part('伞骨灯架','撑开布罩',false,[0,.68,0],[0,1.42,0]);
    const base=a.part('灯芯和木座','发光、固定灯架',false,[0,-.51,0],[0,-.95,0]);
    const twill=paint(512,512,(c,w,h)=>{
      const img=c.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        const v=158+33*Math.sin((x+y)*Math.PI/4)+29*Math.cos(x*1.57)+48*Math.random()+17*Math.sin(y*.07);
        img.data.set([v,v,v,255],i);
      }
      c.putImageData(img,0,0);
    });
    const cotton=twill.clone(); cotton.wrapS=T.RepeatWrapping; cotton.repeat.x=4; cotton.needsUpdate=true;
    const linen=material(0xe7bc8c,0,.96,{map:cotton,bumpMap:cotton,bumpScale:.045,emissive:0xff9d38,emissiveMap:cotton,side:T.DoubleSide});
    const denim=material(0x4676a3,0,.91,{map:twill,bumpMap:twill,bumpScale:.065});
    const rib=material(0x6c482c,.72,.32);
    // The octagon faces forward between two ribs. The pocket follows its taper.
    mesh(shade,new T.CylinderGeometry(.99,1.72,2.6,8,1,true,-tau/16),linen,0,.05,0);
    for(let i=0;i<8;i++){
      const angle=(i-.5)*tau/8, sin=Math.sin(angle),cos=Math.cos(angle);
      wire(frame,rib,[[.96*sin,1.35,.96*cos],[1.69*sin,-1.25,1.69*cos],[1.36*sin,-1.55,1.36*cos],[.83*sin,-1.66,.83*cos]],.032);
      wire(frame,rib,[[0,1.35,0],[.5*sin,1.45,.5*cos],[.96*sin,1.35,.96*cos]],.021);
    }
    for(const [r,y] of [[.99,1.35],[1.72,-1.25]]){
      mesh(shade,new T.TorusGeometry(r,.043,8,8),denim,0,y,0).rotation.set(Math.PI/2,0,tau/16);
    }
    const shape=[[-.57,.49],[.57,.49],[.57,-.65],[0,-.9],[-.57,-.65]];
    const front=y=>1.342-y*.26;
    const cloth=new T.BufferGeometry(),positions=[],uv=[];
    for(const i of [0,4,3,0,3,1,1,3,2]){
      const [x,y]=shape[i];positions.push(x,y,front(y));uv.push(x*.86+.5,(y+.9)/1.39);
    }
    cloth.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    cloth.computeVertexNormals();
    mesh(pocket,cloth,denim);
    for(let j=0;j<5;j++){
      const [x,y]=shape[j],[u,v]=shape[(j+1)%5];
      wire(pocket,denim,[[x,y,front(y)],[(x+u)/2,(y+v)/2,front((y+v)/2)],[u,v,front(v)]],.023);
      const pts=[];
      for(const [px,py] of [[x,y],[u,v]])pts.push(new T.Vector3(px*.946,py*.94,front(py*.94)+.013));
      const seam=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color:0xffc070,dashSize:.042,gapSize:.022}));
      seam.computeLineDistances();pocket.add(seam);
    }
    for(const x of [-.5,.5])disc(pocket,brass,.046,.03,x,.415,front(.415)+.014);
    const photo=new T.Group();pocket.add(photo);
    photo.position.set(-.032,.54,1.151);photo.rotation.set(-.255,0,-.15);
    box(photo,material(0xfff5db),.86,.88,.028,0,0,0);
    box(photo,ink,.76,.73,.017,0,.023,.02);
    flower(photo,0,.18,.04,.45);
    mesh(base,new T.CylinderGeometry(1.17,1.19,.28,56),wood,0,-1.79,0);
    mesh(base,new T.CylinderGeometry(.57,.66,.16,48),brass,0,-1.57,0);
    const bulb=material(0xffead0,0,.19,{emissive:0xffab46});
    box(base,bulb,.7,1.56,.7,0,-.71,0,.34);
    const light=new T.PointLight(0xffac53,6,5);light.position.set(.1,.16,.3);base.add(light);
    a.adjust=value=>{
      light.intensity=value*.095;bulb.emissiveIntensity=value*.045;
      linen.emissiveIntensity=value*.021;
      return value+'%';
    };
    return a;
  }
  return {amber,woven};
})();
