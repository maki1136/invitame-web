/* ===== EL ENCUADRE SE MUEVE AUNQUE LA FOTO NO SOBRE (30/11/2026) ==============
   Jazmín, Abraham & Astrid: «Ni el final ni la portada bajan de lugar, ya lo moví
   con la barrita también y nada, quedó ahí por defecto».
   · PORTADA: la barrita «arriba/abajo» del encuadre mueve background-position-y.
     Si la foto es cuadrada o apaisada, en el celular (vertical) llena el alto
     justo y NO SOBRA nada arriba ni abajo: mover la posición no hace nada.
     Ahora, en ese caso, la foto se corre de verdad hacia arriba o abajo y el
     hueco lo llena la misma foto desenfocada (como «foto entera»).
   · CIERRE: no tenía ninguna barrita para la foto. Nueva perilla en «Cierre»:
     «Subir o bajar la foto del final» (fx.estiloSec.footer.bajarFoto, −40…40 %).
   ⚠️ 1/12: el corrimiento usa «translate» (no transform) para no pelear con el parallax.
   ⚠️ Portada: sólo invitaciones guardadas desde hoy (INVCAMBIO). Cierre: opt-in.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invEncuadreMovil) return; window.__invEncuadreMovil = 1;
  if (!/^\/i\//.test(location.pathname) && !/[?&]preview=1/.test(location.search)) return;
  var DESDE = '2026-11-30T16:00:00Z';
  var prop = {}; /* url → ancho/alto */

  function medida(url, cb) {
    if (prop[url]) return cb(prop[url]);
    if (prop[url] === 0) return;
    prop[url] = 0;
    var im = new Image();
    im.onload = function () { if (im.naturalWidth) { prop[url] = im.naturalWidth / im.naturalHeight; cb(prop[url]); } };
    im.src = url;
  }
  function urlDe(el, cual) {
    var bi = getComputedStyle(el).backgroundImage || '', m, re = /url\(["']?([^"')]+)["']?\)/g, out = [];
    while ((m = re.exec(bi))) out.push(m[1]);
    return out[cual || 0] || '';
  }

  function portada(ev) {
    var pb = document.getElementById('pbg'); if (!pb) return;
    var pf = (ev.fx && ev.fx.portadaFoto) || {};
    /* ★ 1/12 (URGENTE, ornela-y-juanrodolfo): INVCAMBIO da «sí» a toda invitación que no
       figura como «entregada» aunque se haya guardado antes; a Ornela (guardada el 14/11,
       cy=100) le subió la foto 270 px y le cortó las caras. Acá cuenta SÓLO la fecha en
       que se guardó desde el panel (o la vista previa del panel). */
    var prev = false; try { prev = (typeof D === 'object' && D && ev === D) || /[?&]preview=1/.test(location.search); } catch (e) {}
    /* ★ 2/12 (1-arya: Jazmín la volvió a guardar y la foto subió con el relleno borroso abajo, igual que
       Ornela). Ni la fecha de guardado ni la vista previa alcanzan: corre SÓLO si se usaron los botones
       nuevos de encuadre (marca fx.encuadreMovil, la pone efectos/panel-encuadre.js). */
    var nuevo = !!(ev.fx && ev.fx.encuadreMovil === true);
    var cy = parseFloat(ev.cy);
    var rel = document.getElementById('pbg-mov');
    function soltar() { if (pb.dataset.encMov) { pb.style.removeProperty('translate'); delete pb.dataset.encMov; } if (rel) rel.remove(); }
    if (!nuevo || pf.entera === true || isNaN(cy) || Math.abs(cy - 50) < 1 || !ev.cover) return soltar();
    var u = urlDe(pb); if (!u) return;
    medida(u, function (r) {
      var b = pb.getBoundingClientRect(); if (!b.height) return;
      if (r < (b.width / b.height) * 0.98) return soltar(); /* la foto sobra arriba/abajo: la posición ya funciona sola */
      var dy = Math.round((50 - cy) / 50 * 0.32 * b.height);
      if (!rel) {
        rel = document.createElement('div'); rel.id = 'pbg-mov'; rel.setAttribute('aria-hidden', 'true');
        rel.style.cssText = 'position:absolute;inset:0;background:var(--cover) center/cover no-repeat;filter:blur(26px) saturate(1.05) brightness(.82);transform:scale(1.18);pointer-events:none';
        pb.parentNode.insertBefore(rel, pb);
      }
      /* 1/12: va en la propiedad «translate», que se SUMA al transform.
         Antes pisaba el transform y peleaba con el parallax del motor (que lo
         reescribe en cada scroll) y el ken burns: la foto temblaba al bajar
         (Ita Itzel: «se mueven temblorosos»). */
      pb.style.setProperty('translate', '0 ' + dy + 'px');
      pb.dataset.encMov = '1';
    });
  }

  function cierre(ev) {
    var f = document.querySelector('.footer'); if (!f) return;
    var es = (ev.fx && ev.fx.estiloSec && ev.fx.estiloSec.footer) || {};
    var n = parseFloat(es.bajarFoto);
    if (!isNaN(n) && Math.abs(n) <= 1) n = n * 100; /* el rango con «%» del panel guarda la fracción */
    if (isNaN(n) || Math.abs(n) < 1) { if (f.dataset.encMov) { f.style.removeProperty('background-position'); delete f.dataset.encMov; } return; }
    var capas = (getComputedStyle(f).backgroundImage.match(/(url\(|gradient\()/g) || []).length || 1;
    var h = f.getBoundingClientRect().height || 0;
    var py = 'center calc(50% + ' + Math.round(n / 100 * h) + 'px)';
    var lista = []; for (var i = 0; i < capas; i++) lista.push(i === 0 && capas > 1 ? 'center' : py);
    f.style.setProperty('background-position', lista.join(', '), 'important');
    f.dataset.encMov = '1';
  }

  function aplicar() {
    try { var ev = window.INVEV; if (!ev) return; portada(ev); } catch (e) {}   /* el cierre lo mueve estilo-secciones.js (si no, se pisan) */
  }
  aplicar();
  var k = 0, t = setInterval(function () { aplicar(); if (++k > 50) clearInterval(t); }, 400);
  setInterval(aplicar, 2500);
  addEventListener('resize', aplicar);
  addEventListener('message', function () { setTimeout(aplicar, 150); setTimeout(aplicar, 800); });
})();
