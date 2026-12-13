// 共用外壳：原型控制条（切作品、再看一次）+ 仿对话栏。每个原型页提供 window.renderWork(c, panelEl)
(() => {
  const IMG = (f) => `cases/${f}`;
  window.IMG = IMG;
  const params = new URLSearchParams(location.search);
  let idx = Math.max(0, CASES.findIndex((c) => c.id === params.get("case")));

  document.body.insertAdjacentHTML("afterbegin", `
    <div class="proto-bar">
      <span>换一件作品</span>
      <div class="cases">${CASES.map((c, i) => `<button type="button" data-i="${i}" title="${c.name}"><img src="${IMG(c.img)}" alt="${c.name}"></button>`).join("")}</div>
      <button type="button" class="replay">再看一次</button>
    </div>
    <div class="stage"><div class="chat" id="chat"></div><aside class="work" id="work" aria-label="你的作品"></aside></div>`);

  const chat = document.getElementById("chat");
  const work = document.getElementById("work");

  function show() {
    const c = CASES[idx];
    document.querySelectorAll(".proto-bar .cases button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
    const olds = c.mats.filter((m) => m.old).map((m) => m.short);
    chat.innerHTML = `
      <div class="b me">${c.prompt}</div>
      <div class="b ai">可以。你最想留下${c.item}的哪部分？我先按${olds.join("、")}都留着来做一个${c.to}。</div>
      <div class="b me">好，都留着。</div>
      <div class="b ai">做好了。你的${c.item}，变成了一个${c.to}。</div>
      <div class="ghost" style="width:40%;margin-top:auto"></div>`;
    work.innerHTML = "";
    window.renderWork(c, work);
  }

  document.querySelector(".proto-bar .cases").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    idx = Number(b.dataset.i);
    history.replaceState(null, "", `?case=${CASES[idx].id}`);
    show();
  });
  document.querySelector(".replay").addEventListener("click", show);
  window.addEventListener("load", show);
})();
