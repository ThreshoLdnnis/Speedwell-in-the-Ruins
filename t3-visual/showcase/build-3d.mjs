// Self-contained HTML. The combined viewer switches on a local hash; it only
// instantiates the active model. Keep the MIT header of the vendored Three build.
import {readFileSync,writeFileSync} from 'node:fs';
const local = path => new URL(path,import.meta.url);
const read = path => readFileSync(local(path),'utf8');
const ids = ['murmur','amber','woven','toy'];
const pages = new Map(ids.map(id => [id,read(id+'.html')]));
const scriptTag = /<script src="([^"]+)"><\/script>/g;
function build(name,items) {
  const mode = items.length===1 ? 'single' : 'set';
  const scripts = new Set();
  const stills = [];
  for (const id of items) {
    for (const [,src] of pages.get(id).matchAll(scriptTag)) scripts.add(src);
    const png = readFileSync(local('shots/'+id+'-3d.png')).toString('base64');
    stills.push(`<script type="application/octet-stream" id="still-${id}">data:image/png;base64,${png}</script>`);
  }
  // Mount only after all four builder functions and all fallback images exist.
  scripts.delete('murmur/viewer.js');
  const inline = src => '<script>\n'+read(src)+'\n</script>';
  const html = pages.get(items[0])
    .replace('<body ',`<body data-mode="${mode}" `)
    .replace(/<link rel="stylesheet" href="([^"]+)">/,(_,src)=>'<style>\n'+read(src)+'\n</style>')
    .replace(scriptTag,'')
    .replace(/\s*<\/body>/,()=>['',...[...scripts].map(inline),...stills,inline('murmur/viewer.js'),'</body>'].join('\n'));
  if (/<script src=|<link rel="stylesheet"/.test(html)) throw Error('External dependency in '+name);
  const target = name+'-standalone.html';
  writeFileSync(local(target),html);
  console.log(target,Buffer.byteLength(html),'bytes');
}
for (const id of ids) build(id,[id]);
build('showcase',ids);
