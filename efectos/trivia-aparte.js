/* ===== TRIVIA SÓLO CON LINK APARTE (8/12/2026) ===============================
   Jazmín (karla-estefani): «no quiere que la trivia aparezca dentro de la
   invitación, que sea un link a parte porque no quiere enviársela a todos».
   CAMPO (panel: TRIVIA → «La trivia sólo con link aparte»): fx.triviaAparte.
   · Prendido: la invitación normal NO muestra la trivia.
   · Con el mismo link + «&trivia=1» la trivia sí aparece (y la página baja
     sola hasta ella al abrir el sobre). Ese link se manda sólo a quien se quiera.
   Apagado (como viene): nada cambia.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invTriviaAparte) return; window.__invTriviaAparte = true;
  var conLink = /[?&]trivia=1\b/.test(location.search);
  var st = null, bajado = false;
  function on(v) { return v === true || /^(true|si|sí|1|on)$/i.test(String(v)); }
  function aplicar() {
    var ev = window.INVEV; if (!ev) return;
    var aparte = on(ev.fx && ev.fx.triviaAparte);
    if (!st) { st = document.createElement('style'); st.id = 'inv-trivia-aparte'; (document.head || document.documentElement).appendChild(st); }
    var css = aparte && !conLink ? 'html body [data-sec="trivia"]{display:none!important}' : '';
    if (st.textContent !== css) st.textContent = css;
    if (aparte && conLink && !bajado) {
      var s = document.querySelector('[data-sec="trivia"]');
      var abierta = !document.getElementById('env') || getComputedStyle(document.getElementById('env')).display === 'none' || document.body.classList.contains('abierta');
      if (s && s.offsetHeight > 40 && abierta) {
        bajado = true;
        setTimeout(function () { try { s.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 1800);
      }
    }
  }
  setInterval(aplicar, 700); aplicar();
  window.addEventListener('message', function () { setTimeout(aplicar, 80); });
})();
