/* ===== ADMIN DE INVÍTAME · parte 1 de 4 · los campos y las tablas =========================

   ⚠️⚠️ ESTO ERA UN SOLO `<script>` DE 128 KB ADENTRO DE `admin.html`.
   Se partió el 7/9/2026 por una razón concreta: mientras estuvo en una sola
   pieza, NADA de admin.html se podía arreglar en el origen. Cada corrección
   había que escribirla como módulo aparte que corre después —un parche— porque
   el archivo entero no entra por la API de GitHub (techo medido: ~40 KB).
   Maki: «hay que arreglar todo para siempre, no quiero parches».

   REGLAS PARA NO ROMPERLO
   · Los cuatro archivos se cargan EN ORDEN desde admin.html, sin `defer`.
     El orden es el mismo que tenían adentro del script original.
   · Todo lo que se declara acá (`const`, `let`, `function`) queda visible para
     los otros tres: son scripts clásicos, comparten el ámbito global.
     ⚠️ Pero `const` y `let` NO quedan en `window` — se leen con el nombre
        pelado. `window.D` da undefined; `D` anda.
   · El ARRANQUE (`buildTabs(); renderPanel(); render(); …`) vive al final de
     la parte 4, y ahí tiene que quedarse: corre cuando ya está todo declarado.
   · Si hay que mover una función de un archivo a otro, mirar antes si alguna
     línea que EJECUTA al cargar la necesita. Al partirlo se verificó que
     ninguna dependía de algo declarado más adelante.

   Cómo se verificó el corte: pegando los cuatro archivos de nuevo, uno atrás
   del otro, el resultado es IDÉNTICO byte a byte al script original.
   ============================================================================ */

  /* ==== ESTRUCTURA REAL (9 pestañas, campos tal cual el admin de Gonza) ==== */
  const FIELDS={
   PRINCIPAL:["Frase principal:","Fecha para Cuenta Regresiva","Tipografía cuenta regresiva:","Color cuenta regresiva:","Posición cuentra regresiva y nombres:","Color de la frase principal:","Frase Larga:","Color frase larga:","Tipografía frase larga:","Tamaño de la frase larga (por defecto automático):","Fondo sección frase larga","Frase final:","Texto final:","Posición frase final:","Color título y texto final:","Foto para el fin de página","Tamaño de la seccion final (por defecto automático):","Deshabilitar sección frase final:","Tipografía principal:","Tipografía secundaria:","Tipografía de los subtítulos (cursiva arriba de cada título):","Tipografía de los textos largos (párrafos y descripciones):","Imágen miniatura al compartir","Titulo al compartir:","Descripción al compartir:"],
   LUGAR_VEST:["Titulo sección eventos:","Bajada sección eventos (arriba del título):","Color sección eventos:","Color texto sección eventos:","Color botones sección eventos:","Color texto botones sección eventos:","Transparencia recuadros de texto:","Color de los recuadros de texto:","Ceremonia 1 - Titulo:","Ceremonia 1 - Descripción:","Ceremonia 1 - Imagen (JPG 480x320)","Ceremonia 1 - Fecha","Ceremonia 1 - Fecha descripción:","Ceremonia 1 - Dirección:","Ceremonia 1 - Coordenadas:","Ceremonia 2 - Titulo:","Ceremonia 2 - Descripción:","Ceremonia 2 - Imagen (JPG 480x320)","Ceremonia 2 - Fecha","Ceremonia 2 - Fecha descripción:","Ceremonia 2 - Dirección:","Ceremonia 2 - Coordenadas:","Ceremonia 3 - Titulo:","Ceremonia 3 - Descripción:","Ceremonia 3 - Imagen (JPG 480x320)","Ceremonia 3 - Fecha","Ceremonia 3 - Fecha descripción:","Ceremonia 3 - Dirección:","Ceremonia 3 - Coordenadas:","Titulo hoteles:","Imagen hoteles","Descripción hotel:","Datos de hoteles recomendados:","vestimenta titulo:","vestimenta titulo 2:","Bajada dress code (arriba del título):","Fotos de inspiración dress code:","Vestimenta color:","Dresscode Texto:","Dresscode Imagen (aprox JPG 250x250)","Dresscode Texto 2:","Dresscode Imagen 2 (aprox JPG 250x250)","Color de fondo \"donde y cuando\":","Imagen de fondo sección \"donde y cuando\"","Color de fondo Dresscode:","Imagen de fondo sección \"Desscode\"","Título itinerario:","Itinerario descripción:","Itinerario imagen","Itinerario color de fondo:","Imagen de fondo sección \"Itinerario\"","Itinerario color de texto:","Itinerario tipografía del título:","Itinerario color del recuadro:","Itinerario transparencia del recuadro:"],
   GALERIA_INSTA_VID:["Hashtag Instagram (Sin el #):","Color logo y texto seccion Instagram:","Usuario de Instagram (la cuenta: @usuario o el link):","Frase sección instagram:","Fondo sección instagram","URL Video:","Texto \"botón\" \"Ver vídeo\":","Estilo de la galería de fotos:","Titulo para fotos y menú:","Frase de la galería (debajo del título):","Color de fondo \"Galería\":","Imagen de fondo sección \"Galería\"","Color de texto \"Galería\":"],
   PERSONAS:["Fondo color Personas:","Imagen de fondo sección \"Personas\"","Transparencia recuadros de personas:","Color de los recuadros de personas:","Titulo - Personas importantes:","Color - Personas importantes:","Frase para la sección personas:","Color para la sección personas:"],
   REGALOS:["Color fondo \"Regalos\":","Imagen de fondo sección \"Regalos\"","Imagen decorativa (sobre o regalo)","TITULO SECCIÓN \"REGALOS\" Y MENÚ:","COLOR SECCIÓN \"REGALOS\" Y MENÚ:","Frase para sección regalos (mesa):","Color para sección regalos (mesa):","Datos bancarios para transferencias (Borrar texto en caso de no necesitar):","TEXTO BOTÓN \"Ver datos bancarios\":"],
   "CONFIRMACIÓN":["Color texto Confirmación:","Color fondo Confirmación:","Imagen de fondo sección \"Confirmación\"","Habilitar aviso por mail:","Email para confirmaciones:","TÍTULO DEL CORREO:","CONFIRMAR ASISTENCIA (MENÚ Y TITULOS):","Carta · encabezado:","Carta · texto:","Carta · color de la hoja:","Frase para sección confirmación:","Ocultar Formulario:","Habilitar fecha adelante en «confirmaste que asistirás»:","Color texto Contacto:","Color fondo Contacto:","Imagen de fondo sección \"Contacto\"","Sobretítulo Contacto:","Título Contacto:","Frase para sección contacto:","Número de whatsapp:","Número de whatsapp 2:","Texto corto botón wsp:","Texto corto botón wsp 2:","Frase del mensaje de WhatsApp (al tocar el botón):","Mostrar sección de contacto:"],
   MUSIC_PASES:["Música de la web","Color de fondo sección QR:","Imagen fondo QR"],
   AVANZADO:["IDIOMA de la invitación:","Detectar el del celular del invitado:","Mostrar botón para que el invitado elija:","Deshabilitar publicidad de invitame:","WhatsApp del wedding planner (pie de la invitación):","Deshabilitar invitación:","Contraseña para el evento:","Clave del panel de los novios:","ES DEMO ?:","NOMBRE DE LA DEMO:","Tipo de evento:","Imagen del logo - 150px ancho / 50px alto","Bloquear control de accesos QR y mesas:","Bloquear acceso a la invitación a personas sin pase:","Pedido especial del cliente:"],
   TRIVIA:["Habilitar trivia:","Texto sobre título:","Texto 'Puntos':","Texto 'Pregunta':","Texto del campo para ingresar el nombre:","Texto tabla de resultados:","Texto botón \"Iniciar Sesión\":","Texto \"Hola\" antes del nombre:","Texto botón \"Comenzar trivia\":","Texto botón \"Cerrar sesion\":","Texto \"No sos\" para cerrar sesión:","Texto columna \"Nombre\" en tabla de resultados:","Texto \"tabla de posiciones\":","Color 1 titulo trivia:","Color 2 titulo trivia:"]
  };
  /* ★ 23/11 (muestra regina-y-mateo): «Carta · encabezado / texto / color de la hoja» tenían rótulo y
     módulo (efectos/carta-texto.js) pero NINGÚN control en el panel: la carta de una muestra duplicada
     quedaba con el texto de la otra pareja. Van en CONFIRMACIÓN, al lado del título de la confirmación. */
  FIELDS.EFECTOS=[];
  FIELDS.LIBRO=[];     // 19/11/2026: el formato Libro (efectos/panel-libro.js arma toda la pestaña)
  FIELDS.PAQUETE=[];   // 23/10/2026: el bloque «El paquete que compró» tiene pestaña propia (pedido de Jazmín)
  // VERSIÓN ACTUAL de la plataforma. Cada invitación se publica clavada a una versión
  // y NO cambia cuando mejoramos el sistema (pedido de Jazmín, pág. 35).
  // VERSION del motor de la invitacion. Cada invitacion queda CLAVADA a la version con
  // la que se publico: index.php sirve i/v/{VERSION}/index.html si esa carpeta existe.
  // Asi, cuando cambiamos el motor, las invitaciones ya entregadas NO se enteran.
  // AL SUBIR ESTE NUMERO HAY QUE CREAR LA CARPETA i/v/{nueva-version}/index.html.
  /* ⚠️⚠️ ESTABA EN 2026-09-07 MIENTRAS index.php SERVÍA 2026-09-14. (30/9/2026)
     Medido en aitana-mis15: la invitación publicada (sin versión clavada) salía
     con el motor 2026-09-14, y la MINIATURA del panel con el 2026-09-07. En el
     viejo el cielo de ejemplo del itinerario queda pegado: la miniatura
     mostraba nubes que la invitación no tiene. Y cada «Guardar y publicar»
     clavaba la invitación a un motor VIEJO. Este número va SIEMPRE igual a
     $BASE_VER de i/index.php. */
  const VERSION='2026-09-14';
  // Primera version del motor que sabe pedirle al servidor un evento privado.
  // Una invitacion clavada a una version anterior NO entiende el candado nuevo, asi que
  // al ponerle clave se la sube a esta (con aviso). Ver "invitacion privada" mas abajo.
  const VER_CANDADO_SERVIDOR='2026-08-11b';
  const ORDER=["PRINCIPAL","LUGAR_VEST","GALERIA_INSTA_VID","PERSONAS","REGALOS","CONFIRMACIÓN","MUSIC_PASES","AVANZADO","TRIVIA","PAQUETE","LIBRO","EFECTOS","INVITADOS"];
  /* Lista CURADA: solo fuentes que la invitación carga sí o sí (ver <link> en i/index.html). Menos, pero TODAS funcionan. */
  const FONTS=[["'Great Vibes',cursive","Great Vibes"],["'Rouge Script',cursive","Rouge Script"],["'Dancing Script',cursive","Dancing Script"],["'Parisienne',cursive","Parisienne"],["'Tangerine',cursive","Tangerine"],["'Sacramento',cursive","Sacramento"],["'Cormorant Garamond',serif","Cormorant"],["'Playfair Display',serif","Playfair Display"],["'Forum',serif","Forum"],["'Marcellus',serif","Marcellus"],["'EB Garamond',serif","EB Garamond"],["'Lora',serif","Lora"],["'Cinzel',serif","Cinzel"],["'Prata',serif","Prata"],["'Montserrat',sans-serif","Montserrat"],["'Poppins',sans-serif","Poppins"],["'Jost',sans-serif","Jost"],
    /* sumadas a pedido de Jazmín (29/9/2026). No están en el <link> del motor:
       las pide /efectos/fuentes-extra.js cuando se eligen. */
    ["'Mea Culpa',cursive","Mea Culpa"],["'Pinyon Script',cursive","Pinyon Script"],["'Allura',cursive","Allura"],["'Alex Brush',cursive","Alex Brush"],
    ["'Libre Baskerville',serif","Baskerville"],["'Bodoni Moda',serif","Bodoni Moda"],["'Italiana',serif","Italiana"],
    /* 12/11 (Jazmín): «la tipografía Lucida Handwriting». Lucida es de Microsoft y no se
       puede servir en la web (los iPhone no la tienen): va Merienda, la parecida libre. */
    ["'Merienda',cursive","Lucida Handwriting (parecida: Merienda)"],
    /* 15/12 (Jazmín, becky: «una un poco más ancha», la clienta pidió Orienta para títulos y nombres) */
    ["'Orienta',sans-serif","Orienta"]];
  /* La última opción de toda lista de tipografías: pegar un link o un nombre de
     Google Fonts (Jazmín: «no podemos colocar links de Fonts»). La atiende
     otraFuente() en 3-evento.js. */
  const OTRA_FUENTE='<option value="__otra__">+ Otra de Google Fonts (pegar link o nombre)…</option>';
  function opcionesFuente(guardada){
    var hay=FONTS.some(function(f){return f[0]===guardada;});
    var o=FONTS.map(function(f){return '<option value="'+f[0].replace(/"/g,'&quot;')+'"'+(f[0]===guardada?' selected':'')+'>'+f[1]+'</option>';});
    if(guardada&&!hay){ var fam=String(guardada).split(',')[0].replace(/["']/g,'').trim();
      o.push('<option value="'+String(guardada).replace(/"/g,'&quot;')+'" selected>'+fam+' (de Google Fonts)</option>'); }
    return o.join('')+OTRA_FUENTE;
  }
  const TEMAS={rustica:{n:"Rústica",v:"#2e433c",v2:"#26372f",lino:"#f4efe6",sage:"#7f9079",fD:"'Forum',serif",fS:"'Rouge Script',cursive",sw:"#2e433c"},uva:{n:"Uva",v:"#5b2a4e",v2:"#43203a",lino:"#f6efe8",sage:"#a06d92",fD:"'Cormorant Garamond',serif",fS:"'Great Vibes',cursive",sw:"#5b2a4e"},blanco:{n:"Blanco",v:"#5f574d",v2:"#463f37",lino:"#efece7",sage:"#b7ad9e",fD:"'Playfair Display',serif",fS:"'Cormorant Garamond',serif",sw:"#5f574d"},xv:{n:"XV Rosa",v:"#b06a7e",v2:"#8a4f60",lino:"#f7eef0",sage:"#c9a0b0",fD:"'Cormorant Garamond',serif",fS:"'Great Vibes',cursive",sw:"#b06a7e"},boho:{n:"Boho",v:"#a5674f",v2:"#8a5240",lino:"#f4ebde",sage:"#b98c6a",fD:"'Cormorant Garamond',serif",fS:"'Tangerine',cursive",sw:"#a5674f"}};
  const D={n1:"María",n2:"Diego",layout:"apilados",kick:"Nuestra Boda",fecha:"2026-11-28T12:00",frase:"Hay un instante en la vida en que se decide caminar juntos para siempre.",cer:"Basílica de Santa María",pnom:"Hugo y Lucía",tema:"rustica",tpl:"Rústica Campestre",slug:"maria-y-diego",color:"#2e433c",ncolor:"#fbf7ef",nsize:"52",nfont:"'Rouge Script',cursive",fTit:"'Forum',serif",cover:"https://images.unsplash.com/photo-1519741497674-611481863552?w=1000&q=80",cx:50,cy:45,cz:100,invitados:[]};
  D.trivia=[{q:'¿Dónde se conocieron?',o:['En un viaje','En la facultad','En el trabajo'],c:0},{q:'¿Primer viaje juntos?',o:['Brasil','Bariloche','Europa'],c:1},{q:'¿Quién dijo te amo primero?',o:['Ella','Él'],c:1}];
  // ==== EFECTOS (todo personalizable: on/off, color, texto, tipografía) ====
  const FXD={
    sobre:{relieve:true,textura:'lino',color:'#efe6d2',sello:true,selloColor:'#3a5643',ini:'',emblema:'iniciales',tipo:'clasico',modelo:'',colorCarta:''},
    particulas:{on:true,tipo:'hoja',color:'auto',densidad:'suave'},
    carta:{on:true,sobreColor:'',kicker:'Con cariño',titulo:'Queridos amigos y familia',texto:'Hoy queremos compartir con ustedes uno de los días más felices de nuestras vidas. Gracias por acompañarnos en este camino de amor.',fuente:'Lora',colorTexto:'#5a5145'},
    ambiente:{on:true,tipo:'nubes',colorTop:'#cfe4f2',colorBot:'#eaf4fb',seccion:'itinerario'},
    diseno:{cortes:'',textura:'',adorno:'',adornoCustom:''},
    /* La playlist de Spotify vive adentro de una solapa. ABIERTA por defecto:
       la solapa está para que el invitado pueda cerrarla, no para esconderla.
       `cerrada:true` la arranca plegada, para el cliente que pide que el
       reproductor no compita con el diseño. (9/9/2026) */
    musica:{cerrada:false}
  };
  const MOTIFS=[
   {id:'',name:'Ninguno',svg:''},
   {id:'linea',name:'Línea + punto',svg:'<g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="24" y1="22" x2="52" y2="22"/><line x1="68" y1="22" x2="96" y2="22"/></g><circle cx="60" cy="22" r="3.2" fill="currentColor"/>'},
   {id:'puntos',name:'Tres puntos',svg:'<g stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="20" y1="22" x2="40" y2="22"/><line x1="80" y1="22" x2="100" y2="22"/></g><g fill="currentColor"><circle cx="50" cy="22" r="2.4"/><circle cx="60" cy="22" r="3.2"/><circle cx="70" cy="22" r="2.4"/></g>'},
   {id:'rombo',name:'Rombo',svg:'<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><line x1="18" y1="22" x2="46" y2="22"/><line x1="74" y1="22" x2="102" y2="22"/></g><g fill="currentColor"><path d="M60 14 L66 22 L60 30 L54 22 Z"/><circle cx="49" cy="22" r="1.6"/><circle cx="71" cy="22" r="1.6"/></g>'},
   {id:'ondas',name:'Onda',svg:'<path d="M30 22 Q40 14 50 22 T70 22 T90 22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'},
   {id:'hojas',name:'Ramita',svg:'<path d="M60 8 C60 20 60 30 60 37" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/><g fill="currentColor" opacity=".9"><ellipse cx="53" cy="15" rx="5" ry="2.3" transform="rotate(-32 53 15)"/><ellipse cx="67" cy="15" rx="5" ry="2.3" transform="rotate(32 67 15)"/><ellipse cx="52" cy="23" rx="5.6" ry="2.6" transform="rotate(-28 52 23)"/><ellipse cx="68" cy="23" rx="5.6" ry="2.6" transform="rotate(28 68 23)"/><ellipse cx="54" cy="31" rx="4.6" ry="2.2" transform="rotate(-26 54 31)"/><ellipse cx="66" cy="31" rx="4.6" ry="2.2" transform="rotate(26 66 31)"/></g>'},
   {id:'laurel',name:'Laurel',svg:'<g stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M60 37 C45 33 37 24 39 11"/><path d="M60 37 C75 33 83 24 81 11"/></g><g fill="currentColor" opacity=".85"><ellipse cx="45" cy="20" rx="3.4" ry="1.7" transform="rotate(50 45 20)"/><ellipse cx="42" cy="27" rx="3.4" ry="1.7" transform="rotate(50 42 27)"/><ellipse cx="75" cy="20" rx="3.4" ry="1.7" transform="rotate(-50 75 20)"/><ellipse cx="78" cy="27" rx="3.4" ry="1.7" transform="rotate(-50 78 27)"/></g>'},
   {id:'flor',name:'Flor',svg:'<g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="16" y1="22" x2="44" y2="22"/><line x1="76" y1="22" x2="104" y2="22"/></g><g fill="currentColor"><ellipse cx="60" cy="14" rx="2.6" ry="5"/><ellipse cx="67.6" cy="19.5" rx="2.6" ry="5" transform="rotate(72 67.6 19.5)"/><ellipse cx="64.7" cy="28.5" rx="2.6" ry="5" transform="rotate(144 64.7 28.5)"/><ellipse cx="55.3" cy="28.5" rx="2.6" ry="5" transform="rotate(216 55.3 28.5)"/><ellipse cx="52.4" cy="19.5" rx="2.6" ry="5" transform="rotate(288 52.4 19.5)"/></g><circle cx="60" cy="22" r="2.2" fill="currentColor"/>'},
   {id:'corazon',name:'Corazón',svg:'<g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="18" y1="22" x2="46" y2="22"/><line x1="74" y1="22" x2="102" y2="22"/></g><path d="M60 31 C50 23 52 14 58 16 C60 16.6 60 18 60 18 C60 18 60 16.6 62 16 C68 14 70 23 60 31 Z" fill="currentColor"/>'},
   {id:'anillos',name:'Anillos',svg:'<g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="14" y1="22" x2="40" y2="22"/><line x1="80" y1="22" x2="106" y2="22"/></g><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="55" cy="22" r="7.5"/><circle cx="66" cy="22" r="7.5"/></g>'},
   {id:'estrella',name:'Destello',svg:'<g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="16" y1="22" x2="42" y2="22"/><line x1="78" y1="22" x2="104" y2="22"/></g><path d="M60 9 C61.5 18.5 62 20.5 71 22 C62 23.5 61.5 25.5 60 35 C58.5 25.5 58 23.5 49 22 C58 20.5 58.5 18.5 60 9 Z" fill="currentColor"/>'},
   {id:'luna',name:'Luna',svg:'<path d="M65 11 A11 11 0 1 0 65 33 A8.6 8.6 0 1 1 65 11 Z" fill="currentColor"/><g fill="currentColor"><path d="M44 16 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z"/><circle cx="48" cy="30" r="1.3"/></g>'},
   {id:'sol',name:'Sol',svg:'<path d="M46 31 A14 14 0 0 1 74 31" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><g stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><line x1="60" y1="8" x2="60" y2="14"/><line x1="49" y1="12" x2="52" y2="17"/><line x1="71" y1="12" x2="68" y2="17"/><line x1="40" y1="22" x2="45" y2="24"/><line x1="80" y1="22" x2="75" y2="24"/></g>'},
   {id:'trigo',name:'Espigas',svg:'<g stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M60 37 V12"/><path d="M60 16 l-6 -4 M60 16 l6 -4 M60 22 l-6 -4 M60 22 l6 -4 M60 28 l-6 -4 M60 28 l6 -4"/></g>'},
   {id:'ampersand',name:'&',svg:'<g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="16" y1="22" x2="42" y2="22"/><line x1="78" y1="22" x2="104" y2="22"/></g><text x="60" y="31" text-anchor="middle" font-family="Great Vibes, cursive" font-size="28" fill="currentColor">&amp;</text>'},
   {id:'arco',name:'Arco',svg:'<path d="M42 34 A18 18 0 0 1 78 34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="60" cy="16" r="2.4" fill="currentColor"/>'}
  ];
  function ensureFX(){ D.fx=D.fx||{}; for(const k in FXD){ D.fx[k]=Object.assign({},FXD[k],D.fx[k]||{}); } }
  ensureFX();
  const el=i=>document.getElementById(i);
  const slug=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);

  function typeFor(l){
    if(/color/i.test(l))return'c';
    /* ⚠️ 29/10/2026 (Jazmín: «en el sector de galería no se puede cambiar el subtítulo»).
       «Titulo para fotos y menú:» y «Estilo de la galería de fotos:» tienen la
       palabra «fotos», y la regla de abajo los convertía en botón de SUBIR
       IMAGEN: el título no se podía escribir ni el estilo elegir. Van antes. */
    if(/^titulo para fotos y men/i.test(l))return't';
    if(/^estilo de la galer/i.test(l))return'sel-galeria';
    if(/imagen|imágen|foto|ícono|icono|miniatura|música|galería de fotos|fondo secc|logo/i.test(l))return'f';
    if(/^prender o apagar/i.test(l))return'sel-menu';
    if(/personalizada.*google font|link google font|personalizada \(link/i.test(l))return'font-custom';
    if(/tipograf/i.test(l))return'sel-font';
    if(/detectar el del celular|bot[oó]n para que el invitado elija/i.test(l))return'k';
    if(/idioma/i.test(l))return'sel-idioma';
    if(/usuario asignado/i.test(l))return'sel-user';
    if(/tipo de evento/i.test(l))return'sel-tipo';
    if(/estilo de la galer/i.test(l))return'sel-galeria';
    if(/posici[oó]n/i.test(l))return'sel-pos';
    if(/deshabilitar|ocultar|es demo|habilitar|bloquear|usar en el cat|mostrar secc/i.test(l))return'k';
    if(/transparencia|tama[ñn]o/i.test(l))return'r';
    if(/fecha/i.test(l)&&!/descrip/i.test(l))return'd';   // "Fecha descripción" = texto libre, no calendario
    /* ★ 14/11/2026 (Maki: «la macro, no de a parches»): todo campo de TEXTO LARGO
       deja escribir Enter (textarea); la invitación respeta esos renglones en
       cualquier sección (/efectos/texto-con-renglones.js). Los títulos siguen
       siendo de un renglón. */
    if(/datos de hoteles|datos bancarios|descripci[oó]n|frase|texto|dresscode texto|itinerario descrip|direcci[oó]n|mensaje|nota|leyenda|p[aá]rrafo|indicaciones|instrucciones|dedicatoria|agradecimiento|bienvenida/i.test(l)&&!/t[ií]tulo|bot[oó]n|link|url|correo|mail|tel[eé]fono|whatsapp|^texto '|texto del campo|texto tabla/i.test(l))return'a';
    return't';
  }
  // Cada campo del panel necesita una clave donde guardar su valor.
  // Los que no tienen una asignada a mano reciben una automática y estable,
  // derivada de su propia etiqueta. Así NINGÚN campo queda sin guardar.
  function claveDe(l){ return BIND[l] || ('c_'+slug(l)); }
  /* La foto cargada, con su botón para SACARLA (Jazmín, 29/9/2026: «no se
     entiende cómo eliminar una foto, sí o sí tengo que reemplazarla»). */
  function fotoCargadaHtml(url,key,id){
    return '<div style="display:flex;align-items:center;gap:10px;margin-top:6px">'+
      '<img src="'+String(url).replace(/"/g,'&quot;')+'" style="max-height:60px;border-radius:8px">'+
      '<button type="button" class="addbtn" style="padding:6px 12px;font-size:12px" onclick="sacarImg(\''+key+'\',\''+id+'\')">Quitar foto</button></div>';
  }
  /* Qué medida tiene que tener cada foto (Jazmín: «no me dice en qué
     dimensiones se deben subir»). Si el rótulo ya la dice, no se repite. */
  function medidaSugerida(l){
    if(/m[uú]sica|galer[ií]a de fotos|estilo de la galer|titulo para fotos/i.test(l)) return '';
    if(/\d+\s*[x×]\s*\d+|px/i.test(l)) return 'JPG o PNG, que pese menos de 1 MB.';
    if(/miniatura al compartir/i.test(l)) return 'Medida: 1200 × 630 px (horizontal). Es la foto que aparece al mandar el link por WhatsApp.';
    if(/frase larga/i.test(l)) return 'Medida: 1600 × 900 px (horizontal).';
    if(/fondo|itinerario imagen/i.test(l)) return 'Medida: 1080 × 1920 px (vertical, como la pantalla del celular). JPG, menos de 1 MB.';
    if(/fin de p|final/i.test(l)) return 'Medida: 1080 × 1350 px (vertical).';
    if(/hotel|ceremonia|decorativa|inspiraci/i.test(l)) return 'Medida: 1200 × 800 px (horizontal).';
    return 'Medida: mínimo 1080 px de ancho. JPG, menos de 1 MB.';
  }
  /* ⚠️ LA FECHA, DÍA PRIMERO (Jazmín, 29/9/2026: «el calendario está en
     versión EE. UU., los meses primero y los días después»).
     El <input type="datetime-local"> se dibuja con el idioma de la COMPU, no de
     la página: en una Mac en inglés sale mm/dd/aaaa y AM/PM, y no hay forma de
     cambiarlo desde acá. Por eso son cinco listas: día · mes · año · hora ·
     minutos. Se guarda igual que antes («2026-11-28T12:00»).
     Y de paso: el campo viejo no mostraba la fecha guardada (siempre el 28/11
     de ejemplo); éste muestra la que tiene la invitación. */
  function fechaHtml(id,bind){
    var v=String((bind&&D[bind])||(bind==='fecha'?'2026-11-28T12:00':'')), m=v.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/)||[];
    var y0=new Date().getFullYear(), anios=[]; for(var y=y0-1;y<=y0+4;y++) anios.push(String(y)); if(m[1]&&anios.indexOf(m[1])<0) anios.push(m[1]);
    var MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    function lista(nom,ops,val,ph){ return '<select data-f="'+nom+'" onchange="fechaCambio(this)" style="flex:1 1 0;min-width:0">'+
      '<option value="">'+ph+'</option>'+ops.map(function(o){ return '<option value="'+o[0]+'"'+(o[0]===val?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>'; }
    var dd=[],hh=[],mm=[]; for(var i=1;i<=31;i++){var x=('0'+i).slice(-2);dd.push([x,String(i)]);}
    for(var h=0;h<24;h++){var z=('0'+h).slice(-2);hh.push([z,z+' h']);} for(var k=0;k<60;k+=5){var w=('0'+k).slice(-2);mm.push([w,w]);}
    if(m[5]&&!mm.some(function(o){return o[0]===m[5];})) mm.push([m[5],m[5]]);
    return '<div id="'+id+'" data-bind="'+(bind||'')+'" style="display:flex;gap:6px;flex-wrap:wrap">'+
      lista('d',dd,m[3],'Día')+lista('m',MES.map(function(n,i){return [('0'+(i+1)).slice(-2),n];}),m[2],'Mes')+lista('a',anios.map(function(a){return [a,a];}),m[1],'Año')+
      lista('h',hh,m[4]||(m[1]?'00':''),'Hora')+lista('i',mm,m[5]||(m[1]?'00':''),'Min')+'</div>';
  }
  /* Lo que se LEE en el panel. La etiqueta de código (la clave de BIND, HINTS, etc.)
     no cambia: sólo cambia el rótulo. Jazmín (29/10): «que haya TÍTULO PRINCIPAL y
     TÍTULO SECUNDARIO (OPCIONAL)». */
  const ETIQUETA_VISIBLE={
    "Titulo para fotos y menú:":"Título principal de la galería",
    "Frase de la galería (debajo del título):":"Título secundario de la galería (opcional)"
  };
  function fieldHtml(l){
    const t=typeFor(l),id='f-'+slug(l),bind=claveDe(l);
    const oi=bind?(' oninput="setB(\''+bind+'\',this.value)"'):'';
    let inp;
    /* ★ 17/11/2026 (Jazmín, xv-valentina: «le puse un color de fondo al sector de
       personas pero ahora no puedo sacárselo y quiero que se vea como estaba»).
       Un selector de color no se puede dejar vacío: cada color tiene ahora su
       «Quitar color», que lo borra y la sección vuelve a como viene el diseño. */
    if(t==='c')inp='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><input type="color" id="'+id+'"'+oi+' value="'+((bind&&D[bind])?D[bind]:'#2e433c')+'">'+
      (bind?'<button type="button" class="addbtn gh" style="padding:5px 10px;font-size:12px" onclick="quitarColor(\''+bind+'\',\''+id+'\')">Quitar color (como viene el diseño)</button>'+
        '<span class="hint" id="qc-'+id+'" style="margin:0">'+(D[bind]?'':'Sin color propio: va el del diseño.')+'</span>':'')+'</div>';
    else if(t==='f'){const _k=bind?('img_'+bind):('img_'+id);inp='<div class="file" onclick="this.nextElementSibling.click()">'+ICO.subir+' Subir imagen · '+l.replace(/\(.*?\)/,'').trim()+'</div><input type="file" accept="image/*" style="display:none" onchange="subirImg(this,\''+_k+'\',\''+id+'\')"><div id="prev-'+id+'">'+(D[_k]?fotoCargadaHtml(D[_k],_k,id):'')+'</div>'+
      /* ★ 21/10/2026 (Jazmín): en las fotos de los LUGARES, en vez de una foto se
         puede poner la portada o la imagen del diseño (la de la muestra elegida).
         Lo hace usarImgDe() en admin/3-evento.js. */
      (/ceremonia-\d-imagen|imagen-hoteles|foto-para-el-fin-de-pagina|miniatura-al-compartir/.test(_k)?'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">'+
        '<button type="button" class="addbtn gh" style="padding:5px 10px;font-size:12px" onclick="usarImgDe(\''+_k+'\',\''+id+'\',\'portada\')">Usar la portada</button>'+
        '<button type="button" class="addbtn gh" style="padding:5px 10px;font-size:12px" onclick="usarImgDe(\''+_k+'\',\''+id+'\',\'diseno\')">Usar la imagen del diseño</button></div>':'')+
      '<div class="hint">'+medidaSugerida(l)+'</div>';}
    else if(t==='font-custom'){const _tg=/secundaria/i.test(l)?'fTit':'nfont';inp='<input type="text" id="'+id+'" placeholder="Nombre o link de Google Fonts (ej: Great Vibes)" oninput="cargarFontCustom(this.value,\''+_tg+'\')">';}
    else if(t==='k'){const _b=claveDe(l);   // antes usaba solo BIND: las casillas sin BIND no guardaban
      inp='<label class="chk"><input type="checkbox"'+(_b?(' onchange="setB(\''+_b+'\',this.checked)"'):'')+((_b&&D[_b])?' checked':'')+'> Activar</label>';}
    else if(t==='r'){const _v=(bind&&D[bind]!=null)?D[bind]:50;
      inp='<input type="range" min="0" max="100" value="'+_v+'"'+(bind?(' oninput="setB(\''+bind+'\',this.value)"'):'')+'>';}
    else if(t==='a')inp='<textarea id="'+id+'"'+oi+'>'+((bind&&D[bind]!=null)?D[bind]:'')+'</textarea>';
    else if(t==='d')inp=fechaHtml(id,bind);
    else if(t.startsWith('sel')){
      let o=[];
      if(t==='sel-font')o=FONTS.map(f=>'<option value="'+f[0]+'">'+f[1]+'</option>');
      else if(t==='sel-menu')o=['Prendido','Apagado'].map(x=>'<option>'+x+'</option>');
      else if(t==='sel-idioma'){const _ac=(D.idioma||'Español (México)');o=['Español (México)','Inglés','Portugués','Francés','Alemán','Italiano'].map(x=>'<option'+(x===_ac?' selected':'')+'>'+x+'</option>');}
      else if(t==='sel-user')o=['Otro','Jime','Vale','Aylen','Flor'].map(x=>'<option>'+x+'</option>');
      else if(t==='sel-tipo')o=['Otro','Boda','Cumple XV','InvitameKids','Empresarial'].map(x=>'<option>'+x+'</option>');
      else if(t==='sel-galeria')o=['Slider','Mosaico'].map(x=>'<option>'+x+'</option>');
      else o=['Abajo','Centrado','Arriba'].map(x=>'<option>'+x+'</option>');
      const _sv=(bind&&D[bind]!=null)?String(D[bind]):null;
      if(_sv!=null) o=o.map(function(op){
        const m=op.match(/>([^<]*)</); return (m&&m[1]===_sv)? op.replace('<option','<option selected') : op; });
      if(t==='sel-font') inp='<select id="'+id+'"'+oi+'>'+(/subt[ií]tulos|textos largos/i.test(l)?'<option value=""'+(_sv?'':' selected')+'>Como viene</option>':'')+opcionesFuente(_sv)+'</select>';
      else inp='<select id="'+id+'"'+oi+'>'+o.join('')+'</select>';
    }
    else {let _v=(bind&&D[bind]!=null)?D[bind]:(bind==='n1'?'María':bind==='n2'?'Diego':bind==='kick'?'Nuestra Boda':'');inp='<input type="text" id="'+id+'" value="'+String(_v).replace(/"/g,'&quot;')+'"'+oi+'>';}
    const _h=HINTS[l]?'<div class="hint">'+HINTS[l]+'</div>':'';
    return '<div class="grp"><label>'+(ETIQUETA_VISIBLE[l]||l)+'</label>'+inp+_h+'</div>';
  }
  // Ayudas cortas para las chicas — se muestran debajo del campo
  const HINTS={
    "Habilitar fecha adelante en «confirmaste que asistirás»:":"Al confirmar, el invitado ve «El 29/10/2026 confirmaste que asistirás.» en vez de «Confirmaste que asistirás el 29/10/2026» (que se confundía con la fecha de la fiesta). Las invitaciones nuevas ya lo traen así; esto es para prenderlo en una ya entregada.",
    "Itinerario tipografía del título:":"La letra de «Itinerario». El textito de arriba («El gran día») se cambia en PRINCIPAL → «Tipografía de los subtítulos».",
    "Itinerario color del recuadro:":"El color del cuadro donde van las horas (el blanco).",
    "Itinerario transparencia del recuadro:":"Todo a la izquierda = sin recuadro (las horas quedan sobre el fondo de la sección). Todo a la derecha = recuadro lleno.",
    "Tipografía de los textos largos (párrafos y descripciones):":"La letra de los textos de todas las secciones (la carta, las descripciones, los avisos, la sección libre…). «Como viene» deja la del diseño. Los títulos se cambian con «Tipografía secundaria».",
    "Tipografía de los subtítulos (cursiva arriba de cada título):":"Los textitos chicos arriba de cada título («Dónde & Cuándo», «El gran día», «Te esperamos»…). «Como viene» deja la cursiva del diseño. Si elegís una que no es cursiva, va en mayúsculas chicas y espaciadas.",
    /* ---- TRIVIA: los 14 campos que hasta el 7/9/2026 no hacían nada ------
       Ahora cada uno cambia UN texto de la trivia. Se leen en i/index.html,
       en el bloque "los 14 textos y colores de la pestaña TRIVIA". */
    "Texto sobre título:":"El textito chico que va ARRIBA del título Trivia (ej: ¡Juega con nosotros!).",
    "Texto 'Puntos':":"Cómo se escribe la palabra de los puntos (ej: pts, puntos). Aparece en el marcador, en el resultado y en la tabla.",
    "Texto 'Pregunta':":"La palabra que va antes del número: «Pregunta 1 de 5». Sirve para traducirla.",
    "Texto del campo para ingresar el nombre:":"El texto gris que se ve DENTRO del casillero donde el invitado escribe su nombre (ej: Escribe tu nombre).",
    "Texto tabla de resultados:":"El rótulo que va arriba del puntaje al terminar (ej: Tu puntaje).",
    "Texto botón \"Iniciar Sesión\":":"Lo que dice el botón para entrar a jugar.",
    "Texto \"Hola\" antes del nombre:":"El saludo que aparece antes del nombre del invitado (ej: ¡Hola). El nombre lo agrega la invitación.",
    "Texto botón \"Comenzar trivia\":":"Lo que dice el botón que arranca las preguntas.",
    "Texto botón \"Cerrar sesion\":":"Lo que dice el link para salir y que juegue otra persona en el mismo celular.",
    "Texto \"No sos\" para cerrar sesión:":"La frase al lado de ese link (ej: ¿No eres tú?).",
    "Texto columna \"Nombre\" en tabla de resultados:":"El encabezado de la columna de nombres en la tabla.",
    "Texto \"tabla de posiciones\":":"El rótulo que va arriba de la tabla al terminar (ej: Tabla de posiciones).",
    "Color 1 titulo trivia:":"El color del título Trivia.",
    "Color 2 titulo trivia:":"El color del textito de arriba del título.",
    "IDIOMA de la invitación:":"El idioma con el que SIEMPRE abre la invitación. Por defecto Español (México). Es lo que ve el invitado si no activás nada más.",
    "Detectar el del celular del invitado:":"Si lo activás, la invitación se abre sola en el idioma del celular del invitado (si lo tenemos traducido). Si está apagado, siempre abre en el idioma de arriba.",
    "Mostrar botón para que el invitado elija:":"Si lo activás, aparece un botón "+ICO.globo+" arriba a la izquierda para que el invitado cambie el idioma a mano.",
    "Pagina (minúsculas sin espacios ni símbolos):":"Es la dirección del link (ej: maria-y-diego). Cada pareja tiene que tener una distinta. Sin espacios, sin tildes, sin símbolos.",
    "Protagonista 1:":"Nombre de la primera persona (ej: María). Aparece en la portada.",
    "Protagonista 2:":"Nombre de la segunda persona (ej: Diego).",
    "Foto principal (JPG 2000x1200)":"Foto de fondo de la portada (la primera pantalla). Horizontal y de buena calidad.",
    "Imágen miniatura al compartir":ICO.telefono+" MUY IMPORTANTE: es la foto que se ve cuando mandás el link por WhatsApp. Subí una foto linda y horizontal de la pareja. Si la dejás vacía, se usa la foto de portada.",
    "Titulo al compartir:":"El título que aparece en la vista previa de WhatsApp (ej: María & Diego — Nuestra Boda).",
    "Descripción al compartir:":"El textito que aparece debajo del título en la vista previa de WhatsApp.",
    "Color cuenta regresiva:":"Color de los números y de «Días, Horas, Minutos, Segundos» de la portada. Si no lo tocás, queda el de la colección.",
    "Fecha para Cuenta Regresiva":"Fecha y hora del evento. Con esto se arma la cuenta regresiva de la portada.",
    "Frase principal:":"El texto chiquito arriba de los nombres (ej: Nuestra Boda).",
    "Email para confirmaciones:":"Mail donde le llegan las confirmaciones de asistencia de los invitados.",
    "Número de whatsapp:":"WhatsApp del/de la protagonista 1 (con código de país, ej: 5219991234567). Arma el botón 'Escribir a…'. Dejalo vacío si no querés ese botón.",
    "Número de whatsapp 2:":"WhatsApp del/de la protagonista 2 (con código de país). Arma el segundo botón 'Escribir a…'. Dejalo vacío si no lo usás.",
    "Texto corto botón wsp:":"Texto del primer botón de contacto. Si lo dejás vacío, aparece 'Escribir a (nombre 1)'.",
    "Frase del mensaje de WhatsApp (al tocar el botón):":"Lo que aparece ya escrito en el chat cuando tocan un botón de WhatsApp. {nombre} se cambia por el nombre de la fiesta. Si lo dejás vacío y se confirma por WhatsApp, va: «Hola, confirmo mi asistencia… Nombre del invitado / Número de personas».",
    "Texto corto botón wsp 2:":"Texto del segundo botón de contacto. Si lo dejás vacío, aparece 'Escribir a (nombre 2)'.",
    "Mostrar sección de contacto:":"Prendé para mostrar la sección de contacto (necesita al menos un número de WhatsApp cargado).",
    "Itinerario descripción:":"Escribí UNA LÍNEA por momento, con este formato:  20:00 · Ceremonia | Recibimos a los invitados.  — En cuanto escribas acá, desaparecen los datos de ejemplo. Si preferís una imagen diseñada, subila abajo (reemplaza la lista).",
    "Itinerario imagen":"Si subís una imagen del itinerario, reemplaza la lista de texto. Para volver a la lista, borrá la imagen.",
    "Transparencia recuadros de texto:":"100 = recuadro opaco (blanco lleno). Bajalo para que se vea el fondo detrás de los recuadros de los eventos.",
    "Color de los recuadros de texto:":"El color de los recuadros de Ceremonia / Recepción. Se combina con la transparencia de arriba (en 0 no se ve el recuadro).",
    "Color de los recuadros de personas:":"El color de los recuadros de cada persona. Se combina con la transparencia de arriba.",
    "Bajada sección eventos (arriba del título):":"El textito de arriba del título (ej: Dónde & Cuándo).",
    "Bajada dress code (arriba del título):":"El textito de arriba de 'Dress Code' (ej: Elegante, De gala, Formal).",
    "Bajada galería (arriba del título):":"El textito de arriba del título de la galería (ej: Recuerdos, Momentos).",
    "Fotos de inspiración dress code:":"Pegá los links de las fotos separados por coma. Si lo dejás vacío, NO se muestran fotos de ejemplo (se esconde el botón Ver inspiración).",
    "Contraseña para el evento:":"Si la ponés, la invitación pide esa clave antes de mostrarse. Dejala vacía para que sea pública.",
    "Deshabilitar invitación:":"Prendelo para cerrar la invitación: el invitado ve un aviso de que no está disponible.",
    "WhatsApp del wedding planner (pie de la invitación):":"Para las invitaciones de WEDDING PLANNERS: con un número acá (con clave de país, ej. 5219991234567), el pie ya no dice Invítame — dice sólo «¿Quieres una invitación como esta? Ingresa aquí» y abre el WhatsApp del planner. Vacío = el pie de Invítame de siempre.",
    "Bloquear acceso a la invitación a personas sin pase:":"Prendelo para que la invitación SÓLO se abra con el link personal de cada invitado (su pase). El link general, un pase que los novios borraron o uno inventado muestran «Esta invitación es personal». Sirve para control de acceso: si alguien avisa que no va y le borran el pase, ya no la puede ver.",
    "Deshabilitar publicidad de invitame:":"Prendelo para que NO aparezca el pie de Invítame (logo, «Invitación creada con Invítame» y el link «Ingresa aquí»). Usalo si el cliente lo pide.",
    "ES DEMO ?:":"Prendelo en las invitaciones de muestra: aparece un cartel arriba avisando que es un ejemplo.",
    "Estilo de la galería de fotos:":"Slider = una foto a la vez con flechas. Mosaico = todas en grilla.",
    "Frase de la galería (debajo del título):":"Un texto corto debajo del título principal. Es opcional: vacío = no aparece.",
    "Titulo para fotos y menú:":"El título grande de la sección de fotos. También es el nombre que se ve en el menú.",
    "Bloquear control de accesos QR y mesas:":"Prendelo para que el escáner de puerta NO pueda cargar este evento.",
    "Imagen del logo - 150px ancho / 50px alto":"Si la subís, aparece en el pie de la invitación.",
    "Datos de hoteles recomendados:":"UNA LÍNEA por hotel, con este formato:  Hotel Los Robles | A 5 min del salón · desde $8.000 | https://link-de-reserva.com  — El link es opcional (si no lo ponés, busca el nombre en Google). En cuanto escribas acá, desaparecen los hoteles de ejemplo.",
    "Descripción hotel:":"El textito que va arriba del botón 'Ver hoteles'.",
    "Dresscode Texto:":"El texto que explica el código de vestimenta. Reemplaza el de ejemplo.",
    "Dresscode Imagen (aprox JPG 250x250)":"Si subís una imagen, reemplaza los dibujitos del traje y el vestido.",
    "vestimenta titulo 2:":"Opcional: un SEGUNDO bloque de dress code (ej: 'Para la fiesta'). Se muestra solo si lo llenás.",
    "Dresscode Texto 2:":"El texto del segundo bloque de dress code.",
    "Pedido especial del cliente:":ICO.papel+" Lo que el cliente escribió en el formulario. Es SOLO para ustedes: no se publica en la invitación. Se carga solo cuando traés una solicitud desde el botón Solicitudes.",
    "Clave del panel de los novios:":ICO.llave+" Con esto los novios entran a mi-panel.html y ven SOLO su lista de invitados y quién confirmó. No pueden tocar el diseño ni ver otros clientes. Si la dejás vacía, al tocar «Guardar y publicar» se crea sola (nombre + 4 números) y aparece arriba, en la caja de entrega. Podés cambiarla ANTES de entregar; después no, porque los novios perderían lo que cargaron en su panel.",
    "Fondo sección frase larga":ICO.imagen+" Es una franja, no una pantalla entera: se ve una tira horizontal de la foto. Cargá una foto APAISADA (horizontal) y con el motivo al centro. Si subís una vertical, se recorta y queda un primerísimo plano.",
    "Habilitar aviso por mail:":ICO.campana+" Apagado por defecto. Las confirmaciones SIEMPRE se guardan y se ven en la pestaña INVITADOS: esto es solo un extra. Prendelo únicamente si el cliente PIDE que le llegue un mail cada vez que alguien confirma. Cada mail que se manda le cuesta plata a Invítame, así que no lo dejes prendido \"por las dudas\".",
    "Email para confirmaciones:":ICO.sobre+" A dónde va ese aviso. Solo se usa si arriba prendiste \"Habilitar aviso por mail\". Si está apagado o este campo vacío, no se manda nada — las confirmaciones se siguen viendo en la pestaña INVITADOS igual.",
    "TÍTULO DEL CORREO:":"El asunto del mail que te llega (ej: Confirmación de asistencia). Se le agrega el nombre del invitado.",
    "Frase para sección confirmación:":"El textito que ve el invitado arriba del formulario de confirmación."
  };
  /* ⚠️⚠️ LA TABLA DE CLAVES (BIND) SE MUDÓ A  /admin/0-claves.js  (7/9/2026)
     Creció de 54 a 157 entradas y este archivo ya no entraba en el límite
     de subida. Se declara allá, se lee acá con el nombre pelado (igual que D).
     ⚠️ Todo campo nuevo del panel se anota en 0-claves.js el mismo día. */

  function mejorasHtml(){
    /* ORDEN pedido por Jazmín: nombre de plantilla → número de orden → usuario asignado → protagonistas */
    var _usuarios=['Otro','Jime','Vale','Aylen','Flor'];
    /* Sin ?e= en el link no se está editando ninguna invitación: es una NUEVA, y
       lo que se ve en la vista previa es la boda de ejemplo. Sin este cartel más
       de uno creyó que estaba editando algo real. */
    var _nueva = !new URLSearchParams(location.search).get('e');
    return '<div class="mejoras">'+
      (_nueva ? '<div style="background:#fff3cd;border:1px solid #ffe08a;border-radius:10px;padding:9px 11px;margin-bottom:10px;font-size:12.5px;color:#7a5c00;line-height:1.45">'+
        '<b>Invitación NUEVA.</b> Todo lo que ves a la derecha son los datos de ejemplo (María &amp; Diego). '+
        'Cambiá los nombres, la fecha, la dirección del link y las fotos antes de publicar.</div>' : '')+
      '<div class="h">'+ICO.destello+' Empezá por acá</div>'+
      /* "Nombre de esta plantilla" sacado a pedido de Jazmín (estaba DOS veces y no
         aporta nada a quien arma la invitación). El valor sigue existiendo en D.tpl
         para uso interno: lo fija la plantilla base que se elige más abajo. */
      '<div class="two"><div class="grp"><label>Número de orden para seguimiento</label><input type="text" value="'+String(D.orden||'').replace(/"/g,'&quot;')+'" oninput="setB(\'orden\',this.value)" placeholder="Ej: 128"></div>'+
      '<div class="grp"><label>Usuario asignado</label><select onchange="setB(\'c_usuario-asignado\',this.value)">'+_usuarios.map(function(u){return '<option'+((D['c_usuario-asignado']===u)?' selected':'')+'>'+u+'</option>';}).join('')+'</select></div></div>'+
      '<div class="two"><div class="grp"><label>Protagonista 1 (nombre)</label><input type="text" value="'+String(D.n1||'').replace(/"/g,'&quot;')+'" oninput="setB(\'n1\',this.value)" placeholder="María"></div>'+
      '<div class="grp"><label>Protagonista 2 (nombre)</label><input type="text" value="'+String(D.n2||'').replace(/"/g,'&quot;')+'" oninput="setB(\'n2\',this.value)" placeholder="Diego"></div></div>'+
      '<div class="grp"><label>Dirección del evento (la clave del link) — minúsculas, sin espacios</label><input type="text" value="'+D.slug+'" oninput="D.slug=this.value.toLowerCase().replace(/[^a-z0-9-]+/g,\'-\');window.__chkSlug&&window.__chkSlug(this)" placeholder="maria-y-diego"><div class="hint">Link: invitameok.net/i/?e='+D.slug+'&g=TOKEN</div><div class="hint slug-rep" style="color:#b3261e;font-weight:700"></div></div>'+
      (D.ver && D.ver!==VERSION
        ? '<div class="grp" style="background:#fff6e5;border:1px solid #f0d9a8;border-radius:10px;padding:12px">'
          +'<label style="color:#8a6d3b">Esta invitación usa el diseño del '+D.ver+'</label>'
          +'<div class="hint" style="margin:4px 0 8px">Se mantiene tal cual la entregaste. Los cambios que hacemos en la plataforma NO la tocan.</div>'
          +'<button class="addbtn" onclick="actualizarVersion()">'+ICO.actualizar+' Actualizar al diseño más nuevo</button></div>'
        : '')+
      '<div class="grp"><label>Orden de las secciones</label><button class="addbtn" onclick="verOrden()">'+ICO.ordenar+' Reordenar secciones</button></div>'+
      /* «Plantilla base» (Rústica, Uva, Blanco…) sacada a pedido de Jazmín, 29/9/2026:
         repetía la paleta de la invitación, que está en su propio bloque. */
      '<div class="two"><div class="grp"><label>Tipografía de los nombres</label><select id="mf-nfont" onchange="setB(\'nfont\',this.value)">'+opcionesFuente(D.nfont)+'</select></div>'+
      /* el select ahora muestra lo que está guardado (antes volvía siempre a "apilados") */
      '<div class="grp"><label>Disposición nombres</label><select onchange="setB(\'layout\',this.value)">'+
      '<option value="apilados"'+((D.layout!=='juntos')?' selected':'')+'>Uno debajo del otro</option>'+
      '<option value="juntos"'+((D.layout==='juntos')?' selected':'')+'>Juntos (misma línea)</option>'+
      '<option value="tres"'+((D.layout==='tres')?' selected':'')+'>Uno arriba, «&» solo al medio, otro abajo</option>'+
      '</select><div class="hint">Con nombres largos, "juntos" achica la letra para que entren en una sola línea.</div>'+
      '<label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-weight:500"><input type="checkbox" '+(D.nmayus?'checked':'')+' onchange="setB(\'nmayus\',this.checked)"> Nombres en MAYÚSCULAS</label></div></div>'+
      '<div class="two"><div class="grp"><label>Color nombres</label><input type="color" value="'+(/^#[0-9a-f]{6}$/i.test(D.ncolor||'')?D.ncolor:'#fbf7ef')+'" oninput="setB(\'ncolor\',this.value)"></div>'+
      '<div class="grp"><label>Tamaño nombres</label><input type="range" min="20" max="90" value="'+(parseInt(D.nsize,10)||52)+'" oninput="setB(\'nsize\',this.value)"></div></div>'+
      /* ★ 18/11/2026 (Jazmín, monse-y-diego: «se puso toda la invitación violeta»). El
         COLOR PRINCIPAL (botones, íconos, bandas) venía de la invitación copiada y no
         había dónde verlo ni sacarlo. Con colección, manda la colección; sin
         colección, manda éste; vacío, el de la paleta. */
      '<div class="grp"><label>Color principal (botones, íconos y bandas)</label><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'+
        '<input type="color" id="f-color-principal" value="'+(/^#[0-9a-f]{6}$/i.test(D.color||'')?D.color:'#3d4426')+'" oninput="setB(\'color\',this.value)">'+
        '<button type="button" class="addbtn gh" style="padding:5px 10px;font-size:12px" onclick="D.color=\'\';this.nextElementSibling.textContent=\'Sin color propio: va el de la paleta.\';render();">Quitar color (va el de la paleta)</button>'+
        '<span class="hint" style="margin:0">'+(D.color?'Tiene color propio: '+D.color+'.':'Sin color propio: va el de la paleta.')+'</span></div>'+
        '<div class="hint">Si la invitación tiene colección, manda la colección. Sin colección, manda este color.</div></div>'+
      '<div class="grp"><label>Foto de portada</label><select onchange="setB(\'cover\',this.value)"><option value="https://images.unsplash.com/photo-1519741497674-611481863552?w=1000&q=80">Campo</option><option value="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1000&q=80">Elegante</option><option value="https://images.unsplash.com/photo-1502635385003-ee1e6a1a742d?w=1000&q=80">Rosas</option></select><div class="file" style="margin-top:6px" id="coverbtn" onclick="document.getElementById(\'coverfile\').click()">'+ICO.subir+' Subir tu propia foto</div><div class="hint">Medida: 1080 × 1920 px (vertical, como la pantalla del celular). Las caras, en el centro: es lo que queda siempre a la vista.</div><input type="file" id="coverfile" accept="image/*" style="display:none" onchange="subirFoto(this,\'cover\')"></div>'+
      '<div class="grp"><label>Acomodá la foto — arrastrala para centrar</label>'+
      '<div id="imgedit" class="imgedit" onmousedown="edStart(event)" ontouchstart="edStart(event)"><span class="edtag">Arrastrá para mover</span></div>'+
      '<div class="zoomrow"><span>Zoom</span><input type="range" min="100" max="260" value="'+D.cz+'" oninput="setB(\'cz\',this.value)"></div></div>'+'<div class="grp"><label>Video de portada (opcional) — se reproduce al abrir</label>'+'<div class="file" id="vidbtn" onclick="document.getElementById(\'coverviddile\').click()">'+ICO.subir+' Subir video (.mp4)</div>'+'<input type="file" id="coverviddile" accept="video/*" style="display:none" onchange="subirVideo(this)">'+'<input type="text" value="'+(D.coverVideo||'')+'" oninput="setB(\'coverVideo\',this.value)" placeholder="…o pegá el link del video (.mp4)" style="margin-top:6px">'+'<div class="hint">Si tu Cloudinary no reproduce el video subido, pegá acá un link .mp4.</div>'+'<div class="aviso">'+ICO.alerta+' Dejá este campo <b>vacío</b> si no vas a poner video (queda solo la foto). <b>No dejes el video de ejemplo (la flor)</b>: subí el de la pareja o borralo.</div></div>'+'</div>';
  }

/* ★ 11/12 (Jazmín): mientras se escribe la «Dirección del evento», avisa si ya existe
   otra invitación con esa dirección (la de la invitación abierta no cuenta). */
window.__chkSlug=function(inp){
  clearTimeout(window.__chkSlugT);
  var box=inp&&inp.parentNode&&inp.parentNode.querySelector('.slug-rep'); if(!box) return;
  box.textContent='';
  window.__chkSlugT=setTimeout(async function(){
    try{
      var v=(D.slug||'').trim(), ab=(new URLSearchParams(location.search).get('e')||'').trim();
      if(!v||v===ab||!window.INV||!INV.ok) return;
      var o=await INV.getEvento(v);
      if(o&&(D.slug||'').trim()===v) box.textContent='⚠️ Ya existe otra invitación con esta dirección ('+([o.n1,o.n2].filter(Boolean).join(' y ')||v)+'). Elegí otra o se pisa.';
    }catch(e){}
  },600);
};
