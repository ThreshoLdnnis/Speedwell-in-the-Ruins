// Notes use the same revision and material rows as the screen and printout.
export function prepareNote({kind,options:o,original,item}) {
  const lines={
    lamp:o.dial?'一只耳罩朝下，另一只平放在床头。把熟悉的旋钮留在手边，摸黑也好找。':'认出这道弧线了吗？它原来正好绕过头顶，以后就让它托着灯头。',
    accordion:'把两只耳罩当成书的封面和封底。中间夹一张折好的纸，慢慢翻开试试。',
    speaker:'先挑一首听熟了的歌。等小音箱做好，第一首就放它。',
    moss:'先把两个空盆摆一摆。想让它们靠在一起，还是各占窗台的一头？',
    garden:'给苔藓留一条弯弯的小路吧。沿着原来放屏幕的边缘，摆几颗小石子就好。',
    frame:'翻翻相册，挑一张以前舍不得换掉的锁屏照片。先拿它来试试。',
    nightlight:'以前睡前总要看一眼这块屏幕。以后，留一点光，刚好看清床边的拖鞋。',
    clock:'沿着主板上细细的线找一找，看得出原来镜头装在哪儿吗？',
    denim:'把喜欢的照片插进去，露出多少才刚好？先别剪布，试着换几个角度。',
    toy:'先把小机器人摆成你最喜欢的姿势。掉漆的那一面也可以朝前。'
  };
  const old=document.querySelector('#original');
  old.src='/box/objects/'+original+'.webp';
  old.alt=item;
  document.querySelector('#memory').textContent=lines[kind];
  if(kind==='lamp'){
    document.querySelector('#try').textContent='先剪两个纸圆试试';
    document.querySelector('#fit img').src='images/paper-fit.svg';
    document.querySelector('#fit').hidden=false;
  }
}

// Keep the file portable. Only rasterized images are embedded, never raw draft markup.
async function embed(img) {
  await img.decode();
  const canvas=document.createElement('canvas');
  const scale=Math.min(900/Math.max(img.naturalWidth,img.naturalHeight),img.src.startsWith('data:image/svg')?3:1);
  canvas.width=img.naturalWidth*scale;
  canvas.height=img.naturalHeight*scale;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.9);
}
const plain=value=>value.replace(/[\r\n]+/g,' ').replace(/[\\`*_[\]<>!#|~&]/g,'\\$&');
export async function saveNote(design){
  const el=q=>document.querySelector(q);
  const text=q=>plain(el(q).textContent);
  const images=[],lines=['# '+text('#recipe h1'),text('#authorship'),text('#intro')];
  function figure(q,caption){
    const id='fig'+(images.length+1);
    images.push([id,el(q)]);
    lines.push('!['+caption+']['+id+']');
  }
  figure(el('#photo').hidden?'#sketch':'#photo',design.name+'设计示意');
  if(design.changes.length)lines.push(text('#revision'));
  for(const [heading,list] of [['#keep','#retained'],['#supplyTitle','#supplies']]){
    lines.push('## '+el(heading).firstChild.textContent+' · '+text(heading+' small'));
    if(list==='#retained'){
      figure('#original',design.item);
      lines.push(text('#memory'));
    }
    lines.push([...document.querySelectorAll(list+' li')].map(row=>{
      const status=row.querySelector('em');
      return '- **'+plain(row.firstChild.textContent)+'**'+(status?'（'+plain(status.textContent)+'）':'')+'　'+plain(row.querySelector('span').textContent);
    }).join('\n'));
  }
  if(design.aside)lines.push(text('#unused'));
  lines.push('## '+text('#try'));
  if(!el('#fit').hidden)figure('#fit img',el('#fit img').alt);
  lines.push(design.steps.map((s,i)=>(i+1)+'. '+plain(s)).join('\n'),
    '> **动手前留意**　'+plain(design.note),'---','废墟里的婆婆纳');
  for(const [id,img] of images)lines.push('['+id+']: '+await embed(img));
  const file=new Blob([lines.join('\n\n')+'\n'],{type:'text/markdown;charset=utf-8'});
  const link=document.createElement('a');
  link.download=design.name+(design.version?' v'+design.version:'')+'.md';
  link.href=URL.createObjectURL(file);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
