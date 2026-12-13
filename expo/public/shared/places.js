const places = [
  ['gallery','找灵感','/gallery/'],['box','我的百宝箱','/box/'],
  ['make','一起设计','/make/?from=navigation#studio'],['mine','我的作品','/mine/']
];
export function navigation(active) {
  const nav=document.createElement('nav');
  nav.className='sw-places';
  nav.setAttribute('aria-label','主导航');
  nav.innerHTML='<a class="sw-logo" href="/" target="_top" aria-label="返回入口"><img src="/objects/mark-29d.svg" width="32" height="32" alt=""></a>';
  const links=document.createElement('div');
  for(const [id,name,url] of places){
    const a=document.createElement('a');
    a.target='_top';a.href=url;a.textContent=name;
    a.dataset.place=id;
    if(active===id)a.setAttribute('aria-current','page');
    links.append(a);
  }
  nav.append(links);
  return nav;
}
