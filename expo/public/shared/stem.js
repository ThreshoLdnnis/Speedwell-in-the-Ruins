// Adapted from duet/V-进度枝条-standalone.html. Only real design milestones advance this branch.
const names=['选物','构思','画稿','看设计','取秘方'];
const template=document.createElement('template');
template.innerHTML=`<style>
:host([hidden]){display:none}
:host{display:block;width:min(260px,100%);height:40px;pointer-events:none}
.wrap{height:100%;position:relative}
.stem{position:absolute;top:-3px;left:0;width:100%;height:66%;overflow:visible}
.labels{position:absolute;bottom:0;left:8.1%;right:8.1%;font:400 11px/1.45 "PingFang SC",sans-serif;letter-spacing:.02em;color:#737573}
.labels span{position:absolute;bottom:0;white-space:nowrap;transform:translateX(-50%)}
.labels [aria-current]{color:#1F3F8F;font-weight:500}
.stem .grow{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .66s steps(9,end)}
.s2 .stem .grow{stroke-dashoffset:.75} .s3 .stem .grow{stroke-dashoffset:.5} .s4 .stem .grow{stroke-dashoffset:.25} .s5 .stem .grow{stroke-dashoffset:0}
.kn .dot{fill:#fff;stroke:#A9AEB5;stroke-width:2.3;stroke-dasharray:3 3}
.kn .ring{fill:none;stroke:#1F3F8F;stroke-width:3.5;opacity:0}
.lb{font-size:14px;fill:#60666D;font-family:'Noto Sans SC',sans-serif}
.lf{transform:scale(0);transition:transform .38s steps(4,end) .3s}
.tp{opacity:0}

.s2 .k1 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s3 .k1 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s3 .k2 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s4 .k1 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s4 .k2 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s4 .k3 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s5 .k1 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s5 .k2 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s5 .k3 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s5 .k4 .dot{fill:#1F3F8F;stroke:#1F3F8F;stroke-dasharray:none}
.s1 .k1 .dot{fill:#fff;stroke:#1F3F8F;stroke-width:3.5;stroke-dasharray:none}
.s1 .k1 .ring{animation:ring 1.2s steps(3,end) infinite}
.s1 .b1{fill:#1F3F8F;font-weight:500}
.s2 .k2 .dot{fill:#fff;stroke:#1F3F8F;stroke-width:3.5;stroke-dasharray:none}
.s2 .k2 .ring{animation:ring 1.2s steps(3,end) infinite}
.s2 .b2{fill:#1F3F8F;font-weight:500}
.s3 .k3 .dot{fill:#fff;stroke:#1F3F8F;stroke-width:3.5;stroke-dasharray:none}
.s3 .k3 .ring{animation:ring 1.2s steps(3,end) infinite}
.s3 .b3{fill:#1F3F8F;font-weight:500}
.s4 .k4 .dot{fill:#fff;stroke:#1F3F8F;stroke-width:3.5;stroke-dasharray:none}
.s4 .k4 .ring{animation:ring 1.2s steps(3,end) infinite}
.s4 .b4{fill:#1F3F8F;font-weight:500}
.s5 .k5 .dot{fill:#fff;stroke:#1F3F8F;stroke-width:3.5;stroke-dasharray:none}
.s5 .k5 .ring{animation:ring 1.2s steps(3,end) infinite}
.s5 .b5{fill:#1F3F8F;font-weight:500}
.s2 .l1{transform:scale(1.65)}
.s3 .l1{transform:scale(1.65)}
.s3 .l2{transform:scale(1.65)}
.s4 .l1{transform:scale(1.65)}
.s4 .l2{transform:scale(1.65)}
.s4 .l3{transform:scale(1.65)}
.s5 .l1{transform:scale(1.65)}
.s5 .l2{transform:scale(1.65)}
.s5 .l3{transform:scale(1.65)}
.s5 .l4{transform:scale(1.65)}
.s1 .t1{opacity:1;animation:curl 1s steps(3,end) infinite;transform-box:fill-box;transform-origin:0% 50%}
.s2 .t2{opacity:1;animation:curl 1s steps(3,end) infinite;transform-box:fill-box;transform-origin:0% 50%}
.s3 .t3{opacity:1;animation:curl 1s steps(3,end) infinite;transform-box:fill-box;transform-origin:0% 50%}
.s4 .t4{opacity:1;animation:curl 1s steps(3,end) infinite;transform-box:fill-box;transform-origin:0% 50%}
.s5 .k5 .dot{fill:#1F3F8F}
@keyframes ring{0%{opacity:.9;r:13}100%{opacity:0;r:24}}
@keyframes curl{0%{transform:rotate(-6deg) scale(1.5)}50%{transform:rotate(4deg) scale(1.9)}100%{transform:rotate(-6deg) scale(1.5)}}

.stem .kn .dot{stroke-width:3.5}
@media(max-width:600px){.labels{font-size:10px;letter-spacing:0}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style><div class="wrap"><svg class="stem" preserveAspectRatio="none" viewBox="-25 0 1050 104" aria-hidden="true">
<path d="M60 70 C140 58 200 82 280 70 S420 58 500 70 S640 82 720 70 S860 58 940 70" fill="none" stroke="#A9AEB5" stroke-width="3.2" stroke-dasharray="3 12" stroke-linecap="round"/>
<path class="grow" pathLength="1" d="M60 70 C140 58 200 82 280 70 S420 58 500 70 S640 82 720 70 S860 58 940 70" fill="none" stroke="#1F3F8F" stroke-width="5" stroke-linecap="round"/>
<g class="lf l1" style="transform-origin:60px 68px"><path d="M60 66 C56 52 66 44 76 42 C76 54 68 62 60 66 Z" fill="#DCE3EF" stroke="#1F3F8F" stroke-width="2.6" stroke-linejoin="round"/><path d="M61 64 C65 56 69 50 74 45" fill="none" stroke="#1F3F8F" stroke-width="1.2"/></g><g class="lf l2" style="transform-origin:280px 68px"><path d="M280 66 C276 52 286 44 296 42 C296 54 288 62 280 66 Z" fill="#DCE3EF" stroke="#1F3F8F" stroke-width="2.6" stroke-linejoin="round"/><path d="M281 64 C285 56 289 50 294 45" fill="none" stroke="#1F3F8F" stroke-width="1.2"/></g><g class="lf l3" style="transform-origin:500px 68px"><path d="M500 66 C496 52 506 44 516 42 C516 54 508 62 500 66 Z" fill="#DCE3EF" stroke="#1F3F8F" stroke-width="2.6" stroke-linejoin="round"/><path d="M501 64 C505 56 509 50 514 45" fill="none" stroke="#1F3F8F" stroke-width="1.2"/></g><g class="lf l4" style="transform-origin:720px 68px"><path d="M720 66 C716 52 726 44 736 42 C736 54 728 62 720 66 Z" fill="#DCE3EF" stroke="#1F3F8F" stroke-width="2.6" stroke-linejoin="round"/><path d="M721 64 C725 56 729 50 734 45" fill="none" stroke="#1F3F8F" stroke-width="1.2"/></g><g class="tp t1"><path d="M68 66 C82 56 94 62 90 72 C87 78 80 74 83 69" fill="none" stroke="#1F3F8F" stroke-width="3.6" stroke-linecap="round"/></g><g class="tp t2"><path d="M288 66 C302 56 314 62 310 72 C307 78 300 74 303 69" fill="none" stroke="#1F3F8F" stroke-width="3.6" stroke-linecap="round"/></g><g class="tp t3"><path d="M508 66 C522 56 534 62 530 72 C527 78 520 74 523 69" fill="none" stroke="#1F3F8F" stroke-width="3.6" stroke-linecap="round"/></g><g class="tp t4"><path d="M728 66 C742 56 754 62 750 72 C747 78 740 74 743 69" fill="none" stroke="#1F3F8F" stroke-width="3.6" stroke-linecap="round"/></g><g class="kn k1"><circle class="ring" cx="60" cy="70" r="13"/><circle class="dot" cx="60" cy="70" r="11"/></g><g class="kn k2"><circle class="ring" cx="280" cy="70" r="13"/><circle class="dot" cx="280" cy="70" r="11"/></g><g class="kn k3"><circle class="ring" cx="500" cy="70" r="13"/><circle class="dot" cx="500" cy="70" r="11"/></g><g class="kn k4"><circle class="ring" cx="720" cy="70" r="13"/><circle class="dot" cx="720" cy="70" r="11"/></g><g class="kn k5"><circle class="ring" cx="940" cy="70" r="13"/><circle class="dot" cx="940" cy="70" r="11"/></g></svg><div class="labels"></div></div>`;
class Stem extends HTMLElement {
 static observedAttributes=['step'];
 constructor(){
   super();
   const root=this.attachShadow({mode:'open'});
   root.append(template.content.cloneNode(true));
   this.wrap=root.querySelector('.wrap');
   this.labels=names.map((name,i)=>{
     const el=document.createElement('span');
     el.setAttribute('part','label');
     el.style.left=(i*25)+'%';
     el.textContent=name;root.querySelector('.labels').append(el);
     return el;
   });
 }
 connectedCallback(){ this.setAttribute('role','img'); this.show(); }
 attributeChangedCallback(){ if(this.isConnected)this.show() }
 show(){
   const step=Math.max(1,Math.min(5,Number(this.getAttribute('step'))||1));
   this.setAttribute('aria-label',names[step-1]+'，第 '+step+' 步，共 5 步');
   this.labels.forEach((el,i)=>el.toggleAttribute('aria-current',step===i+1));
   if(!this.wrap.classList[1]) {
     this.wrap.className='wrap s'+Math.max(1,step-1);
     this.wrap.getBoundingClientRect();
   }
   this.wrap.className='wrap s'+step;
 }
}
customElements.define('sw-stem',Stem);
