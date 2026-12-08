/* ===== «LA TRIVIA SÓLO CON LINK APARTE», EN EL PANEL (8/12/2026) ==========
   El interruptor de /efectos/trivia-aparte.js (fx.triviaAparte). Pestaña TRIVIA.
   ⚠️ Escribe SIEMPRE en el borrador vivo (INVSN.borrador()).
   ============================================================================ */
(function () {
  'use strict';
  var ID = 'trivia-aparte';
  function arrancar() {
    var S = window.INVSN; if (!S) { setTimeout(arrancar, 100); return; }
    S.anotarCasa(ID, 'TRIVIA', 'estilo-trivia', { abajo: true });
    S.bloque(ID, function (caja) {
      var d0 = function () { return S.borrador() || {}; };
      S.titulo(caja, 'La trivia sólo con link aparte',
        'Prendido: la trivia no aparece en la invitación que reciben todos. Sólo la ven quienes abran el link de abajo (el mismo de la invitación con «&trivia=1»).');
      var linkBox = document.createElement('div');
      linkBox.className = 'hint'; linkBox.style.cssText = 'margin-top:6px;word-break:break-all';
      function pintarLink() {
        var slug = String(d0().slug || (typeof D === 'object' && D && D.slug) || '').trim();
        linkBox.textContent = slug ? 'Link con la trivia: https://invitameok.net/i/?e=' + slug + '&trivia=1' : '';
      }
      var r = [
        S.interruptor(caja, 'Mostrar la trivia sólo con el link aparte',
          function () { var d = d0(); return S.on(d.fx && d.fx.triviaAparte); },
          function (v) { var d = d0(); if (!d.fx) d.fx = {}; d.fx.triviaAparte = v; pintarLink(); })
      ];
      caja.appendChild(linkBox); pintarLink(); setTimeout(pintarLink, 1500);
      return r;
    });
  }
  arrancar();
})();
