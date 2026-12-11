/* ===== SEGUNDA GALERÍA, EN EL PANEL (11/12/2026) ===============================
   Escribe fx.galeria2 (lo dibuja /efectos/galeria-segunda.js). Pestaña de la
   galería, debajo del diseño de la galería principal. Fotos con INV.uploadImage.
   ⚠️ Escribe SIEMPRE en el borrador vivo (INVSN.borrador()).
   ============================================================================ */
(function () {
  'use strict';
  var ID = 'galeria2-selector';
  function arrancar() {
    var S = window.INVSN; if (!S) { setTimeout(arrancar, 100); return; }
    S.anotarCasa(ID, 'GALERIA_INSTA_VID', 'estilo-galeria', { abajo: true }, '[data-sec=galeria2]');
    S.registrarOrden('galeria2', 'Segunda galería', ['galeria']);
    S.bloque(ID, function (caja) {
      S.registrarOrden('galeria2', 'Segunda galería', ['galeria']);
      var p = function () { var d = S.borrador(); return d ? S.datos(d, 'galeria2') : {}; };
      S.titulo(caja, 'Segunda galería de fotos',
        'Otra galería aparte (hasta 30 fotos), debajo de la principal. Se desliza con el dedo. Vacía o apagada = no aparece.');
      return [
        S.interruptor(caja, 'Mostrar la segunda galería',
          function () { return S.on(p().encendido); }, function (v) { p().encendido = v; }),
        S.texto(caja, 'Texto chico de arriba (opcional)', 'Recuerdos',
          function () { return p().kick; }, function (v) { p().kick = v; }, false, 60),
        S.texto(caja, 'Título de la segunda galería', 'Más recuerdos',
          function () { return p().titulo; }, function (v) { p().titulo = v; }, false, 70),
        S.lista(caja, 'Fotos', 30,
          [{ k: 'img', tipo: 'img', ancho: '0 0 auto' }],
          function () { return p().fotos; }, function (x) { p().fotos = x; },
          function () {
            /* agregar la primera la prende: si no, Jazmín carga y no ve nada */
            if (!(p().fotos || []).length) p().encendido = true;
            return { img: '' };
          }),
        S.estilo(caja, 'galeria2')
      ];
    });
  }
  arrancar();
})();
