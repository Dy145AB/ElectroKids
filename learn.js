// ElectroKids · Aprender · Todos los componentes del Arduino UNO R3
// Las coordenadas (boxes y dot) están en el espacio del dibujo: 1080 × 762.
(() => {
  const W = 1080, H = 762;

  const CATS = {
    brain:  { label: "Cerebro y relojes",            emoji: "🧠", color: "#6c63ff" },
    power:  { label: "Energía",                      emoji: "⚡", color: "#f0a33c" },
    comm:   { label: "Comunicación y programación",  emoji: "🔌", color: "#438de0" },
    pins:   { label: "Pines (las patitas)",          emoji: "📍", color: "#36b98b" },
    lights: { label: "Luces y botón",                emoji: "💡", color: "#ef5d78" },
    body:   { label: "Estructura de la placa",       emoji: "🧱", color: "#7a8699" }
  };

  const ITEMS = [
    // ---------- CEREBRO Y RELOJES ----------
    { id: "mcu", cat: "brain", emoji: "🧠", name: "ATmega328P · el cerebro",
      what: "Es el microcontrolador: un chip que ejecuta, una por una, las instrucciones de tu programa.",
      job: "Lee botones y sensores, decide qué hacer y enciende o apaga luces, motores y más. Trabaja a 16 MHz: ¡16 millones de pasos por segundo!",
      where: "El chip negro y alargado del centro, con 28 patitas. Lleva escrito ATMEGA328P-PU.",
      fact: "Guarda tu programa en 32 KB de memoria flash. Aunque desconectes el Arduino, el programa no se borra.",
      boxes: [[488, 437, 489, 103]], dot: [497, 447] },
    { id: "usbchip", cat: "brain", emoji: "🔁", name: "ATmega16U2 · el traductor USB",
      what: "Un segundo chip, más pequeño, que traduce entre el USB del computador y el cerebro del Arduino.",
      job: "Gracias a él el computador puede enviar tu programa a la placa y recibir los mensajes del Monitor Serie.",
      where: "El chip cuadradito con las letras 16U2 y ATMEL, a la izquierda del centro.",
      fact: "También es un mini-computador completo. ¡Con trucos avanzados puede hacer que tu Arduino se comporte como un teclado!",
      boxes: [[402, 328, 85, 85]], dot: [445, 338] },
    { id: "clocks", cat: "brain", emoji: "⏱️", name: "Cristales de 16 MHz · el reloj",
      what: "Piezas plateadas que vibran 16 millones de veces por segundo y marcan el ritmo de la placa.",
      job: "Cada vibración es un “tic” del reloj. Los chips necesitan ese ritmo para hacer cada tarea justo a tiempo.",
      where: "Los dos bloques plateados pequeños: uno ovalado junto al chip 16U2 y otro más abajo, a la izquierda.",
      fact: "¡Es como un metrónomo que hace 16 000 000 de “tic” cada segundo!",
      boxes: [[514, 335, 34, 62], [339, 435, 64, 34]], dot: [531, 347] },
    { id: "socket", cat: "brain", emoji: "🧲", name: "Zócalo del procesador",
      what: "Una base con 28 huequitos donde encaja el chip ATmega328P.",
      job: "Permite sacar el chip y cambiarlo si se daña, sin necesidad de soldar.",
      where: "El borde negro que rodea al chip grande del centro.",
      fact: "Si alguna vez cambias el chip, hazlo con ayuda de un adulto y con la placa desconectada.",
      boxes: [[475, 417, 515, 20], [475, 538, 515, 20]], dot: [982, 550] },

    // ---------- ENERGÍA ----------
    { id: "dcjack", cat: "power", emoji: "🔌", name: "Conector de energía (jack DC)",
      what: "Una entrada redonda para conectar un adaptador de corriente o una batería.",
      job: "Alimenta el Arduino sin usar el USB. Lo recomendado es entre 7 y 12 voltios.",
      where: "El bloque negro grande, abajo a la izquierda.",
      fact: "El centro del enchufe es el positivo (+). Siempre revisa el voltaje del adaptador antes de conectarlo.",
      boxes: [[18, 558, 204, 132]], dot: [120, 624] },
    { id: "reg5", cat: "power", emoji: "🌡️", name: "Regulador de 5 voltios",
      what: "Un chip de 3 patitas con una aleta de metal que convierte la energía que entra en 5 V estables.",
      job: "El cerebro y los pines trabajan con 5 V. El regulador los protege de recibir demasiada energía.",
      where: "La pieza negra con aleta, junto a los dos condensadores plateados.",
      fact: "La energía que sobra la convierte en calor, así que puede ponerse tibio. ¡Es normal!",
      boxes: [[403, 540, 54, 75]], dot: [430, 562] },
    { id: "diode", cat: "power", emoji: "➡️", name: "Diodo de protección",
      what: "Un componente que deja pasar la corriente en un solo sentido, como una puerta de una sola vía.",
      job: "Si conectas el adaptador al revés, evita que la corriente dañe el Arduino.",
      where: "La pieza negra con una franja plateada, justo debajo del regulador.",
      fact: "El LED es de la misma familia: su nombre es “diodo emisor de luz”.",
      boxes: [[403, 643, 54, 30]], dot: [430, 660] },
    { id: "caps", cat: "power", emoji: "🥫", name: "Condensadores electrolíticos",
      what: "Dos “latitas” plateadas que guardan un poquito de energía, como un tanque de agua pequeño.",
      job: "Suavizan la energía para que no tenga saltos ni ruidos y el cerebro funcione tranquilo.",
      where: "Los dos cilindros plateados de la izquierda, con una mitad oscura que marca el lado negativo.",
      fact: "Tienen polaridad: la franja indica el lado negativo (−). Igual que el LED, ¡no se pueden poner al revés!",
      boxes: [[282, 486, 92, 92], [282, 606, 92, 92]], dot: [328, 592] },
    { id: "fuse", cat: "power", emoji: "🛡️", name: "Fusible reseteable",
      what: "Un guardián que protege el puerto USB de tu computador.",
      job: "Si pasa demasiada corriente (más de 500 mA), se calienta y corta el paso. Cuando se enfría, vuelve a funcionar solo.",
      where: "El rectángulo color crema que está junto al conector USB.",
      fact: "Por eso se llama “reseteable”: no hay que cambiarlo después de salvarte de un problema.",
      boxes: [[271, 319, 50, 30]], dot: [296, 333] },
    { id: "smd", cat: "power", emoji: "🔬", name: "Resistencias y condensadores diminutos (SMD)",
      what: "Rectangulitos más pequeños que un grano de arroz. SMD significa “montados sobre la superficie”.",
      job: "Las resistencias limitan la corriente y los condensadores filtran la energía. Hay decenas repartidos por toda la placa.",
      where: "Los rectángulos oscuros y color crema esparcidos por la placa, sobre todo cerca del chip grande.",
      fact: "Son tan pequeños que las máquinas de la fábrica los colocan solas.",
      boxes: [[688, 390, 224, 18], [499, 306, 100, 24], [503, 578, 108, 16], [626, 603, 72, 24], [942, 590, 50, 16], [271, 358, 56, 46]], dot: [800, 398] },
    { id: "reg33", cat: "power", emoji: "🔋", name: "Regulador de 3,3 voltios",
      what: "Otro regulador, más pequeñito, que prepara 3,3 V para sensores y módulos que no soportan 5 V.",
      job: "Alimenta el pin de 3,3 V. Entrega poca corriente, así que sirve para sensores pequeños.",
      where: "En la placa real es una pieza diminuta de 5 patitas. En este dibujo no se distingue.",
      fact: "Muchos módulos modernos usan 3,3 V. ¡Revisa siempre cuánto voltaje aguanta cada pieza!",
      boxes: [], dot: null },
    { id: "selector", cat: "power", emoji: "🔀", name: "Selector automático de energía",
      what: "Un mini circuito (un amplificador y un transistor) que escoge de dónde viene la energía.",
      job: "Si conectas el adaptador al jack usa esa energía; si no, usa la del USB. Lo hace solito.",
      where: "Está escondido entre las piezas diminutas de la placa; no se distingue en el dibujo.",
      fact: "Puedes tener USB y adaptador conectados a la vez sin que se peleen.",
      boxes: [], dot: null },

    // ---------- COMUNICACIÓN Y PROGRAMACIÓN ----------
    { id: "usb", cat: "comm", emoji: "🔌", name: "Puerto USB tipo B",
      what: "El conector cuadrado de metal donde enchufas el cable USB.",
      job: "Hace tres cosas: carga tus programas, envía y recibe mensajes del computador y da 5 V de energía.",
      where: "La caja plateada de arriba a la izquierda.",
      fact: "Es el mismo tipo de conector que usan muchas impresoras.",
      boxes: [[18, 135, 235, 175]], dot: [135, 222] },
    { id: "icsp2", cat: "comm", emoji: "🧰", name: "Conector ICSP2 (para el chip USB)",
      what: "Seis pines (2 × 3) para programar directamente el chip ATmega16U2.",
      job: "Lo usan personas avanzadas para cambiar el programa interno del chip USB.",
      where: "Los seis pines dorados bajo el botón RESET, con la palabra ICSP2.",
      fact: "ICSP significa “programación serie dentro del circuito”: se programa el chip sin sacarlo de la placa.",
      boxes: [[370, 166, 75, 110]], dot: [440, 176] },
    { id: "icsp", cat: "comm", emoji: "🧰", name: "Conector ICSP (para el cerebro)",
      what: "Seis pines (2 × 3) conectados directamente al ATmega328P.",
      job: "Sirve para programar el cerebro sin usar el USB, o para instalarle el “bootloader” (su programa de arranque). También reúne pines de comunicación SPI.",
      where: "Al lado derecho de la placa, con la palabra ICSP escrita debajo.",
      fact: "Es el “camino secreto” para programar el chip principal cuando el USB no se puede usar.",
      boxes: [[934, 290, 75, 110]], dot: [1003, 300] },
    { id: "txrx", cat: "comm", emoji: "📡", name: "Pines 0 (RX) y 1 (TX)",
      what: "Pines de comunicación serie: RX recibe datos y TX los transmite.",
      job: "Hablan con el computador por USB, o con otros aparatos como módulos Bluetooth o GPS.",
      where: "Los dos últimos pines de la fila de arriba a la derecha, marcados TX→1 y RX←0.",
      fact: "TX = “Transmitir” (hablar) y RX = “Recibir” (escuchar). ¡Lo que uno habla, el otro lo escucha!",
      boxes: [[974, 25, 73, 37]], dot: [1010, 10] },
    { id: "i2c", cat: "comm", emoji: "🧵", name: "Pines SDA y SCL (I²C)",
      what: "Dos pines para comunicación I²C: SDA lleva los datos y SCL lleva el reloj.",
      job: "Con solo dos cables puedes conectar muchos sensores y pantallitas al mismo tiempo.",
      where: "Los dos primeros pines de la fila de arriba a la izquierda, con las letras SCL y SDA.",
      fact: "Los mismos pines también están en A4 (SDA) y A5 (SCL).",
      boxes: [[384, 25, 72, 37]], dot: [420, 10] },

    // ---------- PINES ----------
    { id: "digital", cat: "pins", emoji: "🔢", name: "Pines digitales 0 a 13",
      what: "14 pines que pueden ser entradas o salidas con solo dos valores: encendido (HIGH, 5 V) o apagado (LOW, 0 V).",
      job: "Enciende LEDs, lee botones y controla zumbadores con pinMode(), digitalWrite() y digitalRead().",
      where: "Las dos filas de arriba, numeradas del 0 al 13 bajo el título DIGITAL.",
      fact: "El pin 13 está conectado al LED L de la placa. Por eso el ejemplo “Blink” funciona sin conectar nada.",
      boxes: [[527, 25, 214, 37], [761, 25, 286, 37]], dot: [630, 10] },
    { id: "pwm", cat: "pins", emoji: "🌗", name: "Pines PWM (~)",
      what: "Seis pines marcados con ~ (3, 5, 6, 9, 10 y 11) que imitan voltajes intermedios.",
      job: "Se encienden y apagan rapidísimo. Con analogWrite(pin, 0 a 255) regulas el brillo de un LED o la velocidad de un motor.",
      where: "Los pines digitales que tienen el símbolo ~ delante del número.",
      fact: "Como parpadean tan rápido, tus ojos ven una luz “a medias”, como si tuviera un regulador.",
      boxes: [[598, 25, 108, 37], [798, 25, 72, 37], [904, 25, 36, 37]], dot: [834, 10] },
    { id: "analog", cat: "pins", emoji: "🎚️", name: "Pines analógicos A0 a A5",
      what: "Seis entradas que miden un voltaje entre 0 y 5 V y lo convierten en un número de 0 a 1023.",
      job: "Sirven para leer sensores de luz, temperatura o un potenciómetro con analogRead().",
      where: "La tira de abajo a la derecha, bajo el título ANALOG IN.",
      fact: "Cada pin analógico también puede trabajar como pin digital.",
      boxes: [[761, 700, 215, 38]], dot: [868, 752] },
    { id: "power5", cat: "pins", emoji: "🔋", name: "Pines de 5V y 3,3V",
      what: "Salidas de energía: una de 5 voltios y otra de 3,3 voltios.",
      job: "Alimentan sensores, LEDs y módulos que conectes a la protoboard.",
      where: "En la tira de abajo a la izquierda (POWER), con las etiquetas 3.3V y 5V.",
      fact: "¡Cuidado! Algunos módulos de 3,3 V se dañan si les das 5 V. Lee siempre su ficha.",
      boxes: [[548, 700, 72, 38]], dot: [584, 752] },
    { id: "gnd", cat: "pins", emoji: "⏚", name: "Pines GND (tierra)",
      what: "GND significa “tierra”: es el punto de 0 voltios y el camino de regreso de la corriente.",
      job: "Todos los componentes de un circuito deben compartir el mismo GND para poder funcionar juntos.",
      where: "Hay tres: uno arriba, junto a AREF, y dos abajo en la tira POWER.",
      fact: "Los tres GND están conectados entre sí por dentro: da igual cuál uses.",
      boxes: [[491, 25, 36, 37], [620, 700, 72, 38]], dot: [656, 752] },
    { id: "vin", cat: "pins", emoji: "🔼", name: "Pin VIN",
      what: "VIN significa “Voltage IN” (voltaje de entrada).",
      job: "Puedes alimentar el Arduino por aquí con 7 a 12 V. Si usas el jack, también puedes sacar esa energía desde este pin.",
      where: "El último pin de la tira POWER, a la derecha.",
      fact: "No superes los 12 V para cuidar al regulador de 5 voltios.",
      boxes: [[691, 700, 36, 38]], dot: [709, 752] },
    { id: "resetpin", cat: "pins", emoji: "🔄", name: "Pines RESET e IOREF",
      what: "RESET reinicia el Arduino cuando lo conectas a GND. IOREF informa a las tarjetas de expansión (shields) con qué voltaje trabaja la placa.",
      job: "RESET funciona igual que el botón rojo. IOREF ayuda a que las shields se adapten solas al voltaje.",
      where: "Son los pines IOREF y RESET de la tira POWER. Antes de ellos hay un pin sin conexión.",
      fact: "El primer pin de la tira POWER no hace nada: está reservado para el futuro.",
      boxes: [[477, 700, 72, 38]], dot: [512, 752] },
    { id: "aref", cat: "pins", emoji: "📏", name: "Pin AREF",
      what: "AREF significa “referencia analógica”.",
      job: "Le dice al Arduino cuál es el voltaje máximo que debe medir con los pines analógicos (normalmente 5 V).",
      where: "El tercer pin de la fila de arriba a la izquierda, con la etiqueta AREF.",
      fact: "Es de uso avanzado: si no lo tocas, todo funciona perfectamente.",
      boxes: [[456, 25, 36, 37]], dot: [474, 10] },
    { id: "headers", cat: "pins", emoji: "🕳️", name: "Tiras de conexión (headers)",
      what: "Las cuatro tiras negras con huequitos hembra, que sostienen los contactos dorados.",
      job: "Ahí insertas los cables jumper o las tarjetas de expansión (shields). ¡Son las “puertas” de tu Arduino!",
      where: "Dos tiras arriba y dos abajo, a lo largo de los bordes de la placa.",
      fact: "Su separación es de 2,54 mm: la misma de las protoboards, por eso encajan los cables.",
      boxes: [[384, 25, 357, 37], [761, 25, 286, 37], [441, 700, 286, 38], [761, 700, 215, 38]], dot: [744, 719] },

    // ---------- LUCES Y BOTÓN ----------
    { id: "resetbtn", cat: "lights", emoji: "🔴", name: "Botón RESET",
      what: "El botón pequeño con tapa negra. Al presionarlo, el Arduino reinicia el programa desde el principio.",
      job: "Útil cuando algo no responde o quieres volver a empezar tu programa.",
      where: "Arriba a la izquierda, con la palabra RESET debajo.",
      fact: "Es lo mismo que unir el pin RESET con GND por un instante.",
      boxes: [[155, 32, 90, 90]], dot: [235, 40] },
    { id: "ledon", cat: "lights", emoji: "🟢", name: "LED ON (verde)",
      what: "Una lucecita que indica que la placa tiene energía.",
      job: "Si está encendida, ¡tu Arduino está vivo! Si no enciende, revisa el cable o el puerto USB.",
      where: "El cuarto LED de la columna del centro, con la palabra ON.",
      fact: "Siempre permanece encendida mientras la placa recibe energía.",
      boxes: [[611, 298, 34, 22]], dot: [592, 309] },
    { id: "ledl", cat: "lights", emoji: "🟡", name: "LED L (pin 13)",
      what: "Un LED de prueba conectado al pin digital 13.",
      job: "Lo puedes encender desde tu programa sin conectar nada: es el LED que parpadea en el ejemplo Blink.",
      where: "El primer LED de la columna del centro, con la letra L.",
      fact: "¡Es el mismo que parpadea en el programa de ejemplo del simulador de ElectroKids!",
      boxes: [[611, 166, 34, 22]], dot: [592, 177] },
    { id: "ledtxrx", cat: "lights", emoji: "✨", name: "LEDs TX y RX",
      what: "Dos lucecitas que parpadean cuando el Arduino envía (TX) o recibe (RX) datos por USB.",
      job: "Te avisan cuando hay conversación entre el computador y la placa.",
      where: "El segundo y el tercer LED de la columna del centro.",
      fact: "Parpadean rapidísimo cuando subes un programa nuevo a la placa.",
      boxes: [[611, 206, 34, 22], [611, 246, 34, 22]], dot: [592, 236] },

    // ---------- ESTRUCTURA ----------
    { id: "holes", cat: "body", emoji: "🔩", name: "Agujeros de montaje",
      what: "Cuatro agujeros con aro metálico para atornillar la placa.",
      job: "Permiten fijar el Arduino a una caja o a una base para que no se mueva ni toque cables sueltos.",
      where: "Cerca de las cuatro esquinas de la placa.",
      fact: "Así los proyectos terminados no se desarman cuando los mueves.",
      boxes: [[292, 18, 50, 50], [1003, 232, 50, 50], [1003, 623, 50, 50], [275, 695, 50, 50]], dot: [317, 43] },
    { id: "silk", cat: "body", emoji: "🖋️", name: "Serigrafía y logo",
      what: "Las letras y dibujos blancos impresos sobre la placa: nombres de pines, la palabra UNO y el logo de Arduino.",
      job: "Son tu mapa: te dicen qué es cada pin y cada pieza.",
      where: "Por toda la placa. El logo grande está en la parte superior derecha.",
      fact: "El logo muestra un − y un + dentro de un símbolo de infinito, como los polos de una batería.",
      boxes: [[690, 155, 225, 195]], dot: [700, 165] },
    { id: "pcb", cat: "body", emoji: "🟦", name: "Placa de circuito impreso (PCB)",
      what: "La base turquesa de fibra de vidrio con “caminos” de cobre llamados pistas.",
      job: "Es el esqueleto y el cableado de la placa: las pistas unen cada pieza con las demás sin cables sueltos.",
      where: "Es toda la placa. Las líneas más claras que se ven son las pistas de cobre.",
      fact: "PCB viene del inglés “Printed Circuit Board”: placa de circuito impreso.",
      boxes: [[104, 6, 962, 750]], dot: [1040, 730] }
  ];

  const $ = id => document.getElementById(id);
  const pct = (v, total) => (v / total * 100).toFixed(3) + "%";
  let current = null;
  const explored = new Set();
  const STORE = "electrokids_arduino_explored";

  try { JSON.parse(localStorage.getItem(STORE) || "[]").forEach(id => explored.add(id)); } catch (e) {}
  function saveExplored() { try { localStorage.setItem(STORE, JSON.stringify([...explored])); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  // Copia del dibujo del Arduino del simulador, con ids propios para no chocar con el original.
  function cloneBoardSvg() {
    const src = document.querySelector(".uno-art");
    if (!src) return null;
    const svg = src.cloneNode(true);
    ["class", "width", "height", "style", "aria-hidden"].forEach(a => svg.removeAttribute(a));
    svg.setAttribute("class", "ard-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Dibujo del Arduino UNO R3 visto desde arriba");
    const ids = new Set();
    svg.querySelectorAll("[id]").forEach(el => { ids.add(el.id); el.id = "learn-" + el.id; });
    svg.querySelectorAll("*").forEach(el => {
      ["fill", "stroke", "filter", "style", "clip-path", "mask"].forEach(attr => {
        const v = el.getAttribute(attr);
        if (v && v.includes("url(#")) el.setAttribute(attr, v.replace(/url\(#([^)]+)\)/g, (m, id) => ids.has(id) ? `url(#learn-${id})` : m));
      });
    });
    return svg;
  }

  function buildStage() {
    const stage = $("ardStage");
    stage.innerHTML = "";
    const svg = cloneBoardSvg();
    if (svg) stage.appendChild(svg);
    const hl = document.createElement("div"); hl.className = "ard-hl-layer"; hl.id = "ardHl"; stage.appendChild(hl);
    ITEMS.forEach((it, i) => {
      if (!it.dot) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "ard-dot"; b.dataset.id = it.id;
      b.style.left = pct(it.dot[0], W); b.style.top = pct(it.dot[1], H);
      b.textContent = i + 1;
      b.setAttribute("aria-label", `${i + 1}. ${it.name}`);
      b.title = it.name;
      b.addEventListener("click", () => select(it.id));
      stage.appendChild(b);
    });
  }

  function categoryChip(cat) { const c = CATS[cat]; return `<span class="ard-chip" style="--c:${c.color}">${c.emoji} ${c.label}</span>`; }

  function renderDetail() {
    const box = $("ardDetail");
    if (!current) {
      box.innerHTML = `<div class="ard-welcome"><div class="ard-welcome-emoji">👆</div><h3>¡Explora tu Arduino!</h3>
        <p>Toca un número sobre la placa para descubrir qué hace cada componente.</p>
        <p class="ard-welcome-count">Hay <b>${ITEMS.length}</b> componentes por conocer.</p>
        <button type="button" class="button button-primary" id="ardStart">▶ Empezar el recorrido</button></div>`;
      $("ardStart").addEventListener("click", () => select(ITEMS[0].id));
      return;
    }
    const i = ITEMS.findIndex(x => x.id === current), it = ITEMS[i], c = CATS[it.cat];
    box.innerHTML = `
      <div class="ard-detail-head" style="--c:${c.color}">
        <div class="ard-detail-emoji">${it.emoji}</div>
        <div><span class="ard-num">Componente ${i + 1} de ${ITEMS.length}</span><h3>${esc(it.name)}</h3>${categoryChip(it.cat)}</div>
      </div>
      <dl class="ard-facts">
        <div><dt>🔎 ¿Qué es?</dt><dd>${esc(it.what)}</dd></div>
        <div><dt>🛠️ ¿Para qué sirve?</dt><dd>${esc(it.job)}</dd></div>
        <div><dt>📍 ¿Dónde está?</dt><dd>${esc(it.where)}</dd></div>
        <div class="ard-fact"><dt>⭐ ¿Sabías que…?</dt><dd>${esc(it.fact)}</dd></div>
      </dl>
      ${it.dot ? "" : `<p class="ard-hidden-note">🔍 Este componente existe en la placa real, pero es demasiado pequeño para verse en el dibujo.</p>`}
      <div class="ard-nav"><button type="button" class="button button-outline" id="ardPrev">◀ Anterior</button><button type="button" class="button button-primary" id="ardNext">Siguiente ▶</button></div>`;
    $("ardPrev").addEventListener("click", () => select(ITEMS[(i - 1 + ITEMS.length) % ITEMS.length].id));
    $("ardNext").addEventListener("click", () => select(ITEMS[(i + 1) % ITEMS.length].id));
  }

  function renderHighlight() {
    const layer = $("ardHl"); layer.innerHTML = "";
    const it = ITEMS.find(x => x.id === current);
    if (!it) return;
    it.boxes.forEach(([x, y, w, h]) => {
      const d = document.createElement("div"); d.className = "ard-hl";
      d.style.left = pct(x, W); d.style.top = pct(y, H); d.style.width = pct(w, W); d.style.height = pct(h, H);
      layer.appendChild(d);
    });
  }

  function updateDots() {
    document.querySelectorAll(".ard-dot").forEach(d => {
      const it = ITEMS.find(x => x.id === d.dataset.id);
      d.classList.toggle("selected", d.dataset.id === current);
      d.classList.toggle("done", explored.has(d.dataset.id));
    });
    const n = explored.size, total = ITEMS.length;
    $("ardProgressFill").style.width = (n / total * 100) + "%";
    $("ardProgressText").textContent = n >= total
      ? "🏆 ¡Felicidades! Conoces los " + total + " componentes de tu Arduino."
      : `Has explorado ${n} de ${total} componentes`;
  }

  function select(id, scroll) {
    current = id; explored.add(id); saveExplored();
    renderDetail(); renderHighlight(); updateDots();
    if (scroll) $("ardExplorer").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function init() {
    if (!$("ardStage")) return;
    buildStage(); renderDetail(); updateDots();
    $("ardResetProgress").addEventListener("click", () => { explored.clear(); saveExplored(); updateDots(); toastMsg("Progreso reiniciado."); });
    document.querySelectorAll("[data-jump]").forEach(b => b.addEventListener("click", () => {
      const t = $(b.dataset.jump); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }
  function toastMsg(m) { if (window.EKApp) window.EKApp.toast(m); }

  window.EKLearn = { items: ITEMS, select };
  document.addEventListener("DOMContentLoaded", init);
})();
