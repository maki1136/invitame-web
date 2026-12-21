/* ===== TEMÁTICA «PASAPORTE» (XV de viaje) =====================================
   21/12/2026 · Maki mandó el reel DhI1dOLyUpL («Si tu hija cumple XV en 2027»):
   «Ármame esta muestra… la quiero igual, mírala bien, y obvio fotos y textos
   nuestros». Muestra: valentina-pasaporte-mis15.

   QUÉ HACE (todo con la misma invitación de siempre, sólo cambia cómo se ve):
   1. APERTURA: el pasaporte rosa («PASAPORTE · MIS XV AÑOS», brújula dorada y
      el nombre de la quinceañera en dorado) con un avioncito dorado atado con
      un hilo. Al tocar, el avión sale volando con una estela de brillitos, el
      pasaporte baja y destapa el pase de abordar.
   2. PORTADA = el pase de abordar: franja rosa, la foto, «Mis XV años», el
      nombre, el apellido, la fecha, el día y la hora, el lugar, y el talón
      troquelado con flores y un avioncito. Los datos entran de a uno.
   3. LA CARTA = tarjeta «Con mucha ilusión» con las personas y flores silvestres.
   4. GALERÍA = «Diario de viaje»: fotos tipo instantánea apiladas.
   5. VENTANILLA del avión con la cuenta regresiva («Despegamos en»).
   6. DÓNDE Y CUÁNDO = «Datos del vuelo»: cada evento es un pase de abordar.
   7. VESTIMENTA = «Tu equipaje»: la etiqueta de la maleta con el código.
   8. REGALOS = el sobre rosa con lacre del que sale la tarjeta.
   9. CONFIRMACIÓN = «Check-in» («Pasajero», «Sí, voy a bordo» / «No podré volar»).
  10. CIERRE «Te espero a bordo».
   Más las nubes de acuarela, los avioncitos y las rutas punteadas.

   VIENE APAGADO. Sólo se prende con INVEV.fx.pasaporte.on === true (se prende
   desde el panel: PRINCIPAL → «Temática Pasaporte»). Ninguna invitación
   entregada lo tiene, así que no cambia nada de lo que ya está en el aire.

   Todos los textos se pueden cambiar desde el panel (fx.pasaporte.*); lo que
   no se carga sale de los datos de la invitación (nombre, fecha, lugares).
   ============================================================================ */
(function () {
  'use strict';
  var CL = 'https://res.cloudinary.com/oc8cgqt4/image/upload/';
  var IMG = {
    pasaporte: CL + 'f_auto,q_auto,w_700/invitame/pasaporte/png-pasaporte-1.png',
    avion:     CL + 'f_auto,q_auto,w_260/invitame/pasaporte/png-avion-1.png',
    etiqueta:  CL + 'f_auto,q_auto,w_560/invitame/pasaporte/png-etiqueta-2.png',
    sobre:     CL + 'f_auto,q_auto,w_720/invitame/pasaporte/png-sobre-1.png',
    ventana:   CL + 'f_auto,q_auto,w_620/invitame/pasaporte/png-ventana-1.png',
    marmol:    CL + 'f_auto,q_auto,w_900/invitame/pasaporte/marmol-a-1.jpg',
    guirnalda: CL + 'c_crop,y_540,h_290,w_768,x_0/f_auto,q_auto,w_700/invitame/pasaporte/guirnalda-a-1.jpg',
    silvestres:CL + 'c_crop,y_600,h_776,w_768,x_0/f_auto,q_auto,w_700/invitame/pasaporte/silvestres-a-1.jpg',
    cielo:     CL + 'f_auto,q_auto,w_760/invitame/pasaporte/cielo-2.jpg',
    nube1:     CL + 'f_auto,q_auto,w_420/invitame/pasaporte/png-nube0-1.png',
    nube3:     CL + 'f_auto,q_auto,w_420/invitame/pasaporte/png-nube1-1.png',
    nube2:     CL + 'f_auto,q_auto,w_360/invitame/pasaporte/png-nube2-1.png'
  };
  /* colores medidos para que pasen el piso de contraste sobre el mármol (#f6dcd8) y la tarjeta crema:
     oro 4,1 (títulos grandes, piso 4) · rosa 5,2 (sobretítulos) · botón 5,7 con letra blanca · tinta 6,2 */
  var ORO = '#8a6428', ROSA = '#a24a63', ROSA2 = '#93405a', TINTA = '#5e4b4e', CREMA = '#fdf8f1', BOTON = '#a24a63';

  function cfg() { try { return ((window.INVEV || {}).fx || {}).pasaporte || {}; } catch (e) { return {}; } }
  function ev() { return window.INVEV || {}; }
  function on() { return cfg().on === true; }
  function t(k, def) { var v = cfg()[k]; v = (v == null ? '' : String(v)).trim(); return v || def; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function nombre() { return String(ev().n1 || '').trim() || 'Valentina'; }

  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function fechaObj() { var f = String(ev().fecha || ''); var d = new Date(f); return isNaN(d) ? null : d; }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function fechaPuntos() { var d = fechaObj(); return d ? dos(d.getDate()) + ' · ' + dos(d.getMonth() + 1) + ' · ' + d.getFullYear() : ''; }
  function horaTexto(d) { var h = d.getHours(), m = d.getMinutes(), pm = h >= 12; var hh = h % 12 || 12; return hh + ':' + dos(m) + ' ' + (pm ? 'p. m.' : 'a. m.'); }
  function diaHora() { var d = fechaObj(); return d ? DIAS[d.getDay()] + ' · ' + horaTexto(d) : ''; }
  function fechaLarga() { var d = fechaObj(); if (!d) return ''; var s = DIAS[d.getDay()]; return s.charAt(0).toUpperCase() + s.slice(1) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
  function lugarPrincipal() {
    var e = ev(); var c = t('lugar', '');
    if (c) return c;
    return String(e.ev2sub && e.ev2t ? (e.ev2dir || '').split(',')[0] : (e.ev1dir || '').split(',')[0] || '').trim();
  }

  /* ─────────────────────────── estilos ─────────────────────────── */
  var HOJA_ID = 'pp-hoja';
  function css() {
    var H = 'html[data-pasaporte] ';
    return [
      H + '{--pp-oro:' + ORO + ';--pp-rosa:' + ROSA + ';--pp-rosa2:' + ROSA2 + ';--pp-tinta:' + TINTA + ';--pp-crema:' + CREMA + '}',
      /* fondo de mármol (si la invitación no trae su propio video de fondo) */
      H + 'body{background:#f7e9e6 url(' + IMG.marmol + ') center top/100% auto repeat-y fixed !important}',
      /* todas las secciones sobre el mármol, sin color pleno */
      H + '.sec, ' + H + '.sec.verde, ' + H + 'section.pase{background:transparent !important;background-image:none !important;box-shadow:none !important}',
      H + '.sec .inv-banda-deco, ' + H + '.sec .adorno{display:none !important}',
      H + 'body section.sec h2, ' + H + 'body section.sec h2 *{font-family:"Pinyon Script",cursive !important;font-weight:400 !important;font-style:normal !important;color:#8a6428 !important;-webkit-text-fill-color:#8a6428 !important;font-size:46px !important;line-height:1.15 !important;letter-spacing:0 !important;text-transform:none !important;text-shadow:0 1px 0 rgba(255,255,255,.6) !important}',
      H + 'body section.sec .kick, ' + H + 'body section.pase .t{font-family:Montserrat,sans-serif !important;font-style:normal !important;font-weight:500 !important;font-size:10.5px !important;line-height:1.6 !important;letter-spacing:.32em !important;text-transform:uppercase !important;color:var(--pp-rosa2) !important;-webkit-text-fill-color:var(--pp-rosa2) !important}',
      H + '#reg-adorno{display:none !important}',
      H + '.hotel, ' + H + '.hotel *:not(a):not(button){color:var(--pp-tinta) !important;-webkit-text-fill-color:var(--pp-tinta) !important}',
      H + '.sec .kick{font-family:Montserrat,sans-serif !important;font-size:10.5px !important;letter-spacing:.32em !important;text-transform:uppercase !important;color:var(--pp-rosa2) !important}',
      H + '.sec p, ' + H + '.sec .addr, ' + H + '.sec .sub{color:var(--pp-tinta) !important;font-family:"Cormorant Garamond",serif !important}',
      H + 'body .sec .btn, ' + H + 'body .sec a.btn, ' + H + 'body .sec button.btn, ' + H + 'body .evento .btnrow > *, ' + H + 'body #reg-btns a, ' + H + 'body .sec a.wsp, ' + H + 'body .tv-btn, ' + H + 'body #filtro-abrir, ' + H + 'body #gal-entrar, ' + H + 'body .sec .si-como button{background:var(--pp-rosa2) !important;color:#fff !important;border:0 !important;border-radius:6px !important;font-family:Montserrat,sans-serif !important;font-size:11px !important;letter-spacing:.18em !important;text-transform:uppercase !important;box-shadow:0 6px 14px rgba(207,109,139,.25) !important}',

      /* nubes y avioncitos sueltos */
      '.pp-nube{position:absolute;pointer-events:none;opacity:.9;z-index:0;animation:ppDeriva 11s ease-in-out infinite alternate}',
      '@keyframes ppDeriva{from{transform:translateX(-26px)}to{transform:translateX(34px)}}',
      /* el cielo de atrás: nubes que cruzan y un avioncito que pasa cada tanto (detrás de todo) */
      '#pp-cielo{position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden}',
      '#pp-cielo .pc-n{position:absolute;left:0;opacity:.75;will-change:transform;animation:ppCruza linear infinite}',
      '@keyframes ppCruza{from{transform:translateX(-45vw)}to{transform:translateX(110vw)}}',
      'html[data-pasaporte] body section{position:relative;z-index:1}',
      'html[data-pasaporte],html[data-pasaporte] body{overflow-x:hidden}',
      /* ruta punteada con el avión que la recorre */
      '.pp-avioncito{position:absolute;width:22px;height:22px;pointer-events:none;z-index:1;color:var(--pp-oro)}',
      '.pp-ruta{display:block;width:78%;max-width:320px;height:70px;margin:8px auto 0;position:relative;z-index:1}',
      H + '.sec{position:relative;overflow:hidden}',
      H + '.sec > *{position:relative;z-index:1}',

      /* ───── APERTURA ───── */
      '#pp-ap{position:fixed;inset:0;z-index:300;background:#f7e9e6 url(' + IMG.marmol + ') center/cover;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:opacity .9s ease}',
      '#pp-ap.fuera{opacity:0;pointer-events:none}',
      '#pp-ap .pp-ap-kick{position:absolute;left:0;right:0;text-align:center;color:var(--pp-tinta);font-family:Montserrat,sans-serif;font-size:9.5px;letter-spacing:.34em;text-transform:uppercase;transition:opacity .6s}',
      '#pp-ap .pp-ap-kick i{display:block;font-family:"Pinyon Script",cursive;font-style:normal;text-transform:none;letter-spacing:0;font-size:30px;color:var(--pp-oro);margin-top:4px}',
      '#pp-ap .pp-escena{position:absolute;inset:0}',
      '#pp-ap .pp-pase-atras{position:absolute;background:var(--pp-crema);border-radius:12px;box-shadow:0 10px 30px rgba(120,60,70,.16);overflow:hidden;transition:clip-path 1.25s cubic-bezier(.55,.05,.4,1)}',
      '#pp-ap .pp-pase-atras:before{content:"";position:absolute;left:0;right:0;top:0;height:27px;background:var(--pp-rosa)}',
      '#pp-ap.baja .pp-pase-atras{clip-path:inset(0 0 0 0 round 12px) !important}',
      '#pp-ap .pp-libro{position:absolute;transition:transform 1.25s cubic-bezier(.55,.05,.4,1)}',
      '#pp-ap .pp-libro img{width:100%;height:100%;display:block;filter:drop-shadow(0 14px 22px rgba(110,50,60,.25))}',
      '#pp-ap .pp-libro .pp-nom{position:absolute;left:0;right:0;bottom:13%;text-align:center;font-family:"Pinyon Script",cursive;font-size:clamp(40px,13vw,58px);line-height:1;background:linear-gradient(100deg,#b08040,#f1d9a0 40%,#c39b58 60%,#e9cc8e);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 0 rgba(90,40,20,.25))}',
      '#pp-ap .pp-hilo{position:absolute;height:2px;background:linear-gradient(90deg,#b8914e,#f0d79e,#b8914e);box-shadow:0 1px 1px rgba(80,40,20,.3);transition:opacity .5s,transform .6s}',
      '#pp-ap .pp-avion{position:absolute;filter:drop-shadow(0 6px 6px rgba(90,40,30,.35));transition:transform 1.6s cubic-bezier(.45,0,.25,1),opacity .4s 1.3s;will-change:transform}',
      '#pp-ap canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
      '#pp-ap .pp-toca{position:absolute;bottom:7%;left:0;right:0;text-align:center;font-family:Montserrat,sans-serif;font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--pp-rosa2);animation:ppLat 1.8s ease-in-out infinite}',
      '@keyframes ppLat{0%,100%{opacity:.45}50%{opacity:1}}',
      '#pp-ap.vuela .pp-avion{transform:translate(230%,-420%) rotate(10deg) scale(.6)}',
      '#pp-ap.vuela .pp-hilo{opacity:0;transform:scaleX(.2)}',
      '#pp-ap.vuela .pp-toca,#pp-ap.vuela .pp-ap-kick{opacity:0;animation:none}',
      '#pp-ap.baja .pp-libro{transform:translateY(118%)}',

      /* ───── PORTADA = PASE DE ABORDAR ───── */
      H + 'section.portada{background:transparent !important;min-height:100vh;display:flex;align-items:center;justify-content:center}',
      H + 'section.portada > .c, ' + H + 'section.portada > .pveil, ' + H + 'section.portada > #pbg, ' + H + 'section.portada > video, ' + H + 'section.portada > .scrollcue{display:none !important}',
      '.pp-pase{position:relative;z-index:2;width:min(76vw,330px);margin:0 auto;background:var(--pp-crema);border-radius:12px;box-shadow:0 10px 30px rgba(120,60,70,.16);overflow:hidden;text-align:center;font-family:"Cormorant Garamond",serif;color:var(--pp-tinta)}',
      '.pp-pase .pp-franja{background:var(--pp-rosa);color:#fff;font-family:Montserrat,sans-serif;font-size:8px;letter-spacing:.34em;text-transform:uppercase;padding:8px 6px}',
      '.pp-pase .pp-foto{width:43%;aspect-ratio:3/4;margin:16px auto 10px;padding:5px;background:#fff;box-shadow:0 3px 10px rgba(0,0,0,.12);border:1px solid #eee}',
      '.pp-pase .pp-foto img{width:100%;height:100%;object-fit:cover;display:block}',
      '.pp-pase .pp-k{font-family:Montserrat,sans-serif;font-size:8.5px;letter-spacing:.34em;text-transform:uppercase;color:var(--pp-tinta)}',
      '.pp-pase .pp-n{font-family:"Pinyon Script",cursive;font-size:48px;line-height:1.05;margin:2px 0;color:'+ORO+'}',
      '.pp-pase .pp-ap{font-family:Montserrat,sans-serif;font-size:8.5px;letter-spacing:.3em;text-transform:uppercase;margin-bottom:10px}',
      '.pp-pase .pp-f{font-size:22px;letter-spacing:.12em;color:#5a4a4c}',
      '.pp-pase .pp-dh{font-family:Montserrat,sans-serif;font-size:8.5px;letter-spacing:.26em;text-transform:uppercase;margin-top:3px}',
      '.pp-pase .pp-l{font-style:italic;font-size:15px;margin:8px 0 4px}',
      '.pp-pase .pp-corte{position:relative;margin:12px 0 0;border-top:1.5px dashed #e3cfc8;height:0}',
      '.pp-pase .pp-corte:before,.pp-pase .pp-corte:after{content:"";position:absolute;top:-10px;width:18px;height:18px;border-radius:50%;background:#f3dedb}',
      '.pp-pase .pp-corte:before{left:-9px}.pp-pase .pp-corte:after{right:-9px}',
      '.pp-pase .pp-talon{position:relative;height:84px;background:url(' + IMG.guirnalda + ') center 62%/64% auto no-repeat;mix-blend-mode:multiply;opacity:.9}',
      '.pp-pase .pp-talon svg{position:absolute;right:22%;top:8px;width:20px;height:20px;color:var(--pp-oro)}',
      '.pp-pase .pp-in{opacity:0;transform:translateY(6px);transition:opacity .7s ease,transform .7s ease}',
      '.pp-pase.vivo .pp-in{opacity:1;transform:none}',

      /* ───── CARTA «Con mucha ilusión» ───── */
      H + '#carta-sec #cartafx, ' + H + '#carta-sec #cf-kick, ' + H + '#carta-sec #cf-h2c{display:none !important}',
      '.pp-carta{position:relative;width:min(86vw,360px);margin:0 auto;background:var(--pp-crema);box-shadow:0 8px 26px rgba(120,60,70,.13);padding:26px 22px 0;text-align:center;color:var(--pp-tinta);font-family:"Cormorant Garamond",serif}',
      '.pp-carta:before{content:"";position:absolute;inset:8px;border:1px solid #dcc6a8;pointer-events:none}',
      '.pp-carta .pp-c-t{font-family:"Pinyon Script",cursive;font-size:34px;color:var(--pp-oro);margin:6px 0 4px}',
      '.pp-carta .pp-c-x{font-size:15.5px;line-height:1.45}',
      '.pp-carta .pp-c-firma{font-family:"Pinyon Script",cursive;font-size:28px;color:var(--pp-oro);margin:6px 0 10px}',
      '.pp-carta .pp-c-rel{font-family:Montserrat,sans-serif;font-size:8.5px;letter-spacing:.26em;text-transform:uppercase;margin-top:10px}',
      '.pp-carta .pp-c-nm{font-style:italic;font-size:16px}',
      '.pp-carta .pp-c-flores{height:120px;margin:10px -22px 0;background:url(' + IMG.silvestres + ') center bottom/100% auto no-repeat;mix-blend-mode:multiply}',
      '.pp-carta svg{width:26px;height:26px;color:var(--pp-oro)}',
      /* la sección de personas ya va dentro de la carta */
      H + 'section.sec[data-pp-personas]{display:none !important}',

      /* ───── GALERÍA = DIARIO DE VIAJE ───── */
      H + '#car.carousel{position:relative;width:min(74vw,310px) !important;height:min(96vw,400px) !important;margin:10px auto 0 !important;overflow:visible !important;background:none !important}',
      H + '#car.carousel img{position:absolute !important;inset:0 !important;width:100% !important;height:100% !important;object-fit:cover !important;background:#fff !important;padding:10px 10px 46px !important;box-sizing:border-box !important;box-shadow:0 8px 22px rgba(90,40,50,.22) !important;opacity:1 !important;border-radius:2px !important;transition:transform .6s ease !important}',
      H + '#car.carousel img:not(.on){transform:rotate(-4deg) translate(-6px,6px) !important;z-index:0 !important}',
      H + '#car.carousel img:not(.on):nth-of-type(2n){transform:rotate(3.5deg) translate(8px,4px) !important}',
      H + '#car.carousel img.on{z-index:2 !important;transform:rotate(-1deg) !important}',
      H + '#car.carousel .ar{z-index:3 !important;background:rgba(255,255,255,.8) !important;color:var(--pp-rosa2) !important}',
      '.pp-toca-fotos{font-family:Montserrat,sans-serif;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--pp-tinta);text-align:center;margin-top:16px}',

      /* ───── VENTANILLA + CUENTA ───── */
      '.pp-vent{padding:40px 0 30px;text-align:center}',
      '.pp-vent .pp-v-box{position:relative;width:min(58vw,250px);margin:0 auto}',
      '.pp-vent .pp-v-img{width:100%;display:block;position:relative;z-index:2;filter:drop-shadow(0 12px 20px rgba(90,40,50,.18))}',
      /* adentro de la ventanilla pasan las nubes (va encima del cielo de la foto, debajo del borde) */
      '.pp-vent .pp-v-cielo{position:absolute;z-index:3;left:17.5%;top:18.5%;width:63%;height:65%;border-radius:44%/30%;overflow:hidden;background:url(' + IMG.cielo + ') 0 50%/auto 100% repeat-x;animation:ppCielo 22s linear infinite;box-shadow:inset 0 0 18px rgba(120,80,90,.35)}',
      '.pp-vent .pp-v-cielo i{position:absolute;width:70%;height:30%;top:30%;left:0;background:url(' + IMG.nube3 + ') center/contain no-repeat;opacity:.9;animation:ppNubeV 6s linear infinite}',
      '.pp-vent .pp-v-cielo i + i{top:58%;width:55%;animation-duration:9s;animation-delay:-4s}',
      '@keyframes ppCielo{from{background-position:0 50%}to{background-position:-760px 50%}}',
      '@keyframes ppNubeV{from{transform:translateX(150%)}to{transform:translateX(-160%)}}',
      '.pp-vent .pp-v-t{font-family:"Pinyon Script",cursive;font-size:42px;margin:16px 0 10px;color:'+ORO+'}',
      '.pp-cuenta{display:flex;justify-content:center;gap:8px}',
      '.pp-cuenta div{background:'+BOTON+';color:#fff;width:62px;padding:9px 0 7px;border-radius:4px}',
      H + '.pp-cuenta div b, ' + H + '.pp-cuenta div span{color:#fff !important;-webkit-text-fill-color:#fff !important}',
      '.pp-cuenta b{display:block;font-family:"Cormorant Garamond",serif;font-size:26px;font-weight:500;line-height:1}',
      '.pp-cuenta span{font-family:Montserrat,sans-serif;font-size:7.5px;letter-spacing:.22em;text-transform:uppercase}',

      /* ───── DÓNDE Y CUÁNDO = DATOS DEL VUELO (un solo pase) ───── */
      H + 'section .evento{display:none !important}',
      '.pp-vuelo{position:relative;width:min(86vw,350px);margin:18px auto 10px;background:var(--pp-crema);border-radius:16px;box-shadow:0 10px 28px rgba(120,60,70,.14);overflow:hidden;text-align:left;color:var(--pp-tinta)}',
      '.pp-vuelo .pp-vf{background:'+BOTON+';color:#fff;-webkit-text-fill-color:#fff;text-align:center;font-family:Montserrat,sans-serif;font-size:9.5px;letter-spacing:.38em;text-transform:uppercase;padding:16px 8px}',
      '.pp-vuelo .pp-vb{padding:6px 24px 14px}',
      '.pp-vuelo .pp-vr{padding:14px 0 12px;border-bottom:1px solid #eadcd4}',
      '.pp-vuelo .pp-vsin{border-bottom:0}',
      '.pp-vuelo .pp-lab{font-family:Montserrat,sans-serif;font-size:7.5px;letter-spacing:.28em;text-transform:uppercase;color:#7a6668;margin-bottom:4px}',
      '.pp-vuelo .pp-val{font-family:"Cormorant Garamond",serif;font-size:17px;color:var(--pp-tinta)}',
      '.pp-vuelo .pp-gr{font-size:23px}',
      '.pp-vuelo .pp-vn{font-family:"Pinyon Script",cursive;color:'+ORO+';font-size:27px}',
      '.pp-vuelo .pp-vcols{display:flex;justify-content:space-between;gap:8px}',
      '.pp-vuelo .pp-vcols > div{flex:1}',
      '.pp-vuelo .pp-dir{font-family:"Cormorant Garamond",serif;font-size:13.5px;color:#6c595b;margin-top:3px;line-height:1.3}',
      '.pp-vuelo .pp-votra{font-family:"Cormorant Garamond",serif;font-style:italic;font-size:13.5px;color:#6c595b;margin:-2px 0 10px}',
      '.pp-vuelo .pp-vbtn{display:flex;flex-direction:column;gap:9px;margin:6px 0 6px}',
      '.pp-vuelo .pp-vb-btn{display:block;text-align:center;padding:12px 10px !important;text-decoration:none}',
      '.pp-vuelo .pp-vpie{position:relative;height:74px;border-top:1.5px dashed #e3cfc8;background:url(' + IMG.guirnalda + ') 92% 70%/46% auto no-repeat;mix-blend-mode:multiply}',
      '.pp-vuelo .pp-vpie:before,.pp-vuelo .pp-vpie:after{content:"";position:absolute;top:-11px;width:20px;height:20px;border-radius:50%;background:#f3dedb}',
      '.pp-vuelo .pp-vpie:before{left:-10px}.pp-vuelo .pp-vpie:after{right:-10px}',
      '.pp-vuelo .pp-vpie svg{position:absolute;left:26px;top:24px;width:22px;height:22px;color:'+ORO+'}',
      H + '.evento{background:var(--pp-crema) !important;border-radius:12px !important;box-shadow:0 8px 24px rgba(120,60,70,.13) !important;overflow:hidden !important;border:0 !important;text-align:left !important;max-width:360px;margin-left:auto !important;margin-right:auto !important}',
      H + '.evento .ph{display:none !important}',
      H + '.evento .pp-ev-franja{background:'+BOTON+' !important;color:#fff !important;-webkit-text-fill-color:#fff !important;text-align:center;font-family:Montserrat,sans-serif;font-size:9px;letter-spacing:.34em;text-transform:uppercase;padding:12px 6px}',
      H + '.evento .bd{padding:14px 20px 10px !important}',
      H + '.evento h3{display:none !important}',
      H + '.evento .pp-ev-campos{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin:2px 0 10px}',
      H + '.evento .pp-ev-campos .pp-c3{grid-column:1/-1}',
      H + '.evento .pp-lab{font-family:Montserrat,sans-serif;font-size:7.5px;letter-spacing:.26em;text-transform:uppercase;color:#7a6668}',
      H + '.evento .pp-val{font-family:"Cormorant Garamond",serif;font-size:17px;color:var(--pp-tinta)}',
      H + '.evento .pp-val.pp-gr{font-size:22px}',
      H + '.evento .sub, ' + H + '.evento .addr{display:none !important}',
      H + '.evento .pp-dir{font-family:"Cormorant Garamond",serif;font-size:13.5px;color:#6c595b;margin-top:-6px}',
      H + '.evento .pp-ev-pie{position:relative;height:60px;margin:6px -20px -10px;border-top:1.5px dashed #e3cfc8;background:url(' + IMG.guirnalda + ') 80% 70%/70% auto no-repeat;mix-blend-mode:multiply}',
      H + '.evento .pp-ev-pie svg{position:absolute;left:24px;top:18px;width:20px;height:20px;color:var(--pp-oro)}',

      /* ───── VESTIMENTA = TU EQUIPAJE ───── */
      '.pp-equipaje{position:relative;width:min(56vw,230px);margin:6px auto 14px}',
      '.pp-equipaje img{width:100%;display:block;filter:drop-shadow(0 12px 18px rgba(90,40,50,.2));transform-origin:50% 2%;animation:ppMece 5s ease-in-out infinite}',
      '@keyframes ppMece{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}',
      '.pp-equipaje .pp-eq-txt{position:absolute;left:18%;right:18%;top:56%;transform:translateY(-50%);text-align:center;animation:ppMece 5s ease-in-out infinite;transform-origin:50% -120%}',
      '.pp-equipaje .pp-eq-k{font-family:Montserrat,sans-serif;font-size:7px;letter-spacing:.22em;text-transform:uppercase;color:var(--pp-tinta)}',
      '.pp-equipaje .pp-eq-v{font-family:"Cormorant Garamond",serif;font-size:21px;color:#4f4244;margin-top:2px;line-height:1.1}',

      /* ───── REGALOS = SOBRE CON LACRE ───── */
      '.pp-regalo{position:relative;width:min(80vw,330px);margin:10px auto 4px;padding-top:150px}',
      '.pp-regalo .pp-r-carta{position:absolute;left:7%;right:7%;top:150px;background:#fffdf9;box-shadow:0 4px 14px rgba(90,40,50,.12);padding:16px 14px 60px;text-align:center;transition:transform 1.4s cubic-bezier(.3,.7,.2,1);transform:translateY(0)}',
      '.pp-regalo.abierto .pp-r-carta{transform:translateY(-150px)}',
      '.pp-regalo .pp-r-carta b{display:block;font-family:"Pinyon Script",cursive;font-weight:400;font-size:24px;color:var(--pp-tinta)}',
      '.pp-regalo .pp-r-carta span{display:block;font-family:"Cormorant Garamond",serif;font-size:13.5px;line-height:1.35;color:var(--pp-tinta)}',
      '.pp-regalo img{position:relative;z-index:2;width:100%;display:block;filter:drop-shadow(0 10px 16px rgba(90,40,50,.18))}',
      '.pp-evento-num{text-align:center;margin:12px 0 10px}',
      '.pp-evento-num div{font-family:Montserrat,sans-serif;font-size:8px;letter-spacing:.26em;text-transform:uppercase;color:#7a6668}',
      '.pp-evento-num b{font-family:"Cormorant Garamond",serif;font-weight:500;font-size:22px;letter-spacing:.12em;color:var(--pp-tinta)}',
      H + 'section.pp-regalos-sec > p.reveal{display:none !important}',

      /* ───── RSVP = CHECK-IN ───── */
      H + '.rsvpform{background:var(--pp-crema) !important;border:1px solid #ecdcd4 !important;border-radius:8px !important;box-shadow:0 8px 24px rgba(120,60,70,.1) !important;padding:18px 18px 14px !important;text-align:left !important}',
      H + '.rsvpform label{font-family:Montserrat,sans-serif !important;font-size:8px !important;letter-spacing:.26em !important;text-transform:uppercase !important;color:var(--pp-tinta) !important}',
      H + '.rsvpform input, ' + H + '.rsvpform textarea, ' + H + '.rsvpform select{background:transparent !important;border:0 !important;border-bottom:1px solid #d9c3bd !important;border-radius:0 !important;color:var(--pp-tinta) !important;font-family:"Cormorant Garamond",serif !important;font-style:italic;font-size:16px !important}',
      H + '.rsvpform .rsvp-fila .et{font-size:9px !important;letter-spacing:.12em !important;white-space:nowrap}',
      '.pp-checkin-sub{font-family:Montserrat,sans-serif;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--pp-tinta);text-align:center;margin-top:-4px}',

      /* ───── CIERRE ───── */
      '.pp-fin{text-align:center;padding:50px 0 70px;position:relative}',
      '.pp-fin .pp-fin-t{font-family:"Pinyon Script",cursive;font-size:40px;color:var(--pp-oro);line-height:1.1}',
      '.pp-fin .pp-fin-n{font-family:"Pinyon Script",cursive;font-size:60px;line-height:1;color:'+ORO+'}',
      '.pp-fin .pp-fin-f{font-family:"Cormorant Garamond",serif;font-size:18px;letter-spacing:.2em;color:var(--pp-tinta);margin-top:6px}'
    ].join('\n');
  }

  function avionSvg() {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 15.5v-1.7l-8-5V3.3c0-.8-.7-1.5-1.5-1.5S10 2.5 10 3.3v5.5l-8 5v1.7l8-2.5v5.5l-2 1.5V21l3.5-1 3.5 1v-1.5l-2-1.5V13z" transform="rotate(45 12 12)"/></svg>';
  }
  var AVION_P = '<path d="M9 7.5v-1l-4-2.5V1.2C5 .8 4.7.5 4.3.5S3.5.8 3.5 1.2V4L-.5 6.5v1l4-1.2v2.8l-1 .7v.8l1.8-.5 1.8.5v-.8l-1-.7V6.3z" transform="translate(-4.3 -5) rotate(90 4.3 5)"/>';
  /* la ruta punteada con el corazón, y un avioncito que la recorre (SMIL: anda en iPhone y Android) */
  function rutaSvg() {
    var d = 'M4 52 C 60 20, 110 62, 150 40 C 168 30, 160 8, 146 14 C 132 20, 146 40, 168 40 C 210 40, 250 12, 300 24';
    return '<svg class="pp-ruta" viewBox="0 0 320 70" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#c9a46a" stroke-width="1.4" stroke-dasharray="3 5" stroke-linecap="round"/>' +
      '<g fill="' + ORO + '" opacity="0"><g transform="scale(1.5)">' + AVION_P + '</g>' +
      '<animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path="' + d + '"/>' +
      '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.85;1" dur="7s" repeatCount="indefinite"/></g></svg>';
  }
  /* el cielo de atrás de toda la invitación: nubes que cruzan y un avión que pasa */
  function cieloFondo() {
    if (document.getElementById('pp-cielo')) return;
    var c = document.createElement('div'); c.id = 'pp-cielo';
    var N = [[IMG.nube1, 12, 150, 48, -6], [IMG.nube2, 46, 120, 64, -30], [IMG.nube3, 74, 170, 56, -44], [IMG.nube1, 30, 90, 80, -60]];
    c.innerHTML = N.map(function (n) { return '<img class="pc-n" alt="" src="' + n[0] + '" style="top:' + n[1] + '%;width:' + n[2] + 'px;animation-duration:' + n[3] + 's;animation-delay:' + n[4] + 's">'; }).join('') +
      '<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><path id="pp-ruta-cielo" d="M-30 640 C 90 560, 160 600, 230 470 S 360 300, 430 260" fill="none" stroke="#c9a46a" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 6"/>' +
      '<g fill="#b08a4a" opacity="0"><g transform="scale(2.2)">' + AVION_P + '</g><animateMotion dur="12s" repeatCount="indefinite" rotate="auto"><mpath href="#pp-ruta-cielo"/></animateMotion>' +
      '<animate attributeName="opacity" values="0;.9;.9;0;0" keyTimes="0;.06;.55;.62;1" dur="12s" repeatCount="indefinite"/></g></svg>';
    /* va adentro del marco de la invitación (que tiene su propio fondo), antes de las secciones */
    var fr = (document.querySelector('section.portada') || {}).parentNode || document.body;
    fr.insertBefore(c, fr.firstChild);
  }


  /* ─────────────────────────── apertura ─────────────────────────── */
  var apHecha = false;
  function apertura() {
    if (apHecha || $('#pp-ap')) return;
    if (/[?&](preview|chequeo)=1/.test(location.search) && !/[?&]ppap=1/.test(location.search)) { apHecha = true; return; }
    var env = document.getElementById('env');
    if (!env || env.classList.contains('gone') || getComputedStyle(env).display === 'none') { apHecha = true; return; }
    apHecha = true;
    var ap = document.createElement('div'); ap.id = 'pp-ap';
    ap.innerHTML =
      '<div class="pp-ap-kick">' + esc(t('apKick', 'Una invitación')) + '<i>' + esc(t('apKick2', 'para ti')) + '</i></div>' +
      '<div class="pp-escena">' +
        '<div class="pp-pase-atras"></div>' +
        '<div class="pp-libro"><img alt="" style="width:100%;height:100%;display:block" src="' + IMG.pasaporte + '"><div class="pp-nom">' + esc(nombre()) + '</div></div>' +
        '<div class="pp-hilo"></div>' +
        '<img class="pp-avion" alt="" style="position:absolute;width:30%" src="' + IMG.avion + '">' +
        '<canvas></canvas>' +
      '</div>' +
      '<div class="pp-toca">' + esc(t('apToca', 'Toca el avión para despegar')) + '</div>';
    document.body.appendChild(ap);
    ubicar(ap);
    [120, 400, 1200, 2500].forEach(function (ms) { setTimeout(function () { if (!ap.classList.contains('vuela')) ubicar(ap); }, ms); });
    window.addEventListener('resize', function () { if (!ap.classList.contains('vuela')) ubicar(ap); });
    var abierto = false;
    ap.addEventListener('click', function () {
      if (abierto) { cerrar(ap); return; }
      abierto = true;
      /* abre el sobre de la plataforma por debajo: arranca la música y la invitación */
      try { var b = document.getElementById('btn-ingresar'); if (b) b.click(); else if (window.abrir) window.abrir(); } catch (e) {}
      estela(ap);
      requestAnimationFrame(function () { ap.classList.add('vuela'); });
      setTimeout(function () { ap.classList.add('baja'); }, 1350);
      setTimeout(function () { cerrar(ap); }, 2750);
    });
  }
  /* el pase de atrás queda EXACTO donde va a estar el de la portada: al irse el
     pasaporte, se cambia uno por el otro sin salto */
  function ubicar(ap) {
    var card = $('.pp-pase'), vw = window.innerWidth, vh = window.innerHeight;
    var r = card ? card.getBoundingClientRect() : { left: vw * 0.12, top: vh * 0.15, width: vw * 0.76, height: vh * 0.68 };
    /* el pasaporte entra SIEMPRE en la pantalla (iPhone con barras: ~660 px de alto) */
    var W = Math.min(r.width * 1.02, vw * 0.84, (vh * 0.68) * 598 / 819), Hh = W * 819 / 598;
    var L = r.left + r.width / 2 - W / 2, T = Math.max(r.top + 30, 70);
    if (T + Hh > vh - 50) T = Math.max(60, vh - 50 - Hh);
    var atr = ap.querySelector('.pp-pase-atras'), lib = ap.querySelector('.pp-libro'), hi = ap.querySelector('.pp-hilo'), av = ap.querySelector('.pp-avion'), k = ap.querySelector('.pp-ap-kick');
    atr.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;clip-path:inset(0 0 ' + Math.max(0, r.height - (T - r.top) - Hh + 18) + 'px 0 round 12px 12px 0 0)';
    lib.style.cssText = 'left:' + L + 'px;top:' + T + 'px;width:' + W + 'px;height:' + Hh + 'px';
    hi.style.cssText = 'left:' + (L - 14) + 'px;width:' + (W + 28) + 'px;top:' + (T + Hh * 0.52) + 'px';
    var aw = W * 0.34; av.style.cssText = 'width:' + aw + 'px;left:' + (L + W / 2 - aw / 2) + 'px;top:' + (T + Hh * 0.52 - aw * 0.52) + 'px';
    k.style.top = Math.max(16, r.top - 74) + 'px';
  }
  function cerrar(ap) {
    if (ap.__c) return; ap.__c = true;
    var env = document.getElementById('env');
    try { if (env) { env.classList.add('gone'); env.style.display = 'none'; } document.body.classList.add('inv-open'); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    var p = $('.pp-pase'); if (p) setTimeout(function () { p.classList.add('vivo'); }, 250);
    ap.classList.add('fuera');
    setTimeout(function () { ap.remove(); }, 1000);
  }
  /* la estela de brillitos detrás del avión */
  function estela(ap) {
    var cv = ap.querySelector('canvas'), av = ap.querySelector('.pp-avion'); if (!cv || !av) return;
    var box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = box.width * dpr; cv.height = box.height * dpr;
    var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var P = [], t0 = performance.now();
    function paso(now) {
      var r = av.getBoundingClientRect();
      if (now - t0 < 1500) for (var i = 0; i < 4; i++) P.push({ x: r.left - box.left + r.width * (0.25 + Math.random() * 0.15), y: r.top - box.top + r.height * (0.7 + Math.random() * 0.15), v: Math.random() * 0.4, s: 0.6 + Math.random() * 1.6, a: 1 });
      c.clearRect(0, 0, box.width, box.height);
      for (var k = P.length - 1; k >= 0; k--) {
        var p = P[k]; p.a -= 0.012; p.y += p.v; if (p.a <= 0) { P.splice(k, 1); continue; }
        c.globalAlpha = p.a; c.fillStyle = Math.random() < 0.3 ? '#fff6dc' : '#e8c77f';
        c.beginPath(); c.arc(p.x, p.y, p.s, 0, 6.283); c.fill();
      }
      if (now - t0 < 3200) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  /* ─────────────────────────── secciones ─────────────────────────── */
  function nube(sec, url, css) {
    if (sec.querySelector('.pp-nube[data-k="' + css + '"]')) return;
    var n = document.createElement('img'); n.className = 'pp-nube'; n.alt = ''; n.src = url; n.setAttribute('data-k', css);
    n.style.cssText = css; sec.insertBefore(n, sec.firstChild);
  }

  function portada() {
    var sec = $('section.portada'); if (!sec) return;
    var e = ev();
    var foto = String(t('foto', '') || e.cover || '').trim();
    var html =
      '<div class="pp-franja pp-in" style="transition-delay:.05s">' + esc(t('franja', 'Pase de abordar · Vuelo XV')) + '</div>' +
      (foto ? '<div class="pp-foto pp-in" style="transition-delay:.25s"><img alt="" src="' + esc(foto) + '"></div>' : '') +
      '<div class="pp-k pp-in" style="transition-delay:.45s">' + esc(t('kick', e.kick || 'Mis XV años')) + '</div>' +
      '<div class="pp-n pp-in" style="transition-delay:.65s">' + esc(nombre()) + '</div>' +
      (t('apellido', '') ? '<div class="pp-ap pp-in" style="transition-delay:.8s">' + esc(t('apellido', '')) + '</div>' : '') +
      '<div class="pp-f pp-in" style="transition-delay:1s">' + esc(fechaPuntos()) + '</div>' +
      '<div class="pp-dh pp-in" style="transition-delay:1.15s">' + esc(diaHora()) + '</div>' +
      (lugarPrincipal() ? '<div class="pp-l pp-in" style="transition-delay:1.3s">' + esc(lugarPrincipal()) + '</div>' : '') +
      '<div class="pp-corte"></div><div class="pp-talon">' + avionSvg() + '</div>';
    var card = sec.querySelector('.pp-pase');
    if (!card) { card = document.createElement('div'); card.className = 'pp-pase'; sec.appendChild(card); }
    if (card.__h !== html) { card.__h = html; card.innerHTML = html; }
    if (!$('#pp-ap')) card.classList.add('vivo');
  }

  function carta() {
    var sec = $('#carta-sec'); if (!sec) return;
    var e = ev();
    var pers = Array.isArray(e.personas) ? e.personas : [];
    var rel = pers.map(function (p) {
      return '<div class="pp-c-rel">' + esc(p.rel || '') + '</div><div class="pp-c-nm">' + esc(p.nombre || '') + '</div>';
    }).join('');
    var html = avionSvg() +
      '<div class="pp-c-t">' + esc(e.cartaTitulo || 'Con mucha ilusión,') + '</div>' +
      '<div class="pp-c-x">' + esc(e.cartaTexto || '') + '</div>' +
      (t('firma', '') !== '-' ? '<div class="pp-c-firma">' + esc(t('firma', nombre())) + '</div>' : '') +
      rel + '<div class="pp-c-flores"></div>';
    var c = sec.querySelector('.pp-carta');
    if (!c) { c = document.createElement('div'); c.className = 'pp-carta reveal in'; sec.appendChild(c); }
    if (c.__h !== html) { c.__h = html; c.innerHTML = html; }
    /* la sección de personas: ya están dentro de la carta */
    if (pers.length && cfg().personasAparte !== true) {
      var pd = $('.padres'); var ps = pd && pd.closest('section'); if (ps) ps.setAttribute('data-pp-personas', '');
    }
    nube(sec, IMG.nube2, 'width:120px;right:-18px;bottom:40px');
  }

  function galeria() {
    var car = $('#car'); if (!car) return; var sec = car.closest('section'); if (!sec) return;
    if (!sec.querySelector('.pp-toca-fotos')) {
      var d = document.createElement('div'); d.className = 'pp-toca-fotos'; d.textContent = t('tocaFotos', 'Toca las fotos  →');
      var dots = $('#dots'); (dots && dots.parentNode === sec ? dots : car).insertAdjacentElement('afterend', d);
    }
    if (!car.__pp) { car.__pp = 1; car.addEventListener('click', function (e) { if (e.target.tagName === 'IMG') { var r = car.querySelector('.ar.r'); if (r) r.click(); } }); }
    nube(sec, IMG.nube1, 'width:150px;right:-30px;top:30px');
  }

  function ventanilla() {
    var car = $('#car'); var after = car ? car.closest('section') : $('#carta-sec');
    if (!after) return;
    var s = $('section.pp-vent');
    if (!s) {
      s = document.createElement('section'); s.className = 'sec pp-vent';
      s.innerHTML = '<div class="pp-v-box"><div class="pp-v-cielo"><i></i><i></i></div><img class="pp-v-img" alt="" src="' + IMG.ventana + '"></div><div class="pp-v-t"></div><div class="pp-cuenta"></div>' + rutaSvg();
      after.insertAdjacentElement('afterend', s);
      nube(s, IMG.nube1, 'width:140px;left:-30px;top:60%');
    }
    s.querySelector('.pp-v-t').textContent = t('ventTitulo', 'Despegamos en');
    cuenta(s.querySelector('.pp-cuenta'));
  }
  function cuenta(box) {
    var d = fechaObj(); if (!d || !box) return;
    var ms = Math.max(0, d - new Date()), s = Math.floor(ms / 1000);
    var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    var L = ['Días', 'Horas', 'Min', 'Seg'];
    /* se reusan las cajitas: rehacerlas cada segundo las dejaba sin estilo medible un instante */
    if (box.children.length !== 4) box.innerHTML = L.map(function (l) { return '<div><b></b><span>' + l + '</span></div>'; }).join('');
    v.forEach(function (n, i) { var bb = box.children[i].firstChild; var tx = dos(n); if (bb.textContent !== tx) bb.textContent = tx; });
  }

  /* «Datos del vuelo»: UN solo pase de abordar como el de la referencia (vuelo, fecha,
     los horarios de cada momento en columnas, el destino y los dos botones). Las
     tarjetas de cada evento quedan ocultas, pero sus botones se reusan. */
  function vuelo() {
    var evs = $$('.evento'); if (!evs.length) return;
    var e = ev(), sec = evs[0].closest('section'); if (!sec) return;
    var n = evs.length, items = [];
    for (var k = 1; k <= n; k++) {
      var fe = String(e['ev' + k + 'fecha'] || ''), pr = fe.split('·');
      items.push({ t: e['ev' + k + 't'] || '', sub: e['ev' + k + 'sub'] || '', dir: e['ev' + k + 'dir'] || '', maps: e['ev' + k + 'maps'] || '',
                   dia: (pr[0] || '').trim(), hora: (pr[1] || '').replace(/\s*h\s*$/i, '').trim() });
    }
    var dest = items[n - 1], lugar = t('lugar', '');
    for (var q = 0; q < n; q++) if (lugar && (items[q].sub === lugar || items[q].dir.indexOf(lugar) === 0)) { dest = items[q]; break; }
    var primero = items[0];
    var otraDir = primero.dir && dest.dir && primero.dir.split(',')[0] !== dest.dir.split(',')[0];
    var html =
      '<div class="pp-vf">' + esc(t('vueloFranja', 'Datos del vuelo')) + '</div>' +
      '<div class="pp-vb">' +
        '<div class="pp-vr"><div class="pp-lab">Vuelo</div><div class="pp-val pp-gr">XV · <span class="pp-vn">' + esc(nombre()) + '</span></div></div>' +
        '<div class="pp-vr"><div class="pp-lab">Fecha</div><div class="pp-val">' + esc(primero.dia || fechaLarga()) + '</div></div>' +
        '<div class="pp-vr pp-vcols">' + items.map(function (x) { return '<div><div class="pp-lab">' + esc(String(x.t).split(/ de | del /i)[0]) + '</div><div class="pp-val">' + esc(x.hora) + '</div></div>'; }).join('') + '</div>' +
        '<div class="pp-vr pp-vsin"><div class="pp-lab">Destino</div><div class="pp-val pp-gr">' + esc(lugar || dest.sub || dest.dir.split(',')[0]) + '</div><div class="pp-dir">' + esc(dest.dir) + '</div></div>' +
        (otraDir ? '<div class="pp-votra">' + esc(String(primero.t).split(/ de | del /i)[0]) + ': ' + esc(primero.sub || primero.dir.split(',')[0]) + '</div>' : '') +
        '<div class="pp-vbtn"></div>' +
      '</div>' +
      '<div class="pp-vpie">' + avionSvg() + '</div>';
    var w = sec.querySelector('.pp-vuelo');
    if (!w) { w = document.createElement('div'); w.className = 'pp-vuelo'; evs[0].insertAdjacentElement('beforebegin', w); }
    if (w.__h !== html) {
      w.__h = html; w.innerHTML = html;
      var bx = w.querySelector('.pp-vbtn');
      var mk = function (txt, href) { var a = document.createElement('a'); a.className = 'btn pp-vb-btn'; a.target = '_blank'; a.rel = 'noopener'; a.href = href; a.textContent = txt; bx.appendChild(a); };
      if (dest.maps) mk(t('vueloMapa', 'Cómo llegar'), dest.maps);
      /* «Guardar en mi calendario»: el mismo botón «Agendar» del evento, clonado */
      var ag = [].slice.call(evs[0].querySelectorAll('.btnrow > *')).filter(function (x) { return /agend|calend/i.test(x.textContent); })[0];
      if (ag) {
        mk(t('vueloCal', 'Guardar en mi calendario'), ag.getAttribute('href') || '#');
        var cal = bx.lastChild;
        cal.addEventListener('click', function (ev2) { var h2 = ag.getAttribute('href'); if (h2 && h2 !== '#') cal.href = h2; else { ev2.preventDefault(); ag.click(); } });
      }
      if (otraDir && primero.maps) mk(t('vueloMapa1', 'Cómo llegar a la ' + String(primero.t || 'ceremonia').split(/ de | del /i)[0].toLowerCase()), primero.maps);
    }
    if (!sec.querySelector('.pp-ruta')) { var h = sec.querySelector('h2'); if (h) h.insertAdjacentHTML('beforebegin', rutaSvg()); }
    nube(sec, IMG.nube1, 'width:160px;left:-40px;top:20px');
  }

  function equipaje() {
    var h = $('#dress-h2'); if (!h) return; var sec = h.closest('section');
    var e = ev();
    var cod = t('equipaje', String(e['c_vestimenta-titulo-2'] || '').split(/[·,.]/)[0].trim() || 'Formal');
    var w = sec.querySelector('.pp-equipaje');
    if (!w) {
      w = document.createElement('div'); w.className = 'pp-equipaje';
      w.innerHTML = '<img alt="" src="' + IMG.etiqueta + '"><div class="pp-eq-txt"><div class="pp-eq-k"></div><div class="pp-eq-v"></div></div>';
      h.insertAdjacentElement('afterend', w);
    }
    w.querySelector('.pp-eq-k').textContent = t('equipajeLab', 'Código de vestimenta');
    w.querySelector('.pp-eq-v').textContent = cod;
    nube(sec, IMG.nube2, 'width:110px;right:-34px;top:150px');
  }

  function regalos() {
    var h = $('#reg-h2'); if (!h) return; var sec = h.closest('section'); sec.classList.add('pp-regalos-sec');
    var e = ev();
    var p = sec.querySelector('p.reveal'); var txt = p ? p.textContent : '';
    var w = sec.querySelector('.pp-regalo');
    if (!w) {
      w = document.createElement('div'); w.className = 'pp-regalo';
      w.innerHTML = '<div class="pp-r-carta"><b></b><span></span></div><img alt="" src="' + IMG.sobre + '">';
      h.insertAdjacentElement('afterend', w);
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { w.classList.add('abierto'); io.disconnect(); } }); }, { threshold: 0.45 });
      io.observe(w);
    }
    w.querySelector('b').textContent = t('regaloCarta', 'Mesa de regalos');
    w.querySelector('span').textContent = txt;
    var num = String(e.reg_liverpool || '').match(/(\d{6,})\D*$/);
    var n = sec.querySelector('.pp-evento-num');
    if (num && !n) { n = document.createElement('div'); n.className = 'pp-evento-num'; w.insertAdjacentElement('afterend', n); }
    if (n && num) n.innerHTML = '<div>Liverpool · No. de evento</div><b>' + num[1] + '</b>';
  }

  function checkin() {
    var f = $('.rsvpform'); if (!f) return; var sec = f.closest('section');
    var e = ev();
    var h = sec.querySelector('h2'); if (h) h.textContent = t('rsvpTitulo', 'Check-in');
    var k = sec.querySelector('.kick'); if (k) k.style.display = 'none';
    if (h && !sec.querySelector('.pp-checkin-sub')) { var s = document.createElement('div'); s.className = 'pp-checkin-sub'; h.insertAdjacentElement('afterend', s); }
    var sub = sec.querySelector('.pp-checkin-sub'); if (sub) sub.textContent = t('rsvpSub', 'Confirma tu asistencia');
    var labs = f.querySelectorAll('label');
    var MAP = [[/tu nombre|nombre/i, t('rsvpNombre', 'Pasajero')], [/mensaje/i, t('rsvpMensaje', 'Un mensaje para ' + nombre() + ' (opcional)')]];
    labs.forEach(function (l) { MAP.forEach(function (m) { if (m[0].test(l.__pp0 || l.textContent)) { if (!l.__pp0) l.__pp0 = l.textContent; if (l.textContent !== m[1]) l.textContent = m[1]; } }); });
    var nm = f.querySelector('input#rname'); if (nm && !nm.placeholder) nm.placeholder = 'Tu nombre o tu familia';
    var en = f.querySelector('.acc-r .et.n'), es = f.querySelector('.acc-r .et.s');
    if (en && en.textContent !== t('rsvpNo', 'No podré volar')) en.textContent = t('rsvpNo', 'No podré volar');
    if (es && es.textContent !== t('rsvpSi', 'Sí, voy a bordo')) es.textContent = t('rsvpSi', 'Sí, voy a bordo');
    if (!sec.querySelector('.pp-ruta')) { if (h) h.insertAdjacentHTML('beforebegin', rutaSvg()); }
    nube(sec, IMG.nube1, 'width:150px;right:-36px;top:10px');
  }

  function fin() {
    var secs = $$('section.sec'); if (!secs.length) return;
    var last = secs[secs.length - 1];
    var f = $('.pp-fin');
    if (!f) { f = document.createElement('section'); f.className = 'sec pp-fin'; last.insertAdjacentElement('afterend', f); nube(f, IMG.nube2, 'width:140px;left:-20px;top:10px'); }
    var html = rutaSvg() + '<div class="pp-fin-t">' + esc(t('finTexto', 'Te espero a bordo')) + '</div><div class="pp-fin-n">' + esc(nombre()) + '</div><div class="pp-fin-f">' + esc(fechaPuntos()) + '</div>';
    if (f.__h !== html) { f.__h = html; f.innerHTML = html; nube(f, IMG.nube2, 'width:140px;left:-20px;top:10px'); }
  }

  /* Las colecciones pintan títulos, sobretítulos y botones con selectores más
     fuertes que esta hoja (y cambian según la colección de base). Para que la
     temática se vea igual sobre cualquiera, esos tres van INLINE con prioridad. */
  var ESTILO = {
    h2: { 'font-family': '"Pinyon Script",cursive', 'font-style': 'normal', 'font-weight': '400', 'color': ORO, '-webkit-text-fill-color': ORO, 'font-size': '46px', 'letter-spacing': '0', 'text-transform': 'none', 'line-height': '1.15' },
    kick: { 'font-family': 'Montserrat,sans-serif', 'font-style': 'normal', 'font-weight': '500', 'font-size': '10.5px', 'letter-spacing': '.32em', 'text-transform': 'uppercase', 'color': ROSA2, '-webkit-text-fill-color': ROSA2 },
    btn: { 'background': BOTON, 'color': '#fff', '-webkit-text-fill-color': '#fff', 'border': '0', 'border-radius': '6px', 'font-family': 'Montserrat,sans-serif', 'font-style': 'normal', 'font-size': '10.5px', 'letter-spacing': '.18em', 'text-transform': 'uppercase', 'box-shadow': '0 6px 14px rgba(207,109,139,.25)' }
  };
  function pon(el, st) {
    if (!el) return;
    if (el.__ppSt === st && el.style.getPropertyPriority('color') === 'important' && el.style.getPropertyValue('font-family')) return;
    for (var k in st) el.style.setProperty(k, st[k], 'important'); el.__ppSt = st;
  }
  function forzar() {
    $$('section.sec h2').forEach(function (h) { pon(h, ESTILO.h2); });
    $$('section.sec .kick, section.pase .t').forEach(function (k) { pon(k, ESTILO.kick); });
    /* las secciones de color pleno (banda-tematica las pinta inline): sobre el mármol */
    $$('section.sec.verde').forEach(function (s) {
      if (s.hasAttribute('data-pp-verde')) return;
      s.setAttribute('data-pp-verde', ''); s.setAttribute('data-banda-propia', '');   /* banda-tematica la saltea */
      s.style.removeProperty('background-color'); s.style.removeProperty('background-image');
      var dc = s.querySelector(':scope > .inv-banda-deco'); if (dc) dc.remove();
    });
    $$('section.sec .btn, .evento .btnrow > *, #reg-btns a, section.sec a.wsp, .tv-btn, #filtro-abrir, #gal-entrar, .si-como > button').forEach(function (b) { pon(b, ESTILO.btn); });
  }
  function desforzar() {
    $$('section h2, section .kick, section.pase .t, section .btn, .evento .btnrow > *, #reg-btns a, section a.wsp, .tv-btn, #filtro-abrir, #gal-entrar, .si-como > button').forEach(function (e) {
      if (!e.__ppSt) return; for (var k in e.__ppSt) e.style.removeProperty(k); e.__ppSt = null;
    });
  }

  /* ─────────────────────────── ciclo ─────────────────────────── */
  function apagar() {
    var r = document.documentElement; if (!r.hasAttribute('data-pasaporte')) return;
    r.removeAttribute('data-pasaporte');
    var hj = document.getElementById(HOJA_ID); if (hj) hj.remove();
    $$('.pp-vuelo,.pp-pase,.pp-carta,.pp-vent,.pp-equipaje,.pp-regalo,.pp-evento-num,.pp-fin,.pp-ev-franja,.pp-ev-campos-w,.pp-ev-pie,.pp-toca-fotos,.pp-checkin-sub,.pp-ruta,.pp-nube').forEach(function (x) { x.remove(); });
    var pc = document.getElementById('pp-cielo'); if (pc) pc.remove();
    $$('[data-pp-personas]').forEach(function (x) { x.removeAttribute('data-pp-personas'); });
    $$('[data-pp-verde]').forEach(function (x) { x.removeAttribute('data-pp-verde'); x.removeAttribute('data-banda-propia'); });
    desforzar();
  }
  function pintar() {
    if (!on()) { apagar(); return; }
    var r = document.documentElement; r.setAttribute('data-pasaporte', '');
    if (!document.getElementById('pp-fuentes')) { var lk = document.createElement('link'); lk.id = 'pp-fuentes'; lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Montserrat:wght@400;500;600&display=swap'; document.head.appendChild(lk); }
    if (!document.getElementById(HOJA_ID)) { var st = document.createElement('style'); st.id = HOJA_ID; st.textContent = css(); document.head.appendChild(st); }
    var pasos = [cieloFondo, portada, carta, galeria, ventanilla, vuelo, equipaje, regalos, checkin, fin, forzar];
    pasos.forEach(function (f) { try { f(); } catch (e) { try { console.warn('[pasaporte]', f.name, e); } catch (x) {} } });
  }
  window.INVPASAPORTE = { pintar: pintar, IMG: IMG };
  var n = 0;
  function arrancar() {
    if (!window.INVEV) { if (n++ < 200) setTimeout(arrancar, 100); return; }
    pintar(); if (on()) apertura();
  }
  arrancar();
  setInterval(function () { if (window.INVEV) { pintar(); var c = $('.pp-vent .pp-cuenta'); if (c) cuenta(c); } }, 1000);
  window.addEventListener('message', function () { setTimeout(pintar, 80); });
})();
