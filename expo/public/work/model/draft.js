// 画布上的 3D。所有稿子共用一个渲染器，画完贴到各自的位置。
// Creator: Yaobii <github.com/yaobii-lab>
import T from './three.min.js';
import {describe} from '../catalog.js';
const SIZE=720;
let renderer,environment;
function setup(){
 if(renderer)return;
 renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(SIZE,SIZE,false);renderer.toneMapping=T.NeutralToneMapping;
 const room=new T.RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
 environment=pmrem.fromScene(room,.035).texture;room.dispose();pmrem.dispose();
}
export async function mountDraft(sheet,{canvas=document.createElement('canvas'),turn=false}={}){
 const source=describe(sheet.kind,{kind:sheet.kind,options:sheet.options,limit:sheet.limit});
 const {default:build}=await import('./'+source.id+'.js');
 setup();
 canvas.width=canvas.height=SIZE;
 const ctx=canvas.getContext('2d'),scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,100);
 scene.environment=environment;scene.environmentIntensity=.7;
 const key=new T.DirectionalLight(0xfff4e5,1.92),rim=new T.DirectionalLight(0xe0edff,2.05);
 key.position.set(-6,9,5);rim.position.set(4,5,-6);
 scene.add(key,rim,new T.HemisphereLight(0xe6ebff,0xffefd9,.33));
 const model=build(scene,source);
 model.illuminate?.((sheet.options.brightness??.85)*94);
 camera.position.copy(model.eye);camera.lookAt(model.target);
 let amount=0,raf,controls;
 const render=()=>{renderer.render(scene,camera);ctx.clearRect(0,0,SIZE,SIZE);ctx.drawImage(renderer.domElement,0,0)};
 function draw(v){
  amount=v;model.spread(v);const [w,h]=model.size(v),r=Math.max(w,h)*.55;
  Object.assign(camera,{left:-r,right:r,top:r,bottom:-r});camera.updateProjectionMatrix();render();
 }
 if(turn){
  controls=new T.OrbitControls(camera,canvas);controls.target.copy(model.target);
  controls.enableZoom=controls.enablePan=false;controls.rotateSpeed=.65;
  controls.minPolarAngle=.18;controls.maxPolarAngle=Math.PI-.18;controls.update();controls.saveState();
  controls.addEventListener('change',render);
 }
 draw(0);
 return {canvas,draw,image:()=>canvas.toDataURL('image/webp',.94),reset:()=>controls?.reset(),
  spread(to,ms=650){
   cancelAnimationFrame(raf);const from=amount,start=performance.now();
   if(matchMedia('(prefers-reduced-motion:reduce)').matches)return draw(to);
   const tick=t=>{const u=Math.max(0,Math.min(1,(t-start)/ms));draw(from+(to-from)*u*u*(3-2*u));if(u<1)raf=requestAnimationFrame(tick)};
   raf=requestAnimationFrame(tick);
  }};
}
