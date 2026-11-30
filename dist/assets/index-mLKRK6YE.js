(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))e(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const i of s.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&e(i)}).observe(document,{childList:!0,subtree:!0});function r(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function e(a){if(a.ep)return;a.ep=!0;const s=r(a);fetch(a.href,s)}})();const m=new Intl.DateTimeFormat("es-CO",{dateStyle:"short",timeStyle:"medium",timeZone:"America/Bogota"});function u(t,o,r){const e=document.createElement("table");e.createCaption().textContent=t;const a=e.createTHead().insertRow();for(const i of o){const l=document.createElement("th");l.scope="col",l.textContent=i,a.append(l)}const s=e.createTBody();for(const i of r){const l=s.insertRow();for(const h of i)l.insertCell().textContent=String(h)}return e}function y(){const t=document.querySelector("#informe-visitas"),o=document.querySelector("#estado-visitas"),r=document.querySelector("#actualizar-visitas");async function e(){r.disabled=!0;try{const a=await fetch("/api/portfolio-visits",{cache:"no-store"});if(a.redirected||a.status===401){window.location.assign("/");return}if(!a.ok)throw new Error;const s=await a.json();if(o.textContent="Actualizado el "+m.format(new Date(s.updatedAt))+" (Bogotá).",t.replaceChildren(),!s.days.length){t.textContent="Todavía no hay visitas registradas.";return}t.append(u("Totales por día",["Día del servidor","Navegadores estimados","Páginas vistas"],s.days.map(i=>[i.date,i.visitors,i.views]))),s.pages.length&&t.append(u("Páginas más vistas",["Página","Vistas"],s.pages.map(i=>[i.path,i.views]))),s.recent.length&&t.append(u("Últimas 100 páginas vistas",["Hora (Bogotá)","Navegador del día","Dispositivo","Página"],s.recent.map(i=>[m.format(new Date(i.at)),i.visitor,i.device==="Movil"?"Móvil":i.device,i.path])))}catch{o.textContent="No se pudo actualizar el informe de visitas."}finally{r.disabled=!1}}r.addEventListener("click",e),e()}const g=[{name:"Diamilo",description:"Planes, metas y watchlist",url:"https://diamilo.camiska.lat",icon:"target"},{name:"Nube",description:"Archivos y copias personales",url:"https://nube.camiska.lat/",icon:"cloud"}],b={cloud:'<path d="M17.5 19H8a6 6 0 1 1 1.2-11.9A7 7 0 0 1 22 11.8 4.5 4.5 0 0 1 17.5 19Z" />',target:'<circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" />',arrow:'<path d="M5 12h14" /><path d="m13 6 6 6-6 6" />'};function v(t,o=22){return`<svg width="${o}" height="${o}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b[t]}</svg>`}function w(t){const o=new URL(t.url).hostname;return`
    <a class="site-card" href="${t.url}" target="_blank" rel="noreferrer">
      <span class="site-icon">${v(t.icon,26)}</span>
      <span class="site-copy">
        <strong>${t.name}</strong>
        <small>${t.description}</small>
        <span>${o}</span>
      </span>
      <span class="site-arrow">${v("arrow",20)}</span>
    </a>
  `}function n(t){return t.replace(/[&<>'"]/g,o=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[o])}function f(t){return new Intl.DateTimeFormat("es-CO",{dateStyle:"short",timeStyle:"short"}).format(new Date(t))}const $={success:"Acceso correcto",failure:"Acceso fallido",blocked:"Intento bloqueado",logout:"Sesión cerrada",revoked:"Sesión eliminada",unlock:"Bloqueo eliminado"};async function p(){const t=document.querySelector("#security-content");try{const o=await fetch("/api/security",{credentials:"same-origin"});if(o.status===401||o.redirected){window.location.href="/";return}if(!o.ok)throw new Error("No se pudo cargar la actividad");const r=await o.json();t.innerHTML=`
      <div class="security-column">
        <h3>Sesiones activas</h3>
        <div class="session-list">
          ${r.sessions.map(e=>`
            <article class="session-item">
              <div>
                <strong>${n(e.device)}</strong>
                ${e.current?'<span class="current-badge">Este dispositivo</span>':""}
                <span class="app-badge">${e.source}</span>
                <p>${e.user?`${n(e.user)} · `:""}${n(e.ip)} · Último uso ${f(e.lastSeen)}</p>
              </div>
              ${e.source==="Hub"?`
                <button class="revoke-button" type="button" data-session-id="${n(e.id)}">
                  ${e.current?"Salir":"Cerrar"}
                </button>
              `:""}
            </article>
          `).join("")}
        </div>
      </div>

      <div class="security-column">
        <h3>Actividad reciente</h3>
        <div class="event-list">
          ${r.events.length?r.events.map(e=>`
            <article class="event-item event-${e.result}">
              <span class="event-dot" aria-hidden="true"></span>
              <div>
                <strong>${$[e.result]}</strong>
                <span class="app-badge">${e.source}</span>
                <p>${e.username?`${n(e.username)} · `:""}${n(e.device)} · ${n(e.ip)}</p>
                <time>${f(e.timestamp)}</time>
              </div>
            </article>
          `).join(""):'<p class="empty-state">Todavía no hay actividad.</p>'}
        </div>
      </div>
    `,t.querySelectorAll(".revoke-button").forEach(e=>{e.addEventListener("click",async()=>{var i;e.disabled=!0;const a=new URLSearchParams({id:e.dataset.sessionId||""});(await fetch("/api/sessions/revoke",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:a})).ok?((i=e.textContent)==null?void 0:i.trim())==="Salir"?window.location.href="/":await p():e.disabled=!1})})}catch{t.innerHTML='<p class="empty-state">No se pudo cargar la actividad.</p>'}}document.querySelector("#root").innerHTML=`
  <main class="app-shell">
    <header class="header">
      <div>
        <p>camiska.lat</p>
        <h1>Mis sitios</h1>
      </div>

      <div class="header-actions">
        <button class="install-button" id="install-button" type="button" hidden>Instalar</button>
        <form action="/logout" method="post">
          <button class="logout" type="submit">Salir</button>
        </form>
      </div>
    </header>

    <section class="sites" aria-label="Mis sitios">
      ${g.map(w).join("")}
    </section>

    <section class="security" id="visitas" aria-labelledby="titulo-visitas">
      <div class="section-title">
        <h2 id="titulo-visitas">Visitas al portafolio</h2>
        <button class="refresh-button" id="actualizar-visitas" type="button">Actualizar</button>
      </div>
      <p>Cada navegador recibe un código anónimo que cambia cada día. El informe se genera cada minuto.</p>
      <p id="estado-visitas" role="status">Cargando visitas…</p>
      <div id="informe-visitas"></div>
    </section>

    <section class="security" aria-labelledby="security-title">
      <div class="section-title">
        <div>
          <p>Seguridad</p>
          <h2 id="security-title">Dispositivos y accesos</h2>
        </div>
        <button class="refresh-button" id="refresh-security" type="button">Actualizar</button>
      </div>
      <div class="security-content" id="security-content">
        <p class="empty-state">Cargando actividad…</p>
      </div>
    </section>
  </main>
`;document.querySelector("#refresh-security").addEventListener("click",p);p();y();let c=null;const d=document.querySelector("#install-button");window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),c=t,d.hidden=!1});d.addEventListener("click",async()=>{c&&(await c.prompt(),await c.userChoice,c=null,d.hidden=!0)});window.addEventListener("appinstalled",()=>{c=null,d.hidden=!0});"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js",{scope:"/"})});
