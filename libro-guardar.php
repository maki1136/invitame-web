<?php
/**
 * Invítame — GUARDA LO QUE EL CLIENTE CAMBIA EN SU LIBRO (2/12/2026)
 *
 * El editor (/mi-libro.html) manda: slug, clave y los datos del libro. Este
 * archivo:
 *   1. Comprueba la clave: tiene que existir inv_paneles/{slug}__{clave} CON
 *      `libro: true` (sólo lo crea libro-crear.php). La clave del panel de una
 *      boda no sirve acá: nadie puede convertir una invitación en un libro.
 *   2. Comprueba que el evento sea un libro de autoservicio.
 *   3. Limpia TODO lo que llegó: sólo las claves de la lista, textos sin HTML y
 *      con techo, fotos y música sólo de Cloudinary (o música de YouTube).
 *   4. Escribe con updateMask: fx.libro y los campos sueltos del libro. Nada más
 *      del documento se toca (estado, slug, privado, paquete… quedan igual).
 */

header('Content-Type: application/json; charset=utf-8');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); echo json_encode(array('ok' => false, 'error' => 'metodo')); exit; }

$PROJECT = 'invitame-9b51f';
$APIKEY  = 'AIzaSyBXWZc9xdpXx7HCkJfxcyofgI00buNlIXc';
$FS      = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents/';

if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 200000) { http_response_code(413); echo json_encode(array('ok' => false, 'error' => 'muy-grande')); exit; }
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = array();

function limpio1($v, $max) { $v = is_string($v) ? $v : (is_numeric($v) ? (string)$v : ''); $v = strip_tags($v); $v = str_replace(array("\r", "\t"), array('', ' '), $v); return trim(mb_substr($v, 0, $max)); }
function unaLinea($v, $max) { return trim(preg_replace('/\s+/u', ' ', limpio1($v, $max))); }
function urlOk($u, $musica = false) {
  $u = trim((string)$u);
  if ($u === '') return '';
  if (preg_match('#^https://res\.cloudinary\.com/oc8cgqt4/#', $u)) return mb_substr($u, 0, 600);
  if ($musica && preg_match('#^https://(www\.|m\.)?(youtube\.com|youtu\.be|music\.youtube\.com)/#', $u)) return mb_substr($u, 0, 300);
  return '';
}

$slug  = preg_replace('/[^a-z0-9\-]/', '', strtolower(unaLinea($in['slug'] ?? '', 80)));
$clave = unaLinea($in['clave'] ?? '', 40);
$d     = isset($in['datos']) && is_array($in['datos']) ? $in['datos'] : null;
$soloVerificar = !empty($in['verificar']);
if ($soloVerificar && !$d) $d = array();
if ($slug === '' || $clave === '' || (!$d && !$soloVerificar)) { http_response_code(400); echo json_encode(array('ok' => false, 'error' => 'faltan-datos')); exit; }

$rutaLim = __DIR__ . '/invitame-limite.php';
if (is_readable($rutaLim)) {
  include_once $rutaLim;
  iv_frenar(array(array('lg-ip-' . iv_ip(), 240, 3600), array('lg-' . $slug, 300, 3600), array('lg-glob', 5000, 3600)));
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
    $esLista = ($v !== array()) && (array_keys($v) === range(0, count($v) - 1));
    if ($esLista) { $vals = array(); foreach ($v as $x) $vals[] = aFirestore($x); return array('arrayValue' => array('values' => $vals)); }
    $c = array(); foreach ($v as $k => $x) $c[$k] = aFirestore($x);
    return array('mapValue' => array('fields' => (object)$c));
  }
  return array('stringValue' => (string)$v);
}

/* ---------- 1. ¿conoce la clave de ESTE libro? ---------- */
list($rp, $cp) = pedir($FS . 'inv_paneles/' . rawurlencode($slug . '__' . $clave) . '?key=' . $APIKEY);
$pan = $cp == 200 ? json_decode($rp, true) : null;
if (!$pan || empty($pan['fields']['libro']['booleanValue'])) { http_response_code(403); echo json_encode(array('ok' => false, 'error' => 'clave')); exit; }

/* ---------- 2. ¿es un libro de autoservicio? ---------- */
list($re, $ce) = pedir($FS . 'inv_eventos/' . rawurlencode($slug) . '?key=' . $APIKEY . '&mask.fieldPaths=autoservicio');
$evj = $ce == 200 ? json_decode($re, true) : null;
if (!$evj || ($evj['fields']['autoservicio']['stringValue'] ?? '') !== 'libro') { http_response_code(403); echo json_encode(array('ok' => false, 'error' => 'no-es-libro')); exit; }

if ($soloVerificar) { echo json_encode(array('ok' => true, 'verificado' => true)); exit; }

/* ---------- 3. limpiar ---------- */
/* campos sueltos del evento que el editor del libro usa (los mismos que el panel) */
$SUELTOS = array(
  'n1' => 40, 'n2' => 40, 'fecha' => 20,
  'ev1sub' => 120, 'ev1dir' => 200, 'ev1maps' => 300, 'c_ceremonia-1-fecha' => 20,
  'ev2sub' => 120, 'ev2dir' => 200, 'ev2maps' => 300, 'c_ceremonia-2-fecha' => 20,
  'c_dresscode-texto' => 160, 'reg_liverpool' => 300, 'regClabe' => 30, 'regBanco' => 60, 'regTitular' => 80,
  'c_texto-corto-boton-wsp' => 40, 'c_numero-de-whatsapp' => 30, 'c_texto-corto-boton-wsp-2' => 40, 'c_numero-de-whatsapp-2' => 30,
  'musicaUrl' => 300,
);
$sueltos = array();
foreach ($SUELTOS as $k => $max) {
  if (!array_key_exists($k, $d)) continue;
  if ($k === 'musicaUrl') { $sueltos[$k] = urlOk($d[$k], true); continue; }
  if ($k === 'ev1maps' || $k === 'ev2maps' || $k === 'reg_liverpool') {
    $v = unaLinea($d[$k], $max);
    $sueltos[$k] = ($v === '' || preg_match('#^https://#', $v) || preg_match('/^[0-9 ]{4,20}$/', $v)) ? $v : '';
    continue;
  }
  $sueltos[$k] = unaLinea($d[$k], $max);
}
if (isset($sueltos['n1']) && $sueltos['n1'] === '') unset($sueltos['n1']);   /* el libro siempre tiene un nombre */

/* fx.libro: sólo estas claves y con esta forma */
$L = isset($d['libro']) && is_array($d['libro']) ? $d['libro'] : array();
$foto = function ($o) { $o = is_array($o) ? $o : array(); return array('foto' => urlOk($o['foto'] ?? ''), 'prof' => urlOk($o['prof'] ?? '')); };
$lib = array('on' => true);
foreach (array('estilo' => 20, 'tipo' => 10, 'titulo' => 80, 'compartirTit' => 120, 'compartirDesc' => 200, 'fechaKick' => 60, 'fechaTit' => 140,
               'lluviaTxt' => 160, 'msjTit' => 80, 'rsvpA' => 2, 'limite' => 12) as $k => $max) if (array_key_exists($k, $L)) $lib[$k] = unaLinea($L[$k], $max);
if (isset($lib['estilo']) && !in_array($lib['estilo'], array('', 'cuento', 'dulce'), true)) $lib['estilo'] = '';
foreach (array('sinCuenta', 'lluvia') as $k) if (array_key_exists($k, $L)) $lib[$k] = !empty($L[$k]);
if (array_key_exists('maxPersonas', $L)) { $m = (int)$L['maxPersonas']; $lib['maxPersonas'] = ($m >= 1 && $m <= 20) ? $m : ''; }
foreach (array('marmol', 'tela') as $k) if (array_key_exists($k, $L)) $lib[$k] = urlOk($L[$k]);
if (isset($L['portada']) && is_array($L['portada'])) { $p = $foto($L['portada']); $p['nombres'] = (($L['portada']['nombres'] ?? '') === 'abajo') ? 'abajo' : ''; $lib['portada'] = $p; }
/* 17/12: letras de la tapa (opt-in) */
if (isset($L['tapa']) && is_array($L['tapa'])) {
  $t = array();
  $tam = (string)($L['tapa']['tam'] ?? ''); $t['tam'] = in_array($tam, array('', '85', '100', '120'), true) ? $tam : '';
  $col = (string)($L['tapa']['color'] ?? ''); $t['color'] = preg_match('/^#[0-9a-fA-F]{3,8}$/', $col) ? $col : '';
  $fu = (string)($L['tapa']['fuente'] ?? ''); $t['fuente'] = in_array($fu, array('', 'cinzel', 'playfair', 'bodoni', 'garamond', 'montserrat', 'pinyon', 'vibes'), true) ? $fu : '';
  $lib['tapa'] = $t;
}
if (isset($L['prologo']) && is_array($L['prologo'])) $lib['prologo'] = array('texto' => limpio1($L['prologo']['texto'] ?? '', 1500), 'firma' => unaLinea($L['prologo']['firma'] ?? '', 80));
if (isset($L['anillo']) && is_array($L['anillo'])) { $a = $foto($L['anillo']); $a['frase'] = unaLinea($L['anillo']['frase'] ?? '', 160); $lib['anillo'] = $a; }
if (isset($L['final']) && is_array($L['final'])) { $f = $foto($L['final']); foreach (array('kick' => 60, 'titulo' => 80, 'frase' => 200) as $k => $max) $f[$k] = unaLinea($L['final'][$k] ?? '', $max); $lib['final'] = $f; }
$caps = array();
if (isset($L['caps']) && is_array($L['caps'])) foreach (array_slice(array_values($L['caps']), 0, 8) as $c) {
  if (!is_array($c)) $c = array();
  $x = $foto($c);
  $x['ciudad'] = unaLinea($c['ciudad'] ?? '', 60);
  $x['titulo'] = unaLinea($c['titulo'] ?? '', 80);
  $x['texto']  = limpio1($c['texto'] ?? '', 900);
  $x['arriba'] = !empty($c['arriba']);
  $caps[] = $x;
}
while (count($caps) < 3) $caps[] = array('titulo' => '');
$lib['caps'] = $caps;
$lib['actualizadoEl'] = gmdate('Y-m-d\TH:i:s\Z');

/* ---------- 4. credenciales y escribir ---------- */
$PANEL_USER = ''; $PANEL_PASS = '';
$cand = array(); $dir = __DIR__;
for ($i = 0; $i < 6; $i++) { $cand[] = $dir . '/invitame-panel.php'; $p = dirname($dir); if ($p === $dir) break; $dir = $p; }
if (isset($_SERVER['DOCUMENT_ROOT'])) { $cand[] = dirname($_SERVER['DOCUMENT_ROOT']) . '/invitame-panel.php'; $cand[] = dirname(dirname($_SERVER['DOCUMENT_ROOT'])) . '/invitame-panel.php'; }
foreach (array_unique($cand) as $ruta) { if (!is_readable($ruta)) continue; include $ruta; if ($PANEL_USER !== '' && $PANEL_PASS !== '') break; }
if ($PANEL_USER === '' || $PANEL_PASS === '') { echo json_encode(array('ok' => false, 'error' => 'sin-config')); exit; }
list($ra, $ca) = pedir('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' . $APIKEY, 'POST',
  json_encode(array('email' => $PANEL_USER, 'password' => $PANEL_PASS, 'returnSecureToken' => true)));
$ses = $ca == 200 ? json_decode($ra, true) : null; $idToken = $ses['idToken'] ?? '';
if ($idToken === '') { echo json_encode(array('ok' => false, 'error' => 'login')); exit; }
$auth = array('Authorization: Bearer ' . $idToken);

$campos = array('fx' => array('mapValue' => array('fields' => (object)array('libro' => aFirestore($lib)))));
$hojas = array('fx.libro');
foreach ($sueltos as $k => $v) {
  $campos[$k] = array('stringValue' => $v);
  $hojas[] = preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $k) ? $k : '`' . $k . '`';
}
$mask = '';
foreach ($hojas as $h) $mask .= ($mask === '' ? '' : '&') . 'updateMask.fieldPaths=' . rawurlencode($h);
list($rc, $cc) = pedir($FS . 'inv_eventos/' . rawurlencode($slug) . '?' . $mask, 'PATCH', json_encode(array('fields' => (object)$campos)), $auth);
if ($cc < 200 || $cc >= 300) { echo json_encode(array('ok' => false, 'error' => 'guardar', 'detalle' => 'http' . $cc . ' ' . substr((string)$rc, 0, 160))); exit; }

echo json_encode(array('ok' => true, 'cuando' => $lib['actualizadoEl']));
