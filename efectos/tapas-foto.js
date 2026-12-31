/* ===== LA FOTO DE LAS TAPAS DEL VIDEO Y DE LA PLAYLIST (22/10/2026) ==========
   Maki: «le faltaban imágenes a nuestro video y a la playlist… deben ser las
   viejas». Las tapas (`.rd-tapa` de reglas-duras o `.col-vtapa` de cada
   colección) toman su foto de la COLECCIÓN; las que no la traen (Bohemia,
   Campestre, Óleo base y Piedra, la plantilla sin colección) quedaban como un
   papel con el botón de play solo.

   Ahora cada invitación puede traer su propia foto, guardada en el panel:
       INVEV.fx.tapas.video     → la tapa de «Nuestro video»
       INVEV.fx.tapas.playlist  → la tapa de «Playlist del evento»
   Si viene, GANA sobre la de la colección (estilo en línea con !important).
   Si no viene, no toca nada: queda lo que ponga la colección.

   ⚠️ Las tapas se crean TARDE (reglas-duras las pone cuando aparece el iframe)
      y se vuelven a crear: por eso mira con un observador, no una sola vez.
   ========================================================================== */
(function () {
  'use strict';
  function cfg() { var e = window.INVEV || {}; return (e.fx && e.fx.tapas) || {}; }
  /* ★ 30/12: con un video VERTICAL la tapa es alta; la foto se pedía siempre apaisada (16:9) y cortaba
     las caras a los costados. Ahora se pide con la forma de la tapa. Las entregadas no cambian (INVCAMBIO). */
  function esAlta(t) {
    return t.offsetWidth > 0 && t.offsetHeight > t.offsetWidth * 1.2 &&
      !!(window.INVCAMBIO && window.INVCAMBIO(null, '2026-12-31T00:30:00Z'));
  }
  function liviana(u, alta) {
    if (!/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(u) || /\/upload\/[^/]*(c_fill|w_)/.test(u)) return u;
    return u.replace('/image/upload/', '/image/upload/c_fill,' + (alta ? 'w_900,h_1600' : 'w_900,h_506') + ',g_auto,q_auto,f_auto/');
  }
  /* 9/11: «Quitar» en el panel → la tapa vuelve a la de la colección sin recargar */
  function sacar(id) {
    var s = document.getElementById(id); if (!s) return;
    var ts = s.querySelectorAll('[data-tapa-foto]');
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i]; t.removeAttribute('data-tapa-foto');
      ['background', 'border', 'border-radius', 'box-shadow'].forEach(function (k) { t.style.removeProperty(k); });
      var x = t.querySelector('.rd-txt, .txt');
      if (x) ['color', '-webkit-text-fill-color', 'opacity', 'text-shadow', 'background', 'padding', 'border-radius'].forEach(function (k) { x.style.removeProperty(k); });
      var a = t.querySelector('.rd-aro, .aro'); if (a) a.style.removeProperty('background');
    }
  }
  function poner(id, url) {
    if (!url) { sacar(id); return; }
    var s = document.getElementById(id); if (!s) return;
    var ts = s.querySelectorAll('.rd-tapa, .col-vtapa');
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      /* ⚠️ reglas-duras.js mide la letra de las tapas: si no sabe que es una
         FOTO copia el extremo de los hermanos (oscuro) y pinta el rótulo de
         marrón sobre la pastilla. Se le dice que acá va BLANCO y se marca el
         rótulo como resuelto; y se repasa siempre por si llegó antes. */
      t.setAttribute('data-regla-extremo', 'b');
      var txt0 = t.querySelector('.rd-txt, .txt');
      if (txt0) txt0.setAttribute('data-regla-luz', 'foto');
      var alta = esAlta(t), forma = alta ? 'alta' : 'ancha';
      var listo = t.getAttribute('data-tapa-foto') === url && t.getAttribute('data-tapa-forma') === forma &&
                  (!txt0 || /255, 255, 255/.test(getComputedStyle(txt0).color));
      if (listo) continue;
      t.setAttribute('data-tapa-foto', url); t.setAttribute('data-tapa-forma', forma);
      t.style.setProperty('background', 'radial-gradient(circle at 50% 50%, rgba(30,22,16,.40) 0, rgba(30,22,16,.16) 26%, rgba(30,22,16,0) 46%), url("' + liviana(url, alta) + '") center/cover no-repeat', 'important');
      t.style.setProperty('border', '0', 'important');
      t.style.setProperty('border-radius', '14px', 'important');
      t.style.setProperty('box-shadow', '0 10px 26px rgba(30,22,16,.26)', 'important');
      var txt = t.querySelector('.rd-txt, .txt');
      if (txt) {
        txt.style.setProperty('color', '#fff', 'important');
        txt.style.setProperty('-webkit-text-fill-color', '#fff', 'important');
        txt.style.setProperty('opacity', '1', 'important');
        txt.style.setProperty('text-shadow', '0 1px 4px rgba(20,14,8,.9)', 'important');
        txt.setAttribute('data-regla-luz', 'foto');
        txt.style.setProperty('background', 'rgba(30,20,12,.6)', 'important');
        txt.style.setProperty('padding', '5px 12px 5px calc(12px + .26em)', 'important');
        txt.style.setProperty('border-radius', '99px', 'important');
      }
      var aro = t.querySelector('.rd-aro, .aro');
      if (aro) aro.style.setProperty('background', 'rgba(250,244,234,.85)', 'important');
    }
  }
  var cola = null;
  function pasada() {
    cola = null;
    var c = cfg();
    if (!c.video && !c.playlist && !document.querySelector('[data-tapa-foto]')) return;
    poner('video-sec', c.video); poner('spotify-sec', c.playlist);
  }
  function pedir() { if (!cola) cola = setTimeout(pasada, 120); }
  function arrancar() {
    pasada();
    try { new MutationObserver(pedir).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    var n = 0, t = setInterval(function () { pasada(); if (++n > 20) clearInterval(t); }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
  window.addEventListener('invev:listo', pedir);
})();
