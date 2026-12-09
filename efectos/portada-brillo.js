/* ===== BRILLO Y CONTRASTE DE LA FOTO / VIDEO DE PORTADA (9/12/2026) =========
   Jazmín (sofi, colección Disco): «quiere las bolas de la portada más plateadas
   para que resalten».
   CAMPOS (panel: «Portada · diseño»): fx.portadaFoto.brilloFoto y
   fx.portadaFoto.contrasteFoto (1 = como viene; 1.4 = 40 % más).
   Sin tocar las barritas no cambia nada: ninguna invitación cambia sola.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invPortadaBrillo) return; window.__invPortadaBrillo = true;
  var st = null;
  function num(v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
  function aplicar() {
    var ev = window.INVEV; if (!ev) return;
    var pf = (ev.fx && ev.fx.portadaFoto) || {};
    var b = num(pf.brilloFoto), c = num(pf.contrasteFoto);
    var css = '';
    if ((b && b !== 1) || (c && c !== 1)) {
      var f = (b && b !== 1 ? 'brightness(' + b + ') ' : '') + (c && c !== 1 ? 'contrast(' + c + ')' : '');
      css = 'html:not(#_pb1):not(#_pb2) body .portada #coverv,html:not(#_pb1):not(#_pb2) body .portada .cover-vid,' +
            'html:not(#_pb1):not(#_pb2) body #pbg,html:not(#_pb1):not(#_pb2) body #pbg-mov{filter:' + f.trim() + '!important}';
    }
    if (!st) { st = document.createElement('style'); st.id = 'inv-portada-brillo'; (document.head || document.documentElement).appendChild(st); }
    if (st.textContent !== css) st.textContent = css;
  }
  setInterval(aplicar, 900); aplicar();
  window.addEventListener('message', function () { setTimeout(aplicar, 60); });
})();
