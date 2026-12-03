/* ===== LA MÚSICA DE LA FIESTA ================================================

   QUÉ HACE HOY
   Le agrega a la sección «Playlist del evento» —la que ya trae el motor— las
   dos cosas que le faltan: el texto que escriben los novios (`ev.musica`) y un
   botón para sugerir una canción por WhatsApp.

   ⚠️⚠️ POR QUÉ YA NO ARMA SU PROPIA SECCIÓN  (6/9/2026)
   Antes este módulo insertaba una sección entera «La música» leyendo
   `ev.musicaUrl`. El motor ya tiene la suya (`#spotify-sec`, línea 716 de
   i/index.html) leyendo `ev.spotifyUrl`. Eran DOS secciones de playlist, y si
   alguien llenaba los dos campos aparecían las dos, una arriba de la otra.
   Hoy no pasa en ninguna invitación —los campos nunca se llenaron juntos—
   pero era cuestión de tiempo: los dos campos están en el panel, uno al lado
   del otro. Ahora hay UNA sola sección y este módulo la completa.

   ⚠️ LOS DOS CAMPOS NO SON LO MISMO — ES EL ERROR QUE MÁS CONFUNDIÓ:
     · `musicaUrl`  = la música de FONDO. Tiene que ser un archivo de audio
       (.mp3/.m4a/.aac/.ogg/.wav). El motor descarta cualquier otra cosa EN
       SILENCIO y esconde el botón de la bocina: se carga un link de Spotify
       ahí y no suena nada, sin ningún aviso.
     · `spotifyUrl` = la PLAYLIST que se muestra para escuchar y sugerir.
   Acá se usa `spotifyUrl`. `musicaUrl` sólo se mira como salvavidas, y sólo
   si NO es un archivo de audio (ver `rescate()`): es para las invitaciones
   viejas que tienen el link de Spotify guardado en el campo equivocado.

   ⚠️ Y SI EL MOTOR NO LLEGA A MOSTRAR LA SECCIÓN, LA MUESTRA ESTE MÓDULO.
   El motor sólo mira `spotifyUrl`. `regina-y-santiago` tiene su playlist en
   `musicaUrl` (el campo equivocado), así que el motor deja la sección oculta.
   Antes la salvaba la sección propia de este módulo; ahora que esa sección no
   existe más, si nadie encendiera la del motor esa invitación se quedaría sin
   música. Por eso `encenderSeccion()` arma el reproductor y la muestra.

   ⚠️ SI NO HAY PLAYLIST NO APARECE NADA. Es opcional, como el calendario.

   ⚠️ LA CLASE QUE HACE APARECER UN `.reveal` ES `in`, NO `on`.
   Esto costó un rato: el bloque se insertaba bien, tenía el texto adentro… y
   en pantalla no se veía nada, porque quedaba en `opacity:0`. En el HTML del
   motor conviven las dos palabras. La correcta es `in`.

   ===== LA SOLAPA (9/9/2026) ==================================================
   Maki: «me quedó el link de Spotify a la vista, no sé si eso es normal. Me
   gustaría que tenga una solapa desplegable para ocultar la pista de música
   que no coincide con el estilo de la invitación».

   El reproductor de Spotify es una caja negra de 352 px con la tipografía y
   los colores de Spotify: en una invitación de papel y perlas se ve pegado
   con cinta. Ahora vive adentro de una solapa.

   ⚠️ POR DEFECTO ABIERTA. Es lo que pidió: «que venga por defecto con la
   solapa para que se vea». La solapa no está para esconder la playlist, está
   para que el invitado pueda cerrarla. Se arranca cerrada SÓLO si el panel
   prende `fx.musica.cerrada` («si la gente pide que no se vea»).

   ⚠️ SE REUSAN LAS CLASES DEL MOTOR (`acc-btn`, `chev`, `acc-panel`,
   `acc-inner`), que es el mismo mecanismo de «Ver mapa» y «Ver hoteles». Así
   la solapa se ve y se anima igual que las demás, sin CSS nuevo. Pero el
   click NO usa el `acc()` global del motor: se engancha acá, porque las
   versiones congeladas de `i/v/` pueden no tenerlo y un botón que no abre es
   peor que no tener solapa.

   ⚠️ `.acc-panel.open` llega hasta `max-height:560px` y el reproductor mide
   352: entra. Si algún día se agranda el embed, hay que mirar ese número.

   ⚠️ EL TEXTO DE ACÁ NO PASA POR `i/textos-es-mx.php`. Ese archivo cambia el
   HTML en el servidor, antes de mandarlo; lo que escribe un módulo en vivo no
   lo toca. Por eso todo lo que se escriba acá va YA en español de México.
   ============================================================================ */
(function () {
  'use strict';

  var MARCA  = 'inv-musica-extra';   /* para no agregar lo mismo dos veces */
  var VIEJA  = 'inv-musica';         /* la sección que este módulo armaba antes */
  var VISIBLE = 'in';                /* ⚠️ no es 'on'. Ver la nota de arriba. */
  var SOLAPA = 'inv-musica-solapa';  /* la solapa que envuelve al reproductor */

  function ev() { return window.INVEV || {}; }

  function limpio(s) { return String(s == null ? '' : s).trim(); }

  function esc(s) {
    return limpio(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function esAudio(u) {
    return /^https?:\/\//i.test(u) && /\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(u);
  }

  /* Salvavidas para las invitaciones viejas: el link de la playlist guardado
     en `musicaUrl`. Nunca devuelve un archivo de audio: ése es la música de
     fondo y robarlo apagaría la bocina. */
  function rescate() {
    var u = limpio(ev().musicaUrl);
    /* ★ 13/11: sólo un link de SPOTIFY se rescata. Ahora la sección también
       acepta YouTube, y en `musicaUrl` suele vivir la canción de fondo de
       YouTube: rescatarla la mostraría como playlist en todas esas invitaciones. */
    return (u && !esAudio(u) && /spotify\.com/i.test(u)) ? u : '';
  }

  function playlist() { return limpio(ev().spotifyUrl) || rescate(); }

  function telefono() {
    var e = ev();
    var t = limpio(e['c_numero-de-whatsapp'] || e['c_numero-de-whatsapp-2'] || '');
    return t.replace(/[^0-9]/g, '');
  }

  /* La sección del motor. Está oculta hasta que el motor le encuentra playlist. */
  function seccion() { return document.getElementById('spotify-sec'); }

  function estaVisible(s) {
    return !!s && s.style.display !== 'none' &&
           getComputedStyle(s).display !== 'none';
  }

  /* Arma el reproductor y muestra la sección del motor. Mismo criterio que el
     motor (i/index.html, línea 1897): un track mide 152 px, todo lo demás 352. */
  /* ★ 13/11/2026 (Jazmín, Chris & Adreily: «quiere que la playlist sea para que
     los invitados escuchen sus canciones», y la tienen en YouTube). La sección
     acepta también un link de YouTube: una lista (…list=…) o un video suelto. */
  function youtube(url) {
    url = String(url || '');
    if (!/youtube\.com|youtu\.be/i.test(url)) return '';
    var l = url.match(/[?&]list=([A-Za-z0-9_-]+)/);
    if (l) return 'https://www.youtube-nocookie.com/embed/videoseries?list=' + l[1] + '&rel=0&playsinline=1';
    var v = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{6,})/);
    return v ? 'https://www.youtube-nocookie.com/embed/' + v[1] + '?rel=0&playsinline=1' : '';
  }
  function encenderYoutube(s, src) {
    var caja = document.getElementById('spotify-embed');
    if (caja && caja.getAttribute('data-yt') !== src) {
      caja.innerHTML = '<iframe style="border-radius:12px;width:100%;aspect-ratio:16/9;height:auto;display:block;border:0" ' +
        'src="' + src + '" loading="lazy" title="Playlist" ' +
        'allow="autoplay;encrypted-media;fullscreen;picture-in-picture" allowfullscreen></iframe>';
      caja.setAttribute('data-yt', src);
    }
    s.style.display = '';
    encender(s);
    return true;
  }
  function encenderSeccion(s, url) {
    var yt = youtube(url);
    if (yt) return encenderYoutube(s, yt);
    var m = String(url).match(/(playlist|album|track|artist)\/([A-Za-z0-9]+)/);
    if (!m) return false;
    var caja = document.getElementById('spotify-embed');
    if (caja && !caja.innerHTML.trim()) {
      caja.innerHTML =
        '<iframe style="border-radius:12px;width:100%;height:' +
        (m[1] === 'track' ? 152 : 352) + 'px" frameborder="0" loading="lazy" ' +
        'src="https://open.spotify.com/embed/' + m[1] + '/' + m[2] + '" ' +
        'allow="autoplay;clipboard-write;encrypted-media;fullscreen;picture-in-picture"></iframe>';
    }
    s.style.display = '';
    encender(s);
    return true;
  }

  /* ¿arranca cerrada? Sólo si el panel lo pidió. */
  function arrancaCerrada() {
    var f = ev().fx || {};
    var m = f.musica || {};
    return m.cerrada === true || m.cerrada === 'on' || m.cerrada === 'true';
  }

  /* Mete `#spotify-embed` adentro de una solapa. Idempotente. */
  function solapa() {
    var caja = document.getElementById('spotify-embed');
    if (!caja) return false;
    if (document.getElementById(SOLAPA)) return true;   /* ya está puesta */

    var cont = document.createElement('div');
    cont.id = SOLAPA;
    cont.style.marginTop = '16px';

    var fila = document.createElement('div');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn lt acc-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = 'Escuchar la playlist <span class="chev">\u25BE</span>';
    fila.appendChild(btn);

    var panel = document.createElement('div');
    panel.className = 'acc-panel';
    var dentro = document.createElement('div');
    dentro.className = 'acc-inner';

    /* se MUEVE la caja del motor, no se copia: el motor la busca por id y
       tiene que seguir encontrando la misma. */
    caja.parentNode.insertBefore(cont, caja);
    dentro.appendChild(caja);
    panel.appendChild(dentro);
    cont.appendChild(fila);
    cont.appendChild(panel);

    function abrir(si) {
      btn.classList.toggle('open', si);
      panel.classList.toggle('open', si);
      btn.setAttribute('aria-expanded', si ? 'true' : 'false');
    }
    btn.addEventListener('click', function () {
      abrir(!panel.classList.contains('open'));
    });

    abrir(!arrancaCerrada());     /* ⚠️ ABIERTA por defecto */
    return true;
  }

  /* ⚠️ NO DECIR «LA BODA» SIEMPRE.  (17/9/2026)
     El mensaje decia «Para la boda de Martina» en una invitacion de XV. La
     tabla de tipos de evento vive en UN solo lugar —el motor, que la publica
     en `window.INVTIPO`— para que no haya dos listas que se desincronicen.
     Si el motor es una version vieja que todavia no la publica, se dice «la
     fiesta», que sirve para cualquier evento y nunca miente. */
  function elEvento() {
    var t = window.INVTIPO || {};
    return limpio(t.de) || 'la fiesta';
  }

  /* ★ 13/11: para qué es la playlist. fx.musica.modo = 'escuchar' saca el botón
     de sugerir y cambia el texto de fábrica; fx.musica.texto lo reemplaza por
     el que escriban. Sin nada de esto, todo queda como siempre. */
  function cfgMus() { var f = ev().fx || {}; return f.musica || {}; }
  function soloEscuchar() { return cfgMus().modo === 'escuchar'; }
  /* ★ 3/12 (Jazmín, cesar-helene: «en la misma lista se puede recomendar, no que haya un botón a WhatsApp»):
     modo 'spotify' = el botón abre la playlist en Spotify para que agreguen canciones ahí (playlist colaborativa) */
  function enSpotify() { return cfgMus().modo === 'spotify' && /^https:\/\/open\.spotify\.com\//.test(playlist()); }
  function modoClave() { return String(cfgMus().modo || '') + '|' + (enSpotify() ? playlist() : '') + '|' + String(cfgMus().botonTexto || ''); }
  var TXT_ESCUCHAR = 'Escuchá las canciones que elegimos para este día.';
  function textoFabrica() {
    var s = seccion(); if (!s) return;
    var p = s.querySelector(':scope > p'); if (!p) return;
    if (p.__orig == null) p.__orig = p.textContent;
    var c = cfgMus(), n = limpio(c.texto) || (soloEscuchar() ? TXT_ESCUCHAR : p.__orig);
    if (p.textContent !== n) p.textContent = n;
  }
  function bloque() {
    var e = ev();
    var texto = limpio(e.musica);
    var tel   = soloEscuchar() || enSpotify() ? '' : telefono();
    var spUrl = enSpotify() ? playlist() : '';
    if (!texto && !tel && !spUrl) return null;      /* nada que agregar */

    var nombres = [limpio(e.n1), limpio(e.n2)].filter(Boolean).join(' y ');
    var d = document.createElement('div');
    d.id = MARCA;

    var html = '';
    if (texto) {
      html += '<p class="reveal" style="max-width:34em;margin:14px auto 0;line-height:1.6">' +
              esc(texto) + '</p>';
    }
    if (tel) {
      var msg = 'Hola! Para ' + elEvento() + (nombres ? ' de ' + nombres : '') +
                ' quiero sugerir una canción: ';
      html += '<div class="reveal" style="margin-top:18px">' +
              '<a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + tel +
              '?text=' + encodeURIComponent(msg) + '">' + esc(limpio(cfgMus().botonTexto) || 'Sugerir una canción') + '</a></div>';
    }
    if (spUrl) {
      html += '<div class="reveal" style="margin-top:18px">' +
              '<a class="btn" target="_blank" rel="noopener" href="' + esc(spUrl) + '">' +
              esc(limpio(cfgMus().botonTexto) || 'Agregar canciones en Spotify') + '</a></div>';
    }
    d.innerHTML = html;
    return d;
  }

  function encender(n) {
    [].forEach.call(n.querySelectorAll('.reveal'), function (e) {
      e.classList.add(VISIBLE);
    });
  }

  function poner() {
    /* si quedó dando vueltas la sección vieja de una carga anterior, se va */
    var v = document.getElementById(VIEJA);
    if (v && v.parentNode) v.parentNode.removeChild(v);

    try { textoFabrica(); } catch (e) {}
    var ya = document.getElementById(MARCA);
    if (ya) {
      /* el motor vuelve a esconder la sección en cada redibujo si el link no es
         de Spotify: se vuelve a prender, y el bloque se rehace por si cambió el modo */
      var s0 = seccion();
      if (s0 && playlist() && youtube(playlist())) encenderYoutube(s0, youtube(playlist()));
      if (ya.__modo !== modoClave()) { ya.remove(); } else return true;
    }

    /* ⚠️⚠️ ACÁ SÓLO SE DEVUELVE `true` CUANDO EL TRABAJO YA ESTÁ HECHO.
       `true` significa «listo, no me llames más» y apaga el reintento. La
       primera versión contestaba `true` también cuando no encontraba
       playlist, y así se apagaba ANTES de que llegaran los datos del evento:
       probándolo a mano andaba (los datos ya estaban) y en la carga real no
       aparecía nunca. Mientras falte algo se devuelve `false` y se sigue
       mirando, igual que hacía la versión vieja de este módulo. */
    if (!playlist()) return false;         /* todavía no hay datos, o no hay lista */

    var s = seccion();
    if (!s) return false;                  /* motor viejo, sin la sección */
    /* el motor sólo mira `spotifyUrl`: si la playlist vino del campo viejo,
       la sección sigue oculta y la encendemos nosotros */
    if (!estaVisible(s) && !encenderSeccion(s, playlist())) return false;

    solapa();                    /* el reproductor, adentro de la solapa */

    var b = bloque();
    if (!b) { b = document.createElement('div'); b.id = MARCA; }
    b.__modo = modoClave();
    s.appendChild(b);
    setTimeout(function () { encender(b); }, 120);
    setTimeout(function () { encender(b); }, 900);
    return true;
  }

  function arrancar() {
    /* El reintento y el oyente se arman SIEMPRE, pase lo que pase en el
       primer intento: los datos del evento llegan después, y en el panel la
       vista previa se redibuja con `message`. 50 vueltas de 320 ms = 16 s. */
    poner();
    var n = 0, t = setInterval(function () {
      if (poner() || ++n > 50) clearInterval(t);
    }, 320);
    addEventListener('message', function () { setTimeout(poner, 120); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
