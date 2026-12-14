/* ===== EL PASE MUESTRA «2 ADULTOS · 1 NIÑO» (30/11/2026) ======================
   Jazmín: «¿es posible que aparezcan cuántos adultos y cuántos niños? Solo aparece
   # de personas… lo detallaron pero no se ve en ningún lado».
   La «Descripción personas» que los novios escriben en su panel (ficha del
   invitado: restriccion) va chiquita debajo del número de personas del pase.
   Va en un módulo (no en el motor) para que llegue también a las invitaciones
   con el motor congelado. Si la ficha no tiene descripción, no aparece nada.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invPaseDesc) return; window.__invPaseDesc = 1;
  if (!/^\/i\//.test(location.pathname) && !/[?&]preview=1/.test(location.search)) return;
  function aplicar() {
    try {
      var g = window.INVGUEST || {}, pp = document.getElementById('pv-per'); if (!pp) return;
      var dsc = String(g.restriccion || '').trim(), dv = document.getElementById('pv-desc');
      if (dsc) {
        if (!dv) { dv = document.createElement('div'); dv.id = 'pv-desc';
          dv.style.cssText = 'font-size:.62em;line-height:1.25;margin-top:4px;opacity:.85;font-weight:400;letter-spacing:.02em;max-width:9em';
          pp.parentNode.appendChild(dv); }
        if (dv.textContent !== dsc) dv.textContent = dsc;
        /* 14/12: el texto heredaba el color claro de la tarjeta y, en tarjetas claras
           (ej. meli3001), quedaba crema sobre crema: se veía un segundo y desaparecía.
           Ahora toma SIEMPRE el mismo color que el número de personas, con una regla de
           hoja de estilos (no inline: otros módulos reescriben el style del elemento). */
        var col = getComputedStyle(pp).color, st = document.getElementById('pv-desc-css');
        if (col) {
          var css = '#pv-desc{color:' + col + '!important;-webkit-text-fill-color:' + col + '!important;opacity:.85!important}';
          if (!st) { st = document.createElement('style'); st.id = 'pv-desc-css'; document.head.appendChild(st); }
          if (st.textContent !== css) st.textContent = css;
        }
      } else if (dv) dv.remove();
    } catch (e) {}
  }
  aplicar();
  var k = 0, t = setInterval(function () { aplicar(); if (++k > 40) clearInterval(t); }, 500);
  setInterval(aplicar, 4000);
})();
