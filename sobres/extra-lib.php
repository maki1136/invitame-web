<?php
/* ===== SOBRES NUEVOS QUE SUMA EL TALLER, SIN PASAR POR EL REPO (14/12/2026) =====
   Maki: «cuando se arman sobres nuevos desde el taller, tendrían que subirse
   directamente al catálogo, sin pasar por el modo de prueba».

   Los sobres que arma el Taller (Claude con Flow) se guardan en un archivo del
   servidor, FUERA de public_html, que comparten el sitio de verdad y el de prueba:
   <carpeta de la cuenta>/invitame-sobres/extra.json
   /sobres/catalogo.js los suma a window.SOBRES_INVITAME al arrancar.

   Por qué no rompe nada entregado: sólo se pueden AGREGAR sobres con un id nuevo.
   Nunca se pisa uno que ya existe (ni del catálogo del repo ni de esta lista), y
   un sobre nuevo sólo aparece en una invitación cuando alguien lo elige.
   ============================================================================ */
function sobresExtraCarpeta() {
  $dir = __DIR__;
  for ($i = 0; $i < 8; $i++) {
    if (is_dir($dir . '/public_html')) break;
    $p = dirname($dir); if ($p === $dir) break; $dir = $p;
  }
  if (!is_dir($dir . '/public_html')) $dir = dirname(dirname(__DIR__));
  $d = $dir . '/invitame-sobres';
  if (!is_dir($d)) @mkdir($d, 0700, true);
  return $d;
}
function sobresExtraLeer() {
  $f = sobresExtraCarpeta() . '/extra.json';
  $j = is_file($f) ? json_decode((string)@file_get_contents($f), true) : null;
  return is_array($j) ? $j : array();
}
/* Valida una ficha y devuelve [ficha limpia, error]. */
function sobreExtraValidar($in) {
  $url = '#^https://res\.cloudinary\.com/oc8cgqt4/video/upload/[A-Za-z0-9_.,:/-]+/invitame/sobres/[A-Za-z0-9_./-]+\.(mp4|jpg)$#';
  $f = array();
  $f['nombre'] = trim(preg_replace('/\s+/u', ' ', strip_tags((string)($in['nombre'] ?? ''))));
  if ($f['nombre'] === '' || mb_strlen($f['nombre'], 'UTF-8') > 140) return array(null, 'nombre');
  $f['video'] = (string)($in['video'] ?? '');  if (!preg_match($url, $f['video']) || substr($f['video'], -4) !== '.mp4') return array(null, 'video');
  $f['poster'] = (string)($in['poster'] ?? ''); if (!preg_match($url, $f['poster']) || substr($f['poster'], -4) !== '.jpg') return array(null, 'poster');
  $f['color'] = (string)($in['color'] ?? '');  if (!preg_match('/^#[0-9A-Fa-f]{6}$/', $f['color'])) return array(null, 'color');
  $f['luz'] = round((float)($in['luz'] ?? 0), 2); if ($f['luz'] < 0.5 || $f['luz'] > 9) return array(null, 'luz');
  $f['luzColor'] = (string)($in['luzColor'] ?? '#FFFBF0'); if (!preg_match('/^#[0-9A-Fa-f]{6}$/', $f['luzColor'])) return array(null, 'luzColor');
  $f['luzFundido'] = round((float)($in['luzFundido'] ?? 0.8), 2); if ($f['luzFundido'] < 0.2 || $f['luzFundido'] > 2) return array(null, 'luzFundido');
  return array($f, '');
}
