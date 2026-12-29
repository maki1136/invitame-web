<?php
/**
 * Invítame — EL TALLER: la cola de pedidos de ajustes de las invitaciones (9/12/2026)
 *
 * Maki: «una plataforma interna para automatizar el proceso de ajustes y
 * modificaciones de las invitaciones… las de catálogo las procesa la plataforma,
 * las personalizadas van a Aylen… se mantiene un registro del estado de cada
 * solicitud… acceso: Jazmín, Aylen y Paula». (doc del proyecto TALLER-…)
 *
 * ETAPA 1 (este archivo): la cola. Guarda cada pedido con su estado, quién lo
 * tiene, notas e historial. NO toca ninguna invitación: sólo LEE el evento para
 * mostrar a qué invitación corresponde.
 *
 * QUIÉN ENTRA: sólo correos de la lista $EQUIPO, con su sesión de Firebase
 * (la misma del panel). El token se verifica acá con Google, no en el navegador.
 *
 * DÓNDE SE GUARDA: inv_taller/{id} en Firestore, escrito con el usuario del
 * sistema (credenciales en invitame-panel.php, fuera del repo). Si las reglas de
 * Firestore no dejan escribir esa colección, cae a archivos JSON en una carpeta
 * privada fuera de public_html. En la respuesta va «guardado: firestore|archivo».
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); echo json_encode(array('ok' => false, 'error' => 'metodo')); exit; }

$PROJECT = 'invitame-9b51f';
$APIKEY  = 'AIzaSyBXWZc9xdpXx7HCkJfxcyofgI00buNlIXc';
$FS      = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents/';
$COL     = 'inv_taller';

/* Quién entra y qué rol tiene. Para sumar a alguien: agregar su correo acá. */
$EQUIPO = array(
  'littlemomentsok@gmail.com' => array('rol' => 'duena',  'nombre' => 'Maki'),
  'info@invitameok.com'       => array('rol' => 'jazmin', 'nombre' => 'Jazmín'),
  'aylen.invitame@gmail.com'  => array('rol' => 'aylen',  'nombre' => 'Aylen'),
  'ppau.lopez222@gmail.com'   => array('rol' => 'paula',  'nombre' => 'Paula'),
  'acunavaleria610@gmail.com' => array('rol' => 'valeria', 'nombre' => 'Valeria'),
);
$ESTADOS = array('nuevo', 'en-proceso', 'falta-info', 'para-aprobar', 'terminado', 'aprobado', 'entregado', 'cancelado');
$TIPOS   = array('catalogo', 'personalizado');
/* 11/12 (documento de Jazmín «Taller de diseño»): tres sectores. Los pedidos viejos son
   todos modificaciones. `tipo` sigue diciendo si la invitación es de catálogo o a medida
   (en una modificación, de qué sector viene la original). */
$SECTORES = array('predisenada', 'personalizada', 'modificacion', 'mejora');
/* 29/12/2026 · Maki: «lo del Taller estructura lo manejamos sólo yo y Jazmín»: el sector «mejora» sólo lo ven y tocan ellos (y la tarea). */
function puedeMejoras() { global $YO; return in_array($YO['rol'] ?? '', array('duena', 'jazmin', 'robot'), true); }
$DISENADORAS = array('Claude', 'Aylen', 'Paula', 'Valeria', 'Jazmín', 'Maki');
function sectorDe($p) { $s = (string)($p['sector'] ?? ''); return $s !== '' ? $s : 'modificacion'; }
/* 23/12/2026 · Maki: Aylen también carga pedidos. Ve los suyos (personalizados o asignados a ella)
   y además los que cargó ella, aunque se los haya asignado a otra. */
function esDeAylen($p) { return ($p['tipo'] ?? '') === 'personalizado' || sectorDe($p) === 'personalizada' || ($p['asignada'] ?? '') === 'Aylen' || ($p['creadoPor'] ?? '') === 'Aylen'; }

/* Archivos que mandan las clientas (Word, PDF, audios…): llegan como multipart, hasta 40 MB
   (Jazmín, 11/12/2026: «hay clientes que envían archivos con los ajustes… estaría bueno que
   también lo lea»). Todo lo demás sigue siendo JSON chico. */
$MULTI = stripos((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'multipart/form-data') === 0;
$MAXARCH = 40 * 1024 * 1024;
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > ($MULTI ? $MAXARCH + 200000 : 60000)) { http_response_code(413); echo json_encode(array('ok' => false, 'error' => 'muy-grande')); exit; }
if ($MULTI) { $in = $_POST; if (!$in && !$_FILES) { http_response_code(413); echo json_encode(array('ok' => false, 'error' => 'muy-grande-servidor')); exit; } }
else $in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = array();
$EXT_OK = array('docx','doc','pdf','txt','rtf','odt','pages','xlsx','xls','csv','pptx','ppt','key','jpg','jpeg','png','heic','heif','webp','gif','mp3','m4a','ogg','opus','wav','aac','mp4','mov','m4v','webm','zip');
function refArchivoOk($u) { return (bool)preg_match('#^archivo:[a-z0-9-]{8,40}__[A-Za-z0-9._-]{1,120}$#', $u); }
function adjuntoOk($u) { return refArchivoOk($u) || (bool)preg_match('#^https://res\.cloudinary\.com/oc8cgqt4/(image|video|raw)/upload/[A-Za-z0-9_./,:-]+$#', $u); }

function salir($arr, $code = 200) { http_response_code($code); echo json_encode($arr, JSON_UNESCAPED_UNICODE); exit; }
function limpio($v, $max = 200) {
  $v = is_string($v) ? $v : '';
  $v = strip_tags($v);
  $v = str_replace(array("\r\n", "\r"), "\n", $v);
  $v = preg_replace("/[ \t]+/u", ' ', $v);
  return trim(mb_substr($v, 0, $max));
}
function pedir($url, $metodo = 'GET', $cuerpo = null, $headers = array()) {
  $ch = curl_init($url);
  $opt = array(CURLOPT_RETURNTRANSFER => true, CURLOPT_CUSTOMREQUEST => $metodo, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 15, CURLOPT_SSL_VERIFYPEER => true);
  if ($cuerpo !== null) { $opt[CURLOPT_POSTFIELDS] = $cuerpo; $headers[] = 'Content-Type: application/json'; }
  if ($headers) $opt[CURLOPT_HTTPHEADER] = $headers;
  curl_setopt_array($ch, $opt);
  $r = curl_exec($ch); $c = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  return array($r, $c);
}
function aFirestore($v) {
  if (is_null($v))  return array('nullValue' => null);
  if (is_bool($v))  return array('booleanValue' => $v);
  if (is_int($v))   return array('integerValue' => (string)$v);
  if (is_float($v)) return array('doubleValue' => $v);
  if (is_string($v)) return array('stringValue' => $v);
  if (is_array($v)) {
    $esLista = ($v === array()) || (array_keys($v) === range(0, count($v) - 1));
    if ($esLista) { $vals = array(); foreach ($v as $x) $vals[] = aFirestore($x); return array('arrayValue' => array('values' => $vals)); }
    $campos = array(); foreach ($v as $k => $x) $campos[$k] = aFirestore($x);
    return array('mapValue' => array('fields' => (object)$campos));
  }
  return array('stringValue' => (string)$v);
}
function deFirestore($v) {
  if (!is_array($v)) return null;
  $k = array_key_first($v); $x = $v[$k];
  switch ($k) {
    case 'stringValue': case 'timestampValue': return (string)$x;
    case 'integerValue': return (int)$x;
    case 'doubleValue': return (float)$x;
    case 'booleanValue': return (bool)$x;
    case 'nullValue': return null;
    case 'arrayValue': $o = array(); foreach (($x['values'] ?? array()) as $y) $o[] = deFirestore($y); return $o;
    case 'mapValue': $o = array(); foreach (($x['fields'] ?? array()) as $kk => $y) $o[$kk] = deFirestore($y); return $o;
  }
  return null;
}
function docDe($arr) { $c = array(); foreach ($arr as $k => $v) $c[$k] = aFirestore($v); return array('fields' => (object)$c); }
function codigo($largo) { $abc = 'abcdefghijkmnpqrstuvwxyz23456789'; $s = ''; for ($i = 0; $i < $largo; $i++) $s .= $abc[random_int(0, strlen($abc) - 1)]; return $s; }

/* ---------- 1a. ¿es Claude, la tarea programada que revisa el Taller? (10/12/2026) ----------
   Maki: «vos entrás cada X momento, agarrás el pedido, lo arreglás y le devolvés el arreglo
   hecho» y «lo guardás vos, con copia antes». La tarea programada entra con una clave propia
   (en el repo sólo está su huella sha256, no la clave). Puede: leer los pedidos, leer la
   invitación del pedido y guardar en ella SÓLO si el pedido está abierto y es de esa
   invitación, siempre con copia antes (ver accion guardar_evento). */
$ROBOT_HUELLA = 'a35aedd5c5d4ecb93ea6f9ea9a543218c5fb75c6c660c76173dc2484a83cdff0';
$rk = (string)($_SERVER['HTTP_X_TALLER_ROBOT'] ?? '');
$YO = null;
if ($rk !== '') {
  if (!hash_equals($ROBOT_HUELLA, hash('sha256', $rk))) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $YO = array('mail' => 'robot', 'rol' => 'robot', 'nombre' => 'Claude');
}

/* ---------- 1b. ¿quién es? (token de Firebase verificado por Google) ---------- */
$tok = '';
if (!$YO) {
$hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
if (preg_match('/Bearer\s+(\S+)/', $hdr, $m)) $tok = $m[1];
if ($tok === '' && isset($in['token'])) $tok = (string)$in['token'];
if ($tok === '' || strlen($tok) > 4000) salir(array('ok' => false, 'error' => 'sin-sesion'), 401);
list($rl, $cl) = pedir('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' . $APIKEY, 'POST', json_encode(array('idToken' => $tok)));
$lk = json_decode((string)$rl, true);
$mail = strtolower((string)($lk['users'][0]['email'] ?? ''));
if ($cl != 200 || $mail === '') salir(array('ok' => false, 'error' => 'sesion-vencida'), 401);
if (!isset($EQUIPO[$mail])) salir(array('ok' => false, 'error' => 'sin-permiso', 'mail' => $mail), 403);
$YO = array('mail' => $mail, 'rol' => $EQUIPO[$mail]['rol'], 'nombre' => $EQUIPO[$mail]['nombre']);
}

/* ---------- 2. el usuario del sistema (para leer/escribir Firestore) ---------- */
$PANEL_USER = ''; $PANEL_PASS = '';
$cand = array(); $dir = __DIR__;
for ($i = 0; $i < 6; $i++) { $cand[] = $dir . '/invitame-panel.php'; $p = dirname($dir); if ($p === $dir) break; $dir = $p; }
if (isset($_SERVER['DOCUMENT_ROOT'])) { $cand[] = dirname($_SERVER['DOCUMENT_ROOT']) . '/invitame-panel.php'; $cand[] = dirname(dirname($_SERVER['DOCUMENT_ROOT'])) . '/invitame-panel.php'; }
foreach (array_unique($cand) as $ruta) { if (!is_readable($ruta)) continue; include $ruta; if ($PANEL_USER !== '' && $PANEL_PASS !== '') break; }
$auth = array();
if ($PANEL_USER !== '' && $PANEL_PASS !== '') {
  list($ra, $ca) = pedir('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' . $APIKEY, 'POST',
    json_encode(array('email' => $PANEL_USER, 'password' => $PANEL_PASS, 'returnSecureToken' => true)));
  $ses = json_decode((string)$ra, true);
  if ($ca == 200 && !empty($ses['idToken'])) $auth = array('Authorization: Bearer ' . $ses['idToken']);
}

/* ---------- 3. dónde se guarda: Firestore, y si no deja, archivos privados ---------- */
function carpeta($sub = '') {
  $base = isset($_SERVER['DOCUMENT_ROOT']) && $_SERVER['DOCUMENT_ROOT'] !== '' ? dirname($_SERVER['DOCUMENT_ROOT']) : dirname(__DIR__);
  $d = $base . '/invitame-taller' . ($sub !== '' ? '/' . $sub : '');
  if (!is_dir($d)) @mkdir($d, 0700, true);
  return $d;
}
$MODO = '';
function guardar($id, $doc, $col = null) {
  global $FS, $COL, $auth, $MODO;
  $copia = $col !== null;
  if ($col === null) $col = $COL;
  if ($auth && ($MODO !== 'archivo' || $copia)) {
    list($r, $c) = pedir($FS . $col . '/' . rawurlencode($id), 'PATCH', json_encode(docDe($doc)), $auth);
    if ($c >= 200 && $c < 300) { if (!$copia) $MODO = 'firestore'; return true; }
    if ($c != 403 && $c != 401) return false;
  }
  if (!$copia) $MODO = 'archivo';
  $f = carpeta($copia ? 'copias' : '') . '/' . preg_replace('/[^a-z0-9-]/', '', $id) . '.json';
  return @file_put_contents($f, json_encode($doc, JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
}
function leer($id, $col = null) {
  global $FS, $COL, $auth;
  $copia = $col !== null;
  if ($col === null) $col = $COL;
  $id = preg_replace('/[^a-z0-9-]/', '', $id);
  if ($auth) {
    list($r, $c) = pedir($FS . $col . '/' . rawurlencode($id), 'GET', null, $auth);
    if ($c == 200) { $j = json_decode($r, true); $o = array(); foreach (($j['fields'] ?? array()) as $k => $v) $o[$k] = deFirestore($v); return $o; }
  }
  $f = carpeta($copia ? 'copias' : '') . '/' . $id . '.json';
  if (is_readable($f)) return json_decode((string)file_get_contents($f), true);
  return null;
}
function todos() {
  global $FS, $COL, $auth, $MODO;
  $lista = array(); $vistos = array();
  if ($auth) {
    $pt = '';
    for ($p = 0; $p < 10; $p++) {
      list($r, $c) = pedir($FS . $COL . '?pageSize=300' . ($pt ? '&pageToken=' . rawurlencode($pt) : ''), 'GET', null, $auth);
      if ($c != 200) break;
      $MODO = 'firestore';
      $j = json_decode($r, true);
      foreach (($j['documents'] ?? array()) as $d) {
        $o = array(); foreach (($d['fields'] ?? array()) as $k => $v) $o[$k] = deFirestore($v);
        if (!empty($o['id'])) { $lista[] = $o; $vistos[$o['id']] = 1; }
      }
      $pt = $j['nextPageToken'] ?? ''; if ($pt === '') break;
    }
  }
  foreach (glob(carpeta() . '/*.json') ?: array() as $f) {
    $o = json_decode((string)@file_get_contents($f), true);
    if (is_array($o) && !empty($o['id']) && empty($vistos[$o['id']])) $lista[] = $o;
  }
  usort($lista, function ($a, $b) { return strcmp((string)($b['creado'] ?? ''), (string)($a['creado'] ?? '')); });
  return $lista;
}
function evento($slug) {
  global $FS, $auth;
  $slug = preg_replace('/[^a-z0-9-]/', '', strtolower($slug));
  if ($slug === '') return null;
  list($r, $c) = pedir($FS . 'inv_eventos/' . rawurlencode($slug), 'GET', null, $auth);
  if ($c != 200) return array('existe' => false, 'slug' => $slug);
  $j = json_decode($r, true); $f = $j['fields'] ?? array();
  $g = function ($k) use ($f) { return isset($f[$k]) ? deFirestore($f[$k]) : ''; };
  $fx = isset($f['fx']) ? deFirestore($f['fx']) : array();
  return array('existe' => true, 'slug' => $slug, 'n1' => (string)$g('n1'), 'n2' => (string)$g('n2'),
    'estado' => (string)$g('estado'), 'coleccion' => (string)($fx['coleccion'] ?? ''), 'paquete' => (string)$g('paquete'),
    'fecha' => substr((string)$g('fecha'), 0, 10), 'tipoEvento' => (string)$g('tipoEvento'), 'cover' => (string)$g('cover'), 'orden' => strtoupper(trim((string)$g('orden'))));
}
/* 28/12/2026 · Jazmín: «cuando Pau mande a diseñar una invitación, que no pida el nombre,
   que pida directamente la clave». La clave de compra (ej. CMTP1214) queda en la
   invitación como `orden` cuando la clienta llena el formulario. Devuelve la invitación
   más nueva con esa clave, o null si todavía no hay ninguna. */
function claveLimpia($c) {
  $c = strtoupper(preg_replace('/\s+/', '', (string)$c));
  return preg_match('/^[A-Z0-9][A-Z0-9_-]{1,29}$/', $c) ? $c : '';
}
function eventoPorClave($clave) {
  global $FS, $auth;
  $clave = claveLimpia($clave);
  if ($clave === '' || !$auth) return null;
  $q = array('structuredQuery' => array(
    'from' => array(array('collectionId' => 'inv_eventos')),
    'where' => array('fieldFilter' => array('field' => array('fieldPath' => 'orden'), 'op' => 'EQUAL', 'value' => array('stringValue' => $clave))),
    'select' => array('fields' => array(array('fieldPath' => 'orden'))),
    'limit' => 5));
  list($r, $c) = pedir(rtrim($FS, '/') . ':runQuery', 'POST', json_encode($q), $auth);
  if ($c != 200) return null;
  $mejor = null; $cuando = '';
  foreach ((array)json_decode($r, true) as $f) {
    if (empty($f['document']['name'])) continue;
    $t = (string)($f['document']['createTime'] ?? '');
    if ($mejor === null || $t > $cuando) { $mejor = basename($f['document']['name']); $cuando = $t; }
  }
  return $mejor === null ? null : evento($mejor);
}
/* sugerencia simple de tipo, hasta que esté la IA (etapa 2) */
function sugerirTipo($txt) {
  $t = mb_strtolower($txt, 'UTF-8');
  $claves = array('desde cero', 'diseño nuevo', 'diseno nuevo', 'personaliz', 'a medida', 'ilustraci', 'dibuj', 'caricatura',
    'logo', 'monograma nuevo', 'otro diseño', 'otro diseno', 'como esta referencia', 'como la referencia', 'igual a esta', 'sobre nuevo',
    'sobre a medida', 'diseñar', 'disenar', 'crear un', 'hacer un sobre', 'portada nueva');
  foreach ($claves as $c) if (mb_strpos($t, $c) !== false) return 'personalizado';
  return 'catalogo';
}
function hist(&$doc, $que) { global $YO; if (!isset($doc['historial']) || !is_array($doc['historial'])) $doc['historial'] = array();
  $doc['historial'][] = array('f' => gmdate('Y-m-d\TH:i:s\Z'), 'quien' => $YO['nombre'], 'que' => $que);
  if (count($doc['historial']) > 80) $doc['historial'] = array_slice($doc['historial'], -80); }

$accion = (string)($in['accion'] ?? '');

if ($accion === 'yo') salir(array('ok' => true, 'yo' => $YO, 'sistema' => $auth ? 'ok' : 'sin-usuario-del-sistema'));

/* Subir un archivo de la clienta: queda en la carpeta privada (fuera de public_html) y
   devuelve una referencia «archivo:…» para poner en los adjuntos del pedido. */
if ($accion === 'subir') {
  $f = $_FILES['archivo'] ?? null;
  if (!$f || !is_array($f) || ($f['error'] ?? 1) !== UPLOAD_ERR_OK) {
    $err = (int)($f['error'] ?? 4);
    salir(array('ok' => false, 'error' => ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) ? 'muy-grande-servidor' : 'sin-archivo', 'cod' => $err), 400);
  }
  if ((int)$f['size'] > $MAXARCH) salir(array('ok' => false, 'error' => 'muy-grande'), 413);
  $orig = (string)($f['name'] ?? 'archivo');
  $ext = strtolower(pathinfo($orig, PATHINFO_EXTENSION));
  if (!in_array($ext, $EXT_OK, true)) salir(array('ok' => false, 'error' => 'tipo-no-permitido', 'ext' => $ext), 400);
  $base = pathinfo($orig, PATHINFO_FILENAME);
  if (function_exists('iconv')) { $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $base); if ($t !== false) $base = $t; }
  $base = trim(preg_replace('/[^A-Za-z0-9._-]+/', '-', $base), '-.');
  if ($base === '') $base = 'archivo';
  $nombre = gmdate('ymd-His') . '-' . codigo(6) . '__' . substr($base, 0, 100) . '.' . $ext;
  if (!@move_uploaded_file($f['tmp_name'], carpeta('archivos') . '/' . $nombre)) salir(array('ok' => false, 'error' => 'no-se-guardo'), 500);
  salir(array('ok' => true, 'ref' => 'archivo:' . $nombre, 'nombre' => $orig, 'tamano' => (int)$f['size']));
}
/* Bajar un archivo adjunto (equipo y robot). */
if ($accion === 'archivo') {
  $ref = (string)($in['ref'] ?? '');
  if (!refArchivoOk($ref)) salir(array('ok' => false, 'error' => 'ref-invalida'), 400);
  $ruta = carpeta('archivos') . '/' . substr($ref, 8);
  if (!is_readable($ruta)) salir(array('ok' => false, 'error' => 'no-existe'), 404);
  $ext = strtolower(pathinfo($ruta, PATHINFO_EXTENSION));
  $tipos = array('pdf' => 'application/pdf', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'mp3' => 'audio/mpeg', 'mp4' => 'video/mp4', 'txt' => 'text/plain; charset=utf-8');
  $limpio = preg_replace('/^[a-z0-9-]+__/', '', basename($ruta));
  header('Content-Type: ' . ($tipos[$ext] ?? 'application/octet-stream'));
  header('Content-Disposition: attachment; filename="' . $limpio . '"');
  header('Content-Length: ' . filesize($ruta));
  header('X-Content-Type-Options: nosniff');
  readfile($ruta); exit;
}

/* 11/12 · SECTOR PREDISEÑADAS QUE ENTRAN SOLAS (documento de Jazmín: «recibir automáticamente»).
   Cuando una clienta manda el formulario, solicitud-crear.php arma su invitación en estado
   «por-revisar». Acá, cada vez que alguien abre el Taller (como mucho cada 3 minutos):
   · cada invitación «por-revisar» creada desde el 12/12/2026 (y de los últimos 45 días) sin pedido
     → se crea el pedido en Prediseñadas, con el diseño que eligió (`tpl`) y su paquete;
   · cada pedido de Prediseñadas cuya invitación ya está «entregada» → pasa a Finalizado.
   No toca las invitaciones: solo los pedidos del Taller. */
function sincronizar($forzar, $soloContar = false) {
  global $FS, $auth;
  if (!$auth) return array('ok' => false, 'error' => 'sin-sistema');
  $marca = carpeta() . '/.sync';
  if (!$forzar && !$soloContar && is_file($marca) && time() - filemtime($marca) < 180) return array('ok' => true, 'salteado' => true);
  if (!$soloContar) @touch($marca);
  $ped = todos(); $porSlug = array();
  foreach ($ped as $p) { $sl = (string)($p['slug'] ?? ''); if ($sl !== '' && sectorDe($p) !== 'modificacion') $porSlug[$sl][] = $p; }
  /* Sólo las que llegan desde que se prendió esto (12/12/2026): las 31 «por revisar» viejas
     (pruebas, duplicados, pedidos que quizás ya se resolvieron) las revisa Jazmín a mano. */
  $desde = max('2026-12-12T02:00:00Z', gmdate('Y-m-d\TH:i:s\Z', time() - 45 * 86400));
  $nuevos = array(); $finalizados = array(); $pt = '';
  for ($i = 0; $i < 40; $i++) {
    $u = $FS . 'inv_eventos?pageSize=300&mask.fieldPaths=estado&mask.fieldPaths=n1&mask.fieldPaths=n2&mask.fieldPaths=tpl&mask.fieldPaths=fecha&mask.fieldPaths=tipoEvento&mask.fieldPaths=fx.paquete' . ($pt !== '' ? '&pageToken=' . rawurlencode($pt) : '');
    list($r, $c) = pedir($u, 'GET', null, $auth);
    if ($c != 200) return array('ok' => false, 'error' => 'no-se-pudo-listar', 'cod' => $c);
    $j = json_decode($r, true);
    foreach (($j['documents'] ?? array()) as $d) {
      $f = $d['fields'] ?? array(); $g = function ($k) use ($f) { return isset($f[$k]) ? deFirestore($f[$k]) : ''; };
      $slug = basename($d['name']); $est = (string)$g('estado');
      if ($est === 'por-revisar' && empty($porSlug[$slug]) && (string)($d['createTime'] ?? '') >= $desde) {
        $fx = $g('fx'); $plan = is_array($fx) ? (string)(($fx['paquete'] ?? array())['plan'] ?? '') : '';
        $nuevos[] = array('slug' => $slug, 'n1' => (string)$g('n1'), 'n2' => (string)$g('n2'), 'tpl' => (string)$g('tpl'), 'fecha' => substr((string)$g('fecha'), 0, 10), 'tipoEvento' => (string)$g('tipoEvento'), 'plan' => $plan, 'creada' => (string)($d['createTime'] ?? ''));
      }
      if ($est === 'entregada' && !empty($porSlug[$slug])) {
        foreach ($porSlug[$slug] as $p) if (sectorDe($p) === 'predisenada' && !in_array($p['estado'] ?? '', array('entregado', 'cancelado'), true)) $finalizados[] = $p;
      }
    }
    $pt = (string)($j['nextPageToken'] ?? ''); if ($pt === '') break;
  }
  if ($soloContar) return array('ok' => true, 'nuevos' => $nuevos, 'finalizar' => array_map(function ($p) { return $p['id']; }, $finalizados));
  foreach ($nuevos as $n) {
    $id = gmdate('ymd-His') . '-' . codigo(4);
    $nom = trim($n['n1'] . ($n['n2'] !== '' ? ' y ' . $n['n2'] : ''));
    $txt = 'Llegó por el formulario: ' . ($nom ?: $n['slug']) . ($n['tipoEvento'] ? ' (' . $n['tipoEvento'] . ')' : '') .
      ($n['fecha'] ? ', fiesta el ' . $n['fecha'] : '') . '. Diseño elegido: ' . ($n['tpl'] ?: 'no dice') .
      ($n['plan'] ? '. Paquete: ' . $n['plan'] : '') . '. La invitación ya se armó sola y está «por revisar»: hay que revisarla, completar lo que falte y entregarla desde el panel.';
    $doc = array('id' => $id, 'creado' => gmdate('Y-m-d\TH:i:s\Z'), 'creadoPor' => 'Formulario de la clienta',
      'slug' => $n['slug'], 'evento' => evento($n['slug']) ?: array(), 'cliente' => '', 'texto' => $txt, 'adjuntos' => array(),
      'tipo' => 'catalogo', 'tipoSugerido' => 'catalogo', 'sector' => 'predisenada', 'diseno' => $n['tpl'],
      'estado' => 'nuevo', 'asignada' => 'Claude', 'urgente' => false, 'faltaInfo' => '', 'notas' => array(), 'historial' => array(), 'automatico' => true);
    hist($doc, 'Entró solo desde el formulario de la clienta (invitación «por revisar»)');
    guardar($id, $doc);
    usleep(20000);
  }
  foreach ($finalizados as $p) {
    $p['estado'] = 'entregado'; hist($p, 'La invitación se entregó desde el panel: pedido finalizado');
    $p['actualizado'] = gmdate('Y-m-d\TH:i:s\Z'); guardar($p['id'], $p);
  }
  return array('ok' => true, 'creados' => count($nuevos), 'finalizados' => count($finalizados));
}
if ($accion === 'sincronizar') {
  if (!in_array($YO['rol'], array('robot', 'duena', 'jazmin'), true)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  salir(sincronizar(true, !empty($in['soloContar'])));
}

if ($accion === 'listar') {
  sincronizar(false);
  $l = todos();
  /* 14/12 · diseño nuevo: la fila muestra tipo de evento, fecha y portada. Los pedidos viejos
     guardaron el resumen sin esos datos: se completa una sola vez y queda guardado.
     28/12: también la clave de compra (`orden`), para poder buscar por clave. */
  $hechos = 0;
  foreach ($l as $i => $p) {
    if ($hechos >= 15) break;
    $s = (string)($p['slug'] ?? ''); $ev = $p['evento'] ?? array();
    if ($s === '' || !is_array($ev) || array_key_exists('orden', $ev) || ($ev['existe'] ?? null) === false) continue;
    $nuevo = evento($s); $hechos++;
    if (!is_array($nuevo)) continue;
    $l[$i]['evento'] = $nuevo; $d = $p; $d['evento'] = $nuevo;
    try { guardar($p['id'], $d); } catch (Throwable $e) {}
  }
  if ($YO['rol'] === 'aylen') $l = array_values(array_filter($l, 'esDeAylen'));
  if (!puedeMejoras()) $l = array_values(array_filter($l, function($p) { return sectorDe($p) !== 'mejora'; }));
  salir(array('ok' => true, 'yo' => $YO, 'pedidos' => $l, 'guardado' => $MODO ?: 'archivo'));
}

if ($accion === 'evento') {
  $e = evento((string)($in['slug'] ?? ''));
  salir(array('ok' => true, 'evento' => $e));
}

if ($accion === 'buscar_clave') {
  $cl = claveLimpia($in['clave'] ?? '');
  if ($cl === '') salir(array('ok' => false, 'error' => 'clave'), 400);
  salir(array('ok' => true, 'clave' => $cl, 'evento' => eventoPorClave($cl)));
}

if ($accion === 'crear') {
  /* 23/12/2026 · antes Aylen no podía cargar pedidos («No se cargó (sin-permiso)»): ahora sí */
  $slug = preg_replace('/[^a-z0-9-]/', '', strtolower(limpio($in['slug'] ?? '', 80)));
  $texto = limpio($in['texto'] ?? '', 12000);
  if ($texto === '') salir(array('ok' => false, 'error' => 'falta-texto'), 400);
  $adj = array();
  foreach ((array)($in['adjuntos'] ?? array()) as $u) {
    $u = (string)$u;
    if (adjuntoOk($u)) $adj[] = $u;
    if (count($adj) >= 12) break;
  }
  /* 29/12/2026 · Jazmín: un comentario por imagen («en esta foto quiero…»): adjNotas = {url: texto} */
  $adjNotas = array();
  foreach ((array)($in['adjNotas'] ?? array()) as $u => $t) { $t = limpio($t, 1500); if ($t !== '' && in_array((string)$u, $adj, true)) $adjNotas[(string)$u] = $t; }
  $tipo = (string)($in['tipo'] ?? '');
  $sug = sugerirTipo($texto);
  if (!in_array($tipo, $TIPOS, true)) $tipo = $sug;
  $sector = (string)($in['sector'] ?? 'modificacion');
  if (!in_array($sector, $SECTORES, true)) $sector = 'modificacion';
  if ($sector === 'mejora' && !puedeMejoras()) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  if ($sector === 'mejora') { $slug = ''; $in['clave'] = ''; $in['asignada'] = 'Claude'; }
  if ($sector === 'predisenada') $tipo = 'catalogo';
  if ($sector === 'personalizada') $tipo = 'personalizado';
  $asig = (string)($in['asignada'] ?? '');
  if (!in_array($asig, $DISENADORAS, true)) $asig = $tipo === 'personalizado' ? 'Aylen' : 'Claude';
  $clave = claveLimpia($in['clave'] ?? '');
  $ev = $slug !== '' ? evento($slug) : null;
  if ($slug === '' && $clave !== '') { $ev = eventoPorClave($clave); if ($ev && !empty($ev['slug'])) $slug = $ev['slug']; }
  /* 29/12/2026 · Jazmín cargó 4 veces el mismo pedido de Alejandra y Carlos en 2 minutos. Si la misma
     persona manda el mismo texto para la misma invitación dentro de 15 minutos, no se crea otro:
     se devuelve el que ya existe (sumándole los adjuntos nuevos, si trae). */
  $hace15 = gmdate('Y-m-d\TH:i:s\Z', time() - 900);
  foreach (todos() as $prev) {
    if (($prev['creadoPor'] ?? '') === $YO['nombre'] && ($prev['slug'] ?? '') === $slug && ($prev['clave'] ?? '') === $clave
        && trim((string)($prev['texto'] ?? '')) === trim($texto) && (string)($prev['creado'] ?? '') >= $hace15 && empty($prev['quitado'])) {
      $nuevosAdj = array_values(array_diff($adj, (array)($prev['adjuntos'] ?? array())));
      if ($nuevosAdj) { $prev['adjuntos'] = array_slice(array_merge((array)($prev['adjuntos'] ?? array()), $nuevosAdj), 0, 30);
        $prev['adjNotas'] = array_merge((array)($prev['adjNotas'] ?? array()), $adjNotas); hist($prev, 'Adjuntos agregados'); guardar($prev['id'], $prev); }
      salir(array('ok' => true, 'pedido' => $prev, 'repetido' => true, 'guardado' => $MODO));
    }
  }
  $id = gmdate('ymd-His') . '-' . codigo(4);
  $doc = array(
    'id' => $id, 'creado' => gmdate('Y-m-d\TH:i:s\Z'), 'creadoPor' => $YO['nombre'],
    'slug' => $slug, 'evento' => $ev ?: array(), 'cliente' => limpio($in['cliente'] ?? '', 120), 'clave' => $clave,
    'texto' => $texto, 'adjuntos' => $adj, 'adjNotas' => $adjNotas, 'tipo' => $tipo, 'tipoSugerido' => $sug,
    'sector' => $sector, 'diseno' => limpio($in['diseno'] ?? '', 120),
    'estado' => 'nuevo', 'asignada' => $asig,
    'urgente' => !empty($in['urgente']), 'faltaInfo' => '', 'notas' => array(), 'historial' => array(),
  );
  hist($doc, 'Creó el pedido (' . array('predisenada' => 'invitación prediseñada', 'personalizada' => 'invitación personalizada', 'modificacion' => 'modificación', 'mejora' => 'mejora del Taller')[$sector] . ' · asignada a ' . $asig . ')');
  if (!guardar($id, $doc)) salir(array('ok' => false, 'error' => 'no-se-guardo'), 500);
  salir(array('ok' => true, 'pedido' => $doc, 'guardado' => $MODO));
}

if ($accion === 'actualizar') {
  $id = preg_replace('/[^a-z0-9-]/', '', (string)($in['id'] ?? ''));
  $doc = $id !== '' ? leer($id) : null;
  if (!$doc) salir(array('ok' => false, 'error' => 'no-existe'), 404);
  if ($YO['rol'] === 'aylen' && !esDeAylen($doc)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  if ((sectorDe($doc) === 'mejora' || (string)($in['sector'] ?? '') === 'mejora') && !puedeMejoras()) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $cambios = array();
  if (isset($in['sector']) && $YO['rol'] !== 'aylen') {
    $sc = (string)$in['sector'];
    if (in_array($sc, $SECTORES, true) && sectorDe($doc) !== $sc) {
      $doc['sector'] = $sc;
      if ($sc === 'predisenada') $doc['tipo'] = 'catalogo';
      if ($sc === 'personalizada') $doc['tipo'] = 'personalizado';
      $cambios[] = 'Pasó al sector ' . array('predisenada' => 'Prediseñadas', 'personalizada' => 'Personalizadas', 'modificacion' => 'Modificaciones', 'mejora' => 'Mejoras del Taller')[$sc];
    }
  }
  if (isset($in['asignada'])) {
    $as = (string)$in['asignada'];
    if (in_array($as, $DISENADORAS, true) && ($doc['asignada'] ?? '') !== $as) { $doc['asignada'] = $as; $cambios[] = 'Asignado a ' . $as; }
  }
  if (isset($in['diseno'])) {
    $dz = limpio($in['diseno'], 120);
    if ($dz !== (string)($doc['diseno'] ?? '')) { $doc['diseno'] = $dz; $cambios[] = 'Diseño: ' . ($dz ?: '—'); }
  }
  if (isset($in['estado'])) {
    $e = (string)$in['estado'];
    if (!in_array($e, $ESTADOS, true)) salir(array('ok' => false, 'error' => 'estado'), 400);
    if (($doc['estado'] ?? '') !== $e) { $cambios[] = 'Estado: ' . ($doc['estado'] ?? '') . ' → ' . $e; $doc['estado'] = $e; }
  }
  if (isset($in['tipo']) && $YO['rol'] !== 'aylen') {
    $t = (string)$in['tipo'];
    if (in_array($t, $TIPOS, true) && ($doc['tipo'] ?? '') !== $t) {
      $doc['tipo'] = $t; if (!isset($in['asignada'])) $doc['asignada'] = $t === 'personalizado' ? 'Aylen' : 'Claude';
      $cambios[] = 'Pasó a ' . ($t === 'personalizado' ? 'diseño personalizado → Aylen' : 'diseño de catálogo → Plataforma');
    }
  }
  if (isset($in['faltaInfo'])) {
    $fi = limpio($in['faltaInfo'], 2000);
    if ($fi !== (string)($doc['faltaInfo'] ?? '')) { $doc['faltaInfo'] = $fi; $cambios[] = $fi === '' ? 'Se completó la información que faltaba' : 'Falta información: ' . mb_substr($fi, 0, 120); }
    if ($fi !== '' && !isset($in['estado'])) $doc['estado'] = 'falta-info';
  }
  /* 10/12: lo que necesita Flow (sobre, fondo o foto con IA) lo hace la tarea de la Mac mini */
  if (isset($in['flow'])) {
    $fl = (string)$in['flow'];
    if (in_array($fl, array('', 'pendiente', 'haciendo', 'listo'), true) && $fl !== (string)($doc['flow'] ?? '')) {
      $doc['flow'] = $fl;
      $cambios[] = $fl === 'pendiente' ? 'Necesita Flow (sobre, fondo o foto con IA): lo toma la Mac mini' : ($fl === 'haciendo' ? 'La Mac mini lo está haciendo con Flow' : ($fl === 'listo' ? 'Lo de Flow quedó listo' : 'Sin Flow'));
    }
  }
  /* 14/12 · Jazmín: «que se pueda quitar de la lista lo que ya hicieron las chicas». No se borra: queda
     guardado con «quitado» y se puede volver a la lista. Claude no toma pedidos quitados. */
  if (isset($in['quitado'])) { $q = !empty($in['quitado']); if ($q !== !empty($doc['quitado'])) { $doc['quitado'] = $q; $cambios[] = $q ? 'Quitado de la lista' : 'Volvió a la lista'; } }
  if (isset($in['urgente'])) { $u = !empty($in['urgente']); if ($u !== !empty($doc['urgente'])) { $doc['urgente'] = $u; $cambios[] = $u ? 'Marcado urgente' : 'Ya no es urgente'; } }
  if (isset($in['slug']) && $YO['rol'] !== 'aylen') {
    $s = preg_replace('/[^a-z0-9-]/', '', strtolower(limpio($in['slug'], 80)));
    if ($s !== (string)($doc['slug'] ?? '')) { $doc['slug'] = $s; $doc['evento'] = $s !== '' ? (evento($s) ?: array()) : array(); $cambios[] = 'Invitación: ' . ($s ?: '—'); }
  }
  if (isset($in['nota'])) {
    $n = limpio($in['nota'], 3000);
    if ($n !== '') { if (!isset($doc['notas']) || !is_array($doc['notas'])) $doc['notas'] = array();
      $doc['notas'][] = array('f' => gmdate('Y-m-d\TH:i:s\Z'), 'quien' => $YO['nombre'], 'texto' => $n); $cambios[] = 'Nota agregada'; }
  }
  if (isset($in['adjuntos']) && is_array($in['adjuntos'])) {
    $adj = (array)($doc['adjuntos'] ?? array());
    foreach ($in['adjuntos'] as $u) { $u = (string)$u;
      if (adjuntoOk($u) && !in_array($u, $adj, true)) $adj[] = $u; }
    if (count($adj) !== count((array)($doc['adjuntos'] ?? array()))) { $doc['adjuntos'] = array_slice($adj, 0, 30); $cambios[] = 'Adjuntos agregados'; }
  }
  if (isset($in['adjNotas']) && is_array($in['adjNotas'])) {
    $an = (array)($doc['adjNotas'] ?? array()); $cambio = false;
    foreach ($in['adjNotas'] as $u => $t) { $u = (string)$u; $t = limpio($t, 1500);
      if (!in_array($u, (array)($doc['adjuntos'] ?? array()), true)) continue;
      if ($t === '') { if (isset($an[$u])) { unset($an[$u]); $cambio = true; } }
      elseif (($an[$u] ?? '') !== $t) { $an[$u] = $t; $cambio = true; } }
    if ($cambio) { $doc['adjNotas'] = $an; $cambios[] = 'Comentario en una imagen'; }
  }
  /* 28/12/2026 · el pedido de Analía y Carlos quedó trabado: Jazmín contestó lo que faltaba (canción y
     referencias) pero seguía en «Falta información» y la tarea de cada hora sólo toma los «nuevos».
     Ahora, si alguien del equipo agrega una nota o adjuntos a un pedido que esperaba información
     (y no le cambia el estado a mano), vuelve solo a la cola de Claude. */
  if ($YO['rol'] !== 'robot' && ($doc['estado'] ?? '') === 'falta-info' && !isset($in['estado']) && !isset($in['faltaInfo'])
      && (in_array('Nota agregada', $cambios, true) || in_array('Adjuntos agregados', $cambios, true) || in_array('Comentario en una imagen', $cambios, true))) {
    $doc['estado'] = 'nuevo'; $doc['faltaInfo'] = '';
    $cambios[] = 'Llegó la información que faltaba: vuelve a la cola';
  }
  if (!$cambios) salir(array('ok' => true, 'pedido' => $doc, 'sinCambios' => true));
  foreach ($cambios as $c) hist($doc, $c);
  $doc['actualizado'] = gmdate('Y-m-d\TH:i:s\Z');
  if (!guardar($id, $doc)) salir(array('ok' => false, 'error' => 'no-se-guardo'), 500);
  salir(array('ok' => true, 'pedido' => $doc, 'guardado' => $MODO));
}

/* ---------- la invitación: leerla entera, guardar con copia, deshacer (10/12/2026) ---------- */
function rutaOk($p) { return is_string($p) && preg_match('/^[A-Za-z0-9_][A-Za-z0-9_-]*(\.[A-Za-z0-9_][A-Za-z0-9_-]*){0,6}$/', $p); }
function valorEn($fields, $ruta) {
  $segs = explode('.', $ruta); $cur = $fields;
  foreach ($segs as $i => $s) {
    if (!is_array($cur) || !array_key_exists($s, $cur)) return null;
    if ($i === count($segs) - 1) return $cur[$s];
    $cur = $cur[$s]['mapValue']['fields'] ?? null;
  }
  return null;
}
function anidar(&$fields, $ruta, $valor) {
  $segs = explode('.', $ruta); $ref = &$fields;
  foreach ($segs as $i => $s) {
    if ($i === count($segs) - 1) { $ref[$s] = $valor; return; }
    if (!isset($ref[$s]['mapValue']['fields']) || !is_array($ref[$s]['mapValue']['fields'])) $ref[$s] = array('mapValue' => array('fields' => array()));
    $ref = &$ref[$s]['mapValue']['fields'];
  }
}
/* JSON con objetos (stdClass) → Firestore: así un {} queda mapa y un [] queda lista */
function aFsObj($v) {
  if ($v instanceof stdClass) { $c = array(); foreach (get_object_vars($v) as $k => $x) $c[$k] = aFsObj($x); return array('mapValue' => array('fields' => (object)$c)); }
  if (is_array($v)) { $vals = array(); foreach ($v as $x) $vals[] = aFsObj($x); return array('arrayValue' => array('values' => $vals)); }
  return aFirestore($v);
}
/* deja un valor tipado listo para json_encode: mapas y listas vacías como objetos, no [] */
function fsNorm($v) {
  if ($v instanceof stdClass || !is_array($v)) return $v;
  if (array_key_exists('mapValue', $v)) {
    $f = array(); $src = $v['mapValue'] instanceof stdClass ? (array)$v['mapValue'] : (array)$v['mapValue'];
    $flds = $src['fields'] ?? array(); if ($flds instanceof stdClass) $flds = get_object_vars($flds);
    foreach ((array)$flds as $k => $x) $f[$k] = fsNorm($x);
    return array('mapValue' => array('fields' => (object)$f));
  }
  if (array_key_exists('arrayValue', $v)) {
    $src = (array)$v['arrayValue']; $vals = array();
    foreach ((array)($src['values'] ?? array()) as $x) $vals[] = fsNorm($x);
    return array('arrayValue' => $vals ? array('values' => $vals) : (object)array());
  }
  return $v;
}
function aObjetos(&$fields) { foreach ($fields as $k => $v) $fields[$k] = fsNorm($v); }
function eventoCrudo($slug) {
  global $FS, $auth;
  list($r, $c) = pedir($FS . 'inv_eventos/' . rawurlencode($slug), 'GET', null, $auth);
  if ($c != 200) return null;
  $j = json_decode($r, true); return $j['fields'] ?? array();
}
function parchear($slug, $rutas, $fields) {
  global $FS, $auth;
  /* Firestore pide comillas invertidas en los tramos con guion (ej. `c_dresscode-texto`) */
  $q = array(); foreach ($rutas as $r) { $r = implode('.', array_map(function ($t) { return preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $t) ? $t : '`' . $t . '`'; }, explode('.', $r))); $q[] = 'updateMask.fieldPaths=' . rawurlencode($r); }
  aObjetos($fields);
  list($r, $c) = pedir($FS . 'inv_eventos/' . rawurlencode($slug) . '?' . implode('&', $q), 'PATCH', json_encode(array('fields' => (object)$fields)), $auth);
  return array($c >= 200 && $c < 300, $c, substr((string)$r, 0, 300));
}

/* Las invitaciones entregadas con fiesta por delante: el control de antes de publicar
   (herramientas/control-entregadas.cjs) las abre en el sitio de verdad y en el de prueba y
   compara. Maki, 11/12: «que no rompa las invitaciones que ya están hechas». */
if ($accion === 'entregadas') {
  if (!in_array($YO['rol'], array('robot', 'duena'), true)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $hoy = gmdate('Y-m-d', time() - 86400); $lista = array(); $pt = '';
  for ($i = 0; $i < 40; $i++) {
    $u = $FS . 'inv_eventos?pageSize=300&mask.fieldPaths=fecha&mask.fieldPaths=estado&mask.fieldPaths=n1&mask.fieldPaths=n2&mask.fieldPaths=guardadoPanel' . ($pt !== '' ? '&pageToken=' . rawurlencode($pt) : '');
    list($r, $c) = pedir($u, 'GET', null, $auth);
    if ($c != 200) salir(array('ok' => false, 'error' => 'no-se-pudo-listar', 'cod' => $c), 500);
    $j = json_decode($r, true);
    foreach (($j['documents'] ?? array()) as $d) {
      $f = $d['fields'] ?? array(); $g = function ($k) use ($f) { return isset($f[$k]) ? (string)deFirestore($f[$k]) : ''; };
      if ($g('estado') === 'por-revisar') continue;
      $fe = substr($g('fecha'), 0, 10);
      if ($fe === '' || $fe < $hoy) continue;
      $lista[] = array('slug' => basename($d['name']), 'fecha' => $fe, 'n1' => $g('n1'), 'n2' => $g('n2'), 'guardado' => $g('guardadoPanel'));
    }
    $pt = (string)($j['nextPageToken'] ?? ''); if ($pt === '') break;
  }
  usort($lista, function ($a, $b) { return strcmp($a['fecha'], $b['fecha']); });
  salir(array('ok' => true, 'total' => count($lista), 'entregadas' => array_slice($lista, 0, max(1, min(200, (int)($in['max'] ?? 40))))));
}

/* ---------- sobres nuevos al catálogo, directo (14/12, Maki) ----------
   Lo usa Claude (Taller y Mac mini) cuando termina un sobre con Flow: queda en el
   catálogo del sitio de verdad y del de prueba sin pasar por el repo. Sólo AGREGA
   ids nuevos; nunca pisa uno existente. Ver sobres/extra-lib.php. */
if ($accion === 'sobre_nuevo' || $accion === 'sobres_extra') {
  if (!in_array($YO['rol'], array('robot', 'duena'), true)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  require_once __DIR__ . '/sobres/extra-lib.php';
  $lista = sobresExtraLeer();
  if ($accion === 'sobres_extra') salir(array('ok' => true, 'sobres' => (object)$lista));
  $id = strtolower(trim((string)($in['id'] ?? '')));
  if (!preg_match('/^[a-z0-9][a-z0-9-]{2,70}$/', $id)) salir(array('ok' => false, 'error' => 'id'), 400);
  $cat = (string)@file_get_contents(__DIR__ . '/sobres/catalogo.js');
  if (isset($lista[$id]) || strpos($cat, "\n  \"" . $id . "\": {") !== false) salir(array('ok' => false, 'error' => 'ya-existe'), 409);
  list($ficha, $err) = sobreExtraValidar($in);
  if (!$ficha) salir(array('ok' => false, 'error' => 'dato-invalido', 'campo' => $err), 400);
  $ficha['agregado'] = gmdate('Y-m-d\TH:i:s\Z');
  $ficha['pedido'] = preg_replace('/[^a-z0-9-]/', '', (string)($in['pedido'] ?? ''));
  $lista[$id] = $ficha;
  $dir = sobresExtraCarpeta();
  if (is_file($dir . '/extra.json')) @copy($dir . '/extra.json', $dir . '/extra-' . gmdate('Ymd-His') . '.json');
  if (@file_put_contents($dir . '/extra.json', json_encode($lista, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT), LOCK_EX) === false)
    salir(array('ok' => false, 'error' => 'no-se-guardo'), 500);
  if ($ficha['pedido'] !== '') { $doc = leer($ficha['pedido']); if ($doc) { hist($doc, 'Sobre «' . $id . '» sumado al catálogo'); guardar($doc['id'], $doc); } }
  salir(array('ok' => true, 'id' => $id, 'sobre' => $ficha));
}
if ($accion === 'evento_completo') {
  if (!in_array($YO['rol'], array('robot', 'duena'), true)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $slug = preg_replace('/[^a-z0-9-]/', '', strtolower((string)($in['slug'] ?? '')));
  $f = $slug !== '' ? eventoCrudo($slug) : null;
  if ($f === null) salir(array('ok' => false, 'error' => 'no-existe'), 404);
  $o = array(); foreach ($f as $k => $v) $o[$k] = deFirestore($v);
  salir(array('ok' => true, 'slug' => $slug, 'evento' => $o));
}

if ($accion === 'guardar_evento') {
  if ($YO['rol'] !== 'robot') salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $inObj = json_decode(file_get_contents('php://input'), false);
  $id = preg_replace('/[^a-z0-9-]/', '', (string)($in['id'] ?? ''));
  $ped = $id !== '' ? leer($id) : null;
  if (!$ped) salir(array('ok' => false, 'error' => 'no-existe-el-pedido'), 404);
  if (in_array($ped['estado'] ?? '', array('terminado', 'entregado', 'cancelado'), true)) salir(array('ok' => false, 'error' => 'pedido-cerrado'), 409);
  $slug = (string)($ped['slug'] ?? '');
  if ($slug === '' || $slug !== (string)($in['slug'] ?? '')) salir(array('ok' => false, 'error' => 'slug-no-coincide-con-el-pedido'), 409);
  $cambios = isset($inObj->cambios) && $inObj->cambios instanceof stdClass ? get_object_vars($inObj->cambios) : array();
  if (!$cambios || count($cambios) > 40) salir(array('ok' => false, 'error' => 'cambios'), 400);
  foreach (array_keys($cambios) as $r) if (!rutaOk($r) || preg_match('/^(slug|updatedAt|createdAt)$/', $r)) salir(array('ok' => false, 'error' => 'ruta-no-valida', 'ruta' => $r), 400);
  $actual = eventoCrudo($slug);
  /* «taller-prueba» es la invitación de prueba del Taller: si no existe, se crea (sólo esa) */
  if ($actual === null && $slug === 'taller-prueba') $actual = array();
  if ($actual === null) salir(array('ok' => false, 'error' => 'no-existe-la-invitacion'), 404);
  /* 1. la copia, ANTES de tocar nada */
  $antes = array(); foreach (array_keys($cambios) as $r) $antes[$r] = valorEn($actual, $r);
  $cid = $id . '-' . gmdate('His') . '-' . codigo(3);
  $copia = array('id' => $cid, 'pedido' => $id, 'slug' => $slug, 'f' => gmdate('Y-m-d\TH:i:s\Z'), 'quien' => $YO['nombre'],
    'antes' => json_encode($antes, JSON_UNESCAPED_UNICODE), 'despues' => json_encode($inObj->cambios, JSON_UNESCAPED_UNICODE), 'motivo' => limpio($in['motivo'] ?? '', 2000));
  if (!guardar($cid, $copia, 'inv_taller_copias')) salir(array('ok' => false, 'error' => 'no-se-pudo-hacer-la-copia'), 500);
  /* 2. el cambio */
  $nuevo = array(); foreach ($cambios as $r => $v) anidar($nuevo, $r, aFsObj($v));
  list($ok, $c, $det) = parchear($slug, array_keys($cambios), $nuevo);
  if (!$ok) salir(array('ok' => false, 'error' => 'no-se-guardo-en-la-invitacion', 'http' => $c, 'detalle' => $det), 500);
  /* 3. el pedido queda para aprobar, con la copia anotada */
  if (!isset($ped['copias']) || !is_array($ped['copias'])) $ped['copias'] = array();
  $ped['copias'][] = array('f' => $copia['f'], 'copia' => $cid, 'campos' => array_keys($cambios), 'motivo' => $copia['motivo'], 'deshecha' => false);
  hist($ped, 'Guardó en la invitación (' . implode(', ', array_keys($cambios)) . '), con copia antes');
  $est = (string)($in['estado'] ?? 'para-aprobar');
  if (in_array($est, $ESTADOS, true)) $ped['estado'] = $est;
  $ped['actualizado'] = gmdate('Y-m-d\TH:i:s\Z');
  guardar($id, $ped);
  salir(array('ok' => true, 'pedido' => $ped, 'copia' => $cid));
}

/* ---------- volver una invitación ENTERA a como estaba en un momento (10/12, Sofi) ----------
   Firestore guarda las versiones de los últimos 7 días (lectura con readTime).
   Robot o Maki. Hace copia de la versión actual entera antes, y se deshace con «Deshacer». */
if ($accion === 'restaurar_version') {
  if (!in_array($YO['rol'], array('robot', 'duena'), true)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $id = preg_replace('/[^a-z0-9-]/', '', (string)($in['id'] ?? ''));
  $ped = $id !== '' ? leer($id) : null;
  if (!$ped) salir(array('ok' => false, 'error' => 'no-existe-el-pedido'), 404);
  $slug = (string)($ped['slug'] ?? '');
  if ($slug === '' || $slug !== (string)($in['slug'] ?? '')) salir(array('ok' => false, 'error' => 'slug-no-coincide-con-el-pedido'), 409);
  $rt = (string)($in['readTime'] ?? '');
  if (!preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/', $rt)) salir(array('ok' => false, 'error' => 'readTime'), 400);
  list($r, $c) = pedir($FS . 'inv_eventos/' . rawurlencode($slug) . '?readTime=' . rawurlencode($rt), 'GET', null, $auth);
  if ($c != 200) salir(array('ok' => false, 'error' => 'no-hay-version', 'http' => $c, 'detalle' => substr((string)$r, 0, 300)), 404);
  $viejo = json_decode($r, true); $vf = $viejo['fields'] ?? array();
  if (!$vf) salir(array('ok' => false, 'error' => 'version-vacia'), 500);
  $actual = eventoCrudo($slug);
  if ($actual === null) salir(array('ok' => false, 'error' => 'no-existe-la-invitacion'), 404);
  $cid = $id . '-' . gmdate('His') . '-' . codigo(3);
  $copia = array('id' => $cid, 'pedido' => $id, 'slug' => $slug, 'f' => gmdate('Y-m-d\TH:i:s\Z'), 'quien' => $YO['nombre'],
    'todo' => json_encode($actual, JSON_UNESCAPED_UNICODE), 'antes' => '', 'motivo' => 'Volvió la invitación entera a ' . $rt);
  if (!guardar($cid, $copia, 'inv_taller_copias')) salir(array('ok' => false, 'error' => 'no-se-pudo-hacer-la-copia'), 500);
  aObjetos($vf);
  list($r2, $c2) = pedir($FS . 'inv_eventos/' . rawurlencode($slug), 'PATCH', json_encode(array('fields' => (object)$vf)), $auth);
  if ($c2 < 200 || $c2 >= 300) salir(array('ok' => false, 'error' => 'no-se-guardo', 'http' => $c2, 'detalle' => substr((string)$r2, 0, 300)), 500);
  if (!isset($ped['copias']) || !is_array($ped['copias'])) $ped['copias'] = array();
  $ped['copias'][] = array('f' => $copia['f'], 'copia' => $cid, 'campos' => array('(invitación entera)'), 'motivo' => $copia['motivo'], 'deshecha' => false);
  hist($ped, 'Volvió la invitación entera a como estaba el ' . $rt . ' (con copia de la versión de antes)');
  $ped['estado'] = 'para-aprobar'; $ped['actualizado'] = gmdate('Y-m-d\TH:i:s\Z');
  guardar($id, $ped);
  salir(array('ok' => true, 'pedido' => $ped, 'version' => $viejo['updateTime'] ?? ''));
}

if ($accion === 'deshacer') {
  $id = preg_replace('/[^a-z0-9-]/', '', (string)($in['id'] ?? ''));
  $ped = $id !== '' ? leer($id) : null;
  if (!$ped) salir(array('ok' => false, 'error' => 'no-existe'), 404);
  if ($YO['rol'] === 'aylen' && !esDeAylen($ped)) salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $cs = (array)($ped['copias'] ?? array()); $i = count($cs) - 1;
  while ($i >= 0 && !empty($cs[$i]['deshecha'])) $i--;
  if ($i < 0) salir(array('ok' => false, 'error' => 'no-hay-nada-para-deshacer'), 409);
  $copia = leer((string)$cs[$i]['copia'], 'inv_taller_copias');
  if (!$copia) salir(array('ok' => false, 'error' => 'no-encuentro-la-copia'), 500);
  if (!empty($copia['todo'])) {
    $todo = json_decode((string)$copia['todo'], true);
    if (!is_array($todo) || !$todo) salir(array('ok' => false, 'error' => 'copia-vacia'), 500);
    aObjetos($todo);
    list($r3, $c3) = pedir($FS . 'inv_eventos/' . rawurlencode((string)$copia['slug']), 'PATCH', json_encode(array('fields' => (object)$todo)), $auth);
    if ($c3 < 200 || $c3 >= 300) salir(array('ok' => false, 'error' => 'no-se-pudo-deshacer', 'http' => $c3), 500);
    $ped['copias'][$i]['deshecha'] = true;
    hist($ped, 'Deshizo: la invitación volvió entera a la versión de antes de restaurarla');
    $ped['estado'] = 'en-proceso'; $ped['actualizado'] = gmdate('Y-m-d\TH:i:s\Z');
    guardar($id, $ped);
    salir(array('ok' => true, 'pedido' => $ped));
  }
  $antes = json_decode((string)($copia['antes'] ?? ''), true);
  if (!is_array($antes) || !$antes) salir(array('ok' => false, 'error' => 'copia-vacia'), 500);
  $f = array(); foreach ($antes as $r => $raw) { if (!rutaOk($r)) continue; if ($raw !== null) anidar($f, $r, $raw); }
  list($ok, $c, $det) = parchear((string)$copia['slug'], array_keys($antes), $f);
  if (!$ok) salir(array('ok' => false, 'error' => 'no-se-pudo-deshacer', 'http' => $c, 'detalle' => $det), 500);
  $ped['copias'][$i]['deshecha'] = true;
  hist($ped, 'Deshizo el cambio en la invitación (' . implode(', ', array_keys($antes)) . ')');
  $ped['estado'] = 'en-proceso';
  $ped['actualizado'] = gmdate('Y-m-d\TH:i:s\Z');
  guardar($id, $ped);
  salir(array('ok' => true, 'pedido' => $ped));
}

salir(array('ok' => false, 'error' => 'accion'), 400);
