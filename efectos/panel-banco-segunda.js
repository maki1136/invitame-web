/* ===== «SEGUNDA CUENTA PARA TRANSFERENCIAS», EN EL PANEL (8/12/2026) =======
   Los campos de /efectos/banco-segunda.js (fx.banco2). Pestaña REGALOS.
   ⚠️ Escribe SIEMPRE en el borrador vivo (INVSN.borrador()).
   ============================================================================ */
(function () {
  'use strict';
  var ID = 'banco2-campos';
  function arrancar() {
    var S = window.INVSN; if (!S) { setTimeout(arrancar, 100); return; }
    S.anotarCasa(ID, 'REGALOS', 'regalo');
    S.bloque(ID, function (caja) {
      var p = function () { var d = S.borrador(); return d ? S.datos(d, 'banco2') : {}; };
      S.titulo(caja, 'Segunda cuenta para transferencias',
        'Aparece debajo de la primera, en «Ver datos para transferencia». Vacío = no se muestra.');
      return [
        S.texto(caja, 'Texto de arriba (vacío = «Segunda cuenta»)', 'Cuenta de Daniel',
          function () { return p().etiqueta; }, function (v) { p().etiqueta = String(v || '').trim(); }),
        S.texto(caja, 'CLABE o número de cuenta', '012 180 0012 3456 7890',
          function () { return p().clabe; }, function (v) { p().clabe = String(v || '').trim(); }),
        S.texto(caja, 'Titular', 'Nombre y apellido',
          function () { return p().titular; }, function (v) { p().titular = String(v || '').trim(); }),
        S.texto(caja, 'Banco', 'BBVA',
          function () { return p().banco; }, function (v) { p().banco = String(v || '').trim(); })
      ];
    });
  }
  arrancar();
})();
