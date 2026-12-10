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
);
$ESTADOS = array('nuevo', 'en-proceso', 'falta-info', 'para-aprobar', 'terminado', 'entregado', 'cancelado');
$TIPOS   = array('catalogo', 'personalizado');

if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 60000) { http_response_code(413); echo json_encode(array('ok' => false, 'error' => 'muy-grande')); exit; }
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = array();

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

/* ---------- 1. ¿quién es? (token de Firebase verificado por Google) ---------- */
$tok = '';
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
function carpeta() {
  $base = isset($_SERVER['DOCUMENT_ROOT']) && $_SERVER['DOCUMENT_ROOT'] !== '' ? dirname($_SERVER['DOCUMENT_ROOT']) : dirname(__DIR__);
  $d = $base . '/invitame-taller';
  if (!is_dir($d)) @mkdir($d, 0700, true);
  return $d;
}
$MODO = '';
function guardar($id, $doc) {
  global $FS, $COL, $auth, $MODO;
  if ($auth && $MODO !== 'archivo') {
    list($r, $c) = pedir($FS . $COL . '/' . rawurlencode($id), 'PATCH', json_encode(docDe($doc)), $auth);
    if ($c >= 200 && $c < 300) { $MODO = 'firestore'; return true; }
    if ($c != 403 && $c != 401) return false;
  }
  $MODO = 'archivo';
  $f = carpeta() . '/' . preg_replace('/[^a-z0-9-]/', '', $id) . '.json';
  return @file_put_contents($f, json_encode($doc, JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
}
function leer($id) {
  global $FS, $COL, $auth;
  $id = preg_replace('/[^a-z0-9-]/', '', $id);
  if ($auth) {
    list($r, $c) = pedir($FS . $COL . '/' . rawurlencode($id), 'GET', null, $auth);
    if ($c == 200) { $j = json_decode($r, true); $o = array(); foreach (($j['fields'] ?? array()) as $k => $v) $o[$k] = deFirestore($v); return $o; }
  }
  $f = carpeta() . '/' . $id . '.json';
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
    'estado' => (string)$g('estado'), 'coleccion' => (string)($fx['coleccion'] ?? ''), 'paquete' => (string)$g('paquete'));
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

if ($accion === 'listar') {
  $l = todos();
  if ($YO['rol'] === 'aylen') $l = array_values(array_filter($l, function ($p) { return ($p['tipo'] ?? '') === 'personalizado'; }));
  salir(array('ok' => true, 'yo' => $YO, 'pedidos' => $l, 'guardado' => $MODO ?: 'archivo'));
}

if ($accion === 'evento') {
  $e = evento((string)($in['slug'] ?? ''));
  salir(array('ok' => true, 'evento' => $e));
}

if ($accion === 'crear') {
  if ($YO['rol'] === 'aylen') salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $slug = preg_replace('/[^a-z0-9-]/', '', strtolower(limpio($in['slug'] ?? '', 80)));
  $texto = limpio($in['texto'] ?? '', 12000);
  if ($texto === '') salir(array('ok' => false, 'error' => 'falta-texto'), 400);
  $adj = array();
  foreach ((array)($in['adjuntos'] ?? array()) as $u) {
    $u = (string)$u;
    if (preg_match('#^https://res\.cloudinary\.com/oc8cgqt4/(image|video|raw)/upload/[A-Za-z0-9_./,:-]+$#', $u)) $adj[] = $u;
    if (count($adj) >= 12) break;
  }
  $tipo = (string)($in['tipo'] ?? '');
  $sug = sugerirTipo($texto);
  if (!in_array($tipo, $TIPOS, true)) $tipo = $sug;
  $ev = $slug !== '' ? evento($slug) : null;
  $id = gmdate('ymd-His') . '-' . codigo(4);
  $doc = array(
    'id' => $id, 'creado' => gmdate('Y-m-d\TH:i:s\Z'), 'creadoPor' => $YO['nombre'],
    'slug' => $slug, 'evento' => $ev ?: array(), 'cliente' => limpio($in['cliente'] ?? '', 120),
    'texto' => $texto, 'adjuntos' => $adj, 'tipo' => $tipo, 'tipoSugerido' => $sug,
    'estado' => 'nuevo', 'asignada' => $tipo === 'personalizado' ? 'Aylen' : 'Plataforma',
    'urgente' => !empty($in['urgente']), 'faltaInfo' => '', 'notas' => array(), 'historial' => array(),
  );
  hist($doc, 'Creó el pedido (' . ($tipo === 'personalizado' ? 'diseño personalizado → Aylen' : 'diseño de catálogo → Plataforma') . ')');
  if (!guardar($id, $doc)) salir(array('ok' => false, 'error' => 'no-se-guardo'), 500);
  salir(array('ok' => true, 'pedido' => $doc, 'guardado' => $MODO));
}

if ($accion === 'actualizar') {
  $id = preg_replace('/[^a-z0-9-]/', '', (string)($in['id'] ?? ''));
  $doc = $id !== '' ? leer($id) : null;
  if (!$doc) salir(array('ok' => false, 'error' => 'no-existe'), 404);
  if ($YO['rol'] === 'aylen' && ($doc['tipo'] ?? '') !== 'personalizado') salir(array('ok' => false, 'error' => 'sin-permiso'), 403);
  $cambios = array();
  if (isset($in['estado'])) {
    $e = (string)$in['estado'];
    if (!in_array($e, $ESTADOS, true)) salir(array('ok' => false, 'error' => 'estado'), 400);
    if (($doc['estado'] ?? '') !== $e) { $cambios[] = 'Estado: ' . ($doc['estado'] ?? '') . ' → ' . $e; $doc['estado'] = $e; }
  }
  if (isset($in['tipo']) && $YO['rol'] !== 'aylen') {
    $t = (string)$in['tipo'];
    if (in_array($t, $TIPOS, true) && ($doc['tipo'] ?? '') !== $t) {
      $doc['tipo'] = $t; $doc['asignada'] = $t === 'personalizado' ? 'Aylen' : 'Plataforma';
      $cambios[] = 'Pasó a ' . ($t === 'personalizado' ? 'diseño personalizado → Aylen' : 'diseño de catálogo → Plataforma');
    }
  }
  if (isset($in['faltaInfo'])) {
    $fi = limpio($in['faltaInfo'], 2000);
    if ($fi !== (string)($doc['faltaInfo'] ?? '')) { $doc['faltaInfo'] = $fi; $cambios[] = $fi === '' ? 'Se completó la información que faltaba' : 'Falta información: ' . mb_substr($fi, 0, 120); }
    if ($fi !== '' && !isset($in['estado'])) $doc['estado'] = 'falta-info';
  }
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
      if (preg_match('#^https://res\.cloudinary\.com/oc8cgqt4/(image|video|raw)/upload/[A-Za-z0-9_./,:-]+$#', $u) && !in_array($u, $adj, true)) $adj[] = $u; }
    if (count($adj) !== count((array)($doc['adjuntos'] ?? array()))) { $doc['adjuntos'] = array_slice($adj, 0, 30); $cambios[] = 'Adjuntos agregados'; }
  }
  if (!$cambios) salir(array('ok' => true, 'pedido' => $doc, 'sinCambios' => true));
  foreach ($cambios as $c) hist($doc, $c);
  $doc['actualizado'] = gmdate('Y-m-d\TH:i:s\Z');
  if (!guardar($id, $doc)) salir(array('ok' => false, 'error' => 'no-se-guardo'), 500);
  salir(array('ok' => true, 'pedido' => $doc, 'guardado' => $MODO));
}

salir(array('ok' => false, 'error' => 'accion'), 400);
