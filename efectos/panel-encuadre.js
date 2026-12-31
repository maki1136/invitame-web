/* ===== ENCUADRE DE LA PORTADA Y DE LA MINIATURA: ARRIBA · CENTRO · ABAJO =====
   Jazmín (11/11/2026): «Que en la portada se pueda mover la imagen. Que se pueda
   centrar, subir o bajar. Que se aplique para todas las miniaturas y las
   portadas» · «en la miniatura se pueda centrar, subir o bajar la foto».

   PORTADA: además de arrastrar la foto y del zoom, tres botones que ponen la
     foto arriba / al centro / abajo (cy = 0 / 50 / 100), y dos más para correrla
     de a poco (±10).
   MINIATURA AL COMPARTIR (1200 × 630): la foto se recorta en Cloudinary; los
     botones cambian por dónde se recorta (g_north / g_center / g_south) y la
     URL guardada queda ya recortada, así WhatsApp muestra lo que se eligió.
   Sólo vive en el panel.
   ============================================================================ */
(function () {
  'use strict';
  if (!/admin/.test(location.pathname) || window.__invEncuadre) return;
  window.__invEncuadre = 1;

  var BTN = 'padding:5px 10px;font-size:12px;border-radius:8px;border:1px solid #d4c3b6;background:#fff;cursor:pointer';
  function D_() { try { return (typeof D === 'object' && D) ? D : null; } catch (e) { return null; } }
  function fila(titulo, botones) {
    var f = document.createElement('div');
    f.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px;font-size:12px;font-weight:600';
    var s = document.createElement('span'); s.textContent = titulo; f.appendChild(s);
    botones.forEach(function (b) {
      var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.style.cssText = BTN;
      x.onclick = function (e) { e.preventDefault(); b[1](); }; f.appendChild(x);
    });
    return f;
  }

  /* ---- portada ---- */
  function ponerCy(v) {
    var d = D_(); if (!d) return;
    v = Math.max(0, Math.min(100, Math.round(v)));
    /* ★ 2/12 (Maki: «habíamos quedado en que no se toca eso viejo»): el encuadre nuevo del celular
       sólo corre en las invitaciones donde alguien usó ESTOS botones (marca fx.encuadreMovil).
       Una invitación vieja con cy=100 de antes que se vuelve a guardar queda como estaba. */
    try { if (!d.fx) d.fx = {}; d.fx.encuadreMovil = true; } catch (e) {}
    if (typeof setB === 'function') { setB('cx', d.cx == null ? 50 : d.cx); setB('cy', v); }
    else { d.cy = v; if (typeof postPreview === 'function') postPreview(); }
  }
  function portada() {
    var z = document.querySelector('.zoomrow');
    if (!z || z.parentNode.querySelector('[data-encuadre="portada"]')) return;
    var f = fila('Encuadre de la portada:', [
      ['⬆ Arriba', function () { ponerCy(0); }],
      ['Centro', function () { ponerCy(50); }],
      ['⬇ Abajo', function () { ponerCy(100); }],
      ['Subir un poco', function () { var d = D_(); ponerCy((d && d.cy != null ? +d.cy : 50) - 10); }],
      ['Bajar un poco', function () { var d = D_(); ponerCy((d && d.cy != null ? +d.cy : 50) + 10); }]
    ]);
    f.setAttribute('data-encuadre', 'portada');
    z.parentNode.insertBefore(f, z.nextSibling);
  }

  /* ---- miniatura ---- */
  var CLAVES = ['img_c_imagen-miniatura-al-compartir', 'img_c_im-gen-miniatura-al-compartir', 'img_f-im-gen-miniatura-al-compartir', 'img_f-imagen-miniatura-al-compartir'];
  function encuadrar(url, g) {
    if (!/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)) return '';
    url = url.replace(/\/image\/upload\/c_fill,(?:w_1200,h_630,g_[a-z_]+|g_[a-z_]+,w_1200,h_630)\//, '/image/upload/');
    return url.replace('/image/upload/', '/image/upload/c_fill,w_1200,h_630,g_' + g + '/');
  }
  function miniatura() {
    var d = D_(); if (!d) return;
    document.querySelectorAll('button').forEach(function (b) {
      var oc = b.getAttribute('onclick') || '';
      var m = oc.match(/usarImgDe\('([^']*miniatura-al-compartir[^']*)','([^']+)','portada'\)/);
      if (!m) return;
      var fil = b.parentNode;
      if (!fil || fil.parentNode.querySelector('[data-encuadre="mini"]')) return;
      var key = m[1], id = m[2];
      var poner = function (g) {
        var dd = D_(); var u = dd && (dd[key] || CLAVES.map(function (k) { return dd[k]; }).filter(Boolean)[0]);
        if (!u) { alert('Primero subí la foto de la miniatura (o tocá «Usar la portada»).'); return; }
        var n = encuadrar(u, g);
        if (!n) { alert('Esta foto no está en Cloudinary: subila con «Subir imagen» para poder encuadrarla.'); return; }
        dd[key] = n;
        var prev = document.getElementById('prev-' + id);
        if (prev && typeof fotoCargadaHtml === 'function') { try { prev.innerHTML = fotoCargadaHtml(n, key, id); } catch (e) {} }
        else if (prev) { var im = prev.querySelector('img'); if (im) im.src = n; }
        if (typeof postPreview === 'function') { try { postPreview(); } catch (e) {} }
        if (typeof marcarCambios === 'function') { try { marcarCambios(); } catch (e) {} }
      };
      var f = fila('Encuadre de la miniatura:', [
        ['⬆ Arriba', function () { poner('north'); }],
        ['Centro', function () { poner('center'); }],
        ['⬇ Abajo', function () { poner('south'); }],
        ['Automático (caras)', function () { poner('faces'); }]
      ]);
      f.setAttribute('data-encuadre', 'mini');
      fil.parentNode.insertBefore(f, fil.nextSibling);
    });
  }

  /* ---- ★ 30/12 (Jazmín y Maki, mejora 261229-224830-nt73): ENCUADRE AUTOMÁTICO CON LAS CARAS ----
     «hoy hay que centrarlas a mano y muchas veces les corta las cabezas». Al SUBIR una foto de
     portada nueva (o con el botón «Encuadrar con las caras»), Cloudinary dice dónde están las
     caras (c_thumb,g_faces,fl_getinfo: ojos, nariz y boca de cada una) y el panel elige el
     encuadre (cx, cy y, si hace falta, un poco de zoom cz) para que en el celular (393×852) las
     cabezas entren completas, con aire arriba, y queden ARRIBA de los nombres.
     · Sólo corre por una acción en el panel: subir la foto o tocar el botón. Las invitaciones
       entregadas no cambian (nadie les sube una foto nueva). Fotos de las muestras (subcarpetas
       de Cloudinary) no se tocan solas.
     · Modelo de la portada medido en el motor: #pbg con inset −8 % arriba y abajo, fondo
       «auto cz%» en cx% cy%, ken burns 1,05→1,2 (se mira el peor de los dos). Con «Sin zoom»:
       inset 0 y sin escala. Con «Foto entera» no se calcula (se ve toda). Con fx.encuadreMovil
       se suma el corrimiento de encuadre-movil.js.
     · Deja la marca fx.encuadreAuto = { url, caras, cx, cy, cz }. */
  var EA = { espera: 0, antes: null, haciendo: '' };
  function urlInfo(u) {   /* la detección va como ÚLTIMO paso: las caras vienen en el espacio de la foto que se ve */
    var m = String(u || '').split('?')[0].match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/);
    if (!m) return '';
    var resto = m[2].split('/'), i = 0, TR = /^[a-z]{1,3}_[^,\/]+(,[a-z]{1,3}_[^,\/]+)*$/;
    while (i < resto.length - 1 && TR.test(resto[i])) i++;
    return m[1] + resto.slice(0, i).concat(['c_thumb,g_faces,w_200,h_200,fl_getinfo']).concat(resto.slice(i)).join('/');
  }
  function medidaFoto(u, cb) { var im = new Image(); im.onload = function () { cb(im.naturalWidth, im.naturalHeight); }; im.onerror = function () { cb(0, 0); }; im.src = u; }
  function esDeCliente(u) {   /* lo que sube el panel va a la raíz invitame/<código> (las muestras, en subcarpetas) */
    return /res\.cloudinary\.com\/[^?#]*\/invitame\/[^\/?#]+$/.test(String(u || '').split('?')[0]) || /res\.cloudinary\.com\/[^?#]*\/upload\/(v\d+\/)?[^\/?#]+$/.test(String(u || '').split('?')[0]);
  }
  function cajaCabezas(lm) {
    var b = null;
    lm.forEach(function (f) {
      if (!f || !f.r_eye || !f.l_eye) return;
      var ey = (f.r_eye.y + f.l_eye.y) / 2, my = f.mouth_r && f.mouth_l ? (f.mouth_r.y + f.mouth_l.y) / 2 : ey + Math.abs(f.l_eye.x - f.r_eye.x);
      var xs = [f.r_eye.x, f.l_eye.x].concat(f.mouth_r ? [f.mouth_r.x, f.mouth_l.x] : []);
      var u = Math.max(my - ey, Math.abs(f.l_eye.x - f.r_eye.x), 4);
      var c = { t: ey - 2.4 * u, b: my + 1.1 * u, l: Math.min.apply(null, xs) - 1.3 * u, r: Math.max.apply(null, xs) + 1.3 * u };
      b = b ? { t: Math.min(b.t, c.t), b: Math.max(b.b, c.b), l: Math.min(b.l, c.l), r: Math.max(b.r, c.r) } : c;
    });
    return b;
  }
  function limiteNombres() {   /* dónde empiezan los textos de la portada en el celular, en fracción del alto (medido en la miniatura) */
    try {
      var fr = document.querySelector('iframe'); var dd = fr && fr.contentDocument; if (!dd) return 0.64;
      var po = dd.querySelector('.portada'); if (!po) return 0.64;
      var pr = po.getBoundingClientRect(), top = 1;
      ['#pv-kick', '#pv-names', '#pv-gname'].forEach(function (s) {
        var e = dd.querySelector(s); if (!e) return; var r = e.getBoundingClientRect();
        /* medido 30/12: los textos de la portada quedan a una distancia FIJA del borde de abajo
           (miniatura 560 px ↔ celular 852 px: misma distancia en px), así que se pasa a celular así */
        if (r.height > 4 && r.width > 4) top = Math.min(top, pr.height >= 800 ? (r.top - pr.top) / pr.height : 1 - (pr.bottom - r.top) / 852);
      });
      return top < 0.3 || top > 0.95 ? 0.64 : top - 0.025;
    } catch (e) { return 0.64; }
  }
  function calcular(w, h, caja, d, bajo) {
    var W = 393, H = 852, pf = (d.fx && d.fx.portadaFoto) || {}, sz = pf.sinZoom === true;
    var ins = sz ? 0 : 68, Hp = H + 2 * ins, escalas = sz ? [1] : [1.05, 1.2];
    var mov = !!(d.fx && d.fx.encuadreMovil === true);
    var vt = 0.05 * H, vb = bajo * H, hl = 0.04 * W, hr = 0.96 * W;
    var cz0 = Math.max(100, parseFloat(d.cz) || 100), mejor = null;
    for (var cz = 100; cz <= 170; cz += 2) {
      var bh = cz / 100 * Hp, bw = bh * w / h; if (bw < W) continue;
      var k = bh / h;
      for (var cy = 0; cy <= 100; cy += 1) {
        var oy = -ins + cy / 100 * (Hp - bh), dy = mov && Math.abs(cy - 50) >= 1 ? (50 - cy) / 50 * 0.32 * Hp : 0;
        var fuera = 0;
        escalas.forEach(function (S) {
          var c = -ins + Hp / 2, t = c + S * (oy + caja.t * k - c) + dy * S, b = c + S * (oy + caja.b * k - c) + dy * S;
          fuera = Math.max(fuera, Math.max(0, vt - t) + Math.max(0, b - vb));
        });
        var costo = fuera * 1000 + Math.abs(cz - cz0) * 3 + Math.abs(cy - 50) * 0.05;
        if (!mejor || costo < mejor.costo) mejor = { costo: costo, fuera: fuera, cz: cz, cy: cy, k: k, bw: bw };
      }
    }
    if (!mejor) return null;
    var mx = null;
    for (var cx = 0; cx <= 100; cx += 1) {
      var ox = cx / 100 * (W - mejor.bw), f2 = 0, cen = 0;
      escalas.forEach(function (S) {
        var c = W / 2, l = c + S * (ox + caja.l * mejor.k - c), r = c + S * (ox + caja.r * mejor.k - c);
        f2 = Math.max(f2, Math.max(0, hl - l) + Math.max(0, r - hr)); cen = Math.abs((l + r) / 2 - c);
      });
      var cc = f2 * 1000 + cen * 0.2;
      if (!mx || cc < mx.costo) mx = { costo: cc, cx: cx, fuera: f2 };
    }
    return { cx: mx.cx, cy: mejor.cy, cz: mejor.cz, entra: mejor.fuera < 1 && mx.fuera < 1 };
  }
  function avisoEA(txt, ok) {
    var s = document.querySelector('[data-encuadre-auto]'); if (!s) return;
    s.textContent = txt; s.style.color = ok ? '#2e7d4f' : '#a0522d';
  }
  function encuadreAuto(manual) {
    var d = D_(); if (!d || !d.cover) { if (manual) avisoEA('Primero subí la foto de portada.', false); return; }
    var url = d.cover, info = urlInfo(url);
    if (!info) { if (manual) avisoEA('Esta foto no está en Cloudinary: subila con «Subir imagen» para encuadrarla sola.', false); return; }
    if ((d.fx && d.fx.portadaFoto && d.fx.portadaFoto.entera === true)) { if (manual) avisoEA('Con «Foto entera» se ve toda la foto: no hace falta encuadrar.', true); return; }
    if (EA.haciendo === url) return; EA.haciendo = url;
    avisoEA('Buscando las caras…', true);
    fetch(info).then(function (r) { return r.json(); }).then(function (j) {
      EA.haciendo = '';
      var dd = D_(); if (!dd || dd.cover !== url) return;
      var lm = (j && j.landmarks && j.landmarks[0]) || [];
      medidaFoto(url, function (w, h) { if (D_() && D_().cover === url) seguir(lm, w, h); });
    }).catch(function () { EA.haciendo = ''; if (manual) avisoEA('No pude leer la foto en Cloudinary. Probá de nuevo.', false); });
    function seguir(lm, w, h) {
      var dd = D_();
      var caja = lm.length && w && h ? cajaCabezas(lm) : null;
      if (!caja) { avisoEA('No encontré caras en esta foto: encuadrala a mano con los botones.', false); return; }
      caja.t = Math.max(0, caja.t); caja.l = Math.max(0, caja.l); caja.r = Math.min(w, caja.r); caja.b = Math.min(h, caja.b);
      var bajo = limiteNombres(), res = calcular(w, h, caja, dd, bajo), quieta = false;
      if (!res) { avisoEA('No pude calcular el encuadre: hacelo a mano con los botones.', false); return; }
      var n = lm.length === 1 ? '1 cara' : lm.length + ' caras';
      dd.fx = dd.fx || {};
      var pf = dd.fx.portadaFoto || {};
      if (!res.entra && pf.sinZoom !== true) {
        /* con el zoom lento y el margen del parallax se pierde la parte de arriba de la foto:
           si las cabezas están muy arriba, se prueba con la foto QUIETA («sin zoom») */
        var dq = { cz: dd.cz, fx: Object.assign({}, dd.fx, { portadaFoto: Object.assign({}, pf, { sinZoom: true }) }) };
        var rq = calcular(w, h, caja, dq, bajo);
        if (rq && rq.entra) { res = rq; quieta = true; }
      }
      if (!res.entra) {   /* con ningún encuadre entran: no se toca nada, se avisa (regla F: pedir otra foto) */
        avisoEA('⚠ ' + n + ': con esta foto no entran las cabezas completas con ningún encuadre. Probá «Foto entera» o pedí otra foto.', false);
        return;
      }
      if (quieta) {
        dd.fx.portadaFoto = Object.assign({}, pf, { sinZoom: true });
        try { [].forEach.call(document.querySelectorAll('label'), function (l) { if (/QUIETA, sin zoom/.test(l.textContent)) { var c = l.querySelector('input[type=checkbox]') || (l.htmlFor && document.getElementById(l.htmlFor)) || (l.parentNode && l.parentNode.querySelector('input[type=checkbox]')); if (c) c.checked = true; } }); } catch (e) {}
      }
      dd.fx.encuadreAuto = { url: url, caras: lm.length, cx: res.cx, cy: res.cy, cz: res.cz, sinZoom: quieta };
      if (typeof setB === 'function') { setB('cz', res.cz); setB('cx', res.cx); setB('cy', res.cy); }
      else { dd.cx = res.cx; dd.cy = res.cy; dd.cz = res.cz; if (typeof postPreview === 'function') postPreview(); }
      try { var zr = document.querySelector('.zoomrow input[type=range]'); if (zr) zr.value = res.cz; } catch (e) {}
      avisoEA('✔ Encuadre automático: ' + n + ', cabezas completas y arriba de los nombres' + (quieta ? ' (con la foto quieta, sin zoom)' : '') + '. Revisalo en la miniatura.', true);
    }
  }
  function vigilarPortada() {
    var d = D_(); if (!d) return;
    var z = document.querySelector('[data-encuadre="portada"]');
    if (z && !z.querySelector('[data-encuadre-auto-btn]')) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = '✨ Encuadrar con las caras'; b.style.cssText = BTN + ';border-color:#b06a7e';
      b.setAttribute('data-encuadre-auto-btn', ''); b.onclick = function (e) { e.preventDefault(); EA.haciendo = ''; encuadreAuto(true); };
      var s = document.createElement('div'); s.setAttribute('data-encuadre-auto', ''); s.style.cssText = 'flex-basis:100%;font-weight:400;font-size:11.5px;margin-top:2px';
      z.appendChild(b); z.appendChild(s);
    }
    /* foto nueva SUBIDA con «Subir foto» de la portada (#coverfile): no al abrir la invitación
       ni al elegir una muestra. La subida tarda: se espera el cambio de D.cover hasta 2 min. */
    if (EA.espera && d.cover !== EA.antes) {
      EA.espera = 0;
      if (d.cover && esDeCliente(d.cover) && !(d.fx && d.fx.encuadreAuto && d.fx.encuadreAuto.url === d.cover)) encuadreAuto(false);
    } else if (EA.espera && Date.now() - EA.espera > 120000) EA.espera = 0;
  }
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || t.id !== 'coverfile' || !t.files || !t.files[0]) return;
    var d = D_(); EA.antes = d ? d.cover : null; EA.espera = Date.now();
  }, true);

  setInterval(function () { try { portada(); miniatura(); vigilarPortada(); } catch (e) {} }, 900);
  window.INVENCUADRE = { encuadrar: encuadrar, auto: encuadreAuto, calcular: calcular };
})();
