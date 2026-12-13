import T from '/work/model/three.min.js';
import makeLamp from '/work/model/murmur.js';
import {describe} from '/work/catalog.js';

// A single on-demand renderer for the model frame. The canvas handles zoom.
export function mountLamp(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 renderer.setSize(420,440,false);
 renderer.toneMapping=T.NeutralToneMapping;
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,4.5,-4.5,.1,100);
 const room=new T.RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
 scene.environment=pmrem.fromScene(room,.035).texture;
 room.dispose();pmrem.dispose();
 scene.environmentIntensity=.7;
 const key=new T.DirectionalLight(0xfff4e5,1.92),rim=new T.DirectionalLight(0xe0edff,2.05);
 key.position.set(-6,9,5);rim.position.set(4,5,-6);
 scene.add(key,rim,new T.HemisphereLight(0xe6ebff,0xffefd9,.33));
 const lamp=makeLamp(scene,describe('lamp'));
 lamp.illuminate(85);
 camera.position.copy(lamp.eye);
 const controls=new T.OrbitControls(camera,canvas);
 controls.target.copy(lamp.target);
 controls.enableZoom=controls.enablePan=false;
 controls.rotateSpeed=.65;
 controls.minPolarAngle=.18;controls.maxPolarAngle=Math.PI-.18;
 controls.update();controls.saveState();
 let amount=0,raf;
 const render=()=>renderer.render(scene,camera);
 function draw(value){
   amount=value;lamp.spread(amount);
   const [w,h]=lamp.size(value);
   camera.top=Math.max(h,w*440/420)*.56;
   camera.right=camera.top*420/440;
   camera.bottom=-camera.top;camera.left=-camera.right;
   camera.updateProjectionMatrix();render();
 }
 controls.addEventListener('change',render);
 draw(0);
 return {
  reset(){controls.reset()},
  spread(open){
    cancelAnimationFrame(raf);
    const from=amount,to=Number(open),start=performance.now();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return draw(to);
    function tick(t){
      const u=Math.max(0,Math.min(1,(t-start)/550));
      draw(from+(to-from)*u*u*(3-2*u));
      if(u<1)raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
 };
}
