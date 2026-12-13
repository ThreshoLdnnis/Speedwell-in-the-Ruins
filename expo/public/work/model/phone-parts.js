// Rings are open through the middle, including when viewed from the back.
// A separate small radius on the lip keeps the wide handset corners intact.
export function handset(kit) {
  const {V,metal,fabricGeometry,add,block,instances,T,group}=kit;
  const steel=metal(0xd0c7b8,.92,.27);
  const gasket=metal(0x1a1919,.12,.74);
  const matte=metal(0x272729,.56,.36);
  function rim(parent,mat,outer,inner,depth,z,bevel=.012) {
    const profile=[
      [outer,bevel,-depth/2],[outer,0,-depth/2+bevel],[outer,0,depth/2-bevel],
      [outer,bevel,depth/2],[inner,-bevel,depth/2],[inner,0,depth/2-bevel],
      [inner,0,-depth/2+bevel],[inner,-bevel,-depth/2],[outer,bevel,-depth/2]
    ];
    const geo=fabricGeometry(52,profile.length-1,(u,v)=>{
      const i=Math.round(u*52)%52,q=Math.floor(i/13);
      const a=(q+(i%13)/12)*Math.PI/2;
      const [[w,h,r,x=0,y=0],inset,d]=profile[Math.round(v*(profile.length-1))];
      return V((q===0||q===3?1:-1)*(w/2-r)+Math.cos(a)*(r-inset)+x,
        (q<2?1:-1)*(h/2-r)+Math.sin(a)*(r-inset)+y,d);
    });
    return add(parent,geo,mat,0,0,z);
  }
  function shell(parent,color,openBack=false) {
    const body=metal(color||0x434344,.56,.34);
    const outside=[3.28,6.12,.47],inside=[3.07,5.91,.365];
    rim(parent,body,outside,inside,.38,0,.037);
    for(const side of [-1,1])rim(parent,steel,[3.258,6.098,.459],[3.2,6.04,.43],.025,side*.18,.005);
    for(const [y,length] of [[1.51,.31],[.9,.43],[.36,.43]]) {
      block(parent,gasket,[.066,length+.048,.17],[1.625,y,0],.031);
      block(parent,steel,[.069,length,.12],[1.652,y,0],.033);
    }
    block(parent,gasket,[.41,.025,.12],[0,-3.058,0],.01);
    for (const s of [-1,1])for(let i=0;i<6;i++) {
      kit.disk(parent,gasket,.028,.018,-3.06,s*(.45+i*.113),0,12);
    }
    if(openBack) {
      const hole=[.65,1.08,.26,1.03,2.2];
      rim(parent,body,[3.12,5.96,.39],hole,.072,-.145);
      rim(parent,steel,[.72,1.15,.295,1.03,2.2],hole,.1,-.15);
      return;
    }
    const opening=[2.92,4.95,.19];
    rim(parent,body,[3.218,6.058,.439],opening,.069,.17);
    rim(parent,gasket,[3.012,5.042,.236],[2.87,4.9,.165],.051,.141);
    rim(parent,matte,[3.211,6.051,.435],[2.97,5.8,.335],.055,-.164);
    const grille=group(parent,0,2.75,.212);
    block(grille,steel,[.82,.155,.027],[0,0,0],.013);
    block(grille,gasket,[.78,.123,.018],[0,0,.014],.009);
    instances(grille,new T.CylinderGeometry(.011,.011,.008,8),steel,60,(pivot,i)=>{
      pivot.position.set((i%20-9.5)*.036,(Math.floor(i/20)-1)*.034,.024);
      pivot.rotation.x=Math.PI/2;
    });
    for(const [mat,r,z] of [[gasket,.083,.21],[steel,.043,.22],[matte,.034,.234]]) {
      kit.disk(parent,mat,r,.015,2.75,-.72,z).rotation.x=Math.PI/2;
    }
  }
  return {shell,rim,steel,gasket,matte};
}
