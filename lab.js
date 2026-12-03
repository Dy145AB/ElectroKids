// ElectroKids · Laboratorio (simulador)
// Arduino UNO + protoboard YA PUESTOS. El niño arrastra de un agujero a otro para poner cables, LED,
// resistencias e interruptores, y simula el circuito. Mezcla el simulador de Robo-Lab con ElectroKids.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- Geometría ---------- */
  const S = 1.2, AX = 207, AY = 12, BY = 490, VBW = 940, VBH = BY + 462;
  const HX = c => 65 + (c - 1) * 28;
  const ROWS = "abcdefghij";
  const ROWY = { a: 107, b: 129, c: 151, d: 173, e: 195, f: 247, g: 269, h: 291, i: 313, j: 335 };
  const RAILY = [31, 53, 387, 409];               // 0:+ arriba · 1:− arriba · 2:+ abajo · 3:− abajo
  const U = (lx, ly) => ({ x: AX + lx * S, y: AY + ly * S });
  const TOPX = { SCL: 149.34, SDA: 167.11, AREF: 184.89, GND3: 202.67, D13: 220.45, D12: 238.23, D11: 256, D10: 273.78, D9: 291.56, D8: 309.34, D7: 337.78, D6: 355.56, D5: 373.34, D4: 391.12, D3: 408.89, D2: 426.67, D1: 444.45, D0: 462.23 };
  const BOTX = { IOREF: 195.56, RESET: 213.34, "3V3": 231.11, "5V": 248.89, GND1: 266.67, GND2: 284.45, VIN: 302.23, A0: 337.78, A1: 355.56, A2: 373.34, A3: 391.12, A4: 408.89, A5: 426.67 };
  const DIGITAL = ["D13", "D12", "D11", "D10", "D9", "D8", "D7", "D6", "D5", "D4", "D3", "D2"];
  const GNDS = ["GND1", "GND2", "GND3"];
  const TERMS = [...DIGITAL, ...GNDS, "5V", "3V3"];   // puntos donde se puede conectar
  const PWM = ["D11", "D10", "D9", "D6", "D5", "D3"];

  const PINPOS = {};
  Object.entries(TOPX).forEach(([k, x]) => (PINPOS[k] = U(x, 17.78)));
  Object.entries(BOTX).forEach(([k, x]) => (PINPOS[k] = U(x, 355.56)));

  function pos(id) {
    if (PINPOS[id]) return PINPOS[id];
    let m = id.match(/^h(\d+)([a-j])$/);
    if (m) return { x: HX(+m[1]), y: BY + ROWY[m[2]] };
    m = id.match(/^p(\d)_(\d+)$/);
    return { x: HX(+m[2]), y: BY + RAILY[+m[1]] };
  }
  // "net" = grupo de puntos unidos por dentro
  function net(id) {
    let m = id.match(/^h(\d+)([a-j])$/);
    if (m) return (m[2] <= "e" ? "T" : "B") + m[1];
    m = id.match(/^p(\d)_/);
    if (m) return "rail" + m[1];
    if (/^GND/.test(id)) return "GND";
    return id;
  }
  const ALL = [];       // todos los puntos con su posición
  for (let c = 1; c <= 30; c++) {
    for (const r of ROWS) ALL.push("h" + c + r);
    for (let q = 0; q < 4; q++) ALL.push("p" + q + "_" + c);
  }
  Object.keys(PINPOS).forEach(k => ALL.push(k));
  const ALLPOS = ALL.map(id => ({ id, ...pos(id) }));
  const isTerm = id => /^h|^p\d/.test(id) || TERMS.includes(id);

  /* ---------- Textos de ayuda ---------- */
  const PARTES = {
    usb: ["🔌", "Puerto USB", "Es la entrada para el cable del computador. Por ahí el Arduino recibe energía y tus programas."],
    jack: ["🔋", "Entrada de energía", "Aquí se conecta una batería o un adaptador cuando el Arduino trabaja solito, sin computador."],
    reset: ["🔴", "Botón de reinicio", "Si lo presionas, el Arduino empieza su programa otra vez desde el principio."],
    mcu: ["🧠", "Cerebro (el chip)", "Es el chip que piensa. Lee tus instrucciones y las obedece una por una."],
    usbchip: ["🔁", "Traductor USB", "Un chip pequeño que ayuda al computador y al cerebro del Arduino a entenderse."],
    crystal: ["⏱️", "Reloj (cristal)", "Vibra 16 millones de veces por segundo y marca el ritmo del Arduino."],
    caps: ["🛢️", "Condensadores", "Son como pequeños tanques de energía: ayudan a que la electricidad llegue siempre pareja."],
    reg: ["🌡️", "Regulador de voltaje", "Convierte la energía que entra en los 5 voltios que necesita el cerebro."],
    icsp: ["📍", "Conector ICSP", "Otra forma de programar el chip. Nosotros no lo usaremos todavía."],
    ledL: ["💡", "LED L (pin 13)", "Una lucecita que ya viene en la placa y está unida al pin 13. ¡Puedes encenderla sin cables!"],
    ledTX: ["📡", "LED TX", "Parpadea cuando el Arduino ENVÍA información al computador."],
    ledRX: ["📥", "LED RX", "Parpadea cuando el Arduino RECIBE información del computador."],
    ledON: ["🟢", "LED ON", "Si está encendida, ¡el Arduino tiene energía!"],
    wire: ["🧵", "Cable", "Une dos puntos para que la electricidad pase de uno a otro."],
    res: ["〰️", "Resistencia", "Es como un “freno” para la electricidad: deja pasar poquita para que el LED no se queme. Con la herramienta Mano puedes cambiar su valor."],
    led: ["💡", "LED", "Una lucecita con dirección: la pata LARGA (+) mira hacia el pin y la CORTA (−) hacia GND. Con la Mano puedes girarlo."],
    sw: ["🔘", "Interruptor", "Abre o cierra el camino. Cerrado deja pasar la electricidad; abierto la corta. Con la Mano lo abres o cierras."],
    hole: ["🕳️", "Agujero de la protoboard", "Los 5 agujeros de una misma columna (a-e o f-j) están unidos por dentro. ¡Todo lo que pongas ahí queda conectado!"],
    rail: ["⚡", "Riel de energía", "Es una fila larga donde TODOS los agujeros están unidos. Sirve para repartir el + (rojo) o el − (azul) a toda la placa."],
    board: ["🧩", "Protoboard", "Una tabla con agujeros para conectar piezas sin soldar. Algunos agujeros están unidos por dentro."]
  };
  function pinInfo(id) {
    if (/^D\d+$/.test(id)) {
      const n = id.slice(1);
      const extra = PWM.includes(id) ? " Este tiene una ~ : puede dar luz fuerte o suave." : "";
      if (n === "0" || n === "1") return ["📍", "Pin " + n + " (" + (n === "0" ? "RX" : "TX") + ")", "Con estos dos pines el Arduino habla con el computador. Mejor no los uses para tus LED."];
      return ["📍", "Pin digital " + n, "Puede estar encendido (con energía) o apagado (sin energía). Tu programa lo controla." + extra];
    }
    if (/^GND/.test(id)) return ["⬛", "GND (tierra)", "GND es el camino de regreso de la electricidad. Todo circuito debe terminar aquí. Los tres GND son el mismo punto."];
    if (id === "5V") return ["🔴", "Pin 5V", "Da energía fuerte (5 voltios) todo el tiempo. ¡Cuidado! Un LED conectado directo aquí, sin resistencia, se puede quemar."];
    if (id === "3V3") return ["🟠", "Pin 3,3 V", "Da energía un poquito más suave (3,3 voltios) todo el tiempo."];
    if (id === "VIN") return ["🔋", "Pin VIN", "Entrada o salida del voltaje de una batería externa. Por ahora no lo usaremos."];
    if (/^A\d$/.test(id)) return ["🌡️", "Pin analógico " + id, "Sirve para MEDIR cosas, como la luz o el calor. Da números en lugar de solo sí o no."];
    if (id === "RESET") return ["🔄", "Pin RESET", "Si lo conectas a GND, el Arduino se reinicia."];
    if (id === "IOREF") return ["📏", "Pin IOREF", "Le dice a otras tarjetas con qué voltaje trabaja el Arduino."];
    if (id === "AREF") return ["📏", "Pin AREF", "Referencia para medir con los pines analógicos."];
    if (id === "SCL" || id === "SDA") return ["🔗", "Pin " + id, "Sirve para conectar sensores especiales con solo dos cables."];
    return null;
  }
  // Zonas del Arduino que se pueden tocar para aprender (coordenadas del dibujo)
  const HITS = [
    ["usb", -42, 64, 116, 86], ["jack", -42, 276, 100, 64], ["reset", 26, 12, 42, 42],
    ["mcu", 186, 205, 256, 70], ["usbchip", 149, 160, 42, 42], ["crystal", 204, 162, 19, 34],
    ["caps", 87, 237, 50, 110], ["reg", 148, 264, 30, 46], ["icsp", 134, 80, 36, 54], ["icsp", 416, 142, 36, 54],
    ["ledL", 252, 77, 20, 14], ["ledTX", 252, 97, 20, 14], ["ledRX", 252, 117, 20, 14], ["ledON", 252, 143, 20, 14]
  ];

  /* ---------- Estado ---------- */
  let items = [];                     // {k:'wire'|'led'|'res'|'sw', a, b, c, v, closed}
  let tool = { k: "wire", c: "#e53935" };
  let on = {};                        // pin -> encendido por el programa
  let drag = null, pending = null, hl = null, testMode = false, running = false;
  let lastOk = false, litOnce = false, undoStack = [];
  let svg, gStatic, gItems, gHit, gOver;
  const holeEls = {}, hitEls = {}, netMembers = {};
  const OHMS = [220, 470, 1000, 10000];
  const OHM_TXT = v => (v >= 1000 ? v / 1000 + " kΩ" : v + " Ω");
  const BANDS = { 220: ["#c62828", "#c62828", "#6d4c41"], 470: ["#f9a825", "#7b1fa2", "#6d4c41"], 1000: ["#6d4c41", "#212121", "#c62828"], 10000: ["#6d4c41", "#212121", "#ef6c00"] };

  /* ---------- Simulación: busca el camino pin → (resistencia) → LED → GND ---------- */
  function analyze(all) {
    const par = {};
    const f = x => { if (!(x in par)) par[x] = x; return par[x] === x ? x : (par[x] = f(par[x])); };
    const uni = (x, y) => { par[f(x)] = f(y); };
    items.forEach(it => { if (it.k === "wire" || (it.k === "sw" && it.closed)) uni(net(it.a), net(it.b)); });
    const ed = [];                    // [desde, hasta, ohmios, ¿una sola dirección?]
    items.forEach(it => {
      if (it.k === "res") ed.push([f(net(it.a)), f(net(it.b)), it.v || 220, 0]);
      if (it.k === "led") ed.push([f(net(it.a)), f(net(it.b)), 0, 1]);
    });
    const reach = (src, back) => {
      const d = {}; src.forEach(n => { d[n] = 0; });
      for (let g = 0, ch = true; ch && g < 80; g++) {
        ch = false;
        ed.forEach(([x, y, r, one]) => {
          const step = (p, q) => { if (p in d) { const v = d[p] + r; if (!(q in d) || v < d[q]) { d[q] = v; ch = true; } } };
          if (one) back ? step(y, x) : step(x, y); else { step(x, y); step(y, x); }
        });
      }
      return d;
    };
    const hiPins = DIGITAL.filter(d => all || on[d.slice(1)]).map(d => f(d));
    hiPins.push(f("5V"), f("3V3"));
    const A = reach(hiPins, false), G = reach([f("GND")], true);
    const short = hiPins.some(n => n === f("GND"));
    const leds = items.map((c, i) => ({ c, i })).filter(x => x.c.k === "led").map(({ c, i }) => {
      const a = f(net(c.a)), k = f(net(c.b));
      if (a === k) return { i, st: "shorted", b: 0 };
      if (a in A && k in G) {
        const tot = A[a] + G[k];
        if (tot === 0) return { i, st: "burn", b: 0 };
        return { i, st: "on", b: tot <= 330 ? 1 : tot <= 680 ? 0.8 : tot <= 2000 ? 0.55 : tot <= 5000 ? 0.35 : 0.2 };
      }
      if (k in A && a in G) return { i, st: "rev", b: 0 };
      if (a in A) return { i, st: "open", b: 0 };
      return { i, st: "none", b: 0 };
    });
    return { leds, short };
  }

  /* ---------- Dibujo ---------- */
  const el = (name, attrs = {}, parent) => {
    const e = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    if (parent) parent.appendChild(e);
    return e;
  };

  function cloneArt() {
    const src = $(".uno-art");
    if (!src) return "";
    const clone = src.cloneNode(true);
    const ids = new Set();
    clone.querySelectorAll("[id]").forEach(n => { ids.add(n.id); n.id = "lab-" + n.id; });
    clone.querySelectorAll("*").forEach(n => ["fill", "stroke", "filter"].forEach(a => {
      const v = n.getAttribute(a);
      if (v && v.includes("url(#")) n.setAttribute(a, v.replace(/url\(#([^)]+)\)/g, (m, id) => ids.has(id) ? `url(#lab-${id})` : m));
    }));
    return clone.innerHTML;
  }

  function buildStatic() {
    svg.innerHTML = "";
    const defs = el("defs", {}, svg);
    defs.innerHTML = `<filter id="labBlur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="labShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-opacity=".35"/></filter>`;
    // Arduino
    const art = el("g", { transform: `translate(${AX} ${AY}) scale(${S})`, id: "labArt" }, svg);
    art.innerHTML = cloneArt();
    // protoboard
    const b = el("g", { id: "labBoard" }, svg);
    let h = `<rect x="30" y="${BY}" width="880" height="440" rx="16" fill="#fafaf5" stroke="#cfcfc4" stroke-width="2" filter="url(#labShadow)"/><rect x="45" y="${BY + 203}" width="850" height="24" fill="#ecece4"/>`;
    h += `<text x="470" y="${BY + 220}" text-anchor="middle" font-size="11" fill="#b5b5a8" font-weight="800" letter-spacing="3">PROTOBOARD</text>`;
    [[17, "#e53935"], [67, "#1e5bd8"], [373, "#e53935"], [423, "#1e5bd8"]].forEach(([y, c]) => { h += `<line x1="55" x2="885" y1="${BY + y}" y2="${BY + y}" stroke="${c}" stroke-width="3"/>`; });
    [[0, "+"], [1, "−"], [2, "+"], [3, "−"]].forEach(([q, s]) => [42, 898].forEach(x => { h += `<text x="${x}" y="${BY + RAILY[q] + 5}" text-anchor="middle" font-weight="900" font-size="15" fill="${s === "+" ? "#e53935" : "#1e5bd8"}">${s}</text>`; }));
    for (const r of ROWS) [44, 896].forEach(x => { h += `<text x="${x}" y="${BY + ROWY[r] + 4}" text-anchor="middle" font-size="12" fill="#9aa" font-weight="700">${r.toUpperCase()}</text>`; });
    [1, 5, 10, 15, 20, 25, 30].forEach(c => { h += `<text x="${HX(c)}" y="${BY + 93}" text-anchor="middle" font-size="12" fill="#889" font-weight="800">${c}</text><text x="${HX(c)}" y="${BY + 359}" text-anchor="middle" font-size="12" fill="#889" font-weight="800">${c}</text>`; });
    b.innerHTML = h;
    ALL.filter(id => /^h|^p\d/.test(id)).forEach(id => {
      const p = pos(id);
      holeEls[id] = el("rect", { class: "lab-hole", x: p.x - 5.5, y: p.y - 5.5, width: 11, height: 11, rx: 2.5 }, b);
    });
    // zonas del Arduino para aprender
    const parts = el("g", { id: "labParts" }, svg);
    HITS.forEach(([id, x, y, w, hh]) => {
      const p = U(x, y);
      el("rect", { class: "lab-part", "data-id": id, x: p.x, y: p.y, width: w * S, height: hh * S, rx: 5 }, parts);
    });
    gItems = el("g", { id: "labItems" }, svg);
    gHit = el("g", { id: "labHit" }, svg);
    gOver = el("g", { id: "labOver", "pointer-events": "none" }, svg);
    // puntos para tocar
    ALL.forEach(id => {
      const p = pos(id), isBoard = /^h|^p\d/.test(id), term = isTerm(id);
      const t = isBoard ? el("circle", { class: "lab-tz", cx: p.x, cy: p.y, r: 9.5 }, gHit)
        : el("circle", { class: "lab-tz lab-pin" + (term ? "" : " info"), cx: p.x, cy: p.y, r: term ? 10 : 8.5 }, gHit);
      t.setAttribute("data-t", id);
      if (!isBoard) { const tt = el("title", {}, t); tt.textContent = (pinInfo(id) || [0, id])[1]; }
      hitEls[id] = t;
      const n = net(id);
      (netMembers[n] = netMembers[n] || []).push(id);
    });
    svg.setAttribute("viewBox", `0 0 ${VBW} ${VBH}`);
  }

  function legPath(a, b) { return `M${a.x} ${a.y}L${b.x} ${b.y}`; }
  function wirePath(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (Math.abs(dy) > 50 || len > 200) {                        // cable largo: curva suave en S
      const k = Math.min(0.4, 90 / Math.max(1, Math.abs(dy)) * 0.4 + 0.2);
      return `M${a.x} ${a.y}C${a.x} ${a.y + dy * k} ${b.x} ${b.y - dy * k} ${b.x} ${b.y}`;
    }
    const lift = Math.min(34, 10 + len * 0.25);                  // cable corto: arco como un puente
    return `M${a.x} ${a.y}C${a.x} ${a.y - lift} ${b.x} ${b.y - lift} ${b.x} ${b.y}`;
  }

  function draw() {
    const an = analyze(false);
    const byIdx = {}; an.leds.forEach(l => { byIdx[l.i] = l; });
    let h = "";
    // piezas primero, cables encima
    const order = items.map((it, i) => i).sort((x, y) => (items[x].k === "wire") - (items[y].k === "wire"));
    order.forEach(i => {
      const it = items[i], a = pos(it.a), b = pos(it.b);
      if (it.k === "wire") {
        const d = wirePath(a, b);
        h += `<g class="lab-item" data-i="${i}"><path d="${d}" fill="none" stroke="#0003" stroke-width="8" stroke-linecap="round" transform="translate(0 2)"/><path d="${d}" fill="none" stroke="${it.c}" stroke-width="6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="transparent" stroke-width="16" stroke-linecap="round"/></g>`;
        return;
      }
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      let body = `<path d="${legPath(a, b)}" stroke="#8a929b" stroke-width="4" stroke-linecap="round"/>`;
      body += `<g transform="translate(${mx} ${my}) rotate(${ang})">`;
      if (it.k === "res") {
        const bd = BANDS[it.v] || BANDS[220];
        body += `<rect x="-28" y="-11" width="56" height="22" rx="9" fill="#e8c27a" stroke="#8d6e63" stroke-width="2"/><rect x="-16" y="-11" width="6" height="22" fill="${bd[0]}"/><rect x="-5" y="-11" width="6" height="22" fill="${bd[1]}"/><rect x="6" y="-11" width="6" height="22" fill="${bd[2]}"/><rect x="18" y="-11" width="4" height="22" fill="#d4af37"/>`;
      } else if (it.k === "sw") {
        body += `<rect x="-24" y="-12" width="48" height="24" rx="6" fill="#455a64" stroke="#263238" stroke-width="2"/><circle cx="-14" cy="0" r="4" fill="#cfd8dc"/><circle cx="14" cy="0" r="4" fill="#cfd8dc"/>` +
          (it.closed ? `<line x1="-14" y1="0" x2="14" y2="0" stroke="#66bb6a" stroke-width="5" stroke-linecap="round"/>` : `<line x1="-14" y1="0" x2="10" y2="-12" stroke="#ef5350" stroke-width="5" stroke-linecap="round"/>`);
      } else {
        const L = byIdx[i] || { st: "none", b: 0 }, s = L.st;
        const col = s === "burn" ? "#5d4037" : it.c;
        if (s === "on") body += `<circle r="${26 + L.b * 10}" fill="${it.c}" opacity="${0.35 + L.b * 0.4}" filter="url(#labBlur)"/>`;
        body += `<circle r="15" fill="${col}" fill-opacity="${s === "on" ? 0.55 + L.b * 0.45 : s === "burn" ? 1 : 0.5}" stroke="#333" stroke-width="2"/><path d="M-9 -4A10 10 0 0 1 -3 -10" stroke="#fff" stroke-opacity="${s === "on" ? 0.9 : 0.6}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        if (s === "burn") body += `<path d="M-8 -8L8 8M8 -8L-8 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
      }
      body += `</g>`;
      if (it.k === "led") {
        body += `<text x="${a.x + (b.x - a.x) * 0.2}" y="${a.y + (b.y - a.y) * 0.2 - 9}" text-anchor="middle" font-weight="900" font-size="15" fill="#c62828">+</text><text x="${a.x + (b.x - a.x) * 0.8}" y="${a.y + (b.y - a.y) * 0.8 - 9}" text-anchor="middle" font-weight="900" font-size="15" fill="#1e5bd8">−</text>`;
      }
      if (it.k === "res") body += `<text x="${mx}" y="${my + 27}" text-anchor="middle" font-size="11" font-weight="800" fill="#6d4c41" paint-order="stroke" stroke="#fff" stroke-width="3">${OHM_TXT(it.v || 220)}</text>`;
      h += `<g class="lab-item" data-i="${i}">${body}</g>`;
    });
    // luces del Arduino (L, TX, RX, ON)
    const sm = (lx, ly, color, lit, glow) => {
      const p = U(lx, ly);
      return `<rect x="${p.x}" y="${p.y}" width="${16 * S}" height="${10 * S}" rx="2" fill="${lit ? color : "#8c7d3c"}" stroke="${lit ? glow : "#4f4519"}" ${lit ? 'filter="url(#labShadow)"' : ""}/>` +
        (lit ? `<circle cx="${p.x + 8 * S}" cy="${p.y + 5 * S}" r="16" fill="${glow}" opacity=".6" filter="url(#labBlur)"/>` : "");
    };
    h += sm(254, 79, "#ffd83d", !!on[13], "#ffc400") + sm(254, 145, "#3bea80", true, "#1fd96b");
    gItems.innerHTML = h;
    // anillos de selección sobre la capa de arriba
    let o = "";
    if (pending) { const p = pos(pending); o += `<circle cx="${p.x}" cy="${p.y}" r="13" fill="none" stroke="#6258e8" stroke-width="3.5"/>`; }
    if (drag) {
      const a = pos(drag.from);
      o += `<path d="${legPath(a, drag)}" stroke="${tool.k === "wire" ? tool.c : "#6258e8"}" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/>`;
      if (drag.near) { const p = pos(drag.near); o += `<circle cx="${p.x}" cy="${p.y}" r="13" fill="rgba(98,88,232,.18)" stroke="#6258e8" stroke-width="3"/>`; }
    }
    gOver.innerHTML = o;
  }

  function setHighlight(n) {
    if (n === hl) return;
    if (hl && netMembers[hl]) netMembers[hl].forEach(id => { hitEls[id].classList.remove("hl"); holeEls[id]?.classList.remove("hl"); });
    hl = n;
    if (hl && netMembers[hl]) netMembers[hl].forEach(id => { hitEls[id].classList.add("hl"); holeEls[id]?.classList.add("hl"); });
  }

  /* ---------- Mensajes y tarjeta ---------- */
  function say(txt, type = "info", icon) {
    const m = $("#labMsg"); if (!m) return;
    m.className = "lab-msg " + type;
    m.innerHTML = `<span class="lab-msg-ico">${icon || { ok: "🎉", err: "⚠️", info: "💬" }[type] || "💬"}</span><span></span>`;
    m.lastChild.textContent = txt;
  }
  function card(key) {
    const x = Array.isArray(key) ? key : (PARTES[key] || pinInfo(key));
    if (!x) return;
    $("#labCard").innerHTML = `<div class="lab-card-ico">${x[0]}</div><div><h3></h3><p></p></div>`;
    $("#labCard h3").textContent = x[1]; $("#labCard p").textContent = x[2];
  }
  const kindOf = id => /^p\d/.test(id) ? "rail" : /^h\d/.test(id) ? "hole" : id;

  // Revisa el circuito imaginando que todos los pines están encendidos y da pistas amables.
  function review() {
    if (testMode) { on = {}; usedPins().forEach(p => { on[p] = true; }); }
    const { leds, short } = analyze(true), n = leds.length, sts = leds.map(l => l.st);
    let ok = false;
    if (short) say("¡Cortocircuito! Un cable une una fuente de energía directo con GND. La electricidad se salta todo. Quita ese cable.", "err", "💥");
    else if (!items.length) say("Empieza con un cable rojo: arrastra desde el pin 13 hasta un agujero de la protoboard.", "info", "👆");
    else if (!n) say("Muy bien. Ahora elige un color de LED y arrástralo entre dos agujeros.", "info", "💡");
    else if (sts.includes("burn")) say("¡Cuidado! A un LED le falta una resistencia. Sin ella recibe demasiada energía y se podría quemar. Ponla en el camino.", "err");
    else if (sts.includes("rev")) say("¡Casi! Un LED está al revés. La energía debe entrar por la pata LARGA (+). Usa la Mano y toca el LED para girarlo.", "err", "🔄");
    else if (sts.includes("shorted")) say("Las dos patas de un LED están en el mismo grupo de agujeros, así que la luz no se enciende. Cámbialo de columna.", "err");
    else if (sts.includes("open")) say("El LED ya recibe energía. Pero falta el regreso: conecta su otra pata (−) a GND.", "info", "↩️");
    else if (sts.includes("none")) say("Muy bien, sigue. Une un pin digital con tu LED (pasando por una resistencia) y termina en GND.", "info", "👍");
    else if (items.some(i => i.k === "sw" && !i.closed)) { say("¡Circuito listo! Pero el interruptor está abierto. Con la Mano ciérralo y toca ▶ Simular.", "info", "🔘"); ok = true; }
    else { say(n > 1 ? "¡Perfecto! Tus LED funcionan juntos. Toca ▶ Simular." : "¡Circuito perfecto! Toca ▶ Simular.", "ok"); ok = true; }
    if (ok && !lastOk) { confetti(); award("circuit"); }
    lastOk = ok;
  }

  /* ---------- Estrellas, confeti y sonido ---------- */
  const sessionKey = () => "electrokids_stars_" + (localStorage.getItem("electrokids_session") || "anon");
  let stars = { n: 0, got: {} };
  function loadStars() {
    try { stars = Object.assign({ n: 0, got: {} }, JSON.parse(localStorage.getItem(sessionKey()) || "{}")); } catch (e) { stars = { n: 0, got: {} }; }
    showStars();
  }
  function showStars() { const c = $("#starCount"); if (c) c.textContent = stars.n; }
  function award(key) {
    if (stars.got[key]) return;
    stars.got[key] = 1; stars.n++;
    try { localStorage.setItem(sessionKey(), JSON.stringify(stars)); } catch (e) {}
    showStars(); window.EKApp?.toast("⭐ ¡Ganaste una estrella!");
  }
  function confetti() {
    for (let i = 0; i < 24; i++) {
      const s = document.createElement("span"); s.className = "lab-conf";
      s.style.background = ["#ffd600", "#ff7043", "#42a5f5", "#66bb6a", "#ab47bc"][i % 5];
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.6 + "s";
      document.body.appendChild(s); setTimeout(() => s.remove(), 3000);
    }
  }
  let sound = false, actx;
  function beep(high) {
    if (!sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = high ? 660 : 330; g.gain.value = 0.07; o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.1);
    } catch (e) {}
  }

  /* ---------- Herramientas ---------- */
  function selectTool(btn) {
    const k = btn.dataset.k;
    tool = { k, c: btn.dataset.c || (k === "wire" ? tool.c : "#22c55e") };
    if (k === "led") tool.c = btn.dataset.c || "#ef4444";
    if (k === "wire") tool.c = btn.dataset.c || "#e53935";
    pending = null;
    svg.style.touchAction = placing() ? "none" : "pan-x pan-y";   // con la Mano se puede deslizar la placa en el celular
    $$("[data-k]").forEach(x => x.classList.toggle("act", x === btn));
    // al elegir un color también se activa su herramienta
    const msg = {
      hand: "Mano: toca un LED para girarlo, un interruptor para abrirlo o cerrarlo, o una resistencia para cambiar su valor.",
      del: "Borrar: toca la pieza o el cable que quieres quitar.",
      led: "Arrastra el LED empezando por su pata larga (+).",
      res: "Arrastra la resistencia de un agujero a otro.",
      sw: "Arrastra el interruptor de un agujero a otro.",
      wire: "Arrastra el cable de un agujero (o un pin) a otro."
    }[k];
    say(msg, "info", { hand: "✋", del: "🗑️", led: "💡", res: "〰️", sw: "🔘", wire: "🧵" }[k]);
    draw();
  }
  function pushUndo() { undoStack.push(JSON.stringify(items)); if (undoStack.length > 40) undoStack.shift(); }

  /* ---------- Arrastrar con ratón o dedo ---------- */
  const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  function nearest(p, max) {
    let best = null, bd = max;
    for (const q of ALLPOS) { if (!isTerm(q.id)) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q.id; } }
    return best;
  }
  const placing = () => ["wire", "led", "res", "sw"].includes(tool.k);
  function addItem(from, to) {
    pushUndo();
    const it = { k: tool.k, a: from, b: to };
    if (tool.k === "wire" || tool.k === "led") it.c = tool.c;
    if (tool.k === "res") it.v = 220;
    if (tool.k === "sw") it.closed = false;
    items.push(it);
    window.EKBlocks?.syncPins?.();
    review(); draw(); card(it.k);
  }
  function onDown(e) {
    const t = e.target.closest("[data-t]"); let it = e.target.closest("[data-i]"); const part = e.target.closest("[data-id]");
    const p = pt(e);
    if (t && !placing()) {                       // Mano/Borrar: tocar el extremo de una pieza cuenta como tocar la pieza
      let j = -1; items.forEach((x, n) => { if (x.a === t.dataset.t || x.b === t.dataset.t) j = n; });
      if (j >= 0) it = { dataset: { i: j } };
    }
    if (t && !it) {
      const id = t.dataset.t; card(kindOf(id));
      if (placing() && isTerm(id)) {
        e.preventDefault();
        if (pending && pending !== id) { const f = pending; pending = null; addItem(f, id); return; }
        drag = { from: id, x: p.x, y: p.y, near: null, moved: false };
        svg.setPointerCapture?.(e.pointerId);
      }
      draw(); return;
    }
    if (it) {
      const i = +it.dataset.i, x = items[i]; if (!x) return;
      card(x.k);
      if (tool.k === "del") { pushUndo(); items.splice(i, 1); review(); }
      else if (tool.k === "hand") {
        if (x.k === "led") { [x.a, x.b] = [x.b, x.a]; say("¡LED girado! Ahora la pata larga (+) mira hacia el otro lado.", "info", "🔄"); }
        else if (x.k === "sw") { x.closed = !x.closed; say(x.closed ? "Interruptor cerrado: la electricidad puede pasar." : "Interruptor abierto: la electricidad no pasa.", "info", "🔘"); }
        else if (x.k === "res") { x.v = OHMS[(OHMS.indexOf(x.v) + 1) % OHMS.length] || 220; say(`Resistencia de ${OHM_TXT(x.v)}. ${x.v >= 1000 ? "¡Es más fuerte! El LED brilla menos." : "Deja pasar más energía: el LED brilla más."}`, "info", "〰️"); }
        if (x.k !== "wire") { const keep = running; review(); if (keep) say(statusText(), "info"); }
      }
      draw(); return;
    }
    if (part) card(part.dataset.id);
    else card("board");
  }
  function onMove(e) {
    const p = pt(e);
    if (drag) {
      drag.x = p.x; drag.y = p.y; drag.moved = true;
      drag.near = nearest(p, 22); if (drag.near === drag.from) drag.near = null;
      setHighlight(drag.near ? net(drag.near) : null);
      draw(); return;
    }
    const t = e.target.closest && e.target.closest("[data-t]");
    setHighlight(t ? net(t.dataset.t) : null);
  }
  function onUp(e) {
    if (!drag) return;
    const p = pt(e), to = nearest(p, 22), d = drag; drag = null;
    if (to && to !== d.from) { pending = null; addItem(d.from, to); }
    else if (!d.moved || Math.hypot(p.x - pos(d.from).x, p.y - pos(d.from).y) < 14) { pending = d.from; say("Ahora toca el segundo agujero (o pin) para poner la pieza.", "info", "👉"); draw(); }
    else draw();
  }

  /* ---------- Ejemplos ---------- */
  const W = (a, b, c) => ({ k: "wire", a, b, c: c || "#e53935" });
  const R = (a, b, v) => ({ k: "res", a, b, v: v || 220 });
  const L = (a, b, c) => ({ k: "led", a, b, c });
  const sw = (a, b) => ({ k: "sw", a, b, closed: true });
  const EXAMPLES = {
    basic: () => [W("D13", "h5a"), R("h5b", "h8b"), L("h8c", "h12c", "#ef4444"), W("h12a", "GND1", "#212121")],
    switch: () => [W("D13", "h5a"), sw("h5b", "h8b"), R("h8c", "h12c"), L("h12d", "h16d", "#facc15"), W("h16a", "GND1", "#212121")],
    series: () => [W("D13", "h5a"), R("h5b", "h8b"), L("h8c", "h12c", "#22c55e"), L("h12d", "h16d", "#facc15"), W("h16a", "GND1", "#212121")],
    parallel: () => [W("D13", "h5a"), R("h5b", "h8b"), L("h8c", "h11c", "#22c55e"), W("h11a", "GND1", "#212121"), R("h5c", "h14c"), L("h14d", "h17d", "#facc15"), W("h17a", "GND2", "#212121")]
  };
  const EX_TEXT = {
    basic: ["Mi primer LED", "La energía sale del pin 13, pasa por la resistencia, enciende el LED y regresa a GND. ¡Un circuito cerrado!"],
    switch: ["Con interruptor", "El interruptor abre o cierra el camino. Con la Mano, tócalo y mira cómo el LED se apaga y se enciende."],
    series: ["En serie", "Los LED van uno detrás del otro, en un solo camino. Si quitas uno, el otro también se apaga."],
    parallel: ["En paralelo", "Cada LED tiene su propio camino hacia GND. Si quitas uno, el otro sigue encendido."]
  };
  function loadExample(key) {
    pushUndo(); items = EXAMPLES[key](); lastOk = false; stopIfRunning();
    review(); draw();
    card([{ basic: "💡", switch: "🔘", series: "➡️", parallel: "🔀" }[key], EX_TEXT[key][0], EX_TEXT[key][1]]);
    window.EKApp?.toast("Ejemplo cargado: " + EX_TEXT[key][0]);
  }

  /* ---------- Simular ---------- */
  const usedPins = () => [...new Set(items.filter(i => i.k === "wire").flatMap(i => [i.a, i.b]).filter(x => DIGITAL.includes(x)).map(x => +x.slice(1)))];
  function statusText() {
    const lit = analyze(false).leds.filter(l => l.st === "on").length;
    return lit ? `¡${lit === 1 ? "Tu LED está encendido" : "Tus " + lit + " LED están encendidos"}! Mira cómo cambia con el programa.` : "El programa está corriendo, pero ningún LED recibe energía todavía. Revisa el camino hasta GND.";
  }
  function simulate() {
    if (running) { stopSim(); return; }
    if (window.EKBlocks?.hasProgram?.()) { window.EKBlocks.run(); return; }
    // sin programa: modo prueba, enciende los pines que tienen cable
    testMode = true; running = true;
    usedPins().forEach(p => { on[p] = true; });
    setRunning(true); draw();
    say(statusText(), analyze(false).leds.some(l => l.st === "on") ? "ok" : "info", "▶️");
    checkLit();
  }
  function stopSim() { if (window.EKBlocks) window.EKBlocks.stop("Detenido"); else clearPins(); }
  function stopIfRunning() { if (running) stopSim(); }
  function setRunning(r) {
    running = r;
    const b = $("#btnSim"); if (!b) return;
    b.innerHTML = r ? "■ Detener" : "▶ Simular"; b.classList.toggle("stopping", r);
  }
  function checkLit() {
    const st = analyze(false);
    if (st.short) { say("¡Cortocircuito! La electricidad se salta todo. Detén la simulación y quita ese cable.", "err", "💥"); return; }
    if (st.leds.some(l => l.st === "on") && !litOnce) { litOnce = true; confetti(); award("lit"); }
    if (st.leds.some(l => l.st === "burn")) say("¡Un LED se quemó! Le faltaba una resistencia. Ponla en el camino y vuelve a intentar.", "err", "🔥");
  }
  function setPin(p, v) {
    on[p] = v; beep(v);
    if (!running) setRunning(true);
    draw();
    if (v) {
      const lit = analyze(false).leds.some(l => l.st === "on");
      if (lit || p === 13) { if (lit) { checkLit(); } }
      else if (!usedPins().includes(p) && !setPin.warned) { setPin.warned = true; say(`El pin ${p} se enciende, pero no tiene ningún cable. Conéctalo en la protoboard (o usa el pin 13: su luz L está en la placa).`, "info", "💡"); }
    }
  }
  function clearPins() { on = {}; testMode = false; setPin.warned = false; setRunning(false); draw(); }

  /* ---------- Guardar y cargar ---------- */
  function serialize(name = "Mi circuito") { return { name, kind: "lab", items: JSON.parse(JSON.stringify(items)), parts: items.map(i => i.k) }; }
  function load(data) {
    stopIfRunning();
    if (data && Array.isArray(data.items)) { items = JSON.parse(JSON.stringify(data.items)); undoStack = []; lastOk = false; review(); draw(); }
    else { items = []; draw(); window.EKApp?.toast("Ese circuito es de una versión anterior y no se puede abrir."); }
  }
  function clear() { stopIfRunning(); items = []; undoStack = []; pending = null; lastOk = false; draw(); review(); }

  /* ---------- Pantalla ampliada ---------- */
  function setFull(v) {
    const w = $("#labWrap"); if (!w) return;
    w.classList.toggle("is-full", v); document.body.classList.toggle("ek-noscroll", v);
    $("#btnFull").innerHTML = v ? "✕ Salir" : "⤢ Ampliar";
  }

  /* ---------- Inicio ---------- */
  function init() {
    svg = $("#labBoard"); if (!svg) return;
    buildStatic(); draw();
    svg.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", () => { drag = null; draw(); });
    $$("#labBar [data-k]").forEach(b => b.addEventListener("click", () => selectTool(b)));
    $("#btnUndo").addEventListener("click", () => {
      if (!undoStack.length) { say("No hay nada para deshacer.", "info", "↶"); return; }
      items = JSON.parse(undoStack.pop()); pending = null; review(); draw();
    });
    $("#btnClear").addEventListener("click", () => { if (items.length && !confirm("¿Quieres limpiar toda la protoboard?")) return; pushUndo(); items = []; pending = null; lastOk = false; stopIfRunning(); review(); draw(); window.EKApp?.toast("Todo limpio. ¡Empieza de nuevo!"); });
    $("#btnSim").addEventListener("click", simulate);
    $("#btnFull").addEventListener("click", () => setFull(!$("#labWrap").classList.contains("is-full")));
    $("#btnSound").addEventListener("click", e => { sound = !sound; e.currentTarget.innerHTML = sound ? "🔊 Sonido" : "🔇 Sonido"; e.currentTarget.setAttribute("aria-pressed", sound); beep(true); });
    $$("[data-example]").forEach(b => b.addEventListener("click", () => loadExample(b.dataset.example)));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") setFull(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && $("#simulatorView").classList.contains("active") && !/input|textarea|select/i.test(e.target.tagName)) { e.preventDefault(); $("#btnUndo").click(); }
    });
    $("#saveButton")?.addEventListener("click", () => {
      if (!items.length) { window.EKApp?.toast("Arma algo en la protoboard antes de guardar."); return; }
      const name = prompt("¿Qué nombre tendrá tu circuito?", "Mi primer circuito");
      if (name && name.trim()) { window.EKStorage.save(serialize(name.trim())); window.EKApp?.toast("Circuito guardado en este navegador."); window.EKApp?.refreshSaved(); }
    });
    loadStars(); review();
  }

  window.EKLab = { setPin, clearPins, setRunning, loadStars, award, confetti, beep, redraw: draw, usedPins, isRunning: () => running };
  window.EKSimulator = { init, serialize, load, clear, onShow() { draw(); } };
})();
