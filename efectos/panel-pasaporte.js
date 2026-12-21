/* ===== «TEMÁTICA PASAPORTE», EN EL PANEL ======================================
   Prende y ajusta /efectos/pasaporte.js (fx.pasaporte). Pestaña PRINCIPAL, en
   la casa del diseño. Apagada (lo de siempre), la invitación no cambia.
   Lo que no se escribe sale de los datos de la invitación: el nombre, la foto
   de portada, la fecha y los lugares. ⚠️ Escribe SIEMPRE en el borrador vivo.
   21/12/2026 · muestra valentina-pasaporte-mis15 (reel DhI1dOLyUpL).
   ============================================================================ */
(function () {
  'use strict';
  var ID = 'pasaporte-selector';
  function arrancar() {
    var S = window.INVSN; if (!S) { setTimeout(arrancar, 100); return; }
    S.anotarCasa(ID, 'PRINCIPAL', 'diseno');
    S.bloque(ID, function (caja) {
      var c = function () { var d = S.borrador(); if (!d) return {}; d.fx = d.fx || {}; d.fx.pasaporte = d.fx.pasaporte || {}; return d.fx.pasaporte; };
      S.titulo(caja, 'Temática Pasaporte (XV de viaje)',
        'Abre con un pasaporte rosa y un avioncito que sale volando. La portada es un pase de abordar, la carta lleva a las personas, la galería son fotos instantáneas, hay ventanilla con la cuenta regresiva, los lugares son pases de abordar, la vestimenta es una etiqueta de maleta, los regalos salen de un sobre y la confirmación es un «Check-in». Vacío = sale de los datos de la invitación.');
      var sy = [];
      sy.push(S.interruptor(caja, 'Usar la temática Pasaporte', function () { return c().on === true; }, function (v) { c().on = !!v; }));
      function campo(lab, k, ph, area) { sy.push(S.texto(caja, lab, ph, function () { return c()[k]; }, function (v) { c()[k] = String(v || ''); }, area, 400)); }
      campo('Apertura · texto chico de arriba', 'apKick', 'Una invitación');
      campo('Apertura · texto en letra de firma', 'apKick2', 'para ti');
      campo('Apertura · indicación para tocar', 'apToca', 'Toca el avión para despegar');
      campo('Pase de la portada · franja rosa', 'franja', 'Pase de abordar · Vuelo XV');
      campo('Pase de la portada · apellidos', 'apellido', 'Montes Aguilar');
      campo('Pase de la portada · lugar (vacío = el del primer evento)', 'lugar', 'Jardín Las Nubes');
      campo('Pase de la portada · foto (vacío = la foto de portada)', 'foto', 'https://res.cloudinary.com/…');
      campo('Carta · firma (escribí - para no poner firma)', 'firma', 'el nombre de la quinceañera');
      campo('Galería · indicación', 'tocaFotos', 'Toca las fotos  →');
      campo('Ventanilla · título de la cuenta regresiva', 'ventTitulo', 'Despegamos en');
      campo('Lugares · franja del primero', 'vueloFranja', 'Datos del vuelo');
      campo('Lugares · rótulo de la hora', 'horaLab', 'Abordaje');
      campo('Equipaje · rótulo', 'equipajeLab', 'Código de vestimenta');
      campo('Equipaje · código (vacío = el título 2 de vestimenta)', 'equipaje', 'Formal');
      campo('Check-in · título', 'rsvpTitulo', 'Check-in');
      campo('Check-in · bajada', 'rsvpSub', 'Confirma tu asistencia');
      campo('Check-in · rótulo del nombre', 'rsvpNombre', 'Pasajero');
      campo('Check-in · respuesta sí', 'rsvpSi', 'Sí, voy a bordo');
      campo('Check-in · respuesta no', 'rsvpNo', 'No podré volar');
      campo('Check-in · rótulo del mensaje', 'rsvpMensaje', 'Un mensaje para … (opcional)');
      campo('Cierre · frase', 'finTexto', 'Te espero a bordo');
      sy.push(S.interruptor(caja, 'Dejar también la sección de personas aparte (además de la carta)', function () { return c().personasAparte === true; }, function (v) { c().personasAparte = !!v; }));
      return sy;
    });
  }
  arrancar();
})();
