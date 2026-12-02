/* ===== CAPA OSCURA DE LA COLECCIÓN, REGULABLE (2/12/2026) =====================
   Bella (y la que la imite) pone una capa oscura fija sobre el fondo para que
   se lea el texto: rgba(26,16,8,.62). Jazmín, en dany: «se sigue viendo oscura,
   por más que le mueva todas las barras… es como que hay una capa oscura sobre
   toda la invitación». Las perillas del fondo no la tocaban.
   → fx.tematica.veloColeccion (0..1) escribe --bella-velo en el <html>.
   VIENE APAGADO: sin ese campo no se escribe nada y queda como siempre. */
(function () {
  'use strict';
  function aplicar() {
    var t = {}; try { t = ((window.INVEV || {}).fx || {}).tematica || {}; } catch (e) {}
    var r = document.documentElement, v = t.veloColeccion;
    if (v === undefined || v === null || v === '' || isNaN(Number(v))) { r.style.removeProperty('--bella-velo'); return; }
    r.style.setProperty('--bella-velo', String(Math.max(0, Math.min(1, Number(v)))));
  }
  function arrancar() { aplicar(); var n = 0, t = setInterval(function () { aplicar(); if (++n > 40) clearInterval(t); }, 250); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar, { once: true }); else arrancar();
  window.addEventListener('message', function () { setTimeout(arrancar, 60); });
})();
