/* ===== SEGUNDA CUENTA PARA TRANSFERENCIAS (8/12/2026) =======================
   Jazmín (cinthya-y-daniel): «que esté la opción de agregar dos cuentas
   bancarias en las invitaciones».
   CAMPOS (panel: REGALOS → «Segunda cuenta para transferencias»):
     · fx.banco2.clabe     → CLABE / número de cuenta (vacío = no se muestra)
     · fx.banco2.titular   → titular
     · fx.banco2.banco     → banco
     · fx.banco2.etiqueta  → texto de arriba (vacío = «Segunda cuenta»)
   Se dibuja debajo de la primera cuenta, dentro de «Ver datos para transferencia».
   Sin CLABE cargada no aparece nada: ninguna invitación cambia sola.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invBanco2) return; window.__invBanco2 = true;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function aplicar() {
    var ev = window.INVEV; if (!ev) return;
    var b = (ev.fx && ev.fx.banco2) || {};
    var cl = String(b.clabe || '').trim();
    var wrap = document.getElementById('reg-banco-wrap');
    var primera = wrap && wrap.querySelector('.banco:not(.banco2)');
    var ya = wrap && wrap.querySelector('.banco2');
    if (!wrap || !primera) return;
    if (!cl) { if (ya) ya.remove(); return; }
    var etq = String(b.etiqueta || '').trim() || 'Segunda cuenta';
    var firma = [cl, b.titular, b.banco, etq].join('|');
    if (ya && ya.dataset.firma === firma) { if (wrap.style.display === 'none') wrap.style.display = ''; return; }
    if (ya) ya.remove();
    var d = document.createElement('div');
    d.className = 'banco banco2'; d.dataset.firma = firma;
    d.style.marginTop = '14px';
    var limpio = cl.replace(/[^\w.-]/g, '');
    d.innerHTML =
      '<div class="l" style="font-weight:600;margin-bottom:8px">' + esc(etq) + '</div>' +
      '<div class="l">' + (/^\d[\d\s]{16,}$/.test(cl) ? 'CLABE' : 'Cuenta') + '</div><div class="val">' + esc(cl) +
        ' <span class="copy" onclick="cop(\'' + limpio + '\',this)">Copiar</span></div>' +
      (b.titular ? '<div class="l">Titular</div><div class="val">' + esc(b.titular) + '</div>' : '') +
      (b.banco ? '<div class="l">Banco</div><div class="val" style="margin-bottom:0">' + esc(b.banco) + '</div>' : '');
    primera.parentNode.insertBefore(d, primera.nextSibling);
    /* si la primera cuenta está vacía, la caja igual aparece con la segunda */
    if (wrap.style.display === 'none') {
      wrap.style.display = '';
      primera.style.display = String(ev.regClabe || ev.regCbu || '').trim() ? '' : 'none';
    }
    var rs = document.getElementById('reg-sec') || wrap.closest('section'); if (rs && rs.style.display === 'none') rs.style.display = '';
  }
  setInterval(aplicar, 1000); aplicar();
  window.addEventListener('message', function () { setTimeout(aplicar, 80); });
})();
