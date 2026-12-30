/* ===== DISEÑO DE CADA SECCIÓN: FONDO, LETRA, TAMAÑOS Y COLORES (4/11/2026) ====
   Jazmín, 4/11: «el fondo de la carta no se puede cambiar» · «raspadita: no se
   puede modificar el color de los textos de arriba» · «fondo de hospedaje no se
   puede cambiar, color de texto tampoco» · «personas: por más que cambie los
   colores de texto, no se modifican» · «itinerario: si cambio los del horario,
   se cambian en el título» · «sector final: las frases están invertidas» ·
   «Instagram: no se puede cambiar el color de texto, no aparece el logo».

   LA CAUSA, en casi todas: los campos viejos del panel se pintaban en línea SIN
   !important, y las colecciones visten esas mismas cosas con !important → la
   colección ganaba siempre. Y algunas secciones (carta, raspadita, hospedaje)
   directamente no tenían control.

   EL DATO — fx.estiloSec.<seccion> = { fondo, imagen, fuente, tamTitulo,
   colorTitulo, colorSub, colorTexto, tamTexto, … y los propios de cada una }.
   Lo escribe /efectos/panel-estilo-secciones.js («Diseño de la sección», en la
   pestaña de cada sección). Vacío = como viene (la colección).

   ★ Y los campos VIEJOS que ya existían (Color para la sección personas,
     Color logo y texto Instagram, Itinerario color de texto, Fondo color
     Personas…) también pasan a mandar con !important: no hace falta volver a
     cargarlos.

   Todo va con !important en línea: le gana a cualquier hoja de colección.
   ============================================================================ */
(function () {
  'use strict';
  if (window.INVESTILO_SEC) return;

  /* qué es cada cosa en cada sección (lo usa también el panel para los rótulos) */
  var SEC = {
    carta:      { sel: '#carta-sec, [data-sec="carta"]', texto: '#cf-texto, #cf-titulo' },
    scratch:    { sel: '.sec.scratch-sec', texto: '#sc-hint, .scratch-hint' },
    hospedaje:  { sel: '[data-sec="hospedaje"]', texto: '#hosp-texto, .iv-plie-txt p' },
    padres:     { sel: '[data-sec="padres"]', texto: '.padres-frase, :scope > p' },
    itinerario: { sel: '[data-sec="itinerario"]', texto: '.it .d' },
    hashtag:    { sel: '[data-sec="hashtag"]', texto: ':scope > p' },
    /* 9/11 (Jazmín, Alejandra): «en la trivia el textito abajo del título no se puede modificar, y el fondo tampoco» */
    trivia:     { sel: '[data-sec="trivia"]', texto: '#tv-bajada', bajada: '#tv-bajada' },
    /* ★ 28/12 (Jazmín, analia-y-carlos): el cierre sobre un fondo claro quedaba con letra blanca: ahora se le puede dar color */
    footer:     { sel: '.footer', texto: '#fin-texto, #fin-nombres' },
    /* ★ 13/11 (Jazmín): «aunque elijamos un estilo, tenemos que poder realizar
       todos los ajustes»: el mismo diseño (fondo, letra, colores, sin título /
       sin sobretítulo) en TODAS las secciones que no lo tenían. */
    eventos:      { sel: '[data-sec="eventos"]', texto: ':scope > p, .evento .sub, .evento .addr, .evento h3, .evento .when, .evento p' },
    /* ★ 26/11 (Dalia Ivonne: «el texto descriptivo de la paleta de dress code no se puede modificar el color») */
    dresscode:    { sel: '[data-sec="dresscode"]', texto: ':scope > p, #dc-texto', texto26: ':scope > p, #dc-texto, .col-dc-tit' },
    galeria:      { sel: '[data-sec="galeria"]', texto: ':scope > p' },
    video:        { sel: '[data-sec="video"]', texto: ':scope > p', bajada: '#video-frase' },
    spotify:      { sel: '[data-sec="spotify"]', texto: ':scope > p' },
    regalos:      { sel: '[data-sec="regalos"]', texto: ':scope > p, #reg-texto' },
    confirmacion: { sel: '[data-sec="confirmacion"]', texto: ':scope > p' },
    clima:        { sel: '[data-sec="clima"]', texto: ':scope > p' },
    /* ★ 26/11 (Jazmín, Dalia Ivonne: «el sector de colores y fuentes de contactos no es funcional»): la sección es #contacto-sec, sin data-sec */
    contacto:     { sel: '[data-sec="contacto"]', sel26: '[data-sec="contacto"], #contacto-sec', texto: ':scope > p, #contacto-frase' },
    /* ★ 13/11 (Jazmín): el filtro y las fotos de la fiesta (Live) también */
    filtro:       { sel: '#filtro-sec', texto: 'p' },
    live:         { sel: '#gal-seccion', texto: 'p, .si-nota, li span, .si-paso span, .si-paso b' },
    /* ★ 16/11 (Jazmín, zorely-y-fernando): «que podamos modificar ese sector»
       — el pase con QR: título, fondo, letras, colores, tamaños, los rótulos
       (NOMBRE, PERSONAS, MESA) y sacar los datos que no quieran. */
    pase:         { sel: '.pase', texto: '' }
  };

  /* los campos viejos que ahora sí mandan (clave del panel → campo nuevo) */
  var VIEJOS = {
    padres:     { fondo: 'c_fondo-color-personas', colorTexto: 'c_color-para-la-seccion-personas', colorTitulo: 'padresColor' },
    /* «Color logo y texto sección Instagram»: es TODO el texto de la sección y el logo */
    hashtag:    { fondo: 'c_fondo-seccion-instagram', colorTexto: 'c_color-logo-y-texto-seccion-instagram',
                  colorTitulo: 'c_color-logo-y-texto-seccion-instagram', colorSub: 'c_color-logo-y-texto-seccion-instagram',
                  colorHashtag: 'c_color-logo-y-texto-seccion-instagram', colorLogo: 'c_color-logo-y-texto-seccion-instagram' },
    itinerario: { colorTexto: 'c_itinerario-color-de-texto' }
  };

  function ev() { return window.INVEV || null; }
  function videoDeFondo(sec, key, url) {
    var v = sec.querySelector(':scope > video.est-vid-fondo');
    if (!url) { if (v) { v.remove(); sec.classList.remove('est-con-vid'); } return; }
    var src = url.replace('/video/upload/', '/video/upload/so_0,du_20,w_720,q_auto:good,vc_h264:main:3.1,ac_none/').replace(/\.(mov|webm|m4v)(\?.*)?$/i, '.mp4');
    if (!/\.mp4(\?|$)/i.test(src)) src += '.mp4';
    if (!v) {
      v = document.createElement('video'); v.className = 'est-vid-fondo';
      v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.preload = 'metadata';
      sec.insertBefore(v, sec.firstChild);
      if (!document.getElementById('est-vid-fondo-css')) {
        var st = document.createElement('style'); st.id = 'est-vid-fondo-css';
        st.textContent = '.est-con-vid{position:relative;isolation:isolate}.est-con-vid>video.est-vid-fondo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none}';
        document.head.appendChild(st);
      }
    }
    sec.classList.add('est-con-vid');
    if (v.getAttribute('data-src') !== src) { v.setAttribute('data-src', src); v.src = src; v.poster = src.replace(/\.mp4(\?.*)?$/i, '.jpg'); }
    if (v.paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  }
  function colorOk(c) { c = String(c || '').trim(); return /^#[0-9a-f]{3,8}$/i.test(c) || /^rgba?\(/i.test(c) ? c : ''; }
  function poner(el, prop, v) {
    if (!el) return;
    /* el color va también como text-fill: algunas colecciones y el corrector de
       contraste pintan con -webkit-text-fill-color, que es el que se ve */
    if (prop === 'color') { ponerUno(el, '-webkit-text-fill-color', v, 'estfill'); }
    ponerUno(el, prop, v, 'est' + prop.replace(/-/g, ''));
  }
  function ponerUno(el, prop, v, marca) {
    if (v) { if (el.style.getPropertyValue(prop) !== v || el.style.getPropertyPriority(prop) !== 'important') el.style.setProperty(prop, v, 'important'); }
    else if (el.dataset[marca]) el.style.removeProperty(prop);
    if (v) el.dataset[marca] = '1'; else delete el.dataset[marca];
  }
  function todos(raiz, sel) { if (!raiz || !sel) return []; try { return [].slice.call(raiz.querySelectorAll(sel)); } catch (e) { return []; } }
  /* con letra OSCURA, un halo claro (la sombra oscura de fábrica la emborrona); con letra clara, la de siempre */
  function sombraPara(c) {
    var m = String(c || '').match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if (!m) return '';
    var h = m[1]; if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    /* oscura → halo claro; clara → una sombra fina (la de fábrica, marrón de 14 px, la emborronaba: Valentina, rosa) */
    return (0.299 * r + 0.587 * g + 0.114 * b) < 120 ? '0 0 12px rgba(255,255,255,.7), 0 1px 2px rgba(255,255,255,.55)' : '0 1px 2px rgba(0,0,0,.28)';
  }
  function hexRgba(c, a) {
    var m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m || a >= 1) return c;
    var n = parseInt(m[1], 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  var pedidas = {};
  function pedirFuente(f) {
    f = String(f || '').trim(); if (!f || pedidas[f]) return; pedidas[f] = 1;
    try { if (typeof window.cargarFont === 'function') { window.cargarFont(f); return; } } catch (e) {}
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':ital,wght@0,400;0,600;1,400&display=swap';
    document.head.appendChild(l);
  }

  function estiloDe(e, key) {
    var es = {}, fx = e.fx || {}, propio = (fx.estiloSec && fx.estiloSec[key]) || {};
    /* los campos viejos mandan sólo en las invitaciones nuevas: las entregadas no cambian */
    var nueva = window.INVNUEVA ? window.INVNUEVA(e) : false;
    var v = nueva ? (VIEJOS[key] || {}) : {};
    Object.keys(v).forEach(function (k) { var x = e[v[k]]; if (x != null && x !== '') es[k] = x; });
    Object.keys(propio).forEach(function (k) { if (propio[k] !== '' && propio[k] != null) es[k] = propio[k]; });   /* lo nuevo manda */
    return es;
  }

  /* el horario y el nombre del momento vienen juntos en el mismo renglón
     («17:00 · Llegada»): se parten en dos para poder pintarlos distinto */
  function partirHoras(sec) {
    todos(sec, '.it .h').forEach(function (h) {
      if (h.querySelector('.it-hora')) return;
      var t = h.textContent, i = t.indexOf('·');
      if (i < 0 || h.children.length) return;
      h.textContent = '';
      var a = document.createElement('span'); a.className = 'it-hora'; a.textContent = t.slice(0, i).trim();
      var s = document.createElement('span'); s.className = 'it-sep'; s.textContent = ' · ';
      var b = document.createElement('span'); b.className = 'it-nom'; b.textContent = t.slice(i + 1).trim();
      h.appendChild(a); h.appendChild(s); h.appendChild(b);
    });
  }

  var LOGO_IG = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
    '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>';

  /* ★ 16/11 (Jazmín: «en filtro y galería de invitados no se pueden modificar
     los botones»). Ahí los botones son <button> y <a> sin clase: buscar sólo
     .btn los dejaba afuera. Botón = lo que tiene pinta de botón (clase de
     botón, <button>, o un link con fondo o borde propio), en cualquier sección. */
  function pareceBoton(b) {
    if (!b.textContent.trim()) return false;
    if (b.dataset.estbackgroundcolor || b.dataset.estcolor || b.dataset.estbordercolor) return true;
    if (/(^|\s)(btn|wsp|tv-btn|acc-btn)(\s|$)/.test(b.className || '') || b.tagName === 'BUTTON' || b.getAttribute('role') === 'button') return true;
    var c = getComputedStyle(b), m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor || ''), al = 1;
    if (m) { var pz = m[1].split(/[ ,\/]+/); al = pz.length > 3 ? parseFloat(pz[3]) : 1; } else al = 0;
    return al > 0.05 || (c.backgroundImage && c.backgroundImage !== 'none') || parseFloat(c.borderTopWidth) > 0;
  }
  function botonesDe(sec) {
    return todos(sec, '.btn, .wsp, .tv-btn, .acc-btn, button, a[href], [role="button"]').filter(function (b) {
      if (b.closest('.ar, .gal-visor, [data-no-boton]')) return false;
      return pareceBoton(b);
    });
  }

  function aplicar(key) {
    var e = ev(); if (!e) return;
    /* ★ 26/11: lo nuevo (contacto, texto de la paleta, itinerario centro, iconos) sólo en las guardadas desde hoy */
    var n26 = window.INVCAMBIO ? window.INVCAMBIO(e, '2026-11-26T18:30:00Z') : false;
    var cfg0 = SEC[key], cfg = n26 ? { sel: cfg0.sel26 || cfg0.sel, texto: cfg0.texto26 || cfg0.texto, bajada: cfg0.bajada } : cfg0;
    var sec = document.querySelector(cfg.sel); if (!sec) return;
    var es = estiloDe(e, key);
    var bg = colorOk(es.fondo), img = /^https?:\/\//.test(String(es.imagen || '')) ? es.imagen : '';
    /* ★ 12/11 (Jazmín, xv-maria-ines: «Personas hace destellos entre rosa claro
       y rosa, como un prender y apagar»). El color VIEJO del panel («Fondo color
       Personas») lo leían dos módulos: éste lo ponía liso y sector-elegido.js lo
       ponía con la «Imagen de fondo sección personas» encima; se pisaban uno al
       otro cada medio segundo. Si el fondo sale sólo del campo viejo y hay
       imagen vieja, el fondo es de sector-elegido.js y acá no se toca. */
    var pr = (e.fx && e.fx.estiloSec && e.fx.estiloSec[key]) || {};
    var IMG_VIEJA = { padres: 'c_imagen-de-fondo-seccion-personas' };
    var eleg = (e.fx && e.fx.sectorElegido) || {}, iv = IMG_VIEJA[key];
    if (!pr.fondo && !pr.imagen && iv && (eleg[iv] || eleg['img_' + iv]) && /^https?:/.test(String(e['img_' + IMG_VIEJA[key]] || e[IMG_VIEJA[key]] || ''))) { bg = ''; img = ''; }
    /* ★ 10/12 (Jazmín, Sofi): el fondo de la sección puede ser un VIDEO (se sube
       desde «Imagen o video de fondo de la sección»). Va como capa <video> detrás
       del contenido, en loop y sin sonido. Sólo si eligieron un video. */
    var vidFondo = img && /res\.cloudinary\.com\/[^/]+\/video\/upload\//.test(img) ? img : '';
    if (vidFondo) img = '';
    videoDeFondo(sec, key, vidFondo);
    if (key !== 'footer') {
      poner(sec, 'background-color', bg);
      poner(sec, 'background-image', img ? 'url("' + img.replace(/"/g, '') + '")' : (bg ? 'none' : ''));
      poner(sec, 'background-size', img ? 'cover' : '');
      poner(sec, 'background-position', img ? 'center' : '');
      var idc = 'est-sec-' + key, st = document.getElementById(idc);
      var marca = 'est-' + key; sec.setAttribute('data-est', marca);
      var regla = (bg || img || vidFondo || es.sinDiseno) ? '[data-est="' + marca + '"]::before,[data-est="' + marca + '"]::after{background:none!important;background-image:none!important;opacity:0!important}' : '';
      /* ★ 27/11 (Jazmín, dany: «los fondos predeterminados (itinerario, personas) no se modifican»): el fondo
         ANIMADO del diseño (cielo, nubes, estrellas: .ambiente) va como capa encima del color de la sección.
         Si eligen color, imagen o «sin el dibujo del diseño», esa capa se saca de esa sección. */
      if (bg || img || vidFondo || es.sinDiseno) regla += '[data-est="' + marca + '"] > .ambiente,[data-est="' + marca + '"] > .amb-front{display:none!important}';
      /* ★ 19/11: «Sin el dibujo del diseño» — también las piezas decorativas que la colección cuelga adentro (las flores de la banda) y la textura del propio fondo */
      /* las colecciones pintan su dibujo con selectores largos y !important: acá se repite el atributo para ganarles */
      var F = 'html body [data-est="' + marca + '"][data-est="' + marca + '"][data-est="' + marca + '"]';
      if (es.sinDiseno) regla += F + '::before,' + F + '::after{background:none!important;background-image:none!important;opacity:0!important}' + '[data-est="' + marca + '"] .inv-banda-deco,[data-est="' + marca + '"] > .deco,[data-est="' + marca + '"] > .flor{display:none!important}' + (img ? '' : F + '{background-image:none!important}');
      if (regla && !st) { st = document.createElement('style'); st.id = idc; document.head.appendChild(st); }
      if (st && st.textContent !== regla) st.textContent = regla;
    }
    if (es.fuente) pedirFuente(es.fuente);
    var h = sec.querySelector('h2'), k = sec.querySelector('.kick');
    /* ★ 6/11: el título y el sobretítulo escritos en el panel (vacío = como viene) */
    var tTit = String(es.titulo || '').trim(), tSub = String(es.sobretitulo || '').trim();
    if (h) { if (h.dataset.estTxt === undefined && tTit) h.dataset.estTxt = h.textContent; var qt = tTit || (h.dataset.estTxt !== undefined ? h.dataset.estTxt : null); if (qt !== null && h.textContent !== qt) h.textContent = qt; if (!tTit) delete h.dataset.estTxt; }
    /* ★ 9/11: la bajada (el texto chico debajo del título), si la sección la tiene */
    var bj = SEC[key] && SEC[key].bajada ? sec.querySelector(SEC[key].bajada) : null, tBaj = String(es.bajada || '').trim();
    if (bj) { if (bj.dataset.estTxt === undefined && tBaj) bj.dataset.estTxt = bj.textContent; var qb = tBaj || (bj.dataset.estTxt !== undefined ? bj.dataset.estTxt : null); if (qb !== null && bj.textContent !== qb) bj.textContent = qb; if (!tBaj) delete bj.dataset.estTxt; }
    if (k) { if (k.dataset.estTxt === undefined && tSub) k.dataset.estTxt = k.textContent; var qs = tSub || (k.dataset.estTxt !== undefined ? k.dataset.estTxt : null); if (qs !== null && k.textContent !== qs) k.textContent = qs; if (!tSub) delete k.dataset.estTxt; }
    /* ★ 13/11: «poder no colocar títulos o subtítulos predeterminados» */
    poner(h, 'display', es.sinTitulo ? 'none' : '');
    poner(k, 'display', es.sinSub ? 'none' : '');
    /* ★ 25/11 (Jazmín, paulette-y-german: «los subtítulos del dress code no respetan
       la tipografía elegida»). Dos cosas, sólo para las guardadas desde hoy:
         · la fuente a veces llega como «'Bodoni Moda',serif» y entre comillas otra
           vez el navegador no la reconoce → se usa sólo el nombre;
         · en Vestimenta, «Colores sugeridos / Colores a evitar» (.col-dc-tit) van
           con la misma letra que el título. */
    var nuevaF = window.INVCAMBIO ? window.INVCAMBIO(window.INVEV, '2026-11-25T19:00:00Z') : false;
    var famF = es.fuente ? (nuevaF ? String(es.fuente).split(',')[0].replace(/["'<>;{}]/g, '').trim() : es.fuente) : '';
    if (nuevaF && famF) pedirFuente(famF);
    poner(h, 'font-family', famF ? '"' + famF + '", serif' : '');
    /* ★ 3/12 (Jazmín, araceli-y-enzo): si se eligió una letra propia para esos rótulos (fuenteDcTit), manda ésa;
       si no, sigue todo como estaba (opt-in: no cambia ninguna invitación que no la elija) */
    var famDc = es.fuenteDcTit ? String(es.fuenteDcTit).split(',')[0].replace(/["'<>;{}]/g, '').trim() : '';
    if (famDc) pedirFuente(famDc);
    if (key === 'dresscode' && (famDc || nuevaF)) [].forEach.call(sec.querySelectorAll('.col-dc-tit'), function (el) { var f = famDc || famF; poner(el, 'font-family', f ? '"' + f + '", serif' : ''); });
    poner(h, 'font-size', es.tamTitulo ? es.tamTitulo + 'px' : '');
    poner(h, 'color', colorOk(es.colorTitulo));
    /* ★ 26/11 (Dalia Ivonne: «que los sobretítulos se hagan más grandes, en general»):
       tamaño del subtítulo por sección, o para toda la invitación (estiloSec.todas) */
    var gT = ((((e.fx || {}).estiloSec) || {}).todas) || {};
    var tSubPx = n26 ? (parseInt(es.tamSub, 10) || parseInt(gT.tamSub, 10) || 0) : 0;
    poner(k, 'font-size', tSubPx ? tSubPx + 'px' : '');
    poner(k, 'color', colorOk(es.colorSub) || (n26 ? colorOk(gT.colorSub) : ''));
    var tx = colorOk(es.colorTexto), tam = es.tamTexto ? es.tamTexto + 'px' : '';
    todos(sec, cfg.texto).forEach(function (el) { poner(el, 'color', tx); poner(el, 'font-size', tam); });
    /* ★ 14/11 (Jazmín: «Ver hoteles» con letra blanca sobre crema, «eso no me
       deja modificarlo el panel»). TODOS los botones de CADA sección: color del
       botón y de su letra. Los botones de contorno (.gh) toman el color en el
       borde. Si no se elige nada, /efectos/botones-legibles.js cuida que se lean. */
    var bF = colorOk(es.botonFondo), bL = colorOk(es.botonLetra);
    botonesDe(sec).forEach(function (b) {
      var gh = b.classList.contains('gh');
      poner(b, 'background-color', gh ? '' : bF);
      poner(b, 'background-image', (bF && !gh) ? 'none' : '');
      poner(b, 'border-color', bF);
      poner(b, 'color', bL);
    });

    /* ★ 14/12 (Jazmín, xv-isabella: «¿se puede colocar solo una frase en negrita?»): con la casilla
       «negritaAst», lo que esté entre *asteriscos* en el texto de vestimenta sale en negrita. Opt-in:
       sin la casilla el texto queda como siempre. */
    if (key === 'dresscode') {
      var negOn = es.negritaAst === true || es.negritaAst === 'true';
      todos(sec, '#dress-texto, #dc-texto').forEach(function (p) {
        if (negOn) {
          var t0 = p.textContent;
          if (!/\*[^*\n]+\*/.test(t0)) return;   /* ya está en negrita o no hay asteriscos */
          p.dataset.estNegOrig = t0;
          p.innerHTML = t0.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/\*([^*\n]+)\*/g, '<strong style="font-weight:700">$1</strong>');
        } else if (p.dataset.estNegOrig !== undefined) { p.textContent = p.dataset.estNegOrig; delete p.dataset.estNegOrig; }
      });
    }
    /* ★ 14/12 (Jazmín, pilar: «en el form de confirmación, negritas o los renglones con un fondo»):
       las preguntas en negrita y un fondo en los renglones donde escribe el invitado. Opt-in. */
    if (key === 'confirmacion') {
      var negP = es.negritaPreguntas === true || es.negritaPreguntas === 'true';
      todos(sec, '.rsvpform label').forEach(function (l) { poner(l, 'font-weight', negP ? '700' : ''); });
      var fRen = colorOk(es.fondoRenglones);
      todos(sec, '.rsvpform input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), .rsvpform select, .rsvpform textarea').forEach(function (c) {
        poner(c, 'background-color', fRen);
        poner(c, 'background-image', fRen ? 'none' : '');
        poner(c, 'border-radius', fRen ? '10px' : '');
        poner(c, 'padding-left', fRen ? '12px' : '');
      });
      /* ★ 21/12 (Jazmín, violeta-y-aquiles: «el número de personas aparece en blanco por más que cambie la
         letra de color, lo mismo con el texto de privacidad»): el corrector de contraste no mira los <select>
         ni el aviso (tiene un link adentro). Color propio de las preguntas, de lo que escribe el invitado y
         del aviso. Opt-in: vacío = como viene. */
      var cPre = colorOk(es.colorPreguntas), cEsc = colorOk(es.colorEscrito), cAvi = colorOk(es.colorAviso);
      todos(sec, '.rsvpform label').forEach(function (l) { poner(l, 'color', cPre); });
      todos(sec, '.rsvpform input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), .rsvpform select, .rsvpform textarea').forEach(function (c) { poner(c, 'color', cEsc); });
      todos(sec, '.rsvpform .iv-priv, .rsvpform .iv-priv a').forEach(function (p) { poner(p, 'color', cAvi); if (p.classList.contains('iv-priv')) poner(p, 'opacity', cAvi ? '1' : ''); });
    }
    /* ★ 14/12 (Jazmín, xv-isabella): «Sin texto de descripción» en la mesa de regalos. Opt-in. */
    if (key === 'regalos') todos(sec, ':scope > p').forEach(function (p) { poner(p, 'display', es.sinFrase ? 'none' : ''); });
    /* ★ 30/12 (Paula, alejandra: «la parte de la CLABE se ve en tono beige, puede ser negro para que se vea?»):
       en Bella la CLABE salía beige sobre la tarjeta crema. Color propio de los datos para transferencia
       (CLABE, titular, banco, también la segunda cuenta). Opt-in: vacío = como viene. */
    if (key === 'regalos') {
      var cDat = colorOk(es.colorDatos);
      todos(sec, '.banco .val').forEach(function (v) { poner(v, 'color', cDat); });
    }
    if (key === 'carta') {
      /* ★ 9/11: «Sin la frase arriba del sobre» — la frase que algunas colecciones
         (Marfil) mudan adentro de la sección de la carta se esconde. */
      todos(sec, '.mf-frase, :scope > p.frase').forEach(function (p) { poner(p, 'display', es.sinFrase ? 'none' : ''); });
      var hoja = sec.querySelector('.cf-letter');
      poner(hoja, 'background-color', colorOk(es.hoja));
      if (colorOk(es.hoja)) poner(hoja, 'background-image', 'none');
      var fr = sec.querySelector('.cf-front');
      poner(fr, 'background-image', es.bolsilloOpaco ? 'url("https://res.cloudinary.com/oc8cgqt4/image/upload/q_auto,f_auto/invitame/carta/frente-bolsillo-opaco.png")' : '');
      var ft = sec.querySelector('.cf-front-tint');
      if (es.bolsilloOpaco && ft) {
        ft.style.setProperty('-webkit-mask-image', 'url("https://res.cloudinary.com/oc8cgqt4/image/upload/q_auto,f_auto/invitame/carta/frente-bolsillo-opaco.png")', 'important');
        ft.style.setProperty('mask-image', 'url("https://res.cloudinary.com/oc8cgqt4/image/upload/q_auto,f_auto/invitame/carta/frente-bolsillo-opaco.png")', 'important');
        ft.dataset.estmask = '1';
      } else if (ft && ft.dataset.estmask) { ft.style.removeProperty('-webkit-mask-image'); ft.style.removeProperty('mask-image'); delete ft.dataset.estmask; }
      poner(sec.querySelector('#cf-titulo'), 'color', colorOk(es.colorTituloHoja));
      /* ★ «Color del sobre» (panel-carta, fx.carta.sobreColor): algunas colecciones
         clavan el tinte del sobre con !important y el color elegido no se veía.
         En las invitaciones nuevas, el elegido manda. */
      var sc = colorOk(((e.fx || {}).carta || {}).sobreColor);
      if (!(window.INVNUEVA ? window.INVNUEVA(e) : false)) sc = '';
      todos(sec, '.cf-back-tint, .cf-front-tint').forEach(function (tn) {
        poner(tn, 'background-color', sc);
        poner(tn, 'opacity', sc ? '1' : '');
      });
    }
    /* ★ 13/11 (Jazmín: «que en confirmación se pueda colocar un salto»): los
       Enter del texto de confirmación se respetan. */
    if (key === 'confirmacion') {
      todos(sec, ':scope > p').forEach(function (p) { if (/\n/.test(p.textContent)) poner(p, 'white-space', 'pre-line'); });
    }
    if (key === 'eventos') {
      /* ★ 15/12 (Jazmín, becky: «modificar estos títulos… con Orienta»): letra propia de los títulos de
         cada evento (Ceremonia, Recepción…). Opt-in: vacío = como viene. */
      var fEvT = es.fuenteEvTit ? String(es.fuenteEvTit).split(',')[0].replace(/["'<>;{}]/g, '').trim() : '';
      if (fEvT) pedirFuente(fEvT);
      todos(sec, '#ev1-t, #ev2-t, #ev3-t, .evento h3').forEach(function (el) { poner(el, 'font-family', fEvT ? '"' + fEvT + '", serif' : ''); });
      /* ★ 13/11 (Jazmín, Ornela & Juan Rodolfo): «que en este sector se puedan
         colocar saltos para abajo: fecha y hora / dirección». Con la casilla, se
         respetan los Enter de la descripción y la dirección va en su renglón
         (el motor lo junta todo con « · »). */
      [1, 2, 3].forEach(function (n) {
        var a = document.getElementById('ev' + n + '-a'); if (!a) return;
        /* ★ 14/11 (Jazmín: «no me hace todos los saltos»): los renglones vacíos
           también cuentan (también al principio y al final), y la dirección
           respeta sus propios Enter. Sólo se limpian espacios sueltos. */
        var crudo = function (s) { return String(s || '').replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/[ \t]+$/, ''); };
        var f = crudo(e['ev' + n + 'fecha']), d = crudo(e['ev' + n + 'dir']).replace(/^\s+|\s+$/g, '');
        if (es.renglones || /\n/.test(f) || /\n/.test(d)) {
          if (!f.trim() && !d) return;
          if (a.dataset.estOrig === undefined) a.dataset.estOrig = a.textContent;
          /* entre la descripción y la dirección: si la descripción termina con
             Enter, queda un renglón vacío (con 1 o 2 Enter, uno; con 3, dos…);
             sin Enter, la dirección va en el renglón de abajo */
          var cola = (f.match(/\n+$/) || [''])[0].length;
          var sep = '\n' + (cola ? new Array(Math.max(1, cola - 1) + 1).join('\n') : '');
          var nuevo = !f.trim() ? a.dataset.estOrig.replace(/ · (?=[^·]*$)/, '\n') : (d ? f.replace(/\n+$/, '') + sep + d : f);
          /* ★ 1/12 (Jazmín: «la hora se desfasa»): si eventos-acceso.js ya partió
             ESTE mismo texto (fecha grande + dirección), no se reescribe: antes los
             dos módulos se pisaban cada 2 s y la fecha saltaba. */
          if (a.dataset.estNuevo === nuevo && a.querySelector(':scope > .ev-fh')) { poner(a, 'white-space', 'pre-line'); return; }
          a.dataset.estNuevo = nuevo;
          if (a.textContent !== nuevo) a.textContent = nuevo;
          poner(a, 'white-space', 'pre-line');
        } else if (a.dataset.estOrig !== undefined) {
          a.textContent = a.dataset.estOrig; delete a.dataset.estOrig; delete a.dataset.estNuevo; poner(a, 'white-space', '');
        }
      });
    }
    if (key === 'video') {
      /* ★ 1/12 (Jazmín: «esos títulos y subtítulos no podemos modificarlos»): el rótulo
         escrito sobre la tapa del video («NUESTRO VIDEO») sigue al título nuevo, salvo
         que se escriba uno propio. Sólo se tocan los rótulos cortos que decían «Nuestro video». */
      var rot = String(es.rotuloTapa || '').trim() || String(es.titulo || '').trim();
      [].forEach.call(sec.querySelectorAll('#video-embed *'), function (el) {
        if (el.children.length || el.closest('iframe,video')) return;
        if (el.dataset.estRot === undefined) {
          if (!/^\s*nuestro\s+video\s*$/i.test(el.textContent || '')) return;
          if (!rot) return;
          el.dataset.estRot = el.textContent;
        }
        var q = rot || el.dataset.estRot;
        if (el.textContent !== q) el.textContent = q;
        if (!rot) delete el.dataset.estRot;
      });
      /* ★ 4/12 (Jazmín, hefzi-: «le cambio las letras de ver video a negro y no cambia»): color propio
         del rótulo escrito sobre la tapa (.rd-txt). Sin elegir, queda como viene. */
      var cRot = colorOk(es.colorRotulo);
      todos(sec, '#video-embed .rd-txt, #video-embed .col-vtapa-t, #video-embed .rd-tapa > div:not(.rd-ar)').forEach(function (el) { poner(el, 'color', cRot); if (cRot) poner(el, 'text-shadow', 'none'); else poner(el, 'text-shadow', ''); });
    }
    if (key === 'pase') aplicarPase(sec, es);
    if (key === 'scratch') {
      todos(sec, '.sc-day, .sc-mon, .ivf .n, .r3-f').forEach(function (el) { poner(el, 'color', colorOk(es.colorNumeros)); });
    }
    if (key === 'hospedaje') {
      var tar = colorOk(es.tarjeta), al = (typeof es.tarjetaOpaca === 'number') ? es.tarjetaOpaca : 1;
      todos(sec, '.hotel').forEach(function (c) { poner(c, 'background-color', tar ? hexRgba(tar, al) : ''); if (tar) poner(c, 'background-image', 'none'); });
      todos(sec, '.hotel h4').forEach(function (el) { poner(el, 'color', colorOk(es.colorNombre)); });
      todos(sec, '.hotel .d').forEach(function (el) { poner(el, 'color', colorOk(es.colorDesc) || tx); });
    }
    if (key === 'padres') {
      todos(sec, '.padres .nm').forEach(function (el) { poner(el, 'color', colorOk(es.colorNombre) || tx); });
      /* ★ 15/12 (Jazmín, becky: «cambiar la tipografía de los nombres de las personas importantes, una más ancha»):
         letra propia de los nombres. Opt-in: vacío = como viene. */
      var fNm = es.fuenteNombre ? String(es.fuenteNombre).split(',')[0].replace(/["'<>;{}]/g, '').trim() : '';
      if (fNm) pedirFuente(fNm);
      todos(sec, '.padres .nm').forEach(function (el) { poner(el, 'font-family', fNm ? '"' + fNm + '", serif' : ''); });
      todos(sec, '.padres .rl').forEach(function (el) { poner(el, 'color', colorOk(es.colorRel) || tx); });
      /* ★ el tamaño de las fotitos (la plataforma vieja las tenía de 250 px, de a una por renglón) */
      var ft2 = parseInt(es.fotoTam, 10) || 0, g = sec.querySelector('.padres');
      todos(sec, '.padres .av').forEach(function (a) { poner(a, 'width', ft2 ? ft2 + 'px' : ''); poner(a, 'height', ft2 ? ft2 + 'px' : ''); poner(a, 'max-width', ft2 ? '100%' : ''); });
      poner(g, 'display', ft2 ? 'flex' : '');
      poner(g, 'flex-wrap', ft2 ? 'wrap' : '');
      poner(g, 'justify-content', ft2 ? 'center' : '');
      poner(g, 'grid-template-columns', '');
      todos(sec, '.padres .p').forEach(function (c) { poner(c, 'width', ft2 ? (ft2 + 14) + 'px' : ''); poner(c, 'max-width', ft2 ? '100%' : ''); });
    }
    if (key === 'itinerario') {
      partirHoras(sec);
      var cHora = colorOk(es.colorHora), cNom = colorOk(es.colorNombre);
      todos(sec, '.it .h').forEach(function (el) { poner(el, 'color', (cHora && cNom) ? '' : (cHora || cNom || tx)); });
      todos(sec, '.it .it-hora').forEach(function (el) { poner(el, 'color', cHora); });
      todos(sec, '.it .it-sep').forEach(function (el) { poner(el, 'color', cHora); });
      todos(sec, '.it .it-nom').forEach(function (el) { poner(el, 'color', cNom); });
      /* ★ 26/11 (Dalia Ivonne: «los iconitos no se pueden modificar de color y los textos no leen el cambio»):
         los diseños de itinerario que usan .tl-hora / .tl-nom, y el color de los iconos */
      /* ★ 26/11 (Jazmín, Paulette & German: «necesito que el itinerario quede recto… y si se puede sacarle los bordes»):
         la imagen del itinerario sin inclinación y sin el marco tipo polaroid (opt-in) */
      var itImg = document.getElementById('it-img');
      if (itImg) {
        var sii = function (v) { return v === true || v === 'true' || v === 1 || v === '1'; };
        poner(itImg, 'transform', sii(es.imgRecta) ? 'none' : '');
        poner(itImg, 'padding', sii(es.imgSinBorde) ? '0' : '');
        poner(itImg, 'background', sii(es.imgSinBorde) ? 'transparent' : '');
        poner(itImg, 'box-shadow', sii(es.imgSinBorde) ? 'none' : '');
        poner(itImg, 'border', sii(es.imgSinBorde) ? '0' : '');
      }
      if (n26) {
        todos(sec, '.it .tl-hora').forEach(function (el) { poner(el, 'color', cHora || cNom || tx); });
        todos(sec, '.it .tl-nom').forEach(function (el) { poner(el, 'color', cNom || cHora || tx); });
        todos(sec, '.it .it-ico, .it .it-ico svg').forEach(function (el) { poner(el, 'color', colorOk(es.colorIcono)); });
      }
      todos(sec, '.it .d').forEach(function (el) { poner(el, 'color', colorOk(es.colorDesc) || tx); });
      /* 12/11: tipografía y tamaño del horario/momento y de la descripción */
      if (es.fuenteHora) pedirFuente(es.fuenteHora);
      if (es.fuenteDesc) pedirFuente(es.fuenteDesc);
      var tH = parseInt(es.tamHora, 10) || 0, tD = parseInt(es.tamDesc, 10) || 0;
      todos(sec, '.it .h, .it .it-hora, .it .it-sep, .it .it-nom').forEach(function (el) {
        poner(el, 'font-family', es.fuenteHora ? '"' + es.fuenteHora + '", serif' : '');
        poner(el, 'font-size', tH ? tH + 'px' : '');
      });
      todos(sec, '.it .d').forEach(function (el) {
        poner(el, 'font-family', es.fuenteDesc ? '"' + es.fuenteDesc + '", serif' : '');
        poner(el, 'font-size', tD ? tD + 'px' : '');
      });
      /* las esquinas del recuadro del itinerario (el panel .tl y su fondo) */
      var rad = (es.radio === 0 || es.radio) && es.radio !== '' ? parseInt(es.radio, 10) + 'px' : '';
      todos(sec, '.tl, .tl-panel, .it-panel').forEach(function (el) { poner(el, 'border-radius', rad); poner(el, 'overflow', rad ? 'hidden' : ''); });
    }
    if (key === 'hashtag') {
      var big = sec.querySelector('#hashtag-big');
      poner(big, 'color', colorOk(es.colorHashtag) || tx);
      var lg = sec.querySelector('.est-ig-logo');
      if (es.sinLogo) { if (lg) lg.remove(); }
      else if (big) {
        if (!lg) { lg = document.createElement('div'); lg.className = 'est-ig-logo'; lg.innerHTML = LOGO_IG; big.parentNode.insertBefore(lg, big); }
        var c = colorOk(es.colorLogo) || tx || (big ? getComputedStyle(big).color : '');
        lg.style.cssText = 'width:42px;height:42px;margin:14px auto 0;display:block;color:' + (c || 'currentColor');
      }
    }
    if (key === 'footer') {
      /* por hoja de estilo y no en línea: el corrector de contraste (reglas-duras) le devuelve
         al cierre su estilo en línea original y se llevaba el color elegido */
      var ctF = colorOk(es.colorTitulo), cxF = colorOk(es.colorTexto), stc = document.getElementById('est-footer-colores');
      var rc = '', PF = 'html body .footer.footer ';
      if (ctF) rc += PF + '#fin-frase{color:' + ctF + '!important;-webkit-text-fill-color:' + ctF + '!important;text-shadow:none!important}';
      if (cxF) rc += PF + '#fin-texto,' + PF + '#fin-nombres{color:' + cxF + '!important;-webkit-text-fill-color:' + cxF + '!important;text-shadow:none!important}';
      if (rc && !stc) { stc = document.createElement('style'); stc.id = 'est-footer-colores'; document.head.appendChild(stc); }
      if (stc && stc.textContent !== rc) stc.textContent = rc;
      /* y además en línea con la marca data-estcolor, que es la que reglas-duras respeta como «elegido en el panel» */
      var ffE = sec.querySelector('#fin-frase'); if (ffE) poner(ffE, 'color', ctF);
      todos(sec, '#fin-texto, #fin-nombres').forEach(function (el) { poner(el, 'color', cxF); });
      /* ★ 16/11 (Jazmín: «en la foto final no se puede quitar el filtro que
         aparece»). El oscurecido es un degradado que el motor y las colecciones
         ponen ENCIMA de la foto, en el mismo fondo del pie. Con la casilla se
         dejan sólo las capas de foto (url) y se sacan los degradados. */
      if (es.sinFiltro) {
        if (sec.dataset.estbackgroundimage) { sec.style.removeProperty('background-image'); delete sec.dataset.estbackgroundimage; }
        var capas = [], prof = 0, ini = 0, bi = getComputedStyle(sec).backgroundImage || '';
        for (var ci = 0; ci < bi.length; ci++) {
          var ch = bi.charAt(ci);
          if (ch === '(') prof++; else if (ch === ')') prof--;
          else if (ch === ',' && !prof) { capas.push(bi.slice(ini, ci).trim()); ini = ci + 1; }
        }
        capas.push(bi.slice(ini).trim());
        /* el degradado se cambia por uno transparente, SIN sacar la capa: los
           tamaños y posiciones del fondo van capa por capa, y sacarla corría
           el encuadre de la foto */
        var hayFoto = capas.some(function (c) { return /^url\(/i.test(c); });
        var limpias = capas.map(function (c) { return /^url\(/i.test(c) ? c : 'linear-gradient(transparent, transparent)'; });
        if (hayFoto && limpias.join(', ') !== capas.join(', ')) poner(sec, 'background-image', limpias.join(', '));
        sec.setAttribute('data-sin-filtro', '');
      } else {
        if (sec.dataset.estbackgroundimage) poner(sec, 'background-image', '');
        sec.removeAttribute('data-sin-filtro');
      }
      var stf = document.getElementById('est-footer-sin-filtro');
      if (!stf) { stf = document.createElement('style'); stf.id = 'est-footer-sin-filtro'; document.head.appendChild(stf);
        stf.textContent = '.footer[data-sin-filtro] .velo,.footer[data-sin-filtro] .fin-velo,.footer[data-sin-filtro] [class*="tint"]{display:none!important}' +
          '.footer[data-sin-filtro], .footer[data-sin-filtro] img{filter:none!important}'; }
      var ff = document.getElementById('fin-frase'), fte = document.getElementById('fin-texto'), fno = document.getElementById('fin-nombres');
      /* ★ 18/11 (Jazmín, festival-instituto-toluca: «¿se puede ver la foto final
         completa? y sin todo el texto predeterminado»). Dos casillas:
         · sinTexto   → se ocultan la frase, el texto final y los nombres/fecha
           (el aviso de «Invitación creada con Invítame» queda);
         · fotoEntera → el pie toma la proporción de la foto y la muestra ENTERA,
           sin recortar (para afiches o fotos con texto propio). */
      [ff, fte, fno].forEach(function (x) { poner(x, 'display', es.sinTexto ? 'none' : ''); });
      /* ★ 30/11 (Jazmín, Abraham & Astrid: «el final no baja de lugar»): «Subir o bajar la foto del final» */
      var bjF = parseFloat(es.bajarFoto); if (!isNaN(bjF) && Math.abs(bjF) <= 1) bjF = bjF * 100;
      var posF = '';
      if (!isNaN(bjF) && Math.abs(bjF) >= 1) {
        var nCap = (getComputedStyle(sec).backgroundImage.match(/(url\(|gradient\()/g) || []).length || 1;
        var pyF = 'center calc(50% + ' + Math.round(bjF / 100 * (sec.getBoundingClientRect().height || 0)) + 'px)';
        var lst = []; for (var iF = 0; iF < nCap; iF++) lst.push(iF === 0 && nCap > 1 ? 'center' : pyF);
        posF = lst.join(', ');
      }
      if (es.fotoEntera) {
        var mu = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(sec).backgroundImage || '');
        var fu = mu && mu[1];
        if (fu && sec.dataset.estFotoUrl !== fu) {
          sec.dataset.estFotoUrl = fu;
          var imf = new Image();
          imf.onload = function () { if (imf.naturalWidth) { sec.dataset.estFotoProp = imf.naturalWidth + ' / ' + imf.naturalHeight; aplicarTodo(); } };
          imf.src = fu;
        }
        if (sec.dataset.estFotoProp) {
          poner(sec, 'aspect-ratio', sec.dataset.estFotoProp);
          poner(sec, 'min-height', '0');
          poner(sec, 'height', 'auto');
          poner(sec, 'background-size', 'contain');
          poner(sec, 'background-position', posF || 'center');
          poner(sec, 'background-repeat', 'no-repeat');
        }
      } else if (sec.dataset.estFotoProp || sec.dataset.estFotoUrl) {
        ['aspect-ratio', 'min-height', 'height', 'background-size', 'background-position', 'background-repeat'].forEach(function (k) { poner(sec, k, ''); });
        delete sec.dataset.estFotoProp; delete sec.dataset.estFotoUrl;
      }
      if (!es.fotoEntera) { if (posF) { poner(sec, 'background-position', posF); sec.dataset.estBajar = '1'; } else if (sec.dataset.estBajar) { poner(sec, 'background-position', ''); delete sec.dataset.estBajar; } }
      if (es.fuenteFrase) pedirFuente(es.fuenteFrase);
      if (es.fuenteTexto) pedirFuente(es.fuenteTexto);
      poner(ff, 'font-family', es.fuenteFrase ? '"' + es.fuenteFrase + '", serif' : '');
      poner(ff, 'color', colorOk(es.colorFrase));
      /* ★ 24/11 (Jazmín, Valentina: «en el texto final, si pongo un color oscuro,
         predeterminadamente tiene un sombreado que lo hace ilegible»): la
         colección le pone una sombra OSCURA, pensada para letra clara sobre foto.
         Con un color oscuro elegido, la sombra pasa a un halo claro.
         Sólo en las que se guardan desde hoy (INVCAMBIO). */
      var nuevaSombra = window.INVCAMBIO ? window.INVCAMBIO(window.INVEV, '2026-11-24T03:00:00Z') : true;
      var sinSom = es.sinSombraTexto === true || es.sinSombraTexto === 'true';
      poner(ff, 'text-shadow', sinSom ? 'none' : (nuevaSombra ? sombraPara(colorOk(es.colorFrase)) : ''));
      [fte, fno].forEach(function (el) {
        poner(el, 'font-family', es.fuenteTexto ? '"' + es.fuenteTexto + '", serif' : '');
        poner(el, 'color', colorOk(es.colorTextoFinal));
        poner(el, 'text-shadow', sinSom ? 'none' : (nuevaSombra ? sombraPara(colorOk(es.colorTextoFinal)) : ''));
        /* una letra cursiva no se lee en mayúsculas separadas */
        poner(el, 'text-transform', es.textoSinMayus ? 'none' : '');
        poner(el, 'letter-spacing', es.textoSinMayus ? 'normal' : '');
      });
    }
  }

  /* un texto escrito en el panel (vacío = el de fábrica, que se guarda para volver) */
  function ponerTexto(el, t) {
    if (!el) return; t = String(t || '').trim();
    if (el.dataset.estTxt === undefined && t) el.dataset.estTxt = el.textContent;
    var q = t || (el.dataset.estTxt !== undefined ? el.dataset.estTxt : null);
    if (q !== null && el.textContent !== q) el.textContent = q;
    if (!t) delete el.dataset.estTxt;
  }
  /* ★ 20/11: el sello de arriba de la tarjeta (lo pone cada colección con
     .pasecard::before) y el fondo entero. Van en una hoja propia, con el
     selector repetido para ganarle a las colecciones. Sin los campos, la hoja
     queda vacía: ninguna invitación cambia. */
  function paseExtra(es) {
    var css = '', S = 'html body .pase .pasecard.pasecard.pasecard::before', ok = function (u) { return /^https?:\/\//.test(String(u || '')) ? String(u).replace(/"/g, '%22') : ''; };
    /* la imagen de fondo puede venir de este bloque o del campo de siempre «Imagen fondo QR» (img_c_imagen-fondo-qr) */
    var e0 = ev() || {}, sello = ok(es.sello), img = ok(es.imagen) || ok(e0['img_c_imagen-fondo-qr']);
    if (es.sinSello === true || es.sinSello === 'true') css += S + '{display:none!important}';
    else if (sello) css += S + '{content:""!important;background:url("' + sello + '") center/contain no-repeat transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;filter:none!important}';
    if ((es.fondoEntero === true || es.fondoEntero === 'true') && img)
      css += 'html body .pase.pase.pase{background-image:url("' + img + '"),linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.55)),url("' + img + '")!important;background-size:contain,cover,cover!important;background-position:center,center,center!important;background-repeat:no-repeat,no-repeat,no-repeat!important}';
    /* ★ 20/11 (cesar-helene, guía de los novios 02-01 y 02-03): «eliminar el código QR y
       redistribuir los datos sin dejar huecos» · «dar protagonismo al nombre del invitado» */
    if (es.sinQR === true || es.sinQR === 'true') {
      var Q = 'html body .pase .pasecard.pasecard.pasecard';
      css += Q + ' #qr{display:none!important}' +
        Q + '{justify-content:center!important;text-align:center!important}' +
        Q + ' > div:not(#qr){flex:0 1 auto!important;width:100%!important}' +
        Q + ' .row[style*="flex"]{justify-content:center!important}' +
        Q + ' .estado{margin-left:auto!important;margin-right:auto!important}';
    }
    var tN = parseInt(es.tamNombre, 10) || 0;
    if (tN) css += 'html body .pase .pasecard.pasecard.pasecard #pv-gname{font-size:' + tN + 'px!important;line-height:1.15!important}';
    if (es.fuenteNombre) {
      pedirFuente(es.fuenteNombre);
      css += 'html body .pase .pasecard.pasecard.pasecard #pv-gname{font-family:"' + String(es.fuenteNombre).replace(/["<>;{}]/g, '') + '", serif!important;text-transform:none!important;letter-spacing:.01em!important}';
    }
    var st = document.getElementById('est-pase-extra');
    if (!css) { if (st) st.textContent = ''; return; }
    if (!st) { st = document.createElement('style'); st.id = 'est-pase-extra'; (document.head || document.documentElement).appendChild(st); }
    if (st.textContent !== css) st.textContent = css;
  }
  function aplicarPase(sec, es) {
    try { paseExtra(es); } catch (e) {}
    /* el título («Con cariño, te esperamos») */
    var t = sec.querySelector(':scope > .t');
    ponerTexto(t, es.titulo);
    poner(t, 'display', es.sinTitulo ? 'none' : '');
    poner(t, 'font-family', es.fuente ? '"' + es.fuente + '", serif' : '');
    poner(t, 'font-size', es.tamTitulo ? es.tamTitulo + 'px' : '');
    poner(t, 'color', colorOk(es.colorTitulo));
    /* ★ 25/11 (Jazmín, xv-regina: «¿se podrá cambiar tamaño y tipografía de la frase de abajo del pase?»)
       el mensaje para cada invitado (#pv-mensaje); vacío = como viene */
    var msj = sec.querySelector('#pv-mensaje');
    if (es.fuenteMensaje) pedirFuente(es.fuenteMensaje);
    poner(msj, 'font-family', es.fuenteMensaje ? '"' + String(es.fuenteMensaje).replace(/["<>;{}]/g, '') + '", serif' : '');
    poner(msj, 'font-size', es.tamMensaje ? es.tamMensaje + 'px' : '');
    poner(msj, 'line-height', es.tamMensaje ? '1.45' : '');
    poner(msj, 'color', colorOk(es.colorMensaje));
    /* la tarjeta: el papel (con el «diseño fino» lo pinta pase-qr-fino.js) */
    var card = sec.querySelector('.pasecard'); if (!card) return;
    var fina = es.tarjetaFina === true || es.tarjetaFina === 'true' || es.tarjetaFina === 1;
    var pap = fina ? '' : colorOk(es.tarjeta);
    poner(card, 'background-color', pap);
    poner(card, 'background-image', pap ? 'none' : '');
    /* los datos: cada uno con su rótulo, su valor y su casilla para sacarlo */
    var DATOS = [['Nombre', '#pv-gname'], ['Personas', '#pv-per'], ['Mesa', '#pv-mesa'], ['Estado', '#pv-estado']];
    if (es.fuenteDatos) pedirFuente(es.fuenteDatos);
    var cR = colorOk(es.colorRotulos), cD = colorOk(es.colorDatos);
    var tR = parseInt(es.tamRotulos, 10) || 0, tD = parseInt(es.tamDatos, 10) || 0;
    DATOS.forEach(function (d) {
      var v = card.querySelector(d[1]); if (!v) return;
      var k = v.previousElementSibling && v.previousElementSibling.classList.contains('k') ? v.previousElementSibling : null;
      ponerTexto(k, es['rot' + d[0]]);
      [k, v].forEach(function (el) { poner(el, 'font-family', es.fuenteDatos ? '"' + es.fuenteDatos + '", serif' : ''); });
      poner(k, 'color', cR); poner(k, 'font-size', tR ? tR + 'px' : '');
      if (d[0] !== 'Estado') { poner(v, 'color', cD); poner(v, 'font-size', tD ? tD + 'px' : ''); }
      /* sacar el dato entero: Nombre es su renglón; Personas y Mesa, su columna;
         el estado, su rótulo y su cartelito */
      var sin = !!es['sin' + d[0]];
      if (d[0] === 'Estado') { poner(k, 'display', sin ? 'none' : ''); poner(v, 'display', sin ? 'none' : ''); }
      else { var caja = d[0] === 'Nombre' ? v.closest('.row') : v.parentElement; if (caja && caja !== card) poner(caja, 'display', sin ? 'none' : ''); }
    });
  }

  function aplicarTodo() { Object.keys(SEC).forEach(function (k) { try { aplicar(k); } catch (e) {} }); }

  window.INVESTILO_SEC = { SEC: SEC, aplicar: aplicarTodo };

  if (!/^\/i\//.test(location.pathname)) return;   /* en el admin sólo se publican las tablas */

  /* ★ 5/11/2026 — maferypepe: «cuando despliegan la cantidad de personas, se ve
     en blanco». La lista que abre el <select> la dibuja el sistema con fondo
     blanco, y las opciones heredaban la letra clara de la sección oscura. */
  (function () {
    var s = document.createElement('style');
    s.id = 'opciones-legibles';
    s.textContent = 'select option,select optgroup{color:#1d1d1d!important;-webkit-text-fill-color:#1d1d1d!important;background:#fff!important}';
    (document.head || document.documentElement).appendChild(s);
  })();
  function arrancar() {
    if (!document.body) { setTimeout(arrancar, 60); return; }
    aplicarTodo();
    addEventListener('message', function () { setTimeout(aplicarTodo, 160); });
    var n = 0, t = setInterval(function () {
      aplicarTodo();
      if (++n > 40) { clearInterval(t); setInterval(aplicarTodo, 2000); }
    }, 450);
  }
  arrancar();
})();
