const lab = (() => {
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pages = ['stage-3d.html','ruins-bloom.html','editorial-interactive.html'];
  const labels = ['拆解舞台','废墟剧场','共创特刊'];
  const active = document.body.dataset.page;
  const petals = [0,90,180,270].map(angle =>
    `<ellipse cx="18" cy="9.8" rx="7.8" ry="9.4" transform="rotate(${angle} 18 18)"/>`).join('');
  $('header').innerHTML = `
    <a class="brand" href="index.html" aria-label="废墟里的婆婆纳 · 总览">
      <svg viewBox="0 0 36 36">${petals}<circle cx="18" cy="18" r="3" fill="#fff8ce"/></svg>
      <span>废墟里的婆婆纳</span>
    </a>
    ${active ? '<nav aria-label="切换展台">' + pages.map((url,i) =>
      `<a href="${url}" aria-label="${labels[i]}" ${+active===i?'aria-current="page"':''}><i>${'ABC'[i]}</i>${labels[i]}</a>`
    ).join('') + '</nav>' : '<div class="eyebrow">Speedwell in the Ruins</div>'}
    <div class="tools">
      <button class="sound" aria-label="机关音效" aria-pressed="true">
        <svg viewBox="0 0 22 22"><path d="M2 1v20 M6.5 1v20 M11 1v20 M15.5 1v20 M20 1v20" stroke-dasharray="5 15" stroke-dashoffset="-7.5"/>
        <g stroke-width="2"><path d="M6.5 4v14 M11 2v18 M15.5 6v10"/></g></svg><span>音效开</span>
      </button>
      <button id="full" aria-label="切换全屏"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></button>
    </div>`;
  $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('input,textarea') || e.repeat) return;
    if (/^[123]$/.test(e.key)) location.href = pages[+e.key-1]+(enabled?'':'?sound=off');
  });

  let audio, last = -Infinity;
  let enabled = new URLSearchParams(location.search).get('sound') !== 'off';
  function sound(freq=640, duration=.065, delay=0) {
    if (!enabled || !navigator.userActivation.hasBeenActive) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const t=audio.currentTime+delay;
    if (!delay && t-last<.035) return;
    if (!delay) last=t;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type=duration<.1?'triangle':'sine';
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(freq*(duration < .1 ? .28 : .985),t+duration);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.085,t+.004);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t); osc.stop(t+duration+.01);
  }
  function updateSound(){
    $('.sound').setAttribute('aria-pressed',enabled);
    $('.sound span').textContent=enabled?'音效开':'音效关';
    document.querySelectorAll('a[href]').forEach(a=>{
      a.search=enabled?'':'?sound=off';
    });
  }
  $('.sound').onclick=()=>{
    enabled=!enabled;
    if (!enabled && audio) audio.suspend();
    updateSound(); sound();
  };
  updateSound();
  return {$,reduced,sound};
})();
