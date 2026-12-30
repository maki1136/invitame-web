/* ===== LAS MUESTRAS CON NOMBRE ================================================

   QUE ES ESTO
   La lista de invitaciones de MUESTRA que el cliente puede elegir por su nombre
   ("Perlas") desde /catalogo.html. Al elegir una, el formulario guarda ese id, y
   cuando la disenadora trae la solicitud al editor, el diseno de esa muestra se
   COPIA entero: colores, tipografias, sobre, coleccion, efectos. El cliente pone
   sus datos y la invitacion llega ya vestida.

   /!\ REGLA QUE NO SE NEGOCIA
   `muestra` tiene que apuntar SIEMPRE a una invitacion NUESTRA de muestra que
   EXISTA. Nunca a la de un cliente real, nunca a la boda de ejemplo, y nunca a
   un slug que no este creado.

   /!\/!\ POR QUE ESTA LISTA TIENE DOS ENTRADAS Y NO SEIS  (15/9/2026)
   Hasta hoy tenia seis modelos. Los probe uno por uno, pidiendole cada muestra
   a Firestore, y el resultado fue:

       Perlas             -> camila-y-tomas    EXISTE
       Boho               -> julieta-y-bruno   NO EXISTE
       Blanco Clasico     -> pavel-y-lada      NO EXISTE
       Rustica Campestre  -> maria-y-diego     es la BODA DE EJEMPLO
       Uva Elegante       -> (vacio)           nunca tuvo muestra
       XV Rosa            -> (vacio)           nunca tuvo muestra

   O sea que el cliente elegia cualquiera de los seis y, salvo Perlas, no se
   clonaba ningun diseno: la invitacion nacia con el vestido de fabrica. Esa es
   la causa de fondo del "todas se parecen entre si". No era un problema de
   diseno: era que en la practica habia UNA sola coleccion, y el cat  logo
   prometia seis.

   Y lo de Rustica era peor que un hueco: apuntaba a la boda de ejemplo, que es
   justo la que venimos limpiando porque se le filtraban datos a las
   invitaciones reales. Contra la regla de aca arriba.

   Decision de Maki: quedarse con las dos que existen de verdad y armar las
   nuevas de a una, como se armo Perlas. Prefiere dos reales que seis promesas.

   COMO SE AGREGA UNA MUESTRA NUEVA
   1. Armar la invitacion completa en el admin, con un slug propio.
   2. ABRIRLA y comprobar que carga. Si el slug no existe, el cliente que la
      elija se lleva el vestido de fabrica y nadie se entera.
   3. Sumar aca una entrada con su id, su nombre y ese slug.
   4. Que el `color` de la tarjeta sea el color de verdad de esa invitacion, o
      el catalogo miente antes de que el cliente entre.
   No hay que tocar crear.html ni admin.html.

   QUIEN LO USA
     · /catalogo.html                      -> dibuja las tarjetas
     · /efectos/crear-muestra.js           -> el cartel "Modelo elegido"
     · /efectos/panel-solicitud-muestra.js -> el clonado, en el admin

   /!\ EL ID VIAJA EN `tpl`
   El formulario ya guardaba `tpl` (el modelo elegido) desde siempre. Se reusa
   ese campo en vez de inventar uno nuevo: asi crear.html --que pesa 50 KB y no
   entra en una subida-- no hay que tocarlo.
   ★★ 15/10/2026 — LA LISTA ES LA DE LA WEB DE VENTAS  ★★
   Jazmín: «en "Modelo elegido" solo aparecen dos muestras. Incorporar todas
   las muestras disponibles». Ahora son las 29 que muestra la web
   (invitameok.com/mx: boda y XV), con la misma bajada que leen ahí, y cada una
   con `foto`: la captura REAL de su portada (/formulario/disenos/<slug>.webp,
   sacada de la invitación publicada el 15/10). El formulario dibuja las
   tarjetas con esa foto.
   · `tipos` filtra qué ve el cliente según lo que festeja. Ver «UNA FILA POR
     TIPO DE EVENTO» (19/10/2026) al final: ya acepta todos los tipos.
   · `oculto: true` = queda para leer pedidos viejos que la eligieron, pero ya
     no se ofrece.
   · Si se agrega una muestra a la web, se agrega acá con su captura.
   ============================================================================ */
(function () {
  window.MUESTRAS_INVITAME = {
    'cantera': {
      nombre:  "Tradicional religiosa",
      bajada:  "Cantera rosa, latón y olivo, en arcos de iglesia.",
      muestra: 'regina-y-emiliano',
      foto:    '/formulario/disenos/regina-y-emiliano.webp',
      color:   '#544b3e',
      color2:  '#3c362c',
      paleta:  ["#433b2e", "#5f5547", "#817a6a", "#282217"],
      tipos:   ["boda"]
    },
    'bohemia': {
      nombre:  "Bohemia",
      bajada:  "Pampas que se mueven sobre papel crema.",
      muestra: 'julia-y-santiago',
      foto:    '/formulario/disenos/julia-y-santiago.webp',
      color:   '#625547',
      color2:  '#463d33',
      paleta:  ["#918b7f", "#2e251a", "#4d3e2e", "#766654"],
      tipos:   ["boda"]
    },
    'campestre': {
      nombre:  "Campestre",
      bajada:  "Campo al atardecer con guirnaldas de luces.",
      muestra: 'maria-paz-y-joaquin',
      foto:    '/formulario/disenos/maria-paz-y-joaquin.webp',
      color:   '#5b5040',
      color2:  '#41392e',
      paleta:  ["#665745", "#4d4131", "#312a1d", "#837b6a"],
      tipos:   ["boda"]
    },
    'perlas': {
      nombre:  "Perlas",
      bajada:  "Foto en blanco y negro y un hilo de perlas.",
      muestra: 'camila-y-tomas',
      foto:    '/formulario/disenos/camila-y-tomas.webp',
      color:   '#434543',
      color2:  '#303130',
      paleta:  ["#4e4f4d", "#090b09", "#2a2b2a", "#828683"],
      tipos:   ["boda", "xv"]
    },
    'marfil': {
      nombre:  "Marfil",
      bajada:  "Papel marfil con textura y perlas en los márgenes.",
      muestra: 'renata-y-patricio',
      foto:    '/formulario/disenos/renata-y-patricio.webp',
      color:   '#e5e1d5',
      color2:  '#a4a299',
      paleta:  ["#e6e1d5", "#e4e2d5", "#ece8df", "#dddbce"],
      tipos:   ["boda"]
    },
    /* ★ 2/11/2026 (Jazmín): el diseño de citlalli-y-hedwin-jesus guardado como
       muestra, con nombres y fotos de ejemplo (sale de la muestra Marfil). */
    'elegancia-marfil-oliva': {
      nombre:  "Elegancia en marfil y verde oliva",
      bajada:  "Seda marfil, ramas de olivo y un sobre atado con listón.",
      muestra: 'isabela-y-mateo',
      foto:    '/formulario/disenos/isabela-y-mateo.webp',
      color:   '#e6e0d3',
      color2:  '#c1b89a',
      paleta:  ["#e6e0d3", "#e2daca", "#eee9df", "#c1b89a"],
      tipos:   ["boda"]
    },
    'playa': {
      nombre:  "Playa",
      bajada:  "Mar, arena y atardecer en la costa.",
      muestra: 'valeria-y-emiliano',
      foto:    '/formulario/disenos/valeria-y-emiliano.webp',
      color:   '#6d695f',
      color2:  '#4e4b44',
      paleta:  ["#959489", "#5e5a51", "#413c32", "#7b7972"],
      tipos:   ["boda"]
    },
    'oleo-rose': {
      nombre:  "Óleo Rosé",
      bajada:  "Rosas pintadas al óleo con espátula, en un fondo con movimiento.",
      muestra: 'ximena-y-andres',
      foto:    '/formulario/disenos/ximena-y-andres.webp',
      color:   '#a38a7a',
      color2:  '#756357',
      paleta:  ["#9c7b67", "#ccc3bb", "#ab9e8e", "#7c5241"],
      tipos:   ["boda"]
    },
    'oleo-azul': {
      nombre:  "Óleo Azul",
      bajada:  "Las rosas al óleo de Rosé, en azul polvo con hoja de oro.",
      muestra: 'ximena-y-andres-azul',
      foto:    '/formulario/disenos/ximena-y-andres-azul.webp',
      color:   '#5f7699',
      color2:  '#3e5274',
      paleta:  ["#8aa3c4", "#c3d3e6", "#3e5c86", "#d9c3a0"],
      tipos:   ["boda"]
    },
    'oleo-piedra': {
      nombre:  "Óleo Piedra",
      bajada:  "Óleo en greige y plata, para viñedo o hacienda.",
      muestra: 'mariana-y-joaquin',
      foto:    '/formulario/disenos/mariana-y-joaquin.webp',
      color:   '#918c81',
      color2:  '#68645c',
      paleta:  ["#8b8478", "#98978a", "#c2beb9", "#645e53"],
      tipos:   ["boda"]
    },
    'oleo-nocturno': {
      nombre:  "Óleo Nocturno",
      bajada:  "Cielo estrellado al óleo, para bodas de noche.",
      muestra: 'paulina-y-gerardo',
      foto:    '/formulario/disenos/paulina-y-gerardo.webp',
      color:   '#292e36',
      color2:  '#1d2126',
      paleta:  ["#292e36", "#21252d", "#1c1f28", "#39434a"],
      tipos:   ["boda"]
    },
    'rapunzel': {
      nombre:  "Rapunzel",
      bajada:  "La torre, la trenza dorada y un fondo que se mueve.",
      muestra: 'abril-mis15',
      foto:    '/formulario/disenos/abril-mis15.webp',
      color:   '#5d503b',
      color2:  '#42392a',
      paleta:  ["#d0b795", "#11110b", "#232115", "#776244"],
      tipos:   ["xv"]
    },
    'sapo': {
      nombre:  "La princesa y el sapo",
      bajada:  "La bola de oro en el pozo, verde y oro viejo.",
      muestra: 'zoe-mis15',
      foto:    '/formulario/disenos/zoe-mis15.webp',
      color:   '#4b442c',
      color2:  '#36301f',
      paleta:  ["#524a2d", "#3b3823", "#272519", "#6f6544"],
      tipos:   ["xv"]
    },
    /* 11/11/2026 · el diseño que armó Aylén (princesa-yel-sapo), como muestra con fotos propias */
    'sapo-nenufar': {
      nombre:  "Princesa del lago",
      bajada:  "Nenúfares, luciérnagas y el lago encantado en verde salvia.",
      muestra: 'isabella-mis15',
      foto:    '/formulario/disenos/isabella-mis15.webp',
      color:   '#5f7d5a',
      color2:  '#3e5a3c',
      paleta:  ['#5f7d5a', '#eef3e8', '#a9c29a', '#3e5a3c'],
      tipos:   ['xv']
    },
    'alicia': {
      nombre:  "Alicia en el país de las maravillas",
      bajada:  "La merienda en el jardín de las rosas.",
      muestra: 'paloma-mis15',
      foto:    '/formulario/disenos/paloma-mis15.webp',
      color:   '#4a4739',
      color2:  '#353329',
      paleta:  ["#15160d", "#b2a893", "#554e3d", "#1c1d12"],
      tipos:   ["xv"]
    },
    'sirenita': {
      nombre:  "La Sirenita",
      bajada:  "El fondo del mar con la luz del agua.",
      muestra: 'marisol-mis15',
      foto:    '/formulario/disenos/marisol-mis15.webp',
      color:   '#6c8478',
      color2:  '#4d5f56',
      paleta:  ["#7d9a88", "#577668", "#37534b", "#aeb1aa"],
      tipos:   ["xv"]
    },
    'bella': {
      nombre:  "La Bella y la Bestia",
      bajada:  "Oro viejo y borgoña a la luz de las velas.",
      muestra: 'victoria-mis15',
      foto:    '/formulario/disenos/victoria-mis15.webp',
      color:   '#28241d',
      color2:  '#1c1914',
      paleta:  ["#16140f", "#1e1e18", "#10120c", "#4d443b"],
      tipos:   ["xv"]
    },
    'cenicienta': {
      nombre:  "Cenicienta",
      bajada:  "Palacio de hielo y nieve, azul y plata.",
      muestra: 'clara-mis15',
      foto:    '/formulario/disenos/clara-mis15.webp',
      color:   '#3d3d3d',
      color2:  '#2b2b2b',
      paleta:  ["#151a1e", "#403f41", "#27282b", "#716b62"],
      tipos:   ["xv"]
    },
    'globos': {
      nombre:  "Globos rosa",
      bajada:  "Globos brillantes sobre un cielo rosa que se mueve.",
      muestra: 'alexa-mis15',
      foto:    '/formulario/disenos/alexa-mis15.webp',
      color:   '#936067',
      color2:  '#69454a',
      paleta:  ["#a97981", "#994356", "#cba8b2", "#522a27"],
      tipos:   ["xv"]
    },
    'glam': {
      nombre:  "Glam",
      bajada:  "Brillantina magenta sobre la ciudad de noche.",
      muestra: 'barbara-mis15',
      foto:    '/formulario/disenos/barbara-mis15.webp',
      color:   '#483125',
      color2:  '#33231a',
      paleta:  ["#19110e", "#453322", "#836c4e", "#381111"],
      tipos:   ["xv"]
    },
    'brillos': {
      nombre:  "Brillos al atardecer",
      bajada:  "Brillantina rosa sobre un atardecer.",
      muestra: 'bianca-mis15',
      foto:    '/formulario/disenos/bianca-mis15.webp',
      color:   '#927266',
      color2:  '#695249',
      paleta:  ["#8a5e51", "#a4897c", "#c3b4ad", "#613b2a"],
      tipos:   ["xv"]
    },
    'boho-xv': {
      nombre:  "Boho",
      bajada:  "Pampas, plumas y flores secas.",
      muestra: 'julieta-mis15',
      foto:    '/formulario/disenos/julieta-mis15.webp',
      color:   '#907f6a',
      color2:  '#675b4c',
      paleta:  ["#a7a091", "#40371d", "#c5b8a7", "#8d7156"],
      tipos:   ["xv"]
    },
    'lavanda': {
      nombre:  "Lavanda",
      bajada:  "Lavanda y plata, con corona y ventanas góticas.",
      muestra: 'maria-jose-mis15',
      foto:    '/formulario/disenos/maria-jose-mis15.webp',
      color:   '#4e4950',
      color2:  '#383439',
      paleta:  ["#473a3c", "#665256", "#27242f", "#597985"],
      tipos:   ["xv"]
    },
    'rosa-disco': {
      nombre:  "Rosa disco",
      bajada:  "Bolas de espejo y peonías rosas.",
      muestra: 'montserrat-mis15',
      foto:    '/formulario/disenos/montserrat-mis15.webp',
      color:   '#d3b4b6',
      color2:  '#978183',
      paleta:  ["#dfcac7", "#edd9d9", "#a56e77", "#ccafaf"],
      tipos:   ["xv"]
    },
    'mascarada': {
      nombre:  "Mascarada rosé",
      bajada:  "Baile de máscaras sobre terciopelo rosa.",
      muestra: 'aitana-mis15',
      foto:    '/formulario/disenos/aitana-mis15.webp',
      color:   '#b38a71',
      color2:  '#806351',
      paleta:  ["#52291a", "#e5c1a1", "#fcdac2", "#a67052"],
      tipos:   ["xv"]
    },
    /* 4/11/2026 · Maki: la Misión secreta con diseño propio (colección fiesta-mision).
       El JUEGO (fx.mision) se vende aparte: al vestir una invitación con este
       diseño la misión llega APAGADA (vestir.js) y se prende como extra. */
    'mision-secreta': {
      nombre:  "Misión secreta",
      bajada:  "La tiara bajo vidrio, láseres rubí y un expediente para resolver.",
      muestra: 'renata-mision-mis15',
      foto:    '/formulario/disenos/renata-mision-mis15.webp',
      color:   '#9b1b30',
      color2:  '#0e0c0f',
      paleta:  ["#0e0c0f", "#9b1b30", "#d8c3a0", "#f3eadf"],
      tipos:   ["xv"]
    },
    /* 5/11/2026 · Maki: XV de cuento en bordó y oro (colección fiesta-encantada).
       Motivos propios: rosa bajo campana, rosas trepadoras, vitral. Sin personajes. */
    /* 5/11/2026 · Jazmín: XV charra en rosa mexicano (colección celebra-bordado). */
    'bordado-mexicano': {
      nombre:  "Bordado mexicano",
      bajada:  "Vestido charro bordado, papel picado y flores de colores.",
      muestra: 'fernanda-bordado-mis15',
      foto:    '/formulario/disenos/fernanda-bordado-mis15.webp',
      color:   '#C2296F',
      color2:  '#7A1A47',
      paleta:  ["#FCF8F5", "#C2296F", "#F08A2E", "#2BA8A6"],
      tipos:   ["xv"]
    },
    'rosa-encantada': {
      nombre:  "Rosa encantada",
      bajada:  "Escalera de oro, cascadas de rosas rojas y un vitral encendido.",
      muestra: 'isabella-rosa-mis15',
      foto:    '/formulario/disenos/isabella-rosa-mis15.webp',
      color:   '#7a0f1c',
      color2:  '#2a070d',
      paleta:  ["#2a070d", "#7a0f1c", "#c9a44e", "#f6e9d2"],
      tipos:   ["xv"]
    },
    /* 6/11/2026 · Jazmín: mesa de banquete nude (celebra-mesa) y XV lila con faroles (celebra-faroles) */
    'mesa-nude': {
      nombre:  "Mesa nude",
      bajada:  "Camino de gasa, velas y flores de campo en rosa empolvado.",
      muestra: 'sofia-y-diego-mesa',
      foto:    '/formulario/disenos/sofia-y-diego-mesa.webp',
      color:   '#B98577',
      color2:  '#4E3830',
      paleta:  ["#FBF7F3", "#E6D5C9", "#B98577", "#4E3830"],
      tipos:   ["boda"]
    },
    'faroles-lila': {
      nombre:  "Faroles lila",
      bajada:  "Un cielo de faroles, lavanda y torre de cuento.",
      muestra: 'luna-faroles-mis15',
      foto:    '/formulario/disenos/luna-faroles-mis15.webp',
      color:   '#9467C2',
      color2:  '#43295F',
      paleta:  ["#FAF6FC", "#DCCBEA", "#9467C2", "#43295F"],
      tipos:   ["xv"]
    },
    'rosa-encantada-quince': {
      nombre:  "Rosa encantada · con la quinceañera",
      bajada:  "La quinceañera de gala bajo el vitral, rojo y dorado.",
      muestra: 'isabella-rosa2-mis15',
      foto:    '/formulario/disenos/isabella-rosa2-mis15.webp',
      color:   '#7a0f1c',
      color2:  '#3c050c',
      paleta:  ["#3c050c", "#6a0c18", "#c9a44e", "#fbefd9"],
      tipos:   ["xv"]
    },
    'rosa-encantada-cristal': {
      nombre:  "Rosa encantada · bajo cristal",
      bajada:  "La rosa bajo la campana, velas y luna azul; el nombre arriba.",
      muestra: 'isabella-rosa3-mis15',
      foto:    '/formulario/disenos/isabella-rosa3-mis15.webp',
      color:   '#7a0f1c',
      color2:  '#3c050c',
      paleta:  ["#3c050c", "#6a0c18", "#c9a44e", "#fbefd9"],
      tipos:   ["xv"]
    },
    'monarca': {
      nombre:  "Mariposa monarca",
      bajada:  "Monarcas volando sobre un bosque de oyameles.",
      muestra: 'daniela-mis15',
      foto:    '/formulario/disenos/daniela-mis15.webp',
      color:   '#ae957d',
      color2:  '#7d6b5a',
      paleta:  ["#f7e9dc", "#301d11", "#966c45", "#e4d0b6"],
      tipos:   ["xv"]
    },
    'cerezo': {
      nombre:  "Flor de cerezo",
      bajada:  "Ramas de cerezo y pétalos que caen.",
      muestra: 'emilia-mis15',
      foto:    '/formulario/disenos/emilia-mis15.webp',
      color:   '#453e40',
      color2:  '#312c2e',
      paleta:  ["#382927", "#58646f", "#241e22", "#514443"],
      tipos:   ["xv"]
    },
    'vaquera': {
      nombre:  "Vaquera",
      bajada:  "Botas rosas, sombrero y peonías.",
      muestra: 'ivanna-mis15',
      foto:    '/formulario/disenos/ivanna-mis15.webp',
      color:   '#b5a393',
      color2:  '#827569',
      paleta:  ["#e2d7d1", "#cac4b9", "#b1977d", "#72533c"],
      tipos:   ["xv"]
    },
    'glow': {
      nombre:  "Glow party",
      bajada:  "Luz negra con marcos de neón.",
      muestra: 'danna-mis15',
      foto:    '/formulario/disenos/danna-mis15.webp',
      color:   '#352242',
      color2:  '#26182f',
      paleta:  ["#07091a", "#2c183c", "#674f72", "#220b27"],
      tipos:   ["xv"]
    },
    'corazon-neon': {
      nombre:  "Corazón neón",
      bajada:  "Noche estrellada y un corazón de neón.",
      muestra: 'luciana-mis15',
      foto:    '/formulario/disenos/luciana-mis15.webp',
      color:   '#54383b',
      color2:  '#3c282a',
      paleta:  ["#1a1314", "#8c7173", "#361a1c", "#5e333c"],
      tipos:   ["xv"]
    },
    'disco': {
      nombre:  "Disco",
      bajada:  "Noche, bolas de espejos y plata.",
      muestra: 'mia-mis15',
      foto:    '/formulario/disenos/mia-mis15.webp',
      color:   '#141613',
      color2:  '#0e0f0d',
      paleta:  ["#0a0c09", "#070806", "#030303", "#343834"],
      tipos:   ["xv"]
    },
    'disco-neon': {
      nombre:  "Disco Neón",
      bajada:  "Letras de neón y nombre cromado.",
      muestra: 'lupita-mis15',
      foto:    '/formulario/disenos/lupita-mis15.webp',
      color:   '#313433',
      color2:  '#232524',
      paleta:  ["#373939", "#080908", "#616866", "#161918"],
      tipos:   ["xv"]
    },

    /* el id viejo de la XV Rosa: hay pedidos guardados con `tpl: 'xv'`. Queda
       para leerlos, pero ya no se ofrece (estaba a medio vestir). */
    'xv': {
      nombre:  'XV Rosa',
      bajada:  'Rosa empolvado, brillo y corona.',
      muestra: 'martina-mis15',
      color:   '#b06a7e',
      color2:  '#8a4f60',
      paleta:  ['#b06a7e', '#f7eef0', '#c9a0b0', '#8a4f60'],
      tipos:   ['xv'],
      oculto:  true
    },
    /* 11/11/2026 · pedido de Jazmín: el diseño de Martina (rosa) en el formulario */
    'acuarela-rosa': {
      nombre:  "Acuarela rosa",
      bajada:  "Rosas en acuarela rosa empolvado y mariposas doradas.",
      muestra: 'martina-mis15',
      foto:    '/formulario/disenos/martina-mis15.webp',
      color:   '#b06a7e',
      color2:  '#8a4f60',
      paleta:  ['#b06a7e', '#f7eef0', '#c9a0b0', '#8a4f60'],
      tipos:   ['xv']
    },
    /* 3/11/2026 · pedido de Jazmín: el diseño de Martina, en celeste */
    'acuarela-celeste': {
      nombre:  "Acuarela celeste",
      bajada:  "Rosas en acuarela celeste y mariposas doradas.",
      muestra: 'martina-mis15-celeste',
      foto:    '/formulario/disenos/martina-mis15-celeste.webp',
      color:   '#6e9cc4',
      color2:  '#2e5a80',
      paleta:  ['#6e9cc4', '#f5f8fb', '#a9c6e0', '#2e5a80'],
      tipos:   ['xv']
    },
    /* 6/11/2026 · pedido de Jazmín: el diseño de Martina, en verde con toques rosados */
    'acuarela-verde': {
      nombre:  "Acuarela verde",
      bajada:  "Follaje verde salvia en acuarela, rosas rosadas y mariposas doradas.",
      muestra: 'martina-mis15-verde',
      foto:    '/formulario/disenos/martina-mis15-verde.webp',
      color:   '#7d9a82',
      color2:  '#3e5a46',
      paleta:  ['#7d9a82', '#f6f8f3', '#e8b9c2', '#3e5a46'],
      tipos:   ['xv']
    },
    /* 11/11/2026 · Jazmín: «algo más sobrio» — la básica de XV en papel blanco */
    'acuarela-sobria': {
      nombre:  "Acuarela rosa sobria",
      bajada:  "Papel blanco y dos ramitos de rosas en acuarela. Sencilla y elegante.",
      muestra: 'valentina-mis15',
      foto:    '/formulario/disenos/valentina-mis15.webp',
      color:   '#c79aa2',
      color2:  '#8a5560',
      paleta:  ['#c79aa2', '#fcfaf9', '#ead3d6', '#8a5560'],
      tipos:   ['xv']
    },
    /* 11/11/2026 · Jazmín (referencia «Paola Sofía»): blanco y rosa vivo */
    'acuarela-rosa-viva': {
      nombre:  "Acuarela rosa viva",
      bajada:  "Papel blanco, rosas en acuarela a los costados y detalles en rosa vivo.",
      muestra: 'paola-mis15',
      foto:    '/formulario/disenos/paola-mis15.webp',
      color:   '#e0808f',
      color2:  '#c4566a',
      paleta:  ['#e0808f', '#ffffff', '#f6d3d8', '#c4566a'],
      tipos:   ['xv']
    },
    /* ---- 19/10/2026 · eventos nuevos (las que ya tienen portada con foto) ---- */
    'fiesta-ejecutivo': {
      nombre:  "Ejecutivo azul",
      bajada:  "Azul ejecutivo con líneas de luz.",
      muestra: 'conferencia-nexora',
      foto:    '/formulario/disenos/conferencia-nexora.webp',
      color:   '#122b53',
      color2:  '#0c1e3b',
      paleta:  ["#195c83", "#142346", "#0d0d4e", "#0f111f"],
      tipos:   ["corporativo"]
    },
    'fiesta-gala': {
      nombre:  "Gala art déco",
      bajada:  "Negro y oro art déco para una noche de gala.",
      muestra: 'gala-aurum',
      foto:    '/formulario/disenos/gala-aurum.webp',
      color:   '#30271a',
      color2:  '#221c12',
      paleta:  ["#63553f", "#372815", "#19160e", "#100f0a"],
      tipos:   ["corporativo"]
    },
    'fiesta-brindis': {
      nombre:  "Brindis de Año Nuevo",
      bajada:  "Champán, burbujas y luces para cerrar el año.",
      muestra: 'cena-fin-de-ano-veltra',
      foto:    '/formulario/disenos/cena-fin-de-ano-veltra.webp',
      color:   '#32312e',
      color2:  '#242321',
      paleta:  ["#4c5154", "#3d3e3e", "#26211a", "#161310"],
      tipos:   ["corporativo"]
    },
    'celebra-toga': {
      nombre:  "Toga y balanza",
      bajada:  "Marfil, oro y la balanza de la toga.",
      muestra: 'graduacion-derecho-valentina',
      foto:    '/formulario/disenos/graduacion-derecho-valentina.webp',
      color:   '#594f42',
      color2:  '#40382f',
      paleta:  ["#8d887d", "#645a4d", "#4e3e2a", "#2a2118"],
      tipos:   ["graduacion"]
    },
    'fiesta-birrete': {
      nombre:  "Birrete de gala",
      bajada:  "Negro y oro, birrete de gala.",
      muestra: 'graduacion-gala-2027',
      foto:    '/formulario/disenos/graduacion-gala-2027.webp',
      color:   '#3a2f1f',
      color2:  '#292116',
      paleta:  ["#7f6b4e", "#43301a", "#1a160e", "#0c0d09"],
      tipos:   ["graduacion"]
    },
    'celebra-kinder': {
      nombre:  "Pequeños graduados",
      bajada:  "Azul cielo y crayones para los más pequeños.",
      muestra: 'graduacion-kinder-2027',
      foto:    '/formulario/disenos/graduacion-kinder-2027.webp',
      color:   '#797e69',
      color2:  '#575a4b',
      paleta:  ["#a6a98c", "#919577", "#697469", "#414334"],
      tipos:   ["graduacion"]
    },
    'celebra-generacion': {
      nombre:  "Generación",
      bajada:  "Cielo azul y birretes al aire.",
      muestra: 'generacion-2023-2027',
      foto:    '/formulario/disenos/generacion-2023-2027.webp',
      color:   '#62707e',
      color2:  '#46505a',
      paleta:  ["#929ba0", "#60768b", "#596c7e", "#3c424c"],
      tipos:   ["graduacion"]
    },
    'celebra-pixel': {
      nombre:  "Pixel aventura",
      bajada:  "Islas y globos pixel sobre cielo de atardecer.",
      muestra: 'mateo-cumple5',
      foto:    '/formulario/disenos/mateo-cumple5.webp',
      color:   '#7b6961',
      color2:  '#584b45',
      paleta:  ["#a38e88", "#8f7c7a", "#75655d", "#45372a"],
      tipos:   ["cumple"]
    },
    /* 9/11/2026 · pedido de Jazmín: kids «bien alegre, colorida», serpentinas y confeti */
    'celebra-serpentina': {
      nombre:  "Serpentinas de colores",
      bajada:  "Serpentinas, espirales y confeti de colores que caen sobre blanco.",
      muestra: 'sofia-cumple6-serpentinas',
      foto:    '/formulario/disenos/sofia-cumple6-serpentinas.webp',
      color:   '#FF4F9A',
      color2:  '#2E2557',
      paleta:  ["#FFFFFF", "#FFC928", "#FF4F9A", "#38B6F0"],
      tipos:   ["cumple"]
    },
    /* 9/11/2026 · pedido de Maki (Pinterest): XV cuento de hadas lila con la
       apertura del libro que se abre (sobre hadas-libro-15-video) */
    'celebra-hadas': {
      nombre:  "Cuento de hadas lila",
      bajada:  "Un libro lila con el 15 se abre y suelta magia; rosas, castillo y farol.",
      muestra: 'luna-cuento-mis15',
      foto:    '/formulario/disenos/luna-cuento-mis15.webp',
      color:   '#9A72C9',
      color2:  '#4A2C6E',
      paleta:  ["#F8F3FC", "#DCCBEE", "#9A72C9", "#4A2C6E"],
      tipos:   ["xv"]
    },
    'celebra-unicornio': {
      nombre:  "Cielo mágico",
      bajada:  "Nubes, unicornio y destellos pastel.",
      muestra: 'sofia-cumple6',
      foto:    '/formulario/disenos/sofia-cumple6.webp',
      color:   '#897f7d',
      color2:  '#625b5a',
      paleta:  ["#a09692", "#918685", "#847a78", "#695f5d"],
      tipos:   ["cumple"]
    },
    'fiesta-bokeh': {
      nombre:  "Bokeh dorado",
      bajada:  "Luces doradas que respiran sobre fondo negro.",
      muestra: 'misxv-bruno',
      foto:    '/formulario/disenos/misxv-bruno.webp',
      color:   '#282219',
      color2:  '#1c1812',
      paleta:  ["#4b3f33", "#1a1710", "#16120b", "#110e09"],
      tipos:   ["xv"]
    },
    'celebra-osita': {
      nombre:  "Osita coronada",
      bajada:  "Osita con coronita, globos y tonos crema.",
      muestra: 'babyshower-isabella',
      foto:    '/formulario/disenos/babyshower-isabella.webp',
      color:   '#8d7766',
      color2:  '#635347',
      paleta:  ["#c0b0a6", "#a58f7f", "#886c54", "#48321d"],
      tipos:   ["babyshower"]
    },
    'fiesta-noche': {
      nombre:  "Noche de oro",
      bajada:  "Negro mate, oro y estrellas que titilan.",
      muestra: 'mis50-ricardo',
      foto:    '/formulario/disenos/mis50-ricardo.webp',
      color:   '#282522',
      color2:  '#1c1a18',
      paleta:  ["#4c4033", "#262420", "#1c1d1c", "#0e1218"],
      tipos:   ["cumple"]
    },
    'fiesta-urbano': {
      nombre:  "Urbano 18",
      bajada:  "Ciudad de noche y haces de luz.",
      muestra: 'mis18-leo',
      foto:    '/formulario/disenos/mis18-leo.webp',
      color:   '#32302d',
      color2:  '#232220',
      paleta:  ["#67615c", "#2c2c2b", "#1d1d1b", "#141411"],
      tipos:   ["cumple"]
    },
    'celebra-grises': {
      nombre:  "Treinta en grises",
      bajada:  "Gris piedra, minimal y plata.",
      muestra: 'mis30-martin',
      foto:    '/formulario/disenos/mis30-martin.webp',
      color:   '#7d7469',
      color2:  '#585149',
      paleta:  ["#b8b6b2", "#92897f", "#6a5d4d", "#433526"],
      tipos:   ["cumple"]
    },
    'celebra-mono': {
      nombre:  "Moño de raso",
      bajada:  "Lino blanco y moño de raso rosa.",
      muestra: 'bautizo-y-comunion-lucia-y-clara',
      foto:    '/formulario/disenos/bautizo-y-comunion-lucia-y-clara.webp',
      color:   '#898377',
      color2:  '#605b53',
      paleta:  ["#d3ccca", "#b0a69f", "#776d56", "#2c2b1b"],
      tipos:   ["bautismo", "comunion"]
    },
    'celebra-olivo': {
      nombre:  "Olivo y cruz",
      bajada:  "Rama de olivo, bronce y papel de algodón.",
      muestra: 'comunion-tomas',
      foto:    '/formulario/disenos/comunion-tomas.webp',
      color:   '#8e867a',
      color2:  '#635e56',
      paleta:  ["#c4c0b7", "#a6a197", "#877b6f", "#483c2e"],
      tipos:   ["comunion"]
    },
    'celebra-estrellas': {
      nombre:  "Estrellas de algodón",
      bajada:  "Estrellas que se mecen sobre crema suave.",
      muestra: 'bautizo-y-primer-ano-olivia',
      foto:    '/formulario/disenos/bautizo-y-primer-ano-olivia.webp',
      color:   '#8e8276',
      color2:  '#635b52',
      paleta:  ["#c7bfb3", "#a49d93", "#857769", "#463728"],
      tipos:   ["bautismo"]
    },
    /* 16/11 (Jazmín: «la invi de la posada no está en el catálogo»). Muestra
       armada el 3/11 (claude/MUESTRA-posada-2026-relieve-perla-3-11.md). */
    'celebra-posada': {
      nombre:  "Posada · Relieve perla",
      bajada:  "Nochebuenas, piñatas y farolitos en relieve marfil.",
      muestra: 'posada-2026',
      foto:    '/formulario/disenos/posada-2026.webp',
      color:   '#a58776',
      color2:  '#735e52',
      paleta:  ["#ebe5d8", "#cbbcaa", "#a58776", "#3a1a1c"],
      tipos:   ["corporativo", "otro"]
    },
    'celebra-marmol': {
      nombre:  "Mármol fabulous",
      bajada:  "Mármol rosa con vetas doradas.",
      muestra: 'mis40-carolina',
      foto:    '/formulario/disenos/mis40-carolina.webp',
      color:   '#928377',
      color2:  '#665c53',
      paleta:  ["#c2b8b3", "#a1978a", "#8b7666", "#5b4836"],
      tipos:   ["cumple"]
    },
    'celebra-editorial': {
      nombre:  "18 editorial",
      bajada:  "Mostaza y tinta negra, estilo revista.",
      muestra: 'mis18-nicolas',
      foto:    '/formulario/disenos/mis18-nicolas.webp',
      color:   '#84745e',
      color2:  '#5c5142',
      paleta:  ["#b7ad9b", "#9a8a71", "#826949", "#3e2f22"],
      tipos:   ["cumple"]
    },
    'fiesta-plata': {
      nombre:  "Plata 40",
      bajada:  "Negro y plata con globos que flotan.",
      muestra: 'mis40-alejandro',
      foto:    '/formulario/disenos/mis40-alejandro.webp',
      color:   '#413d37',
      color2:  '#2d2b26',
      paleta:  ["#847d75", "#463f36", "#272621", "#121310"],
      tipos:   ["cumple"]
    },
    'celebra-rosegold': {
      nombre:  "Rose gold",
      bajada:  "Rose gold con glitter cayendo.",
      muestra: 'mis30-paulina',
      foto:    '/formulario/disenos/mis30-paulina.webp',
      color:   '#9e9088',
      color2:  '#6e655f',
      paleta:  ["#c7bab4", "#a29c95", "#958e88", "#775c4f"],
      tipos:   ["cumple"]
    },
    'celebra-futbol': {
      nombre:  "Fútbol",
      bajada:  "Cancha de acuarela y el cumpleañero en dibujo animado.",
      muestra: 'santi-cumple7',
      foto:    '/formulario/disenos/santi-cumple7.webp',
      color:   '#a49175',
      color2:  '#736552',
      paleta:  ["#c3bea5", "#b49f7c", "#a48c70", "#75583f"],
      tipos:   ["cumple"]
    },
    'celebra-palmeras': {
      nombre:  "Camino de palmeras",
      bajada:  "Portada en video: el auto avanza entre palmeras rumbo al mar.",
      muestra: 'ainhoa-y-marco',
      foto:    '/formulario/disenos/ainhoa-y-marco.webp',
      color:   '#cec1a1',
      color2:  '#a4946c',
      paleta:  ["#efd2ac", "#cec1a1", "#a4946c", "#5d5b34"],
      tipos:   ["boda"]
    },
    'celebra-cabina': {
      nombre:  "Cabina de fotos",
      bajada:  "Encaje marfil, perlas y fotos impresas como de cabina antigua.",
      muestra: 'olivia-y-gael',
      foto:    '/formulario/disenos/olivia-y-gael.webp',
      color:   '#9d917e',
      color2:  '#5f5043',
      paleta:  ["#c5b191", "#9d917e", "#5f5043", "#1d1a1c"],
      tipos:   ["boda"]
    },
    /* 4/11/2026 · Maki: la boda de la camarita (referencia: reel de byyoya_).
       El EFECTO «La camarita» (fx.camara) se vende aparte: al vestir una
       invitación con este diseño llega APAGADO (vestir.js). */
    'celebra-instantanea': {
      nombre:  "Instantánea azul",
      bajada:  "Fotos instantáneas, nomeolvides y notas escritas a mano.",
      muestra: 'valeria-y-andres',
      foto:    '/formulario/disenos/valeria-y-andres.webp',
      color:   '#7fa3d1',
      color2:  '#1c2b44',
      paleta:  ["#1c2b44", "#7fa3d1", "#c3d3e8", "#f6f8fb"],
      tipos:   ["boda"]
    },
    'fiesta-abordar': {
      nombre:  "Pase de abordar",
      bajada:  "Azul marino con rutas de avión y boletos para cada momento.",
      muestra: 'elisa-y-hugo',
      foto:    '/formulario/disenos/elisa-y-hugo.webp',
      color:   '#566f7a',
      color2:  '#43565f',
      paleta:  ["#6e8c91", "#566f7a", "#43565f", "#20262e"],
      tipos:   ["boda"]
    },
    'fiesta-jardin': {
      nombre:  "Jardín pintado",
      bajada:  "Rosas al óleo sobre verde profundo y lacre dorado.",
      muestra: 'alma-y-nicolas',
      foto:    '/formulario/disenos/alma-y-nicolas.webp',
      color:   '#595644',
      color2:  '#363328',
      paleta:  ["#787a66", "#595644", "#363328", "#1c1e15"],
      tipos:   ["boda"]
    },
    'celebra-collage': {
      nombre:  "Collage rosa",
      bajada:  "Moños, encaje y tarjetas pegadas con cinta, en rosa.",
      muestra: 'lia-mis15',
      foto:    '/formulario/disenos/lia-mis15.webp',
      color:   '#90756d',
      color2:  '#83584a',
      paleta:  ["#9e8b7d", "#90756d", "#83584a", "#5c392a"],
      tipos:   ["xv"]
    },
    'celebra-esmeralda': {
      nombre:  "Collage esmeralda",
      bajada:  "El collage de moños, encaje y perlas en verde esmeralda y dorado.",
      muestra: 'lia-esmeralda-mis15',
      foto:    '/formulario/disenos/lia-esmeralda-mis15.webp',
      color:   '#1e5a43',
      color2:  '#163a2b',
      paleta:  ["#b9d3c2", "#1e7a55", "#1e5a43", "#163a2b"],
      tipos:   ["xv"]
    },
    'celebra-scrapbook': {
      nombre:  "Scrapbook vintage",
      bajada:  "Papel antiguo, rosas secas y boletos de recuerdo.",
      muestra: 'amelia-mis15',
      foto:    '/formulario/disenos/amelia-mis15.webp',
      color:   '#a18981',
      color2:  '#4a5568',
      paleta:  ["#beb3a8", "#a18981", "#4a5568", "#302628"],
      tipos:   ["xv"]
    },
    'celebra-seda': {
      nombre:  "Seda y oro",
      bajada:  "Seda marfil, orquídeas y anillos de oro. Pase simple: sólo cuántas personas.",
      muestra: 'isabela-y-santiago',
      foto:    '/formulario/disenos/isabela-y-santiago.webp',
      color:   '#B8975A',
      color2:  '#17140F',
      paleta:  ["#FBF9F5", "#EFEAE1", "#B8975A", "#17140F"],
      tipos:   ["boda"]
    },
    'celebra-lavanda': {
      nombre:  "Mariposas lavanda",
      bajada:  "Tiara, glicinas y mariposas lilas. Pase simple: sólo cuántas personas.",
      muestra: 'ximena-mis15',
      foto:    '/formulario/disenos/ximena-mis15.webp',
      color:   '#9D86CC',
      color2:  '#2C2140',
      paleta:  ["#F8F5FB", "#ECE4F3", "#9D86CC", "#2C2140"],
      tipos:   ["xv"]
    },
    'celebra-estrellada': {
      nombre:  "Noche estrellada",
      bajada:  "La noche estrellada de Van Gogh: cielo de remolinos que se mueve, estrellas y luna dorada.",
      muestra: 'estrella-mis15',
      foto:    '/formulario/disenos/estrella-mis15.webp',
      color:   '#1F3463',
      color2:  '#E8B83A',
      paleta:  ["#F2F6FC", "#4A78C2", "#1F3463", "#E8B83A"],
      tipos:   ["xv"]
    },
    'oleo-vino': {
      nombre:  "Vaquera vino",
      bajada:  "Botas vino bordadas en oro, sombrero marfil y rosas sobre heno. Sobre de foto que cae.",
      muestra: 'renata-mis15',
      foto:    '/formulario/disenos/renata-mis15.webp',
      color:   '#8E2433',
      color2:  '#B8913F',
      paleta:  ["#FBF6EE", "#D9BC7A", "#8E2433", "#3E1520"],
      tipos:   ["xv"]
    },
    /* 10/11/2026 · Jazmín: «Ese diseño no aparece en la plataforma de invis»
       (daniela-y-joaquin). Estas 20 muestras están en la web (invitameok.com)
       pero nunca se sumaron al catálogo: el cliente las veía en la web y ni el
       formulario ni el panel las ofrecían. Nombre y bajada, los de la web. */
    'web-maria-paz-y-santiago': {
      nombre:  "Arco de pampas",
      bajada:  "Tu foto entre flores secas al atardecer, sobre papel hecho a mano.",
      muestra: 'maria-paz-y-santiago',
      foto:    '/formulario/disenos/maria-paz-y-santiago.webp',
      color:   '#7a6d5d',
      color2:  '#504030',
      paleta:  ["#949086", "#7a6d5d", "#504030", "#2e251a"],
      tipos:   ["boda"]
    },
    'web-fernanda-y-alejandro': {
      nombre:  "Óleo Champagne",
      bajada:  "Una fuente entre arcos y un cielo al óleo a la hora dorada.",
      muestra: 'fernanda-y-alejandro',
      foto:    '/formulario/disenos/fernanda-y-alejandro.webp',
      color:   '#aba27c',
      color2:  '#a68e6d',
      paleta:  ["#c8b8a0", "#aba27c", "#a68e6d", "#7b6a54"],
      tipos:   ["boda"]
    },
    'web-daniela-y-rodrigo': {
      nombre:  "Óleo Jardín",
      bajada:  "Un arco de rosas blancas y glicinas pintado al óleo con espátula.",
      muestra: 'daniela-y-rodrigo',
      foto:    '/formulario/disenos/daniela-y-rodrigo.webp',
      color:   '#acb9a1',
      color2:  '#98977f',
      paleta:  ["#d6d0b8", "#acb9a1", "#98977f", "#585045"],
      tipos:   ["boda"]
    },
    'web-andrea-y-felipe': {
      nombre:  "Degradé oliva",
      bajada:  "Tu foto bajo un olivo y el verde oliva del sobre al pase.",
      muestra: 'andrea-y-felipe',
      foto:    '/formulario/disenos/andrea-y-felipe.webp',
      color:   '#493d29',
      color2:  '#342b1b',
      paleta:  ["#696a5a", "#493d29", "#342b1b", "#201b11"],
      tipos:   ["boda"]
    },
    'web-carolina-y-diego': {
      nombre:  "Degradé ónix",
      bajada:  "Brocado negro, oro y tu foto bajo un candelabro de cristal.",
      muestra: 'carolina-y-diego',
      foto:    '/formulario/disenos/carolina-y-diego.webp',
      color:   '#5a4d3e',
      color2:  '#2a241f',
      paleta:  ["#7e7865", "#5a4d3e", "#2a241f", "#121110"],
      tipos:   ["boda"]
    },
    'web-daniela-y-joaquin': {
      nombre:  "Degradé azul noche",
      bajada:  "Flores en relieve azul noche y tu foto en una gran escalinata.",
      muestra: 'daniela-y-joaquin',
      foto:    '/formulario/disenos/daniela-y-joaquin.webp',
      color:   '#425156',
      color2:  '#323c3f',
      paleta:  ["#597175", "#425156", "#323c3f", "#16191f"],
      tipos:   ["boda"]
    },
    'web-elena-y-rodrigo': {
      nombre:  "Degradé ciruela",
      bajada:  "Terciopelo ciruela y tu foto en un pasillo de cientos de velas.",
      muestra: 'elena-y-rodrigo',
      foto:    '/formulario/disenos/elena-y-rodrigo.webp',
      color:   '#382819',
      color2:  '#201613',
      paleta:  ["#62563e", "#382819", "#201613", "#100c0c"],
      tipos:   ["boda"]
    },
    'web-mariana-y-lucas': {
      nombre:  "Degradé terracota",
      bajada:  "Tu foto entre agaves y un sobre terracota atado con cordel.",
      muestra: 'mariana-y-lucas',
      foto:    '/formulario/disenos/mariana-y-lucas.webp',
      color:   '#7a6f64',
      color2:  '#453d33',
      paleta:  ["#a1a29d", "#7a6f64", "#453d33", "#211c16"],
      tipos:   ["boda"]
    },
    'web-mateo-y-adrian': {
      nombre:  "Degradé petróleo",
      bajada:  "Tu foto bajo faroles coloniales y verde petróleo hasta el pase.",
      muestra: 'mateo-y-adrian',
      foto:    '/formulario/disenos/mateo-y-adrian.webp',
      color:   '#1e241f',
      color2:  '#22150e',
      paleta:  ["#4a4f35", "#1e241f", "#22150e", "#0d1413"],
      tipos:   ["boda"]
    },
    'web-natalia-y-pablo': {
      nombre:  "Degradé esmeralda",
      bajada:  "Encaje verde, tu foto bajo una bóveda iluminada y mármol esmeralda.",
      muestra: 'natalia-y-pablo',
      foto:    '/formulario/disenos/natalia-y-pablo.webp',
      color:   '#4d3921',
      color2:  '#2a1809',
      paleta:  ["#a87531", "#4d3921", "#2a1809", "#0f110c"],
      tipos:   ["boda"]
    },
    'web-paula-e-ines': {
      nombre:  "Degradé magenta",
      bajada:  "Tu foto bajo un arco de bugambilias en una calle empedrada.",
      muestra: 'paula-e-ines',
      foto:    '/formulario/disenos/paula-e-ines.webp',
      color:   '#40121e',
      color2:  '#2e2219',
      paleta:  ["#5e594e", "#40121e", "#2e2219", "#17100d"],
      tipos:   ["boda"]
    },
    'web-sofia-y-martin': {
      nombre:  "Degradé borgoña",
      bajada:  "Muros de rosas al atardecer, del rosa del sobre al borgoña del pase.",
      muestra: 'sofia-y-martin',
      foto:    '/formulario/disenos/sofia-y-martin.webp',
      color:   '#686668',
      color2:  '#402e22',
      paleta:  ["#7b8989", "#686668", "#402e22", "#1f1310"],
      tipos:   ["boda"]
    },
    'web-luciana-y-sebastian': {
      nombre:  "Colorama",
      bajada:  "Humo de todos los colores sobre un pasillo de pétalos en el campo.",
      muestra: 'luciana-y-sebastian',
      foto:    '/formulario/disenos/luciana-y-sebastian.webp',
      color:   '#aec1c1',
      color2:  '#977e60',
      paleta:  ["#e5d4c4", "#aec1c1", "#977e60", "#483b24"],
      tipos:   ["boda"]
    },
    'web-mariana-y-rodrigo': {
      nombre:  "Talavera",
      bajada:  "Un arco de azulejos azules, un limonero y lacre azul cobalto.",
      muestra: 'mariana-y-rodrigo',
      foto:    '/formulario/disenos/mariana-y-rodrigo.webp',
      color:   '#abada3',
      color2:  '#818481',
      paleta:  ["#e6ded2", "#abada3", "#818481", "#49473e"],
      tipos:   ["boda"]
    },
    'web-sofia-y-emilio': {
      nombre:  "Mexicana",
      bajada:  "Bordado de flores y pájaros, papel picado y sagrados corazones.",
      muestra: 'sofia-y-emilio',
      foto:    '/formulario/disenos/sofia-y-emilio.webp',
      color:   '#dde3e2',
      color2:  '#d6d0c3',
      paleta:  ["#e9e3d7", "#dde3e2", "#d6d0c3", "#877163"],
      tipos:   ["boda"]
    },
    'web-elena-y-julian': {
      nombre:  "Eucalipto en acuarela",
      bajada:  "Acuarela verde, eucalipto en el sobre y tu foto bajo un arco de flores.",
      muestra: 'elena-y-julian',
      foto:    '/formulario/disenos/elena-y-julian.webp',
      color:   '#d7dacd',
      color2:  '#a2a08f',
      paleta:  ["#edede8", "#d7dacd", "#a2a08f", "#4c4e3c"],
      tipos:   ["boda"]
    },
    'web-lucia-y-sebastian': {
      nombre:  "Eucalipto",
      bajada:  "Un arco de rosas blancas en el bosque, con el sol entre los árboles.",
      muestra: 'lucia-y-sebastian',
      foto:    '/formulario/disenos/lucia-y-sebastian.webp',
      color:   '#cfcebb',
      color2:  '#ab9a78',
      paleta:  ["#f3e7cf", "#cfcebb", "#ab9a78", "#5b4f3d"],
      tipos:   ["boda"]
    },
    'web-isabel-y-gonzalo': {
      nombre:  "Espatulado",
      bajada:  "Relieves blancos de yeso, hojas doradas y un sobre atado con moño.",
      muestra: 'isabel-y-gonzalo',
      foto:    '/formulario/disenos/isabel-y-gonzalo.webp',
      color:   '#d8dcda',
      color2:  '#b9b8b5',
      paleta:  ["#ebeae9", "#d8dcda", "#b9b8b5", "#8a8982"],
      tipos:   ["boda"]
    },
    'web-ana-paula-y-marcelo': {
      nombre:  "Mármol",
      bajada:  "Iglesia llena de luz, lacre con cruz dorada y mármol con vetas de oro.",
      muestra: 'ana-paula-y-marcelo',
      foto:    '/formulario/disenos/ana-paula-y-marcelo.webp',
      color:   '#a5aaa4',
      color2:  '#85827c',
      paleta:  ["#d5d5d2", "#a5aaa4", "#85827c", "#665f59"],
      tipos:   ["boda"]
    },
    'web-romina-mis15': {
      nombre:  "Degradé lavanda",
      bajada:  "Tu foto frente a una iglesia rosa y un telón de terciopelo lila.",
      muestra: 'romina-mis15',
      foto:    '/formulario/disenos/romina-mis15.webp',
      color:   '#555f74',
      color2:  '#48364a',
      paleta:  ["#637d8e", "#555f74", "#48364a", "#1b1a22"],
      tipos:   ["xv"]
    },
    /* 23/11 (Maki: «dejala publicada y con las muestras»). Muestra del 19/11:
       claude/JARDIN-DE-PAPEL-presentacion-y-fondos-higgsfield-19-11.md */
    'web-jardin-de-papel': {
      nombre:  "Jardín de papel",
      bajada:  "Un jardín de papel que se arma capa por capa hasta formar tu portada.",
      muestra: 'jardin-de-papel',
      foto:    '/formulario/disenos/jardin-de-papel.webp',
      color:   '#c9a49a',
      color2:  '#6a4a45',
      paleta:  ["#f4ede0", "#e8c4bc", "#9fb39a", "#6a4a45"],
      tipos:   ["boda"]
    },
    /* 23/11 (Maki, referencia «Sofía y Diego» que mandó Jazmín). */
    'web-regina-y-mateo': {
      nombre:  "Mármol en relieve",
      bajada:  "Mármol gris en acuarela, laurel en relieve, lacre dorado y dibujos a tinta.",
      muestra: 'regina-y-mateo',
      foto:    '/formulario/disenos/regina-y-mateo.webp',
      color:   '#b9b4ad',
      color2:  '#5f5a54',
      paleta:  ["#ecebe8", "#cfcbc5", "#b09260", "#3b3733"],
      tipos:   ["boda"]
    },
    /* 26/11 (Jazmín: «una similar a valentina-gpe-delgadillo-balam-2 que se llame
       Cuento de hadas, con movimiento y platinum, la apertura como esa»). */
    'web-cuento-de-hadas': {
      nombre:  "Cuento de hadas",
      bajada:  "Castillo rosa, rosas y mariposas que se mueven; abre con el libro mágico.",
      muestra: 'abigail-cuento-mis15',
      foto:    '/formulario/disenos/abigail-cuento-mis15.webp',
      color:   '#f2c6d2',
      color2:  '#8a3a5a',
      paleta:  ["#fff4f2", "#f6c9d3", "#e58fa8", "#b0466c"],
      tipos:   ["xv"]
    },
    /* 6/12/2026 · Color del año Pantone 2027 «Aqua Splash» (pedido de marketing para el
       reel «Nuestras invitaciones tienen vida»): velo aqua flotando y luciérnagas aqua que
       se mueven detrás de toda la invitación; sobre arena con lacre aqua. */
    'web-aqua-splash': {
      nombre:  "Aqua Splash · color del año",
      bajada:  "El color Pantone 2027: un velo aqua y luciérnagas que se mueven detrás de toda la invitación.",
      muestra: 'marina-y-leonardo',
      foto:    '/formulario/disenos/marina-y-leonardo.webp',
      color:   '#85ced1',
      color2:  '#1f3b40',
      paleta:  ["#f5efe6", "#dfcbb2", "#85ced1", "#2a7477"],
      tipos:   ["boda"]
    },
    /* 21/12/2026 · Maki: reel DhI1dOLyUpL («Si tu hija cumple XV en 2027»).
       Temática Pasaporte (fx.pasaporte): pasaporte con avión que despega,
       pase de abordar, ventanilla, equipaje, sobre de regalos y Check-in. */
    'web-pasaporte-rosa': {
      nombre:  "Pasaporte rosa · XV de viaje",
      bajada:  "Abre con un pasaporte y un avioncito que despega; cada sección es parte del viaje.",
      muestra: 'valentina-pasaporte-mis15',
      foto:    '/formulario/disenos/valentina-pasaporte-mis15.webp',
      color:   '#d98ba0',
      color2:  '#6e5a5d',
      paleta:  ["#fdf8f1", "#f3d3d6", "#d98ba0", "#c29a55"],
      tipos:   ["xv"]
    },
    /* 30/12/2026 · Tres bodas nuevas pedidas por Jazmín (capturas del grupo «Pendientes Maki Jaz»). */
    'web-turquesa-coral': {
      nombre:  "Turquesa y coral",
      bajada:  "Flores de acuarela que se pintan solas en los costados, en turquesa y coral, con sobre de papel artesanal.",
      muestra: 'jimena-y-iker',
      foto:    '/formulario/disenos/jimena-y-iker.webp',
      color:   '#2f8f95',
      color2:  '#ee7f6d',
      paleta:  ["#faf9f6", "#7cc4c4", "#ee7f6d", "#17494e"],
      tipos:   ["boda"]
    },
    'web-elegante-editorial': {
      nombre:  "Elegante",
      bajada:  "Editorial y minimalista: tarjeta marfil con letras doradas, rosas claras y la sombra de las hojas moviéndose.",
      muestra: 'constanza-y-bernardo',
      foto:    '/formulario/disenos/constanza-y-bernardo.webp',
      color:   '#e6cfc6',
      color2:  '#a8843e',
      paleta:  ["#f6f2ed", "#e6cfc6", "#b08d4f", "#3a342c"],
      tipos:   ["boda"]
    },
    'web-romantica-encaje': {
      nombre:  "Romántica de encaje",
      bajada:  "Encaje calado, flores de seda y un lazo de satín que se desata al abrir.",
      muestra: 'antonia-y-esteban',
      foto:    '/formulario/disenos/antonia-y-esteban.webp',
      color:   '#e8dcc9',
      color2:  '#85596a',
      paleta:  ["#f4ede0", "#d8c0a0", "#b89a74", "#85596a"],
      tipos:   ["boda"]
    },
  };

  /* ★★ 19/10/2026 — UNA FILA POR TIPO DE EVENTO  ★★
     `tipos` acepta los `tipoEvento` REALES de la invitación (los mismos de
     /efectos/tipos-evento.js): boda · xv · cumple · bautismo · comunion ·
     babyshower · graduacion · corporativo. Las muestras de niños («kids») son
     `cumple`. Una muestra puede ir en varias filas (Perlas: boda y xv).
     El formulario (/crear-diseno.js) arma una fila por cada tipo de esta lista
     que tenga al menos una muestra visible, en este orden; con «¿Qué
     festejas?» elegido, muestra sólo esa fila (si está vacía, todas).

     FORMATO DE UNA ENTRADA NUEVA (las 21 de eventos nuevos, cuando tengan
     su captura en /formulario/disenos/<slug>.webp):
       'celebra-pixel': {
         nombre:  "Kids · Pixel aventura",
         bajada:  "Nubes y globos pixel sobre cielo claro.",
         muestra: 'mateo-cumple5',
         foto:    '/formulario/disenos/mateo-cumple5.webp',
         color:   '#…',  color2: '#…',  paleta: ["#…","#…","#…","#…"],
         tipos:   ["cumple"]
       },
  */
  window.MUESTRAS_TIPOS = [
    ['boda', 'Boda'], ['xv', 'XV años'], ['cumple', 'Cumpleaños'],
    ['bautismo', 'Bautizo'], ['comunion', 'Primera comunión'],
    ['babyshower', 'Baby shower'], ['graduacion', 'Graduación'],
    ['corporativo', 'Corporativo']
  ];
  /* las muestras visibles de un tipo (ids) */
  window.muestrasDeTipo = function (t) {
    var m = window.MUESTRAS_INVITAME || {};
    return Object.keys(m).filter(function (id) {
      return !m[id].oculto && (m[id].tipos || []).indexOf(t) >= 0;
    });
  };

  /* atajo comodo para los tres que la usan */
  window.muestraDe = function (id) {
    var m = window.MUESTRAS_INVITAME || {};
    return m[String(id || '').toLowerCase()] || null;
  };
})();
