<?php
/**
 * Invítame — EL CLIENTE CREA SU PROPIO LIBRO DE REGALO (2/12/2026)
 *
 * Maki: «pone a hacer la plataforma para los libros de regalo, para que lo
 * puedan armar directamente los clientes y hacer ajustes». Decisiones de Maki:
 * lo crea el cliente solo desde la web, los cambios se publican al instante, y
 * puede tocar fotos, textos, estilo, música, el texto de compartir y la fecha.
 *
 * QUÉ HACE
 *   1. Frena robots (campo trampa, tiempo mínimo y Turnstile si está prendido)
 *      y abusos (pocos libros por IP por hora y un techo global).
 *   2. Busca una dirección libre (ana-y-luis-libro, -2, -3…). Nunca pisa nada.
 *   3. Crea, como usuario del sistema:
 *        inv_eventos/{slug}               → el libro (fx.libro.on = true)
 *        inv_paneles/{slug}__{clave}      → la prueba de la clave (libro: true)
 *        inv_privado/{slug}               → el mail, el WhatsApp y la clave
 *   4. Le manda al cliente un mail con el link del libro, el del editor y la clave.
 *
 * ⚠️ La clave NUNCA viaja en un link: se muestra en pantalla y va por mail.
 * ⚠️ El panel lleva `libro: true`: así libro-guardar.php sólo acepta claves de
 *    libros creados acá, y nadie puede usar la clave del panel de una boda para
 *    convertirle la invitación en un libro.
 * ⚠️ `estado: 'autoservicio'` y `autoservicio: 'libro'`: el equipo lo ve en el
 *    panel como algo que armó el cliente solo, no como una invitación por revisar.
 */

header('Content-Type: application/json; charset=utf-8');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); echo json_encode(array('ok' => false, 'error' => 'metodo')); exit; }

$PROJECT = 'invitame-9b51f';
$APIKEY  = 'AIzaSyBXWZc9xdpXx7HCkJfxcyofgI00buNlIXc';
$FS      = 'https://firestore.googleapis.com/v1/projects/' . $PROJECT . '/databases/(default)/documents/';
$SITE    = 'https://invitameok.net';

if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 4096) { http_response_code(413); echo json_encode(array('ok' => false, 'error' => 'muy-grande')); exit; }
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = array();

function limpio($v, $max = 200) {
  $v = is_string($v) ? $v : '';
  $v = strip_tags($v);
  $v = str_replace(array("\r", "\n", "\t"), ' ', $v);
  $v = preg_replace('/\s+/u', ' ', $v);
  return trim(mb_substr($v, 0, $max));
}

$n1   = limpio($in['n1'] ?? '', 40);
$n2   = limpio($in['n2'] ?? '', 40);
$mail = limpio($in['mail'] ?? '', 120);
$wsp  = limpio($in['wsp'] ?? '', 30);
$tipo = preg_replace('/[^a-z]/', '', strtolower(limpio($in['tipo'] ?? '', 10)));
if (!in_array($tipo, array('boda', 'xv', 'mama'), true)) $tipo = 'boda';

if ($n1 === '' || !filter_var($mail, FILTER_VALIDATE_EMAIL)) { http_response_code(400); echo json_encode(array('ok' => false, 'error' => 'faltan-datos')); exit; }

require_once __DIR__ . '/anti-robot-lib.php';
$robot = iv_anti_robot($in);
if ($robot !== '') { http_response_code(403); echo json_encode(array('ok' => false, 'error' => 'anti-robot', 'motivo' => $robot)); exit; }

$rutaLim = __DIR__ . '/invitame-limite.php';
if (is_readable($rutaLim)) {
  include_once $rutaLim;
  iv_frenar(array(
    array('lc-ip-' . iv_ip(), 4, 3600),
    array('lc-mail-' . strtolower($mail), 3, 86400),
    array('lc-glob', 150, 3600),
  ));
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
function estaVacio($v) { return is_array($v) && count($v) === 0 && false; }
function aFirestore($v) {
  if (is_null($v))  return array('nullValue' => null);
  if (is_bool($v))  return array('booleanValue' => $v);
  if (is_int($v))   return array('integerValue' => (string)$v);
  if (is_float($v)) return array('doubleValue' => $v);
  if (is_string($v)) return array('stringValue' => $v);
  if (is_array($v)) {
    $esLista = ($v !== array()) && (array_keys($v) === range(0, count($v) - 1));
    if ($esLista) { $vals = array(); foreach ($v as $x) $vals[] = aFirestore($x); return array('arrayValue' => array('values' => $vals)); }
    $campos = array(); foreach ($v as $k => $x) $campos[$k] = aFirestore($x);
    return array('mapValue' => array('fields' => (object)$campos));
  }
  return array('stringValue' => (string)$v);
}
function docDe($arr) { $c = array(); foreach ($arr as $k => $v) $c[$k] = aFirestore($v); return array('fields' => (object)$c); }
function codigo($largo) { $abc = 'abcdefghijkmnpqrstuvwxyz23456789'; $s = ''; for ($i = 0; $i < $largo; $i++) $s .= $abc[random_int(0, strlen($abc) - 1)]; return $s; }
function slugDe($s) {
  $s = mb_strtolower($s, 'UTF-8');
  $s = strtr($s, array('á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ú'=>'u','ü'=>'u','ñ'=>'n','à'=>'a','è'=>'e','ì'=>'i','ò'=>'o','ù'=>'u'));
  $s = preg_replace('/[^a-z0-9]+/', '-', $s);
  return trim($s, '-');
}

/* ---------- credenciales del sistema (fuera del repo) ---------- */
$PANEL_USER = ''; $PANEL_PASS = '';
$cand = array(); $dir = __DIR__;
for ($i = 0; $i < 6; $i++) { $cand[] = $dir . '/invitame-panel.php'; $p = dirname($dir); if ($p === $dir) break; $dir = $p; }
if (isset($_SERVER['DOCUMENT_ROOT'])) { $cand[] = dirname($_SERVER['DOCUMENT_ROOT']) . '/invitame-panel.php'; $cand[] = dirname(dirname($_SERVER['DOCUMENT_ROOT'])) . '/invitame-panel.php'; }
foreach (array_unique($cand) as $ruta) { if (!is_readable($ruta)) continue; include $ruta; if ($PANEL_USER !== '' && $PANEL_PASS !== '') break; }
if ($PANEL_USER === '' || $PANEL_PASS === '') { echo json_encode(array('ok' => false, 'error' => 'sin-config')); exit; }
list($ra, $ca) = pedir('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' . $APIKEY, 'POST',
  json_encode(array('email' => $PANEL_USER, 'password' => $PANEL_PASS, 'returnSecureToken' => true)));
if ($ca != 200) { echo json_encode(array('ok' => false, 'error' => 'login')); exit; }
$ses = json_decode($ra, true); $idToken = $ses['idToken'] ?? '';
if ($idToken === '') { echo json_encode(array('ok' => false, 'error' => 'login')); exit; }
$auth = array('Authorization: Bearer ' . $idToken);

/* ---------- una dirección libre ---------- */
$base = slugDe($n1 . ($n2 !== '' ? '-y-' . $n2 : '')) ;
if (strlen($base) < 2) $base = 'nuestro';
$base = substr($base, 0, 40) . '-libro';
$slug = '';
for ($n = 1; $n <= 40; $n++) {
  $c = ($n === 1) ? $base : ($base . '-' . ($n < 10 ? $n : codigo(4)));
  list($re, $ce) = pedir($FS . 'inv_eventos/' . rawurlencode($c), 'GET', null, $auth);
  if ($ce == 404) { $slug = $c; break; }
  if ($ce != 200) break;
}
if ($slug === '') { http_response_code(409); echo json_encode(array('ok' => false, 'error' => 'direccion-ocupada')); exit; }

/* ---------- el libro ---------- */
$ahora = gmdate('Y-m-d\TH:i:s\Z');
$clave = codigo(8);
$estilo = array('boda' => '', 'xv' => 'cuento', 'mama' => 'dulce');
$titulo = array('boda' => 'Nuestra historia', 'xv' => 'Había una vez', 'mama' => 'Nuestra historia');
$ev = array(
  'slug' => $slug, 'n1' => $n1, 'estado' => 'autoservicio', 'autoservicio' => 'libro', 'marca' => 'invitame', 'privado' => false,
  'creadoEl' => $ahora, 'guardadoPanel' => $ahora,
  'fx' => array('libro' => array('on' => true, 'estilo' => $estilo[$tipo], 'tipo' => $tipo, 'titulo' => $titulo[$tipo],
                                 'caps' => array(array('titulo' => ''), array('titulo' => ''), array('titulo' => '')))),
);
if ($n2 !== '') $ev['n2'] = $n2;
list($rc, $cc) = pedir($FS . 'inv_eventos/' . rawurlencode($slug) . '?currentDocument.exists=false', 'PATCH', json_encode(docDe($ev)), $auth);
if ($cc < 200 || $cc >= 300) { echo json_encode(array('ok' => false, 'error' => 'crear', 'detalle' => 'http' . $cc)); exit; }

$nombres = $n1 . ($n2 !== '' ? ' & ' . $n2 : '');
pedir($FS . 'inv_paneles/' . rawurlencode($slug . '__' . $clave), 'PATCH', json_encode(docDe(array(
  'slug' => $slug, 'nombres' => $nombres, 'libro' => true, 'actualizado' => $ahora))), $auth);
pedir($FS . 'inv_privado/' . rawurlencode($slug), 'PATCH', json_encode(docDe(array(
  'contactoEmail' => $mail, 'contactoWsp' => $wsp, 'c_clave-del-panel-de-los-novios' => $clave,
  'creadoPor' => 'libro-autoservicio', 'creadoEl' => $ahora))), $auth);

/* ---------- el mail con el link y la clave ---------- */
$linkLibro  = $SITE . '/i/?e=' . rawurlencode($slug);
$linkEditor = $SITE . '/mi-libro.html?e=' . rawurlencode($slug);
$mailOk = false;
if (is_readable(__DIR__ . '/rsvp-mail-lib.php')) {
  require_once __DIR__ . '/rsvp-mail-lib.php';
  $h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };
  $html = '<div style="font-family:Georgia,serif;max-width:520px;margin:auto;color:#3A1218">' .
    '<h2 style="font-weight:normal">Tu libro ya está creado</h2>' .
    '<p>Hola ' . $h($n1) . ', guarda este correo: aquí están tu libro y la clave para editarlo cuando quieras.</p>' .
    '<p><b>Tu libro:</b><br><a href="' . $h($linkLibro) . '">' . $h($linkLibro) . '</a></p>' .
    '<p><b>Para editarlo:</b><br><a href="' . $h($linkEditor) . '">' . $h($linkEditor) . '</a></p>' .
    '<p style="font-size:20px;letter-spacing:2px"><b>Tu clave: ' . $h($clave) . '</b></p>' .
    '<p style="font-size:13px;color:#6B4A4E">No compartas la clave: con ella se puede cambiar el libro. El link del libro sí lo puedes compartir con quien quieras.</p></div>';
  $txt = "Tu libro: $linkLibro\nPara editarlo: $linkEditor\nTu clave: $clave\n";
  try { $r = ivm_enviar($mail, 'Tu libro de Invítame: el link y tu clave', $html, $txt, $SITE); $mailOk = is_array($r) ? !empty($r['enviado']) : (bool)$r; } catch (Throwable $e) {}
}

echo json_encode(array('ok' => true, 'slug' => $slug, 'clave' => $clave, 'link' => $linkLibro, 'editor' => $linkEditor, 'mail' => $mailOk));
