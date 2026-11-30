/* ===== LA MÚSICA ARRANCA SÍ O SÍ (30/11/2026) ==================================
   Jazmín, magnolia: «hay clientes que se están quejando de que cuando abren la
   invitación no se escucha la música. Yo la escucho pero dicen que son varios».
   La música arranca al abrir el sobre. Pero los celulares (sobre todo iPhone y el
   navegador de adentro de WhatsApp/Instagram) a veces no cuentan ese toque como
   permiso, y play() falla EN SILENCIO: la bocina queda «prendida» y no suena nada.
   Acá: si después de abrir la invitación la música no está sonando (y el invitado
   no la apagó con la bocina), el PRIMER toque en cualquier parte la arranca. La
   bocina muestra siempre el estado real (sonando / apagada).
   Sólo actúa con música de archivo (mp3); YouTube tiene su propio vigilante.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invMusicaRescate) return; window.__invMusicaRescate = 1;
  if (!/^\/i\//.test(location.pathname)) return;
  var apagadaPorInvitado = false, yaSono = false;   /* sólo rescata si NUNCA llegó a sonar: después la manejan la bocina y el pase con voz */
  function a() { return document.getElementById('audio-bg'); }
  function boton() { return document.getElementById('music'); }
  function abierta() {
    var b = document.body; if (!b) return false;
    if (b.classList.contains('inv-open')) return true;
    var env = document.getElementById('env'); return !!(env && /gone|reveal|tri-open|bloom-on/.test(env.className));
  }
  function conMusica() {
    var x = a(), bt = boton();
    if (!x || !x.src || /youtube/i.test(x.src)) return false;
    if (bt && bt.style.display === 'none') return false;
    return true;
  }
  /* la bocina: si la tocan y queda en pausa, fue el invitado */
  document.addEventListener('click', function (e) {
    var bt = boton(); if (!bt || !e.target || !bt.contains(e.target)) return;
    setTimeout(function () { var x = a(); apagadaPorInvitado = !!(x && x.paused); }, 60);
  }, true);
  function rescatar(e) {
    try {
      if (yaSono || apagadaPorInvitado || !conMusica() || !abierta()) return;
      var bt = boton(); if (bt && e && e.target && bt.contains(e.target)) return;   /* la bocina se maneja sola */
      var x = a(); if (!x.paused) return;
      var p = x.play(); if (p && p.then) p.then(function () { var b2 = boton(); if (b2) b2.classList.remove('paused'); })['catch'](function () {});
    } catch (er) {}
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, rescatar, { capture: true, passive: true }); });
  /* la bocina dice la verdad */
  var sincIntentos = 0;
  function sincronizar() {
    var x = a(), bt = boton();
    if (!x || !bt || !conMusica()) { if (++sincIntentos < 40) setTimeout(sincronizar, 500); return; }
    x.addEventListener('playing', function () { yaSono = true; bt.classList.remove('paused'); });
    x.addEventListener('pause', function () { bt.classList.add('paused'); });
    setInterval(function () { if (abierta() && x.paused && !bt.classList.contains('paused')) bt.classList.add('paused'); }, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
})();
