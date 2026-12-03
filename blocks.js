// Programación por bloques para el Arduino UNO. Sin escribir código: se tocan bloques de colores.
(() => {
  const $ = id => document.getElementById(id);
  const PINS = [13,12,11,10,9,8,7,6,5,4,3,2];
  const WAITS = [0.25,0.5,1,2];
  const mk = t => ({ t, pin: 13, s: 1, n: 3, kids: [] });
  const prog = [{ t: "forever", pin: 13, s: 1, n: 3, kids: [
    { ...mk("on") }, { ...mk("wait") }, { ...mk("off") }, { ...mk("wait") }] }];
  const META = {
    on:{ico:"💡",txt:"Encender pin",c:"b-on"}, off:{ico:"🌑",txt:"Apagar pin",c:"b-off"},
    wait:{ico:"⏱️",txt:"Esperar",c:"b-wait"}, repeat:{ico:"🔁",txt:"Repetir",c:"b-loop",box:1},
    forever:{ico:"♾️",txt:"Para siempre",c:"b-loop",box:1} };
  let target = prog[0], runId = 0;

  const sel = (opts, val, fn, suf="") => { const s = document.createElement("select");
    s.innerHTML = opts.map(o => `<option ${o==val?"selected":""}>${o}</option>`).join(""); s.onchange = () => fn(+s.value);
    const w = document.createElement("span"); w.className = "b-field"; w.append(s, suf); return w; };

  function draw(list, host, parent) {
    host.innerHTML = "";
    list.forEach((b, i) => {
      const m = META[b.t], el = document.createElement("div");
      el.className = "block " + m.c + (b === target ? " b-target" : "");
      const head = document.createElement("div"); head.className = "b-head";
      head.innerHTML = `<span>${m.ico} ${m.txt}</span>`;
      if (b.t === "on" || b.t === "off") head.append(sel(PINS, b.pin, v => { b.pin = v; refresh(); }));
      if (b.t === "wait") head.append(sel(WAITS, b.s, v => { b.s = v; refresh(); }, " s"));
      if (b.t === "repeat") head.append(sel([2,3,4,5,10], b.n, v => { b.n = v; refresh(); }, " veces"));
      const tools = document.createElement("span"); tools.className = "b-tools";
      [["↑",-1],["↓",1]].forEach(([l,d]) => { const x = document.createElement("button"); x.textContent = l; x.title = d<0?"Subir":"Bajar";
        x.onclick = e => { e.stopPropagation(); const j = i + d; if (j<0||j>=list.length) return; [list[i],list[j]]=[list[j],list[i]]; refresh(); }; tools.append(x); });
      const del = document.createElement("button"); del.textContent = "✕"; del.title = "Quitar";
      del.onclick = e => { e.stopPropagation(); list.splice(i,1); if (target === b) target = prog[0] || null; refresh(); }; tools.append(del);
      head.append(tools); el.append(head);
      if (m.box) { const inner = document.createElement("div"); inner.className = "b-inner";
        inner.onclick = e => { e.stopPropagation(); target = b; refresh(); };
        draw(b.kids, inner, b); if (!b.kids.length) inner.innerHTML = '<em>Toca un bloque de la izquierda para meterlo aquí</em>'; el.append(inner); }
      host.append(el);
    });
  }

  function code() {
    const pins = new Set(), ind = n => "  ".repeat(n);
    const gen = (list, d) => list.map(b => {
      if (b.t === "on" || b.t === "off") { pins.add(b.pin); return `${ind(d)}digitalWrite(${b.pin}, ${b.t==="on"?"HIGH":"LOW"});`; }
      if (b.t === "wait") return `${ind(d)}delay(${b.s*1000});`;
      if (b.t === "repeat") return `${ind(d)}for (int i = 0; i < ${b.n}; i++) {\n${gen(b.kids,d+1)}\n${ind(d)}}`;
      return gen(b.kids, d);
    }).join("\n");
    const once = prog.filter(b => b.t !== "forever"), loop = prog.filter(b => b.t === "forever");
    const body = gen(loop.flatMap(b => b.kids), 1), start = gen(once, 1);
    return `void setup() {\n${[...pins].sort((a,b)=>a-b).map(p=>`  pinMode(${p}, OUTPUT);`).join("\n")}\n${start}\n}\n\nvoid loop() {\n${body}\n}`;
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function setPin(p, on) { window.EKLab?.setPin(p, on);
    const c = document.querySelector(`[data-chip="${p}"]`) || (() => { const e = document.createElement("span"); e.dataset.chip = p; e.className = "pin-chip"; $("pinChips").append(e); return e; })();
    c.textContent = "Pin " + p; c.classList.toggle("high", on); }
  async function exec(list, id) {
    for (const b of list) {
      if (id !== runId) return;
      if (b.t === "on" || b.t === "off") setPin(b.pin, b.t === "on");
      else if (b.t === "wait") await sleep(b.s * 1000);
      else if (b.t === "repeat") for (let i = 0; i < b.n; i++) await exec(b.kids, id);
      else if (b.t === "forever") { if (!b.kids.length) { await sleep(300); } while (id === runId) { await exec(b.kids, id); await sleep(20); } }
    }
  }
  function stop(msg) { runId++; window.EKLab?.clearPins(); $("pinChips").innerHTML = ""; state(msg || "Detenido"); }
  const hasProgram = () => { const any = l => l.some(b => b.t === "on" || b.t === "off" || (b.kids && any(b.kids))); return any(prog); };
  function run() {
    stop(); const id = runId; state("▶ Funcionando"); window.EKLab?.setRunning(true);
    exec(prog, id).then(() => { if (id === runId) { window.EKLab?.clearPins(); $("pinChips").innerHTML = ""; state("Terminado ✔"); } });
  }
  // Ejemplos listos para tocar
  const B = (t, o = {}) => ({ ...mk(t), ...o });
  const EXAMPLES = {
    slow:  () => [B("forever", { kids: [B("on"), B("wait", { s: 1 }), B("off"), B("wait", { s: 1 })] })],
    fast:  () => [B("forever", { kids: [B("on"), B("wait", { s: 0.25 }), B("off"), B("wait", { s: 0.25 })] })],
    long:  () => [B("forever", { kids: [B("on"), B("wait", { s: 2 }), B("off"), B("wait", { s: 0.5 }), B("on"), B("wait", { s: 0.5 }), B("off"), B("wait", { s: 0.5 })] })],
    five:  () => [B("repeat", { n: 5, kids: [B("on"), B("wait", { s: 0.5 }), B("off"), B("wait", { s: 0.5 })] })],
    alt:   () => [B("forever", { kids: [B("on", { pin: 13 }), B("off", { pin: 12 }), B("wait", { s: 0.5 }), B("off", { pin: 13 }), B("on", { pin: 12 }), B("wait", { s: 0.5 })] })]
  };
  function state(t) { $("arduinoState").textContent = t; }
  function refresh() { draw(prog, $("blockProg"), null); $("blockCode").textContent = code(); }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("blockProg")) return;
    $("blockPalette").innerHTML = ["on","off","wait","repeat","forever"].map(t => `<button class="pal ${META[t].c}" data-t="${t}">${META[t].ico} ${META[t].txt}</button>`).join("");
    $("blockPalette").onclick = e => { const t = e.target.closest("[data-t]")?.dataset.t; if (!t) return;
      const b = mk(t);
      if (t === "forever" || !target) { prog.push(b); } else target.kids.push(b);
      if (META[t].box) target = b; refresh(); };
    $("blockProg").onclick = () => { target = prog[0] || null; refresh(); };
    $("arduinoRun").onclick = run;
    $("blockExample")?.addEventListener("change", e => { const f = EXAMPLES[e.target.value]; if (!f) return; stop(); prog.length = 0; prog.push(...f()); target = prog[0] || null; refresh(); e.target.value = ""; window.EKApp?.toast("Ejemplo cargado. ¡Pulsa Ejecutar!"); });
    $("arduinoStop").onclick = () => stop();
    $("codeToggle").onclick = () => { const p = $("blockCodeWrap"); p.hidden = !p.hidden; $("codeToggle").textContent = p.hidden ? "👀 Ver código" : "🙈 Ocultar código"; };
    refresh();
  });
  window.EKBlocks = { stop, run, hasProgram };
})();
