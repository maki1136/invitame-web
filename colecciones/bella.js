/* ===== COLECCIÓN «LA BELLA Y LA BESTIA» =======================================

   El cuento de Villeneuve (1740) y Beaumont (1756), no la película. Nace del
   pedido de Maki del 23/9/2026: seguir la línea de princesas después de
   Cenicienta, «respetando esta invitación que armamos juntos».

   ⭐ QUÉ LA HACE DISTINTA DE LAS DEMÁS
        · Es la primera OSCURA de la línea de princesas. Cenicienta es azul
          hielo y plata, Perlas violeta, Marfil blanco y gris, Campestre oliva,
          Bohemia marrón y camel, Disco plata sobre negro. Ésta es ORO VIEJO,
          BORGOÑA Y VERDE BOTELLA sobre madera, a la luz de tres velas.
        · Los títulos van en CINZEL — romana de capitales, lapidaria. No la usa
          ninguna otra. El nombre va en PINYON SCRIPT, no en Alex Brush.
        · El fondo es un VIDEO de la mesa con la rosa, y lo que se mueve son
          LAS TRES VELAS: cada una late con su propio ritmo y su luz respira
          sobre el bronce. Movimiento medido 3,62 (playa aprobado = 2,85).
        · La marca del itinerario es una ROSA HERÁLDICA de cinco pétalos.
        · El botón va en ORO CEPILLADO, elegido DESDE EL PANEL
          (`fx.boton.estilo = 'oro'`). Cenicienta cristal, Perlas lacre,
          Marfil nácar, Campestre arcilla, Bohemia relieve seco.
          ⚠️ La colección NO pinta el botón: el material lo elige Jazmín.

   ⚠️⚠️ LOS COLORES ESTÁN MEDIDOS CONTRA EL VIDEO, NO ELEGIDOS DE OJO.
      El fondo tiene un rango enorme: p5 = 3 (terciopelo casi negro) y
      p95 = 204 (el manuscrito iluminado y las llamas). Color medio (90,72,57).
      El 3% MÁS CLARO —el peor caso para una tinta clara— mide (239,223,195).

      Con el papel de la sección al 15% (`fx.fondo.paso = 0.85`) el compuesto
      queda (84,65,52) típico y (210,194,169) en el peor caso.

      🔴 CONTRA ESE PEOR CASO NINGUNA TINTA SOLA SIRVE:
             crema #F4E7CE → 1,43     oro #E3C88A → 1,07
         Y una tinta oscura se borra sobre el terciopelo. Por eso acá el VELO DE
         LECTURA NO ES OPCIONAL: es lo que hace legible la colección.

      Calculado el alfa necesario del velo para que la crema pase el piso de 5:
             0,45 → 3,84      0,55 → 5,01      0,65 → 6,60
         Se usa 0,62, que deja el compuesto peor en (95,84,70):
             TINTA  #F6EAD2 → 6,23     TINTA2 #EADCBD → 5,44
             ORO    #E3C88A → 4,56  ← títulos y adorno, NO texto chico
             TINTA3 #A98A5F → 2,29  ← SÓLO filetes y bordes, NUNCA texto

   ⚠️⚠️ LO QUE SE ARREGLÓ EL 23/9/2026, MIRANDO LAS OCHO PANTALLAS A 100 %
        (la hoja de contactos sirve para ENCONTRAR sospechosos; el veredicto
         se da a tamaño real, y estos seis salieron de ahí):
          1. el velo abría 16 % a cada lado y los títulos caían fuera → `inset:0`
          2. `section.pase` seguía crema — no es `.sec`, no la destapaba la regla
          3. las tarjetas de lugar son `.evento`, no `.card` → seguían crema
          4. `#scratchcard` traía su recuadro blanco (vive en el `::after`)
          5. `.padres` es grilla de DOS columnas → los tres padrinos caían 2+1
          6. `.btn` clavado con `!important` peleaba con el material del panel

   ⭐ SE PRENDE con `INVEV.fx.coleccion = 'bella'`.
   ============================================================================ */
(function () {
  'use strict';

  var ID     = 'bella';
  var ID_CSS = 'col-bella';
  var P      = 'html[data-col="bella"][data-coleccion="bella"] ';

  /* ---------------------------------------------------------------- paleta */

  var TINTA  = '#F6EAD2';   /* la principal: títulos, nombres, datos */
  var TINTA2 = '#EADCBD';   /* bajadas y textos secundarios */
  var TINTA3 = '#A98A5F';   /* SÓLO filetes, bordes y separadores */
  var ORO    = '#E3C88A';   /* el acento. Títulos y decoración, no texto chico */
  var ORO2   = '#C9A75E';   /* el oro más hondo, para bordes y sellos */
  var PAPEL  = '#2E1F14';   /* el papel OSCURO de la sección */
  var PAPEL2 = '#241809';
  var TABACO = '#1A1008';   /* el fondo del velo de lectura */
  var VINO   = '#6E1F2A';   /* la borgoña de la rosa, para detalles */

  var VELO_A = 0.62;        /* MEDIDO. Ver la cabecera. No bajarlo. */

  /* ------------------------------------------------------------- utilidades */

  function ev() { try { return window.INVEV || {}; } catch (e) { return {}; } }

  function activa() {
    var f = (ev().fx) || {};
    return String(f.coleccion || '') === ID;
  }

  /* La rosa heráldica del adorno de los títulos.
     ⚠️ Dibujada para el TAMAÑO REAL: `.adorno` mide 40 px medidos en vivo, así
        que la rosa se ve como un círculo de unos 18 px. Ahí no entra una rosa
        de jardín con pétalos sueltos: entra una rosa HERÁLDICA, cinco pétalos
        y un botón. Verificada renderizándola a 40, 60 y 100 px.
        Es la misma lección del reloj de Cenicienta: doce marcas no entran,
        entran cuatro. */
  /* El capullo de rosa del adorno de los títulos.
     ⚠️ Dibujado para el TAMAÑO REAL: `.adorno` mide 40 px, o sea que la figura
        se ve a unos 18 px. Probadas y DESCARTADAS, renderizándolas a 40/64/110:
          · rosa de líneas con pétalos radiales → se lee como un monigote
          · rosa llena de cinco círculos        → margarita de sticker
          · rosa heráldica de pétalos en punta  → se lee como una ESTRELLA
          · espiral (rosa enrollada)            → ambigua a 40 px
        La que sí se lee es el CAPULLO DE PERFIL con tallo y dos hojas: a 40 px
        es inconfundible, y además es la rosa del cuento, la que el padre corta.
        Misma lección que el reloj de Cenicienta: se dibuja para el tamaño real,
        no para el viewBox. */
  function rosaSVG(color) {
    return "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<g fill="' + color + '">' +
      '<path d="M24 5.5 C30.6 8.4 34.2 13.4 34.2 19.2 C34.2 25.6 29.6 30 24 30 ' +
      'C18.4 30 13.8 25.6 13.8 19.2 C13.8 13.4 17.4 8.4 24 5.5 Z"/>' +
      '<path d="M24 35 C19.5 35 16.5 33 15 30.2 C19 29.2 22.2 31 24 35 Z"/>' +
      '<path d="M24 38.5 C28.5 38.5 31.5 36.5 33 33.7 C29 32.7 25.8 34.5 24 38.5 Z"/>' +
      '</g>' +
      '<g fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round">' +
      '<path d="M24 30 L24 43"/></g>' +
      '<g fill="none" stroke="' + PAPEL + '" stroke-width="1.9" stroke-linecap="round">' +
      '<path d="M24 11.5 C20.8 14 19.6 17.4 20.4 21.2"/>' +
      '<path d="M24 11.5 C27.2 14 28.4 17.4 27.6 21.2"/></g>' +
      '</svg>');
  }

  /* ------------------------------------------------------------------- CSS */

  function armarCSS() {
    return [

      /* ---- variables de la colección ---- */
      P + '{',
      '  --tinta:'   + TINTA  + '; --tinta2:' + TINTA2 + '; --tinta3:' + TINTA3 + ';',
      '  --oro:'     + ORO    + '; --oro2:'   + ORO2   + ';',
      '  --papel:'   + PAPEL  + '; --papel2:' + PAPEL2 + ';',
      '  --vino:'    + VINO   + '; --tabaco:' + TABACO + ';',
      '  --sage:'    + ORO    + '; --sage-cl:' + ORO2  + ';',
      '  --cream:'   + TINTA  + '; --muted:'  + TINTA2 + ';',
      /* ---- 🔴🔴 `--verde` ES EL COLOR DE LLAMADA DE LA PLATAFORMA --------
         Y Bella no lo estaba mapeando. Encontrado el 23/9/2026 persiguiendo
         por qué `#filtro-abrir` y `#gal-entrar` nacían crema con letra gris.
         NO era que estuvieran afuera del conjunto de materiales: los dos
         nacen con un estilo INLINE completo, `background: var(--verde,#6D1233)`
         con letra blanca, y eso anda bien en todas las demás porque todas
         mapean `--verde` a un color oscuro. Medido:
              clara (Cenicienta)  --verde: #14202E   azul noche
              camila              --verde: #463b52   ciruela
              julia (Bohemia)     --verde: #4A3B2E   marrón
              **victoria (Bella)  --verde: #F4E7CE   CREMA**
         El crema venía heredado del documento clonado, y yo nunca lo pisé.
         ⚠️ Y NO ERAN SÓLO ESOS DOS BOTONES: `var(--verde)` se lee en **29
            lugares** del motor. Barrido el antes/después elemento por elemento
            (556 comparados, 11 cambiaron), aparecieron tres que nadie había
            visto porque son CHICOS y ninguna regla los mira:
              · dos discos de 62×62 —las cámaras de «El filtro de los XV» y
                «Las fotos de la fiesta»— en crema rgb(244,231,206) con el
                dibujo BLANCO adentro: un parche claro con el ícono invisible.
                62×62 = 3.844 px², debajo del piso de 12.000 de la regla 6 y
                del de 7.000 de mi propio barrido. Por eso pasaron.
              · el botón «Sí, asistiré»: fondo crema con letra CREMA.
            Verificado que no rompe nada: el interruptor del RSVP y el clima no
            se ven distintos (el clima mide 0×0, no está dibujado).
         ⭐ LA REGLA: toda colección mapea `--verde`. Es el color de llamada de
            la plataforma, no «el verde»: si no se lo mapea, la colección hereda
            el del documento del que se clonó. */
      '  --verde:'   + PAPEL  + ';',
      '}',

      /* ---- 🔴 DESTAPAR EL FONDO ----------------------------------------
         El motor pinta `.sec` con `i/tex-acuarela.jpg`, un JPEG SIN alfa, así
         que TAPA el video entero. Es el mismo bug que se pagó en Campestre y
         en Cenicienta. El filtro es `:not([style*="url("])`, NO
         "background-image": las secciones con foto propia la escriben EN LÍNEA
         y hay que dejarlas en paz. */
      P + '.sec:not([style*="url("]){',
      '  background-color:transparent!important;',
      /* ⭐⭐ EL CLARO OSCURO DETRÁS DEL TEXTO. Ver la nota grande de abajo. */
      '  background-image:radial-gradient(118% 76% at 50% 50%,',
      '    rgba(12,7,3,.66) 0%, rgba(12,7,3,.50) 44%, rgba(12,7,3,0) 90%)!important;',
      '  background-size:100% 100%!important;',
      '  background-repeat:no-repeat!important;',
      '}',

      /* ★ 30/11 (Jazmín, dany: «tiene una transparencia oscura que ni nivelando las barritas se va»): con FONDO
         PROPIO claro y el suavizado en «Sin suavizado» (data-sin-velo-col, sólo guardadas desde el 25/11), o con
         «Velo oscuro del diseño» en 0, el claro oscuro detrás del texto se saca. */
      'html[data-sin-velo-col][data-col="bella"][data-coleccion="bella"] .sec:not([style*="url("]),',
      'html[data-velo-col-cero][data-col="bella"][data-coleccion="bella"] .sec:not([style*="url("]){ background-image:none!important; }',

      /* ---- 🔴🔴 EL VELO DE LECTURA: **UNA SOLA CAPA**, SOBRE EL FONDO ------
         Tercera versión, y las dos anteriores están medidas:
           1ª · un `::before` absoluto por sección. En Chrome, perfecto.
                En WebKit, «Target crashed» AL CARGAR. Aislado cambiando una
                cosa por vez: sin el `filter:blur` → igual crash (no era el
                blur); sin el velo entero → VIVE. Y con el `inset:0 16%` viejo
                también crash (no era el ancho). Era LA CAPA: veinte
                pseudo-elementos absolutos del tamaño de su sección, cada uno
                abriendo su contexto de apilado. Clara, en el MISMO WebKit,
                abre sin una queja: el sospechoso era esta colección.
           2ª · el degradado como `background-image` de cada sección. Safari
                revive, pero el velo deja de estar ENTRE el fondo y el texto y
                pasa a estar DETRÁS de todo lo que la sección dibuja encima.
                Medido escondiendo el texto: de 0 fallas a **20**.
           3ª · ésta. El velo tapa EL FONDO, así que va sobre el fondo: una
                sola capa fija en `#inv-fondo::after`, del tamaño de la
                pantalla, que no scrollea porque el fondo tampoco.
                Medido: 63 textos, **2** por debajo del piso (y esos dos eran
                otra cosa: el cielo blanco del ambiente, más abajo).
         ⚠️ `position:fixed` y no `absolute`: el fondo es fijo; una capa
            absoluta se quedaría en el primer viewport.
         ⚠️ No lleva `blur`: el degradado ya llega a 0 en las dos puntas, así
            que no hay rectángulo que disimular. El collage sigue entrando por
            los 34 px de cada costado (8 % / 92 %), que es lo medido. */
      P + '#inv-fondo{ position:fixed!important; }',
      P + '#inv-fondo::after{',
      '  content:""!important; position:fixed!important; inset:0!important;',
      '  pointer-events:none!important; z-index:2!important;',
      '  background:linear-gradient(90deg,',
      /* ★ 2/12 (Jazmín, dany: «es como que hay una capa oscura sobre toda la invitación»):
         la capa se puede bajar desde el panel (fx.tematica.veloColeccion → --bella-velo).
         Sin tocar el panel queda en VELO_A, como siempre. */
      '    rgba(26,16,8,0) 0%, rgba(26,16,8,var(--bella-velo,' + VELO_A + ')) 8%,',
      '    rgba(26,16,8,var(--bella-velo,' + VELO_A + ')) 92%, rgba(26,16,8,0) 100%)!important;',
      '}',

      /* ---- 🔴 EL CIELO DEL AMBIENTE: LA NOCHE, NO UN MEDIODÍA -------------
         `fx.ambiente.tipo = 'nubes'` está prendido en el itinerario, y ese
         efecto dibuja SIEMPRE la misma foto —`/i/cielo.jpg`—, un cielo DIURNO
         y BLANCO que tapa el fondo de la sección entera. Los colores de la
         temática (acá #3A2A1C y #2E1F14, bien cargados) no los usa para nada.
         Ya estaba escrito para Cantera y Bella volvió a caer: medido el 23/9,
         los píxeles del itinerario daban (240,244,248) y los dos únicos textos
         que fallaban el contraste eran «Itinerario» (1,05) y «El gran día»
         (1,45) — crema sobre blanco.
         ⚠️ Y acá va al revés que en Cenicienta: ESA sección es de papel claro
            con tinta oscura, así que su cielo se mantiene claro. La de Bella
            es oscura con tinta clara, así que el cielo va de NOCHE.
            Es el mismo error de siempre, dado vuelta: mirar de qué color es la
            tinta ANTES de elegir el fondo.
         ⚠️ `.sky` ya trae la animación `skyken` (34 s): las chispas viajan con
            ella y no hace falta sumar otra. */
      P + '.ambiente .sky{',
      '  background-image:',
      '    radial-gradient(1.8px 1.8px at 21% 13%, rgba(227,200,138,.95), rgba(227,200,138,0) 60%),',
      '    radial-gradient(1.2px 1.2px at 67% 8%,  rgba(255,232,178,.90), rgba(255,232,178,0) 60%),',
      '    radial-gradient(2.2px 2.2px at 85% 30%, rgba(227,200,138,.85), rgba(227,200,138,0) 62%),',
      '    radial-gradient(1.3px 1.3px at 37% 38%, rgba(255,232,178,.85), rgba(255,232,178,0) 60%),',
      '    radial-gradient(2.0px 2.0px at 11% 56%, rgba(227,200,138,.88), rgba(227,200,138,0) 62%),',
      '    radial-gradient(1.2px 1.2px at 73% 65%, rgba(255,232,178,.82), rgba(255,232,178,0) 60%),',
      '    radial-gradient(1.9px 1.9px at 46% 81%, rgba(227,200,138,.90), rgba(227,200,138,0) 62%),',
      '    radial-gradient(1.1px 1.1px at 89% 90%, rgba(255,232,178,.80), rgba(255,232,178,0) 60%),',
      '    linear-gradient(180deg, rgba(26,16,8,.92) 0%, rgba(46,31,20,.86) 100%)!important;',
      '  background-size:168px 168px,168px 168px,168px 168px,168px 168px,',
      '                  168px 168px,168px 168px,168px 168px,168px 168px,100% 100%!important;',
      '  background-repeat:repeat,repeat,repeat,repeat,repeat,repeat,repeat,repeat,no-repeat!important;',
      '}',
      /* ⚠️ MEDIDO EN VIVO: matar sólo `background-image` NO alcanza en una
         colección OSCURA. El motor además pinta varias secciones con un COLOR
         de fondo claro —medido rgb(244,231,206)— y ahí la tinta clara queda
         crema sobre crema y desaparece. En Cenicienta no se nota porque esa
         colección es clara. Hay que matar también `background-color`. */

      /* ---- 🔴🔴🔴 LOS TEXTOS QUE SE PIERDEN CON EL FONDO  (23/9/2026) ------
         Maki: «los textos no se llegan a leer. "Con el corazón lleno", "Una
         carta para ti", por ejemplo, y así con todos: se pierde con el fondo».
         Y también: «el "Para tu comodidad" no lo veo, no se lee nada».

         ⚠️⚠️ YO LOS HABÍA DADO POR BUENOS MIDIENDO. El barrido escondiendo el
            texto daba **64 textos, 0 por debajo del piso**, con el peor en 5,09.
            Y ella los mira y no se leen. **Manda el ojo.**

         POR QUÉ MENTÍA EL NÚMERO, y esto vale para cualquier colección sobre
         foto: la razón de contraste compara DOS luminancias planas. Acá el
         problema no es la luminancia media — es que un TRAZO FINO DE CURSIVA
         (Pinyon Script a 34 px, un pelo de grosor) cae sobre una foto de mucho
         DETALLE —el manuscrito, los pétalos, la llama— y el ojo pierde el
         borde de la letra aunque el promedio dé 6. **Una letra no compite con
         un fondo por brillo: compite por FRECUENCIA.**

         LO QUE SE PROBÓ, mirando las capturas a 100 % en los tres lugares que
         ella nombró, no midiendo:
            base       · la cursiva se come el fondo, tal cual lo dijo
            sólo halo  · mejora, pero en el manuscrito todavía cuesta
            radial fuerte (.78) · se lee perfecto y APAGA demasiado el collage
            **radial .66 + halo** · se lee limpio y el collage sigue entrando
                         por los costados: se ven la rosa, la vela y los arcos
         ⚠️ El radial va en el `background-image` de la sección, **sin
            `position:relative` ni `z-index`**: probado en WebKit, vive. La
            versión con z-index se ve igual y no hace falta — y ya sabemos a
            qué huele esa familia de reglas acá.
         ⚠️ Y es RADIAL, nunca una banda recta: deja el fondo a la vista en los
            bordes, que es de lo que se trata. */
      P + '.sec .kick, ' + P + '.sec h2, ' + P + '.sec .h2{',
      '  text-shadow:0 1px 2px rgba(12,7,3,.90), 0 0 16px rgba(12,7,3,.72)!important;',
      '}',
      P + '.sec p, ' + P + '.sec .txt, ' + P + '.sec li{',
      '  text-shadow:0 1px 2px rgba(12,7,3,.82)!important;',
      '}',
      /* ⚠️ La hoja de la carta es papel CLARO con tinta oscura: ahí el halo
         oscuro ensucia en vez de ayudar. Se le saca. */
      P + '.cf-letter p, ' + P + '.cf-letter h3, ' + P + '.cf-letter *{ text-shadow:none!important; }',

      /* ---- 🔴🔴 LA TINTA DE LA CARTA LA ESTABA INVENTANDO `reglas-duras.js`
         (23/9/2026, encontrado por el chequeo) ------------------------------
         La regla «familia-de-color» falló con DOS textos:
              «A los que quiero cerca»      rgb(101,85,56)
              «Mi abuela tenía un rosal…»   rgb(96,84,60)
         Un oliva apagado que no está en ninguna paleta de esta colección — el
         mismo caso que el rótulo de la playlist, y por la misma causa.

         QUÉ PASABA, medido: la hoja de la carta es papel CASI BLANCO
         (`linear-gradient(rgb(255,254,251)…)`) y la colección le estaba
         bajando la tinta CREMA por herencia (`.sec p` → TINTA2). Crema sobre
         blanco no se lee, así que `reglas-duras.js` salía al rescate y
         escribía un color INLINE CON `!important` —verificado:
         `style.getPropertyPriority('color') === 'important'`— oscureciendo la
         crema hasta ese oliva. O sea: el corrector me estaba tapando un error
         mío, y con un color de nadie.

         LA CURA es darle a la carta SU tinta, de esta paleta: `PAPEL`
         (#2E1F14), que sobre el papel casi blanco mide ~14,8 de contraste.
         ⚠️ Y HAY QUE NOMBRAR CADA ELEMENTO: probado, `.cf-letter *` NO le gana
            a `.sec p` (las dos valen (0,3,1) y `*` no suma nada, así que gana
            la última). Con `.cf-letter *` sólo el `h4` cambiaba y el párrafo
            seguía crema. Van los selectores uno por uno.
         ⚠️ Y hay que BORRAR el inline que el corrector ya escribió, en cada
            repaso, igual que en la tapa de la playlist: contra un inline con
            `!important` no hay hoja que gane. Lo hace `limpiarInlines()`. */
      P + '.cf-letter, ' + P + '.cf-letter p, ' + P + '.cf-letter h3, ' +
      P + '.cf-letter h4, ' + P + '.cf-letter li, ' + P + '.cf-letter span, ' +
      P + '.cf-letter em, ' + P + '.cf-letter strong, ' + P + '.cf-letter *{',
      '  color:' + PAPEL + '!important; -webkit-text-fill-color:' + PAPEL + '!important;',
      '}',
      P + ':is(.evento, .hotel, .pasecard) *{ text-shadow:none!important; }',

      /* ---- 🔴 LA HOJA DE LA CARTA TIENE QUE SALIR DEL SOBRE --------------
         Maki, 23/9: «la carta está muy larga, tiene que ser la mitad». Se
         cortó a la mitad (437 → 225 caracteres, 51 %) y ahí apareció lo de
         abajo, que estaba tapado por el largo: **la solapa de adelante se come
         las últimas líneas**.
         Medido dentro de `.cartafx` (340×490):
              .cf-letter   92 → 318      el párrafo  148 → 297
              .cf-front   258 → 490      ← y su tinte va al 0,88, casi opaco
              o sea: 39 px de TEXTO detrás de la solapa
         Probados, con el solape del texto medido en cada uno:
              0 px → +39 (tapado) · −40 → −1 · **−50 → −11** · −60 → −21
         Queda −50: el texto entero por arriba de la solapa y la hoja todavía
         metida 10 px adentro del sobre, que es lo que la hace leer como que
         SALE de ahí. Con −60 el solape es 0 y la hoja flota suelta.
         ⚠️ El número está calibrado para ESTE largo de carta. Si el texto
            crece, se vuelve a medir el solape — no se estima. */
      P + '.cf-letter{ transform:translateY(-50px)!important; }',
      /* ⚠️ El sobre de la carta seguía saliendo TAUPE aunque `fx.carta.sobreColor`
         diga #241809: el motor pinta el tinte al 0,88 ENCIMA de una foto de sobre
         CLARO, y 12 % de papel claro alcanza para levantar el tono entero. Se
         sube el tinte, que es lo único que hay que tocar: la foto no se cambia. */
      P + '.cf-back-tint, ' + P + '.cf-front-tint{ opacity:.97!important; }',

      /* ---- tipografía ----
         Cinzel para los títulos (romana de capitales, no la usa ninguna otra
         colección) y Cormorant Garamond para el cuerpo. */
      P + '.sec h2, ' + P + '.sec .h2, ' + P + '.stitle, ' + P + '.dq-h2{',
      '  font-family:"Cinzel",serif!important;',
      '  letter-spacing:.055em!important;',
      '  color:' + TINTA + '!important;',
      '}',
      P + '.sec, ' + P + '.sec div, ' + P + '.sec span{ color:' + TINTA2 + '; }',
      P + '.sec p, ' + P + '.sec li, ' + P + '.sec .txt{',
      '  font-family:"Cormorant Garamond",serif!important;',
      '  color:' + TINTA2 + '!important;',
      '}',
      P + '.kick, ' + P + '.sec .kick{',
      '  font-family:"Pinyon Script",cursive!important;',
      '  color:' + ORO + '!important;',
      '  letter-spacing:.01em!important;',
      '}',

      /* ---- filetes y separadores: TINTA3, que NO se usa nunca para texto ---- */
      P + '.sec hr, ' + P + '.filete, ' + P + '.sep{',
      '  border-color:' + TINTA3 + '!important; background:' + TINTA3 + '!important;',
      '  opacity:.55!important;',
      '}',

      /* ---- el adorno del título: la rosa heráldica ---- */
      P + '.adorno{',
      '  background-image:url("' + rosaSVG(ORO) + '")!important;',
      '  background-size:contain!important; background-repeat:no-repeat!important;',
      '  background-position:center!important;',
      '}',
      P + '.adorno svg, ' + P + '.adorno img{ display:none!important; }',

      /* ---- 🔴 EL BOTÓN: LA COLECCIÓN NO LO CLAVA -------------------------
         La primera versión pintaba `.btn` de oro con `!important`. NO GANABA,
         y además estaba mal de raíz. Medido el 23/9: los botones de Victoria
         salían `cristal` —pastilla blanca— porque el MATERIAL del botón lo
         elige Jazmín desde el panel (`fx.boton.estilo`, once estilos en
         `efectos/botones.js`) y cada estilo declara su `color` y su
         `background` con `!important`. Es la misma lección ya escrita en
         Cantera: «LA COLECCIÓN NO CLAVA LA TINTA DEL BOTÓN».
         → El material se elige DESDE EL PANEL: para Bella va `oro` (Oro
           cepillado), que lee `var(--oro)` y ahí toma el oro de esta paleta.
         → La colección sólo PROPONE, sin `!important`, y el relleno sigue a
           `currentColor` para no pelearse con el material elegido. */
      P + '.btn:not(.gh):not(.ghost){ letter-spacing:.12em; -webkit-text-fill-color:currentColor; }',
      P + '.btn.gh, ' + P + '.btn.ghost, ' + P + 'a.btn.ghost{',
      '  background-color:transparent!important; background-image:none!important;',
      '  color:' + TINTA + '!important; -webkit-text-fill-color:' + TINTA + '!important;',
      '  border:1px solid rgba(169,138,95,.55)!important; box-shadow:none!important;',
      '}',
      /* la flecha del acordeón no tiene color propio: hereda el del botón */
      P + '.btn .chev, ' + P + '.chev{ color:inherit!important; opacity:.85!important; }',

      /* ---- 🔴 EL BOTÓN DEL FILTRO NO ESTÁ EN `botones.js` ------------------
         Medido: `#filtro-abrir` nace rgb(244,231,206) con letra rgb(96,96,96)
         y NO lo alcanza `:is(.btn,#btn-ingresar,.wsp,.tv-btn,.inv-prev-btn)`,
         que es el conjunto que pinta el material. En una colección clara no
         canta; en ésta es una pastilla crema en medio de la madera.
         ⚠️ Y `#gal-entrar` —«Entrar a la galería», el botón de Invítame Live—
            es el MISMO caso: medido 230×54 en rgb(244,231,206). Apareció recién
            al prender la galería, o sea que el barrido de superficies claras
            hay que correrlo DESPUÉS de tener todo cargado, no antes.
         ⚠️⚠️ 23/9/2026, SEGUNDA VUELTA: **ESTE DIAGNÓSTICO ESTABA MAL** y la
            anotación «deberían entrar en el conjunto» era una mala idea.
            Probado: meterlos al conjunto `DONDE` de `botones.js` EMPEORA a
            Clara —el material `cristal` deja una pastilla casi transparente
            con letra oscura que se pierde sobre el fondo claro, cuando hoy es
            una pastilla azul noche que se lee al toque.
            La causa verdadera es otra y está arriba, en las variables: los dos
            botones nacen con estilo INLINE `background: var(--verde,#6D1233)`,
            y Bella no mapeaba `--verde`. Ya está mapeado, así que estas dos
            reglas de acá abajo son una ELECCIÓN de diseño —oro, para que vayan
            con el material `oro` del panel—, no un parche. */
      P + '#filtro-abrir, ' + P + '#gal-entrar{',
      '  background:linear-gradient(180deg,' + ORO + ' 0%,' + ORO2 + ' 100%)!important;',
      '  color:#2E1F14!important; -webkit-text-fill-color:#2E1F14!important;',
      '  border:0!important;',
      '  box-shadow:inset 0 1px 0 rgba(255,240,205,.55), 0 4px 12px rgba(0,0,0,.38)!important;',
      '}',

      /* ---- tarjetas y cajas: papel oscuro, no blanco ----
         ⚠️ Regla del chequeo «sin-parches-claros»: en una colección OSCURA
            cualquier superficie clara suelta canta. Se pintan TODAS. */
      P + '.card, ' + P + '.caja, ' + P + '.ev-card, ' + P + '.hotel, ' + P + '.tl{',
      '  background:linear-gradient(180deg,rgba(46,31,20,.92),rgba(36,24,9,.94))!important;',
      '  border:1px solid rgba(169,138,95,.40)!important;',
      '  color:' + TINTA2 + '!important;',
      '}',
      P + '.card h3, ' + P + '.ev-card h3{ color:' + TINTA + '!important; font-family:"Cinzel",serif!important; }',

      /* ---- 🔴 LAS TRES TARJETAS QUE SEGUÍAN CLARAS ------------------------
         Medido el 23/9 barriendo la página entera por superficies claras
         (área > 7.000 px², luminancia > 150). Quedaban once, y tres eran
         de la invitación —las otras son el sobre y el propio QR—:
            section.pase           430x303  rgb(244,231,206)
            .evento  (Misa)        374x359  rgb(250,247,241)
            .evento  (Recepción)   374x339  rgb(250,247,241)
         Mi regla de tarjetas apuntaba a `.card/.caja/.ev-card/.hotel/.tl`
         y NINGUNA de esas clases existe acá: las tarjetas de lugar son
         `.evento` y el pase es `section.pase`, que NO es `.sec` y por eso
         tampoco lo destapaba la regla del fondo.
         ⚠️ `#qr` queda BLANCO A PROPÓSITO: un QR sin zona blanca no escanea.
         ⚠️⚠️ Y ESTE BARRIDO TIENE UN PISO QUE DEJA COSAS AFUERA: con 7.000 px²
            (y la regla 6 del chequeo con 12.000) los dos discos de 62×62 de
            las cámaras —3.844 px²— pasaron de largo estando en crema. Los
            encontró el barrido de `--verde`, no éste. Un parche chico también
            es un parche. */
      P + ':is(.evento, .hotel, .pasecard, .card, .caja, .ev-card, .tl){',
      '  background-color:' + PAPEL + '!important;',
      '  background-image:none!important;',
      '  border:1px solid rgba(169,138,95,.40)!important;',
      '  box-shadow:0 8px 22px rgba(0,0,0,.34)!important;',
      '}',
      P + ':is(.evento, .hotel, .pasecard) :is(h3, p, .sub, .addr, .t, .v, .k){',
      '  color:' + TINTA2 + '!important;',
      '}',
      P + ':is(.evento, .hotel) h3, ' + P + '.pasecard .v{',
      '  color:' + TINTA + '!important; font-family:"Cinzel",serif!important;',
      '}',
      P + '.frame .pase, ' + P + 'section.pase{',
      '  background-color:transparent!important;',
      '  background-image:none!important;',
      '  position:relative!important;',
      '}',
      P + '.pase > *{ position:relative!important; z-index:1!important; }',
      P + '.pasecard .estado{ color:' + ORO + '!important; border-color:' + TINTA3 + '!important; }',

      /* ---- 🔴 LA RASPADITA VA SIN RECUADRO --------------------------------
         Regla vieja de Maki, y estaba incumplida: `#scratchcard` traía su
         propia tarjeta blanca —medida rgb(250,247,241)— apoyada sobre el
         papel. En una colección oscura es el parche más visible de todos.
         ⚠️ EL RECUADRO VIVE EN `.scratchcard::after`: `border:0` NO lo apaga.
            (Lección ya escrita en Cantera; acá se repitió igual.) */
      /* ---- 🔴 LAS TAPAS DE LA RASPADITA: EL LACRE DE LA ROSA ---------------
         Maki, 23/9/2026: «la raspada, estaría bueno que le pongas algo con la
         temática de la invitación». Salía el degradado plateado de fábrica, que
         no dice nada y encima es lo único frío de una invitación de oro viejo.
         La pieza: el MISMO lacre del sobre, fotografiado de cerca y recortado a
         su caja (512×512). Así la rosa del lacre aparece en el sobre, en los
         títulos y en la raspadita: una sola marca, tres veces.
         ⚠️⚠️ `--r3-tapa` la lee `efectos/raspadita.js` DESDE EL CANVAS, y una
            variable de CSS sólo baja a los DESCENDIENTES: hay que declararla en
            TODA la rama (`.scratch-sec`, `.rasp-3`, `.rasp-zona`, `#scratchcard`),
            no en `.rasp-3` sola. Igual que en Bohemia y en Cantera.
         ⚠️⚠️ Y VA SIN PREFIJO: el canvas se pinta UNA sola vez al cargar, antes
            de que la colección alcance a poner `data-col`. Con el prefijo la
            variable no existe todavía en ese instante y se pinta el plateado.
         ⚠️ El motor APAGA las casillas que todavía no se pueden raspar
            (`.rasp-zona.dormida canvas{filter:brightness(.84) saturate(.72)}`).
            Con un degradado eso se lee como «más oscuro»; con una FOTO de lacre
            se lee como TRES LACRES DE DISTINTO COLOR, que es lo que Maki ya
            marcó en Cantera. Se apaga el filtro, con prefijo y todo, porque esa
            regla es (0,2,1) y también lleva !important. */
      ':is(.scratch-sec, .rasp-3, .rasp-zona, #scratchcard){',
      '  --r3-tapa:url("https://res.cloudinary.com/oc8cgqt4/image/upload/q_auto,f_auto/v1790159979/invitame/piezas/bella-rasp-tapa-23-9.webp");',
      '}',
      P + '.rasp-zona.dormida canvas{ filter:none!important; }',

      P + '.scratchcard, ' + P + '#scratchcard{',
      '  background-color:transparent!important;',
      '  background-image:none!important;',
      '  border:0!important;',
      '  box-shadow:none!important;',
      '}',
      P + '.scratchcard::after, ' + P + '#scratchcard::after{ display:none!important; }',

      /* ---- 🔴 LAS PERSONAS, EN UNA SOLA FILA ------------------------------
         Regla de la skill de armado, y estaba incumplida: medido, `.padres`
         nace `display:grid` con `grid-template-columns:168px 168px` — DOS
         columnas fijas—, así que los tres padrinos caían 2 + 1.
         Se hace como en Cantera: tres columnas iguales y el avatar más chico
         para que entren en 430 px. */
      P + '.padres{',
      '  grid-template-columns:repeat(3,1fr)!important;',
      '  gap:10px 8px!important; background-color:transparent!important;',
      '}',
      P + '.padres[data-col-n="1"]{ grid-template-columns:minmax(0,220px)!important; justify-content:center!important; }',
      P + '.padres[data-col-n="2"]{ grid-template-columns:repeat(2,1fr)!important; }',
      P + '.padres[data-col-n="4"]{ grid-template-columns:repeat(4,1fr)!important; gap:8px 6px!important; }',
      P + '.padres .av{ width:100px!important; height:100px!important; border-radius:50%!important; border:1px solid ' + TINTA3 + '!important; }',
      P + '.padres .nm{ font-size:17px!important; color:' + TINTA2 + '!important; font-family:"Cormorant Garamond",serif!important; }',
      '@media (max-width:360px){' + P + '.padres{ gap:8px 5px!important; }' + P + '.padres .av{ width:86px!important; height:86px!important; }}',

      /* ---- 🔴🔴 LA TAPA DE LA PLAYLIST NO ES UN PAPEL — NI SIQUIERA UNO
         OSCURO  (23/9/2026, segunda vuelta) ----------------------------------
         Primera vuelta: la tapa nacía crema (rgb(244,239,230), 366×156) con el
         rótulo en un oliva de ninguna paleta, y la pinté de papel OSCURO con
         filete de oro. Maki, mirándolo: «acá cometés el error otra vez en la
         playlist: estás poniendo un rectángulo que ya te dije que no lo
         quiero ese rectángulo».
         Y tiene razón, y la regla ya estaba escrita: **no se tapa un papel con
         otro papel.** Cambiarle el color al rectángulo no lo saca: sigue
         habiendo un rectángulo.
         → La tapa se vuelve TRANSPARENTE del todo. Lo único que queda es la
           PIEZA: el aro de oro con el triángulo, encendido, flotando sobre el
           fondo de la sección, y el rótulo con su halo. El iframe de abajo no
           se destapa: nace en `visibility:hidden` y sin `src` (medido; lo dejó
           resuelto Disco).
         ⚠️ La clase es `.rd-tapa`, LA MISMA para el video y para la playlist.
            `.sp-tapa` y `.tv-tapa` NO EXISTEN.
         ⚠️ Y `reglas-duras.js` le escribe a `.rd-txt` un `color` INLINE con
            `!important`, derivado del papel claro de antes: contra un inline no
            hay hoja que gane, hay que BORRARLO en cada repaso (`limpiarInlines`). */
      P + '.rd-tapa{',
      '  background:none!important; background-color:transparent!important;',
      '  background-image:none!important;',
      '  border:0!important; box-shadow:none!important;',
      '}',
      /* ⭐ 29/9 (armado-2 §48): las tapas dicen su función con un OBJETO de la
         temática. Video = proyector antiguo con el haz de luz entre rosas y velas
         en la biblioteca; playlist = tocadiscos de valija en el sillón de terciopelo. */
      P + '#video-sec .rd-tapa{ background:radial-gradient(circle at 50% 50%, rgba(12,7,3,.45) 0, rgba(12,7,3,.18) 26%, rgba(12,7,3,0) 46%), url("https://res.cloudinary.com/oc8cgqt4/image/upload/q_auto,f_auto,w_1100/invitame/bella/vic-tv-proy-29-9") center 45%/cover no-repeat!important; border-radius:18px!important; box-shadow:0 12px 28px rgba(0,0,0,.45), 0 0 0 1px rgba(201,167,94,.55)!important; }',
      P + '#spotify-sec .rd-tapa{ background:radial-gradient(circle at 50% 50%, rgba(12,7,3,.45) 0, rgba(12,7,3,.18) 26%, rgba(12,7,3,0) 46%), url("https://res.cloudinary.com/oc8cgqt4/image/upload/c_fill,w_800,h_730,q_auto,f_auto/invitame/bella/vic-sp-disco-29-9") center 45%/cover no-repeat!important; border-radius:18px!important; box-shadow:0 12px 28px rgba(0,0,0,.45), 0 0 0 1px rgba(201,167,94,.55)!important; }',
      P + '.rd-tapa .rd-aro{',
      '  border-color:' + ORO + '!important; color:' + ORO + '!important;',
      '  background:rgba(227,200,138,.10)!important;',
      '  box-shadow:0 0 0 1px rgba(201,167,94,.35), 0 0 22px rgba(227,200,138,.28)!important;',
      '}',
      P + '.rd-tapa .rd-txt{',
      '  color:' + TINTA2 + '!important; -webkit-text-fill-color:' + TINTA2 + '!important;',
      '  letter-spacing:.18em!important;',
      '  text-shadow:0 1px 2px rgba(12,7,3,.90), 0 0 14px rgba(12,7,3,.72)!important;',
      '}',

      /* ---- campos de formulario ---- */
      P + 'input, ' + P + 'select, ' + P + 'textarea{',
      '  background:rgba(26,16,8,.55)!important; color:' + TINTA + '!important;',
      '  border:1px solid ' + TINTA3 + '!important;',
      '}',
      P + 'input::placeholder, ' + P + 'textarea::placeholder{ color:rgba(234,220,189,.55)!important; }',

      /* ---- 🔴🔴 EL ITINERARIO, CON DISEÑO  (23/9/2026) ---------------------
         Maki: «el itinerario, me gustaría que le pongas un poco más de onda.
         Acordate de los movimientos y los puntitos esos. Que sea otra cosa.
         Algo, ponele onda, algo más de diseño».

         LO QUE HABÍA, medido y no recordado:
            · `.tl` = un rectángulo marrón PLANO, `border-radius:0`, con un
              filete de 1 px. Un cuadrado, que es justo lo que ella no quiere.
            · la vía = una barra de 2 px de color liso, de punta a punta
            · la marca = `.it::before` de **11×11 px**. Yo le había puesto el
              capullo y la regla del chequeo decía «marca propia — foto puesta»,
              pero a 11 px un capullo es UN PUNTITO. La regla mira que haya un
              `url(`, no que se VEA. Es exactamente «los puntitos esos».
            · movimiento: ninguno.

         ⭐ LA LECCIÓN, otra vez la misma: se dibuja para el TAMAÑO REAL. Poner
            la pieza correcta no alcanza si entra a un tamaño donde no se lee.
            El chequeo no lo puede ver; la captura sí.

         LO QUE HAY AHORA, y por qué cada cosa:
            · la marca pasa a **26 px** con un halo cálido (`drop-shadow`), así
              el capullo se lee como una cuenta encendida y no como un punto.
              ⚠️⚠️ NO SE RECENTRA A MANO. La primera versión clavaba
              `left:157px` —medido a ojo sobre la columna izquierda— y eso
              ROMPIÓ LA MITAD DEL ITINERARIO: este itinerario es `.tl-centro`,
              las fichas van en ZIGZAG (medidas: x=1 y x=196 dentro de una `.tl`
              de 340) y `.it::before` se posiciona contra SU PROPIA ficha. Con
              157 fijo, las de la izquierda caían sobre la vía y las de la
              derecha en x=353 — fuera de la `.tl`, comidas por el
              `overflow:hidden`. En la captura se veían DOS capullos en vez de
              CUATRO, y yo no lo había mirado.
              El motor YA lo tiene resuelto y hay que dejarlo en paz: medido con
              la hoja de la colección apagada, `.it::before` nace en `left:164`
              en las impares y `left:-31` en las pares, y las dos caen sobre la
              vía (centro 169,75). Lo único que cambia acá es el TAMAÑO (11 →
              26), así que lo único que hay que corregir es el centro:
              `margin-left/-top:-7.5px` = (26 − 11) / 2. Sirve para cualquier
              ancho y para cualquier variante de línea de tiempo.
              ⭐ La lección: si el motor ya calcula una posición, no se la
                 reemplaza por un número — se la corrige por la diferencia.
            · el panel: esquinas de 22 px, un claro que baja desde arriba y un
              filete de oro. Nada de rectángulo.
            · la vía: 1,5 px y un degradado que se APAGA en las dos puntas, así
              no arranca ni termina en un corte seco.
            · ⭐ EL MOVIMIENTO: una luz cálida que BAJA por la vía, sin parar,
              una pasada cada 4,2 s. Es la regla de Maki — «si algo pasa cada
              tanto, es como que no pasó nada, quedó como una imagen fija»: el
              movimiento de un fondo es CONTINUO o no existe. Va en UN solo
              `::after` de `.tl` (uno, no uno por ficha: ya sabemos qué pasa en
              WebKit con veinte capas).
            · `.tl-prog` se esconde: es la barra CREMA que el motor usa para
              marcar la hora, y en una colección oscura es una viga clara. */
      P + '.tl{',
      '  border-radius:22px!important;',
      '  border:1px solid rgba(201,167,94,.42)!important;',
      '  background-color:' + PAPEL + '!important;',
      '  background-image:radial-gradient(130% 82% at 50% 0%,',
      '    rgba(227,200,138,.10) 0%, rgba(227,200,138,0) 62%)!important;',
      '  background-size:100% 100%!important; background-repeat:no-repeat!important;',
      '  box-shadow:inset 0 1px 0 rgba(246,234,210,.08), 0 14px 34px rgba(0,0,0,.42)!important;',
      /* ⭐ 29/9 (repaso §49): `padding:6px 0` dejaba las fichas 13 px AFUERA de la
         caja («el 18:00 con el rectángulo está feo», marcado en Rapunzel) y el
         `overflow:hidden` recortaba la última. Aire como Montserrat, y visible. */
      '  overflow:visible!important; position:relative!important; padding:40px 12px 34px!important;',
      '}',
      P + '.tl::after{',
      '  content:""!important; position:absolute!important; left:50%!important; top:0!important;',
      '  width:3px!important; height:118px!important; margin-left:-1.5px!important;',
      '  border-radius:3px!important; pointer-events:none!important; z-index:1!important;',
      '  background:linear-gradient(180deg, rgba(255,232,178,0) 0%,',
      '    rgba(255,232,178,.55) 45%, rgba(255,232,178,0) 100%)!important;',
      '  filter:blur(1.5px)!important;',
      '  animation:bella-hilo 4.2s linear infinite!important;',
      '}',
      '@keyframes bella-hilo{0%{transform:translateY(-22%)}100%{transform:translateY(122%)}}',
      P + '.tl .tl-prog{ display:none!important; }',

      /* ---- 🔴 LA MARCA DEL ITINERARIO: EL CAPULLO, NO EL CIRCULITO --------
         Maki, de siempre: «no me gustan los circulitos». Es la regla 5 del
         chequeo, y Bella la estaba FALLANDO: medido el 23/9/2026,
         «no hay símbolo: la marca es el circulito de fábrica».
         ⚠️ SON DOS COSAS Y HACEN FALTA LAS DOS:
            · la foto o el dibujo en `.it::before` (la regla pide un `url(`)
            · `data-marca-propia` en el <html> CON EL NOMBRE DE LA COLECCIÓN.
              Vacío no sirve: la regla lo lee con `|| ''` y una cadena vacía
              cae a la rama del circulito. Cantera lo puso vacío el 21/9 y la
              regla falló con el medallón perfectamente puesto.
         ⚠️ Y va el CAPULLO VECTORIAL, no una foto: acá la marca se repite en
            serie a lo largo de la vía, y una foto recortada repetida se lee
            como calcomanías pegadas (la lección de la rosa de Bohemia). */
      P + '.it::before{',
      '  width:26px!important; height:26px!important;',
      '  margin-left:-7.5px!important; margin-top:-7.5px!important;',
      '  border-radius:0!important;',
      '  background-image:url("' + rosaSVG(ORO) + '")!important;',
      '  background-color:transparent!important;',
      '  background-size:contain!important; background-repeat:no-repeat!important;',
      '  background-position:center!important;',
      '  border:0!important; box-shadow:none!important; opacity:1!important;',
      '  filter:drop-shadow(0 0 7px rgba(227,200,138,.55))!important;',
      '  z-index:2!important;',
      '}',
      /* la vía: fina y apagándose en las dos puntas, nunca un corte seco */
      /* ⭐ 29/9 · la vía deja de ser una hebra de 1,5 px («la línea también está
         fea»): es un FILETE DOBLE de oro, como el de un marco de biblioteca. 5 px,
         el centro corregido por la diferencia (−1,75 px), apagado en las puntas. */
      P + '.tl::before{',
      '  width:5px!important; margin-left:-1.75px!important; opacity:1!important;',
      '  background:linear-gradient(90deg, ' + ORO + ' 0 1px, transparent 1px 4px, ' + ORO + ' 4px 5px)!important;',
      '  -webkit-mask-image:linear-gradient(180deg, transparent 0, #000 7%, #000 93%, transparent 100%)!important;',
      '          mask-image:linear-gradient(180deg, transparent 0, #000 7%, #000 93%, transparent 100%)!important;',
      '}',
      /* ⭐ 29/9 · las rosas de la izquierda caían ~9 px corridas de la vía: la
         impar va con `right:-31px` y el `margin-left` de la corrección de tamaño
         no la mueve. Se corrige por la diferencia (medido en captura). */
      P + '.tl.tl-centro > .it:nth-child(odd)::before{ right:-40px!important; }',
      P + '.it .h{ color:' + ORO + '!important; font-family:"Cinzel",serif!important; }',
      P + '.it .t{ color:' + TINTA2 + '!important; }',

      /* ---- 🔴 LA PORTADA: EL BLOQUE ARRANCA EN EL 56 %, NO EN EL 66 % -----
         Regla 7bis. El número no se elige: se COPIA de la referencia aprobada.
         Medido el 23/9/2026 en la ventana de Maki (1280×645), las dos abiertas
         desde el sobre:
              Clara (referencia)   arranca 56 %  cierra 91 %  ocupa 35 %
              Victoria de fábrica  arranca 66 %  cierra 91 %  ocupa 25 %
         Las dos cierran en 91 —el aire de abajo lo pone el motor y está bien—:
         lo que faltaba era CUERPO. Pinyon Script a 54 px deja una caja de 59 px;
         Alex Brush en Clara, a 48 px, deja 84. La cursiva es más chica de lo que
         dice su número.
         Probados y anotados, en la ventana de Maki:
              72 px → 60 %      80 px → 59 %      88 px → 57 %
              96 px → 55 %     104 px → 54 %
         Queda 92, que cae en 56. En el teléfono (430×932) el mismo bloque
         arranca en 70 %: la portada ahí mide 932 px y el bloque pesa menos.
         Son DOS números y van los dos.
         ⚠️ Van por ID: `i/estilos-servidor.css` tiene `#pv-names` con
            `!important`, y un selector de clase no le gana.
         ⚠️ `line-height:1` + `padding-bottom` y NO un line-height grande: la
            cola de una cursiva se sale de la caja de línea y se mete en el
            renglón de abajo, pero abrir el line-height también despega el
            nombre de lo de arriba. */
      P + '#pv-names{',
      '  font-size:92px!important; line-height:1!important;',
      '  padding-bottom:.26em!important;',
      '  font-family:"Pinyon Script",cursive!important;',
      '}',
      P + '#pv-kick{ font-size:13px!important; }',
      P + '.portada h1, ' + P + '#nombre{ font-family:"Pinyon Script",cursive!important; }',

      /* ---- 🔴 LA CHAPITA «SIN USAR» ERA DE OTRA COLECCIÓN -----------------
         Medido: `.estado` nace en rgb(77,106,79) — el sage de otra colección,
         clavado en el motor. Verde militar en una invitación de oro y borgoña.
         Es el mismo caso que el gris de `.v`: cosas del molde que hay que
         apagar a propósito, una por una. */
      P + '.pasecard .estado{',
      '  background-color:rgba(227,200,138,.16)!important;',
      '  color:' + ORO + '!important; -webkit-text-fill-color:' + ORO + '!important;',
      '  border:1px solid rgba(201,167,94,.55)!important;',
      '}',

      ''
    ].join('\n');
  }

  /* ---------------------------------------------------------------- fuentes */

  function fuentes() {
    /* ⚠️ Se pide SÓLO el nombre de la familia. Con una pila CSS entera
       ("'Alex Brush',cursive") Google Fonts devuelve 400 y la fuente no carga.
       Eso está medido en la invitación de Clara. */
    var href = 'https://fonts.googleapis.com/css2' +
      '?family=Cinzel:wght@400;600' +
      '&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400' +
      '&family=Pinyon+Script' +
      '&display=swap';
    if (document.querySelector('link[data-col-fuentes="' + ID + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    l.setAttribute('data-col-fuentes', ID);
    document.head.appendChild(l);
  }

  /* ------------------------------------------------------------ poner/sacar */

  function hoja() {
    var s = document.getElementById(ID_CSS);
    if (!s) { s = document.createElement('style'); s.id = ID_CSS; document.head.appendChild(s); }
    return s;
  }

  /* El motor no numera `.padres`; Perlas inventó `data-col-n` y acá se usa
     igual, así la fila sirve para 1, 2, 3 o 4 personas y no sólo para tres. */
  /* ⚠️ `reglas-duras.js` le escribe a `.rd-txt` un `color` INLINE con
     `!important`, derivado del papel CLARO que la tapa tenía antes. Contra un
     inline con `!important` no hay hoja que gane: hay que BORRARLO, y volver a
     borrarlo en cada repaso porque el corrector lo vuelve a poner cuando la
     tapa cambia. Se le saca también la marca `data-regla-orig`, que es donde
     guarda la tinta de fábrica para reusarla siempre. */
  /* ⚠️ Y lo mismo con la CARTA: el corrector le escribía a `.cf-letter h4` y
     `.cf-letter p` un oliva inventado (rgb(101,85,56) / rgb(96,84,60)) porque
     la colección les bajaba la tinta crema sobre papel casi blanco. Ahora la
     tinta se la da la colección, pero el inline que ya escribió hay que
     sacárselo igual, y en cada repaso. Ver la nota grande del CSS. */
  function limpiarInlines() {
    try {
      [].forEach.call(
        document.querySelectorAll('.rd-tapa .rd-txt, .cf-letter, .cf-letter *'),
        function (e) {
          if (e.style && e.style.color) {
            e.style.removeProperty('color');
            e.style.removeProperty('-webkit-text-fill-color');
          }
          if (e.hasAttribute('data-regla-orig')) e.removeAttribute('data-regla-orig');
        }
      );
    } catch (e) {}
  }

  function marcarPadres() {
    try {
      var p = document.querySelector('.padres');
      if (!p) return;
      var n = String(p.children.length);
      if (p.getAttribute('data-col-n') !== n) p.setAttribute('data-col-n', n);
    } catch (e) {}
  }
  function desmarcarPadres() {
    try {
      var p = document.querySelector('.padres');
      if (p) p.removeAttribute('data-col-n');
    } catch (e) {}
  }

  /* 🔴 EL PASE CON EL QR VA ABAJO DE LA RASPADITA. Lo pidió Maki y el motor
     lo deja pegado a la portada; quien lo baja es LA COLECCIÓN. Perlas lo hace
     con esta misma función y Cantera la copió; Bella salía con el pase arriba.
     Ninguna de las ocho reglas del chequeo lo mira: se ve con
        [...document.querySelectorAll('.frame > *')].filter(e=>e.offsetHeight>30)
     que tiene que dar portada, scratch-sec, pase, …
     ⚠️ Sólo se mueve si son HERMANOS, y se corta si ya está puesto: esta
        función la vuelve a llamar el repaso de cada 1,2 s. */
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
    fuentes();
    hoja().textContent = armarCSS();
    document.documentElement.setAttribute('data-col', ID);
    document.documentElement.setAttribute('data-coleccion', ID);
    window.INVCOLPALETA = {
      tinta: TINTA, tinta2: TINTA2, tinta3: TINTA3,
      acento: ORO, acentoHondo: ORO2, papel: PAPEL, oscura: true
    };
    /* ⚠️ `chequeo/muestra.js` decide si la colección es oscura MIRANDO el fondo
       de `.frame` (`esOscura()`: luminancia < 0,25). Acá la oscuridad no está
       en el papel: está en el VIDEO y en el velo, y `.frame` mide transparente.
       Resultado medido el 23/9: la regla 6 «sin-parches-claros» se saltea con
       «la colección no es oscura» — o sea PASA sin mirar nada.
       Se deja la marca puesta igual, para el día que el chequeo la lea.
       (Anotado para Maki: es un cambio de una línea en `esOscura()`.) */
    document.documentElement.setAttribute('data-col-oscura', '1');
    document.documentElement.setAttribute('data-marca-propia', ID);
    marcarPadres();
    moverPase();
    limpiarInlines();
    /* ⚠️ ACÁ HABÍA UN MutationObserver, Y ESTABA MAL. Cenicienta lo tiene
       escrito con todas las letras: «NADA DE MutationObserver: la invitación
       muta en bucle (reglas-duras.js corre con cada cambio de clase del marco)
       y un observador dispararía decenas de veces por segundo».
       `.padres` se arma después del primer pintado, así que hace falta volver
       a mirarlo — pero eso ya lo hace el repaso de cada 1,2 s de `arrancar()`,
       que vuelve a entrar por acá. No hace falta nada más. */
  }

  function sacar() {
    var s = document.getElementById(ID_CSS); if (s) s.remove();
    /* ⚠️ 29/9/2026: desmarcarPadres() estaba AFUERA de este if y corría cada 1,2 s en TODAS las
       invitaciones: le borraba `data-col-n` a Perlas, que deja de reponerlo a los 16 s, y las
       3 personas de camila-y-tomas quedaban 2 + 1. Sólo se desmarca si ESTA colección estaba puesta. */
    if (document.documentElement.getAttribute('data-col') === ID) {
      desmarcarPadres();
      /* ⚠️⚠️ 23/9/2026: devolverPase() estaba AFUERA de este if y corría cada 1,2 s en
         TODAS las invitaciones que no son Bella: le devolvía el pase a la portada
         mientras la colección propia (Perlas, Cantera, Óleo) lo volvía a bajar
         abajo de la raspadita. La raspadita saltaba 300 px cada segundo (medido con
         layout-shift en ximena-y-andres). Sólo devuelve el pase si Bella estaba puesta. */
      devolverPase();
      document.documentElement.removeAttribute('data-col');
      document.documentElement.removeAttribute('data-coleccion');
      document.documentElement.removeAttribute('data-col-oscura');
      if (document.documentElement.getAttribute('data-marca-propia') === ID) {
        document.documentElement.removeAttribute('data-marca-propia');
      }
    }
  }

  function sincronizar() { if (activa()) poner(); else sacar(); }

  /* ⚠️⚠️ ESTO FALTABA Y LA COLECCIÓN SALÍA APAGADA. Medido el 23/9/2026
     corriendo `?chequeo=1`: `INVEV.fx.coleccion` decía 'bella', `INVBELLA`
     estaba cargado… y `data-col` era null, la hoja `col-bella` no existía y
     `INVCOLPALETA` estaba sin definir. O sea: la invitación se veía SIN la
     colección, y de forma INTERMITENTE — en las corridas de Playwright sí
     aplicaba.
     LA CAUSA: `arrancar()` miraba `activa()` en tres momentos (ya, DOMContentLoaded
     y load) y `INVEV` puede llegar DESPUÉS de los tres. Si llega tarde, la
     colección no se prende nunca y no hay ningún error en consola.
     LA CURA, que es la de Cenicienta y la de Cantera: un repaso cada 1,2 s.
     Y `arrancar()` mismo espera a que haya documento. */
  function arrancar() {
    sincronizar();
    setInterval(sincronizar, 1200);
    document.addEventListener('DOMContentLoaded', sincronizar);
    window.addEventListener('load', sincronizar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();

  window.INVBELLA = { poner: poner, sacar: sacar, css: armarCSS, rosa: rosaSVG };
})();
