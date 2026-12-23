/* ===== INVITACIÓN EN DOS IDIOMAS (24/11/2026) ===================================
   Jazmín: «te pido esta muestra en dos idiomas, que aparezcan las dos
   traducciones: español e inglés».

   EL DATO — fx.bilingue = { on, trad }
     · on:   prendido / apagado.
     · trad: una traducción por renglón, así:
               Te esperamos => We look forward to seeing you
             (izquierda: el texto tal cual se ve en la invitación;
              derecha: cómo va en el otro idioma).
   QUÉ HACE: debajo de cada texto que está en la lista pone su traducción, más
   chica y en cursiva, con la misma letra y color. En los botones y rótulos
   cortos va al lado: «Confirmar asistencia / RSVP».
   PANEL: PRINCIPAL → «Invitación en dos idiomas». El botón «Traer los textos de
   la invitación» copia en la lista todos los textos que se ven, para completar
   sólo la derecha.
   ⚠️ Apagado NO HACE NADA: ninguna invitación entregada cambia.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invBilingue) return;
  if (!/^\/i\//.test(location.pathname) && !/[?&]preview=1/.test(location.search)) return;

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function clave(s) { return norm(s).toLowerCase(); }
  function cfg() { try { var f = (window.INVEV || {}).fx || {}; return f.bilingue || (f.estiloSec || {}).bilingue || {}; } catch (e) { return {}; } }
  function on() { var c = cfg(); return c.on === true || c.on === 'true'; }

  var mapa = {}, crudo = null;
  function leerMapa() {
    var t = String(cfg().trad || '');
    if (t === crudo) return mapa;
    crudo = t; mapa = {};
    t.split(/\r?\n/).forEach(function (l) {
      var i = l.indexOf('=>'); if (i < 0) return;
      var a = norm(l.slice(0, i)), b = norm(l.slice(i + 2));
      if (a && b) mapa[clave(a)] = b;
    });
    return mapa;
  }

  var INLINE_OK = /^(BR|SPAN|B|I|EM|STRONG|SMALL|SUP|SUB|U)$/;
  function esHoja(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT|OPTION|SVG|CANVAS|VIDEO|IFRAME)$/.test(el.nodeName)) return false;
    if (el.closest('.bi-en, #pr-compartir, #pr-corazon, #env, script, style')) return false;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (c.classList.contains('bi-en') || c.nodeName === 'BR') continue;
      if (!INLINE_OK.test(c.nodeName)) return false;
      /* si un hijo ya tiene texto propio, se traduce el hijo, no el padre
         («Toca el botón» + «Se abre la cámara…» van cada uno por su lado) */
      if (/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(c.textContent)) return false;
    }
    return true;
  }
  function textoPropio(el) {
    if (el.dataset && el.dataset.biOrig && (el.dataset.biNodo || el.textContent.indexOf(el.dataset.biOrig) === 0)) return el.dataset.biOrig;
    var t = '';
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 1 && n.classList.contains('bi-en')) return;
      t += n.nodeType === 3 ? n.nodeValue : (n.nodeName === 'BR' ? ' ' : n.textContent);
    });
    return norm(t);
  }
  function hojas() {
    var out = [];
    var raiz = document.querySelector('.frame') || document.body;
    [].forEach.call(raiz.querySelectorAll('*'), function (el) {
      if (!el.childNodes.length || !esHoja(el)) return;
      var t = textoPropio(el);
      if (t.length < 2 || !/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(t)) return;
      out.push([el, t]);
    });
    return out;
  }

  /* lo usa el panel para «Traer los textos de la invitación» */
  window.__invBilingue = {
    textos: function () {
      var vistos = {}, lista = [];
      hojas().forEach(function (h) {
        var el = h[0], t = h[1];
        if (!el.offsetWidth && !el.offsetHeight) return;
        if (vistos[clave(t)]) return; vistos[clave(t)] = 1; lista.push(t);
      });
      return lista;
    }
  };

  function corto(el, t) {
    if (/^(A|BUTTON|LABEL)$/.test(el.nodeName) || el.closest('a, button, .btn')) return true;
    return t.length <= 22 && parseFloat(getComputedStyle(el).fontSize) < 14;
  }

  var cssPuesto = false;
  function ponerCss() {
    if (cssPuesto) return; cssPuesto = true;
    var st = document.createElement('style'); st.id = 'inv-bilingue';
    st.textContent = '[data-bi-en][data-bi-m="c"]::after{content:" / " attr(data-bi-en);opacity:.82}' +
      '[data-bi-en][data-bi-m="l"]::after{content:attr(data-bi-en);display:block;font-size:.82em;font-style:italic;opacity:.85;margin-top:.35em;line-height:1.35;letter-spacing:normal;text-transform:none}';
    (document.head || document.documentElement).appendChild(st);
  }
  function sinAfter(el) {
    try { var c = getComputedStyle(el, '::after').content; return !c || c === 'none' || c === 'normal'; } catch (e) { return false; }
  }
  /* ★ 23/12 (Taller, emma-save: «cambie esto en inglés» — los textos fijos de la confirmación).
     fx.bilingue.reemplazar = true: en vez de poner la traducción DEBAJO, el texto se CAMBIA por la
     traducción (también los textos de ayuda de los casilleros: «Tu nombre y apellido»…).
     Sin la casilla no cambia nada: es la misma lista de traducciones de siempre. */
  function modoReemplazo() { var c = cfg(); return c.reemplazar === true || c.reemplazar === 'true'; }
  function deshacerReemplazo() {
    [].forEach.call(document.querySelectorAll('[data-bi-rep]'), function (e) {
      var n = [].filter.call(e.childNodes, function (x) { return x.nodeType === 3 && x.nodeValue.trim(); })[0];
      if (n) n.nodeValue = e.getAttribute('data-bi-rep'); e.removeAttribute('data-bi-rep'); e.removeAttribute('data-bi-rep-a');
    });
    [].forEach.call(document.querySelectorAll('[data-bi-rep-ph]'), function (i) {
      i.placeholder = i.getAttribute('data-bi-rep-ph'); i.removeAttribute('data-bi-rep-ph');
    });
  }
  function aplicarReemplazo() {
    var m = leerMapa();
    hojas().forEach(function (h) {
      var el = h[0], t = h[1];
      /* ya cambiado y nadie lo volvió a escribir */
      if (el.getAttribute('data-bi-rep-a') === t) return;
      var en = m[clave(t)];
      if (!en || en === t) return;
      var nodos = [].filter.call(el.childNodes, function (x) { return x.nodeType === 3 && x.nodeValue.trim(); });
      if (nodos.length !== 1) return;
      nodos[0].nodeValue = nodos[0].nodeValue.replace(/\S(?:[\s\S]*\S)?/, en);
      el.setAttribute('data-bi-rep', t); el.setAttribute('data-bi-rep-a', norm(en));
    });
    var raiz = document.querySelector('.frame') || document.body;
    [].forEach.call(raiz.querySelectorAll('input[placeholder], textarea[placeholder]'), function (i) {
      var p = norm(i.placeholder), en = m[clave(p)];
      if (!en || en === p) return;
      if (!i.hasAttribute('data-bi-rep-ph')) i.setAttribute('data-bi-rep-ph', i.placeholder);
      i.placeholder = en;
    });
  }
  function aplicar() {
    var activo = on();
    if (!activo || !modoReemplazo()) deshacerReemplazo();
    if (activo && modoReemplazo()) {
      [].forEach.call(document.querySelectorAll('[data-bi-en]'), function (e) { e.removeAttribute('data-bi-en'); e.removeAttribute('data-bi-m'); });
      [].forEach.call(document.querySelectorAll('.bi-en'), function (s) { s.remove(); });
      aplicarReemplazo();
      return;
    }
    if (!activo) {
      [].forEach.call(document.querySelectorAll('[data-bi-en]'), function (e) { e.removeAttribute('data-bi-en'); e.removeAttribute('data-bi-m'); });
      [].forEach.call(document.querySelectorAll('.bi-en'), function (s) { s.remove(); });
      [].forEach.call(document.querySelectorAll('[data-bi-orig]'), function (e) {
        var n = [].filter.call(e.childNodes, function (x) { return x.nodeType === 3 && x.nodeValue.trim(); })[0];
        if (n) n.nodeValue = (e.dataset.biNodo ? e.dataset.biNodo + ' ' : e.dataset.biOrig); delete e.dataset.biOrig; delete e.dataset.biNodo;
      });
      return;
    }
    ponerCss();
    var m = leerMapa(), claves = null;
    function buscar(t) {
      var en = m[clave(t)]; if (en) return en;
      /* textos cortados con «Ver más» (terminan en …): se buscan por el principio */
      var c = clave(t);
      if (/(…|\.\.\.)$/.test(c) && c.length > 30) {
        var pre = c.replace(/(…|\.\.\.)$/, '').trim();
        claves = claves || Object.keys(m);
        for (var i = 0; i < claves.length; i++) if (claves[i].indexOf(pre) === 0) return m[claves[i]];
      }
      return '';
    }
    hojas().forEach(function (h) {
      var el = h[0], t = h[1], en = buscar(t);
      /* botones flex (WhatsApp de contacto, etc.): un <span> más sería otra columna;
         la traducción va pegada al mismo texto */
      var cs = getComputedStyle(el).display;
      if (en && /flex|grid/.test(cs) && corto(el, t)) {
        var nodos = [].filter.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
        if (nodos.length === 1) {
          if (!el.dataset.biOrig) { el.dataset.biOrig = t; el.dataset.biNodo = nodos[0].nodeValue.replace(/\s+$/, ''); }
          /* sólo el texto del nodo (sin la flechita ▾ del <span>, que ya está al lado) */
          var v = (el.dataset.biNodo || el.dataset.biOrig) + ' / ' + en + ' ';
          if (nodos[0].nodeValue !== v) nodos[0].nodeValue = v;
          return;
        }
      }
      var ya = el.querySelector(':scope > .bi-en');
      /* ★ 4/12 (Jazmín, erendira-y-matthew: «algunas traducciones aparecen y desaparecen»): otros módulos
         reescriben el texto de títulos y frases cada medio segundo y se llevaban el <span>. Si el elemento
         no tiene ::after propio, la traducción se dibuja con ::after desde un atributo: el texto no se toca. */
      if (!en) { if (ya) ya.remove(); if (el.hasAttribute('data-bi-en')) { el.removeAttribute('data-bi-en'); el.removeAttribute('data-bi-m'); } return; }
      if (el.getAttribute('data-bi-m') || (!ya && sinAfter(el))) {
        if (ya) ya.remove();
        var mo = corto(el, t) ? 'c' : 'l';
        if (el.getAttribute('data-bi-en') !== en) el.setAttribute('data-bi-en', en);
        if (el.getAttribute('data-bi-m') !== mo) el.setAttribute('data-bi-m', mo);
        return;
      }
      if (ya && ya.getAttribute('data-t') === en) return;
      if (ya) ya.remove();
      var s = document.createElement('span');
      s.className = 'bi-en'; s.setAttribute('data-t', en);
      if (corto(el, t)) {
        s.textContent = ' / ' + en;
        s.style.cssText = 'opacity:.82';
      } else {
        s.textContent = en;
        s.style.cssText = 'display:block;font-size:.82em;font-style:italic;opacity:.85;margin-top:.35em;line-height:1.35';
      }
      el.appendChild(s);
    });
  }

  var n = 0, t = setInterval(function () { aplicar(); if (++n > 40) clearInterval(t); }, 500);
  setInterval(aplicar, 2000);
  addEventListener('message', function () { setTimeout(aplicar, 200); setTimeout(aplicar, 900); });
})();
