// Capture two real, reduced-motion WebGL views at the endpoints of the slider.
// Run with a local preview and Playwright available. No raster references are used.
const {chromium} = require('playwright');
const {join} = require('node:path');
const base = process.argv[2] || 'http://127.0.0.1:4876/';
const ids = ['murmur','amber','woven','toy'];

async function render(browser,id) {
  const page = await browser.newPage({
    viewport:{width:1500,height:900},deviceScaleFactor:2,reducedMotion:'reduce'
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const pageUrl = new URL(id+'.html',base).href;
  const comparison = new URL('_compare.html',base).href;
  await page.route(comparison, route => route.fulfill({
    contentType:'text/html; charset=utf-8',
    body:`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
      body{display:grid;grid-template-columns:36% 64%;margin:0}
      iframe{border:none;width:100%;height:100vh}
      iframe+iframe{box-shadow:0 0 0 1px #dce3ef}
    </style><iframe name="closed" src="${pageUrl}"></iframe><iframe name="opened" src="${pageUrl}"></iframe></html>`
  }));
  await page.goto(comparison);
  for (const side of ['closed','opened']) {
    const frame = page.frame({name:side});
    await frame.waitForSelector('.part',{timeout:8000});
    await frame.addStyleTag({content:`
      main { min-height:0 }
      main :is(nav,.tools,footer) {display:none}
      #stage,#labels {top:26px;bottom:26px}
      ${side==='closed' ? `
        main header {top:56px;left:45px}
        main h1 {font-size:62px}
        main header p {font-size:20px;margin-top:7px}
        main #stage {top:151px;bottom:132px}
        main .legend {bottom:85px;left:45px;font-size:18px;gap:30px}
        main .legend span {gap:9px}
        main .note {left:45px;bottom:44px;font-size:15px;text-align:left}
      ` : `
        main :is(.title,.legend,.note) {display:none}
        main #labels {left:187px;right:187px}
        main .part strong {font-size:26px}
        main .part small {font-size:15px;line-height:1.55}
      `}`});
    await frame.evaluate(async expanded => {
      document.querySelector(expanded?'#apart':'#tags').click();
      if (!expanded) document.querySelector('.legend').hidden = false;
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if (document.querySelector('#spread').value!==(expanded?'100':'0')) throw Error('Wrong endpoint');
    },side==='opened');
  }
  if (errors.length) throw Error(errors.join('\n'));
  await page.screenshot({path:join(__dirname,'shots',id+'-3d.png')});
  console.log('Captured',id);
  await page.close();
}

(async() => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    for (const id of ids) await render(browser,id);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
