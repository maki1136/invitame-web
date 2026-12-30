/* ===== BOTÓN DE MÚSICA: COLOR PROPIO (30/12/2026) ==============================
   Taller, alejandra (Jazmín): «quiero modificar el logo de reproducción porque no
   se nota, que sea bordó con el símbolo blanco». En Bella con la paleta crema el
   botón salía crema con las rayitas crema: no se veía.

   `fx.musica.botonColor` = fondo del botón (#RRGGBB)
   `fx.musica.iconoColor` = color de las rayitas (vacío = blanco si hay botonColor)
   Campos en el panel: pestaña de música, bloque «Música de fondo».
   Opt-in: sin `botonColor` no hace nada (las entregadas quedan igual).
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invMusBtnColor) return; window.__invMusBtnColor = 1;
  var ID = 'inv-mus-btn-color';
  function hex(v) { v = String(v || '').trim(); return /^#[0-9a-f]{3,8}$/i.test(v) ? v : ''; }
  function aplicar() {
    var ev = window.INVEV; if (!ev) return;
    var m = (ev.fx && ev.fx.musica) || {};
    var bg = hex(m.botonColor), ic = hex(m.iconoColor) || (bg ? '#ffffff' : '');
    var st = document.getElementById(ID);
    if (!bg) { if (st) st.remove(); return; }
    if (!st) { st = document.createElement('style'); st.id = ID; document.head.appendChild(st); }
    var css = 'html body #music#music{background:' + bg + '!important;border:1.5px solid rgba(255,255,255,.55)!important;box-shadow:0 2px 10px rgba(0,0,0,.35)!important}' +
      'html body #music#music i{background:' + ic + '!important}';
    if (st.textContent !== css) st.textContent = css;
  }
  var n = 0, t = setInterval(function () { aplicar(); if (++n > 30) clearInterval(t); }, 400);
  window.addEventListener('message', function () { setTimeout(aplicar, 150); setTimeout(aplicar, 700); });
})();
