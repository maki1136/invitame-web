/* ===== SEGUNDA GALERÍA DE FOTOS (11/12/2026) ===================================

   Jazmín (dinorah-naomi): «pregunta si se pueden agregar dos galerías en la invitación».

   DE DÓNDE SALE
     fx.galeria2 = { encendido, kick, titulo, fotos: [{ img }] }  (hasta 30 fotos)
   Panel: efectos/panel-galeria-segunda.js (pestaña de la galería).

   Opt-in: sin fotos o apagada, la sección no existe (ninguna invitación cambia).
   Carrusel para deslizar con el dedo (una foto por vez, se asoma la siguiente),
   con puntitos. Va después de la galería principal, salvo que «Orden de las
   secciones» diga otra cosa. El diseño (fondo, letra, colores) sale del bloque
   «Segunda galería · diseño» (estiloSec.galeria2).
   ============================================================================ */
(function () {
  'use strict';
  var KEY = 'galeria2';
  function img(u) {
    u = String(u || '').trim();
    if (!/^https:\/\//i.test(u)) return '';
    return u.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!(?:[a-z]_[^/]*,?)+\/)/, '$1w_1200,c_limit,q_auto,f_auto/');
  }
  function estilo() {
    if (document.getElementById('g2-css')) return;
    var st = document.createElement('style'); st.id = 'g2-css';
    st.textContent =
      '.g2-pista{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding:6px 7% 4px;margin:14px -7% 0;scrollbar-width:none}' +
      '.g2-pista::-webkit-scrollbar{display:none}' +
      '.g2-foto{flex:0 0 86%;scroll-snap-align:center;border-radius:14px;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.18);aspect-ratio:4/5;background:rgba(0,0,0,.06)}' +
      /* 11/12 (Jazmín, Dinorah: «las fotos de la segunda galería se ven cortadas»): la foto va
         ENTERA (contain); detrás, la misma foto desenfocada para que el marco no quede vacío. */
      '.g2-foto{position:relative;isolation:isolate}' +
      '.g2-foto::before{content:"";position:absolute;inset:-12%;z-index:-1;background:var(--g2bg) center/cover no-repeat;filter:blur(22px) saturate(1.1);opacity:.85}' +
      '.g2-foto img{width:100%;height:100%;object-fit:contain;display:block;position:relative}' +
      '.g2-puntos{display:flex;justify-content:center;gap:7px;margin-top:12px}' +
      '.g2-puntos i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.25;transition:opacity .25s}' +
      '.g2-puntos i.on{opacity:.85}';
    document.head.appendChild(st);
  }
  function enganchar(sec, n) {
    var pista = sec.querySelector('.g2-pista'); if (!pista || pista.__g2) return;
    pista.__g2 = true;
    pista.addEventListener('scroll', function () {
      var w = pista.firstElementChild ? pista.firstElementChild.getBoundingClientRect().width + 12 : 1;
      var i = Math.round(pista.scrollLeft / w);
      sec.querySelectorAll('.g2-puntos i').forEach(function (p, k) { p.classList.toggle('on', k === i); });
    }, { passive: true });
  }
  function pintar() {
    var S = window.INVSN; if (!S || !document.querySelector('.frame')) return;
    var e = S.ev(); if (!e) return;
    var c = (e.fx && e.fx.galeria2) || {};
    var fotos = (Object.prototype.toString.call(c.fotos) === '[object Array]' ? c.fotos : [])
      .map(function (f) { return img(f && (f.img || f)); }).filter(Boolean).slice(0, 30);
    if (!S.on(c.encendido) || !fotos.length) { S.quitar(KEY); return; }
    S.css(); estilo();
    var sec = S.seccion(KEY, S.txt(c.kick, 60), S.txt(c.titulo, 70) || 'Más recuerdos');
    S.cuerpo(sec, '<div class="g2-pista">' + fotos.map(function (u, i) {
      return '<div class="g2-foto" style="--g2bg:url(&quot;' + S.esc(u) + '&quot;)"><img src="' + S.esc(u) + '" alt="Foto ' + (i + 1) + '" loading="lazy"></div>';
    }).join('') + '</div>' + (fotos.length > 1 ? '<div class="g2-puntos">' + fotos.map(function (u, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : ''));
    enganchar(sec, fotos.length);
    S.colocar(sec, KEY, function () {
      var g = document.querySelector('.frame > [data-sec="galeria"]');
      if (g) return { despues: g };
      var pie = document.querySelector('.frame > .footer');
      return pie ? { antes: pie } : null;
    });
    S.legible(sec);
  }
  function esperar() { if (window.INVSN) window.INVSN.repetir(pintar); else setTimeout(esperar, 80); }
  esperar();
})();
