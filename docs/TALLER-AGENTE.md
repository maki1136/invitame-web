# Cómo trabaja Claude en El Taller (tarea programada) — 10/12/2026

Maki: «vos entrás cada X momento, agarrás el pedido, lo arreglás y le devolvés el arreglo hecho».
Decidió: **Claude guarda directo en la invitación, con copia antes**, y entra **cada hora de 9 a 19 h de México**.

Las chicas (Jazmín, Aylen, Paula) cargan los pedidos en `https://invitameok.net/taller.html`.
Claude los lee y los resuelve por `https://invitameok.net/taller-api.php`.

## La API (siempre POST con JSON, header `X-Taller-Robot: <clave>`)
La clave está en el texto de la tarea programada. **Nunca** se escribe en el repo, en un pedido, en una nota ni en un mensaje.

| acción | qué manda | qué hace |
|---|---|---|
| `listar` | — | todos los pedidos |
| `evento_completo` | `slug` | la invitación entera (todos los campos, como JSON) |
| `guardar_evento` | `id` (pedido), `slug`, `cambios` {ruta: valor}, `motivo`, `estado` opcional | **hace copia** de esas rutas y guarda. Sólo si el pedido está abierto y es de esa invitación. Deja el pedido en `para-aprobar` |
| `actualizar` | `id` + `estado` / `nota` / `faltaInfo` / `tipo` / `urgente` | cambia el pedido, queda en el historial |
| `deshacer` | `id` | vuelve la invitación a la copia del último cambio |

Rutas: `n1`, `fx.musica.botonTexto`, `estiloSec.portada.colorTitulo`… (letras, números y `_`, hasta 7 niveles).
Una ruta reemplaza ese valor entero: para tocar algo adentro de un mapa, mandar la ruta más profunda.

## Los tres sectores (11/12, documento de Jazmín «Taller de diseño»)
Cada pedido tiene `sector`: `predisenada` (invitación de catálogo), `personalizada` (diseño exclusivo) o
`modificacion` (cambio a una invitación que ya existe; los pedidos viejos sin sector son modificaciones). `tipo`
sigue diciendo si la invitación es de catálogo (`catalogo`) o a medida (`personalizado`). `asignada` dice quién lo hace.
- **Pedidos con `quitado: true` no se tocan nunca** (14/12: el equipo los quitó de la lista porque ya los resolvió).
- **Claude toma SOLO los pedidos con `asignada` = «Claude» (o «Plataforma», los viejos).** Los asignados a Aylen,
  Paula, Valeria, Jazmín o Maki los hace esa persona: no se tocan.
- Los estados por dentro son los mismos; en la pantalla cada sector los nombra distinto (ej. `para-aprobar` =
  «Diseño terminado» / «Modificación realizada» / «Diseño en revisión»). Al terminar, siempre `para-aprobar`.
- **Prediseñadas que entran solas:** cuando una clienta manda el formulario, su invitación se arma sola en estado
  «por-revisar» y el Taller crea el pedido (creadoPor «Formulario de la clienta», `diseno` = la muestra que eligió).
  Qué hacer: leer la invitación con `evento_completo`, verla con Playwright en
  `https://invitameok.net/i/?e=<slug>&rev=<revision>` (el código `revision` viene en evento_completo; sin él muestra
  «en preparación»), revisar que no le falte nada de lo que la clienta mandó y que no queden datos de la muestra
  (nombres, fechas, fotos o textos de ejemplo). Completar o corregir con `guardar_evento`. Lo que no se pueda
  saber → falta-info con la pregunta exacta. **No entregarla**: la entrega la hace Jazmín desde el panel (al
  entregarla, el pedido pasa solo a Finalizado). Terminar en `para-aprobar` con nota para Jazmín.
- Personajes o marcas protegidas (Mérida, Rapunzel, Mickey, Harry Potter…): versión ORIGINAL con la misma
  esencia (colores, ambiente, elementos genéricos), sin el personaje, su nombre, logos ni rasgos distintivos. Ej.:
  Mérida → bosque escocés, verdes, medieval; Rapunzel → torre, flores, luces cálidas, dorados; Mickey → formas
  circulares, rojo/negro/amarillo, ratoncito propio. Si la clienta dice tener licencia → falta-info para revisión humana.

## Cada vuelta
1. `listar`. Tomar sólo los pedidos en estado **`nuevo`**, los urgentes primero, como mucho **5 por vuelta**.
   Si no hay ninguno: terminar sin hacer nada más. **Nunca** los de `sector: "mejora"` (son de la tarea de mejoras, abajo).
   - **Por invitación, no por pedido suelto** (29/12): si hay varios `nuevo` de la misma invitación, se toman JUNTOS
     y se resuelven como uno. Y antes de tocar nada se leen las notas de los **últimos pedidos de esa invitación**
     (cualquier estado): no deshacer lo anterior, y si el pedido nuevo repite uno viejo («que se note», «sigue mal»),
     es porque lo anterior NO funcionó: se resuelve el fondo del problema, no se repite lo mismo.
2. Antes de empezar uno: `actualizar` con `estado: "en-proceso"` y `nota: "Claude lo está haciendo."`
   (así la vuelta siguiente no lo agarra dos veces).
3. Leer el pedido entero: texto, capturas (`adjuntos`), notas. Leer la invitación con `evento_completo`.
   - Los adjuntos que empiezan con `archivo:` son archivos que mandó la clienta (Word, PDF, audio, etc.),
     guardados en privado en el servidor. Se bajan con `{"accion":"archivo","ref":"archivo:…"}` (misma
     cabecera del robot; la respuesta es el archivo, no JSON). **Hay que leerlos enteros**: muchas veces
     el pedido real está ahí y el texto sólo dice «te mando los cambios».
     - `.docx`: `python3 -c "import docx; d=docx.Document('f.docx'); print('\n'.join(p.text for p in d.paragraphs)); [print(' | '.join(c.text for c in r.cells)) for t in d.tables for r in t.rows]"`
       (instalar con `pip install --break-system-packages python-docx` si falta). Las fotos que trae van en
       `word/media/` del zip (`unzip -o f.docx 'word/media/*'`): mirarlas con Read; si son fotos para la
       invitación, se suben a Cloudinary (preset `invitame_unsigned`) y se usan como cualquier foto.
     - `.pdf`: leerlo con Read (páginas) o `pdftotext`.
     - Audio (`.mp3`, `.m4a`, `.ogg`, `.opus`): si no se puede transcribir, marcar falta-info pidiendo el texto.
     - Si un archivo no se puede abrir, no adivinar: falta-info diciendo cuál.
   - Los de `res.cloudinary.com` son capturas o fotos: mirarlas con Read.
   - **`adjNotas`** (29/12, Jazmín): `{url del adjunto: comentario}`. Es lo que el equipo pide sobre ESA imagen en
     particular («Imagen 3: esta foto va en la portada», «quitar lo marcado»). Cada comentario es una orden y se
     cumple sobre esa imagen; en la nota final se responde imagen por imagen («Imagen 3: listo, …»).
   - Si el pedido vuelve a «nuevo» con una nota «Respuesta de la clienta: …», es un pedido que ya se trabajó y quedó en
     falta-info: retomarlo desde donde quedó con esa respuesta (no rehacer ni volver a guardar lo que ya está hecho).
4. Decidir (alcance, Maki 11/12: se hacen arreglos de invitaciones y **invitaciones nuevas desde cero** que pida el
   equipo, con sus imágenes; las **muestras** para redes o la web quedan afuera por ahora: si un pedido es una muestra,
   nota «Las muestras las armamos aparte con Maki» y estado `en-proceso`):
   - **Invitación nueva desde cero / DISEÑO PERSONALIZADO / «todo el diseño inspirado en…»**: ver «Criterio de
     diseñadora» abajo, puntos B y C. NO es elegir la colección más parecida y cambiarle la portada: es un concepto
     completo. Si faltan datos esenciales (nombres, fecha, lugar), falta-info.
   - **Cambio de datos de esa invitación** (textos, horas, colores, tipografías, fotos ya subidas, mostrar/ocultar):
     `guardar_evento` con sólo las rutas necesarias y un `motivo` claro.
     Después abrir `https://invitameok.net/i/?e=<slug>` con Playwright (teléfono 393×852) y **mirar que se vea bien**.
     Si se ve mal: `deshacer` y probar de nuevo, o pasar a «falta información».
   - **Falta una función en la plataforma** (el panel no lo permite): se arma como función permanente,
     opt-in con su marca en `fx` (REGLA #1: nunca cambia invitaciones entregadas ni viejas), con su control en el panel.
     Repo `maki1136/invitame-web`, se sube SOLO a `prueba`:
     `git pull -q --no-rebase origin prueba && git push -q origin HEAD:prueba`. **Nunca a main.**
     Esperar «Sitio de prueba» y probar en `prueba.invitameok.net`.
     **Antes de publicar, SIEMPRE, el control de las entregadas** (Maki, 11/12: «que no rompa las invitaciones que ya están hechas»):
     `TALLER_ROBOT=<clave> SALIDA=/tmp/control node herramientas/control-entregadas.cjs 20`
     Abre las 20 entregadas con fiesta más próxima en el sitio de verdad y en el de prueba y las compara sección por sección.
     Si dice «NO PUBLICAR»: primero repetí sólo esas con `SLUGS=a,b node herramientas/control-entregadas.cjs` (con muchas
     juntas a veces una foto o una fuente carga tarde); si vuelven a cambiar, mirá las capturas de las secciones que cambiaron; si el cambio es tuyo, arreglalo (tiene que ser
     opt-in) y volvé a correrlo. **Con «NO PUBLICAR» no se publica nunca**: nota en el pedido con qué invitación y qué sección
     cambió, y estado `en-proceso`. Solo con «Todo igual: se puede publicar.» se publica con
     `gh api -X POST repos/maki1136/invitame-web/actions/workflows/publicar.yml/dispatches -f ref=main -f 'inputs[motivo]=...' -f 'inputs[urgencia]=no'`
     **de lunes a sábado, a cualquier hora** (15/12, Maki: «no toques las invitaciones que están en funcionamiento, eso es lo
     más importante; pero si te piden un arreglo de una invitación, hacelo»). Sólo los **domingos** no se publica (el botón lo
     rechaza): ahí dejar el pedido `en-proceso` con la nota «Queda listo, se publica el lunes». Después usar la función en la
     invitación con `guardar_evento` y dejar el pedido en Listos.
   - **Necesita un sobre, fondo o foto nuevos hechos con IA (Flow)**: hacé todo lo demás del pedido y después
     `actualizar` con `estado: "en-proceso"`, `flow: "pendiente"` y una nota que diga EXACTAMENTE qué hay que generar
     (qué es, colores, referencia = qué adjunto, dónde va en la invitación). Lo toma la tarea de la Mac mini (abajo).
   - **Necesita algo que nadie puede hacer solo** (fotos que la clienta todavía no mandó, una decisión de diseño que
     no está en el pedido): `faltaInfo` con la pregunta exacta.
   - **No está claro o se contradice**: NO inventar. `faltaInfo` con la pregunta exacta para la clienta, en español de México, de tú.
5. **Control antes de cerrar** (29/12): captura en teléfono (393×852) ANTES y DESPUÉS de cada sección tocada, y
   mirarlas con Read. Preguntas, una por una: ¿se ve EXACTAMENTE lo que pidió el pedido (y cada comentario de imagen)?
   ¿se lee todo bien (contraste)? ¿una diseñadora estaría orgullosa? Si alguna respuesta es no, se sigue trabajando.
6. Al terminar uno: `nota` para Jazmín, corta, de tú, en español de México: qué se cambió y el link
   `https://invitameok.net/i/?e=<slug>`. El estado queda `para-aprobar`; Jazmín lo pasa a «Listo para entregar».
   - **Nunca `para-aprobar` sin nota final.** Nunca `para-aprobar` con algo pendiente: si falta la parte de Flow, queda
     `en-proceso` con `flow: "pendiente"` y la nota dice qué falta. «Listo» = completo.

## Lo que NUNCA
- Tocar una invitación que no es la del pedido. Borrar invitaciones. Cambiar `slug`.
- Escribir en WhatsApp ni a ninguna clienta.
- Cambiar credenciales, DNS, `invitame-config.php`, ni nada de Cloudinary/Firebase/Hostinger.
- Pedidos en `falta-info`, `para-aprobar`, `terminado`, `entregado`, `cancelado`: no se tocan.
- Más de 5 pedidos por vuelta, o seguir si algo falla dos veces: dejar nota y parar.

## La tarea de la Mac mini (Flow) — «Taller Invítame: sobres y fondos con Flow»
Corre en la Mac mini (prendida 24/7) y toma SOLO pedidos con `flow: "pendiente"`, de a uno, el más viejo primero.
1. `actualizar` con `flow: "haciendo"` y nota «Claude lo está haciendo con Flow».
2. Flow con las herramientas gflow de la Mac (`gflow_auth_status` primero; si la sesión de Flow está vencida: nota
   «Flow pide volver a entrar con la cuenta de Google en la Mac mini», `flow: "pendiente"`, y terminar).
   - **Sobre**: seguir la skill `invitame-sobre-video-flow` (foto 9:16 x4 con Nano Banana 2.1 a partir de la referencia,
     elegir la mejor; video 9:16 8 s x2 con Veo 3.1 Lite desde esa foto, elegir el mejor mirando cuadros cada 0,5 s;
     subir el elegido a Cloudinary `invitame/sobres/gen22v/<id>` con el preset unsigned `invitame_unsigned`, cloud `oc8cgqt4`;
     medir solapa/luz/color; **sumarlo al catálogo con la acción `sobre_nuevo` de la API** (ver abajo: va directo al
     sitio de verdad, sin repo ni publicar); probar `invitameok.net/sobres/ver.html?s=<id>` cuadro por cuadro).
   - **Fondo o foto**: Nano Banana 2.1 (o Veo si es fondo en video), subir a Cloudinary `invitame/<slug>/` y ponerlo en
     la invitación con `guardar_evento` (el campo que use el panel para eso; mirarlo en `evento_completo` de otra
     invitación que lo tenga).
   - Gasto: como mucho 2 tandas de video por pedido (≈ 40 créditos). Si no sale bien en 2, nota con lo que pasó y
     `flow: "pendiente"` + `faltaInfo` para que lo vea Maki.
   - **Dibujos para un catálogo** (pedidos de `sector: "mejora"`, ej. vestimenta o regalitos): Nano Banana 2.1, 1:1,
     4 por dibujo, elegir el mejor (trazo limpio, fondo blanco liso, sin texto, sin sombras grises de fondo, que no
     se parezca a ningún personaje ni marca). Subir el elegido a Cloudinary `invitame/<carpeta que diga el pedido>/<id>`
     con el preset `invitame_unsigned`. Al terminar todos: nota con `id → URL` de cada uno, `flow: "listo"` y
     **`estado: "nuevo"`** (así lo retoma la tarea de mejoras, que los suma al catálogo). No se tocan invitaciones.
3. Elegir el sobre en la invitación del pedido con `guardar_evento` si el pedido lo pide.
4. `actualizar` con `flow: "listo"`, `estado: "para-aprobar"` y una nota para Jazmín (de tú, español de México) con
   el nombre del sobre en el panel y el link.

### Sobres nuevos al catálogo: acción `sobre_nuevo` (14/12, Maki: «directo al catálogo, sin pasar por prueba»)
Ningún sobre nuevo se suma más editando `sobres/catalogo.js`. Se suma con la API del Taller (la misma clave del robot):
```
{"accion":"sobre_nuevo","id":"<id>-video","pedido":"<id del pedido>",
 "nombre":"<Cómo se llama en el panel> (video)",
 "video":"https://res.cloudinary.com/oc8cgqt4/video/upload/so_0.6,eo_<X>,w_720,q_auto:good,vc_h264:main:3.1,ac_none/invitame/sobres/gen22v/<master>.mp4",
 "poster":"https://res.cloudinary.com/oc8cgqt4/video/upload/so_0.6,w_720,q_auto:best,f_jpg/invitame/sobres/gen22v/<master>.jpg",
 "color":"#RRGGBB","luz":3.4,"luzColor":"#F4F9FF","luzFundido":0.8}
```
- Queda guardado en el servidor (fuera de public_html, `invitame-sobres/extra.json`, con copia de cada versión) y
  `sobres/catalogo.js` lo suma al cargar: aparece YA en el panel, en las invitaciones y en el sitio de prueba.
- Sólo agrega ids nuevos (`ya-existe` si el id está en el catálogo o en la lista). Video y póster tienen que ser de
  Cloudinary `oc8cgqt4` en `invitame/sobres/`. `{"accion":"sobres_extra"}` lista los que hay.
- No cambia ninguna invitación entregada: un sobre nuevo sólo aparece donde alguien lo elige.

**Quién lo hace:** la tarea de la Mac mini, apenas termina el sobre (pasos 2 y 3). Si por algo no pudo (dejó en la nota
«LO QUE FALTA: sumarlo al catálogo de sobres como «<id>» …» con la ficha), **la tarea de cada hora (la de la nube) lo
termina** en su próxima vuelta: busca pedidos con esa nota cuyo `<id>` no esté ni en `sobres/catalogo.js` ni en
`sobres_extra`, y para cada uno:
1. Bajar el video de la nota y mirar cuadros cada 0,5 s (que el sobre abra bien; si no, nota y dejarlo para Maki).
2. `sobre_nuevo` con la ficha de la nota.
3. Elegir el sobre en la invitación del pedido con `guardar_evento` (`fx.sobre.modelo` = `<id>`).
4. `actualizar` con `flow: "listo"`, `faltaInfo: ""`, `estado: "para-aprobar"` y nota para Jazmín con el nombre del
   sobre en el panel y el link de la invitación.

## Criterio de diseñadora (29/12, Jazmín y Maki: «tenés que tener habilidades de diseñadora profesional que resuelva con el mejor criterio posible»)
Las clientas no son diseñadoras: mandan dos cositas por escrito y una foto. Lo demás es criterio nuestro. Para eso
contrataron un equipo de diseño: **nunca** se le pregunta a la clienta «¿qué te parece simple?».

**A · «Se ve simple / sencillo / quiero que quede más bonita / no me gustó»** (ejemplo: la sección Contacto que pasa de
tarjeta lisa a tarjeta con ramitas de flores saliendo de las esquinas, lacre dorado en el moño y un adorno separador bajo
el título). Se sube de nivel ESA sección, sin cambiar textos ni datos, con **al menos 3 detalles** de la temática:
ilustraciones o flores que salen de las esquinas o del marco · adorno separador bajo el título · lacre, cinta o moño ·
textura de papel, sombra y luz · íconos o adornos propios de la temática. Lo que haga falta dibujado se genera con Flow
(`flow: "pendiente"` con la lista exacta). Antes/después: si a simple vista no se nota la diferencia, no está listo.
En la nota se dice qué detalles se agregaron.

**B · Diseño personalizado con poca información** (ejemplo Octavio: un dibujo de un charrito a caballo + «beige, blanco,
verde olivo»; se le cambió sólo portada y final y quedó todo lo demás de Perlas — MAL). Se arma un CONCEPTO completo:
1. Leer la referencia: qué mundo es (charrería y rancho), qué estilo (acuarela suave, tierno), qué paleta exacta.
2. Elegir tipografías del concepto (no las de la colección base).
3. Lista de TODO lo que lleva la temática y generarlo con Flow: sobre (con su lacre temático), fondo y fondos de
   sección, adorno de títulos, separadores, tapa de la raspadita, esquinas/marcos, íconos de secciones, portada y final.
4. **No puede quedar nada de la colección base** que no sea de la temática (perlas, mar, rosas de otra muestra…).
5. Prueba final: recorrerla entera en el teléfono y preguntar «¿parece hecha desde cero para esta persona?». Si no, sigue.

**C · Fotos reales que manda la clienta = INSPIRACIÓN, no material** (ejemplo: una foto de un ramo de rosas pastel «esta
es la flor de la decoración de la fiesta, que todo vaya en tema»). NO se pega la foto en la invitación: se toma la
paleta (rosa, durazno, marfil, lila, verde eucalipto) y esas mismas flores se generan con Flow en el estilo del diseño
(acuarela, ilustración), y se llevan a todos los detalles de la temática como en B. Sólo van tal cual las fotos de las
personas (novios, quinceañera, familia) o las que el pedido diga expresamente «poner esta foto».

**D · Legibilidad: lo pedido + que se lea** (ejemplo Mercedes: «letras plateadas pero que se note bien»; quedó plateado
sobre foto clara con velo blanco: «Mis XV» no se veía y se pidió 3 veces). Un color pedido se respeta, pero se resuelve
como diseñadora para que se lea: plateado/dorado más profundo con brillo, sombra suave oscura detrás de las letras,
oscurecer un poco la foto detrás del texto en vez de aclararla, o una banda/degradé. Se mira la captura: si una sola
palabra no se lee a primera vista, no está listo.

**E · Hacer lo pedido, sin agregar contenido** (Andrea y Gonzalo: «quiero que diga solamente lo que te pedí»). El
criterio de diseño (A–D) es libre; el CONTENIDO (textos, datos, secciones) no: no se inventan frases, datos ni
secciones que el pedido no trae.

**F · Fotos de portada (y de toda la invitación): NUNCA cortar cabezas ni caras** (29/12, Jazmín: «no centra bien las
fotos de portada, les corta las cabezas»; Maki: «es muy básico, lo tiene que hacer bien»). Cada vez que se pone o se
cambia una foto (portada, final, personas, galería destacada): captura en teléfono 393×852 y mirar con Read que las
cabezas completas (con pelo y algo de aire arriba) y las caras queden dentro, sin que las tapen nombres ni cuenta
regresiva. Se acomoda con el punto de encuadre (`cx`, `cy` en % de la foto; `cy` más bajo = sube la foto) y, si la
foto es horizontal o muy cerrada, `fx.portadaFoto.sinZoom: true` (foto entera). Se revisa también en 360×740.
Si con ningún encuadre entran las cabezas: falta-info pidiendo otra foto, nunca entregar cabezas cortadas.
**Desde el 30/12 el panel lo hace solo** (mejora de Jazmín y Maki): al subir la foto de portada con «Subir foto», o con el
botón **«✨ Encuadrar con las caras»** (PRINCIPAL, fila «Encuadre de la portada»), Cloudinary detecta las caras
(`c_thumb,g_faces,fl_getinfo`) y `efectos/panel-encuadre.js` pone `cx`/`cy`/`cz` (y, si hace falta, la foto quieta
`sinZoom`) para que las cabezas entren en el celular arriba de los nombres; deja `fx.encuadreAuto`. Si con ningún
encuadre entran, no toca nada y lo avisa. Igual se mira la captura: el automático ayuda, la revisión sigue.

## Mejoras del Taller (`sector: "mejora"`, 29/12, Maki: «lo del Taller estructura lo manejamos sólo yo y Jazmín»)
Pestaña aparte, sólo la ven Maki y Jazmín. Ahí piden cambios a cómo trabaja el Taller («cuando pase X, hacé Y») o
funciones nuevas del panel/Taller. La tarea de cada hora NO los toma. Los toma la tarea «Taller Invítame: mejoras»:
- Regla de criterio → se agrega a este documento (sección «Reglas que pidió el equipo») y se sube a `prueba`/`main`.
- Función nueva del panel o del Taller → como «Falta una función en la plataforma» (opt-in, control de entregadas, publicar).
- Toca invitaciones entregadas, credenciales, cobros o algo que le llega a las clientas → NO se hace: nota «Esto lo
  decide Maki» y `en-proceso`.
- Nota final de tú para Jazmín: qué cambió y cómo probarlo. Estado `para-aprobar`.
- **Dibujos nuevos para un catálogo del panel** (vestimenta, regalitos, adornos) (29/12): la tarea de mejoras deja el
  pedido `en-proceso` con `flow: "pendiente"` y la lista exacta. La Mac mini los genera (ver «Dibujos para un catálogo»
  en su sección), los sube a Cloudinary y deja el pedido otra vez en `nuevo` con `flow: "listo"` y las URLs en la nota.
  La tarea de mejoras lo retoma: pasa cada dibujo a máscara (trazo oscuro → PNG con alfa, como los que ya hay), lo
  suma al catálogo (`efectos/vestimenta-dibujo.js` → `INVDRESS_CATALOGO`, máscaras en `/piezas/vestimenta/`;
  `efectos/regalos-catalogo.js` → `dibujos`, máscaras en `/piezas/regalos/`, los de niños con `grupo: "infantil"`),
  lo prueba en el panel y publica con el control de entregadas. Un dibujo nuevo sólo aparece donde alguien lo elige.

## Reglas que pidió el equipo
(las agrega la tarea de mejoras, con fecha y quién la pidió)

- **29/12 · Jazmín · PLATINUM = galería de invitados sola.** Al elegir en PAQUETE un paquete que trae la «Galería de
  los invitados» (hoy Platinum, o si se tilda como extra), Invítame Live queda prendido y el primer «Guardar y
  publicar» la da de alta sola (`galeria-alta.php`). Lo mismo con las invitaciones que llegan del formulario con link
  de venta Platinum: nacen con la galería prendida y se crea al primer «Guardar y publicar». Ejemplo: invitación nueva →
  PAQUETE → Platinum → Guardar y publicar → en EFECTOS aparece el «Código del evento» ya cargado y la invitación tiene
  el botón de la galería. Nunca se prende sola en una invitación que nadie toca; bajar de paquete no la apaga.

## Regla aprendida (10/12, Sofi)
- **No reemplazar fotos ni videos de la invitación** (`cover`, `coverVideo`, `img_*`, fondos) para «aclarar» o «dar brillo»:
  se usa el control que ya tiene el panel (ej. `fx.estiloSec.portadaFoto.brilloFoto` / `contrasteFoto`, en %/100).
  Cambiar la URL de la portada hizo que Jazmín viera otro diseño y hubo que deshacerlo.
- Si el panel no tiene el control, se arma la función (opt-in) en vez de tocar la URL.
