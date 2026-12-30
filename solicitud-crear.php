<?php
/**
 * Invitame — LA INVITACIÓN SE CREA SOLA AL ENVIAR EL FORMULARIO.
 *
 * ⭐ ESTE ARCHIVO ES EL OBJETIVO DE MAKI, HECHO CÓDIGO.
 *   *«El objetivo de todo esto es que los novios completen el formulario y su
 *   panel y todo se guarde y la invitación se cree sola. El trabajo de Jazmín
 *   es verificar que la invitación esté ok y poder enviarla.»* (8/9/2026)
 *
 *   Antes, el formulario guardaba una SOLICITUD y ahí terminaba: la invitación
 *   no existía hasta que alguien la abría en el panel, tocaba «Cargar en el
 *   editor» y publicaba. Ahora nace armada.
 *
 * QUÉ CREA, DE UNA
 *   · `inv_eventos/{slug}`            → la invitación
 *   · `inv_invitados/{slug}__{token}` → un pase por invitado, con su QR
 *   · `inv_paneles/{slug}__{clave}`   → el panel de los novios
 *   · `inv_privado/{slug}`            → la clave del panel y el contacto
 *
 * ⚠️⚠️ EL MAPEO NO ESTÁ ACÁ, Y NO TIENE QUE ESTAR.
 *   Traducir el formulario a una invitación son 62 campos, y ya está escrito
 *   UNA vez en `/solicitud-a-evento.js`, que es el mismo que usa el panel. Si
 *   se copiara acá en PHP, el día que se agregue un campo en un solo lado el
 *   dato del cliente se perdería EN SILENCIO. Por eso el navegador manda el
 *   objeto ya mapeado y este archivo se ocupa de lo que el navegador NO puede
 *   decidir: la dirección, las claves, los tokens y el estado.
 *
 * ⚠️ ES UNA PUERTA PÚBLICA Y ANÓNIMA. Cualquiera puede llamarla. Por eso:
 *   1. La dirección tiene que estar LIBRE. Si ya existe, se corta. Sin esto,
 *      alguien podría pisarle la invitación a una pareja mandando su mismo
 *      slug. Es el control más importante de todo el archivo.
 *   2. Se comprueba que la solicitud EXISTA y que el nombre coincida: el
 *      pedido tiene que venir de un formulario de verdad, no de la nada.
 *   3. Freno por IP y global.
 *   4. Hay una lista de campos que el cliente NO puede mandar. Los pone el
 *      servidor, pase lo que pase (ver `PROHIBIDOS`).
 *
 * ⚠️ LOS TOKENS DE LOS INVITADOS SE GENERAN ACÁ, no se aceptan los del
 *    navegador. Un token es la llave del QR de esa persona: si lo eligiera
 *    quien pide, podría fabricarse pases adivinables.
 *
 * ⭐ EL INTERRUPTOR DE LOS DOS MODOS ESTÁ ABAJO, EN UNA SOLA LÍNEA.
 */

header('Content-Type: application/json; charset=utf-8');

/* ============================================================================
   ⭐⭐ EL INTERRUPTOR — los dos modos que pidió Maki

   false → MODO CONTROL DE CALIDAD  (el de hoy)
           La invitación nace «por-revisar»: existe y está armada, pero el link
           no muestra nada hasta que el equipo la aprueba. Jazmín la mira con su
           link de revisión y la entrega.

   true  → MODO AUTOMÁTICO  (el plan de Maki)
           Nace «entregada»: el cliente termina el formulario y ya tiene su
           invitación funcionando, con su link.

   Maki, 8/9/2026: «hoy es la 1, pero quiero dejar todo listo para que pueda
   verla en vivo... así que las dos opciones quiero ya tenerlas».
   Las dos ramas están escritas y probadas. Se cambia ESTA línea y nada más.
   ============================================================================ */
$ENTREGA_AUTOMATICA = false;  /* APAGADO el 8/9/2026: Maki quiere que Jazmin haga el control de calidad. La rama automatica queda construida y probada. */

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  http_response_code(405);
  echo json_encode(array('ok' => false, 'error' => 'metodo'));
  exit;
}

$PROJECT = 'invitame-9b51f';
$APIKEY  = 'AIzaSyBXWZc9xdpXx7HCkJfxcyofgI00buNlIXc';
$FS      = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents/';

/* Una invitación con galería y personas pesa; 400 KB es holgado y corta el abuso. */
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 400000) {
  http_response_code(413);
  echo json_encode(array('ok' => false, 'error' => 'muy-grande'));
  exit;
}
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = array();

$ev      = isset($in['evento']) && is_array($in['evento']) ? $in['evento'] : null;
$solicId = preg_replace('/[^A-Za-z0-9_\-]/', '', (string)($in['solicId'] ?? ''));

if (!$ev || $solicId === '') {
  http_response_code(400);
  echo json_encode(array('ok' => false, 'error' => 'faltan-datos'));
  exit;
}

/* ANTI-ROBOTS (6/10/2026): campo trampa, tiempo mínimo y Turnstile si está
   configurado. Ver /anti-robot-lib.php. */
require_once __DIR__ . '/anti-robot-lib.php';
$robot = iv_anti_robot($in);
if ($robot !== '') {
  http_response_code(403);
  echo json_encode(array('ok' => false, 'error' => 'anti-robot', 'motivo' => $robot));
  exit;
}

/* ---------------------------------------------------------------------------
   LO QUE EL CLIENTE NO PUEDE MANDAR, PASE LO QUE PASE.
   Se borra de lo que llegó y lo pone el servidor más abajo.
   ⚠️ `paquete` está en la lista a propósito: si el cliente pudiera elegir su
      propio plan, se regalaría el Platinum solo.
   --------------------------------------------------------------------------- */
$PROHIBIDOS = array(
  'estado', 'revision', 'ver', 'nEvento', 'orden', 'privado',
  /* ⚠️⚠️ `paquete` y `extras` FALTABAN DE VERDAD. El comentario de arriba decía
     desde el primer día que estaban en la lista, y no estaban: probado el
     8/9/2026 mandando el pedido a mano, la invitación nació con
     `paquete: platinum`. Nadie se prendía una función —eso ya está trabado más
     abajo— pero Jazmín abría el panel, leía «Platinum» y se las prendía ella,
     de buena fe. El engaño no era a la máquina: era a la persona.
     ★ Un comentario que dice lo que el código debería hacer no lo hace. */
  'paquete', 'extras',
  'creadoPor', 'creadoEl', 'guardadoPor', 'guardadoEl', '_solicId',
  'c_clave-del-panel-de-los-novios', 'c_contrasena-para-el-evento',
);
/* ★ 27/10/2026 (Jazmín): «cuando completamos el formulario, en la plataforma no
   aparece con la clave». La clave de la compra (el N° de orden, ej. AML20095)
   es sólo una etiqueta para encontrar la venta: no abre nada. Se guarda la que
   escribió el formulario, limpia; y si el link del CRM trae la suya, manda ésa
   (más abajo). */
$ordenCliente = (isset($ev['orden']) && is_string($ev['orden'])) ? strtoupper(trim($ev['orden'])) : '';
if (!preg_match('/^[A-Z0-9][A-Z0-9 _-]{1,29}$/', $ordenCliente)) $ordenCliente = '';
foreach ($PROHIBIDOS as $k) { unset($ev[$k]); }
/* ★ 6/10/2026 — SEGURIDAD: la portada sólo puede ser una foto de NUESTRA cuenta de
   Cloudinary (es lo único que sube el formulario). Ver la nota en i/index.php. */
if (isset($ev['cover']) && !(is_string($ev['cover']) &&
    preg_match('~^https://res\.cloudinary\.com/oc8cgqt4/[^\s"\'<>()\\\\]+$~', $ev['cover']))) {
  unset($ev['cover']);
}
if (isset($ev['fx']) && is_array($ev['fx'])) {
  /* los interruptores de VENTA de las muestras: los teléfonos de Invítame y el
     llamado «¿quieres la tuya?». En la invitación de un cliente no van nunca. */
  unset($ev['fx']['muestra']);
  unset($ev['fx']['paquete']);
  /* ⚠️ Y el código de la galería de invitados. Es el que apunta a UNA fiesta en
     el Worker: si el cliente pudiera mandarlo, entraría a la galería de otra
     pareja —ver sus fotos, o llenársela—. Lo da de alta el panel y nadie más.
     `vestir.js` ya lo limpia al copiar una muestra, pero eso corre en el
     navegador: acá se limpia otra vez, del lado que manda. */
  if (isset($ev['fx']['galeria']) && is_array($ev['fx']['galeria'])) {
    unset($ev['fx']['galeria']['gid']);
  }
}

$slug = preg_replace('/[^a-z0-9\-]/', '', strtolower((string)($ev['slug'] ?? '')));
if ($slug === '' || strlen($slug) < 3) {
  http_response_code(400);
  echo json_encode(array('ok' => false, 'error' => 'direccion'));
  exit;
}
$ev['slug'] = $slug;

/* Freno anti-abuso. Bajo a propósito: una persona crea UNA invitación. */
$rutaLim = __DIR__ . '/invitame-limite.php';
if (is_readable($rutaLim)) {
  include_once $rutaLim;
  iv_frenar(array(
    array('sc-ip-' . iv_ip(), 6,   3600),
    array('sc-glob',          150, 3600),
  ));
}

// ---------- helper HTTP ----------
function pedir($url, $metodo = 'GET', $cuerpo = null, $headers = array()) {
  $ch = curl_init($url);
  $opt = array(
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CUSTOMREQUEST  => $metodo,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT        => 20,
    CURLOPT_SSL_VERIFYPEER => true,
  );
  if ($cuerpo !== null) {
    $opt[CURLOPT_POSTFIELDS] = $cuerpo;
    $headers[] = 'Content-Type: application/json';
  }
  if ($headers) $opt[CURLOPT_HTTPHEADER] = $headers;
  curl_setopt_array($ch, $opt);
  $r = curl_exec($ch);
  $c = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return array($r, $c);
}

/* ---------------------------------------------------------------------------
   De un valor de PHP al formato de Firestore.
   ⚠️ Una lista vacía y un objeto vacío se ven IGUAL en PHP (array()). Se
      resuelve mirando si las claves son 0,1,2…: si lo son, es lista.

   ⚠⚠ Y LO VACÍO DIRECTAMENTE NO SE ESCRIBE. Acá se pagó un bug feo:
      `fx.dresscode`, `fx.motivo` y `fx.calendario` llegan vacíos desde el
      formulario. Como PHP no distingue `{}` de `[]`, se guardaban como LISTA
      vacía. Después Jazmín escribía ahí adentro desde el panel, y el dato
      **no se guardaba y no daba ningún error**: una propiedad puesta sobre un
      array desaparece al convertirlo a JSON.
      Un grupo ausente y un grupo vacío son lo mismo para el panel y para el
      motor (los dos hacen `|| {}`), así que la salida limpia es no escribirlo.
      Así el primero que escriba lo crea bien, del tipo que corresponda.
   --------------------------------------------------------------------------- */
function estaVacio($v) { return is_array($v) && count($v) === 0; }
function aFirestore($v) {
  if (is_null($v))  return array('nullValue' => null);
  if (is_bool($v))  return array('booleanValue' => $v);
  if (is_int($v))   return array('integerValue' => (string)$v);
  if (is_float($v)) return array('doubleValue' => $v);
  if (is_string($v)) return array('stringValue' => $v);
  if (is_array($v)) {
    $esLista = ($v === array()) || (array_keys($v) === range(0, count($v) - 1));
    if ($esLista) {
      $vals = array();
      foreach ($v as $x) $vals[] = aFirestore($x);
      return array('arrayValue' => array('values' => $vals));
    }
    $campos = array();
    foreach ($v as $k => $x) { if (estaVacio($x)) continue; $campos[$k] = aFirestore($x); }
    return array('mapValue' => array('fields' => $campos));
  }
  return array('stringValue' => (string)$v);
}
function docDe($arr) {
  $campos = array();
  foreach ($arr as $k => $v) { if (estaVacio($v)) continue; $campos[$k] = aFirestore($v); }
  return array('fields' => $campos);
}

/* Sin `l`, `o`, `0` ni `1`: se confunden al dictarlas por teléfono. */
function codigo($largo) {
  $abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  $s = '';
  for ($i = 0; $i < $largo; $i++) $s .= $abc[random_int(0, strlen($abc) - 1)];
  return $s;
}

// ---------- 3. credenciales del sistema ----------
$PANEL_USER = ''; $PANEL_PASS = '';
$candidatos = array();
$dir = __DIR__;
for ($i = 0; $i < 6; $i++) {
  $candidatos[] = $dir . '/invitame-panel.php';
  $candidatos[] = $dir . '/invitame-config.php';
  $padre = dirname($dir);
  if ($padre === $dir) break;
  $dir = $padre;
}
if (isset($_SERVER['DOCUMENT_ROOT'])) {
  $candidatos[] = dirname($_SERVER['DOCUMENT_ROOT']) . '/invitame-panel.php';
  $candidatos[] = dirname(dirname($_SERVER['DOCUMENT_ROOT'])) . '/invitame-panel.php';
}
foreach (array_unique($candidatos) as $ruta) {
  if (!is_readable($ruta)) continue;
  include $ruta;
  if ($PANEL_USER !== '' && $PANEL_PASS !== '') break;
}
if ($PANEL_USER === '' || $PANEL_PASS === '') {
  echo json_encode(array('ok' => false, 'error' => 'sin-config'));
  exit;
}
list($ra, $ca) = pedir(
  'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' . $APIKEY,
  'POST',
  json_encode(array('email' => $PANEL_USER, 'password' => $PANEL_PASS, 'returnSecureToken' => true))
);
if ($ca != 200) { echo json_encode(array('ok' => false, 'error' => 'login')); exit; }
$sesion  = json_decode($ra, true);
$idToken = isset($sesion['idToken']) ? $sesion['idToken'] : '';
if ($idToken === '') { echo json_encode(array('ok' => false, 'error' => 'login')); exit; }
$auth = array('Authorization: Bearer ' . $idToken);

// ---------- 1. ⚠️ ¿la dirección está libre? EL CONTROL MÁS IMPORTANTE ----------
/* ⚠️ SE PREGUNTA CON LA SESIÓN DEL SISTEMA, NO CON LA apiKey.  (15/10/2026)
   Con las reglas de «sólo el equipo», una dirección que NO existe contesta 403
   a un pedido anónimo (la regla mira `resource.data` y no hay documento), y una
   invitación PRIVADA que sí existe también contesta 403. Con la sesión, 404 es
   «libre» y 200 es «ocupada», sin ambigüedad.
   Una invitación existente NO se pisa jamás.
   ★ 15/10/2026: antes, si la dirección estaba ocupada (dos «Camila y Tomás»
   en el mismo año es de lo más normal), se cortaba acá y la invitación NO se
   creaba — en silencio para el cliente, y Jazmín la tenía que armar a mano.
   Ahora se busca la siguiente libre: camila-y-tomas-2, -3… Sigue sin pisarse
   nada: cada una se pregunta antes de usarla. */
$base = $slug;
$libre = false;
for ($n = 1; $n <= 30; $n++) {
  $cand = ($n === 1) ? $base : ($base . '-' . $n);
  list($re, $ce) = pedir($FS . 'inv_eventos/' . rawurlencode($cand), 'GET', null, $auth);
  if ($ce == 404) { $slug = $cand; $libre = true; break; }
  if ($ce != 200) break;   /* Firestore no contestó bien: no se arriesga */
}
if (!$libre) {
  http_response_code(409);
  echo json_encode(array('ok' => false, 'error' => 'direccion-ocupada', 'slug' => $base));
  exit;
}
$ev['slug'] = $slug;

// ---------- 1b. ★ EL MAPA Y EL CLIMA, SOLOS (15/10/2026) ----------
/* Maki: «en el Google Maps tiene que poner la dirección, y las coordenadas se
   tienen que hacer solas». El cliente escribe la dirección y nada más.
     · Si pegó un link de Google Maps (también los cortos maps.app.goo.gl), se
       sigue el link y se sacan las coordenadas de adentro.
     · Si no, se busca la dirección en OpenStreetMap (Nominatim).
   Sólo un resultado PRECISO (calle o más fino) va al mapa: un punto en el
   centro de la ciudad sería peor que la búsqueda de Google por la dirección
   escrita, que es lo que la invitación usa si `evNmaps` queda vacío.
   Para el CLIMA alcanza con la ciudad: va a `climaCoords`.
   ⚠️ Si nada contesta, no pasa nada: queda como antes (mapa por la dirección
      escrita, sin clima). Nunca frena la creación de la invitación. */
function coordsDeTexto($s) {
  $s = (string)$s;
  if (preg_match('~(-?\d{1,3}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})~', $s, $m)) return array($m[1], $m[2]);
  if (preg_match('~@(-?\d+\.\d+),(-?\d+\.\d+)~', $s, $m)) return array($m[1], $m[2]);
  if (preg_match('~!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)~', $s, $m)) return array($m[1], $m[2]);
  return null;
}
function seguirLink($url) {
  if (!preg_match('~^https?://(maps\.app\.goo\.gl|goo\.gl/maps|(www\.)?google\.[a-z.]+/maps|maps\.google\.[a-z.]+)~i', $url)) return '';
  $ch = curl_init($url);
  curl_setopt_array($ch, array(CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 6,
    CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 8, CURLOPT_USERAGENT => 'Mozilla/5.0 (Invitame)', CURLOPT_RANGE => '0-60000'));
  $cuerpo = (string)curl_exec($ch);
  $fin = (string)curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
  curl_close($ch);
  return $fin . ' ' . substr($cuerpo, 0, 60000);
}
function buscarDireccion($q) {
  $ch = curl_init('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=0&q=' . rawurlencode($q));
  curl_setopt_array($ch, array(CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 8,
    CURLOPT_USERAGENT => 'Invitame/1.0 (info@invitameok.com)', CURLOPT_HTTPHEADER => array('Accept-Language: es')));
  $r = curl_exec($ch); curl_close($ch);
  $j = json_decode((string)$r, true);
  if (!is_array($j) || !isset($j[0]['lat'])) return null;
  return array('lat' => $j[0]['lat'], 'lon' => $j[0]['lon'], 'rank' => (int)($j[0]['place_rank'] ?? 0));
}
$climaCoords = '';
$busquedas = 0;
for ($i = 1; $i <= 3; $i++) {
  $kM = 'ev' . $i . 'maps';
  $link = trim((string)($ev[$kM] ?? ''));
  $dir  = trim((string)($ev['ev' . $i . 'dir'] ?? ''));
  $c = $link !== '' ? coordsDeTexto($link) : null;
  if (!$c && $link !== '' && preg_match('~^https?://~i', $link)) $c = coordsDeTexto(seguirLink($link));
  if ($c) {
    $ev[$kM] = $c[0] . ', ' . $c[1];
    if ($climaCoords === '') $climaCoords = $ev[$kM];
    continue;
  }
  if ($dir === '' || $busquedas >= 3) continue;
  if ($busquedas > 0) usleep(1100000);   /* Nominatim pide una búsqueda por segundo */
  $busquedas++;
  $g = buscarDireccion($dir);
  if (!$g) continue;
  $par = round((float)$g['lat'], 6) . ', ' . round((float)$g['lon'], 6);
  if ($g['rank'] >= 26 && $link === '') $ev[$kM] = $par;   /* calle o más fino: va al mapa */
  if ($climaCoords === '' && $g['rank'] >= 12) $climaCoords = $par;
}
if ($climaCoords !== '' && empty($ev['climaCoords'])) $ev['climaCoords'] = $climaCoords;

// ---------- 3b. ¿la solicitud existe y es ésta? ----------
/* ⚠️ ESTO VA DESPUÉS DEL LOGIN, Y NO ES CAPRICHO. La primera versión lo leía
   con la apiKey a secas y siempre contestaba «sin-solicitud»: `inv_solicitudes`
   se puede CREAR desde el navegador pero NO se puede LEER sin sesión —y está
   bien que así sea: ahí están los teléfonos y los mails de todos los que
   pidieron presupuesto. Con la sesión del sistema, se lee. */
list($rs, $cs) = pedir($FS . 'inv_solicitudes/' . rawurlencode($solicId) . '', 'GET', null, $auth);
if ($cs != 200) {
  http_response_code(404);
  echo json_encode(array('ok' => false, 'error' => 'sin-solicitud'));
  exit;
}
$sol = json_decode($rs, true);
$campos = isset($sol['fields']) ? $sol['fields'] : array();
$n1Sol = isset($campos['n1']['stringValue']) ? trim($campos['n1']['stringValue']) : '';
$n1Ev  = trim((string)($ev['n1'] ?? ''));
if ($n1Sol === '' || mb_strtolower($n1Sol) !== mb_strtolower($n1Ev)) {
  /* Lo que llegó no se corresponde con la solicitud que dice ser. */
  http_response_code(400);
  echo json_encode(array('ok' => false, 'error' => 'no-coincide'));
  exit;
}


/* ---------- 3c. ⭐ LA MARCA DECIDE EL MODO DE ENTREGA ----------
   Maki, 8/9/2026: «por ahora quiero que Jazmín haga el control de calidad, pero
   el otro sistema seguro lo use con otra marca». Por eso el modo no vive en una
   línea de código sino en `inv_privado/__marcas`, que ella prende y apaga desde el
   panel. Dos marcas pueden estar en modos distintos AL MISMO TIEMPO.

   ⚠️ SI LA MARCA NO EXISTE, MANDA EL INTERRUPTOR DE ARRIBA (hoy: control de
      calidad). El modo seguro es siempre el que revisa: una invitación de más
      escondida no le arruina el día a nadie; una entregada sin mirar, sí.

   ⚠️ La marca la manda el navegador (`/crear.html?marca=…`). Lo peor que puede
      hacer alguien mintiendo ahí es entregarse SU PROPIA invitación antes de
      tiempo. No abre ninguna otra puerta: el paquete, el estado y las claves los
      sigue poniendo el servidor. */
$marca = preg_replace('/[^a-z0-9\-]/', '', strtolower((string)($in['marca'] ?? 'invitame')));
if ($marca === '') $marca = 'invitame';
/* ⚠️ El ajuste vive en `inv_privado/__marcas`, en un campo `json`, y NO en una
   coleccion propia: `inv_marcas` da permission-denied (medido). Ver marcas.php. */
list($rm, $cm) = pedir($FS . 'inv_privado/__marcas', 'GET', null, $auth);
if ($cm == 200) {
  $dm = json_decode($rm, true);
  if (isset($dm['fields']['json']['stringValue'])) {
    $lista = json_decode($dm['fields']['json']['stringValue'], true);
    if (is_array($lista)) {
      foreach ($lista as $mk) {
        if (isset($mk['id']) && $mk['id'] === $marca) {
          $ENTREGA_AUTOMATICA = !empty($mk['entregaAutomatica']);
          break;
        }
      }
    }
  }
}

/* ---------- 3d. ⭐⭐ EL CLIENTE NO PUEDE PRENDERSE UNA FUNCIÓN PAGA ---------
   Regla comercial de Maki, en `/paquetes.js`: «el gratis nunca lleva un leader».

   La pantalla del formulario no ofrece ningún interruptor, así que por ahí no
   entra nadie. Pero el navegador manda el evento ENTERO a este archivo, y hasta
   hoy los interruptores llegaban tal cual: cualquiera que supiera armar el
   pedido a mano podía nacer con el filtro, la galería de invitados, el pase con
   voz y la raspadita prendidos. O sea, regalarse justo lo único que no se
   regala. Un candado en la pantalla no sirve: el candado va acá.

   Las funciones pagas se prenden en UN solo lugar: el panel, cuando el equipo
   verifica qué compró. Acá nacen todas apagadas, sin excepción.

   ⚠️ LA LISTA NO SE COPIA. Se lee de `/paquetes.js`, que es el único archivo
      que decide qué es pago (`clase: 'leader'` o `'killer'`). Si mañana una
      función cambia de clase, esto se entera solo. */
$interruptoresPagos = array();
$tablaPaquetes = @file_get_contents(__DIR__ . '/paquetes.js');
if ($tablaPaquetes !== false) {
  if (preg_match_all("~clase:\\s*'(?:leader|killer)'\\s*,\\s*interruptor:\\s*'([A-Za-z0-9_.-]+)'~", $tablaPaquetes, $mp)) {
    $interruptoresPagos = $mp[1];
  }
}
foreach ($interruptoresPagos as $ruta) {
  /* ★ 23/10/2026 (Jazmín): «que la raspadita siempre esté tapada por
     predeterminado». Apagada, la sección decía «Raspa para revelar» con la
     fecha a la vista. Queda como la trae la muestra (prendida); si no la
     compró, el equipo la destilda en el panel. */
  if ($ruta === 'fx.raspadita.encendido') continue;
  $partes = explode('.', $ruta);          /* fx.filtro.encendido */
  /* ★ 30/10/2026: un interruptor suelto (c_habilitar-trivia) también se apaga */
  if (count($partes) < 2) { if (array_key_exists($ruta, $ev)) $ev[$ruta] = false; continue; }
  $ref = &$ev;
  $ok = true;
  for ($k = 0; $k < count($partes) - 1; $k++) {
    $p = $partes[$k];
    if (!isset($ref[$p]) || !is_array($ref[$p])) { $ok = false; break; }
    $ref = &$ref[$p];
  }
  if ($ok) $ref[$partes[count($partes) - 1]] = false;
  unset($ref);
}

/* ---------- 3e. ⭐ EL PAQUETE QUE COMPRÓ — el link del CRM (15/10/2026) ----------
   Maki: «el formulario se achica, depende de lo contratado». Jazmín copia
   desde la venta en el CRM un link `crear.html?f=<código>`. El código apunta a
   `inv_formularios/<código>` = { paquete, extras, clave, … }, que crea el CRM.

   ⚠️ EL CÓDIGO SE LEE DE LA SOLICITUD GUARDADA (`$campos`), no del evento que
      manda el navegador. Y el paquete se lee de `inv_formularios`, que sólo
      escribe el equipo: el cliente no puede subirse de paquete tocando nada.
   ⚠️ LA TABLA NO SE COPIA: qué trae cada paquete se lee de `/paquetes.js`
      (BASE, DE_PREMIUM, DE_PLATINUM) igual que la lista de funciones pagas.
      Si no se puede leer, no se prende nada y se avisa en el pedido especial.
   ⚠️ DOS FUNCIONES NO SE PRENDEN SOLAS, a propósito:
      · la galería de los invitados (Invítame Live): sin el alta de la
        galería (el botón «Crear la galería» del panel) no anda, y prenderla
        vacía le mentiría al panel. Se avisa a Jazmín.
      · el pase con voz: sólo si el cliente grabó su mensaje. Un pase mudo
        prendido no muestra nada. */
function listaJs($s) {
  preg_match_all("~'([A-Za-z0-9_]+)'~", $s, $m);
  return $m[1];
}
function paquetesIncluye($js, $plan, $extras) {
  if (!is_string($js) || $js === '') return null;
  if (!preg_match('~var BASE = \[([^\]]*)\]~s', $js, $mb)) return null;
  /* 26/10/2026: PLUS entre Estándar y Premium (DE_PREMIUM ahora sale de DE_PLUS) */
  if (!preg_match('~var DE_PLUS = BASE\.concat\(\[([^\]]*)\]\)~s', $js, $mpl)) return null;
  if (!preg_match('~var DE_PREMIUM = DE_PLUS\.concat\(\[([^\]]*)\]\)~s', $js, $mp)) return null;
  if (!preg_match('~var DE_PLATINUM = DE_PREMIUM\.concat\(\[([^\]]*)\]\)~s', $js, $ml)) return null;
  $base = listaJs($mb[1]); $plus = array_merge($base, listaJs($mpl[1]));
  $pre = array_merge($plus, listaJs($mp[1])); $pla = array_merge($pre, listaJs($ml[1]));
  $planes = array('estandar' => $base, 'plus' => $plus, 'premium' => $pre, 'platinum' => $pla);
  if (!isset($planes[$plan])) return null;
  return array_values(array_unique(array_merge($planes[$plan], $extras)));
}
$avisoPaquete = array();
$formToken = isset($campos['formToken']['stringValue']) ? trim($campos['formToken']['stringValue']) : '';
if (preg_match('/^[a-z0-9]{12,40}$/i', $formToken)) {
  list($rf, $cf) = pedir($FS . 'inv_formularios/' . rawurlencode($formToken), 'GET', null, $auth);
  if ($cf == 200) {
    $df = json_decode($rf, true);
    $ff = isset($df['fields']) ? $df['fields'] : array();
    $plan = isset($ff['paquete']['stringValue']) ? $ff['paquete']['stringValue'] : '';
    $extras = array();
    if (isset($ff['extras']['arrayValue']['values'])) {
      foreach ($ff['extras']['arrayValue']['values'] as $x) {
        if (isset($x['stringValue']) && preg_match('/^[A-Za-z0-9_]+$/', $x['stringValue'])) $extras[] = $x['stringValue'];
      }
    }
    $incluye = paquetesIncluye($tablaPaquetes, $plan, $extras);
    if ($incluye === null) {
      $avisoPaquete[] = 'No se pudo leer el paquete del link (' . $plan . '): revisarlo y prender las funciones a mano.';
    } else {
      if (!isset($ev['fx']) || !is_array($ev['fx'])) $ev['fx'] = array();
      $ev['fx']['paquete'] = array('plan' => $plan, 'extras' => $extras);
      /* la clave de la venta que puso el CRM manda sobre la tipeada */
      $claveCrm = isset($ff['clave']['stringValue']) ? strtoupper(trim($ff['clave']['stringValue'])) : '';
      if (preg_match('/^[A-Z0-9][A-Z0-9 _-]{1,29}$/', $claveCrm)) $ordenCliente = $claveCrm;
      $NOMBRES = array('estandar' => 'Estándar', 'plus' => 'Plus', 'premium' => 'Premium', 'platinum' => 'Platinum');
      $avisoPaquete[] = 'PAQUETE: ' . (isset($NOMBRES[$plan]) ? $NOMBRES[$plan] : $plan) .
                        (count($extras) ? ' + extras: ' . implode(', ', $extras) : '') . ' (del link del CRM).';
      /* las funciones pagas con interruptor: [nombre, ruta] desde paquetes.js */
      preg_match_all("~(\w+):\s*\{\s*nombre:\s*'[^']*',\s*clase:\s*'(?:leader|killer)',\s*interruptor:\s*'([A-Za-z0-9_.-]+)'~", $tablaPaquetes, $mf, PREG_SET_ORDER);
      foreach ($mf as $f) {
        $func = $f[1]; $ruta = $f[2];
        if (!in_array($func, $incluye, true)) continue;
        if ($func === 'galeriaInvitados') {
          /* ★ 29/12/2026 (Jazmín: «si es PLATINUM, que se cree sola la galería»): nace PRENDIDA y sin
             código; el primer «Guardar y publicar» del panel la da de alta sola (galeria-alta.php).
             Sin código la invitación no muestra nada de la galería (efectos/galeria.js). */
          if (!isset($ev['fx']['galeria']) || !is_array($ev['fx']['galeria'])) $ev['fx']['galeria'] = array();
          $ev['fx']['galeria']['encendido'] = true;
          $ev['fx']['galeria']['vidriera'] = false;
          unset($ev['fx']['galeria']['gid']);
          $avisoPaquete[] = 'Incluye Invítame Live: la galería ya está prendida y se crea sola al tocar «Guardar y publicar».';
          continue;
        }
        if ($func === 'paseVoz' && empty($ev['fx']['pasevoz']['audio'])) {
          $avisoPaquete[] = 'Incluye pase con voz pero el cliente no grabó su mensaje: queda apagado hasta que lo mande.';
          continue;
        }
        $partes = explode('.', $ruta);
        /* ★ 30/10/2026: la trivia (c_habilitar-trivia) es un campo suelto, sin punto:
           antes nunca se prendía en Premium/Platinum. */
        if (count($partes) < 2) { $ev[$ruta] = true; continue; }
        $ref = &$ev;
        for ($k = 0; $k < count($partes) - 1; $k++) {
          $p = $partes[$k];
          if (!isset($ref[$p]) || !is_array($ref[$p])) $ref[$p] = array();
          $ref = &$ref[$p];
        }
        $ref[$partes[count($partes) - 1]] = true;
        unset($ref);
      }
      if (in_array('accesoQR', $incluye, true)) $avisoPaquete[] = 'Incluye control de acceso QR.';
      /* 26/10/2026: el PLUS nace con el pase simple (cantidad de personas + frase, sin nombre ni QR) */
      if (in_array('paseCantidad', $incluye, true) && !in_array('pases', $incluye, true)) {
        if (!isset($ev['fx']['pase']) || !is_array($ev['fx']['pase'])) $ev['fx']['pase'] = array();
        $ev['fx']['pase']['modo'] = 'simple';
        $avisoPaquete[] = 'Incluye cantidad de invitados y frase: armá cada link en CONFIRMACIÓN → «Armar el link de cada invitado».';
      }
    }
  } else {
    $avisoPaquete[] = 'El link del formulario traía un código de paquete que no existe: revisar con ventas qué compró.';
  }
}
if (count($avisoPaquete)) {
  $prev = isset($ev['c_pedido-especial-del-cliente']) ? trim((string)$ev['c_pedido-especial-del-cliente']) : '';
  $ev['c_pedido-especial-del-cliente'] = implode("\n", $avisoPaquete) . ($prev !== '' ? "\n\n" . $prev : '');
}

// ---------- 4. lo que pone el SERVIDOR, no el cliente ----------
$ahora    = gmdate('Y-m-d\TH:i:s\Z');
$clave    = codigo(8);          // la del panel de los novios
$revision = codigo(14);         // el código del link de revisión
$estado   = $ENTREGA_AUTOMATICA ? 'entregada' : 'por-revisar';

$ev['estado']   = $estado;
if ($ordenCliente !== '') $ev['orden'] = $ordenCliente;
$ev['revision'] = $revision;
$ev['privado']  = false;
$ev['marca']    = $marca;   /* de qué marca es esta invitación */

/* Los invitados salen del evento: van a su propia colección. */
$invitados = array();
if (isset($ev['invitados']) && is_array($ev['invitados'])) $invitados = $ev['invitados'];
unset($ev['invitados']);
if (count($invitados) > 300) $invitados = array_slice($invitados, 0, 300);

// ---------- 5. la invitación ----------
list($rc, $cc) = pedir($FS . 'inv_eventos/' . rawurlencode($slug), 'PATCH', json_encode(docDe($ev)), $auth);
if ($cc < 200 || $cc >= 300) {
  echo json_encode(array('ok' => false, 'error' => 'crear-evento', 'detalle' => 'http' . $cc . ' ' . substr((string)$rc, 0, 200)));
  exit;
}

// ---------- 6. un pase por invitado ----------
/* ⚠️ El token lo genera ESTE archivo. Ver la nota de arriba. */
$tokens = array();
$fallados = 0;
foreach ($invitados as $g) {
  if (!is_array($g)) continue;
  $nombre = trim((string)($g['n'] ?? ''));
  if ($nombre === '') continue;
  $tok  = codigo(10);
  $per  = (int)($g['p'] ?? 1); if ($per < 1 || $per > 30) $per = 1;
  $mesa = trim((string)($g['m'] ?? '-')); if ($mesa === '') $mesa = '-';
  $doc = docDe(array(
    'slug'         => $slug,
    'token'        => $tok,
    'nombre'       => mb_substr($nombre, 0, 120),
    'pases'        => $per,
    'mesa'         => mb_substr($mesa, 0, 20),
    'usosMax'      => $per,
    'usos'         => $per,
    'rsvp'         => 'pendiente',
    'restriccion'  => mb_substr(trim((string)($g['restriccion'] ?? '')), 0, 200),
    'updatedAt'    => $ahora,
  ));
  list($ri, $ci) = pedir($FS . 'inv_invitados/' . rawurlencode($slug . '__' . $tok), 'PATCH', json_encode($doc), $auth);
  if ($ci >= 200 && $ci < 300) $tokens[] = $tok; else $fallados++;
}

// ---------- 7. el panel de los novios ----------
$nombres = trim(trim((string)($ev['n1'] ?? '')) . (isset($ev['n2']) && $ev['n2'] !== '' ? ' & ' . $ev['n2'] : ''));
if ($nombres === '') $nombres = $slug;
pedir($FS . 'inv_paneles/' . rawurlencode($slug . '__' . $clave), 'PATCH', json_encode(docDe(array(
  'slug'        => $slug,
  'nombres'     => $nombres,
  'tokens'      => $tokens,
  'fechaTexto'  => (string)($ev['c_ceremonia-1-fecha-descripcion'] ?? ($ev['ev1fecha'] ?? '')),
  'actualizado' => $ahora,
))), $auth);

// ---------- 8. lo privado ----------
/* ⚠️ La clave del panel, el mail y el teléfono NO van en el documento del
   evento: ése lo lee cualquiera que tenga el link de la invitación. */
$contacto = array();
foreach (array('contactoNombre', 'contactoEmail', 'contactoWsp') as $k) {
  if (isset($campos[$k]['stringValue'])) $contacto[$k] = $campos[$k]['stringValue'];
}
pedir($FS . 'inv_privado/' . rawurlencode($slug), 'PATCH', json_encode(docDe(array_merge($contacto, array(
  'c_clave-del-panel-de-los-novios' => $clave,
  'solicitud'                       => $solicId,
  'creadoPor'                       => 'formulario-cliente',
  'creadoEl'                        => $ahora,
)))), $auth);

// ---------- 9. dejar anotado en la solicitud que ya se creó ----------
pedir($FS . 'inv_solicitudes/' . rawurlencode($solicId) .
      '?updateMask.fieldPaths=slugCreado&updateMask.fieldPaths=creadaEl',
      'PATCH', json_encode(docDe(array('slugCreado' => $slug, 'creadaEl' => $ahora))), $auth);

/* el link del CRM queda marcado con la invitación que creó */
if (preg_match('/^[a-z0-9]{12,40}$/i', $formToken)) {
  pedir($FS . 'inv_formularios/' . rawurlencode($formToken) .
        '?updateMask.fieldPaths=slugCreado&updateMask.fieldPaths=usadoEl&updateMask.fieldPaths=solicitud',
        'PATCH', json_encode(docDe(array('slugCreado' => $slug, 'usadoEl' => $ahora, 'solicitud' => $solicId))), $auth);
}

echo json_encode(array(
  'ok'        => true,
  'slug'      => $slug,
  'estado'    => $estado,
  'marca'     => $marca,
  'invitados' => count($tokens),
  'fallados'  => $fallados,
  /* El link para ver la invitación. En modo control de calidad lleva el código
     de revisión: es el que usa el equipo para mirarla antes de entregarla. */
  'link'      => 'https://invitameok.net/i/?e=' . rawurlencode($slug) .
                 ($estado === 'por-revisar' ? '&rev=' . $revision : ''),
  /* La clave del panel SÓLO se devuelve en modo automático, que es cuando el
     cliente se lleva todo de una. En modo control de calidad se la pasa el
     equipo al entregar. */
  'panel'     => $ENTREGA_AUTOMATICA
                   ? array('url' => 'https://invitameok.net/mi-panel.html?e=' . rawurlencode($slug),
                           'clave' => $clave)
                   : null,
));
