<?php
/**
 * galeria-privada.php — ¿ESTA GALERÍA ES PRIVADA? (Invítame Live)
 * 18/12/2026 · Jazmín, meli3001: «los invitados sólo quiero que vean las fotos que
 * suben ellos, no de todos. Las únicas personas que pueden tener acceso a todo
 * que sean los administradores».
 *
 * La opción vive en la invitación: `fx.galeria.privada = true` (panel → Galería).
 * La galería (/galeria/?g=GID) no sabe de qué invitación es —al que entra por el
 * QR del salón no le llega el slug— y las reglas de Firestore no dejan buscar
 * invitaciones desde el navegador. Este archivo hace esa búsqueda con la cuenta
 * del sistema (la misma de galeria-novios.php) y contesta SÓLO un sí o un no.
 *
 * Entra:  GET ?g=GID
 * Sale:   { ok: true, privada: true|false }
 *
 * ⚠️ No devuelve nada más de la invitación (ni slug, ni nombres).
 * ⚠️ La respuesta se guarda 5 minutos por galería: 200 invitados abriendo la
 *    galería no pueden ser 200 inicios de sesión.
 * ⚠️ Lo que hace la galería con esto es MOSTRAR al invitado sólo lo suyo. Los
 *    administradores ven todo en moderar.html y en el panel de los novios.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function fuera($codigo, $error) {
  http_response_code($codigo);
  echo json_encode(array('ok' => false, 'error' => $error));
  exit;
}

$gid = isset($_GET['g']) ? (string)$_GET['g'] : '';
if (!preg_match('/^[A-Za-z0-9_-]{16,64}$/', $gid)) fuera(400, 'gid');

// ---------- 0. lo que ya se sabe (5 min) ----------
$cache = rtrim(sys_get_temp_dir(), '/') . '/inv-galpriv-' . $gid . '.json';
if (is_readable($cache) && (time() - filemtime($cache)) < 300) {
  $c = json_decode((string)@file_get_contents($cache), true);
  if (is_array($c) && isset($c['privada'])) {
    echo json_encode(array('ok' => true, 'privada' => (bool)$c['privada']));
    exit;
  }
}

$rutaLim = __DIR__ . '/invitame-limite.php';
if (is_readable($rutaLim)) {
  include_once $rutaLim;
  iv_frenar(array(
    array('gp-ip-' . iv_ip(), 300,  3600),
    array('gp-glob',          6000, 3600),
  ));
}

$PROJECT = 'invitame-9b51f';
$APIKEY  = 'AIzaSyBXWZc9xdpXx7HCkJfxcyofgI00buNlIXc';

function pedir($url, $metodo = 'GET', $cuerpo = null, $headers = array()) {
  $ch = curl_init($url);
  $opt = array(
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CUSTOMREQUEST  => $metodo,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT        => 12,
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

// ---------- 1. la cuenta del sistema (igual que galeria-novios.php) ----------
$PANEL_USER = ''; $PANEL_PASS = '';
$candidatos = array();
$dir = __DIR__;
for ($i = 0; $i < 6; $i++) {
  $candidatos[] = $dir . '/invitame-panel.php';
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
if ($PANEL_USER === '' || $PANEL_PASS === '') fuera(500, 'sin-config');

list($ra, $ca) = pedir(
  'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' . $APIKEY,
  'POST',
  json_encode(array('email' => $PANEL_USER, 'password' => $PANEL_PASS, 'returnSecureToken' => true))
);
if ($ca != 200) fuera(500, 'login');
$sesion  = json_decode($ra, true);
$idToken = $sesion['idToken'] ?? '';
if ($idToken === '') fuera(500, 'login');

// ---------- 2. la invitación que tiene esta galería ----------
$q = array('structuredQuery' => array(
  'from'   => array(array('collectionId' => 'inv_eventos')),
  'where'  => array('fieldFilter' => array(
    'field' => array('fieldPath' => 'fx.galeria.gid'),
    'op'    => 'EQUAL',
    'value' => array('stringValue' => $gid))),
  'select' => array('fields' => array(array('fieldPath' => 'fx.galeria.privada'))),
  'limit'  => 1,
));
list($rq, $cq) = pedir(
  'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents:runQuery',
  'POST', json_encode($q), array('Authorization: Bearer ' . $idToken)
);
if ($cq != 200) fuera(502, 'consulta');
$filas = json_decode($rq, true);
$privada = false;
if (is_array($filas)) {
  foreach ($filas as $f) {
    $v = $f['document']['fields']['fx']['mapValue']['fields']['galeria']['mapValue']['fields']['privada'] ?? null;
    if (is_array($v)) {
      if (isset($v['booleanValue'])) $privada = ($v['booleanValue'] === true);
      elseif (isset($v['stringValue'])) $privada = in_array($v['stringValue'], array('true', 'on', '1'), true);
    }
  }
}

@file_put_contents($cache, json_encode(array('privada' => $privada)));
echo json_encode(array('ok' => true, 'privada' => $privada));
