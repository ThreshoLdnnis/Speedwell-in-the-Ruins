// Draw the same material list as the print sheet without sending the user's
// draft or messages to an image service. All image sources are local.
export async function savePrint(design) {
  const $=selector=>document.querySelector(selector);
  const photo=$('#photo'), sketch=$('#sketch'), mark=$('.seal img');
  const done=$('.stamp img');
  const images=[photo,sketch,mark,done].filter(img=>!img.hidden);
  await Promise.allSettled(images.map(img=>img.decode()));
  await document.fonts.ready;
  const width=1080, left=72, right=width-left;
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  const ink='#191a19', gray='#545960', blue='#1f3f8f';
  const serif='"Source Han Serif SC","Songti SC",serif';
  const sans='"Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  function font(size,weight=400,face=sans) {
    ctx.font=weight+' '+size+'px '+face;
  }
  function text(value,x,y,color=ink) {
    ctx.fillStyle=color;
    ctx.fillText(value,x,y);
  }
  function measure(value) { return ctx.measureText(value).width; }
  function line(y) {
    ctx.fillStyle='#ccd0d3';
    ctx.fillRect(left,y,right-left,2);
  }
  function picture(img,x,y,size) {
    if(!img.complete||!img.naturalWidth)return;
    const scale=size/Math.max(img.naturalWidth,img.naturalHeight);
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
    ctx.drawImage(img,x-w/2,y-h/2,w,h);
  }
  function paragraph(value,x,y,color,leading) {
    let row='';
    for(const ch of value){
      if(row&&(ch==='\n'||measure(row+ch)>right-x)){
        text(row,x,y,color);
        y+=leading;
        row='';
      }
      if(ch!=='\n')row+=ch;
    }
    text(row,x,y,color);
    return y+leading;
  }
  function draw(){
    ctx.fillStyle='white';
    ctx.fillRect(0,0,width,canvas.height);
    picture(mark,left+26,76,52);
    font(34,400,serif);
    text('废墟里的婆婆纳',left+72,88);
    font(32);
    picture(done,right-204,70,87);
    text('DIY 秘方',right-measure('DIY 秘方'),88,blue);
    line(125);
    const pair=!photo.hidden&&!sketch.hidden;
    if(!photo.hidden)picture(photo,pair?335:540,360,pair?475:460);
    if(!sketch.hidden)picture(sketch,pair?775:540,360,pair?365:424);
    font(65,400,serif);
    text(design.name,left,668);
    font(35,400,serif);
    let y=paragraph(design.intro,left,736,ink,54);
    font(29);
    y=paragraph($('#authorship').textContent,left,y+4,gray,43);
    if(design.changes.length){
      font(30);
      y=paragraph(design.changes.join('　'),left,y+6,blue,45);
    }
    line(y+12);
    for(const [heading,selector] of [['#keep','#retained'],['#supplyTitle','#supplies']]){
      const label=$(heading).firstChild.textContent;
      const count=$(heading).querySelector('small').textContent;
      font(41,500,serif);
      text(label,left,y+86,blue);
      font(26);
      text(count,right-measure(count),y+86,gray);
      y+=160;
      for(const row of document.querySelectorAll(selector+' li')){
        ctx.beginPath();
        ctx.arc(left+9,y-10,7,0,Math.PI*2);
        ctx.lineWidth=2;
        ctx.strokeStyle=selector==='#retained'?blue:ink;
        ctx.fillStyle=selector==='#retained'?blue:'white';
        ctx.fill();
        ctx.stroke();
        const name=row.firstChild.textContent;
        font(32);
        text(name,left+38,y);
        const start=left+59+measure(name);
        font(25);
        if(row.querySelector('em'))text(row.querySelector('em').textContent,start,y-1,blue);
        font(30);
        const role=row.querySelector('span').textContent;
        text(role,right-measure(role),y,gray);
        y+=59;
      }
    }
    if(design.aside){
      font(27);
      y=paragraph(design.aside,left,y+3,gray,44);
    }
    line(y+12);
    font(41,500,serif);
    text('先做一件样品',left,y+90,blue);
    y+=164;
    design.steps.forEach((step,i)=>{
      font(33);
      text(String(i+1)+'.',left,y,blue);
      y=paragraph(step,left+60,y,ink,51)+12;
    });
    line(y+8);
    font(29,500);
    text('动手前留意',left,y+69);
    font(28);
    return paragraph(design.note,left,y+120,gray,43)+56;
  }
  // Measure wrapped lines before allocating the final canvas.
  canvas.width=width;
  canvas.height=draw();
  draw();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('PNG export failed');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=design.name+' · DIY 秘方.png';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
