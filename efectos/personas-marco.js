/* ===== PERSONAS: MARCO DE LISTÓN CON MOÑO (30/12/2026) ======================
   Taller, danna-valeria30-01: «Donde dice "mis padres" vas a poner Con el amor
   de mi madre y abajo Sofía Flores» + su ejemplo: la persona dentro de un marco
   de listón rosa con un moño arriba.

   EL DATO — por persona: personas[i].marco = 'liston'
   Color opcional para todos: fx.personas.marcoColor = '#E79AB0'
   Panel: pestaña PERSONAS, casilla «Marco de listón con moño» en cada persona.

   Opt-in: sin `marco` en ninguna persona no hace nada (REGLA #1: ninguna
   invitación entregada lo tiene). Usa el MISMO filtro de tarjetas que
   personas-foto.js (las que tienen nombre o foto, hasta 12).
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invPersonasMarco) return; window.__invPersonasMarco = 1;

  var ID = 'inv-personas-marco';
  var ultima = '';

  function uri(svg) { return "url(\"data:image/svg+xml," + encodeURIComponent(svg) + "\")"; }

  /* listón de dos líneas (trazo de color + centro claro), con las esquinas que se enrulan */
  function marcoSVG(c) {
    var d = 'M44 14 C110 6 190 6 256 14 C276 16 286 22 286 38 C282 90 282 110 286 162 ' +
      'C286 178 276 184 256 186 C190 194 110 194 44 186 C24 184 14 178 14 162 ' +
      'C18 110 18 90 14 38 C14 22 24 16 44 14 Z';
    var rulos = 'M14 38 C6 30 8 18 18 18 C26 18 26 28 20 30 M286 38 C294 30 292 18 282 18 C274 18 274 28 280 30 ' +
      'M14 162 C6 170 8 182 18 182 C26 182 26 172 20 170 M286 162 C294 170 292 182 282 182 C274 182 274 172 280 170';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" preserveAspectRatio="none">' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + d + '" stroke="' + c + '" stroke-width="4.2" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + d + '" stroke="#fff" stroke-opacity=".75" stroke-width="1.3" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + rulos + '" stroke="' + c + '" stroke-width="2.4" vector-effect="non-scaling-stroke"/>' +
      '</g></svg>';
  }

  function monoSVG(c) {
    var lazos = 'M60 30 C46 8 12 6 10 24 C8 40 38 42 58 33 M60 30 C74 8 108 6 110 24 C112 40 82 42 62 33';
    var colas = 'M56 35 C50 46 44 56 30 66 L38 67 L41 61 M64 35 C70 46 76 56 90 66 L82 67 L79 61';
    var pliegues = 'M24 20 C34 22 44 26 54 30 M96 20 C86 22 76 26 66 30';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72">' +
      '<g stroke="' + c + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + lazos + '" fill="#fdf4f6" stroke-width="3"/>' +
      '<path d="' + colas + '" fill="none" stroke-width="3"/>' +
      '<path d="' + pliegues + '" fill="none" stroke-width="1.4" opacity=".7"/>' +
      '<ellipse cx="60" cy="32" rx="7" ry="6.5" fill="#fdf4f6" stroke-width="3"/>' +
      '</g></svg>';
  }

  function css(c) {
    var S = 'html body [data-sec="padres"] .padres.padres.padres > .p.p[data-pmarco="liston"][data-pmarco]';  /* gana a «html.inv-pl.inv-pl body .padres.padres > .p» */
    return S + '{position:relative!important;box-sizing:border-box!important;width:min(300px,86%)!important;' +
      'max-width:300px!important;margin:36px auto 18px!important;padding:56px 26px 34px!important;' +
      'display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;overflow:visible!important}' +
      S + '::before{content:"";position:absolute;inset:0;pointer-events:none;background:' + uri(marcoSVG(c)) + ' center/100% 100% no-repeat}' +
      S + '::after{content:"";position:absolute;left:50%;top:-25px;width:124px;height:74px;transform:translateX(-50%);' +
      'pointer-events:none;background:' + uri(monoSVG(c)) + ' center/contain no-repeat}' +
      S + ' > *{position:relative;z-index:1}';
  }

  var pintando = false;
  function aplicar() {
    var e = window.INVEV;
    if (!e || !Array.isArray(e.personas)) return;
    var lista = e.personas.filter(function (p) { return p && (p.nombre || p.foto); }).slice(0, 12);
    var hay = lista.some(function (p) { return p.marco === 'liston'; });
    var st = document.getElementById(ID);
    var grid = document.querySelector('[data-sec="padres"] .padres');
    if (!hay) {
      if (st) st.remove();
      if (grid) [].forEach.call(grid.querySelectorAll(':scope > .p[data-pmarco]'), function (t) { t.removeAttribute('data-pmarco'); });
      ultima = '';
      return;
    }
    var color = (e.fx && e.fx.personas && e.fx.personas.marcoColor) || '#E79AB0';
    if (!/^#[0-9a-f]{3,8}$/i.test(color)) color = '#E79AB0';
    if (!st || ultima !== color) {
      if (!st) { st = document.createElement('style'); st.id = ID; (document.head || document.documentElement).appendChild(st); }
      st.textContent = css(color); ultima = color;
    }
    if (!grid) return;
    var tarjetas = grid.querySelectorAll(':scope > .p');
    pintando = true;
    lista.forEach(function (p, i) {
      var t = tarjetas[i]; if (!t) return;
      if (p.marco === 'liston') { if (t.getAttribute('data-pmarco') !== 'liston') t.setAttribute('data-pmarco', 'liston'); }
      else if (t.hasAttribute('data-pmarco')) t.removeAttribute('data-pmarco');
    });
    pintando = false;
  }

  var vigilada = null;
  function vigilar() {
    var grid = document.querySelector('[data-sec="padres"] .padres');
    if (!grid || grid === vigilada) return;
    vigilada = grid;
    new MutationObserver(function () { if (!pintando) setTimeout(aplicar, 0); }).observe(grid, { childList: true });
  }
  function paso() { vigilar(); aplicar(); }
  var n = 0, t = setInterval(function () { paso(); if (++n > 40) clearInterval(t); }, 300);
  window.addEventListener('message', function () { setTimeout(paso, 80); setTimeout(paso, 600); });
})();
