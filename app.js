(() => {
  const $=id=>document.getElementById(id);
  const views={home:"homeView",learn:"learnView",simulator:"simulatorView",saved:"savedView",tutorial:"tutorialView",library:"libraryView"};
  let toastTimer;
  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2500);}
  function showView(name){
    Object.entries(views).forEach(([key,id])=>$(id).classList.toggle("active",key===name));
    document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
    document.querySelector(".main-nav").classList.remove("open");
    if(name==="saved")refreshSaved();
    if(name==="simulator"&&window.EKSimulator&&window.EKSimulator.onShow)setTimeout(window.EKSimulator.onShow,30);
    if(name!=="simulator"){document.querySelector(".sim-layout")?.classList.remove("is-expanded");document.body.classList.remove("ek-noscroll");const eb=document.getElementById("expandButton");if(eb)eb.textContent="⤢ Ampliar";}
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function refreshSaved(){
    const all=window.EKStorage.getAll(),grid=$("savedGrid");$("savedCount").textContent=`${all.length} ${all.length===1?"circuito guardado":"circuitos guardados"}`;
    grid.innerHTML="";
    if(!all.length){grid.innerHTML='<div class="empty-state"><div>🧩</div><h3>¡Todavía no hay circuitos!</h3><p>Entra al simulador, crea tu primer circuito y guárdalo aquí.</p><button class="button button-primary" data-view="simulator">Crear mi circuito</button></div>';grid.querySelector("[data-view]")?.addEventListener("click",()=>showView("simulator"));return;}
    all.forEach(item=>{
      const card=document.createElement("article");card.className="saved-card";
      const date=item.updatedAt?new Date(item.updatedAt).toLocaleDateString("es-CO"):"";
      card.innerHTML=`<div class="saved-preview">🤖　💡　〰️</div><h3></h3><p>${(item.parts||[]).length} componentes · ${date}</p><div class="saved-actions"><button class="load-saved">Abrir</button><button class="delete-saved">Eliminar</button></div>`;
      card.querySelector("h3").textContent=item.name||"Mi circuito";
      card.querySelector(".load-saved").addEventListener("click",()=>{window.EKSimulator.load(item);showView("simulator");toast("Circuito cargado.");});
      card.querySelector(".delete-saved").addEventListener("click",()=>{if(confirm("¿Eliminar este circuito guardado?")){window.EKStorage.remove(item.id);refreshSaved();toast("Circuito eliminado.");}});
      grid.appendChild(card);
    });
  }
  function openModal(content){$("modalContent").innerHTML=content;$("modalBackdrop").hidden=false;}
  function closeModal(){$("modalBackdrop").hidden=true;}
  function accountModal(){
    openModal(`<h2 id="modalTitle">¡Hola, inventor!</h2><p>En esta primera versión puedes entrar con un nombre para identificar tu sesión en esta página.</p><form class="modal-form" id="guestForm"><label>¿Cómo te llamas?<input id="guestName" maxlength="24" placeholder="Tu nombre" required></label><button class="button button-primary" type="submit">Continuar como invitado</button></form><p class="modal-note">Esta versión todavía no crea cuentas en internet. Los circuitos se guardan únicamente en este navegador. La conexión de cuentas seguras se añadirá con Supabase.</p>`);
    $("guestForm").addEventListener("submit",e=>{e.preventDefault();const name=$("guestName").value.trim();if(!name)return;localStorage.setItem("electrokids_guest",name);$("userChip").textContent="👋 "+name;closeModal();toast("¡Bienvenido a ElectroKids, "+name+"!");});
  }
  function initVideo(){
    const box=$("ytBox"),input=$("ytUrl"),btn=$("ytLoad");if(!box||!btn)return;
    const KEY="electrokids_video";
    const show=url=>{const m=String(url).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
      if(!m){toast("Pega un enlace de YouTube válido.");return false;}
      box.innerHTML='<iframe src="https://www.youtube.com/embed/'+m[1]+'" title="Video de ElectroKids" allowfullscreen></iframe>';return true;};
    btn.addEventListener("click",()=>{if(show(input.value)){try{localStorage.setItem(KEY,input.value);}catch(e){}}});
    try{const saved=localStorage.getItem(KEY);if(saved){input.value=saved;show(saved);}}catch(e){}
  }
  // El video introductorio local se reproduce antes de mostrar el inicio de sesión.
  // La bienvenida se exige en cada apertura de la aplicación. No se guarda en
  // localStorage: así una descarga nueva, otro computador o borrar datos del
  // navegador no puede saltarse el video.
  function initIntroGate(){
    const gate=$("introGate"), video=$("introVideo"), button=$("introGateContinue"), status=$("introGateStatus");
    let finished=false;
    const alreadyDone=()=>finished;
    const show=()=>{
      if(finished)return;
      gate.hidden=false;
      document.body.classList.add("ek-intro-locked");
      const auth=$("authGate"); if(auth)auth.hidden=true;
      if(video && video.ended){video.currentTime=0;}
    };
    const continueAfterVideo=()=>{
      gate.hidden=true;
      document.body.classList.remove("ek-intro-locked");
      if(!window.EKAuth?.current())window.EKAuth?.showGate();
      else window.EKApp?.showView("home");
    };
    video.addEventListener("ended",()=>{
      finished=true;
      button.disabled=false;
      button.textContent="Continuar a iniciar sesión";
      status.textContent="¡Video completado! Ahora puedes iniciar sesión o crear tu cuenta.";
    });
    video.addEventListener("error",()=>{
      status.textContent="No se pudo reproducir el video. Comprueba que el archivo assets/videos/intro-electrokids.mp4 esté incluido en el proyecto.";
    });
    button.addEventListener("click",()=>{
      if(!finished)return;
      continueAfterVideo();
    });
    gate.hidden=true;
    show();
    return {show, alreadyDone};
  }

  function init(){
    document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
    $("accountButton").addEventListener("click",()=>window.EKAuth.logout());
    $("modalClose").addEventListener("click",closeModal);
    $("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
    $("mobileMenu").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
    
    initVideo();
    const introGate=initIntroGate();
    window.EKIntroGate=introGate;
    if(!introGate.alreadyDone())introGate.show();
    window.EKSimulator.init();
  }
  window.EKApp={toast,refreshSaved,showView,onLogin:()=>{if(window.EKIntroGate)window.EKIntroGate.show();}};
  document.addEventListener("DOMContentLoaded",init);
})();