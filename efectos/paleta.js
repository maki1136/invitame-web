/* ===== LA PALETA DE LA INVITACIÓN ============================================

   Hasta ahora los colores de la invitación eran campos sueltos que se cargaban
   de a uno. Por eso no había dos invitaciones que se vieran parejas. Este
   módulo agrega UNA elección que pinta toda la invitación de una sola vez.

   Cómo se enciende:  INVEV.fx.paleta.id = 'terracota-arena'
   Cómo se apaga:     INVEV.fx.paleta.id = ''

   ⚠️ EL COLOR CARGADO A MANO LE GANA A LA PALETA.
      De las doce variables, sólo DOS se pueden elegir a mano en el panel:

        · `color`               → --verde y --sec-col-v
        · `fx.sobre.selloColor` → --seal-c

      En esas, si el campo tiene algo cargado se usa ESE color. Las otras diez
      no tienen campo (salen del tema o de la hoja de estilos), así que ahí la
      paleta manda siempre sin pisarle una decisión a nadie.

   ⚠️ "GANA EL DE A MANO" SE ESCRIBE, NO SE OMITE.  ← esto costó un bug
      La primera versión resolvía la precedencia NO poniendo la variable. Pero
      repintar empieza por limpiar(), y limpiar() le borraba a esas variables el
      valor que había escrito EL MOTOR: quedaban vacías y el color principal
      salía cualquier cosa. Ahora las tres se escriben siempre —con el color a
      mano si hay, con el de la paleta si no—, así que el resultado no depende
      de en qué orden carguen el motor, los datos y este archivo.

   ⚠️ LA LISTA DE PALETAS VIVE ACÁ Y EN NINGÚN OTRO LADO. El panel la lee de
      window.INVPALETAS. Si se copia a otro archivo, tarde o temprano una copia
      queda vieja y la muestra deja de coincidir con la invitación.
   ============================================================================ */
(function () {
  'use strict';

  /* --- las 20 paletas -------------------------------------------------------
     verde   = principal oscuro (nombres y títulos)     oro   = metálico
     verde2  = variante más oscura                      lino  = papel base
     sage    = acento medio                             lino2 = papel claro
     sageCl  = acento claro                             cream = crema de fondos
     muted   = texto secundario                         seal  = color del lacre
     metal   = 'oro' | 'plata' (define el lacre y los filetes)

     Los acentos están medidos: ninguno baja de 4,6:1 contra su papel, y ningún
     principal baja de 7:1. Si se toca un color, volver a medirlo. --------- */
  var PALETAS = [
    { id:'terracota-arena', nombre:'Terracota y arena', metal:'oro',
      verde:'#6b3f2e', verde2:'#52301f', sage:'#975c39', sageCl:'#e2b394', oro:'#c19a6b',
      lino:'#f4efe6', lino2:'#faf7f1', cream:'#eee6d6', muted:'#6e6058', seal:'#8a4b32' },
    { id:'vino-rosa-seca', nombre:'Vino y rosa seca', metal:'oro',
      verde:'#5a2333', verde2:'#411824', sage:'#8e4257', sageCl:'#d9a3ad', oro:'#b9a56a',
      lino:'#f5efe9', lino2:'#fbf7f4', cream:'#eee3dc', muted:'#6b5b5b', seal:'#6d2b3c' },
    { id:'azul-noche-plata', nombre:'Azul noche y plata', metal:'plata',
      verde:'#1f2a44', verde2:'#141d31', sage:'#3f5878', sageCl:'#a8b8c9', oro:'#9aa3ad',
      lino:'#f2f3f5', lino2:'#fafbfc', cream:'#e7e9ec', muted:'#5c6470', seal:'#26364f' },
    { id:'oliva-crema', nombre:'Oliva y crema', metal:'oro',
      verde:'#3d4426', verde2:'#2b3019', sage:'#667044', sageCl:'#bcc39e', oro:'#bfa76a',
      lino:'#f5f2e7', lino2:'#fbf9f2', cream:'#ece7d6', muted:'#65644f', seal:'#4a5330' },
    { id:'blush-oro', nombre:'Blush y oro', metal:'oro',
      verde:'#6a4a45', verde2:'#4e3532', sage:'#9d5a52', sageCl:'#f0cfc7', oro:'#c9ab72',
      lino:'#f8f1ec', lino2:'#fdf9f6', cream:'#f1e5dd', muted:'#6f615c', seal:'#a8756c' },
    { id:'salvia-marfil', nombre:'Salvia y marfil', metal:'oro',
      verde:'#44513f', verde2:'#313b2d', sage:'#61705c', sageCl:'#c3cfbc', oro:'#bda87a',
      lino:'#f4f3ec', lino2:'#fbfaf6', cream:'#e9e8dd', muted:'#616655', seal:'#3a5643' },
    { id:'lavanda-perla', nombre:'Lavanda y gris perla', metal:'plata',
      verde:'#463b52', verde2:'#332a3d', sage:'#756786', sageCl:'#c5bad2', oro:'#a5a0a8',
      lino:'#f4f2f6', lino2:'#fbfafc', cream:'#e9e6ee', muted:'#615c69', seal:'#54466a' },
    { id:'mostaza-lino', nombre:'Mostaza y lino', metal:'oro',
      verde:'#5b4626', verde2:'#42321a', sage:'#84672e', sageCl:'#dfc78c', oro:'#c8a75c',
      lino:'#f6f1e4', lino2:'#fcf9f1', cream:'#eee6d2', muted:'#6b6047', seal:'#8a6a2c' },
    { id:'coral-arena', nombre:'Coral y arena', metal:'oro',
      verde:'#6d3b33', verde2:'#512922', sage:'#a7523f', sageCl:'#f0bcae', oro:'#c8a179',
      lino:'#f8f0e9', lino2:'#fdf8f4', cream:'#f0e3d8', muted:'#70605a', seal:'#a85442' },
    { id:'bosque-cobre', nombre:'Bosque y cobre', metal:'oro',
      verde:'#25382c', verde2:'#182619', sage:'#4d6b52', sageCl:'#a5bda8', oro:'#b57f4d',
      lino:'#f2f2ea', lino2:'#faf9f4', cream:'#e6e6da', muted:'#57604f', seal:'#2f4a35' },
    { id:'malva-humo', nombre:'Malva y humo', metal:'plata',
      verde:'#4f3f47', verde2:'#3a2d34', sage:'#7f6772', sageCl:'#cdbcc4', oro:'#a49ba0',
      lino:'#f5f2f3', lino2:'#fcfafb', cream:'#eae5e7', muted:'#645b60', seal:'#5d4551' },
    { id:'durazno-crema', nombre:'Durazno y crema', metal:'oro',
      verde:'#6b4a35', verde2:'#4f3524', sage:'#966139', sageCl:'#f2ceac', oro:'#cba876',
      lino:'#f9f2e9', lino2:'#fdf9f4', cream:'#f1e6d7', muted:'#6f6154', seal:'#a56f45' },
    { id:'petroleo-oro-viejo', nombre:'Petróleo y oro viejo', metal:'oro',
      verde:'#1e3a3d', verde2:'#132628', sage:'#3f6165', sageCl:'#a3bcbe', oro:'#b09256',
      lino:'#f1f3f2', lino2:'#f9fbfa', cream:'#e4e8e7', muted:'#546160', seal:'#27484b' },
    { id:'ciruela-champan', nombre:'Ciruela y champán', metal:'oro',
      verde:'#42283a', verde2:'#2f1b29', sage:'#754a68', sageCl:'#c2a4b8', oro:'#cbb489',
      lino:'#f6f2ee', lino2:'#fcf9f7', cream:'#ebe3dc', muted:'#645763', seal:'#54314a' },
    { id:'cafe-caramelo', nombre:'Café y caramelo', metal:'oro',
      verde:'#402a1e', verde2:'#2c1c13', sage:'#7d5334', sageCl:'#cda87e', oro:'#c09a63',
      lino:'#f5efe6', lino2:'#fbf8f2', cream:'#ece2d3', muted:'#6a5b4c', seal:'#5c3a22' },
    { id:'azul-cielo-oro', nombre:'Azul cielo, petróleo y dorado', metal:'oro',
      verde:'#1f4b5c', verde2:'#163a47', sage:'#3b6a7c', sageCl:'#bcd2df', oro:'#a8843e',
      lino:'#dce9f3', lino2:'#e8f1f8', cream:'#f2f7fb', muted:'#2c5868', seal:'#1f4b5c' },
    { id:'celeste-polvo', nombre:'Celeste polvo y blanco', metal:'plata',
      verde:'#2f4453', verde2:'#20313c', sage:'#537287', sageCl:'#b6cbd8', oro:'#9fabb2',
      lino:'#f2f5f7', lino2:'#fafcfd', cream:'#e6ecf0', muted:'#5a666e', seal:'#3b5567' },
    { id:'oxido-verde-seco', nombre:'Óxido y verde seco', metal:'oro',
      verde:'#5c3524', verde2:'#432618', sage:'#79693e', sageCl:'#cdc094', oro:'#bb8f57',
      lino:'#f4f0e6', lino2:'#fbf8f2', cream:'#eae3d3', muted:'#69604e', seal:'#7a452a' },
    { id:'negro-oro', nombre:'Negro y oro', metal:'oro',
      verde:'#1c1a17', verde2:'#100f0d', sage:'#4a453d', sageCl:'#a8a196', oro:'#c2a35f',
      lino:'#f4f2ee', lino2:'#fbfaf8', cream:'#e8e5df', muted:'#5b564e', seal:'#26231f' },
    { id:'menta-nacar', nombre:'Menta y nácar', metal:'plata',
      verde:'#2f4a42', verde2:'#1f342e', sage:'#4e7468', sageCl:'#b3cfc5', oro:'#a6b0aa',
      lino:'#f1f5f3', lino2:'#f9fcfa', cream:'#e5ebe8', muted:'#576560', seal:'#3a5d52' },
    { id:'cobre-chocolate', nombre:'Cobre y chocolate', metal:'oro',
      verde:'#33231c', verde2:'#221612', sage:'#8c5637', sageCl:'#d3a785', oro:'#b8834e',
      lino:'#f4eee7', lino2:'#fbf8f4', cream:'#eae0d4', muted:'#655449', seal:'#5e3620' },
    /* 10/11/2026 · Línea Roja (White Swan): terciopelo carmesí y marfil. Medido
       contra #f3ebdd: principal 9,9:1 · acento 6,4:1 · texto chico 5,8:1. */
    { id:'carmesi-marfil', nombre:'Carmesí y marfil', metal:'oro',
      verde:'#6e1420', verde2:'#55101a', sage:'#9a2a33', sageCl:'#e3b9b4', oro:'#b89a5e',
      lino:'#f3ebdd', lino2:'#faf6ee', cream:'#ece1cf', muted:'#6b5650', seal:'#7a1622' },
    /* 10/11/2026 · Línea Roja (Pasarela): negro de pasarela y plata, papel blanco frío. */
    { id:'negro-plata', nombre:'Negro y plata', metal:'plata',
      verde:'#161616', verde2:'#0a0a0a', sage:'#4d4f53', sageCl:'#c9cbcf', oro:'#a7aab0',
      lino:'#f1f1ef', lino2:'#fafafa', cream:'#e4e4e2', muted:'#56585c', seal:'#2b2c2e' },
    /* 11/11/2026 · XV rosa sobre blanco (referencia de Jazmín «Paola Sofía»): botones rosa vivo. */
    { id:'rosa-coral', nombre:'Rosa coral y blanco', metal:'oro',
      verde:'#c4566a', verde2:'#a8435a', sage:'#e0808f', sageCl:'#f6d3d8', oro:'#c9a46a',
      lino:'#fdf7f7', lino2:'#ffffff', cream:'#f8e9eb', muted:'#7a5a60', seal:'#c4566a' },
    /* 12/11/2026 · Encaje y nácar (reel @thedigitalyes): lila perlado y plata. */
    { id:'lila-plata', nombre:'Lila perlado y plata', metal:'plata',
      verde:'#6d6175', verde2:'#564b5e', sage:'#9a8da3', sageCl:'#e3dbe8', oro:'#a9a7b0',
      lino:'#f3eff5', lino2:'#faf8fb', cream:'#e9e2ed', muted:'#6f6676', seal:'#8d8796' },
    /* 6/12/2026 · Color del año Pantone 2027, «Aqua Splash» 14-4812 (#85CED1), pedido de
       marketing (muestra marina-y-leonardo). El acento claro ES el Pantone. Medido contra
       el papel #f5efe6: principal 10,5:1 · acento medio 4,8:1 · texto chico 6,3:1.
       ⚠️ Sobre el aqua, letra siempre oscura (blanco no pasa). */
    { id:'aqua-arena', nombre:'Aqua Splash (Pantone 2027) y arena', metal:'oro',
      verde:'#1f3b40', verde2:'#14292d', sage:'#2a7477', sageCl:'#85ced1', oro:'#b89e6a',
      lino:'#f5efe6', lino2:'#fbf8f3', cream:'#dfcbb2', muted:'#4a5a5c', seal:'#2f6e72' },
    /* 30/12/2026 · las tres muestras de boda que pidió Jazmín. Medidas contra su papel
       (principal · acento · texto chico): 9,5 · 5,2 · 6,1 | 11 · 5,1 · 6,1 | 7,9 · 5 · 5,6 */
    { id:'turquesa-coral', nombre:'Turquesa y coral', metal:'oro',
      verde:'#17494e', verde2:'#0f3236', sage:'#2a7278', sageCl:'#f6b8a8', oro:'#d98b76',
      lino:'#faf9f6', lino2:'#ffffff', cream:'#e6f1f0', muted:'#4a6366', seal:'#e0705f' },
    { id:'marfil-dorado', nombre:'Marfil, rosa empolvado y dorado', metal:'oro',
      verde:'#3a342c', verde2:'#26221c', sage:'#80622b', sageCl:'#e6cfc6', oro:'#b08d4f',
      lino:'#f6f2ed', lino2:'#fdfbf8', cream:'#ecdfd8', muted:'#66594e', seal:'#a8843e' },
    { id:'encaje-malva', nombre:'Encaje, arena y malva', metal:'oro',
      verde:'#5a4336', verde2:'#402e25', sage:'#744c5b', sageCl:'#dcc6cb', oro:'#b89a74',
      lino:'#f6f2ec', lino2:'#fdfaf5', cream:'#ebe2d6', muted:'#6d5a4c', seal:'#b39a7c' }
  ];

  /* el panel arma las tarjetas leyendo de acá */
  window.INVPALETAS = PALETAS;

  /* ★ 19/11/2026 · LA PALETA PROPIA (Jazmín: «tiene que estar la opción de
     colocar paletas de colores personalizadas, para poder colocar los colores
     de los clientes»). fx.paleta.id = 'propia' y fx.paleta.propia =
     {verde, sage, oro, lino}: el principal, el acento, el metal y el papel.
     Las otras seis variables SALEN de esas cuatro, y el principal, el acento y
     el texto chico se CORRIGEN solos hasta leerse (7 · 4,6 · 5 contra el
     papel), igual que se midieron las de fábrica. Se publica como una entrada
     más de INVPALETAS (id 'propia'), así la encuentran todos los módulos que
     buscan la paleta por id (botones, perla, vestimenta, colección…).
     ⚠️ Opt-in: sólo cambia algo si alguien elige «Paleta propia». */
  function hex(c) { c = String(c || '').trim(); if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : ''; }
  function rgb(c) { c = hex(c); return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function aHex(r) { return '#' + r.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mezcla(a, b, k) { var x = rgb(a), y = rgb(b); return aHex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * k; })); }
  function lum(c) { return rgb(c).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function aHsl(c) { var x = rgb(c).map(function (v) { return v / 255; }), mx = Math.max.apply(null, x), mn = Math.min.apply(null, x), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === x[0] ? (x[1] - x[2]) / d + (x[1] < x[2] ? 6 : 0) : mx === x[1] ? (x[2] - x[0]) / d + 2 : (x[0] - x[1]) / d + 4; h /= 6; } return [h, s, l]; }
  function deHsl(h, s, l) { function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    if (!s) return aHex([l * 255, l * 255, l * 255]); var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return aHex([f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255]); }
  /* se oscurece (o aclara, si el papel es oscuro) SIN perder el tono: un rosa sigue siendo rosa, más profundo */
  function legible(c, papel, min) { var hsl = aHsl(c), baja = lum(papel) > 0.35, r = c, n = 0;
    while (contraste(r, papel) < min && n++ < 50) { hsl[2] = Math.max(0, Math.min(1, hsl[2] + (baja ? -0.02 : 0.02))); r = deHsl(hsl[0], hsl[1], hsl[2]); } return r; }
  function armarPropia(o) {
    o = o || {};
    var lino = hex(o.lino) || '#f5f1ea', verde0 = hex(o.verde) || '#3d3329', sage0 = hex(o.sage) || '#8a6a4f', oro = hex(o.oro) || '#c2a35f';
    var verde = legible(verde0, lino, 7), sage = legible(sage0, lino, 4.6);
    var x = rgb(oro), mx = Math.max.apply(null, x), mn = Math.min.apply(null, x), sat = mx ? (mx - mn) / mx : 0;
    var r = { id: 'propia', nombre: 'Paleta propia', propia: true, metal: sat < 0.18 ? 'plata' : 'oro',
      verde: verde, verde2: mezcla(verde, lum(lino) > 0.35 ? '#000000' : '#ffffff', 0.25), sage: sage, sageCl: mezcla(sage0, lino, 0.6), oro: oro,
      lino: lino, lino2: mezcla(lino, '#ffffff', 0.6), cream: mezcla(lino, verde, 0.07), muted: legible(mezcla(verde, '#808080', 0.45), lino, 5), seal: verde };
    r.ajustes = [];
    if (verde !== verde0) r.ajustes.push('principal');
    if (sage !== sage0) r.ajustes.push('acento');
    return r;
  }
  window.INVPALETA_ARMAR = armarPropia;
  function propiaDe(ev) { try { var p = ((ev || {}).fx || {}).paleta || {}; return p.id === 'propia' ? (p.propia || {}) : null; } catch (e) { return null; } }
  function ponerPropia(o) {
    var nueva = armarPropia(o), i;
    for (i = 0; i < PALETAS.length; i++) if (PALETAS[i].id === 'propia') { for (var k in nueva) PALETAS[i][k] = nueva[k]; return PALETAS[i]; }
    PALETAS.push(nueva); return nueva;
  }

  /* ---- LOS DOS GRUPOS ---------------------------------------------------- */

  /* 1) SIN CAMPO A MANO: la paleta manda siempre.
        Estos colores no se pueden elegir en el panel (salen del tema o de la
        hoja de estilos), así que ponerlos no le pisa una decisión a nadie.

        --sec-col es el fondo de las secciones claras. NO es un lujo: la regla
        del motor es .sec { background: var(--sec-col) }, y sale del TEMA. Sin
        esto, la paleta se aplicaba a medias. */
  var SIEMPRE = {
    verde2: ['--verde2'],
    sage  : ['--sage'],
    sageCl: ['--sage-cl'],
    oro   : ['--oro'],
    lino  : ['--lino'],
    lino2 : ['--lino2'],
    cream : ['--cream', '--sec-col'],
    muted : ['--muted']
  };

  /* 2) CON CAMPO A MANO: gana el color cargado; si no hay, va el de la paleta.
        Se escriben SIEMPRE (ver la nota de arriba: omitirlas las borraba). */
  var CON_CAMPO = {
    verde: {
      vars: ['--verde', '--sec-col-v'],
      aMano: function () { return (window.INVEV || {}).color || ''; }
    },
    seal: {
      vars: ['--seal-c'],
      aMano: function () {
        var fx = (window.INVEV || {}).fx || {};
        return (fx.sobre || {}).selloColor || '';
      }
    }
  };

  function buscar(id) {
    if (!id) return null;
    if (id === 'propia') { var pp = propiaDe(window.INVEV); return pp ? ponerPropia(pp) : null; }
    for (var i = 0; i < PALETAS.length; i++) if (PALETAS[i].id === id) return PALETAS[i];
    return null;
  }

  function leerId() {
    try {
      var fx = (window.INVEV && window.INVEV.fx) || {};
      var p  = fx.paleta || {};
      if (p.id) return String(p.id);
    } catch (e) {}
    /* la zona de prueba y los muestrarios pueden forzarla por la URL */
    try {
      var u = new URLSearchParams(location.search).get('paleta');
      if (u) return u;
    } catch (e) {}
    return '';
  }

  var raiz = document.documentElement;
  var puestas = [];

  function limpiar() {
    for (var i = 0; i < puestas.length; i++) raiz.style.removeProperty(puestas[i]);
    puestas = [];
    raiz.removeAttribute('data-paleta');
  }

  /* ⚠️⚠️ LA COLECCIÓN MANDA SOBRE LA PALETA.  (17/9/2026)
     Perlas y Marfil no son «los colores de la boda»: son el PAPEL y la TINTA
     del diseño. Este módulo reescribe sus variables cada 1,5 s con `!important`
     en el `<html>`, así que la colección no podía tener color propio: Marfil
     quedaba VIOLETA con la paleta lavanda, y ni una hoja de estilo ni un
     `setProperty(..., 'important')` le ganaban — la vuelta siguiente lo
     reponía. Perseguir clases una por una era el error: es UNA paleta.
     → La colección publica en `window.INVCOLPALETA` las variables que son
       SUYAS ({'--verde':'#…'}) y este módulo las pinta con ESE valor. Deja de
       pelearse consigo mismo, y las que la colección NO reclama (los acentos)
       siguen siendo de la pareja. */
  function deLaColeccion() {
    /* ★ 28/10: con «Pintar también la colección» la paleta manda (paleta-coleccion.js) */
    try { if (window.INVPALETA_MANDA && window.INVPALETA_MANDA()) return window.INVPALETA_COLECCION(); } catch (e) {}
    var c = window.INVCOLPALETA;
    return (c && typeof c === 'object') ? c : null;
  }

  /* qué variables van y con qué color, mirando qué hay cargado a mano */
  function loQueVa(pal) {
    var plan = [], k, i;

    if (pal) {
      for (k in SIEMPRE) {
        if (!Object.prototype.hasOwnProperty.call(SIEMPRE, k) || !pal[k]) continue;
        for (i = 0; i < SIEMPRE[k].length; i++) plan.push([SIEMPRE[k][i], pal[k]]);
      }

      for (k in CON_CAMPO) {
        if (!Object.prototype.hasOwnProperty.call(CON_CAMPO, k) || !pal[k]) continue;
        var r = CON_CAMPO[k];
        var valor = r.aMano() || pal[k];      /* ← acá gana el de a mano */
        for (i = 0; i < r.vars.length; i++) plan.push([r.vars[i], valor]);
      }
    }

    /* y acá gana la colección: se le saca a la paleta lo que la colección
       reclamó y se pinta con el color de la colección. Vale también sin
       paleta elegida: el papel de la colección no depende de eso. */
    var col = deLaColeccion();
    if (col) {
      for (i = plan.length - 1; i >= 0; i--) if (col[plan[i][0]]) plan.splice(i, 1);
      for (k in col) {
        if (Object.prototype.hasOwnProperty.call(col, k) && col[k]) plan.push([k, col[k]]);
      }
    }

    return plan;
  }

  function pintar(pal) {
    limpiar();
    var plan = loQueVa(pal);
    for (var i = 0; i < plan.length; i++) {
      raiz.style.setProperty(plan[i][0], plan[i][1], 'important');
      puestas.push(plan[i][0]);
    }
    if (pal) raiz.setAttribute('data-paleta', pal.id);
  }

  var firmaAnterior = null;
  var pintando = false;

  function sigueAplicada(pal) {
    var plan = loQueVa(pal);
    if (!plan.length) return puestas.length === 0;
    if (plan.length !== puestas.length) return false;
    for (var i = 0; i < plan.length; i++) {
      var hay = raiz.style.getPropertyValue(plan[i][0]).trim().toLowerCase();
      if (hay !== String(plan[i][1]).toLowerCase()) return false;
    }
    return true;
  }

  function sincronizar() {
    if (pintando) return;
    var id  = leerId();
    var pal = buscar(id);
    var firma = id === 'propia' ? id + JSON.stringify(propiaDe(window.INVEV) || {}) : id;
    if (firma === firmaAnterior && sigueAplicada(pal)) return;
    firmaAnterior = firma;
    pintando = true;
    try { pintar(pal); } finally { pintando = false; }
  }

  sincronizar();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sincronizar, { once: true });
  }

  /* El panel manda los datos en vivo por postMessage, no por la base. */
  window.addEventListener('message', function () { setTimeout(sincronizar, 0); }, false);

  /* Red de seguridad: el motor termina de escribir sus cosas un rato después de
     que carga esto, y los datos pueden llegar tarde. */
  var esPrevia = /[?&]preview=1/.test(location.search);
  setInterval(sincronizar, esPrevia ? 400 : 1500);
})();
