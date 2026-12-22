<?php
/**
 * Invitame — render dinamico de la portada para vista previa (WhatsApp/Facebook/etc).
 * Lee el evento desde Firestore por el parametro ?e=slug y arma los meta tags
 * Open Graph con la imagen, nombres y frase de ESA pareja.
 * Si algo falla, cae en los valores por defecto que ya trae index.html (nunca rompe).
 */

$IV_T0 = microtime(true); $IV_TIEMPOS = array();
function iv_marca($k, $t0, $extra = '') { global $IV_TIEMPOS; $IV_TIEMPOS[] = $k . ';dur=' . round((microtime(true) - $t0) * 1000) . ($extra !== '' ? ';desc="' . $extra . '"' : ''); }
$SITE = 'https://invitameok.net';
$PROJECT = 'invitame-9b51f';
// Versión base: la que estaba viva cuando arrancó el versionado.
$BASE_VER = '2026-09-14';

/* ===== LOS SOBRES QUE SON VIDEO ===============================================
   ⚠️ ESTA LISTA ESTÁ DUPLICADA A PROPÓSITO. La original vive en
   /sobres/catalogo.js (los que tienen `video`). Acá hace falta otra vez porque
   el servidor tiene que saber ANTES de mandar el HTML si este sobre es un
   video, y no puede leer un archivo .js.

   SI SE AGREGA UN SOBRE CON VIDEO AL CATÁLOGO, HAY QUE SUMARLO ACÁ TAMBIÉN.
   ============================================================================ */
$SOBRES_VIDEO = array(
  'lacre'         => array('poster' => '/sobres/sobre-lacre-poster.jpg',   'carta' => false),
  'flores'        => array('poster' => '/sobres/sobre-flores-poster.jpg',  'carta' => false),
  'lazo'          => array('poster' => '/sobres/sobre-lazo-poster.jpg',    'carta' => false),
  'toscana'       => array('poster' => '/sobres/sobre-toscana-poster.jpg', 'carta' => false),
  'carta-toscana' => array('poster' => '/sobres/carta-toscana-poster.jpg', 'carta' => true)
);

/* ===== LAS TABLAS QUE MANDAN ==================================================
   Se leen ACÁ ARRIBA, antes de hablar con Firestore, porque de ellas sale la
   lista de campos que hay que pedirle. Así, sumar una paleta, un tamaño o un
   elemento a apagar NO obliga a tocar este archivo.
   ============================================================================ */
$DEMO_APAGAR = array();
$DEMO_CAMPOS = array();
$tablaDemo = __DIR__ . '/sin-demo.php';
if (is_file($tablaDemo)) {
  include $tablaDemo;
  foreach ($DEMO_APAGAR as $claves) {
    foreach ($claves as $k) { $DEMO_CAMPOS[$k] = true; }
  }
  $DEMO_CAMPOS = array_keys($DEMO_CAMPOS);
}

$PALETAS = array(); $TAMANOS = array();
$tablaPaletas = __DIR__ . '/paletas.php';
if (is_file($tablaPaletas)) { include $tablaPaletas; }

// slug seguro
$slug = isset($_GET['e']) ? strtolower($_GET['e']) : '';
$slug = preg_replace('/[^a-z0-9\-]/', '', $slug);

$img = ''; $title = ''; $desc = ''; $kick = ''; $ver = ''; $sobre = '';
$coverReal = ''; $idioma = ''; $paleta = ''; $nom1 = ''; $nom2 = ''; $fechaEv = '';
$estado = ''; $revision = ''; $bloqueoSinPase = false;

$campos = array(); $tamElegidos = array(); $leyoEvento = false;

if ($slug !== '') {
  $url = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT .
         '/databases/(default)/documents/inv_eventos/' . rawurlencode($slug);
  /* ★ 9/11/2026 (Maki y Jazmín: «están tardando en cargar»). Si la base tarda,
     antes se esperaban hasta 4 s, se reintentaba con hasta 7 s más, y recién
     ahí salía la página: 8 a 18 s medidos desde Argentina. Ahora se espera
     menos y, si no contesta a tiempo, sale con la ÚLTIMA COPIA BUENA de esta
     invitación (se guarda en el servidor cada vez que la base contesta bien).
     Nunca sale la boda de ejemplo: sin copia, se reintenta como antes. */
  $ivCopia = rtrim(sys_get_temp_dir(), '/') . '/invitame-ev-' . md5($slug) . '.json';
  $ivT = microtime(true);
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 2,
    CURLOPT_TIMEOUT_MS     => (is_file($ivCopia) ? 2500 : 4000),
    CURLOPT_SSL_VERIFYPEER => true,
  ]);
  $res  = curl_exec($ch);
  $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $ivI = curl_getinfo($ch);
  curl_close($ch);
  iv_marca('fs', $ivT, $code . ' dns' . round($ivI['namelookup_time'] * 1000) . ' con' . round($ivI['connect_time'] * 1000) . ' tls' . round($ivI['appconnect_time'] * 1000));
  /* ★ 2/11/2026 (Jazmín, citlalli-y-hedwin-jesus: «la invitación se puso con
     el nombre de otros novios… duró media hora»). Si la base no contesta a
     tiempo, la página salía con la boda de EJEMPLO (María & Diego, «Familia
     Gómez»…). Se reintenta una vez con más paciencia antes de rendirse. */
  if ($res && $code == 200) {
    @file_put_contents($ivCopia, $res, LOCK_EX);
  } elseif (($code == 0 || $code == 429 || $code >= 500) && is_file($ivCopia)) {
    $ivC = @file_get_contents($ivCopia);
    if ($ivC !== false && $ivC !== '') { $res = $ivC; $code = 200; iv_marca('copia', $ivT, 'ultima copia buena'); }
  }
  if (!($res && $code == 200) && ($code == 0 || $code == 429 || $code >= 500)) {
    usleep(300000);
    $ivT = microtime(true);
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 7, CURLOPT_SSL_VERIFYPEER => true]);
    $res  = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    iv_marca('fs2', $ivT, (string)$code);
  }

  if ($res && $code == 200) {
    $data = json_decode($res, true);
    $f = isset($data['fields']) ? $data['fields'] : [];
    $sv = function ($k) use ($f) { return isset($f[$k]['stringValue']) ? trim($f[$k]['stringValue']) : ''; };

    /* ★ 13/11/2026 — EL LINK CAMBIÓ («Cambiar link» del panel). La invitación se
       mudó a otro nombre: el link viejo (y el de cada pase, con su &g=) lleva
       solo al nuevo, con todo lo demás del link igual. */
    $mudadaA = preg_replace('/[^a-z0-9\-]/', '', strtolower($sv('mudadaA')));
    if ($mudadaA !== '' && $mudadaA !== $slug) {
      $q = $_GET; $q['e'] = $mudadaA;
      header('Cache-Control: no-store');
      header('Location: /i/?' . http_build_query($q), true, 302);
      exit;
    }

    // Devuelve el primer valor no vacío de una lista de claves.
    $firstOf = function ($keys) use ($sv) {
      foreach ($keys as $k) {
        $v = $sv($k);
        if ($v !== '') return $v;
      }
      return '';
    };

    // 1) imagen: primero la "miniatura al compartir", si no, la portada (cover)
    $img = $firstOf(array(
      'img_c_imagen-miniatura-al-compartir',
      'img_f-im-gen-miniatura-al-compartir',
      'img_c_im-gen-miniatura-al-compartir',
      'img_f-imagen-miniatura-al-compartir'
    ));
    $coverReal = $sv('cover');
    /* ★ 28/10/2026 (Jazmín, «mia»): con «Portada sin foto» prendida, LA PORTADA
       es ese fondo, no la foto de `cover` (que suele ser la de la muestra). Lo
       usan el primer cuadro y la miniatura al compartir cuando no hay una propia. */
    $fxF = isset($f['fx']['mapValue']['fields']) ? $f['fx']['mapValue']['fields'] : array();
    $psfF = isset($fxF['portadaSinFoto']['mapValue']['fields']) ? $fxF['portadaSinFoto']['mapValue']['fields'] : array();
    $psfFondo = isset($psfF['fondo']['stringValue']) ? trim($psfF['fondo']['stringValue']) : '';
    if ($psfFondo === 'propio') {
      $fo = isset($fxF['fondo']['mapValue']['fields']) ? $fxF['fondo']['mapValue']['fields'] : array();
      $foT = isset($fo['tipo']['stringValue']) ? $fo['tipo']['stringValue'] : '';
      $foU = isset($fo['url']['stringValue']) ? trim($fo['url']['stringValue']) : '';
      $foP = isset($fo['poster']['stringValue']) ? trim($fo['poster']['stringValue']) : '';
      $psfFondo = ($foT === 'imagen' && $foU !== '') ? $foU : ($foP !== '' ? $foP : (strpos($foU, '/video/upload/') === false ? $foU : ''));
    }
    if ($psfFondo !== '' && preg_match('~^https://[A-Za-z0-9.-]+/[^\s"\'<>()\\\\]*$~', $psfFondo)) $coverReal = $psfFondo;
    /* ★ 6/10/2026 — SEGURIDAD (auditoría antes de vender). La portada se escribe
       adentro de un <style> y de los meta tags. Llega de la base, y la base la
       puede llenar el formulario público (solicitud-crear.php): con un texto como
       `</style><script>…` se ejecutaba código en la página que abre Jazmín, con
       su sesión. Ahora sólo pasa una dirección https limpia, sin < > ( ) comillas,
       espacios ni barras invertidas. Cualquier otra cosa se descarta. */
    if ($coverReal !== '' && !preg_match('~^https://[A-Za-z0-9.-]+/[^\s"\'<>()\\\\]*$~', $coverReal)) $coverReal = '';
    if ($img === '') $img = $coverReal;

    // 2) titulo al compartir, o los nombres de la pareja
    $title = $firstOf(array('c_titulo-al-compartir'));
    if ($title !== '') $titleEsPropio = true;
    if ($title === '') {
      $n1 = $sv('n1'); $n2 = $sv('n2');
      if ($n1 !== '' || $n2 !== '') $title = trim($n1 . ($n1 && $n2 ? ' & ' : '') . $n2);
    }

    // 3) descripcion al compartir, o la frase del evento
    $desc = $firstOf(array('c_descripcion-al-compartir', 'c_descripci-n-al-compartir', 'frase'));

    $kick   = $sv('kick');
    $nom1   = $sv('n1'); $nom2 = $sv('n2');   /* 27/10: para no mostrar «María & Diego» al cargar */
    $fechaEv = $sv('fecha');                  /* 6/11: la raspadita no muestra el 28 de noviembre de ejemplo */
    $ver    = $sv('ver');
    $idioma = $sv('idioma');
    $paleta = strtolower($sv('paleta'));

    // ¿ya se puede ver? Ver el bloque grande más abajo. Sin campo = sí.
    $estado   = $sv('estado');
    /* ★ 30/10/2026 (Jazmín): «Bloquear acceso a la invitación a personas sin pase» */
    $bq = isset($f['c_bloquear-acceso-sin-pase']) ? $f['c_bloquear-acceso-sin-pase'] : null;
    $bloqueoSinPase = $bq && ((isset($bq['booleanValue']) && $bq['booleanValue'] === true) ||
                     (isset($bq['stringValue']) && in_array(strtolower(trim($bq['stringValue'])), array('true','1','si','sí'), true)));
    $revision = $sv('revision');

    // QUÉ SOBRE ES. Vive anidado: fx → sobre → modelo.
    if (isset($f['fx']['mapValue']['fields']['sobre']['mapValue']['fields']['modelo']['stringValue'])) {
      $sobre = trim($f['fx']['mapValue']['fields']['sobre']['mapValue']['fields']['modelo']['stringValue']);
    }
    /* ★ 22/10: el tipo también (sólo «carta» usa el sobre del catálogo) */
    $sobreTipo = isset($f['fx']['mapValue']['fields']['sobre']['mapValue']['fields']['tipo']['stringValue'])
      ? trim($f['fx']['mapValue']['fields']['sobre']['mapValue']['fields']['tipo']['stringValue']) : '';

    // los campos que tapan los datos de ejemplo (la lista sale de la tabla)
    foreach ($DEMO_CAMPOS as $k) { $campos[$k] = $sv($k); }

    // los tamaños que haya elegido: campo `tam_<clave>`
    foreach ($TAMANOS as $k => $cfg) {
      $v = $sv('tam_' . $k);
      if ($v !== '' && is_numeric($v)) {
        $n = (float)$v;
        if ($n >= $cfg[2] && $n <= $cfg[3]) $tamElegidos[$k] = $n;
      }
    }

    $leyoEvento = true;
  }
}

/* ===== EL PROBADOR (23/11/2026) ===============================================
   Maki: «un generador para que el cliente vea su muestra con una imagen de
   ellos, sus nombres y su fecha». /probar.html arma el link con `&pr=` (los
   datos del cliente en base64). Acá se ponen en la portada desde el servidor
   —también la miniatura al compartir por WhatsApp— y se carga
   /efectos/probador.js, que los pone en el evento y suma el corazón para
   raspar con su mensaje y el botón «Compártela con tu novio».
   ⚠️ SÓLO EN LAS MUESTRAS (fx.muestra.venta). En la invitación de un cliente
      el `&pr=` no hace nada: nadie le puede poner otra foto a una boda real.
   ⚠️ No se guarda NADA en la invitación: los datos viven sólo en el link.
   ============================================================================ */
$probar = null;
if ($leyoEvento && isset($_GET['pr']) && is_string($_GET['pr']) && strlen($_GET['pr']) < 2500) {
  $esMuestra = isset($fxF['muestra']['mapValue']['fields']['venta']['booleanValue'])
            && $fxF['muestra']['mapValue']['fields']['venta']['booleanValue'] === true;
  $crudo = base64_decode(strtr($_GET['pr'], '-_', '+/'), true);
  $j = $crudo !== false ? json_decode($crudo, true) : null;
  if ($esMuestra && is_array($j)) {
    $limpio = function ($v, $max) {
      $s = trim(preg_replace('/\s+/u', ' ', strip_tags((string)$v)));
      return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
    };
    $pa = $limpio($j['a'] ?? '', 40); $pb = $limpio($j['b'] ?? '', 40);
    $pf = (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($j['f'] ?? ''))) ? $j['f'] : '';
    $pc = (string)($j['c'] ?? '');
    $pc = preg_match('~^(v\d+/)?invitame/probador/[A-Za-z0-9_\-]+\.(jpg|jpeg|png|webp)$~', $pc)
        ? 'https://res.cloudinary.com/oc8cgqt4/image/upload/' . $pc : '';
    $pt = preg_replace('/[^a-z]/', '', strtolower((string)($j['t'] ?? '')));
    if ($pa !== '') {
      $probar = array('slug' => $slug, 'n1' => $pa, 'n2' => $pb, 'fecha' => $pf, 'foto' => $pc,
                      'msj' => $limpio($j['m'] ?? '', 220), 'tipo' => $pt);
      $nom1 = $pa; $nom2 = $pb;
      $title = trim($pa . ($pb !== '' ? ' & ' . $pb : ''));
      $titleEsPropio = true;
      if ($pf !== '') $fechaEv = $pf . (strlen($fechaEv) > 10 ? substr($fechaEv, 10) : 'T18:00');
      if ($pc !== '') { $coverReal = $pc; $img = $pc; }
    }
  }
}

/* ===== ¿ESTA INVITACIÓN YA SE PUEDE VER?  (8/9/2026) =========================

   Desde que la invitación SE CREA SOLA al enviar el formulario, existe un rato
   en el que está armada pero todavía nadie la miró. Este es el portón.

   `estado`, en el documento del evento:
     · vacío o "entregada"  -> se ve. Las invitaciones que ya existían no tienen
                               el campo, así que siguen andando igual que antes.
     · "por-revisar"        -> no se ve: sale i/en-preparacion.php.

   POR QUÉ ESTE CONTROL VA ACÁ Y NO EN EL MOTOR. Tres razones, las tres pesan:
     1. Este archivo YA LEE el evento de Firestore para armar los meta tags al
        compartir. Mirar un campo más sale CERO lecturas.
     2. El motor (i/index.html) está CONGELADO por versión: un control puesto
        ahí no llegaría a las invitaciones ya entregadas hasta subir la versión.
        Por acá, en cambio, pasan TODAS.
     3. Se corta ANTES de mandar una sola línea de la invitación. No es esconder
        con CSS algo que ya viajó: los datos no salen.

   ⚠️ EL LINK DE REVISIÓN NO ES "?rev=1". La dirección de una invitación se
      adivina (son los nombres de la pareja), así que una marca fija no
      protegería nada. Se compara contra `revision`, un código al azar que le
      pone el portero al crearla, y con hash_equals, para que el tiempo de
      respuesta no delate cuántos caracteres acertó quien esté probando.
   ============================================================================ */
/* ===== SÓLO CON PASE (30/10/2026) ==========================================
   Jazmín: «había una opción de BLOQUEAR ACCESO A LA INVITACIÓN A PERSONAS SIN
   PASE. Es importante para los que quieren llevar el control de acceso: por
   ejemplo confirman que no van y se borra su pase, y ya no pueden verla; o por
   seguridad, que nadie la vea sin pase».
   Con la casilla prendida (AVANZADO), la invitación sólo abre con el link
   personal (&g=…) de un invitado que exista y no esté dado de baja. El link
   general, un pase borrado o uno inventado ven un cartel. Se decide ACÁ, en el
   servidor: esconderlo con JavaScript se saltea mirando el código.
   El link de revisión (&rev=…) pasa. La miniatura del panel no trae ?e=, así
   que no pasa por acá; &preview=1 NO es excepción (cualquiera lo agrega). */
$revOk = isset($_GET['rev']) && $revision !== '' && hash_equals($revision, preg_replace('/[^A-Za-z0-9_\-]/', '', (string)$_GET['rev']));
if ($bloqueoSinPase && !$revOk) {
  $tk = isset($_GET['g']) ? preg_replace('/[^A-Za-z0-9]/', '', (string)$_GET['g']) : '';
  $pasa = false;
  if ($tk !== '') {
    $ug = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents/inv_invitados/' . rawurlencode($slug . '__' . $tk);
    $cg = curl_init($ug);
    curl_setopt_array($cg, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 4, CURLOPT_SSL_VERIFYPEER => true]);
    $rg = curl_exec($cg); $hg = curl_getinfo($cg, CURLINFO_HTTP_CODE); curl_close($cg);
    if ($rg && $hg == 200) {
      $dg = json_decode($rg, true); $fg = isset($dg['fields']) ? $dg['fields'] : array();
      $baja = isset($fg['activo']['booleanValue']) && $fg['activo']['booleanValue'] === false;
      $pasa = !$baja;
    } elseif ($hg == 0 || $hg >= 500) {
      $pasa = true;   /* si la base no contesta, no se le cierra la puerta a un invitado de verdad */
    }
  }
  if (!$pasa) { include __DIR__ . '/sin-pase.php'; exit; }
}

if ($estado === 'por-revisar') {
  $pide  = isset($_GET['rev']) ? preg_replace('/[^A-Za-z0-9_\-]/', '', $_GET['rev']) : '';
  $puede = ($pide !== '' && $revision !== '' && hash_equals($revision, $pide));
  if (!$puede) { include __DIR__ . '/en-preparacion.php'; exit; }
}

/* ===== FORMATO «LIBRO» (19/11/2026) ==========================================
   Opt-in: sólo si el evento tiene fx.libro.on === true (lo prende el panel,
   pestaña LIBRO). Va DESPUÉS de los portones de arriba, así respeta «por
   revisar» y «sólo con pase». Las invitaciones sin la marca no cambian nada. */
if ($leyoEvento && isset($data['fields']['fx']['mapValue']['fields']['libro']['mapValue']['fields']['on']['booleanValue'])
    && $data['fields']['fx']['mapValue']['fields']['libro']['mapValue']['fields']['on']['booleanValue'] === true) {
  include __DIR__ . '/libro.php';
  exit;
}

/* Para poder PROBAR una paleta o un tamaño sin guardarlos:
   ?paleta=olivo   ?tam_titulo=40                                            */
if (isset($_GET['paleta']) && $_GET['paleta'] !== '') {
  $paleta = strtolower(preg_replace('/[^a-z0-9\-]/i', '', $_GET['paleta']));
}
foreach ($TAMANOS as $k => $cfg) {
  if (isset($_GET['tam_' . $k]) && is_numeric($_GET['tam_' . $k])) {
    $n = (float)$_GET['tam_' . $k];
    if ($n >= $cfg[2] && $n <= $cfg[3]) $tamElegidos[$k] = $n;
  }
}

// ===== VERSIONADO =====
if (isset($_GET['ver']) && $_GET['ver'] !== '') { $ver = $_GET['ver']; }
if ($ver === '') { $ver = $BASE_VER; }
$ver = preg_replace('/[^a-zA-Z0-9._-]/', '', (string)$ver);

$tpl = false;
if ($ver === 'viva') { $tpl = @file_get_contents(dirname(__DIR__) . '/prueba/index.html'); }
if ($tpl === false && $ver !== '') {
  $ruta = __DIR__ . '/v/' . $ver . '/index.html';
  if (is_file($ruta)) { $tpl = @file_get_contents($ruta); }
}
if ($tpl === false) { $tpl = @file_get_contents(__DIR__ . '/index.html'); }
if ($tpl === false) { http_response_code(500); echo 'Error'; exit; }


/* ===== LO QUE SE VE ANTES DE QUE CORRA UN SOLO SCRIPT =========================

   ⚠️⚠️ ACÁ ESTÁN LOS SEIS BUGS MÁS FEOS QUE TUVO LA PLATAFORMA. LEER ANTES DE TOCAR.

   EL PATRÓN: el `index.html` trae valores POR DEFECTO escritos a mano y el
   encuadre lo pone un `<script defer>`. Todo eso llega DESPUÉS del primer
   pintado, y en ese hueco el invitado ve cosas que no son suyas.

   ⚠️ LA REGLA: si algo se ve mal SÓLO EL PRIMER SEGUNDO y "se acomoda" al
   recargar, NO se arregla en un módulo de /efectos/. Se arregla acá.

   ⚠️ Y PARA ENCONTRARLOS HAY QUE PROBAR CON RED LENTA Y CACHÉ VACÍA.

   BUG 1 — EL SOBRE ROTO. Antes de cargar el video se veía OTRO sobre a
   pantalla completa. Se arregló mal tres veces: se culpó a Safari (pasaba en
   todos lados); se arregló en un `defer` que además apuntaba a una clase que
   agrega el JS; y se escribió `#e-back` cuando son CLASES. Adentro de `#env`
   conviven CUATRO sobres superpuestos: `.triflap`+`#tri-glow`+`#tri-seal`,
   `#scene`, `.ct-wrap` y `#env-vid`. Y el principal: `#env-vid` nace en
   `display:none`; apagar los otros tres sin encenderlo dejaba todo VACÍO.

   BUG 2 — LA PORTADA DE OTRA INVITACIÓN. `--cover` está escrita a mano en el
   `:root`; el motor la pisa por JS, pero el primer pintado ya pasó.

   BUG 3 — LA PORTADA SALÍA A LO ANCHO UN INSTANTE. El encuadre lo inyectaba un
   módulo diferido. Ahora ese CSS va también acá, con EL MISMO `id`, así el
   módulo lo encuentra puesto y no lo duplica.

   BUG 4 — DECÍA "INGRESÁ". El motor está en voseo y lo traducía un módulo
   diferido. ⚠️ El arreglo falló la primera vez por algo invisible: la
   condición era `preg_match('/m[eé]xico|mx/i',...)` y NUNCA daba verdadero —
   en UTF-8 la `é` son DOS bytes y sin la marca `u` la clase `[eé]` es un
   conjunto de BYTES. Fallaba en silencio. Ahora se busca `xico`, sin regex.

   BUG 5 — LA BODA DE OTRA GENTE ADENTRO. El motor trae una boda inventada y
   sólo la PISA cuando hay dato: con el campo vacío se queda la de ejemplo.
   Unos XV mostraban la ceremonia en la "Basílica de Santa María". Tabla en
   `i/sin-demo.php`.

   BUG 6 — LAS INVITACIONES SE ENTREGABAN SIN LA MITAD DE LAS FUNCIONES. Las
   carpetas congeladas de `i/v/` no tienen la etiqueta que carga
   `/sobres/catalogo.js`, que es el ÚNICO enganche de los módulos. Lo vendido
   salía sin raspadita, sin calendario, sin música y sin los textos plegados.
   No se notaba porque las muestras se miraban en /prueba/, que sí lo tiene.
   ============================================================================ */

$preFirma = '';

/* --- la portada de verdad, desde el primer frame --- */
if ($coverReal !== '') {
  $c = str_replace(array('"', '\\'), '', $coverReal);
  $preFirma .= ':root{--cover:url("' . $c . '")!important}';
}

/* --- el sobre --- */
if ($sobre !== '' && isset($SOBRES_VIDEO[$sobre])) {
  $poster    = $SOBRES_VIDEO[$sobre]['poster'];
  $usaCarta  = $SOBRES_VIDEO[$sobre]['carta'];
  $alto  = 'min(84vh,843px)';
  $ancho = 'calc(' . $alto . ' * 9 / 16)';

  $apagar = '#env .triflap,#env #tri-glow,#env #tri-seal,#env #scene';
  if (!$usaCarta) $apagar .= ',#env .ct-wrap';

  $preFirma .=
    $apagar . '{display:none!important}' .
    '#env::before{content:"";position:absolute;inset:0;z-index:1;' .
    '  background:#efe9e0 url("' . $poster . '") center/cover no-repeat;' .
    '  pointer-events:none}' .
    /* ⚠️ encender el video: nace en display:none. Sin esto queda todo vacío. */
    '#env-vid{display:block!important;position:absolute;inset:0;' .
    '  width:100%;height:100%;object-fit:cover;z-index:2}' .
    '@media (min-width:680px){' .
    '  #env{background:#cfc4b4}' .
    '  #env::before,#env-vid{' .
    '    inset:auto!important;left:50%!important;top:50%!important;' .
    '    transform:translate(-50%,-50%)!important;' .
    '    height:' . $alto . '!important;width:' . $ancho . '!important;' .
    '    max-width:92vw!important;border-radius:30px;' .
    '    box-shadow:0 32px 74px rgba(40,28,12,.34)}' .
    '}';
}

/* ★ 22/10/2026 — EL SOBRE DEL CATÁLOGO, DESDE EL PRIMER SEGUNDO.
   Medido en renata-y-patricio (WebKit, perfil iPhone 13): los primeros ~3 s se
   veía sólo el color del sobre (el catálogo y el módulo llegan `defer`), y quien
   ya la había abierto veía primero el sobre de la visita anterior (el atajo de
   localStorage: perlas). La tabla de arriba sólo conoce 5 sobres viejos.
   Acá se lee el sobre elegido DIRECTO de /sobres/catalogo.js y se imprime su
   póster ya en el HTML, en la misma lámina `.env-poster` que después usa
   efectos/sobre-catalogo.js (la reutiliza), y se le avisa al módulo cuál es
   (`window.__sobreServidor`) para que no arme el de la visita anterior. */
$sobreCat = null;
/* 14/12 · los sobres nuevos del Taller (sobres/extra-lib.php): van antes que catalogo.js */
require_once __DIR__ . '/../sobres/extra-lib.php';
$SOBRES_EXTRA = sobresExtraLeer();
$extraSobresJs = '<script>window.SOBRES_EXTRA=' . json_encode((object)$SOBRES_EXTRA, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . ';</script>';
if ($sobre !== '' && isset($sobreTipo) && $sobreTipo === 'carta' && !isset($SOBRES_VIDEO[$sobre]) && preg_match('/^[a-z0-9\-]{2,80}$/', $sobre)) {
  $txtCat = @file_get_contents(__DIR__ . '/../sobres/catalogo.js');
  if (isset($SOBRES_EXTRA[$sobre]) && !preg_match('~\n  "' . preg_quote($sobre, '~') . '": \{~', (string)$txtCat)) {
    $xs = $SOBRES_EXTRA[$sobre];
    if (!empty($xs['poster']) && !empty($xs['video'])) $sobreCat = array('poster' => (string)$xs['poster'], 'color' => (string)($xs['color'] ?? ''));
  } else
  if ($txtCat !== false && preg_match('~\n  "' . preg_quote($sobre, '~') . '": \{(.*?)\n  \}~s', $txtCat, $mc)) {
    $blq = $mc[1];
    $pst = preg_match('~\n\s*poster:\s*"((?:https?://|/)[^"\s<>()\x5c]+)"~', $blq, $mp) ? $mp[1] : '';
    $col = preg_match('~\n\s*color:\s*"(#[0-9A-Fa-f]{3,8})"~', $blq, $mk) ? $mk[1] : '';
    $vid = preg_match('~\n\s*video:\s*"~', $blq) ? true : false;
    if ($pst !== '' && $vid) $sobreCat = array('poster' => $pst, 'color' => $col);
  }
}
if ($sobreCat) {
  $preFirma .=
    ($sobreCat['color'] !== '' ? '#env{background-color:' . $sobreCat['color'] . '}' : '') .
    '#env .env-poster{position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;' .
    '  background-size:contain;background-position:center;background-repeat:no-repeat;visibility:visible!important}' .
    '@media (max-width:679px){#env .env-poster{background-size:cover}}' .
    '#env > *:not(.env-poster){visibility:hidden}' .
    '#env.gone,#env.gone *{visibility:hidden!important;pointer-events:none!important}';
}

$encuadreSobre = ($preFirma !== '')
  ? '<style id="sobre-encuadre-servidor">' . $preFirma . '</style>'
  : '';

/* ===== EL ENCUADRE DE LA COLUMNA, DESDE EL PRIMER FRAME =======================
   Esto existe para que la invitación aparezca YA encuadrada, sin el salto del
   primer cuadro. Es una copia del CSS de `efectos/encuadre-monitor.js`.

   ⚠️⚠️ Y ACÁ SE PAGÓ UN BUG QUE VOLVIÓ TRES VECES (8/9/2026).
   Esta etiqueta lleva el MISMO id que la que pone el módulo, y el módulo
   arranca con `if (document.getElementById('encuadre-monitor')) return;`.
   O sea: **mientras exista esta copia, el CSS del módulo NUNCA se instala.**
   Cuando en el módulo se arregló el iPad, el arreglo no llegaba a ninguna
   parte: acá seguía viviendo la versión vieja, sin el bloque de tablet. Maki lo
   dijo tres veces: «no ocupa toda la pantalla, hasta parece lento de cargar».
   La invitación se quedaba en 474 px de 834 —el 57%— con las franjas grises al
   costado, que es exactamente lo que parece una página a medio cargar.

   ★ SI SE TOCA EL CSS DEL MÓDULO, SE TOCA ACÁ. Son el mismo CSS. Y el bloque
     de tablet va SIEMPRE ÚLTIMO: deshace, con la misma especificidad, lo que
     puso el bloque de escritorio y lo que pone el @media de 680 del motor.
   ============================================================================ */
$encuadreColumna =
  '<style id="encuadre-monitor">' .
  '#inv-lienzo,#inv-tinte,#inv-vinieta{display:none}' .
  '@media (min-width:680px){' .
  '  #inv-lienzo{display:block;position:fixed;inset:0;z-index:-3;' .
  '    background-size:cover;background-position:center;' .
  '    filter:blur(36px) saturate(1.05) brightness(.80);transform:scale(1.14)}' .
  '  #inv-tinte{display:block;position:fixed;inset:0;z-index:-2;' .
  '    pointer-events:none;background:var(--verde,#4a4436);opacity:.22}' .
  '  #inv-vinieta{display:block;position:fixed;inset:0;z-index:-1;pointer-events:none;' .
  '    background:radial-gradient(115% 78% at 50% 42%,rgba(0,0,0,0) 26%,' .
  '    rgba(0,0,0,.26) 70%, rgba(0,0,0,.50) 100%)}' .
  '  html{background:var(--muted,#cfc4b4)}' .
  '  .frame{max-width:var(--inv-col,474px);margin-left:auto;margin-right:auto;' .
  '    overflow:hidden;' .
  '    box-shadow:0 2px 6px rgba(20,14,6,.10),' .
  '               0 18px 40px rgba(20,14,6,.24),' .
  '               0 54px 110px rgba(20,14,6,.34);' .
  '    outline:1px solid rgba(255,255,255,.20);outline-offset:-1px}' .
  '  .frame img{max-width:100%;height:auto}' .
  '}' .
  /* ---- LA TABLET: un iPad no es una Mac chica --------------------------- */
  '@media (min-width:680px) and (any-pointer: coarse){' .
  '  #inv-lienzo,#inv-tinte,#inv-vinieta{display:none}' .
  '  html{background:var(--lino,#f6f2ea)}' .
  '  .frame{max-width:none;width:100%;margin:0;' .
  '    box-shadow:none;outline:0;border-radius:0}' .
  '  .portada{max-width:none;min-height:100vh;height:auto;margin:0;' .
  '    border-radius:0;box-shadow:none}' .
  '  .footer{max-width:none;min-height:70vh;height:auto;margin:0;' .
  '    border-radius:0;box-shadow:none}' .
  '}' .
  '</style>';

/* ===== APAGAR LA BODA DE EJEMPLO (BUG 5) =====================================
   ⚠️ Sólo si Firestore contestó. Si no leímos el evento no sabemos qué cargó la
   clienta, y apagar a ciegas le borraría la invitación: ante la duda, se
   muestra de más y no de menos.
   ============================================================================ */
$sinDemo = '';
if ($leyoEvento && $DEMO_APAGAR) {
  $aApagar = array();
  foreach ($DEMO_APAGAR as $sel => $claves) {
    $tieneAlgo = false;
    foreach ($claves as $k) {
      if (isset($campos[$k]) && $campos[$k] !== '') { $tieneAlgo = true; break; }
    }
    if (!$tieneAlgo) $aApagar[] = $sel;
  }
  if ($aApagar) {
    $sinDemo = '<style id="sin-demo-servidor">' .
               implode(',', $aApagar) . '{display:none!important}</style>';
  }
}

/* ===== LA PALETA Y LOS TAMAÑOS ===============================================

   Las dos formas de elegir color conviven:

     · PALETA: la clienta elige una de las veinte de `i/paletas.php`. El
       servidor escribe los cuatro colores acá, con `!important`, porque una
       paleta elegida tiene que ganarle a todo — incluso al color suelto que
       hubiera quedado guardado de antes.

     · PERSONALIZADA: `paleta` vacío o "personalizada". No se escribe NADA de
       color, y mandan los selectores sueltos del panel como siempre.

   ⚠️⚠️ POR QUÉ ESTA DIFERENCIA IMPORTA. `!important` en una hoja le gana al
   estilo en línea que escribe el panel. Ya pasó una vez: se le puso
   `!important` a `--verde` para sacar el verde del motor, y eso APAGÓ el
   selector de color principal — tres invitaciones con colores distintos se
   veían las tres iguales, y no se notaba porque se miran de a una.

   Regla: `!important` sólo cuando la clienta eligió explícitamente ESO.

   Los TAMAÑOS son aparte y siempre se escriben como variables: si la clienta
   no eligió ninguno, no se escribe nada y quedan los de la hoja.

   Para probar sin guardar:  ?paleta=olivo   ?tam_titulo=40
   ============================================================================ */
$paletaCss = '';
$reglas = array();

if ($paleta !== '' && $paleta !== 'personalizada' && isset($PALETAS[$paleta])) {
  $p = $PALETAS[$paleta];
  $reglas[] = '--verde:'   . $p[1] . '!important';
  $reglas[] = '--sage:'    . $p[2] . '!important';
  $reglas[] = '--sage-cl:' . $p[3] . '!important';
  $reglas[] = '--muted:'   . $p[4] . '!important';
}
foreach ($tamElegidos as $k => $n) {
  $reglas[] = '--fs-' . $k . ':' . $n . 'px';
}
if ($reglas) {
  $paletaCss = '<style id="paleta-servidor">:root{' . implode(';', $reglas) . '}</style>';
}

/* ===== QUE TODAS LAS INVITACIONES TENGAN TODO (BUG 6) =========================
   `/sobres/catalogo.js` es el único enganche de los módulos. Se agrega acá para
   TODAS, comprobando antes que el HTML no lo traiga ya.

   ⚠️ QUÉ SIGNIFICA PARA EL CONGELADO: el HTML sigue clavado, pero los MÓDULOS
   son los de hoy. Es a propósito: es la única forma de que un arreglo llegue a
   quien ya compró. La contra es que un error nuevo también llega — por eso el
   banco corre contra la invitación de verdad antes de dar nada por bueno.
   ============================================================================ */
/* ⚠️ 20/10/2026: con ?v=<fecha del archivo>. El CDN de Hostinger del sitio de
   prueba se quedó con una copia VIEJA de /sobres/catalogo.js (cacheada 7 días,
   de antes de que el .htaccess dijera no-cache): los sobres nuevos no existían
   para el invitado y el motor caía al sobre de foto («arranca abierto»).
   Con la versión en la dirección, cada cambio del catálogo es una dirección nueva. */
$verCatalogo = @filemtime(__DIR__ . '/../sobres/catalogo.js') ?: 1;
$engancheModulos = (strpos($tpl, 'catalogo.js') === false)
  ? '<script src="/sobres/catalogo.js?v=' . $verCatalogo . '" defer></script>'
  : '';

/* ===== LOS ARREGLOS DE ESTILO QUE VALEN PARA TODAS ============================
   Van en `i/estilos-servidor.css`. Si el archivo no está, no se inyecta nada.
   ============================================================================ */
$hojaExtra = @file_get_contents(__DIR__ . '/estilos-servidor.css');
$estilosServidor = ($hojaExtra !== false && trim($hojaExtra) !== '')
  ? '<style id="estilos-servidor">' . $hojaExtra . '</style>'
  : '';

/* el cartel rojo sólo cuando se sirve el motor de /prueba/ desde acá */
$apagarBanner = ($ver === 'viva') ? '<style>#banner-prueba{display:none!important}</style>' : '';

/* ===== QUE LOS MODULOS EMPIECEN A BAJAR YA, NO EN DOS SALTOS ================
   Maki, 8/9/2026: «con wifi y todo no carga, tarda muchísimo». Medido en vivo:

     · el HTML aparece a los 1231 ms (este archivo consulta Firestore antes de
       imprimir una letra: ése es el precio de que la invitación llegue lista);
     · pero los 56 módulos de /efectos/ recién EMPEZABAN a bajar a los 1442 ms.

   ¿Por qué tan tarde? Porque venían al final de una cadena de tres saltos:
       el HTML  →  sobres/catalogo.js  →  efectos/index.js  →  los 56 módulos
   Cada flecha es un viaje completo al servidor. El navegador no puede adivinar
   que los va a necesitar, porque los nombres están adentro de un JavaScript que
   todavía no bajó.

   LA SOLUCIÓN: se los decimos en el HTML, con `preload`. El navegador los pide
   todos juntos apenas lee la cabecera, y cuando `efectos/index.js` los agrega,
   ya están en su bolsillo. No cambia NADA de cómo funciona el sistema: los
   módulos se siguen cargando igual, sólo llegan antes.

   ⚠️⚠️ Y LA LISTA NO SE COPIA ACÁ. Se LEE de `efectos/index.js`, que es donde
      vive. Copiarla sería repetir el error que costó tres intentos con el iPad:
      dos copias del mismo dato, una de ellas vieja. Si mañana se agrega o se
      saca un módulo, esto se entera solo.
   ============================================================================ */
$preCarga = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
          . '<link rel="preload" as="script" href="/sobres/catalogo.js?v=' . $verCatalogo . '">'
          . '<link rel="preload" as="script" href="/efectos/index.js">'
          . '<link rel="preload" as="script" href="/efectos/todo.php">'
          . '<link rel="preload" as="script" href="/efectos/imagenes-livianas.js">';

/* ===== LAS FOTOS, LIVIANAS — Y ESTE TIENE QUE CORRER ANTES QUE TODO =========
   `/efectos/imagenes-livianas.js` le pide a Cloudinary las fotos convertidas y
   achicadas: medido, 3 MB pasan a poco más de 1. Pero SÓLO sirve si corre antes
   de que exista la primera imagen.

   ⚠️⚠️ PRIMERO LO PUSE EN LA LISTA DE `efectos/index.js` Y SALIÓ PEOR. Llegaba
   a los 1,2 s, cuando el motor ya le había puesto la dirección original a cada
   foto: el navegador bajaba la pesada Y DESPUÉS la liviana. El doble. Medido:
   36 pedidos viejos (5113 KB) + 36 nuevos (2387 KB) en la misma carga.

   Por eso va acá, en la cabeza del documento y SIN `defer`: son 5 KB que corren
   antes de que el navegador lea una sola etiqueta del cuerpo.
   ============================================================================ */
/* ===== LA CACHÉ DE FOTOS Y VIDEOS (1/10/2026) =================================
   Pone `window.INV_CACHE_MEDIOS` ANTES de imagenes-livianas.js: con eso, cada
   foto, video y audio de Cloudinary se pide por el Worker de la galería, que
   guarda una copia en R2 y la entrega gratis (ver «LA CACHÉ DE FOTOS Y VIDEOS»
   en worker/galeria-worker.js). Con 1000 invitaciones activas, Cloudinary pasa
   de ~600 GB entregados por mes a lo que se pide por primera vez.

   $CACHE_MEDIOS:
     'apagada'  → como siempre: todo directo a Cloudinary.
     'prendida' → todas las invitaciones por la caché.
   Para PROBAR en una sola invitación sin prender nada: agregar &cache=1 al link.
   Para ver una invitación SIN caché con todo prendido: &cache=0.
   ⚠️ Sólo se prende cuando el Worker nuevo (con la ruta /res.cloudinary.com/)
      está pegado en Cloudflare. Si se prende antes, las fotos no cargan.
   ============================================================================ */
$CACHE_MEDIOS = 'prendida';   // 2/10/2026: Worker publicado y probado en vivo con &cache=1 (camila, lucia, zoe)
$cacheQ = isset($_GET['cache']) ? (string)$_GET['cache'] : '';
$conCache = ($cacheQ === '1') || ($CACHE_MEDIOS === 'prendida' && $cacheQ !== '0');

/* ★ 3/10/2026 — «EN EL IPAD SE QUEDA TODA TRABADA, NO CARGA».
   Medido esa noche: el Worker contestaba `429 · error code: 1027` a TODO. Es el
   tope del plan gratis de Cloudflare Workers: 100.000 pedidos por día (se
   reinicia a las 00:00 UTC = 21:00 de Argentina). Una invitación abierta pide
   entre 75 y 125 cosas al Worker, así que con ~1000 aperturas en un día se
   acaba, y desde ese momento NO CARGA NINGUNA FOTO, NI EL VIDEO DEL SOBRE, NI
   LA MÚSICA, en ninguna invitación. Eso es lo que se vio en el iPad.
   Arreglo: antes de mandar a nadie por la caché, el servidor le pregunta al
   Worker si está atendiendo (una foto de 8 px). La respuesta se guarda 60 s,
   así que la pregunta es una por minuto, no una por visita. Si no contesta
   200, esta invitación sale DIRECTA a Cloudinary, como antes de la caché.
   `&cache=1` fuerza la caché igual (para probar el Worker a propósito).
   ⚠️ Esto evita la caída, no el tope: con el plan pago de Workers (USD 5/mes,
      10 millones de pedidos) el tope deja de ser un problema. Decisión de Maki. */
function iv_cache_atiende() {
  $f = rtrim(sys_get_temp_dir(), '/') . '/invitame-cache-medios.txt';
  $h = @file_get_contents($f);
  if ($h !== false && preg_match('/^(\d+) (ok|no)$/', trim($h), $m) && (time() - (int)$m[1]) < 60) return $m[2] === 'ok';
  $ok = false;
  $u = 'https://galeria.littlemomentsok.workers.dev/res.cloudinary.com/oc8cgqt4/image/upload/w_8,q_1,f_jpg/invitame/x4q8skckyryvodav1iwe.webp';
  if (function_exists('curl_init')) {
    $c = curl_init($u);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 2, CURLOPT_CONNECTTIMEOUT => 2, CURLOPT_NOBODY => false]);
    curl_exec($c);
    $ok = ((int)curl_getinfo($c, CURLINFO_HTTP_CODE) === 200);
    curl_close($c);
  } else {
    $ctx = stream_context_create(['http' => ['timeout' => 2, 'ignore_errors' => true]]);
    @file_get_contents($u, false, $ctx);
    $ok = isset($http_response_header[0]) && strpos($http_response_header[0], ' 200') !== false;
  }
  @file_put_contents($f, time() . ' ' . ($ok ? 'ok' : 'no'));
  return $ok;
}
$ivT = microtime(true);
if ($conCache && $cacheQ !== '1' && !iv_cache_atiende()) $conCache = false;
iv_marca('worker', $ivT, $conCache ? 'ok' : 'directa');
header('X-Invitame-Cache: ' . ($conCache ? 'worker' : 'directa'));
$fotosLivianas = ($conCache ? '<script>window.INV_CACHE_MEDIOS="https://galeria.littlemomentsok.workers.dev/";</' . 'script>' : '')
               . '<script src="/efectos/imagenes-livianas.js"></' . 'script>';

/* ⚠️ Antes acá se listaban los 63 módulos, uno por uno, leyendo la lista de
   `efectos/index.js`. Ya no hace falta: los 63 vienen en UN solo pedido
   (`/efectos/todo.php`), así que se precarga ese y nada más. */

/* ⚠️ EL ORDEN IMPORTA: la hoja general primero y la paleta DESPUÉS, para que
   lo que eligió la clienta sea lo último en escribirse. */
/* ===== Y LAS FOTOS QUE ESCRIBE ESTE MISMO ARCHIVO ==========================
   `/efectos/imagenes-livianas.js` corrige todo lo que pasa por el navegador,
   pero NO puede tocar lo que sale escrito de acá: la portada que se pone desde
   el primer cuadro (`--cover`), el póster del sobre, la paleta.
   Medido: con el módulo puesto seguían bajando las dos fotos más pesadas de
   todas —995 KB y 528 KB— justamente porque salían por este camino.
   Se les aplica acá la MISMA receta.
   ⚠️ Sólo a las que están crudas (`/image/upload/vNNN/`): si alguien ya le
      puso un recorte a mano, se respeta.
   ⚠️ La foto de `og:image` (la que se ve al compartir por WhatsApp) NO pasa
      por acá a propósito: ahí conviene la grande y de una sola vez.
   ============================================================================ */
function iv_fotos_livianas($html) {
  return preg_replace(
    '~(https?://res\\.cloudinary\\.com/[A-Za-z0-9_-]+/image/upload/)(v\\d+/)~',
    '$1f_auto,q_auto:good,w_1200,c_limit/$2',
    $html
  );
}

/* ===== LA BODA DE EJEMPLO NO PUEDE VIAJAR EN EL HTML (9/9/2026) ==============

   QUE PASO
   El banco lo agarro: en Safari escritorio, la invitacion de Camila y Tomas
   mostraba «Basilica de Santa Maria», «Hotel Los Robles», «Posada del Valle»,
   «A bailar hasta el amanecer» y cuatro padres inventados —Irene Estrada,
   Rafael Lizama, Carmen Ruiz, Jorge Medina—. En Chrome, la misma invitacion en
   el mismo momento salia BIEN.

   POR QUE PASA
   No es que falten datos: los datos estan. Es una carrera. El `index.html` del
   motor trae una boda entera escrita a mano, y el JavaScript la reemplaza
   recien cuando Firestore contesta. Con la red lenta de un celular, entre que
   se dibuja el HTML y llega el dato hay un rato — y en ese rato el invitado ve
   la boda de OTRA pareja. Chrome llega antes y no se nota; Safari no.

   POR QUE NO ALCANZABA `sin-demo.php`
   Ese archivo apaga un elemento cuando TODOS sus campos estan vacios, que es
   el otro caso. Cuando la clienta SI cargo sus datos, el ejemplo se queda
   igual hasta que el JavaScript lo pisa. O sea: justamente las invitaciones
   que se venden son las que muestran el parpadeo.

   COMO SE ARREGLA
   No se manda. Si pudimos leer el evento, el ejemplo se saca del HTML ACA,
   antes de que salga del servidor. El motor llena esas listas siempre —lo hace
   con `innerHTML=` en los dos caminos, con datos y sin datos— asi que vaciarlas
   no le saca nada a nadie: o las llena el dato, o la seccion se oculta sola.

   ⚠️ SI FIRESTORE NO CONTESTO, NO SE TOCA NADA (`$leyoEvento`). Misma regla que
      el resto del archivo: ante la duda, se muestra de mas, no de menos.

   ⚠️ CADA REGLA TIENE QUE COINCIDIR UNA VEZ, NI MAS NI MENOS. Si coincide dos
      veces o ninguna, esa regla se descarta sola y el HTML queda intacto. Es la
      diferencia entre sacar un bloque conocido y hacer un reemplazo a ciegas,
      que es lo que este archivo prohibe mas arriba. Comprobado contra las SEIS
      copias del motor (i/index.html, las cuatro de i/v/ y prueba/index.html):
      una coincidencia en cada una.
   ============================================================================ */
function iv_sin_ejemplo($html) {
  /* las tres listas que el motor reescribe entero desde los datos */
  $listas = array(
    '~(<div class="tl reveal" id="it-lista">).*?(\s*</div>\s*<img id="it-img")~s',
    '~(<div class="acc-inner" id="hosp-lista">).*?(\s*</div></div></section>)~s',
    '~(<section data-sec="padres".*?<div class="padres reveal">).*?(\s*</div></section>)~s',
  );
  foreach ($listas as $rx) {
    $n = 0;
    $r = preg_replace($rx, '$1$2', $html, -1, $n);
    if ($r !== null && $n === 1) { $html = $r; }
  }
  /* ATENCION - LAS FOTOS DE STOCK TAMBIEN SON DE LA BODA DE EJEMPLO, Y ADEMAS
     SE BAJAN. El banco midio 18 pedidos a images.unsplash.com en el primer
     segundo: fotos de otra gente, que el invitado paga con sus datos moviles y
     que el motor va a reemplazar igual. Se sacan las dos tandas que el motor
     apaga solo cuando no hay dato:
       · la galeria      -> `verSeccion('galeria', false)` si no cargaron fotos
       · la inspiracion  -> `g.innerHTML=''` y el boton escondido si no hay
     Las otras (portada, cierre, la banda y las dos de ceremonia) NO se tocan:
     esas se ven cuando la clienta no subio nada, y sacarlas dejaria un hueco. */
  $tandas = array(
    '~(<div class="inspgrid" id="insp-grid">)\s*(?:<img[^>]*>\s*)+~s',
    '~(<div class="carousel reveal" id="car">)\s*(?:<img[^>]*>\s*)+~s',
  );
  foreach ($tandas as $rx) {
    $n = 0;
    $r = preg_replace($rx, '$1', $html, -1, $n);
    if ($r !== null && $n === 1) { $html = $r; }
  }

  /* y los textos sueltos de la boda de ejemplo que el motor pisa cuando hay dato */
  $sueltos = array('ev1-s', 'ev1-a', 'ev2-s', 'ev2-a', 'ev3-s', 'ev3-a', 'dress-texto');
  foreach ($sueltos as $id) {
    $rx = '~(<[a-z0-9]+ [^>]*id="' . preg_quote($id, '~') . '"[^>]*>)[^<]*(</)~';
    $n = 0;
    $r = preg_replace($rx, '$1$2', $html, -1, $n);
    if ($r !== null && $n === 1) { $html = $r; }
  }
  return $html;
}
if ($leyoEvento) { $tpl = iv_sin_ejemplo($tpl); }

/* ★ 27/10/2026 (Jazmín, Citlalli): «al entrar de repente al link aparece
   "Nuestra boda María & Diego", como si fuera de otra boda». Son los nombres
   de la boda de ejemplo del molde: se ven el instante antes de que el motor
   ponga los de verdad. Se escriben ya los reales (o vacío) desde el servidor. */
function iv_nombres_reales($html, $n1, $n2, $kick) {
  $e = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
  $ep = ($n1 !== '' || $n2 !== '') ? $e($n1) . ($n2 !== '' ? '<br>&amp; ' . $e($n2) : '') : '';
  $pv = ($n1 !== '' || $n2 !== '')
    ? '<span style="animation-delay:.45s">' . $e($n1) . '</span>' . ($n2 !== '' ? '<br><span style="animation-delay:.7s">&amp; ' . $e($n2) . '</span>' : '')
    : '';
  $cambios = array(
    array('~(<div class="epn" id="ep-names">).*?(</div>)~s', $ep),
    array('~(<h1 class="names" id="pv-names">).*?(</h1>)~s', $pv),
    array('~(<div class="epd" id="ep-date">)[^<]*(</div>)~', ''),
    array('~(<div class="s" id="fin-texto">)[^<]*(</div>)~', ''),
    /* 6/11: la fecha de ejemplo de la portada («Sábado 28 · Noviembre 2026») */
    array('~(<div class="fecha" id="pv-fecha">)[^<]*(</div>)~', ''),
  );
  if ($kick !== '') $cambios[] = array('~(<div class="epk" id="ep-kick">)[^<]*(</div>)~', $e($kick));
  if ($kick !== '') $cambios[] = array('~(<div class="kicker" id="pv-kick">)[^<]*(</div>)~', $e($kick));
  foreach ($cambios as $c) {
    $adentro = $c[1]; $n = 0;
    $r = preg_replace_callback($c[0], function ($m) use ($adentro) { return $m[1] . $adentro . $m[2]; }, $html, 1, $n);
    if ($r !== null && $n === 1) { $html = $r; }
  }
  return $html;
}
if ($leyoEvento) { $tpl = iv_nombres_reales($tpl, $nom1, $nom2, $kick); }

/* ★ 5/10/2026 — MODO LIVIANO PARA SAFARI VIEJO (16 o menos).
   Medido en el iPad de Maki (Safari 16.6): el video de fondo fijo detrás de
   toda la invitación y las animaciones gigantes de la portada (el «ken burns»
   de #pbg mide 8,6 millones de píxeles en un iPad) traban la página entera.
   En esos aparatos: el fondo de video va como foto fija y esas dos animaciones
   se frenan. Nada más cambia. En Safari 17+ y en Chrome/Android no hace nada.
   `&liviano-aparato=1` lo fuerza (para probar), `=0` lo apaga. */
$lvQ = isset($_GET['liviano-aparato']) ? (string)$_GET['liviano-aparato'] : '';
/* ★ 22/10/2026 — SE DECIDE UNA SOLA VEZ, ANTES DE MOSTRAR NADA, Y SÓLO CON DATOS FIJOS.
   Maki: «en el iPhone las invitaciones saltan justo cuando termina de abrirse el
   sobre y se quedan sin fondo de video». Era la medición de velocidad que había
   acá (cuadros con requestAnimationFrame y demoras de un setInterval durante ~10 s
   después del load): justo mientras se abre el sobre el teléfono está ocupado, la
   medición daba «lento», ponía `aparato-liviano` A MITAD de la apertura —la foto
   de portada, que iba por scale 1.15, saltaba a su tamaño; el video de fondo se
   cambiaba por la foto; se sacaban los filtros— y lo guardaba en sessionStorage,
   así que las invitaciones siguientes de la misma pestaña ya nacían sin video.
   En un iframe (la miniatura del panel, Safari frena los relojes) era peor.
   Medido en Chrome: forzar la clase a los 3,8 s de tocar el sobre → diferencia
   entre cuadros 19,5 contra 0,8 de un cuadro normal.
   AHORA: sólo criterios fijos, leídos en el <head> antes de dibujar:
     Safari/iOS < 17 · deviceMemory < 3 · Ahorro de datos · 2G · «reducir movimiento».
   Sin medir en vivo, sin sessionStorage (se borra la marca vieja si quedó).
   `&liviano-aparato=1` lo fuerza (para probar), `=0` lo apaga. */
$aparatoLiviano = '<script>(function(){try{var q=' . json_encode($lvQ) . ',u=navigator.userAgent,v=0,m,R=document.documentElement,c=navigator.connection||{},lv=false;'
  . 'try{sessionStorage.removeItem("invLiviano")}catch(e){}'
  . 'if(/AppleWebKit/.test(u)&&!/Chrome\/|Android/.test(u)){m=u.match(/Version\/(\d+)/)||u.match(/ OS (\d+)_/);if(m)v=+m[1];}'
  . 'if(v&&v<17)lv=true;'
  . 'if(navigator.deviceMemory&&navigator.deviceMemory<3)lv=true;'
  . 'if(c.saveData||/2g/.test(c.effectiveType||""))lv=true;'
  . 'try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)lv=true}catch(e){}'
  . 'if(q==="1"||(q!=="0"&&lv))R.classList.add("aparato-liviano");'
  . '}catch(e){}})();</'
  /* paused y no none: si la clase llegara con la portada ya moviéndose, se congela donde está (no salta).
     Los ids repetidos son para ganarle a las colecciones (óleo pone su animación con
     !important y un prefijo largo: la regla vieja `animation:none` ni siquiera ganaba). */
  . 'script><style>html.aparato-liviano #pbg#pbg#pbg,html.aparato-liviano .sky.sky.sky{animation-play-state:paused!important}'
  /* ★ 5/10/2026 — medido en el motor de Safari 16.4 (Playwright 1.32, como el
     iPad de Maki): sacar las sombras con `filter: drop-shadow()` llevó el peor
     congelamiento de 27 s a 1,7 s. Safari 16 recalcula esos filtros con el
     procesador en cada repintado. En aparatos viejos van sin filtro; la
     portada conserva su blanco y negro (#pbg) y los SVG (lacre) los suyos. */
  . 'html.aparato-liviano *:not(#pbg):not(svg):not(svg *),html.aparato-liviano *::before,html.aparato-liviano *::after'
  . '{filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}</style>';
if ($sobreCat) {
  $n = 0;
  $lam = '<div id="env"><i class="env-poster" aria-hidden="true" style="background-image:url(&quot;' .
         htmlspecialchars($sobreCat['poster'], ENT_QUOTES) . '&quot;)"></i>';
  $tpl2 = preg_replace('~<div id="env">~', $lam, $tpl, 1, $n);
  if ($tpl2 !== null && $n === 1) {
    $tpl = $tpl2;
    $encuadreSobre .= '<script>window.__sobreServidor=' . json_encode($sobre) . ';</script>' .
                      '<link rel="preload" as="image" href="' . htmlspecialchars($sobreCat['poster'], ENT_QUOTES) . '">';
  }
}
$aInyectar = $extraSobresJs . ($probar ? '<script>window.__probar=' . json_encode($probar, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) . ';</script><script src="/efectos/probador.js?v=1"></script>' : '') . $aparatoLiviano . $preCarga . $fotosLivianas . $apagarBanner . $encuadreColumna . $encuadreSobre . $sinDemo .
             $estilosServidor . $paletaCss . $engancheModulos;
$aInyectar = iv_fotos_livianas($aInyectar);
if ($aInyectar !== '') {
  if (strpos($tpl, '</head>') !== false) {
    $tpl = str_replace('</head>', $aInyectar . '</head>', $tpl);
  } else {
    $tpl = $aInyectar . $tpl;
  }
}


/* ===== ESPAÑOL DE MÉXICO, EN EL HTML, ANTES DE MANDARLO ======================
   ⚠️ El idioma NO se detecta con expresión regular: la `é` de "México" son dos
   bytes en UTF-8 y sin la marca `u` la condición falla EN SILENCIO. Se busca
   `xico`. La lista de palabras vive en `i/textos-es-mx.php`.
   ============================================================================ */
$idiomaMin = function_exists('mb_strtolower')
  ? mb_strtolower($idioma, 'UTF-8')
  : strtolower($idioma);

/* ATENCION - MEXICO ES EL MERCADO: SI NADIE CARGO EL IDIOMA, SE SIRVE EN MEXICANO.

   Antes esta condicion exigia que el campo `idioma` estuviera LLENO. Y el
   formulario del cliente (`/crear.html`) NO lo escribe: solo lo escribe quien
   toca ese campo a mano en el panel. Resultado: toda invitacion nacida sola
   desde el formulario salia en argentino, con "Cuanto CONOCES(vos) a la pareja?
   SUMA puntos y ENTRA al ranking" en la trivia y "Si QUERES tener un detalle"
   en la mesa de regalos.

   Medido el 9-9-2026 pidiendo las dos paginas al servidor y contando la frase:
     - camila-y-tomas       (armada a mano, idioma cargado) -> mexicano  OK
     - valentina-y-emiliano (del formulario, idioma vacio)  -> argentino MAL

   Ahora el vacio cuenta como Mexico. Un idioma cargado distinto (Ingles,
   Portugues...) sigue mandando: solo cambia que pasa cuando NO hay dato. */
$esMexico = ($idioma === '') ||
            (strpos($idiomaMin, 'xico') !== false || strpos($idiomaMin, 'mx') !== false);

if ($esMexico) {
  $listas = __DIR__ . '/textos-es-mx.php';
  if (is_file($listas)) {
    $ES_MX_FRASES = array(); $ES_MX_PALABRAS = array();
    include $listas;
    /* las frases van PRIMERO: "Pasá la voz" es "Corre la voz", no "Pasa la voz" */
    if ($ES_MX_FRASES)   $tpl = str_replace(array_keys($ES_MX_FRASES),   array_values($ES_MX_FRASES),   $tpl);
    if ($ES_MX_PALABRAS) $tpl = str_replace(array_keys($ES_MX_PALABRAS), array_values($ES_MX_PALABRAS), $tpl);
  }
}


// setter seguro de meta tags (reemplaza solo el content, sin romper el HTML)
function setMeta($tpl, $attr, $key, $val) {
  if ($val === '') return $tpl;
  $val = htmlspecialchars($val, ENT_QUOTES, 'UTF-8');
  $pat = '/(<meta ' . $attr . '="' . preg_quote($key, '/') . '" content=")[^"]*(">)/';
  return preg_replace_callback($pat, function ($m) use ($val) {
    return $m[1] . $val . $m[2];
  }, $tpl, 1);
}

/* ⚠️⚠️ ACÁ, SOBRE LA PÁGINA ENTERA, Y NO SÓLO SOBRE LO QUE INYECTAMOS.
   Primero apliqué la receta sólo al bloque inyectado y no alcanzó: medido, la
   foto de portada seguía apareciendo CUATRO veces sin optimizar, porque el
   motor la escribe en varios lugares suyos. Se pasa por todo el documento.

   ⚠️ Y VA JUSTO ANTES DE LA FOTO PARA COMPARTIR: la de `og:image` se pone
      DESPUÉS, con la dirección original, a propósito. Esa la lee WhatsApp para
      dibujar la tarjetita del link, no un navegador, y ahí conviene la grande
      y en su formato de siempre. */
$tpl = iv_fotos_livianas($tpl);
/* La caché (ver $CACHE_MEDIOS más arriba): lo que sale escrito de acá —la
   portada del primer cuadro, el póster del sobre, las fotos del molde— también
   se pide por el Worker. Sólo direcciones de archivo completas de la cuenta
   oc8cgqt4; la de og:image se pone DESPUÉS y queda directa a Cloudinary. */
if ($conCache) {
  $tpl = preg_replace(
    '~https?://(res\.cloudinary\.com/oc8cgqt4/(?:image|video|raw)/upload/[^\s"\'<>()\x5c]+)~',
    'https://galeria.littlemomentsok.workers.dev/$1',
    $tpl
  );
}

if ($img !== '') {
  if (strpos($img, 'http') !== 0) { $img = $SITE . ($img[0] === '/' ? '' : '/i/') . $img; }
  /* ★ 21/10/2026 — Jazmín: «coloqué una foto en la miniatura y no funciona».
     La foto estaba bien guardada, pero pesaba 1,4 MB: WhatsApp no dibuja la
     tarjetita si la imagen pasa de ~600 KB, y la deja sin foto. Si es de
     Cloudinary se pide achicada (1200 px, jpg, ~150 KB). Sólo si la dirección
     no trae ya una transformación. */
  /* también sin versión (`/upload/invitame/...`, p. ej. la portada de un diseño,
     que pesa 1,2 MB); si el primer tramo ya es una transformación, no se toca. */
  if (preg_match('~^https://res\.cloudinary\.com/[A-Za-z0-9_-]+/image/upload/([^/]+)/~', $img, $mm)
      && !preg_match('~^[a-z]{1,3}_[^/]*$~', $mm[1])) {
    $img = preg_replace('~(/image/upload/)~', '$1w_1200,c_limit,q_auto,f_jpg/', $img, 1);
  }
  $tpl = setMeta($tpl, 'property', 'og:image', $img);
  $tpl = setMeta($tpl, 'name', 'twitter:image', $img);
}
if ($title !== '') {
  $sfx = ($kick !== '' && empty($titleEsPropio)) ? ' — ' . $kick : '';
  $tpl = setMeta($tpl, 'property', 'og:title', $title . $sfx);
  $tpl = setMeta($tpl, 'name', 'twitter:title', $title . $sfx);

  /* ⚠️ EL TITULO DE LA PESTAÑA TAMBIEN, NO SOLO EL DE COMPARTIR (15/9/2026).
     Visto al cargar camila-y-tomas: durante el primer segundo la pestaña decia
     "Maria & Diego - Nuestra Boda" -la boda de ejemplo- y recien despues
     pasaba a "Camila & Tomas". El <title> por defecto vive en el HTML del
     motor y lo corregia el JavaScript, o sea tarde.
     Es la misma fuga de la boda de ejemplo que ya se tapo en todo lo demas,
     pero en el unico lugar donde el invitado la ve ANTES que nada: la pestaña,
     y el historial, y el marcador si la guarda.
     Se escribe del lado del servidor, que ya tiene el nombre calculado aca
     arriba para og:title, y asi le llega a TODAS las versiones del motor sin
     tocar los 199 KB de index.html.
     Va por callback y no por reemplazo directo: si el nombre de la pareja
     tuviera algo como $1, preg_replace lo interpretaria como referencia. */
  if ($title !== '') {
    $tituloPestana = htmlspecialchars($title . $sfx, ENT_QUOTES, 'UTF-8');
    $tpl = preg_replace_callback('/<title>.*?<\/title>/is',
      function () use ($tituloPestana) { return '<title>' . $tituloPestana . '</title>'; },
      $tpl, 1);
  }
}
if ($desc !== '') {
  $tpl = setMeta($tpl, 'property', 'og:description', $desc);
  $tpl = setMeta($tpl, 'name', 'description', $desc);
}

/* ★ 2/11/2026 — NUNCA LA BODA DE EJEMPLO EN EL LINK DE UN CLIENTE.
   Si la base no contestó (ni acá ni después en el navegador), la plantilla
   quedaba con «María & Diego» y los invitados de ejemplo, y WhatsApp guardaba
   esa vista previa. Ahora:
   · sin datos en el servidor → título y vista previa neutros, y la página se
     tapa con «Cargando tu invitación…» hasta que el navegador la traiga;
   · si en 10 s no llegó nada → «No pudimos cargar…» con «Reintentar», en vez
     de mostrar la de ejemplo. */
if ($slug !== '') {
  if (!$leyoEvento) {
    $tpl = setMeta($tpl, 'property', 'og:title', 'Tu invitación');
    $tpl = setMeta($tpl, 'name', 'twitter:title', 'Tu invitación');
    $tpl = preg_replace_callback('/<title>.*?<\/title>/is', function () { return '<title>Tu invitación</title>'; }, $tpl, 1);
  }
  $tapar = $leyoEvento ? 'false' : 'true';
  /* ★ 9/11/2026 — la espera con diseño (Jazmín: «eso no gusta… si colocamos
     algo más bonito»): papel crema, destellos dorados que titilan, «Algo
     especial está por comenzar…» y tres puntitos. Sin descargas: letra del
     sistema con serifa y destellos en SVG, así aparece al instante. */
  $estrella = function ($x, $y, $s, $d) {
    return '<svg class="iv-st" style="left:' . $x . '%;top:' . $y . '%;width:' . $s . 'px;height:' . $s . 'px;animation-delay:' . $d . 's" viewBox="0 0 24 24"><path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z"/></svg>';
  };
  $puntos = '';
  foreach (array(array(14,27),array(20,24),array(27,22),array(34,21.5),array(41,21),array(48,20),array(55,19),array(62,17.5),array(69,16),array(76,14.5),
                 array(24,68),array(31,70),array(38,71.5),array(45,72.5),array(52,72.8),array(59,72.5),array(66,71.5),array(73,70)) as $k => $q) {
    $puntos .= '<i class="iv-dot" style="left:' . $q[0] . '%;top:' . $q[1] . '%;animation-delay:' . (($k % 6) * 0.35) . 's"></i>';
  }
  $deco = $estrella(18, 24, 26, 0) . $estrella(80, 13, 34, .8) . $estrella(70, 22, 14, 1.6) . $estrella(10, 30, 12, 1.1)
        . $estrella(22, 66, 30, .5) . $estrella(80, 62, 22, 1.3) . $estrella(66, 70, 12, .2) . $puntos;
  $cargaHtml = '<div class="iv-deco">' . $deco . '</div><div class="iv-txt"><h2>Algo especial<br>está por comenzar…</h2>'
             . '<p>Estamos preparando tu experiencia</p><div class="iv-tres"><i></i><i></i><i></i></div></div>';
  $falloHtml = '<div class="iv-deco">' . $deco . '</div><div class="iv-txt"><h2>No pudimos cargar<br>la invitación</h2>'
             . '<p>Revisa tu conexión a internet y vuelve a intentarlo.</p><button type="button" onclick="location.reload()">Reintentar</button></div>';
  $guardia = '<style>#iv-espera{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;overflow:hidden;'
    . 'background:radial-gradient(ellipse at 50% 45%,#fffdf8 0%,#f8f1e6 70%,#f2e8d9 100%);color:#5b4a3d;text-align:center;'
    . 'font-family:"Cormorant Garamond","Cormorant",Didot,"Bodoni 72","Times New Roman",Georgia,serif}'
    . '#iv-espera .iv-deco{position:absolute;inset:0;pointer-events:none}'
    . '#iv-espera .iv-st{position:absolute;fill:#c9a463;filter:drop-shadow(0 0 3px rgba(201,164,99,.45));transform:translate(-50%,-50%);animation:ivtit 2.6s ease-in-out infinite}'
    . '#iv-espera .iv-dot{position:absolute;width:3px;height:3px;border-radius:50%;background:#c9a463;opacity:.55;animation:ivtit 3s ease-in-out infinite}'
    . '#iv-espera .iv-txt{position:relative;max-width:420px}'
    . '#iv-espera h2{font-weight:400;font-size:clamp(30px,8.4vw,40px);line-height:1.15;margin:0 0 14px;color:#5b4a3d;letter-spacing:.005em}'
    . '#iv-espera p{margin:0 0 26px;font-family:Georgia,"Times New Roman",serif;font-size:15px;letter-spacing:.03em;opacity:.78}'
    . '#iv-espera .iv-tres{display:flex;gap:12px;justify-content:center}'
    . '#iv-espera .iv-tres i{width:10px;height:10px;border-radius:50%;background:#d8b7ac;animation:ivpun 1.2s ease-in-out infinite}'
    . '#iv-espera .iv-tres i:nth-child(2){animation-delay:.2s}#iv-espera .iv-tres i:nth-child(3){animation-delay:.4s}'
    . '#iv-espera button{border:0;border-radius:999px;padding:12px 28px;background:#5b4a3d;color:#fff;font:600 15px/1 system-ui,-apple-system,sans-serif}'
    . '@keyframes ivtit{0%,100%{opacity:.35;transform:translate(-50%,-50%) scale(.82)}50%{opacity:1;transform:translate(-50%,-50%) scale(1)}}'
    . '@keyframes ivpun{0%,80%,100%{opacity:.35;transform:scale(.8)}40%{opacity:1;transform:scale(1.15)}}'
    . '@media (prefers-reduced-motion:reduce){#iv-espera *{animation:none!important}}</style>'
    . '<script>(function(){var tapar=' . $tapar . ',t0=Date.now(),cart=null,C=' . json_encode($cargaHtml, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) . ',F=' . json_encode($falloHtml, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) . ';'
    . 'function listo(){return !!(window.INVEV||window.__invBloqueada||/ — Invitación$/.test(document.title||""));}'
    . 'function poner(fallo){if(!document.body)return;if(!cart){cart=document.createElement("div");cart.id="iv-espera";document.body.appendChild(cart);}'
    . 'var h=fallo?F:C;if(cart.__h!==h){cart.innerHTML=h;cart.__h=h;}}'
    . 'function sacar(){if(cart){cart.style.transition="opacity .35s";cart.style.opacity="0";var c=cart;cart=null;setTimeout(function(){c.remove();},380);}}'
    . 'var iv=setInterval(function(){if(listo()){sacar();clearInterval(iv);return;}'
    . 'var s=(Date.now()-t0)/1000;if((tapar||s>3)&&!cart)poner(false);if(s>10){poner(true);clearInterval(iv);'
    . 'var w=setInterval(function(){if(listo()){sacar();clearInterval(w);}},500);}},250);})();</script>';
  $tpl = preg_replace_callback('~<body([^>]*)>~i', function ($m) use ($guardia) { return '<body' . $m[1] . '>' . $guardia; }, $tpl, 1);
}

/* ★ 20/11/2026 — ENTRADA CON IMAGEN DESDE EL SERVIDOR (Jazmín, any-luismi: «el sobre no
   tiene que aparecer, el ingreso es la foto del cliente»). /efectos/entrada-imagen.js
   la ponía recién cuando cargaban los efectos, y en ese segundo y medio se veía el
   sobre. Acá sale escrita en el HTML, encima de todo, desde el primer cuadro; el
   módulo la encuentra hecha y sólo le engancha el toque. Opt-in: fx.entradaImagen.on. */
if ($leyoEvento && isset($data['fields']['fx']['mapValue']['fields']['entradaImagen']['mapValue']['fields'])) {
  $eiF = $data['fields']['fx']['mapValue']['fields']['entradaImagen']['mapValue']['fields'];
  $eiOn = isset($eiF['on']['booleanValue']) && $eiF['on']['booleanValue'] === true;
  $eiUrl = isset($eiF['url']['stringValue']) ? trim($eiF['url']['stringValue']) : '';
  if ($eiOn && preg_match('#^https://#i', $eiUrl) && !isset($_GET['preview'])) {
    $eiLl = isset($eiF['llenar']['booleanValue']) && $eiF['llenar']['booleanValue'] === true;
    $eiAv = isset($eiF['aviso']['booleanValue']) && $eiF['aviso']['booleanValue'] === true;
    $eiLiv = function ($u, $w) { return preg_replace('#(res\.cloudinary\.com/[^/]+/image/upload/)(?!f_auto)#', '$1f_auto,q_auto:good,w_' . $w . ',c_limit/', $u, 1); };
    $eiImg = htmlspecialchars($eiLiv($eiUrl, 1440), ENT_QUOTES, 'UTF-8');
    $eiFon = htmlspecialchars($eiLiv($eiUrl, 400), ENT_QUOTES, 'UTF-8');
    $eiHtml = '<div id="inv-entrada-img" role="button" aria-label="Abrir la invitación" onclick="window.__invEntradaPend=1" style="position:fixed;inset:0;z-index:2147483000;cursor:pointer;overflow:hidden;background:#1a1512;transition:opacity .8s ease;-webkit-tap-highlight-color:transparent">'
      . ($eiLl ? '' : '<div style="position:absolute;inset:-40px;background:url(&quot;' . $eiFon . '&quot;) center/cover;filter:blur(26px) brightness(.85);transform:scale(1.1)"></div>')
      . '<div style="position:absolute;inset:0;background:url(&quot;' . $eiImg . '&quot;) center/' . ($eiLl ? 'cover' : 'contain') . ' no-repeat"></div>'
      . ($eiAv ? '<div style="position:absolute;left:50%;bottom:max(28px,env(safe-area-inset-bottom));transform:translateX(-50%);padding:11px 22px;border-radius:999px;background:rgba(30,22,16,.72);color:#fbf7ef;font:600 13px/1 \'Cormorant Garamond\',Georgia,serif;letter-spacing:.2em;text-transform:uppercase;white-space:nowrap;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)">Toca para abrir</div>' : '')
      . '</div>';
    /* la imagen hace de pantalla de espera: el cartel «cargando» (#iv-espera) no la tapa; si la tocan antes de que cargue, se abre apenas esté */
    $tpl = str_replace('</head>', '<link rel="preload" as="image" href="' . $eiImg . '"><style>#inv-entrada-img ~ #iv-espera{display:none!important}</style></head>', $tpl);
    $tpl = preg_replace_callback('~<body([^>]*)>~i', function ($m) use ($eiHtml) { return '<body' . $m[1] . '>' . $eiHtml; }, $tpl, 1);
  }
}

/* ★ 21/12/2026 — APERTURA DE LA TEMÁTICA PASAPORTE DESDE EL SERVIDOR (Maki, valentina-pasaporte-mis15:
   «el sobre está puesto con una invitación de 15 atrás del libro… se va superponiendo. No se tiene
   que ver nada atrás, el sobre tiene que aparecer de una»). El pasaporte la armaba
   /efectos/pasaporte.js recién al cargar los efectos y en ese rato se veía el sobre de la plataforma.
   Igual que la entrada con imagen: sale escrita en el HTML desde el primer cuadro, con su hoja
   /efectos/pasaporte-apertura.css adentro; el módulo la encuentra hecha y le engancha el toque.
   Opt-in: fx.pasaporte.on. */
if ($leyoEvento && isset($data['fields']['fx']['mapValue']['fields']['pasaporte']['mapValue']['fields']) && !isset($_GET['preview']) && !isset($_GET['chequeo'])) {
  $ppF = $data['fields']['fx']['mapValue']['fields']['pasaporte']['mapValue']['fields'];
  $ppOn = isset($ppF['on']['booleanValue']) && $ppF['on']['booleanValue'] === true;
  $ppCss = $ppOn ? @file_get_contents(dirname(__DIR__) . '/efectos/pasaporte-apertura.css') : false;
  if ($ppOn && $ppCss !== false) {
    $ppTx = function ($k, $def) use ($ppF) { $v = isset($ppF[$k]['stringValue']) ? trim($ppF[$k]['stringValue']) : ''; return htmlspecialchars($v !== '' ? $v : $def, ENT_QUOTES, 'UTF-8'); };
    $ppNom = htmlspecialchars($nom1 !== '' ? $nom1 : '', ENT_QUOTES, 'UTF-8');
    $ppCL = 'https://res.cloudinary.com/oc8cgqt4/image/upload/';
    $ppHtml = '<div id="pp-ap" role="button" aria-label="Abrir la invitación" onclick="window.__ppPend=1"><div class="pp-escena">'
      . '<div class="pp-ap-kick">' . $ppTx('apKick', 'Una invitación') . '<i>' . $ppTx('apKick2', 'para ti') . '</i></div>'
      . '<div class="pp-pase-atras"></div>'
      . '<div class="pp-libro"><img alt="" src="' . $ppCL . 'f_auto,q_auto,w_700/invitame/pasaporte/png-pasaporte-1.png"><div class="pp-nom">' . $ppNom . '</div></div>'
      . '<div class="pp-hilo"></div>'
      . '<img class="pp-avion" alt="" src="' . $ppCL . 'f_auto,q_auto,w_260/invitame/pasaporte/png-avion-1.png">'
      . '<div class="pp-toca">' . $ppTx('apToca', 'Toca el avión para despegar') . '</div>'
      . '</div></div><script>document.documentElement.classList.add("pp-con-ap")</script>';
    $ppHead = '<link rel="preload" as="image" href="' . $ppCL . 'f_auto,q_auto,w_700/invitame/pasaporte/png-pasaporte-1.png">'
      . '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Montserrat:wght@500&display=swap">'
      . '<style id="pp-ap-css">' . $ppCss . '</style>';
    $tpl = str_replace('</head>', $ppHead . '</head>', $tpl);
    $tpl = preg_replace_callback('~<body([^>]*)>~i', function ($m) use ($ppHtml) { return '<body' . $m[1] . '>' . $ppHtml; }, $tpl, 1);
  }
}

/* ★ 6/11/2026 — EL PASE DE «HUGO Y LUCÍA» EN EL LINK DE UN INVITADO.
   Jazmín (citlalli-y-hedwin-jesus): «le mandé el link a la familia Zavala y
   sale el pase de Hugo y Lucía… al rato ya está correcto».
   El molde trae escrito un invitado de EJEMPLO en el pase (Hugo y Lucía,
   2 personas, mesa 12) y el del formulario. El navegador lo reemplaza recién
   cuando la base le devuelve al invitado; con señal lenta, o si esa lectura
   falla, el invitado ve el pase de OTRO. Se resuelve ACÁ, antes de que corra
   un solo script:
   · con &g= → se lee el invitado y su pase sale escrito desde el servidor;
   · sin &g=, o si la base no contesta → el pase sale VACÍO, nunca el ejemplo.
   Mismo patrón que «NUNCA la boda de ejemplo» (2/11). */
if ($slug !== '') {
  $gNom = ''; $gPer = ''; $gMesa = '';
  $tkp = isset($_GET['g']) ? preg_replace('/[^A-Za-z0-9]/', '', (string)$_GET['g']) : '';
  if ($tkp !== '' && $tkp !== 'demo') {
    $ugp = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents/inv_invitados/' . rawurlencode($slug . '__' . $tkp);
    $cgp = curl_init($ugp);
    curl_setopt_array($cgp, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 4, CURLOPT_SSL_VERIFYPEER => true]);
    $rgp = curl_exec($cgp); $hgp = curl_getinfo($cgp, CURLINFO_HTTP_CODE); curl_close($cgp);
    if ($rgp && $hgp == 200) {
      $dgp = json_decode($rgp, true); $fgp = isset($dgp['fields']) ? $dgp['fields'] : array();
      $val = function ($k) use ($fgp) {
        if (!isset($fgp[$k]) || !is_array($fgp[$k])) return '';
        foreach (array('stringValue', 'integerValue', 'doubleValue') as $t) if (isset($fgp[$k][$t])) return (string)$fgp[$k][$t];
        return '';
      };
      $gNom = $val('nombre');
      $gPer = $val('pases'); if ($gPer === '' || $gPer === '0') $gPer = $val('usosMax');
      $gMesa = $val('mesa'); if ($gMesa === '') $gMesa = '-';
    }
  }
  $e = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
  $tpl = preg_replace_callback('~(id="pv-gname"[^>]*>)[^<]*(<)~', function ($m) use ($gNom, $e) { return $m[1] . $e($gNom) . $m[2]; }, $tpl, 1);
  $tpl = preg_replace_callback('~(id="pv-per"[^>]*>)[^<]*(<)~', function ($m) use ($gPer, $e) { return $m[1] . $e($gPer) . $m[2]; }, $tpl, 1);
  $tpl = preg_replace_callback('~(id="pv-mesa"[^>]*>)[^<]*(<)~', function ($m) use ($gMesa, $e) { return $m[1] . $e($gMesa) . $m[2]; }, $tpl, 1);
  $tpl = preg_replace_callback('~(<input id="rname" value=")[^"]*(")~', function ($m) use ($gNom, $e) { return $m[1] . $e($gNom) . $m[2]; }, $tpl, 1);

  /* y lo demás de ejemplo que quedaba escrito (revisión completa del molde, 6/11):
     la fecha de la raspadita (28 · Noviembre 2026) y los botones de contacto
     («Escribir a María / a Diego»). */
  $scD = ''; $scM = '';
  if (!empty($fechaEv) && !preg_match('/^en/i', (string)$idioma) && ($ts = strtotime(substr($fechaEv, 0, 10))) !== false) {
    $mesesEs = array('Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre');
    $scD = (string)(int)date('j', $ts); $scM = $mesesEs[(int)date('n', $ts) - 1] . ' ' . date('Y', $ts);
  }
  $w1 = !empty($nom1) ? 'Escribir a ' . $nom1 : '';
  $w2 = !empty($nom2) ? 'Escribir a ' . $nom2 : '';
  foreach (array(array('sc-day', $scD), array('sc-mon', $scM), array('wa-p1', $w1), array('wa-p2', $w2)) as $par) {
    $v = $par[1];
    $tpl = preg_replace_callback('~(id="' . $par[0] . '"[^>]*>)[^<]*(<)~', function ($m) use ($v, $e) { return $m[1] . $e($v) . $m[2]; }, $tpl, 1);
  }
}

iv_marca('total', $IV_T0);
header('Server-Timing: ' . implode(', ', $IV_TIEMPOS));
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');
echo $tpl;
