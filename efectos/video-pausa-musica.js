/* ===== EL VIDEO PAUSA LA MÚSICA (4/12/2026) =====================================
   Jazmín (hefzi-, «para esta y todas las invis»): «Cuando reproduzcan el video para
   visualizarlo se tiene que pausar la música de la invitación. Y cuando termine el
   video que se siga escuchando».

   QUÉ HACE: cuando el invitado le da play al video de la sección «Nuestro video»
   (YouTube, Vimeo o archivo mp4), la música de fondo se pausa. Cuando el video
   termina (o el invitado lo pausa), la música vuelve, sólo si la había pausado el
   video (si el invitado ya la tenía apagada, sigue apagada).
   No cambia nada visual.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invVideoMusica) return; window.__invVideoMusica = true;
  if (!/^\/i\//.test(location.pathname)) return;

  var pausadaPorVideo = false;
  function musicaSonando() { var m = document.getElementById('music'); return !!(m && !m.classList.contains('paused') && m.style.display !== 'none'); }
  function pausar() {
    if (!musicaSonando() || typeof window.toggleMusic !== 'function') return;
    try { window.toggleMusic(); pausadaPorVideo = true; } catch (e) {}
  }
  function reanudar() {
    if (!pausadaPorVideo) return;
    pausadaPorVideo = false;
    if (musicaSonando() || typeof window.toggleMusic !== 'function') return;
    try { window.toggleMusic(); } catch (e) {}
  }

  /* YouTube y Vimeo avisan por postMessage si su iframe lo permite */
  function preparar() {
    var emb = document.getElementById('video-embed'); if (!emb) return;
    [].forEach.call(emb.querySelectorAll('iframe'), function (f) {
      var s = f.getAttribute('src') || '';
      /* nunca se recarga un video que ya arrancó con el toque del invitado (autoplay=1): en iPhone dejaría de sonar */
      if (/youtube(-nocookie)?\.com\/embed\//.test(s) && !/[?&]enablejsapi=1/.test(s) && !/[?&]autoplay=1/.test(s)) {
        f.setAttribute('src', s + (s.indexOf('?') < 0 ? '?' : '&') + 'enablejsapi=1&playsinline=1');
        return;
      }
      if (f.__vmHola === s) return;
      if (/youtube(-nocookie)?\.com\/embed\//.test(s)) {
        f.__vmHola = s;
        var hola = function () { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'vm', channel: 'widget' }), '*'); } catch (e) {} };
        f.addEventListener('load', hola); setTimeout(hola, 800); setTimeout(hola, 2500);
      } else if (/player\.vimeo\.com\//.test(s)) {
        f.__vmHola = s;
        var holaV = function () { ['play', 'pause', 'ended'].forEach(function (ev) { try { f.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: ev }), '*'); } catch (e) {} }); };
        f.addEventListener('load', holaV); setTimeout(holaV, 800); setTimeout(holaV, 2500);
      }
    });
    [].forEach.call(emb.querySelectorAll('video'), function (v) {
      if (v.__vm) return; v.__vm = true;
      v.addEventListener('play', pausar);
      v.addEventListener('pause', function () { if (!v.ended) reanudar(); });
      v.addEventListener('ended', reanudar);
    });
  }

  function esDelVideo(src) {
    var emb = document.getElementById('video-embed'); if (!emb) return false;
    return [].some.call(emb.querySelectorAll('iframe'), function (f) { return f.contentWindow === src; });
  }
  window.addEventListener('message', function (e) {
    if (!/youtube|vimeo/.test(String(e.origin || ''))) return;
    if (!esDelVideo(e.source)) return;   /* la música de fondo de YouTube también manda avisos: se ignoran */
    var d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { return; }
    if (!d) return;
    if (d.event === 'onStateChange' || (d.event === 'infoDelivery' && d.info && typeof d.info.playerState === 'number')) {
      var st = d.event === 'onStateChange' ? d.info : d.info.playerState;
      if (st === 1) pausar(); else if (st === 0 || st === 2) reanudar();
    } else if (d.event === 'play') pausar();
    else if (d.event === 'pause' || d.event === 'ended' || d.event === 'finish') reanudar();
  });

  /* Respaldo sin avisos: si el toque entra al iframe del video, se pausa igual */
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement, emb = document.getElementById('video-embed');
      if (a && a.tagName === 'IFRAME' && emb && emb.contains(a)) pausar();
    }, 0);
  });

  /* el toque sobre la tapa del video ya es «quiero verlo»: la música se pausa en ese momento */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#video-embed .rd-tapa, #video-embed .col-vtapa') : null;
    if (t) pausar();
  }, true);

  setInterval(preparar, 1500); preparar();
})();
