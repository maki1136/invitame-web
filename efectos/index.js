/* ===== LOS MÓDULOS DEL FRONT ==================================================

   Esta es LA LISTA. Cada mejora del front vive en su propio archivo dentro de
   /efectos/ y se enciende sumándola acá.

     · Para agregar una: crear /efectos/loquesea.js y sumar la línea.
     · Para apagarla: borrar o comentar la línea. Nada más.

   Los archivos se cargan con `defer`, así que no frenan la carga de la
   invitación, y cada uno se ocupa de no hacer nada si no le toca.

   Quién carga este archivo:
     · la invitación (/i/) y /prueba/admin.html, vía `sobres/catalogo.js`;
     · el admin de PRODUCCIÓN (/admin.html), vía `firebase-inv.js`.
   Por eso sumar cosas nuevas nunca obliga a tocar los HTML grandes
   (index.html y admin.html, de 144-200 KB, que sólo se suben a mano).

   ⚠️ Este archivo lo tocan varias manos. Antes de sobrescribirlo, LEERLO:
   aparecieron módulos puestos por otro lado. Nunca reescribirlo de memoria:
   bajarlo, agregar la línea y subirlo.

   ★★★★★ LAS REGLAS QUE NO SE PUEDEN ROMPER VAN EN EL MOTOR ★★★★★ (16/9/2026)
      Maki, despues de que las mismas tres cosas salieran mal por tercera vez:
      la frase gigante suelta, el preview crudo de YouTube y la carta perdida
      al final. Las tres ESTABAN ESCRITAS en la skill de muestras, con sus
      palabras, y se repitieron igual.

      Su conclusion, textual: «las reglas duras adentro del motor».

      → `/efectos/reglas-duras.js`. Que el motor NO PUEDA pintarlo mal, en vez
        de confiar en que alguien se acuerde de leer la regla.
      → Una regla que se repite tres veces dejo de ser un criterio: es un bug
        del sistema. Se codifica.

   ★★★★★ ANTES DE ESCRIBIR CÓDIGO, MIRAR SI ES UN DATO ★★★★★  (3/9/2026)
      Maki señaló la sección de la carta en la muestra: «el sobre que quedó
      verde, no entiendo por qué está ahí con esa frase "confirma con alegría"
      sin ningún botón». Parecían tres bugs. Medido en la invitación en vivo,
      eran tres CAMPOS mal cargados y un solo problema de código:

        · «no tiene botón» → no faltaba nada: esa sección es la CARTA
          (`#carta-sec`), no la confirmación. El RSVP existe y anda, más abajo.
        · el título equivocado → el dato `cfTitulo`, cargado con "Confirma tu
          lugar", que es el texto del RSVP.
        · el sobre verde → el dato `fx.carta.sobreColor` = `#a8bda4`. El
          recoloreo ya existía; estaba puesto el verde de la colección Oliva.
        · lo único de código → el ORDEN: la carta iba después del pase con QR
          en vez de abajo del collar. Eso sí es un módulo
          (`/efectos/carta-perlas.js`).

      → Cuando algo "se ve roto", lo primero es leer los campos que lo pintan.
        Un rato en la consola mirando `INVEV` evita escribir un módulo entero
        para arreglar algo que se corrige tipeando en el panel.
      → Y al revés: un campo que sólo se puede corregir a mano en la base es,
        para Jazmín, un campo roto. Todo lo que se cargue mal tiene que poder
        corregirse desde el panel.

      ⚠️ PERO VACIAR UN CAMPO NO SIEMPRE APAGA LA SECCIÓN (16/9/2026)
         Medido en `martina-mis15`: con el campo `frase` en blanco y 'frase'
         sacado de `secOrden`, la sección `.fraseSec` seguía en el DOM y traía
         el texto de la boda de EJEMPLO. O sea que "vaciar" no borra: rellena
         con otra cosa. Misma familia que la tarea #187.
         → Lo tapa `/efectos/reglas-duras.js`, pero la causa de fondo sigue en
           el motor y hay que mirarla.

   ★★★★★ TODA FUNCIÓN TIENE QUE ESTAR EN EL PANEL ★★★★★  (1/9/2026)
      Maki, dicho tres veces ya: «recordate que todos tienen que estar en el
      panel para que Jazmín lo pueda modificar y pueda verlo y funcionando
      todo, ¿no? Obvio».
      Una función que sólo se prende escribiendo `fx` en la base a mano es, para
      quien usa el panel, UNA FUNCIÓN QUE NO EXISTE. Pasó con el interruptor de
      la confirmación (semanas), y volvió a pasar con la raspadita y las
      disposiciones de fecha (Maki las reportó como bugs: «la raspada viene ya
      raspada», «iban solamente los círculos»).
      → Un módulo nuevo no está terminado hasta que tiene su `panel-*.js`.
      → Y el bloque del panel tiene que AVISAR de las combinaciones que rompen,
        no dejar que el que edita las descubra en la invitación.

      ★ EL CASO MÁS CARO DE TODOS: EL ITINERARIO  (3/9/2026)
        `itinerario-momentos.js` sabía escribir los momentos de verdad desde
        `fx.itinerario.momentos` desde hacía rato… pero NO HABÍA DÓNDE
        CARGARLOS. Había que escribir el array en la base a mano.
        Consecuencia: las invitaciones terminaban subiendo el itinerario como
        una IMAGEN. Una foto no se anima, no se lee en pantalla chica, no la
        traduce el servidor y hay que rehacerla si se corre un horario.
        O sea que la falta de un bloque en el panel no dejó una función
        apagada: empujó a todo el mundo a la peor solución posible.
        → Lo arregla `/efectos/panel-itinerario.js`.

        ★ Y TENÍA UNA SEGUNDA MITAD, PEOR  (4/9/2026)
          Aunque los momentos ya se pudieran cargar, el MOTOR igual le daba la
          victoria a la imagen: si el evento tenía CUALQUIER `img_*itinerario*`
          cargada —aunque fuera de una prueba vieja— mostraba la foto, escondía
          la lista y se iba con un `return`. O sea que las perlas del hilo, el
          zigzag y la aparición con el scroll no se veían NUNCA, y no había
          dónde decir «no, quiero el texto».
          → Ahora se elige a mano: `fx.itinerario.modo` = 'texto' | 'imagen'.
            Lo aplica `/efectos/itinerario-modo.js` y se elige en el bloque del
            panel (y también en el panel de los novios).
          → Vacío = como siempre, para que ninguna invitación ya entregada
            cambie de aspecto sola.

      ★ LA CARTA ESTABA ENTERA FUERA DEL PANEL  (4/9/2026)
        `fx.carta` tiene SIETE campos que el motor lee —on, kicker, titulo,
        texto, fuente, sobreColor, colorTexto— y NINGUNO tenía control. Por eso
        la muestra salió con el título del RSVP y el sobre verde de Oliva: no
        había forma de arreglarlo sin entrar a la base.
        → `/efectos/panel-carta.js` (el bloque) y `/efectos/carta-fuente.js`
          (que descarga la tipografía elegida, porque el motor la aplica pero
          nunca la pide: sin eso, elegir una fuente no se notaba).

      ★ Y TODAVÍA FALTABAN TRES MÁS  (4/9/2026, revisando la muestra entera)
        · EL LACRE: `sello`, `emblema`, `ini` y `selloColor`, sin ningún campo.
          La muestra salió publicada con el lacre VACÍO —lo primero que ve
          cualquiera— y no había cómo arreglarlo desde el panel.
          → Va adentro de `/efectos/panel-sobre.js`: el sobre es UNA cosa y
            tiene UN bloque.
        · LAS TIENDAS DE LA MESA DE REGALOS: ninguna. La muestra mexicana salió
          con un Mercado Libre ARGENTINO.
        · LA BAJADA DE «NUESTRAS PERSONAS»: ninguna, así que decía "Nosotros".
          → Las dos últimas, en `/efectos/panel-faltantes.js`.

      ★ LA EXCEPCIÓN: LOS RETOQUES DE UNA COLECCIÓN  (3/9/2026)
        `/efectos/perlas-ajustes.js` y `/efectos/regalo-perlas.js` no tienen
        bloque en el panel, y está bien: no son perillas, son DISEÑO de la
        colección Perlas —el tamaño de las fotos de personas, el cuerpo de la
        frase, el papel de una banda, el motivo de la mesa de regalos—.
        Igual que `carta-perlas.js` y `itinerario-perlas.js`. Lo que Jazmín
        elige es la colección; lo de adentro es diseño, no configuración.

        ★ Y LA OTRA EXCEPCIÓN: LAS REGLAS DURAS (16/9/2026)
          `/efectos/reglas-duras.js` tampoco tiene bloque en el panel, y
          también está bien: no es una perilla. Es lo contrario de una perilla
          — son decisiones que Maki ya tomó y que NO se negocian invitación por
          invitación. Si tuviera interruptor, alguien lo apagaría.

   ★★★★★ LO QUE ESCRIBEN LOS NOVIOS NO SE PISA ★★★★★  (4/9/2026)
      `admin.html` guardaba el documento del panel de los novios con `setDoc`
      SIN `{merge:true}`. Cada "Guardar y publicar" REEMPLAZABA el documento
      entero y les borraba las mesas, a quién sentaron en cada una, la
      capacidad, el mensaje para compartir y el itinerario. En silencio: ese
      documento no se ve en ninguna pantalla del admin.
      → Lo repara `/efectos/panel-novios-guardar.js`, que envuelve `publicar()`.
      → Y la regla: los novios escriben SÓLO en `inv_paneles/<slug>__<clave>`,
        nunca en `inv_eventos` (las reglas de Firestore lo impiden, y está
        bien). Lo que eligen viaja a la invitación con el botón «Traer lo de
        los novios» del bloque del itinerario, y recién ahí se publica.

   ★★★★★ Y HAY QUE SEGUIR EL HILO HASTA LA PANTALLA ★★★★★  (2/9/2026)
      El sobre de entrada tenía TODO puesto —seis videos en el repo, el
      catálogo, el selector en el panel— y no se veía ninguno. Dos cortes
      distintos en el mismo hilo:

        1. El selector del panel estaba VACÍO (ver la nota de la lista vacía).
        2. El motor ni miraba el dato: `i/index.html` tiene
           `if (CONFIG.sobreTriangulos) initEnvTri(); else initEnvVideo();`
           con `sobreTriangulos: true` **escrito a mano adentro del motor**.
           Siempre abría con el sobre de triángulos.

      Ninguno de los dos daba error. Simplemente no pasaba nada, y «no pasa
      nada» se confunde con «todavía no lo configuraron».

      → Una función no está lista cuando el código existe: está lista cuando se
        sigue el camino ENTERO —dato guardado → panel que lo muestra → motor
        que lo lee → pantalla— y se mira el resultado.
      → Lo reconecta `/efectos/sobre-catalogo.js`, sin tocar el motor.

   ★★★★ UNA LISTA VACÍA EN EL PANEL ES UN BUG, NO UN VACÍO ★★★★  (2/9/2026)
      El selector «Sobre del catálogo» de ✨ Efectos tenía UNA sola opción:
      «— Elegí un sobre —». O sea que desde el panel **no se podía elegir
      ningún sobre de entrada**, y nadie lo notó porque una lista vacía no
      parece un error: parece que no hay nada cargado.

      La causa: el admin hace, arriba de todo y una sola vez,
          const SOBRES = window.SOBRES_INVITAME || {};
      Eso corre cuando el navegador lee el script del HTML, y `catalogo.js`
      llega DESPUÉS. `SOBRES` queda congelado en `{}` — es una copia, no una
      referencia — y ningún `renderPanel()` posterior la vuelve a mirar.

      → `const X = window.Y || {}` al principio de un archivo CONGELA el valor.
        Si `Y` lo publica otro script que llega después, X queda vacío para
        siempre y no hay ningún error en la consola.
      → Lo arregla `/efectos/panel-sobre.js`, que llena el select leyendo el
        catálogo en el momento.
      → Y la regla de revisión: **cada lista del panel se abre y se cuenta.**
        Si tiene menos opciones de las que debería, es un bug.

   ★★★★ LA MUESTRA NO ES UNA DEMO: ES UN VENDEDOR ★★★★  (1/9/2026)
      Maki: «tenemos que tener en cuenta que estas muestras van a estar
      colgadas en la web y se las enviamos a los clientes como muestras así que
      están por todos lados para vender».
      Una invitación de muestra tiene que hacer DOS cosas que una entregada no
      hace, y cada una tiene su interruptor en el «Sector de muestras» del
      panel:
        · MOSTRARSE ENTERA — la confirmación y el pase con QR funcionando, con
          un invitado inventado (`/efectos/rsvp-muestra.js`).
        · VENDER — los botones de contacto y el WhatsApp verde flotante van al
          número de ventas de Invítame, y abajo de todo aparece «¿Quieres la
          tuya?» con el mensaje ya escrito (`/efectos/muestra-venta.js`).
      → Los dos se plantan si hay link de invitado. Una invitación de un
        cliente real JAMÁS muestra el número de Invítame ni el llamado.
      → El teléfono de ventas es el mismo que atiende invitameok.com. Si algún
        día se separa el número de ventas del de planners, se cambia en el
        panel, no en el código.

      ★ Y UNA MUESTRA TIENE QUE TRAER TODO LO QUE TRAE LA MUESTRA #1 (16/9/2026)
        Maki: «nos cagamos trabajando en Perlas al pedo porque empezás desde
        cero otra vez cometiendo los mismos errores».
        Armar una muestra tiene DOS mitades y confundirlas es el error:
          · PARIDAD — tiene que traer TODO lo que trae `camila-y-tomas`.
            Eso se MIDE, no se opina: campos vacíos, claves de `fx` vacías, y
            cuántas secciones se cuentan en vivo. Si alguno da distinto de
            cero, no se entrega.
          · DIFERENCIA — sobre, fotos, colores, botones, fondo. Ahí sí hay
            criterio, y ahí «distinto» está bien.
        → Skills `invitame-muestras-nuevas` y `invitame-perlas-referencia`.

   ★★★ LO QUE SE CARGA ADENTRO DE UNA CAJA DE 0 PX SE DIBUJA EN 0×0 ★★★ (1/9/2026)
      Los tres "Ver mapa" y "Ver inspiración" abrían y adentro había un
      rectángulo blanco vacío. La dirección estaba cargada y el iframe tenía su
      `src` bien puesto: mirando los datos y mirando el HTML no se veía nada.
      El acordeón arranca en `max-height:0` — CERO PÍXELES DE ALTO —, el
      navegador igual carga el iframe, Google Maps se dibuja en 0×0, y cuando
      el panel se abre adentro del iframe no hay nadie que se entere de que
      ahora hay lugar.
      → Lo arregla `/efectos/acordeon.js`: al abrir, le vuelve a poner el `src`.
      → La regla general: si algo se carga adentro de una caja de 0 px (un
        acordeón, un tab escondido, un carrusel), hay que RECARGARLO cuando se
        muestra. No alcanza con darle tamaño después.
      ⚠️ Y la pista falsa: `getComputedStyle` devolvía `max-height: 0px`
         incluso con la clase `.open` puesta, mientras una copia del mismo nodo
         pegada en otro lado medía 560px. Parecía un problema de CSS y no lo era.

   ★★★ LA VIDRIERA: LO QUE SE ESCONDE SIN LINK DE INVITADO ★★★  (1/9/2026)
      Si la invitación se abre SIN `INVDATA.token`, el motor entra en modo
      vidriera y esconde el formulario de confirmación y el pase con QR, y
      reemplaza la frase de la sección por «Esta es una muestra…».
      Para una invitación entregada está bien. Para LA MUESTRA que se le manda
      a alguien que todavía no compró, no: ahí la confirmación es justo lo que
      hay que mostrar. Maki: «no me pongas un cartelito».
      → Lo resuelve `/efectos/rsvp-muestra.js`, con su interruptor en el panel.
      → Sólo actúa en vidriera: con link de invitado real no toca nada, así que
        dejarlo prendido en una invitación entregada no rompe nada.

   ★★★ LAS COLECCIONES ★★★  (31/8/2026)
      `/colecciones/*.js` es otra cosa que `/efectos/*.js`, aunque se carguen
      desde la misma lista.
      · Un EFECTO es una perilla suelta: la paleta, el material de los botones,
        el fondo, la galería. Jazmín las combina.
      · Una COLECCIÓN es UNA decisión que trae TODO junto —tipografía, aire,
        bandas de color, paleta, motivo— copiada de una referencia que mandó
        Maki. Jazmín elige "Perlas" y no arma nada más.
      Cada referencia nueva = un archivo nuevo en /colecciones/. No se pisan.

      ⚠️ UNA COLECCIÓN DISFRAZA EL MOTOR. NO DIBUJA UNA INVITACIÓN NUEVA.
         Palabras de Maki: «la idea es no romper nada, que puedas seguir con
         las plantillas como venimos, pero disfrazarlas».
         Es una hoja de estilos y unos pocos movimientos de nodos, todo
         reversible. No se toca index.html, no se pierde ninguna función, y las
         invitaciones ya entregadas no se enteran.
         Lo que NO puede hacer una colección: partir una sección en dos o
         inventar una que el motor no tenga. Si hace falta eso → avisarle a
         Maki, NO improvisar.

      ⚠️ EL ATAJO `background:` BORRA LA TEXTURA  (3/9/2026)
         La colección escribía `html[data-coleccion="perlas"] .fraseSec
         { background: var(--lino) }`. `background` es un ATAJO: al escribirlo
         pone `background-image: none`. Resultado: esa sección perdía el papel
         de lino que sí tienen las demás claras, y quedaba una **franja blanca
         plana** con el collar de perlas colgado, separado del resto. Jazmín lo
         marcó con un círculo verde en el WhatsApp.
         → Si sólo se quiere el color, se escribe `background-color`.
         → Lo corrige `/efectos/perlas-ajustes.js` devolviéndole la textura.

      ★★★ Y SE COPIA MIRANDO LA MUESTRA, OBJETO POR OBJETO ★★★  (1/9/2026)
         Maki: «tu problema es que no ves la muestra. Tendrías que ver la
         muestra, pensar cómo adaptar todo a la nuestra, y cuando lo adaptás,
         VOLVER a la muestra a ver si tiene algo que ver».
         Lo que se había hecho mal: mirar la referencia UNA vez, sacar reglas
         abstractas y después colocar las piezas por regla, sin volver.
         Resultado, textual: «está puesto así por poner».
         El idioma de esa referencia era: **cada objeto SOSTIENE un texto**.

         ★ Y VOLVIÓ A PASAR CON EL SOBRE  (3/9/2026). Maki mandó un video del
           sobre abriéndose POR ARRIBA; se diseñó la apertura mirando la FOTO
           FIJA —que tiene los dobleces en X— y salió abriéndose de costado.
           Textual: «¿qué criterio estás usando para eso?».
           → La foto sirve para sacar el MATERIAL. El MOVIMIENTO sale del
             video. Y antes de mostrar algo que tiene referencia, se abre la
             referencia al lado y se comparan.

      Ficha de lectura de las referencias, prompts de las fotos y las trampas:
      skill `invitame-plantillas`.

   ★★★ LAS PIEZAS FOTOGRAFIADAS ★★★  (31/8/2026, ampliado 1/9/2026)
      `/colecciones/pieza-*.js` y `/efectos/perla.js` no dibujan nada: son
      MATERIAL. Cada uno deja una foto como data URI en un global
      (`window.INVPERLA`, `window.INVPIEZAS.*`) y las colecciones las usan.
      Generadas en Flow por Maki.

      ⚠️ TRES TRATAMIENTOS DISTINTOS, SEGÚN CÓMO SE APOYA LA PIEZA:
        1. RECORTAR con alfa — lo que tiene que flotar sobre CUALQUIER fondo
           (broche, dije, perla). Se pide sobre GRIS para poder recortarlo.
        2. DIFUMINAR — lo que vive adentro de una sección clara (bandeja,
           sobre, moño). Se pide sobre PAPEL MARFIL, no se recorta, y se
           disuelve con `mask-image` en el borde.
        3. MULTIPLICAR — lo que se apoya sobre papel de COLOR y tiene que
           andar en las 20 paletas (collar). El archivo no lleva alfa: se
           divide el papel por su propio color hasta dejarlo blanco puro, y en
           el navegador va con `mix-blend-mode: multiply`. El blanco no pinta
           nada y quedan sólo el objeto y su sombra, tomando el tono de la
           sección. Es el más robusto de los tres.
           ⚠️ Con multiply, `opacity` baja NO hace la pieza más sutil: la hace
              GRIS. Para que sea más discreta, achicarla.
           ⚠️ Y multiply no puede ACLARAR: un brillo más claro que la sección
              se recorta. Por eso el sobrecito marfil de la frase, que estaba
              en multiply sobre papel marfil, directamente no se veía: no
              tenía con qué oscurecer. Se pasó a mezcla normal.

      ⚠️ AL AGREGAR UNA PIEZA NUEVA: base64 en bloques de 4.000 y VERIFICAR con
         suma de control. Llegó un archivo con caracteres cambiados en el medio
         que decodificaba al tamaño exacto y con cabecera RIFF válida: el
         tamaño y la cabecera NO alcanzan.

      ⚠️ UNA FOTO CHICA REPETIDA MUCHAS VECES SE LEE COMO DIBUJO. La guirnalda
         hecha repitiendo UNA perla recortada la vio Maki enseguida: «se nota
         que están dibujadas». La perla repetida sirve en CHICO (el hilo entre
         secciones, la línea del programa); para una pieza protagonista hace
         falta la foto del objeto entero.
         ★ Y ESE MISMO DEFECTO, EN CHICO, ES UNA HERRAMIENTA (4/9/2026). Maki:
           «poné algo con perlas, tipo un regalo con perlas, DIBUJADO, como
           hiciste con los corazones». Los corazones y el regalo son eso: la
           perla repetida sobre un recorrido, chica, leyéndose como dibujo a
           propósito. → `/efectos/regalo-perlas.js`.

   ★★★ LOS ARCHIVOS PESADOS NO LOS PUEDO SUBIR YO ★★★  (2/9/2026)
      Los videos de sobre y las fotos van a `/sobres/` y `/colecciones/` como
      archivos de verdad. Un asistente que trabaja por la API de GitHub NO
      puede subirlos: esa API escribe TEXTO, y el puente del navegador corta
      los envíos largos sin avisar (medido: 44.000 caracteres entraron como
      6.610). Un binario mandado así llega corrupto y no se nota hasta que el
      video no reproduce.
      → Los binarios los sube Maki, arrastrándolos a GitHub. Que sea UNA sola
        vez, con los archivos ya listos en una carpeta y la página abierta.
      → Todo lo demás —el catálogo, los módulos, los datos— sí se hace solo.
      → Y antes de pedirle que suba algo: mirar si el material YA ESTÁ. El
        sobre de anillos se abre con el `poster` que ya estaba en el repo, y el
        regalo de la mesa se dibuja con la perla que ya estaba.
      → Detalle completo: skill `no-pasarle-trabajo-manual-a-maki`.

      ⚠️ Y ESE MISMO TECHO VALE PARA LOS HTML GRANDES (4/9/2026)
         `admin.html` pesa 159 KB y `i/index.html` 185 KB: no entran en una
         llamada. Por eso los arreglos que "deberían" ir en admin.html se
         escriben como módulo (ver `panel-novios-guardar.js`). Si algún día hay
         que tocar admin.html de verdad, lo sube Maki.
         → Y cuando un archivo mediano hay que tocarlo seguido, conviene
           PARTIRLO: `mi-panel.html` pasó de 51 KB a 13 KB sacándole el script
           a `/mi-panel.js`, y ahora los dos entran cómodos.

   ★★★ SE TRABAJA EN PRODUCCIÓN, NO EN LA ZONA DE PRUEBA ★★★
      Regla de Maki: «la zona de prueba es al pedo porque después pasa esto
      siempre; probá directo en el original».

      El caso que lo demostró (30/8/2026): los bloques del panel estaban
      hechos, probados y "andando"… en /prueba/admin.html. En el admin de
      VERDAD no aparecían: /prueba/admin.html carga `sobres/catalogo.js` y
      /admin.html no lo cargaba. Trabajo hecho dos veces.

      Entonces:
      · el admin es  https://invitameok.net/admin.html
      · la muestra es `camila-y-tomas`
      · /prueba/ NO se usa para dar nada por verificado.

   ★★★ Y SE PRUEBA DESDE EL PANEL, COMO JAZMÍN ★★★
      Antes de decir que algo está listo:
      1. ¿se ve en la invitación?  (mirar, no medir solamente)
      2. ¿se puede prender y apagar DESDE EL PANEL, sin tocar la base?
      3. ¿las listas del panel tienen TODAS sus opciones?
      4. ¿el MOTOR lee ese dato?

      ⚠️ Para operar el panel desde la consola: "Guardar y publicar" llama a
         `publicar()`, que abre un `confirm()` nativo — y un cartel nativo
         CONGELA la página. Hay que pisar `window.confirm` antes y llamar a
         `publicar()` directo, no clickear.

      ⚠️ Y MIRANDO DE VERDAD, NO APURADO (4/9/2026). Tres veces seguidas di por
         roto algo que estaba bien:
           · secciones "vacías" → era la animación `.reveal`, de 1 segundo, que
             todavía no se había disparado. Hay que esperar después de scrollear.
           · el sobre "no abría" → un clic por coordenadas necesita una captura
             fresca antes; sin eso el clic va a cualquier lado.
           · el sobre "no recibía el toque" → `pointer-events:none` que YO había
             dejado puesto en una prueba anterior de esa misma pestaña.
         → Antes de reportar un bug: recargar limpio y repetir.

      ⚠️ Y LO QUE ANDA INYECTADO A MANO PUEDE FALLAR EN LA CARGA REAL (7/9/2026)
         `musica.js` funcionaba perfecto cuando se lo pegaba en la consola —con
         los datos del evento ya cargados— y no hacía nada al cargar la página
         de verdad: contestaba «terminé» ANTES de que `INVEV` existiera y se
         apagaba solo. Probarlo inyectado no alcanza: hay que recargar limpio.

      Dónde es cada cosa:
      · /admin.html  → el panel de edición. El único con `.mejoras`, que es
        donde se montan estos bloques. Escribe con `INV.saveEvento` (con merge).
      · /catalogo.html → el cliente elige la MUESTRA por su nombre.
      · /crear.html  → el formulario de alta. NO escribe `fx`.
      · /mi-panel.html → el panel de los novios (slug + clave).
      · /panel.html  → el tablero de métricas.

   ★★ LA MUESTRA OFICIAL ES `camila-y-tomas` — Y ES MEXICANA ★★
      https://invitameok.net/i/?e=camila-y-tomas
      Todo lo nuevo se prueba y se mira AHÍ antes de mostrárselo a Maki.
      ⚠️ Es la PRIMERA muestra real del sistema nuevo: se la va a ver gente que
         todavía no compró. Todo en español de México y con lugares de México.
      ⚠️ El evento llamado `muestra` NO es la muestra. Está marcado "NO USAR".

   ★ NADA DE EMOJIS EN LA INVITACIÓN  (4/9/2026)
      Maki: «donde veas un emoji sacalo». Al lado de una serif fina y el papel
      de lino, un emoji se lee como un cartel de sistema operativo.
      → Los del motor se sacan en `i/textos-es-mx.php`, que cambia el texto en
        el servidor antes de mandarlo.
      → Los que escribe un módulo en vivo NO pasan por ahí: se sacan en el
        módulo (pasó con el aviso de la raspadita).
      ⚠️ DOS NO SON ADORNO Y NO SE TOCAN: `❤` y `⚭` son los emblemas del lacre
         (una opción del panel), y los íconos del clima son el pronóstico.

   ★ EL VOSEO YA NO SE PARCHEA: SE ESCRIBE BIEN DE ENTRADA (30/8/2026)
      Se borró `es-mx.js`. Ahora: el MOTOR lo traduce el servidor, los MÓDULOS
      escriben en español de México y los DATOS se corrigieron.
      ⚠️ Lo que escribe un módulo NO pasa por el traductor del servidor.
      ⚠️ Y LOS TÍTULOS EN ESPAÑOL SON MÁS LARGOS: `PROGRAM` mide la mitad que
         `CÓMO VA A SER EL DÍA`. Los tamaños van con `clamp()`.

   ★ LOS TAMAÑOS DEL MOTOR ESTÁN EN PÍXELES  (3/9/2026)
      Jazmín pidió «agrandar un poquito la tipografía de toda la invitación».
      No sirve subir la raíz del documento: casi nada está en `rem`, así que
      no lo hereda nadie. Hay que nombrar cada rol y medir primero cuál está
      realmente chico. Medido: el detalle del itinerario estaba en 13 px y su
      hora en 17, mientras los párrafos ya estaban en 22.
      → Lo hace `/efectos/perlas-ajustes.js`, con los números a la vista.

      ⚠️ Y NO SE INVENTAN CAMPOS DE TAMAÑO (16/9/2026). Se le puso `fraseSize`
         a una muestra de XV; `camila-y-tomas` no tiene ese campo. La frase
         salió deforme. Con el campo vacío, las dos miden igual (26-27 px, que
         es lo que da el motor). → Si la muestra aprobada no tiene un campo,
         la muestra nueva tampoco.

   ★ LAS COSAS DIBUJADAS CON CSS NO REEMPLAZAN A UNA FOTO (31/8/2026)
      Un objeto fotografiado —una perla, un lacre, un moño— tiene microrrelieve
      y nácar que el CSS no imita. El CSS sirve para SUPERFICIES (papel,
      terciopelo, el velo) y para LÍNEAS, no para objetos.

   ★ NO SE TAPA UN PAPEL CON OTRO PAPEL (1/9/2026)
      Para cubrir algo que ya está adentro de una sección con su propio papel,
      la tapa va TRANSPARENTE y lo de abajo se apaga con `visibility:hidden`.
      → Es exactamente el método que usa `/efectos/reglas-duras.js` para el
        video de YouTube y la playlist. Tapar con un rectángulo opaco es el
        arreglo que Maki rechazó.

   ★ EL EMPALME DEL SOBRE CON LA INVITACIÓN SE MIDE (2/9/2026)
      Un video de sobre tiene que TERMINAR EN BLANCO, o el corte se ve. Y el
      `color` del catálogo se saca leyendo el píxel del último cuadro.
      ⚠️ Salvo en los que se abren por SOLAPAS: ahí el color se mide en el
         papel de una esquina del primer cuadro. Ver `sobres/catalogo.js`.

   ★ NO DEFORMAR UNA PIEZA PARA ANIMARLA (3/9/2026)
      `scaleY` sobre la hebra de perlas del itinerario dejaba las perlas
      aplastadas como lentejas. Para que avance un objeto sin deformarlo:
      `clip-path: inset(...)`. Corta, no estira.

   ★ Y OJO CON `object-fit: cover` EN UNA PIEZA (4/9/2026)
      El collar de la frase es una foto de 680×341 metida en una caja de
      507×132: con `cover` se recorta casi la mitad del alto, y ese borde es un
      corte a cuchillo que se lee como una línea. Se disuelve con `mask-image`.

   ★ CUANDO ALGO NO SE VE Y TODO MIDE BIEN, MIRAR QUÉ HAY ENCIMA (3/9/2026)
      La apertura por solapas mostraba una tarjeta crema vacía. Las hojas
      existían, la foto cargaba, el tamaño era correcto, `visibility: visible`,
      `opacity: 1`, y ni con `background: red` se veía. Era el `<video>` del
      motor, vacío pero en `display:block` y con `z-index: 2`.
      → `elementFromPoint` lo resolvió en un minuto. Los estilos de un elemento
        nunca te dicen quién está ARRIBA.
      ★ Y LA VARIANTE SIN z-index (4/9/2026): las perlas del itinerario se
        veían amontonadas aunque los ejes medían 0 px de desfase. Con
        `z-index:auto` en los dos, gana el ORDEN DEL DOM — y `.tl-prog` es el
        último hijo, así que el hilo encendido tapaba cada perla.
        → Estar en el mismo eje no alcanza: hay que mirar quién se dibuja
          encima. Lo arregla `/efectos/itinerario-perlas.js`.

   ★ !important NO ALCANZA PARA GANARLE A UN MÓDULO (1/9/2026)
      Si dos reglas !important tienen la misma especificidad, desempata el
      orden. Repetir la clase sube la especificidad sin depender del orden.
      ⚠️ Pero contra la COLECCIÓN no alcanza: sus reglas van con
         `html[data-coleccion="perlas"][data-col-perla]`, o sea dos atributos.
         Para ganarle hay que usar el MISMO prefijo y sumar algo.

   ★ NO COLGAR NADA DE `window.INVEV` (31/8/2026)
      El motor lo REEMPLAZA entero cuando llega la invitación desde Firestore.
      Los materiales van en su propio global. De `INVEV` sólo se LEE `fx`.

   ★ EN LOS BLOQUES DEL PANEL, NO GUARDARSE `D.fx` AL CONSTRUIR (31/8/2026)
      El panel REEMPLAZA `D.fx` cuando llega el evento y la referencia vieja
      queda huérfana: parece que guarda y no guarda.
      → `datos()` se llama de nuevo adentro de cada `onchange`.

   ★ NUNCA GUARDAR UNA COPIA DEL HTML PARA "DESHACER" (31/8/2026)
      El motor dibuja primero el ejemplo y recién después pone los datos del
      cliente; la copia se tomaba con el ejemplo adentro.
      → Deshacer se hace SIEMPRE mirando el DOM de AHORA.

   ⚠️ EL ORDEN IMPORTA en treinta casos:
   · `paleta.js` va PRIMERO: deja puestos los colores antes de que se pinte
     nada, así no se ve el salto desde los colores por defecto.
   · `panel-paleta.js` va DESPUÉS de `paleta.js`: el selector arma las tarjetas
     leyendo la lista de window.INVPALETAS, que la publica paleta.js.
   · `botones.js` va DESPUÉS de `paleta.js`: cada material se pinta con las
     variables de color de la paleta.
   · `panel-botones.js` va DESPUÉS de `botones.js`.
   · `rsvp-interruptor.js` va DESPUÉS de `botones.js`.
   · `panel-rsvp.js` va DESPUÉS de `rsvp-interruptor.js`: escribe fx.rsvp.estilo.
   · `rsvp-muestra.js` NO tiene orden: sólo actúa si no hay link de invitado y
     se vuelve a pasar solo cada 400 ms.
   · `panel-muestra.js` va DESPUÉS de `panel-rsvp.js`: se monta justo debajo de
     ese bloque, porque habla de lo mismo.
   · `panel-fecha.js` va DESPUÉS de `panel-muestra.js`, por la misma razón.
   · `panel-itinerario.js` va DESPUÉS de `panel-fecha.js`: se monta debajo de
     ese bloque. Escribe `fx.itinerario.momentos`, `fx.itinerario.estilo` y
     `fx.itinerario.modo`.
   · `panel-sobre.js` NO tiene orden: busca el select por su `onchange` y lee
     el catálogo en el momento. Adentro lleva también el bloque del LACRE.
   · `sobre-catalogo.js` va TEMPRANO y ANTES de que el invitado toque nada: es
     lo primero que se ve.
   · `lacre-sin-ampersand.js` va JUNTO al sobre, por lo mismo: el sello es lo
     primero que se ve. No depende de nadie —se vuelve a pasar solo cada 1,2 s—
     pero tiene que correr DESPUÉS de que el motor escriba las siglas, y el
     motor las escribe cuando llega el evento.
   · `muestra-venta.js` va DESPUÉS de `wa-flotante.js`: le pisa el número al
     flotante.
   · `fondo-invitacion.js` va DESPUÉS de `paleta.js`: el velo se tiñe con el
     papel de la paleta.
   · `panel-fondo.js` va DESPUÉS de `fondo-invitacion.js`.
   · `itinerario-momentos.js` va ANTES de `itinerario.js`.
   · `itinerario-modo.js` va DESPUÉS de `itinerario.js`: pisa la decisión del
     motor (que le da la victoria a la imagen si existe) con `fx.itinerario.modo`.
     Si el campo está vacío NO toca nada, así ninguna invitación entregada cambia.
   · `panel-carta.js` no tiene orden fuerte: se cuelga de `.mejoras` y se ancla
     debajo del bloque del itinerario. `carta-fuente.js` sí corre en la
     INVITACIÓN: descarga la familia de `fx.carta.fuente`, que el motor aplica
     pero nunca pide.
   · `panel-novios-guardar.js` NO tiene orden: envuelve `window.publicar` en
     cuanto aparece, y sólo actúa si el evento tiene clave de panel de novios.
   · `panel-faltantes.js` NO tiene orden: se cuelga de campos que ya existen
     (el título de Regalos y el de Personas importantes) y agrega al lado los
     que faltaban. Cuando se toque `admin.html` a mano, van a su lista y este
     módulo se borra.
   · `muestras/catalogo.js` va ANTES de `panel-solicitud-muestra.js`: es la lista
     de muestras con nombre, y el otro la lee para saber qué invitación clonar.
     ⚠️ No confundirlo con `sobres/catalogo.js`, que es el de los sobres.
   · `panel-solicitud-muestra.js` envuelve `window.cargarSolicitudIdx`: cuando
     Jazmín trae una solicitud, le copia el DISEÑO de la muestra que el cliente
     eligió en /catalogo.html. Nunca copia contenido: nombres, fecha, fotos,
     lugares e invitados son del cliente.
   · `fecha.js` va ANTES de `raspadita.js`: la raspadita se monta encima.
   · `panel-galeria.js` va DESPUÉS de `galeria.js`.
   · «filtro.js» va DESPUÉS de «galeria.js»: su sección se cuelga JUSTO ANTES de
     la de la galería, así el invitado primero se saca la foto y después entra a
     verlas todas. Si la galería no está, se cuelga antes de los contactos.
     «panel-filtro.js» va DESPUÉS: es su bloque del panel.
   · «filtro-marcos.js» va ANTES que los dos: publica window.INVFILTRO, que es de
     donde salen los seis diseños. La lista vive en UN solo lado, igual que
     window.INVPALETAS, para que la miniatura del panel no se despegue nunca de
     lo que ve el invitado.
   · `musica.js` NO tiene orden: se cuelga de la sección `#spotify-sec` que ya
     trae el motor y le agrega el texto de los novios y el botón de sugerir.
     `panel-musica.js` va DESPUÉS: es su bloque del panel, y lleva los dos
     campos de música a la pestaña MUSIC_PASES, que es donde se los busca.
   · `pase-voz.js` no tiene orden fuerte: se cuelga de `.frame` y se mete ANTES
     de los contactos. `panel-pase-voz.js` va DESPUÉS: es su bloque del panel, y
     el único que sabe medir la onda del audio.
   · `perla.js` va ANTES de `motivo.js`: le deja la foto en `window.INVPERLA`.
   · `motivo.js` va ÚLTIMO de los que dibujan: cuelga las perlas del marco y de
     los separadores, así que necesita que las secciones ya estén puestas.
   · `panel-motivo.js` va DESPUÉS de `motivo.js`: escribe fx.motivo.
   · `colecciones/pieza-*.js` van ANTES de `colecciones/perlas.js`: son el
     material que la colección coloca.
   · `dresscode-colores.js` va DESPUÉS de `paleta.js` y de
     `colecciones/perlas.js`, porque uno de sus disparadores es la marca
     `data-coleccion` en el html.
   · `panel-dresscode.js` va DESPUÉS de `panel-coleccion.js`.
   · `colecciones/perlas.js` va AL FINAL DE LOS QUE DIBUJAN: manda sobre los
     demás. Igual se vuelve a pasar sola cada 400 ms.
   · `carta-perlas.js` va DESPUÉS de `colecciones/perlas.js`: mueve la carta
     abajo del collar y de la frase.
   · `itinerario-perlas.js` va DESPUÉS de `colecciones/perlas.js`: copia la
     hebra de perlas que la colección le puso a `.tl::before`.
   · `perlas-ajustes.js` va AL FINAL DE LOS DE PERLAS: corrige cosas que la
     colección deja puestas (el papel de la banda de la frase, el tamaño de las
     fotos de personas, el cuerpo de la frase). Si corriera antes, la colección
     le pisaría todo.
   · `regalo-perlas.js` va DESPUÉS de `perlas-ajustes.js`: le copia la foto de
     la perla a una perla que ya esté puesta, y apaga los corazones que estaban
     en esa misma sección. Si corriera antes no tendría de dónde copiar.
   · `panel-coleccion.js` va DESPUÉS de `panel-paleta.js`: al elegir colección
     propone la paleta que le corresponde.
   · `colecciones/marfil-texturas.js` va ANTES de `colecciones/marfil.js`:
     es el material (window.INVPIEZAS.marfil*), igual que las pieza-*.js.
   · `colecciones/marfil.js` va DESPUÉS del bloque de Perlas y ANTES de
     `dresscode-colores.js`, que se dispara con la marca `data-coleccion` y
     tiene que ver la que haya puesto CUALQUIER colección.
   · `acordeon.js` NO tiene orden: se cuelga del click y no depende de nadie.
   · `tipos-evento.js` va DESPUÉS de `trivia-apagada.js` y ANTES de
     `filtro.js` / `musica.js`, que leen `window.INVTIPO`. Igual se repasa solo
     (el motor reescribe los textos en cada vista previa del panel).
   · `rsvp-preguntas.js` va DESPUÉS de `rsvp-extras.js`: envuelve el
     `INV.saveRSVP` que ya envolvió aquél y guarda `rsvpExtras` APARTE.
   · `secciones-nuevas.js` va ANTES de `menu.js`, `avisos.js`,
     `patrocinadores.js` y de sus `panel-*.js`: publica `window.INVSN` (igual
     lo esperan si llegara tarde). Las tres secciones se ubican solas según
     `secOrden` o, si no figuran, después del itinerario / de los contactos.
   · `reglas-duras.js` va EL ÚLTIMO DE TODOS, y tiene que ser el último: saca
     la frase suelta, sube la carta arriba y tapa el video y la playlist. Como
     mueve nodos y esconde secciones, necesita que TODOS los demás —incluidas
     las colecciones— ya hayan terminado de armar. Y cede: si la colección ya
     resolvió el bloque (Perlas tiene su `carta-perlas.js` y su propia tapa),
     no se mete. Igual se vuelve a pasar solo, porque el panel repinta.
   ============================================================================ */
(function () {
  var MODULOS = [
    /* ⚠️⚠️ `imagenes-livianas.js` NO VA EN ESTA LISTA, y es a propósito.
       Medido: cargándolo acá llegaba TARDE. El motor ya le había puesto la
       dirección original a cada foto, así que el navegador bajaba la pesada Y
       DESPUÉS la liviana: el doble. Ahora lo carga `i/index.php` en la cabeza
       del documento, antes de que exista una sola imagen. */
    /* ⚠️⚠️ VA PRIMERO, Y NO ES CAPRICHO. Blinda todo <video> que aparezca.
       Existe porque el motor (i/index.html) está CONGELADO POR VERSIÓN: las
       invitaciones se sirven desde i/v/<version>/index.html, y hoy hay CINCO
       versiones vivas. Un arreglo en el HTML no llega a ninguna invitación ya
       entregada; un módulo sí llega a todas. Lo que NUNCA puede estar mal va
       acá, no en el HTML. (20/9/2026: el PLAY del video del fondo.) */
    '/efectos/novedades.js',           /* 29/10: lo nuevo que se VE, sólo en invitaciones nuevas (INVNUEVA) — VA PRIMERO */
    '/efectos/videos-blindados.js',    /* ningún video es un reproductor, en ninguna versión */
    '/efectos/sobre-catalogo.js',      /* el sobre de entrada: el motor lo ignoraba */
    '/efectos/lacre-sin-ampersand.js', /* el sello de unos XV decia «M&»: el motor pega el & siempre */
    '/efectos/fuentes-extra.js',       /* las tipografías que no vienen precargadas (y las pegadas de Google Fonts) */
    '/efectos/paleta.js',              /* la paleta: pinta las 12 variables de color de una */
    '/efectos/panel-paleta.js',        /* y el selector de las 20, en el panel */
    '/efectos/paleta-coleccion.js',    /* 28/10: «Pintar también la colección» — la paleta manda en cualquier colección */
    '/efectos/botones.js',             /* el material de los botones: lacre, cristal, nácar… */
    '/efectos/panel-botones.js',       /* y su selector, debajo del de paletas */
    '/efectos/rsvp-interruptor.js',    /* el sí/no de la confirmación, como interruptor */
    '/efectos/panel-rsvp.js',          /* y el selector para volver a los dos botones */
    '/efectos/rsvp-extras.js',         /* fecha límite y pregunta de restricciones alimentarias (fx.rsvp) */
    '/efectos/rsvp-preguntas.js',      /* 19/10: hasta 3 preguntas extra al confirmar (fx.rsvp.preguntas → rsvpExtras) */
    '/efectos/clima-ciudad.js',        /* el clima con las coordenadas de la ciudad (climaCoords) */
    '/efectos/galeria-frase.js',       /* la frase debajo del título de la galería (galFrase) */
    '/efectos/pase-validar.js',        /* el QR del pase abre «Pase válido / Ya ingresó» (p=1) */
    '/efectos/previa-vidriera.js',     /* la miniatura esconde el pase y el formulario, como la publicada sin link */
    '/efectos/aviso-privacidad.js',    /* la línea de privacidad al pie de la confirmación */
    '/efectos/rsvp-muestra.js',        /* la muestra: la confirmación y el pase, sin invitado */
    '/efectos/pase-mensaje.js',        /* 30/10: el «Mensaje» que los novios le escriben a cada invitado, debajo de su pase */
    '/efectos/pase-simple.js',         /* 20/10: el pase sin nombre, QR ni mesa — sólo «¡Esperamos contar contigo!» y las personas (fx.pase.modo='simple') */
    '/efectos/panel-muestra.js',       /* el Sector de muestras del panel: los dos interruptores */
    '/efectos/compartir.js',           /* «Compartí la invitación»: textos y sacarla */
    '/efectos/trivia-apagada.js',      /* la trivia sólo si «Habilitar trivia» está prendida */
    '/efectos/tipos-evento.js',        /* 19/10: babyshower, graduacion y corporativo (INVTIPO) + el selector del panel */
    '/efectos/panel-compartir.js',     /* 22/10: apagado adentro («Corre la voz» se sacó de todas) */
    '/efectos/panel-std-generico.js',
    '/efectos/lacre-letra.js',         /* 3/11: la letra grabada sobre el lacre liso de los sobres de foto (lacreLetra) */
    '/efectos/std-solo-vista.js',      /* 3/11: pedido SOLO Save the Date → el link muestra la imagen, no una invitación */
    '/efectos/panel-qr-link.js',   /* 28/10: QR para abrir la invitación (pulseras, souvenirs) */  /* 27/10: save the date SIN invitación, 10 diseños, textos movibles (Maki) */
    '/efectos/panel-save-the-date.js', /* el save the date de regalo: su bloque en EFECTOS (lo arma save-the-date.js, que NO va en esta lista) */
    '/efectos/panel-libro.js',         /* 19/11: la pestaña LIBRO (formato que se lee pasando páginas) */
    '/efectos/panel-sobre.js',         /* el selector de sobres estaba VACÍO: lo llena. Y el lacre */
    '/efectos/fondo-invitacion.js',    /* imagen o video en lugar del papel de la invitación */
    '/efectos/videos-arrancan.js',      /* los videos decorativos arrancan al primer toque del invitado */
    /* ⚠️ VA DESPUES DEL FONDO pero no depende de el: barre TODOS los <video>
       decorativos, incluido el de la PORTADA que arma el motor. Medido en
       lupita-mis15: fondo y portada quedaban PAUSADOS y se veia el poster
       ampliado, que parece un fondo borroso. Sin esto, un fondo en video que
       carga rapido no arranca NUNCA. */
    /* ⚠️ VA JUSTO DESPUES DEL FONDO, y no puede ir antes: necesita que la
       foto ya este puesta para poder medirla. Sin foto de fondo no hace
       absolutamente nada. */
    '/efectos/velo-legible.js',        /* que el texto se lea sobre CUALQUIER foto que suban */
    '/efectos/panel-fondo.js',         /* y su bloque en el panel, con el subidor */
    '/efectos/itinerario-momentos.js', /* carga los momentos reales del itinerario */
    '/efectos/itinerario.js',          /* y la línea se dibuja con el scroll */
    '/efectos/itinerario-iconos.js',   /* 23/10: los dibujitos de cada momento (citlalli) */
    '/efectos/itinerario-modo.js',     /* imagen o texto, elegido a mano (no que gane la imagen sola) */
    '/efectos/secciones-nuevas.js',    /* 19/10: lo común de menú, avisos y patrocinadores (window.INVSN) */
    '/efectos/menu.js',                /* el menú por tiempos (fx.menu), después del itinerario */
    '/efectos/avisos.js',              /* avisos importantes con ícono (fx.avisos), después del menú */
    '/efectos/patrocinadores.js',      /* logos de patrocinadores (fx.patrocinadores), antes del cierre */
    '/efectos/libre.js',               /* 13/11: dos secciones libres (fx.libre, fx.libre2) para pedidos distintos */
    '/efectos/calendario.js',          /* el calendario del mes con la fecha marcada */
    '/efectos/fecha.js',               /* las nueve maneras de mostrar la fecha */
    '/efectos/raspadita.js',           /* la raspadita: se monta sobre la fecha */
    '/efectos/panel-fecha.js',         /* y las dos, por fin, en el panel */
    '/efectos/panel-itinerario.js',    /* los momentos del itinerario, por fin cargables */
    '/efectos/panel-menu.js',          /* 19/10: el bloque del menú, debajo del itinerario */
    '/efectos/papeleria.js',           /* 23/11: diseño de tarjetas de papelería (fx.papeleria, apagado por defecto) */
    '/efectos/panel-papeleria.js',     /* 23/11: su interruptor, en PRINCIPAL */
    '/efectos/panel-banda.js',         /* 26/11: la banda de la temática (fx.tematica.banda), en PRINCIPAL */
    '/efectos/panel-pasaporte.js',     /* 21/12: la temática Pasaporte (fx.pasaporte), en PRINCIPAL */
    '/efectos/panel-avisos.js',        /* 19/10: el bloque de los avisos, debajo del menú */
    '/efectos/estilo-secciones.js',    /* 4/11: fondo, letra y colores que SÍ mandan en carta, raspadita, hospedaje, personas, itinerario, Instagram y cierre */
    '/efectos/vestimenta-dibujo.js', /* 12/11: catálogo de dibujos de vestimenta (antes del panel) */
    '/efectos/panel-estilo-secciones.js', /* 4/11: su «Diseño de la sección» en cada pestaña */
    '/efectos/panel-patrocinadores.js',/* 19/10: el bloque de patrocinadores, junto al cierre */
    '/efectos/panel-libre.js',         /* 13/11: el bloque de las secciones libres, junto al cierre */
    '/efectos/panel-rsvp-preguntas.js',/* 19/10: las preguntas extra, en CONFIRMACIÓN */
    '/efectos/carta-fuente.js',        /* la tipografía de la carta se aplicaba pero no se descargaba */
    '/efectos/panel-carta.js',         /* la carta tenía SIETE campos y ningún control en el panel */
    '/efectos/panel-novios-guardar.js',/* publicar le borraba a los novios las mesas y el itinerario */
    '/efectos/panel-faltantes.js',     /* las tiendas de la mesa de regalos y la bajada de Personas */
    '/muestras/catalogo.js',           /* las muestras con nombre: Perlas y las que vengan */
    '/efectos/panel-solicitud-muestra.js', /* al traer una solicitud, le pone el vestido de esa muestra */
    '/efectos/encuadre-monitor.js',    /* en compu: todo en una columna */
    '/efectos/pieza-carta.js',         /* escribe los nombres sobre la tarjeta del sobre */
    '/efectos/panel-pieza.js',         /* y sus ajustes dentro del bloque ✨ Efectos */
    '/efectos/panel-etiquetas.js',     /* nombres únicos en el panel */
    '/efectos/links-vestimenta.js',    /* 21/10: los links del texto de Vestimenta se pueden tocar (Pinterest) */
    '/efectos/diag-toques.js',         /* 22/10: diagnóstico de toques, sólo con &diag=1 */
    '/efectos/boton-volver.js',        /* 22/10: «← Volver» a la web, sólo con &volver= */
    '/efectos/sobre-completo.js',      /* 23/10: el sobre entero en el celular, con el fondo alrededor (citlalli) */
    '/efectos/mapa-abrir.js',          /* 23/10: «Abrir en Google Maps» debajo de cada mapa (citlalli) */
    '/efectos/carta-con-frase.js',     /* 23/10: la carta que lleva la frase no se esconde por no tener texto propio (citlalli) */
    '/efectos/nombres-elegidos.js',    /* 23/10: el color, el tamaño y la letra de los nombres del panel le ganan a la colección */
    '/efectos/menu-equipo.js',         /* 23/10: menú «Equipo» (Editar / Panel de los novios) sólo para el equipo con sesión */
    '/efectos/portada-desde-cero.js',  /* 22/10: el video de portada queda en el cuadro 0 hasta que se va el sobre */
    '/efectos/trivia-legible.js',      /* 22/10: las respuestas de la trivia se leen en las colecciones claras */
    '/efectos/personas-lista.js',      /* 23/10: personas sólo texto, una debajo de la otra (citlalli) */
    '/efectos/personas-grupos.js',     /* 30/12: personas por grupos con subtítulo arriba (alejandra) */
    '/efectos/personas-centradas.js',  /* 22/10: Personas centradas; 4 o más, una debajo de la otra */
    '/efectos/regalo-pie.js',          /* 23/10: imagen y rótulo abajo del texto de regalos (citlalli) */
    '/efectos/regalos-solo-frase.js',  /* 23/10: Mesa de regalos se ve con sólo la frase («lluvia de sobres», regina) */
    '/efectos/regalo-sin-fondo.js',    /* 21/10: el regalo de Mesa de regalos sin el cuadrado blanco */
    '/efectos/imagenes-del-panel.js',  /* 21/10: la foto que se carga en el panel (img_c_) gana a la de la muestra (img_f-) */
    '/efectos/hoteles-bloques.js',     /* 20/10: un hotel por bloque, con un solo «Reservar» (Jazmín) */
    '/efectos/hoteles-tarjetas.js', /* 11/11: cada hotel con descripción, link y botón propios */
    '/efectos/panel-encuadre.js', /* 12/11: encuadre arriba/centro/abajo de portada y miniatura */
    '/efectos/rsvp-general.js',        /* 20/10: confirmar con un solo link para todos (Pack Estándar) */
    '/efectos/rsvp-recordado.js',      /* 27/10: «Confirmaste que asistirás…» al volver a entrar (Jazmín) */
    '/efectos/secciones-ocultas.js',   /* 20/10: secciones que no van (fx.ocultas), formulario y panel */
    '/efectos/personas-foto.js',       /* 20/10: personas sin foto o con el adorno del diseño (Jazmín) */
    '/efectos/personas-marco.js',      /* 30/12: marco de listón con moño por persona (Taller, danna-valeria30-01) */
    '/efectos/cierre-orden.js',        /* 23/10: el «¡Gracias!» abajo del texto final (citlalli) */
    '/efectos/hashtag-ajuste.js',      /* 27/10: el hashtag largo se achica para entrar en la pantalla */
    '/efectos/contacto-botones.js',    /* 24/10: los botones de Contacto con aire (Maki) */
    '/efectos/contacto-mensaje.js',    /* 24/10: el WhatsApp de confirmar abre con el mensaje escrito (Jazmín) */
    '/efectos/cuenta-color.js',        /* 26/10: color de la cuenta regresiva desde el panel (Jazmín, Evelyn) */
    '/efectos/rouge-signos.js',        /* 26/10: Rouge Script dibuja mal «¡» y «¿» (Jazmín, Olivia) */
    '/efectos/tamanos-ajustables.js',  /* 26/10: tamaño de las imágenes de Regalos y espacios de Personas, desde el panel */
    '/efectos/pase-por-paquete.js',    /* 26/10: en Estándar no se muestra el pase con QR (Jazmín, Aurora) */
    '/efectos/trivia-sin-correcta.js', /* 26/10: una pregunta sin correcta marcada trababa la trivia */
    '/efectos/dresscode-sin-corbata.js', /* 24/10: el traje del dibujo de Vestimenta, sin corbata (Jazmín) */
    '/efectos/portada-sin-foto.js',    /* 28/10: portada con un fondo del mismo diseño para el cliente sin fotos (Jazmín) */
    '/efectos/flecha-portada.js',      /* 28/10: la flecha de la portada más grande, con tamaño y estilo (Jazmín) */
    '/efectos/frase-banda.js',         /* 23/10: frase larga — foto llena, velo y ubicación (Jazmín) */
    '/efectos/imagen-cierre.js',       /* el "¡Gracias!" del final iba sobre una foto de stock */
    '/efectos/musica.js',              /* completa la sección «Playlist del evento» del motor */
    '/efectos/musica-al-toque.js',     /* 29/9: YouTube PRECARGADO (suena al toque del sobre) y arranca
                                          cuando CANTA (primer verso de la letra sincronizada en LRCLIB) */
    '/efectos/panel-musica.js',        /* y lleva sus dos campos a la pestaña MUSIC_PASES */
    '/efectos/wa-flotante.js',         /* el flotante de WhatsApp iba a wa.me/ sin número */
    '/efectos/muestra-venta.js',       /* la muestra vende: teléfonos de Invítame y el llamado */
    '/efectos/iconos-eventos.js',      /* 29/10: íconos en los lugares de Dónde y cuándo */
    '/efectos/subtitulos-fuente.js',
    '/efectos/itinerario-recuadro.js', /* 30/10: letra del título y recuadro del itinerario desde el panel */   /* 30/10: la letra de los subtítulos (.kick) desde el panel */
    '/efectos/rsvp-max.js',            /* 17/11: tope de «¿Cuántos asistirán?» (fx.rsvp.maxPersonas) */
    '/efectos/rsvp-sin-cantidad.js',   /* 9/11: confirmación sin «¿Cuántos asistirán?» (Estándar) */
    '/efectos/botones-legibles.js',  /* 14/11: ningún botón con la letra del color de su fondo */
    '/efectos/texto-con-renglones.js', /* 9/11: Enter en detalle del itinerario y descripción de personas */
    '/efectos/frase-sin-movimiento.js', /* 10/11: sin lluvia en la frase de clientes salvo elegida */
    '/efectos/portada-color.js', /* 10/11: portada a color aunque la colección la ponga en blanco y negro */
    '/efectos/portada-foto-propia.js', /* 11/11: la foto de portada subida gana al video de la muestra */
    '/efectos/textura-propia.js', /* 12/11: textura de fondo subida por el equipo */
    '/efectos/etiquetas-banco.js', /* 10/11: CLABE / Titular / Banco con palabras propias */
    '/efectos/banco-segunda.js', '/efectos/panel-banco-segunda.js',
    '/efectos/galeria-segunda.js', '/efectos/panel-galeria-segunda.js', /* 11/12: segunda galería de fotos (fx.galeria2) — dinorah-naomi */ /* 8/12: segunda cuenta para transferencias (fx.banco2) — cinthya-y-daniel */
    '/efectos/trivia-aparte.js', '/efectos/panel-trivia-aparte.js', /* 8/12: la trivia sólo con link aparte (&trivia=1) — karla-estefani */
    '/efectos/portada-brillo.js', /* 9/12: brillo y contraste de la foto/video de portada (fx.portadaFoto.brilloFoto) — sofi */
    '/efectos/video-mas-formatos.js',
    '/efectos/panel-video-subir.js',   /* 9/11: subir el video de «Nuestro video» en vez de un link de Drive */  /* 6/11: «Nuestro video» acepta Instagram, TikTok, Drive, Facebook y todo YouTube */
    '/efectos/sector-elegido.js',      /* 29/10: el fondo/color de sección elegido en el panel le gana a la colección */
    '/efectos/pie-invitame.js',        /* 28/10: el pie «creada con Invítame» con link a la web (se saca en AVANZADO) */
    '/efectos/textos-largos.js',       /* hoteles y vestimenta: se pliegan con "Ver más" */
    '/efectos/acordeon.js',            /* los "Ver mapa" abrían en blanco: recarga los iframes */
    '/efectos/galeria.js',             /* la galería de fotos de invitados (fx.galeria) */
    '/efectos/panel-galeria.js',       /* y sus campos en el panel (prender, código, QR) */
    '/efectos/fotos-impresas.js',      /* la galería como fotos impresas y dobladas (fx.fotos.estilo) + su bloque en el panel */
    '/efectos/secciones-imagen.js',   /* imagen en el filtro y en las fotos de la fiesta + «¿Cómo funciona?» (fx.filtro.imagen, fx.galeria.imagen/detalle) */
    '/efectos/filtro-marcos.js',       /* los SEIS marcos, vestidos con la temática */
    '/efectos/filtro.js',              /* la cámara con el marco de la boda (fx.filtro) */
    '/efectos/panel-filtro.js',        /* y su bloque en el panel, con el subidor del marco */
    '/efectos/panel-filtro-novios.js', /* y la frase, editable por los novios desde SU panel */
    '/efectos/mision.js',              /* 3/11: MISIÓN SECRETA — huella, dos puertas, caja fuerte, criptex y foto partida (fx.mision.on, opt-in) */
    '/efectos/panel-mision.js',        /* y su bloque en EFECTOS */
    '/efectos/camara-instantanea.js',  /* 4/11: LA CAMARITA — la cámara instantánea imprime el pase (fx.camara.on, especial) */
    '/efectos/panel-camara.js',        /* y su bloque en EFECTOS */
    /* ⚠️ VA AL FINAL PERO SE DIBUJA PRIMERO: el bloque del paquete se mete
       ARRIBA de todo en la pestaña EFECTOS, porque es el que decide qué le
       corresponde al resto. Cargarlo último no cambia dónde aparece. */
    '/efectos/panel-paquete.js',       /* qué compró, qué se le vendió aparte, y qué quedó regalado */
    '/efectos/pase-voz.js',            /* el ticket con el mensaje de voz de los anfitriones */
    '/efectos/panel-pase-voz.js',      /* y sus veinte campos en el panel, con la onda medible */
    '/efectos/perla.js',               /* el material: una perla de verdad, recortada (3.3 KB) */
    '/efectos/motivo.js',              /* el motivo que recorre todo: por ahora, las perlas */
    '/efectos/panel-motivo.js',        /* y su bloque en el panel, para prenderlo y graduarlo */

    /* ---- EL MATERIAL: fotos generadas en Flow ---- */
    '/colecciones/pieza-broche.js',    /* RECORTADO sobre gris · cierra el hilo del programa */
    '/colecciones/pieza-dije.js',      /* RECORTADO sobre gris · cuelga de la cuenta regresiva */
    '/colecciones/pieza-bandeja.js',   /* DIFUMINADO · el marco de la tarjeta del lugar */
    '/colecciones/pieza-sobre.js',     /* DIFUMINADO · la carta */
    '/colecciones/pieza-mono.js',      /* DIFUMINADO · el soporte de la tarjeta de contacto */
    '/colecciones/pieza-collar.js',    /* MULTIPLICADO · el collar que cruza la invitación */
    '/colecciones/marfil-texturas.js', /* las cinco de Marfil: papel, tres perlas sueltas, fondo */

    /* ---- LAS COLECCIONES: una decisión que trae todo junto ---- */
    '/colecciones/perlas.js',          /* copia de la referencia de Maki: serif fina, aire, perlas */
    '/efectos/carta-perlas.js',        /* y la carta va abajo del collar, no colgada del RSVP */
    '/efectos/itinerario-perlas.js',   /* y el collar se va enhebrando con el scroll */
    '/efectos/perlas-ajustes.js',      /* los retoques de Jazmín: el papel, las caras, la frase */
    '/efectos/regalo-perlas.js',       /* un regalo dibujado con perlas, en Mesa de regalos */
    '/efectos/panel-coleccion.js',     /* y el selector con el que Jazmín la elige */
    '/efectos/panel-catalogo.js',      /* 16/10: los mismos diseños del formulario, para vestir la invitación desde el panel */

    '/colecciones/marfil.js',          /* copia de la referencia BOMA: serif espaciada y filetes */
    '/colecciones/disco.js',
    '/colecciones/disco-neon.js',           /* la primera OSCURA: plata sobre grafito, para los XV de disco */
    '/colecciones/campestre.js',       /* la CUARTA familia: campo al atardecer, crema y oliva.
                                          Va DESPUÉS de las otras tres y no depende de ninguna:
                                          trae su propia paleta, su propio botón (arcilla) y su
                                          propia marca fotografiada (la rodaja de madera). */
    '/colecciones/bohemia.js',        /* la QUINTA familia: boho chic. Pampa en video, crema y
                                          camel, sin una sola cursiva y con una rosa seca fotografiada
                                          como marca. Trae su propia paleta. */
    '/colecciones/cenicienta.js',     /* la SEXTA familia: cuento de hadas de hielo. Nieve y palacio
                                          en video, azul hielo y plata, titulos en Forum y una zapatilla
                                          de cristal fotografiada como marca. Trae su propia paleta. */

    '/colecciones/cantera.js',       /* la SEPTIMA familia: boda religiosa tradicional mexicana.
                                          Cantera rosa, laton y olivo; humo de cirios en video y las
                                          secciones en ARCO de medio punto. Trae su propia paleta. */
    '/colecciones/bella.js',          /* la OCTAVA familia: «La Bella y la Bestia», la primera OSCURA
                                         de la linea de princesas. Oro viejo, borgoña y verde botella
                                         sobre madera; el fondo es la mesa con la rosa y lo que se mueve
                                         son TRES VELAS. Titulos en Cinzel, nombre en Pinyon Script y un
                                         capullo de rosa como marca. Trae su propia paleta. */

    '/colecciones/oleo.js',          /* la NOVENA familia y la primera de la linea ARTE: oleo con
                                          espatula. Rosa empolvado, nude, champaña y hoja de oro; la
                                          pintura en video detras de todo, tarjetas como lienzos colgados.
                                          Titulos en Bodoni Moda, ficha en Jost. Trae su propia paleta. */

    '/colecciones/sirena.js',        /* la DECIMA familia y la tercera de la linea de princesas:
                                          «La Sirenita». Nacar, coral y verde mar; CLARA, con tinta
                                          oscura. El fondo es la arena del fondo del mar con la red de
                                          luz del agua EN VIDEO. Titulos en Italiana, nombre en
                                          Parisienne, cuerpo en Lora, y una VIEIRA como marca del
                                          itinerario. Trae su propia paleta. */

    '/colecciones/degrade.js',       /* fondos de COLOR FIJOS (nace del Sapo, 29/9): 6 tonos oscuros,
                                          fx.coleccion 'degrade-<tono>'. Trae su propia paleta. */

    '/colecciones/fiesta.js',        /* 19/10: familia OSCURA de eventos (cumple, corporativo, graduacion, XV varon): 8 tonos,
                                         fx.coleccion 'fiesta-<tono>'. El fondo va adelante. Trae su propia paleta. */
    '/colecciones/sapo.js',          /* la ONCEAVA familia y la CUARTA de la linea de princesas:
                                          «La princesa y el sapo», el cuento de los Grimm y no la
                                          pelicula: la BOLA DE ORO que cae al pozo. OSCURA (la
                                          segunda, despues de Bella): agua verde honda, piedra con
                                          musgo y oro viejo. Titulos en Cormorant Garamond, nombre
                                          en Parisienne, cuerpo en Lora, y una HOJA DE TILO como
                                          marca del itinerario. Trae su propia paleta. */

    '/colecciones/alicia.js',        /* la DOCEAVA familia y la QUINTA de la linea de princesas:
                                          «Alicia en el pais de las maravillas», el libro de Carroll
                                          y no la pelicula: la merienda en el jardin de las rosas.
                                          CLARA: porcelana, rojo rosa, verde seto y oro de reloj; la
                                          mesa del te EN VIDEO. Titulos en Fraunces, nombre en
                                          Allura, cuerpo en Crimson Pro, y un CORAZON de naipe
                                          FOTOGRAFIADO como marca del itinerario. Trae su propia paleta. */

    '/colecciones/rapunzel.js',      /* la TRECEAVA familia y la SEXTA de la linea de princesas:
                                          «Rapunzel», el cuento de los Grimm y no la pelicula: la
                                          torre sin puerta, la trenza dorada y el jardin de los
                                          raponchigos. CLARA: miel, piedra caliza, hiedra y azul
                                          campanula; el jardin EN VIDEO y la torre EN VIDEO en la
                                          portada. Titulos en Young Serif, nombre en Mea Culpa,
                                          cuerpo en Spectral, y una FLOR DE RAPONCHIGO fotografiada
                                          como marca del itinerario. Trae su propia paleta. */

    '/colecciones/acuarela-rosa.js', /* 29/9: la de Martina. Toda la invitacion sobre el fondo de
                                          rosas en acuarela con mariposas doradas (el de «Mesa de
                                          regalos»), la letra blanca de las bandas rosas pasa a
                                          tinta, el pase abajo de la raspadita, tapas con foto.
                                          Escribe SOLO data-col (no data-coleccion): los defaults
                                          claros del motor siguen andando. */

    '/colecciones/celebra.js',       /* 19/10: la familia CLARA de los eventos nuevos (kids, baby shower, bautizo, comunion, cumple, graduacion): 13 tonos, fx.coleccion 'celebra-<tono>'. Trae su propia paleta. */
    '/efectos/carta-texto.js',       /* la carta sale de cartaTexto y no del parrafo clavado en el motor */

    '/efectos/regalos-catalogo.js',  /* 3/10: los 10 regalos dibujados y los 51 fotografiados */
    '/efectos/regalo-dibujo.js',     /* el regalo dibujado de «Mesa de regalos», del color que se elija */
    '/efectos/panel-regalo.js',      /* y su selector en la pestaña REGALOS del panel */

    '/efectos/clima-iconos.js',      /* el ultimo emoji a la vista vivia en el clima */
    '/efectos/dresscode-colores.js',   /* los colores de la boda, en círculos, en Vestimenta */
    '/efectos/panel-dresscode.js',     /* y el editor para elegirlos a mano */

    '/efectos/vestido-basico.js',   /* sin colección elegida: el pase con QR y el itinerario */
    '/efectos/banda-tematica.js',   /* las 7 bandas de color pleno pasan a ser la foto de la temática */
    '/efectos/simbolo-tematica.js', /* los aros de cada título y la marca del itinerario */
    '/efectos/medallon-tematica.js', /* 9/11: el medallón propio (itinerario, adornos y pase) — fx.estiloSec.itinerario.medallon */
    '/efectos/ajuste-altura.js',     /* 18/11: subir/bajar nombres de portada y frase al lugar exacto (barrita del panel) */
    '/efectos/adorno-propio.js',     /* 16/11: el adorno propio (imagen subida) va sin la viñeta de la colección detrás */
    '/efectos/pase-qr-fino.js',      /* 9/11: diseño fino del pase con QR (opt-in) — fx.estiloSec.pase.tarjetaFina */
    '/efectos/marfil-tinta.js',      /* 10/11: Marfil con la tinta en otro color (opt-in) — fx.estiloSec.marfil.tinta */
    '/efectos/portada-limpia.js',    /* 10/11: portada sin velo claro y letra propia (opt-in) — fx.estiloSec.portada */
    '/efectos/sobre-papel.js',       /* 11/11: texto impreso en la tarjeta del sobre en video (opt-in) — fx.estiloSec.sobreTexto */
    '/efectos/entrada-imagen.js',      /* 19/11: en vez del sobre, la imagen del cliente que se toca para abrir (opt-in) — fx.entradaImagen */
    '/efectos/boleto-corte.js',        /* 20/11: boletos (Pase de abordar): la línea troquelada no cruza los textos (opt-in) — fx.estiloSec.eventos.corteJusto */
    '/efectos/bilingue.js',             /* 24/11: invitación en dos idiomas (fx.bilingue, opt-in) */
    '/efectos/regalos-contacto.js',     /* 24/11: botones de WhatsApp y mail en la mesa de regalos (opt-in) */
    '/efectos/desplegables-completos.js',  /* 24/11: hoteles/inspiración se abren enteros (no más tope de 560 px) */
    '/efectos/pase-al-final.js',        /* 24/11: el pase al final de la invitación (fx.estiloSec.pase.alFinal, opt-in) — any-luismi */
    '/efectos/velo-coleccion.js', '/efectos/musica-boton-color.js', /* 30/12: color propio del botón de música (fx.musica.botonColor) — alejandra */ '/efectos/musica-rescate.js', '/efectos/video-pausa-musica.js', /* 4/12: el video de la sección pausa la música y al terminar vuelve — hefzi- */       /* 30/11: si la música no arrancó al abrir, el primer toque la arranca; la bocina dice la verdad — magnolia */
    '/efectos/pase-desc.js',            /* 30/11: «2 adultos 1 niño» (Descripción personas) debajo del número del pase */
    '/efectos/textos-tipografia.js',    /* 30/11: «Tipografía de los textos largos» y la secundaria en las secciones nuevas — natalin-y-ivan */
    '/efectos/encuadre-movil.js',       /* 30/11: la barrita del encuadre mueve la portada aunque la foto no sobre; perilla para la foto del final — Abraham & Astrid */
    '/efectos/fin-sin-seccion.js',      /* 27/11: «Deshabilitar sección frase final» también saca el cierre (foto + frase final), INVCAMBIO — CUHE */
    '/efectos/fecha-sin-raspar.js',     /* 26/11: la fecha de la raspadita a la vista, sin raspar (fx.estiloSec.scratch.sinRaspar, opt-in) — Ana Patricia & Aldo */
    '/efectos/eventos-acceso.js',      /* 23/11: textos de «Ver mapa»/«Agendar», botones apilados, fecha grande y confirmación sin formulario (opt-in) — Promo 2026 */
    '/efectos/clima-extra.js',         /* 20/11: clima con lugar propio, coordenadas propias y botón a un pronóstico (opt-in) — fx.estiloSec.clima */
    '/efectos/invitacion-imagen.js', /* 12/11: sobre + la imagen del cliente como invitación (opt-in) — fx.invImagen */

    '/efectos/tapas-foto.js',        /* 22/10: la foto propia de las tapas del video y la playlist (fx.tapas) */

    /* ⚠️ EL ÚLTIMO DE TODOS, Y TIENE QUE SERLO. Mueve nodos y esconde
       secciones: necesita que todo lo demás ya haya terminado de armar. */
    '/efectos/pasaporte.js',           /* 21/12: temática Pasaporte — XV de viaje (opt-in, fx.pasaporte.on) */
    '/efectos/reglas-duras.js'         /* la frase no se pinta suelta, la carta va arriba, el video y la playlist nunca crudos */
  ];

  /* ===== CÓMO SE CARGAN ======================================================
     Maki, 8/9/2026: «con wifi y todo no carga, tarda muchísimo».

     Medido: estos módulos eran 56 pedidos sueltos, con 618 ms de espera en cola
     CADA UNO, y el último llegaba a los 3,2 segundos. El peso no era el problema
     (319 KB en total): era la cantidad de viajes.

     Ahora se piden TODOS JUNTOS a `/efectos/todo.php`, que los pega en el
     servidor en este mismo orden. Un pedido en vez de sesenta.

     ⚠️ LA LISTA SIGUE SIENDO ESTA DE ARRIBA. `todo.php` la lee de este archivo;
        no hay una segunda copia que se pueda quedar vieja, y no hay ningún paso
        de compilación que alguien tenga que acordarse de correr.
     ⚠️ Y SI EL PAQUETE NO LLEGA, se cargan de a uno como siempre. Una
        invitación sin sus módulos es una invitación rota: el camino viejo queda
        de red de seguridad, no se borra.
     ============================================================================ */
  function cargarSueltos() {
    MODULOS.forEach(function (src) {
      if (document.querySelector('script[src="' + src + '"]')) return;
      var s = document.createElement('script');
      s.src = src;
      s.defer = true;
      (document.head || document.documentElement).appendChild(s);
    });
  }

  /* ⭐ EL CHEQUEO DE MUESTRA — LAS REGLAS DE MAKI, COMPROBADAS SOLAS.
     Maki, 20/9/2026: «no me estás dando una forma de solución de que no vuelva
     a pasar nunca más». Las skills describían las reglas y nada las medía: por
     eso Personas en dos filas salió tres veces. `chequeo/muestra.js` las
     convierte en pruebas que fallan.
       https://invitameok.net/i/?e=<id>&chequeo=1
     ⚠️ Va ACÁ y no en MODULOS a propósito: así no viaja adentro del paquete
        y el invitado no lo descarga nunca. */
  try {
    if (/[?&]chequeo=1/.test(location.search) &&
        !document.querySelector('script[src="/chequeo/muestra.js"]')) {
      var chk = document.createElement('script');
      chk.src = '/chequeo/muestra.js';
      chk.defer = true;
      (document.head || document.documentElement).appendChild(chk);
    }
  } catch (e) {}

  if (window.INVEFECTOS_JUNTOS) return;                 /* ya vino el paquete */
  if (document.querySelector('script[src^="/efectos/todo.php"]')) return;

  var paquete = document.createElement('script');
  paquete.src = '/efectos/todo.php';
  paquete.defer = true;
  paquete.onerror = cargarSueltos;                      /* red de seguridad */
  paquete.onload  = function () {
    /* Llegó, pero ¿llegó completo? Si el servidor cortó a la mitad, la marca
       no está y se completa por el camino viejo. */
    if (!window.INVEFECTOS_JUNTOS) cargarSueltos();
  };
  (document.head || document.documentElement).appendChild(paquete);
})();
