/* ===== TIPOGRAFÍA DE LOS TEXTOS LARGOS + TÍTULOS DE LAS SECCIONES NUEVAS (30/11/2026)
   Jazmín, natalin-y-ivan: «La tipografía de textos largos no se modifica con ningún
   botón, y en principal, secundaria y de subtítulos no se cambia».
   · No existía un control para la letra de los párrafos. Nuevo campo en PRINCIPAL:
     «Tipografía de los textos largos» (ev.fTexto). Vacío = como viene (opt-in).
   · «Tipografía secundaria» (fTit2) se aplicaba una sola vez a los títulos que ya
     estaban; las secciones que se arman después (Sección libre, Avisos…) quedaban
     con la letra de fábrica. Ahora se repite sobre ellas, salvo que la sección tenga
     su propia tipografía elegida. Sólo guardadas desde hoy (INVCAMBIO).
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invTextosTipo) return; window.__invTextosTipo = 1;
  if (!/^\/i\//.test(location.pathname) && !/[?&]preview=1/.test(location.search)) return;
  var DESDE = '2026-11-30T16:00:00Z';
  var pedidas = {};
  function pedir(v) {
    var fam = String(v || '').split(',')[0].replace(/["']/g, '').trim();
    if (!fam || pedidas[fam]) return; pedidas[fam] = 1;
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(fam).replace(/%20/g, '+') + ':wght@300;400;500;600;700&display=swap';
    (document.head || document.documentElement).appendChild(l);
  }
  var SEL = ['.sec p:not(.kick)', '.sec li', '#cf-texto', '.sn-frase', '.sn-a span', '.sn-td', '.sn-tn', '.sn-libre-t',
    '.evento .addr', '.evento .sub', '.evento p', '.it .d', '.padres-frase', '#fin-texto', '#reg-texto', '#hosp-texto', '#dc-texto'];
  var st = null;
  function aplicar() {
    try {
      var ev = window.INVEV; if (!ev) return;
      var ft = String(ev.fTexto || '').trim();
      var css = '';
      /* ★ 3/12 (Jazmín, camila/Cenicienta: «los cambios de tipografía de textos largos no se hacen»): las colecciones
         ponen la letra de los párrafos con selectores más pesados → se suma peso de id. Sólo si se guardó desde hoy. */
      var fuerte = String(ev.guardadoPanel || '') >= '2026-12-03T00:00:00Z' || /[?&]preview=1/.test(location.search);
      var pre = fuerte ? 'html:not(#_t1):not(#_t2):not(#_t3) body ' : 'html body ';
      if (ft) { pedir(ft); css += SEL.map(function (x) { return pre + (fuerte && x === '.sec p:not(.kick)' ? '.sec p:not(.kick):not(.frase)' : x); }).join(',') + '{font-family:' + ft.replace(/[<>{}]/g, '') + '!important}'; }
      /* ★ 30/11 (Jazmín, dany): los diseños oscuros (Bella, Degradé…) ponen sombra a las letras; con fondo claro se ve sucio */
      var tod = (ev.fx && ev.fx.estiloSec && ev.fx.estiloSec.todas) || {};
      if (tod.sinSombra === true || tod.sinSombra === 'true') css += ['h2', 'h3', '.kick', 'p', 'li', 'span', 'b', '.tl-hora', '.tl-nom', '.nm', '.p', 'div'].map(function (x) {
        /* :not(#…) suma peso de id: las colecciones ponen la sombra con selectores largos y !important */
        return 'html:not(#_s1):not(#_s2) body .sec ' + x; }).join(',') + '{text-shadow:none!important}';
      if (!st) { st = document.createElement('style'); st.id = 'inv-textos-tipo'; (document.head || document.documentElement).appendChild(st); }
      if (st.textContent !== css) st.textContent = css;
      var nuevo = typeof window.INVCAMBIO === 'function' ? window.INVCAMBIO(ev, DESDE) : false;
      if (nuevo && ev.fTit2) {
        [].forEach.call(document.querySelectorAll('section[id^="sn-"] h2'), function (h) {
          var sec = h.closest('section'), key = sec && sec.getAttribute('data-sec');
          var es = (ev.fx && ev.fx[key] && ev.fx[key].estilo) || {};
          if (es.fuente) return;               /* la sección tiene su propia letra: manda esa */
          if (h.style.getPropertyValue('font-family') !== ev.fTit2) h.style.setProperty('font-family', ev.fTit2, 'important');
        });
      }
    } catch (e) {}
  }
  aplicar();
  var k = 0, t = setInterval(function () { aplicar(); if (++k > 50) clearInterval(t); }, 400);
  setInterval(aplicar, 3000);
  addEventListener('message', function () { setTimeout(aplicar, 150); setTimeout(aplicar, 800); });
})();
