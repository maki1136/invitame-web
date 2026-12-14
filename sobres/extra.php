<?php
/* Los sobres nuevos del Taller, como JS: window.SOBRES_EXTRA = {...}.
   Se carga ANTES de /sobres/catalogo.js (que los suma). Ver extra-lib.php. */
require __DIR__ . '/extra-lib.php';
header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: public, max-age=60');
header('X-Robots-Tag: noindex');
echo 'window.SOBRES_EXTRA=' . json_encode((object)sobresExtraLeer(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . ';';
