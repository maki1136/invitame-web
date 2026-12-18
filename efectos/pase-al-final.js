/* ===== EL PASE AL FINAL (24/11/2026) ==========
   Jazmín, any-luismi:
     · «Ella misma quiere que el sector de pases aparezca al final de la invitación.»
     (Lo del fondo verde de Dónde y cuándo NO era del diseño: era un color
      elegido en el panel — se saca con «Quitar color (como viene el diseño)».)
   EL DATO
     fx.estiloSec.pase.alFinal  → el pase va al final, justo antes del pie.
   PANEL: MUSIC_PASES → «Pase del invitado · diseño» → «Pase al final».
   ★ 17/12 (Taller, becky): «que luego de la confirmación de asistencia aparezca el
     sector de pases con código QR de cada invitado».
     fx.estiloSec.pase.trasConfirmacion → el pase va justo después de la
     confirmación (si también está «al final», gana «al final»).
     Casilla en el mismo bloque: «Pase justo después de la confirmación».
   ⚠️ Con las casillas apagadas NO HACE NADA: ninguna invitación entregada cambia.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invPaseAlFinal) return; window.__invPaseAlFinal = 1;
  if (!/^\/i\//.test(location.pathname) && !/[?&]preview=1/.test(location.search)) return;

  function si(v) { return v === true || v === 'true' || v === 1 || v === '1'; }
  function es() { try { return ((window.INVEV || {}).fx || {}).estiloSec || {}; } catch (e) { return {}; } }

  /* ★ 18/12 (Taller, becky): «sigue mal, al mover el scroll rebota». La colección bajaba
     el pase abajo de la raspadita cada 1,2 s y el observador de abajo lo devolvía: con el
     pase a la vista (link de cada invitado) la página daba saltos al scrollear. Las
     colecciones preguntan esto en su moverPase y, si el pase está mudado, no lo tocan.
     Con las casillas apagadas devuelve false: nada cambia. */
  window.__invPaseMudado = function () {
    var cfg = es().pase || {};
    return si(cfg.alFinal) || si(cfg.trasConfirmacion);
  };

  /* ---- el pase al final ---- */
  var marca = null;
  function pase() {
    var p = document.querySelector('section.pase'); if (!p) return;
    var cfg = es().pase || {};
    var quiere = si(cfg.alFinal);
    var conf = !quiere && si(cfg.trasConfirmacion) ? document.querySelector('.frame > section[data-sec="confirmacion"]') : null;
    if (conf && conf.parentNode) {
      if (!marca) { marca = document.createComment('lugar-del-pase'); p.parentNode.insertBefore(marca, p); }
      if (p.previousElementSibling !== conf) conf.parentNode.insertBefore(p, conf.nextSibling);
    } else if (quiere) {
      var pie = document.querySelector('.footer'); if (!pie || !pie.parentNode) return;
      if (!marca) { marca = document.createComment('lugar-del-pase'); p.parentNode.insertBefore(marca, p); }
      /* va antes del pie, después de la última sección visible */
      if (p.nextElementSibling !== pie) pie.parentNode.insertBefore(p, pie);
    } else if (marca && marca.parentNode) {
      marca.parentNode.insertBefore(p, marca); marca.remove(); marca = null;
    }
  }

  /* ★ 18/12 (Taller, becky): «el sector personalizado aparece y desaparece».
     Las colecciones con raspadita (acuarela, perlas, bella…) bajan el pase abajo
     de la raspadita cada 1,2 s (moverPase) y esto lo devolvía cada 2 s: el pase
     saltaba de lugar. Con una casilla prendida, un MutationObserver sobre el marco
     lo vuelve a su lugar en el mismo instante (antes de pintar), así nunca se ve
     fuera de lugar. Con las casillas apagadas no se instala: nada cambia. */
  var obs = null;
  function vigilar() {
    var cfg = es().pase || {};
    var on = si(cfg.alFinal) || si(cfg.trasConfirmacion);
    var fr = document.querySelector('.frame');
    if (on && fr && !obs && window.MutationObserver) {
      obs = new MutationObserver(function () { try { pase(); } catch (e) {} });
      obs.observe(fr, { childList: true });
    } else if (!on && obs) { obs.disconnect(); obs = null; }
  }

  function aplicar() { try { pase(); vigilar(); } catch (e) {} }
  var n = 0, t = setInterval(function () { aplicar(); if (++n > 60) clearInterval(t); }, 400);
  setInterval(aplicar, 2000);
  addEventListener('message', function () { setTimeout(aplicar, 150); setTimeout(aplicar, 800); });
})();
