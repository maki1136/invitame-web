/* ===== COLECCIÓN «ACUARELA ROSA» ==============================================

   Nace el 29/9/2026 del repaso §49 de la muestra `martina-mis15`, que hasta hoy
   no tenía colección (se armaba sólo con el panel).

   ⭐ EL PEDIDO DE MAKI, textual:
      «El fondo de mesa de regalos es el que tiene que estar en las partes rosas
       o blancas, así era el diseño original, que más se tiene que ver.»

   → Toda la invitación va sobre EL MISMO fondo: las rosas en acuarela con las
     mariposas doradas de «Mesa de regalos». La imagen original es apaisada
     (2280×733) y estirada con `cover` en una sección alta se volvía una mancha;
     se armó una versión ALTA (1080×1920) con las MISMAS flores y mariposas
     recortadas de esa imagen: `invitame/martina/mt-fondo-flores-29-9`.
   → Las bandas rosas (`.sec.verde`, el pase, la confirmación) dejan de ser
     rosas: van sobre las flores, y su letra, que era BLANCA, pasa a la tinta
     de la colección.

   ⚠️ NO escribe `data-coleccion`, sólo `data-col`. Es a propósito: los
      defaults claros del motor (`html:not([data-coleccion]) …`: raspadita, pase,
      QR, itinerario, Personas) siguen funcionando, y esta hoja sólo los viste.
      El cuadriculado que traían esos defaults se sacó del motor el mismo día
      (`efectos/vestido-basico.js`, PR #42).

   Lo que resuelve, además (repaso §49):
      · el pase con el QR va ABAJO de la raspadita (`moverPase`, igual que Perlas)
      · las tapas de video y playlist llevan foto (proyector y tocadiscos rosas)
      · la raspadita va SIN recuadro y se raspa una rosa de la misma acuarela
      · el formulario de confirmación, que venía pintado para fondo OSCURO
   =============================================================================== */
/* ★ 3/11/2026 (Jazmín: «ese mismo diseño pero en celeste»). La colección es
   UNA receta con dos vestidos: «acuarela-rosa» (la de Martina) y
   «acuarela-celeste» (las mismas flores y mariposas, con las rosas pasadas a
   celeste por color —no por IA—: invitame martina/*-celeste-3-11). Los dos se
   eligen en el panel → Colección. Lo único que cambia está en VESTIDOS. */
(function () {
  'use strict';
  var CL = 'https://res.cloudinary.com/oc8cgqt4/image/upload/';
  var VESTIDOS = [
    { id: 'acuarela-rosa', global: 'INVACUARELAROSA',
      TINTA: '#7A3F52', TINTA2: '#6A4E56', ACENTO: '#B06A7E', PAPEL: '#FBF6F5', ORO: '#B8923E',
      rgbAcento: '176,106,126', rgbTinta: '122,63,82', rgbTinta2: '106,78,86', rgbSombra: '60,20,32', rgbPapel: '251,246,245',
      FONDO: CL + 'q_auto,f_auto,w_1080/invitame/martina/mt-fondo-flores-29-9',
      RASP: CL + 'q_auto,f_auto,w_480/invitame/martina/mt-rasp-rosa-29-9',
      TAPA_VIDEO: CL + 'q_auto,f_auto,w_1100/invitame/martina/mt-tv-proy-29-9',
      TAPA_PLAY: CL + 'c_fill,w_800,h_730,q_auto,f_auto/invitame/martina/mt-sp-disco-29-9' },
    { id: 'acuarela-celeste', global: 'INVACUARELACELESTE',
      TINTA: '#2E5A80', TINTA2: '#4B5C6B', ACENTO: '#6E9CC4', PAPEL: '#F5F8FB', ORO: '#B8923E',
      rgbAcento: '110,156,196', rgbTinta: '46,90,128', rgbTinta2: '75,92,107', rgbSombra: '18,38,58', rgbPapel: '245,248,251',
      FONDO: CL + 'q_auto,f_auto,w_1080/martina/mt-fondo-flores-celeste-3-11',
      RASP: CL + 'q_auto,f_auto,w_480/martina/mt-rasp-celeste-3-11',
      TAPA_VIDEO: CL + 'q_auto,f_auto,w_1100/martina/mt-tv-proy-celeste-3-11',
      TAPA_PLAY: CL + 'c_fill,w_800,h_730,q_auto,f_auto/martina/mt-sp-disco-celeste-3-11' },
    /* 6/11 · Jazmín: «ese diseño en tonos verdes y toques rosados» */
    { id: 'acuarela-verde', global: 'INVACUARELAVERDE',
      TINTA: '#3E5A46', TINTA2: '#4C5A50', ACENTO: '#C27A8C', PAPEL: '#F6F8F3', ORO: '#B8923E',
      rgbAcento: '194,122,140', rgbTinta: '62,90,70', rgbTinta2: '76,90,80', rgbSombra: '24,44,30', rgbPapel: '246,248,243',
      FONDO: CL + 'q_auto,f_auto,w_1080/martina/mt-fondo-flores-verde-6-11c',
      RASP: CL + 'q_auto,f_auto,w_480/martina/mt-rasp-verde-6-11',
      TAPA_VIDEO: CL + 'q_auto,f_auto,w_1100/martina/mt-tv-proy-verde-6-11b',
      TAPA_PLAY: CL + 'c_fill,w_800,h_730,q_auto,f_auto/martina/mt-sp-disco-verde-6-11b' },
    /* 11/11 · Jazmín: «algo más sobrio» (referencia de Pinterest: papel blanco,
       pocas rosas en acuarela en las esquinas). Sin mariposas ni brillos: papel
       blanco con dos ramitos de rosas rubor, letra en rosa viejo. */
    { id: 'acuarela-sobria', global: 'INVACUARELASOBRIA',
      TINTA: '#8A5560', TINTA2: '#6B5A5D', ACENTO: '#C79AA2', PAPEL: '#FCFAF9', ORO: '#B99A5C',
      rgbAcento: '199,154,162', rgbTinta: '138,85,96', rgbTinta2: '107,90,93', rgbSombra: '70,40,46', rgbPapel: '252,250,249',
      FONDO: CL + 'q_auto,f_auto,w_1080/invitame/xv-sobria/xs-fondo-11-11',
      RASP: CL + 'q_auto,f_auto,w_480/invitame/xv-sobria/xs-rasp-11-11',
      TAPA_VIDEO: CL + 'q_auto,f_auto,w_1100/invitame/martina/mt-tv-proy-29-9',
      TAPA_PLAY: CL + 'c_fill,w_800,h_730,q_auto,f_auto/invitame/martina/mt-sp-disco-29-9' },
    /* 11/11 · Jazmín (referencia «Paola Sofía»): papel blanco, rosas rosa en los
       costados y la letra en rosa vivo. */
    { id: 'acuarela-rosa-viva', global: 'INVACUARELAROSAVIVA',
      TINTA: '#C4566A', TINTA2: '#6E5258', ACENTO: '#E0808F', PAPEL: '#FFFFFF', ORO: '#C9A46A',
      rgbAcento: '224,128,143', rgbTinta: '196,86,106', rgbTinta2: '110,82,88', rgbSombra: '90,30,44', rgbPapel: '255,255,255',
      FONDO: CL + 'q_auto,f_auto,w_1080/invitame/xv-sobria/xv-fondo-viva-11-11',
      RASP: CL + 'q_auto,f_auto,w_480/invitame/xv-sobria/xs-rasp-11-11',
      TAPA_VIDEO: CL + 'q_auto,f_auto,w_1100/invitame/martina/mt-tv-proy-29-9',
      TAPA_PLAY: CL + 'c_fill,w_800,h_730,q_auto,f_auto/invitame/martina/mt-sp-disco-29-9' }
  ];
  VESTIDOS.forEach(function (V) { coleccion(V); });

function coleccion(V) {
  var ID     = V.id;
  var ID_CSS = 'col-' + V.id;
  var P      = 'html[data-col="' + ID + '"] ';

  var TINTA  = V.TINTA;    /* títulos y nombres */
  var TINTA2 = V.TINTA2;   /* el cuerpo */
  var ACENTO = V.ACENTO;   /* filetes y detalles */
  var PAPEL  = V.PAPEL;
  var ORO    = V.ORO;

  var FONDO      = V.FONDO;
  var RASP       = V.RASP;
  var TAPA_VIDEO = V.TAPA_VIDEO;
  var TAPA_PLAY  = V.TAPA_PLAY;

  /* el velo sobre las flores: CLARO y bajo, para que las flores se vean
     («que más se tiene que ver»). Medido: con .30 el cuerpo #6A4E56 da > 6. */
  var VELO = 'linear-gradient(rgba(' + V.rgbPapel + ',.30), rgba(' + V.rgbPapel + ',.30))';

  function ev() { try { return window.INVEV || {}; } catch (e) { return {}; } }

  function activa() {
    try {
      var u = new URLSearchParams(location.search).get('coleccion');
      if (u !== null) return u === ID;
    } catch (e) {}
    try { return String(((ev().fx) || {}).coleccion || '').toLowerCase() === ID; }
    catch (e) { return false; }
  }

  /* ★ 2/12 (Jazmín, nicole-bricio: «lo mismo con el fondo general»): si eligieron un
     fondo propio en el panel (Fondo → «Una imagen»), las secciones van con ESA imagen y
     no con las flores del molde. Sólo para las guardadas desde el 2/12 (o la vista previa):
     las entregadas siguen con sus flores. */
  function fondoPropio() {
    try {
      var e = ev(), f = (e.fx && e.fx.fondo) || {};
      if (f.tipo !== 'imagen' || !/^https:\/\//.test(String(f.url || ''))) return '';
      /* 2/12 (Maki: no se toca lo viejo): sólo si el fondo se ELIGIÓ en el panel desde hoy (marca f.elegido),
         no por volver a guardar una invitación que ya traía un fondo cargado de antes */
      if (!(f.elegido && String(f.elegido) >= '2026-12-02T00:00:00Z')) return '';
      return String(f.url).replace(/["\\)]/g, '');
    } catch (x) { return ''; }
  }
  function armarCSS() {
    var FONDO = fondoPropio() || V.FONDO;
    var SECS = P + '.frame > section.sec, ' + P + '.frame > section.pase, ' + P + '.frame > .sec';
    return [
      /* ---- EL FONDO DE REGALOS EN TODAS LAS SECCIONES ----
         ⚠️ Con `!important`: el aplicador del panel escribe `background-image`
            INLINE en regalos, confirmación, galería…, y un inline sólo pierde
            contra una hoja con `!important`. */
      SECS + '{',
      '  background-color:' + PAPEL + '!important;',
      '  background-image:' + VELO + ', url("' + FONDO + '")!important;',
      '  background-size:cover, cover!important;',
      '  background-position:center, center top!important;',
      '  background-repeat:no-repeat, no-repeat!important;',
      '}',
      /* los pseudo-velos del molde sobre las bandas «verdes» (el rosa) */
      P + '.sec.verde::before, ' + P + '.sec.verde::after, ' + P + '.pase::before, ' + P + '.pase::after{ background:none!important; opacity:0!important; }',

      /* ---- LA LETRA: lo que era blanco sobre rosa pasa a la tinta ---- */
      P + '.sec h2, ' + P + '.sec h3, ' + P + '.pase .t, ' + P + '.sec .kick, ' + P + '#gal-kick, ' + P + '#gal-h2{',
      '  color:' + TINTA + '!important; -webkit-text-fill-color:' + TINTA + '!important; text-shadow:none!important;',
      '}',
      P + '.sec .kick, ' + P + '.pase > .t, ' + P + '#gal-kick{',
      '  font-family:"Dancing Script", cursive!important; font-weight:600!important;',
      '  font-size:24px!important; letter-spacing:0!important;',
      '}',
      P + '.sec p, ' + P + '.sec li, ' + P + '.sec .sub, ' + P + '.sec .txt, ' + P + '.sec .nm, ' + P + '.sec .rl, ' + P + '.sec .d, ' + P + '#hashtag-sec *, ' + P + '[data-sec="hashtag"] *:not(.btn):not(a){',
      '  color:' + TINTA2 + '!important; -webkit-text-fill-color:' + TINTA2 + '!important; text-shadow:none!important;',
      '}',
      P + '[data-sec="hashtag"] .tag, ' + P + '[data-sec="hashtag"] h3, ' + P + '.padres .nm{ color:' + TINTA + '!important; -webkit-text-fill-color:' + TINTA + '!important; }',
      P + '.adorno{ color:' + ORO + '!important; }',

      /* ---- EL FORMULARIO: venía para fondo OSCURO (blanco al 8 %) ---- */
      P + '.rsvpform label, ' + P + '.rsvpform .lbl, ' + P + '.rsvp label{ color:' + TINTA + '!important; -webkit-text-fill-color:' + TINTA + '!important; }',
      P + '.rsvpform input, ' + P + '.rsvpform select, ' + P + '.rsvpform textarea{',
      '  background:rgba(255,255,255,.88)!important; color:' + TINTA2 + '!important; -webkit-text-fill-color:' + TINTA2 + '!important;',
      '  border:1px solid rgba(' + V.rgbAcento + ',.55)!important;',
      '}',
      P + '.rsvpform input::placeholder, ' + P + '.rsvpform textarea::placeholder{ color:rgba(' + V.rgbTinta2 + ',.55)!important; -webkit-text-fill-color:rgba(' + V.rgbTinta2 + ',.55)!important; }',
      P + '.rsvp .si span, ' + P + '.rsvp .no span, ' + P + '.rsvp-sw span, ' + P + '.rsvpform small{ color:' + TINTA2 + '!important; -webkit-text-fill-color:' + TINTA2 + '!important; }',

      /* ---- LAS TARJETAS: papel claro con el filete rosa ---- */
      P + ':is(.evento, .hotel){ background-color:rgba(255,255,255,.90)!important; border:1px solid rgba(' + V.rgbAcento + ',.35)!important; }',

      /* ---- EL PASE: papel claro, filete rosa y una rosa de medallón ---- */
      P + '.pasecard{ position:relative!important; overflow:visible!important; padding-top:34px!important; box-shadow:inset 0 0 0 7px #fff, inset 0 0 0 8px rgba(' + V.rgbAcento + ',.55), 0 12px 28px rgba(' + V.rgbTinta + ',.18)!important; }',
      P + '.pasecard::before{ content:""!important; position:absolute!important; top:-18px!important; left:50%!important; width:36px!important; height:36px!important; margin-left:-18px!important; border-radius:50%!important; background:url("' + RASP + '") center/cover no-repeat!important; box-shadow:0 0 0 2px #fff, 0 0 0 3px rgba(' + V.rgbAcento + ',.6), 0 4px 10px rgba(' + V.rgbTinta + ',.2)!important; z-index:3!important; pointer-events:none!important; }',

      /* ---- LA RASPADITA: sin recuadro, y se raspa una rosa de la acuarela ----
         ⚠️ `--r3-tapa` va SIN prefijo y en toda la rama: el canvas se pinta una
            sola vez, antes de que la colección alcance a poner `data-col`. */
      ':is(.scratch-sec, .rasp-3, .rasp-zona, #scratchcard){ --r3-tapa:url("' + RASP + '"); }',
      P + '.scratchcard, ' + P + '#scratchcard{ background:none!important; border:0!important; box-shadow:none!important; }',
      P + '.scratchcard::after, ' + P + '#scratchcard::after{ display:none!important; }',
      P + '.rasp-zona{ box-shadow:0 0 0 3px #fff, 0 0 0 4px rgba(' + V.rgbAcento + ',.55), 0 6px 14px rgba(' + V.rgbTinta + ',.18)!important; }',
      P + '.rasp-zona.dormida canvas{ filter:none!important; }',

      /* ---- LAS TAPAS CON FOTO (§48) ---- */
      P + '#video-sec .rd-tapa{ background:radial-gradient(circle at 50% 50%, rgba(' + V.rgbTinta + ',.30) 0, rgba(' + V.rgbTinta + ',.10) 26%, rgba(' + V.rgbTinta + ',0) 46%), url("' + TAPA_VIDEO + '") center 45%/cover no-repeat!important; border-radius:18px!important; border:0!important; box-shadow:0 12px 28px rgba(' + V.rgbTinta + ',.22), 0 0 0 1px rgba(' + V.rgbAcento + ',.5)!important; }',
      P + '#spotify-sec .rd-tapa{ background:radial-gradient(circle at 50% 50%, rgba(' + V.rgbTinta + ',.30) 0, rgba(' + V.rgbTinta + ',.10) 26%, rgba(' + V.rgbTinta + ',0) 46%), url("' + TAPA_PLAY + '") center 50%/cover no-repeat!important; border-radius:18px!important; border:0!important; box-shadow:0 12px 28px rgba(' + V.rgbTinta + ',.22), 0 0 0 1px rgba(' + V.rgbAcento + ',.5)!important; }',
      P + ':is(#video-sec, #spotify-sec) .rd-tapa .rd-txt{ color:#fff!important; -webkit-text-fill-color:#fff!important; text-shadow:0 1px 4px rgba(' + V.rgbSombra + ',.9), 0 0 12px rgba(' + V.rgbSombra + ',.6)!important; }',

      /* ---- el itinerario: la caja clara sobre las flores, con su filete ---- */
      P + '.tl{ background-color:rgba(255,255,255,.82)!important; background-image:none!important; border:1px solid rgba(' + V.rgbAcento + ',.35)!important; }',
      /* el «ambiente» de nubes del itinerario (fx.ambiente) pinta un cielo propio
         encima del fondo: con las flores en todas las secciones se veía como un
         parche blanco. En esta colección no va. */
      P + '[data-sec="itinerario"] .ambiente, ' + P + '[data-sec="itinerario"] .amb-front{ display:none!important; }',
      /* la rosa del medallón del pase no pisa «Con cariño, te esperamos» */
      P + '.pase > .t{ margin-bottom:26px!important; }',
      ''
    ].join('\n');
  }

  function fuentes() {
    if (document.querySelector('link[data-col-fuentes="' + ID + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&display=swap';
    l.setAttribute('data-col-fuentes', ID);
    document.head.appendChild(l);
  }

  function hoja() {
    var s = document.getElementById(ID_CSS);
    if (!s) { s = document.createElement('style'); s.id = ID_CSS; document.head.appendChild(s); }
    var t = armarCSS();
    if (s.textContent !== t) s.textContent = t;
  }

  /* 🔴 EL PASE CON EL QR VA ABAJO DE LA RASPADITA (decisión 12). Misma función
     que Perlas y Sirena; `devolverPase()` corre SÓLO si esta colección lo movió. */
  var estabaPuesta = false;
  function moverPase() {
    /* 18/12 (Taller, becky): si el pase se mudó (después de la confirmación o al final), no se pelea con él: si no, la página rebotaba al scrollear. Sin esas casillas, igual que siempre. */
    if (window.__invPaseMudado && window.__invPaseMudado()) return;
    try {
      var pase = document.querySelector('.pase');
      var rasp = document.querySelector('.sec.scratch-sec');
      if (!pase || !rasp) return;
      if (rasp.parentElement !== pase.parentElement) return;
      var ant = pase.previousElementSibling;                   /* el ticket con voz va en el medio (3/10) */
      if (ant && ant.id === 'pv-sec') ant = ant.previousElementSibling;
      if (ant === rasp) return;
      var tras = rasp.nextSibling && rasp.nextSibling.id === 'pv-sec' ? rasp.nextSibling : rasp;
      rasp.parentNode.insertBefore(pase, tras.nextSibling);
    } catch (e) {}
  }
  function devolverPase() {
    try {
      var pase = document.querySelector('.pase');
      var port = document.querySelector('.portada');
      if (!pase || !port) return;
      if (port.parentElement !== pase.parentElement) return;
      if (pase.previousElementSibling === port) return;
      port.parentNode.insertBefore(pase, port.nextSibling);
    } catch (e) {}
  }

  function poner() {
    var raiz = document.documentElement;
    if (raiz.getAttribute('data-col') !== ID) raiz.setAttribute('data-col', ID);
    fuentes();
    hoja();
    moverPase();
    estabaPuesta = true;
  }

  function sacar() {
    var raiz = document.documentElement;
    if (raiz.getAttribute('data-col') === ID) raiz.removeAttribute('data-col');
    var s = document.getElementById(ID_CSS);
    if (s && s.parentNode) s.parentNode.removeChild(s);
    if (estabaPuesta) devolverPase();
    estabaPuesta = false;
  }

  /* ⚠️ NADA DE MutationObserver: la invitación muta en bucle. Repaso de 1,2 s
     (INVEV puede llegar después de `load`). */
  function sincronizar() { if (activa()) poner(); else sacar(); }

  function arrancar() {
    sincronizar();
    setInterval(sincronizar, 1200);
    document.addEventListener('DOMContentLoaded', sincronizar);
    window.addEventListener('load', sincronizar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();

  window[V.global] = { poner: poner, sacar: sacar, css: armarCSS };
}
})();
