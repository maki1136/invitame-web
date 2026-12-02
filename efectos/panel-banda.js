/* ===== «LA BANDA DE LA TEMÁTICA», EN EL PANEL =================================
   La imagen suave que /efectos/banda-tematica.js pone detrás de las secciones
   de color pleno (fx.tematica.banda). Hasta el 26/11/2026 no tenía control:
   una muestra duplicada arrastraba la banda de la otra sin poder cambiarla
   (la XV rosa «Cuento de hadas» heredó la banda lila de luna-cuento-mis15).
   Pestaña PRINCIPAL, en la casa del diseño. Solo cambia lo que ya existía:
   sin banda, la invitación queda como siempre.
   ⚠️ Escribe SIEMPRE en el borrador vivo (INVSN.borrador()).
   ============================================================================ */
(function () {
  'use strict';
  var ID = 'banda-tematica-selector';
  function arrancar() {
    var S = window.INVSN; if (!S) { setTimeout(arrancar, 100); return; }
    S.anotarCasa(ID, 'PRINCIPAL', 'diseno');
    S.bloque(ID, function (caja) {
      var t = function () { var d = S.borrador(); return d ? S.datos(d, 'tematica') : {}; };
      S.titulo(caja, 'Banda de la temática (imagen suave detrás de las secciones de color)',
        'La imagen apenas se ve detrás de ceremonia, personas, regalos y confirmación. Si duplicaste otra muestra, cambiala por una del color de esta. Vacío = sin banda, color pleno.');
      var syncUrl = S.texto(caja, 'Link de la imagen de la banda', 'https://res.cloudinary.com/…',
        function () { return t().banda; }, function (v) { t().banda = String(v || '').trim(); }, false, 400);
      var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
      f.style.cssText = 'margin:6px 0 2px;font-size:12px';
      var est = document.createElement('div'); est.style.cssText = 'font-size:11.5px;opacity:.7';
      f.onchange = async function () {
        var a = f.files && f.files[0]; if (!a) return;
        if (!window.INV || !INV.uploadImage) { est.textContent = 'Todavía no cargó la base. Esperá 2 seg.'; return; }
        est.textContent = 'Subiendo…';
        try { t().banda = await INV.uploadImage(a); est.textContent = 'Listo.'; }
        catch (e) { est.textContent = 'No se pudo subir.'; }
        f.value = ''; syncUrl();
        if (typeof postPreview === 'function') { try { postPreview(); } catch (e) {} }
      };
      caja.appendChild(f); caja.appendChild(est);
      /* ★ 2/12 (Jazmín, dany: «se sigue viendo oscura, por más que le mueva todas las barras»):
         la banda tiene su propia capa de color (bandaAlfa, en Bella marrón al 28 %) y las perillas
         del fondo no la tocan. Esta barrita sí. 0 = sin capa: el fondo se ve tal cual. */
      var lab = document.createElement('div'); lab.style.cssText = 'font-size:12.5px;margin:10px 0 2px';
      var r = document.createElement('input'); r.type = 'range'; r.min = '0'; r.max = '1'; r.step = '0.02';
      r.style.cssText = 'width:100%';
      var vv = document.createElement('span'); vv.style.cssText = 'font-size:11.5px;opacity:.75;margin-left:6px';
      lab.textContent = 'Cuánto tapa la capa de la banda el fondo (todo a la izquierda = nada, se ve el fondo tal cual)';
      lab.appendChild(vv);
      r.oninput = function () { var d = S.borrador(); if (!d) return; S.datos(d, 'tematica').bandaAlfa = Number(r.value); vv.textContent = Math.round(r.value * 100) + ' %'; S.refrescar(); };
      caja.appendChild(lab); caja.appendChild(r);
      var syncAlfa = function () { var a = Number(t().bandaAlfa); if (!(a >= 0 && a <= 1)) a = 0.30; if (document.activeElement !== r) r.value = String(a); vv.textContent = Math.round(a * 100) + ' %'; };
      /* ★ 2/12: la capa oscura de la colección sobre TODO el fondo (Bella: 62 %), ver /efectos/velo-coleccion.js */
      var lab2 = document.createElement('div'); lab2.style.cssText = 'font-size:12.5px;margin:10px 0 2px';
      var r2 = document.createElement('input'); r2.type = 'range'; r2.min = '0'; r2.max = '1'; r2.step = '0.02'; r2.style.cssText = 'width:100%';
      var v2 = document.createElement('span'); v2.style.cssText = 'font-size:11.5px;opacity:.75;margin-left:6px';
      lab2.textContent = 'Capa oscura de la colección sobre todo el fondo (Bella; a la izquierda = el fondo se ve con su color real)';
      lab2.appendChild(v2);
      r2.oninput = function () { var d = S.borrador(); if (!d) return; S.datos(d, 'tematica').veloColeccion = Number(r2.value); v2.textContent = Math.round(r2.value * 100) + ' %'; S.refrescar(); };
      caja.appendChild(lab2); caja.appendChild(r2);
      var syncVelo = function () { var a = Number(t().veloColeccion); var hay = t().veloColeccion !== undefined && t().veloColeccion !== '' && a >= 0 && a <= 1; if (!hay) a = 0.62; if (document.activeElement !== r2) r2.value = String(a); v2.textContent = Math.round(a * 100) + ' %' + (hay ? '' : ' (como viene)'); };
      return [syncUrl, syncAlfa, syncVelo];
    });
  }
  arrancar();
})();
