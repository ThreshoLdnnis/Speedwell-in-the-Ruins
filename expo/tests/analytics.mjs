import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../public/shared/analytics.js', import.meta.url), 'utf8');
function visit(hostname, pathname, embedded = false) {
  const listeners = {}, views = [];
  let script;
  const listen = (name, callback) => { listeners[name] = callback; };
  const document = {
    addEventListener: listen,
    createElement: () => ({dataset: {}}),
    head: {append: node => { script = node; node.onload(); }},
    querySelector: selector => selector === 'iframe.destination' && embedded,
  };
  const window = {addEventListener: listen, umami: {track: build => views.push(build({}).url)}};
  const location = {hostname, origin: 'https://' + hostname, pathname, search: '?page=box', hash: '#private'};
  vm.runInNewContext(code, {document, window, location});
  listeners.DOMContentLoaded?.();
  return {script, views, listeners, setEmbedded: value => { embedded = value; }};
}

test('本机演示不发起采集请求', () => {
  assert.equal(visit('127.0.0.1', '/').script, undefined);
});
test('嵌入目标只记自己的路径，返回首页时补记一次', () => {
  const host = 'speedwell.yaobii.com';
  const home = visit(host, '/', true);
  const box = visit(host, '/box/');
  assert.deepEqual(home.views, []);
  assert.deepEqual(box.views, ['https://speedwell.yaobii.com/box/']);
  assert.equal(box.script.dataset.autoTrack, 'false');
  home.setEmbedded(false);
  home.listeners['boarding-transition']();
  home.listeners.pageshow({persisted: false});
  assert.deepEqual(home.views, ['https://speedwell.yaobii.com/']);
});
