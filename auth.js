// Cuentas locales: cada niño entra con nombre + PIN de 4 números y ve solo sus circuitos.
// Nota: viven en este navegador (no son cuentas en internet). Supabase sería el siguiente paso.
(() => {
  const $ = id => document.getElementById(id);
  const AV = ["🦊","🐼","🐙","🦄","🐸","🚀"];
  const U = "electrokids_users", S = "electrokids_session";
  const users = () => { try { return JSON.parse(localStorage.getItem(U) || "[]"); } catch { return []; } };
  const hash = s => { let h = 5381; for (const c of "ek~" + s) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return String(h); };
  const current = () => users().find(u => u.id === localStorage.getItem(S)) || null;
  let mode = "enter", avatar = AV[0];

  function paint() {
    const g = $("authGate"), list = users();
    g.innerHTML = `<div class="auth-card">
      <div class="auth-logo">⚡</div><h1>Electro<span>Kids</span></h1>
      <div class="auth-tabs"><button data-m="enter" class="${mode==="enter"?"on":""}">Entrar</button><button data-m="new" class="${mode==="new"?"on":""}">Crear cuenta</button></div>
      <form id="authForm" autocomplete="off">
        ${mode==="new" ? `<div class="auth-avatars">${AV.map(a=>`<button type="button" data-a="${a}" class="${a===avatar?"on":""}">${a}</button>`).join("")}</div>` : ""}
        <input id="authName" maxlength="20" placeholder="Tu nombre" required value="${mode==="enter"&&list[0]?list[0].name:""}">
        <input id="authPin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="PIN de 4 números" required>
        <p class="auth-err" id="authErr"></p>
        <button class="button button-primary button-large" type="submit">${mode==="enter"?"Entrar":"¡Crear y entrar!"}</button>
      </form></div>`;
    g.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mode = b.dataset.m; paint(); });
    g.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { avatar = b.dataset.a; paint(); });
    $("authForm").onsubmit = e => {
      e.preventDefault();
      const name = $("authName").value.trim(), pin = $("authPin").value, err = $("authErr");
      if (!/^\d{4}$/.test(pin)) { err.textContent = "El PIN son 4 números."; return; }
      const all = users(), found = all.find(u => u.name.toLowerCase() === name.toLowerCase());
      if (mode === "new") {
        if (found) { err.textContent = "Ese nombre ya existe. Prueba otro."; return; }
        const u = { id: "u" + Date.now(), name, avatar, pin: hash(pin) };
        localStorage.setItem(U, JSON.stringify([...all, u])); enter(u);
      } else {
        if (!found) { err.textContent = "No encuentro esa cuenta. ¡Crea una!"; return; }
        if (found.pin !== hash(pin)) { err.textContent = "PIN incorrecto."; return; }
        enter(found);
      }
    };
  }
  function enter(u) {
    localStorage.setItem(S, u.id);
    document.body.classList.remove("ek-locked");
    $("authGate").hidden = true;
    $("userChip").textContent = u.avatar + " " + u.name;
    window.EKApp?.toast("¡Hola, " + u.name + "!");
    window.EKApp?.refreshSaved();
    window.EKLab?.loadStars();
    window.EKApp?.showView("home");
    window.EKApp?.onLogin();
  }
  function showGate() {
    const g = $("authGate");
    if (!window.EKIntroGate?.alreadyDone()) { g.hidden = true; return; }
    if (current()) { g.hidden = true; return; }
    document.body.classList.add("ek-locked");
    g.hidden = false;
    mode = users().length ? "enter" : "new";
    paint();
  }
  function logout() {
    localStorage.removeItem(S); window.EKSimulator?.clear();
    document.body.classList.add("ek-locked"); $("authGate").hidden = false; mode = users().length ? "enter" : "new"; paint();
  }
  window.EKAuth = { current, logout, showGate };
  document.addEventListener("DOMContentLoaded", () => {
    const u = current();
    if (u) { $("authGate").hidden = true; $("userChip").textContent = u.avatar + " " + u.name; }
    else { $("authGate").hidden = true; }
  });
})();
