/* ===== EL PAQUETE QUE COMPRÓ, EN EL PANEL =====================================

   Maki, 8/9/2026: *«tener en cuenta también algo importante: saber qué paquete
   eligió, para que cargue directo lo que compró, y poder tener la opción de
   hacerlo personalizado y guardado por Jazmín en el panel»*.

   QUÉ HACE ESTE BLOQUE
     · Muestra y deja elegir el paquete: Estándar, Premium o Platinum QR.
     · Deja marcar los EXTRAS vendidos aparte («le vendí la raspadita suelta»).
     · Y avisa, en rojo, si la invitación tiene PRENDIDO algo que no compró.

   ⚠️⚠️ ESE AVISO ES EL MOTIVO REAL POR EL QUE ESTE BLOQUE EXISTE.
   Regla comercial de Maki: «el gratis nunca lleva un leader». La galería, el
   QR y el filtro son lo único irrepetible que tiene Invítame; si se prenden
   por descuido en un paquete que no los incluye, se regaló justo eso — y nadie
   se entera, porque una invitación se mira de a una y se ve preciosa igual.
   El aviso convierte una pérdida invisible en una línea roja en la pantalla.

   ⚠️ ACÁ NO SE APAGA NADA SOLO. A propósito: apagarle una sección a una
      invitación que el equipo ya mostró sería peor que el problema. Se avisa,
      y decide una persona.

   ⚠️ LA TABLA NO ESTÁ ACÁ. Vive en `/paquetes.js` (`window.INVPAQUETES`), que
      es el único lugar donde se dice qué incluye cada paquete. El día que
      cambien los precios o los planes, se toca ese archivo y esta pantalla se
      entera sola.

   DÓNDE SE GUARDA
   En `fx.paquete = { plan, extras: [] }`. Va en el documento del evento (que es
   público) y no en `inv_privado` a propósito: no es un dato sensible —es lo
   mismo que está publicado en la página de precios— y así, el día que la
   invitación quiera mostrar u ocultar algo según el plan, puede leerlo.
   ============================================================================ */
(function () {

  var ID = 'paquete-selector';

  function borrador() {
    try { return (typeof D === 'object' && D) ? D : null; } catch (e) { return null; }
  }
  function refrescar() {
    if (typeof postPreview === 'function') { try { postPreview(); } catch (e) {} }
  }
  function tabla() { return window.INVPAQUETES || null; }

  /* ⚠️ se vuelve a llamar en cada handler: el panel REEMPLAZA `D.fx` cuando
     llega el evento desde Firestore, y una referencia vieja queda huérfana
     (parece que guarda y no guarda). Misma nota en panel-fondo.js. */
  function cfg(d) {
    if (!d.fx) d.fx = {};
    if (!d.fx.paquete) d.fx.paquete = {};
    var c = d.fx.paquete;
    /* 23/10/2026 — Jazmín: «yo no seleccioné nunca que compró Estándar». Si el
       formulario no trajo el paquete, NO se asume Estándar: queda vacío y el
       bloque lo pide en rojo hasta que alguien lo elija. */
    if (Object.prototype.toString.call(c.extras) !== '[object Array]') c.extras = [];
    return c;
  }

  /* ¿Está prendida esta función en ESTA invitación?
     Sólo se puede saber de las que tienen interruptor. Las demás aparecen si
     hay dato cargado, y eso no es «regalar»: es que el cliente lo llenó. */
  function estaPrendida(d, clave) {
    var t = tabla(); if (!t) return false;
    var f = t.FUNCIONES[clave];
    if (!f || !f.interruptor) return false;
    var partes = f.interruptor.split('.');   // ej: fx.filtro.encendido
    var v = d;
    for (var i = 0; i < partes.length; i++) {
      if (v == null || typeof v !== 'object') return false;
      v = v[partes[i]];
    }
    if (f.valor) return String(v || '') === String(f.valor);
    return v === true || /^(true|si|sí|1)$/i.test(String(v));
  }

  /* ★ 27/10/2026 (Jazmín: «la quiero en formato Plus para mostrarle a un
     cliente… sigue siendo Estándar y encima tiene el mensaje de voz»).
     Deja la invitación IGUAL al paquete: prende lo que trae (con interruptor)
     y apaga lo que no trae ni se vendió aparte. Sólo se hace con el botón:
     nunca solo, por si ya se lo mostraron al cliente. */
  function ajustarAlPaquete(d) {
    var t = tabla(); if (!t) return;
    var c = cfg(d);
    Object.keys(t.FUNCIONES).forEach(function (k) {
      var f = t.FUNCIONES[k];
      if (!f.interruptor) return;
      var si = t.tiene(c.plan, k, c.extras);
      /* con pases personalizados (Premium y Platinum) va el pase con nombre y QR,
         no el simple: la cantidad ya viene dentro de cada pase */
      if (k === 'paseCantidad' && t.tiene(c.plan, 'pases', c.extras)) si = false;
      prender(d, k, si);
    });
    /* el pase con la cantidad: si el paquete lo trae, que no quede oculto */
    if ((t.tiene(c.plan, 'paseCantidad', c.extras) || t.tiene(c.plan, 'pases', c.extras)) && d.fx && Array.isArray(d.fx.ocultas)) {
      d.fx.ocultas = d.fx.ocultas.filter(function (x) { return x !== 'pase'; });
    }
  }
  function faltaPrender(d) {
    var t = tabla(); if (!t) return [];
    var c = cfg(d);
    return t.funcionesDe(c.plan, c.extras).filter(function (k) {
      var f = t.FUNCIONES[k];
      if (k === 'paseCantidad' && t.tiene(c.plan, 'pases', c.extras)) return false;
      return f && f.interruptor && f.valor && !estaPrendida(d, k);
    });
  }

  /* 23/10/2026 — Maki: «si compraba un paquete y después quería agregar algo
     extra, lo bonifico o lo vendo aparte, tenía que poder tildar y agregar lo
     que quiera». Tildar un extra lo PRENDE en su bloque; destildarlo lo apaga.
     Las funciones sin interruptor (pases, música…) aparecen cuando tienen
     datos cargados: ahí la casilla sólo deja anotado que se la diste. */
  function prender(d, clave, si) {
    var t = tabla(); if (!t) return false;
    var f = t.FUNCIONES[clave];
    if (!f || !f.interruptor) return false;
    var partes = f.interruptor.split('.');
    var v = d;
    for (var i = 0; i < partes.length - 1; i++) {
      if (v[partes[i]] == null || typeof v[partes[i]] !== 'object') v[partes[i]] = {};
      v = v[partes[i]];
    }
    /* 26/10: algunas funciones no se prenden con true sino con un valor (pase simple: 'simple') */
    v[partes[partes.length - 1]] = f.valor ? (si ? f.valor : '') : !!si;
    return true;
  }

  function chico(el, css) { el.style.cssText = css; return el; }

  function construir(d) {
    var t = tabla();
    var caja = document.createElement('div');
    caja.className = 'mejoras';
    caja.id = ID;

    var h = document.createElement('div');
    /* ⚠️ sin «efx»: desde el 23/10 vive en su pestaña PAQUETE, y esa clase es
       la señal con la que los otros módulos reconocen la pestaña EFECTOS. */
    h.className = 'h';
    h.innerHTML = ico('regalo') + ' El paquete que compró';
    caja.appendChild(h);

    if (!t) {
      var err = document.createElement('div');
      err.className = 'hint';
      err.textContent = 'No cargó /paquetes.js, así que no puedo mostrar los paquetes. Recargá la página.';
      caja.appendChild(err);
      return caja;
    }

    var ayuda = document.createElement('div');
    ayuda.className = 'hint';
    ayuda.style.marginBottom = '10px';
    ayuda.textContent = 'Lo que compró decide qué le corresponde. Si le vendiste algo suelto, marcalo abajo.';
    caja.appendChild(ayuda);

    /* ---- el plan ---- */
    var fila = chico(document.createElement('div'), 'margin:0 0 12px');
    var lab = chico(document.createElement('label'),
      'display:block;font-size:12px;font-weight:600;margin:0 0 3px');
    lab.textContent = 'Paquete';
    fila.appendChild(lab);

    var sel = chico(document.createElement('select'), 'width:100%');
    var op0 = document.createElement('option');
    op0.value = ''; op0.textContent = '— Elegí el paquete que compró —';
    sel.appendChild(op0);
    Object.keys(t.PAQUETES).forEach(function (k) {
      var p = t.PAQUETES[k];
      var op = document.createElement('option');
      op.value = k;
      op.textContent = p.nombre + ' — $' + p.precio + ' ' + p.moneda;
      sel.appendChild(op);
    });
    sel.value = cfg(d).plan || '';
    fila.appendChild(sel);
    caja.appendChild(fila);

    var incluye = chico(document.createElement('div'), 'font-size:11.5px;line-height:1.5;margin:0 0 12px;opacity:.72');
    caja.appendChild(incluye);

    var btnAjustar = document.createElement('button');
    btnAjustar.type = 'button';
    btnAjustar.textContent = 'Dejar la invitación igual a este paquete';
    btnAjustar.style.cssText = 'cursor:pointer;padding:7px 12px;font-size:12.5px;font-weight:600;border-radius:9px;' +
      'border:1px solid #6D1233;background:#fff;color:#6D1233;margin:0 0 4px';
    var notaAjustar = chico(document.createElement('div'), 'font-size:11px;opacity:.6;line-height:1.4;margin:0 0 12px');
    notaAjustar.textContent = 'Prende lo que trae el paquete y apaga lo que no trae (mensaje de voz, raspadita, filtro…). Sirve para armar una muestra de cada paquete. Después: Guardar y publicar.';
    btnAjustar.onclick = function () {
      var d2 = borrador(); if (!d2) return;
      ajustarAlPaquete(d2);
      pintar(); refrescar();
      btnAjustar.textContent = 'Listo: ahora Guardar y publicar';
      setTimeout(function () { btnAjustar.textContent = 'Dejar la invitación igual a este paquete'; }, 4000);
    };
    caja.appendChild(btnAjustar);
    caja.appendChild(notaAjustar);

    /* ---- los extras vendidos aparte ---- */
    var tituloExtras = chico(document.createElement('div'),
      'font-size:12px;font-weight:600;margin:0 0 4px');
    tituloExtras.textContent = 'Le agregaste aparte (vendido o bonificado)';
    caja.appendChild(tituloExtras);

    var listaExtras = chico(document.createElement('div'), 'margin:0 0 12px');
    caja.appendChild(listaExtras);

    /* ---- el aviso de lo regalado ---- */
    var aviso = chico(document.createElement('div'),
      'display:none;font-size:11.5px;line-height:1.45;margin:0 0 4px;padding:9px 11px;' +
      'border-radius:9px;background:#FDEDEE;color:#6D1233;border:1px solid #F8D3D6');
    caja.appendChild(aviso);

    /* ---- 7/11: tiene pases pero sigue con «Un solo link para todos» ---- */
    var avisoGen = chico(document.createElement('div'),
      'display:none;font-size:11.5px;line-height:1.45;margin:0 0 6px;padding:9px 11px;' +
      'border-radius:9px;background:#FFF6E0;color:#6b4a00;border:1px solid #F3DFA8');
    caja.appendChild(avisoGen);

    function pintar() {
      var dd = borrador() || d;
      var c = cfg(dd);
      var tg = tabla();
      if (tg && c.plan && tg.tiene(c.plan, 'pases', c.extras) && dd.fx && dd.fx.rsvp && dd.fx.rsvp.general === true) {
        avisoGen.style.display = 'block';
        avisoGen.innerHTML = '<b>Tiene pases personalizados pero está con «Un solo link para todos».</b> ' +
          'Así el cliente no ve Invitados ni puede armar los pases en su panel. ';
        var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = 'Pasar a link por invitado';
        bt.style.cssText = 'margin-top:6px;padding:5px 10px;border-radius:7px;border:1px solid #c9a227;background:#fff;cursor:pointer;font-size:11.5px';
        bt.onclick = function () { var d3 = borrador(); if (!d3) return; conPasesSacarGeneral(d3); pintar(); refrescar(); };
        avisoGen.appendChild(document.createElement('br')); avisoGen.appendChild(bt);
      } else avisoGen.style.display = 'none';
      var p = t.PAQUETES[c.plan] || t.PAQUETES[t.POR_DEFECTO];

      /* qué incluye */
      if (!c.plan) {
        incluye.innerHTML = '<span style="display:block;padding:9px 11px;border-radius:9px;background:#FDEDEE;color:#6D1233;border:1px solid #F8D3D6;opacity:1">' +
          '<b>Falta elegir qué paquete compró.</b> El formulario no lo trajo. Elegilo arriba y Guardar y publicar.</span>';
      } else {
        incluye.innerHTML = '<b>Incluye:</b> ' + p.incluye.map(function (k) {
          return t.FUNCIONES[k] ? t.FUNCIONES[k].nombre : k;
        }).join(' · ');
      }

      /* los extras posibles son los que NO trae el plan */
      var afuera = t.leFalta(c.plan, []);
      listaExtras.innerHTML = '';
      if (!afuera.length) {
        var todo = chico(document.createElement('div'), 'font-size:11.5px;opacity:.6');
        todo.textContent = 'Este paquete ya trae todo. No hay nada para vender aparte.';
        listaExtras.appendChild(todo);
      } else {
        afuera.forEach(function (k) {
          var f = t.FUNCIONES[k];
          var l = chico(document.createElement('label'),
            'display:flex;gap:7px;align-items:center;font-size:12.5px;margin:0 0 4px;cursor:pointer');
          var i = document.createElement('input');
          i.type = 'checkbox';
          i.checked = c.extras.indexOf(k) > -1;
          i.onchange = function () {
            var d2 = borrador(); if (!d2) return;
            var cc = cfg(d2);
            var pos = cc.extras.indexOf(k);
            if (this.checked && pos === -1) cc.extras.push(k);
            if (!this.checked && pos > -1) cc.extras.splice(pos, 1);
            prender(d2, k, this.checked);
            if (k === 'pases' && this.checked) conPasesSacarGeneral(d2);
            pintar(); refrescar();
          };
          var txt = document.createElement('span');
          txt.textContent = f ? f.nombre : k;
          l.appendChild(i); l.appendChild(txt);
          if (f && !f.interruptor) {
            var nota = chico(document.createElement('span'), 'font-size:11px;opacity:.55');
            nota.textContent = '· aparece cuando cargás sus datos';
            l.appendChild(nota);
          } else if (k === 'galeriaInvitados') {
            var nota2 = chico(document.createElement('span'), 'font-size:11px;opacity:.55');
            nota2.textContent = '· la galería se crea sola al publicar';
            l.appendChild(nota2);
          }
          listaExtras.appendChild(l);
        });
      }

      /* ⚠️ lo que está PRENDIDO y no compró */
      var regalado = t.leFalta(c.plan, c.extras).filter(function (k) {
        return estaPrendida(dd, k);
      });
      var falta = faltaPrender(dd);
      if (falta.length && !regalado.length) {
        aviso.style.display = 'block';
        aviso.innerHTML = '<b>El paquete trae algo que está apagado:</b> ' +
          falta.map(function (k) { return t.FUNCIONES[k].nombre; }).join(' · ') +
          '<br><span style="opacity:.8">Tocá «Dejar la invitación igual a este paquete».</span>';
        return;
      }
      if (regalado.length) {
        aviso.style.display = 'block';
        aviso.innerHTML = '<b>Ojo: esta invitación tiene prendido algo que no compró.</b><br>' +
          regalado.map(function (k) {
            return t.FUNCIONES[k] ? t.FUNCIONES[k].nombre : k;
          }).join(' · ') +
          '<br><span style="opacity:.8">O se lo cobrás como extra y lo marcás acá arriba, ' +
          'o lo apagás en su bloque. No lo apago solo por las dudas de que ya se lo hayas mostrado.</span>';
      } else {
        aviso.style.display = 'none';
      }
    }

    /* ★ 7/11/2026 — Jazmín (Josefa & José, Estándar + pases comprados aparte):
       «yo selecciono los pases personalizados pero en el panel no aparece para
       generarlos». El Estándar nace con «Un solo link para todos»
       (fx.rsvp.general) y con eso el panel del cliente esconde Invitados, Mesas
       y QR. Al sumarle los pases (como extra o con un paquete que los trae), se
       apaga el link único: cada invitado pasa a tener su link y su pase. */
    function conPasesSacarGeneral(d2) {
      if (d2.fx && d2.fx.rsvp && d2.fx.rsvp.general === true) d2.fx.rsvp.general = false;
      var g = document.getElementById('rsvp-general-panel'); if (g && g.checked) g.checked = false;
    }

    sel.onchange = function () {
      var d2 = borrador(); if (!d2) return;
      cfg(d2).plan = sel.value;
      /* ★ 30/10/2026 — EL PASE SIGUE AL PAQUETE. Un Plus nace con el pase
         simple (sin nombre ni QR). Si después se lo pasa a Premium/Platinum,
         el pase seguía simple: la puerta no tenía QR que escanear. Ahora, al
         elegir un paquete con «Pases personalizados», se saca el simple; y al
         elegir el Plus, se pone (igual que el formulario). */
      var tt = tabla();
      if (tt && sel.value) {
        var c2 = cfg(d2), conPases = tt.tiene(sel.value, 'pases', c2.extras), conCant = tt.tiene(sel.value, 'paseCantidad', c2.extras);
        d2.fx = d2.fx || {};
        if (conPases) conPasesSacarGeneral(d2);
        if (conPases && d2.fx.pase && String(d2.fx.pase.modo || '').toLowerCase() === 'simple') d2.fx.pase.modo = '';
        else if (!conPases && conCant) { d2.fx.pase = d2.fx.pase || {}; d2.fx.pase.modo = 'simple'; }
        /* ★ 29/12/2026 (Jazmín, Mejoras del Taller: «si se marca PLATINUM, que se cree sola la
           galería de invitados»). Al elegir un paquete que trae la galería, se prende Invítame Live;
           el primer «Guardar y publicar» la da de alta sola (admin/3-evento.js, galeria-alta.php).
           Sólo al ELEGIR el paquete: nunca se prende sola en una invitación que nadie toca, y al
           bajar de paquete no se apaga (por si ya se la mostraron al cliente). */
        if (tt.tiene(sel.value, 'galeriaInvitados', c2.extras)) {
          var gl = d2.fx.galeria = (d2.fx.galeria && typeof d2.fx.galeria === 'object') ? d2.fx.galeria : {};
          if (!(gl.encendido === true || gl.encendido === 'on')) gl.encendido = true;
        }
      }
      pintar(); refrescar();
    };

    pintar();

    /* se re-sincroniza en vivo: el evento llega DESPUÉS de armarse esto */
    caja.__sync = function () {
      var dd = borrador(); if (!dd) return;
      if (document.activeElement && caja.contains(document.activeElement)) return;
      var c = cfg(dd);
      if (sel.value !== (c.plan || '')) sel.value = c.plan || '';
      pintar();
    };

    return caja;
  }

  /* ---- engancharse al panel -------------------------------------------------
     ⚠️ La señal de que estamos en la pestaña EFECTOS está en el HTML, no en la
     prosa: los encabezados de efectosHtml() llevan la clase «efx». Atarse al
     texto del título ya nos rompió una vez, cuando los emojis del panel se
     cambiaron por dibujos. */
  function enEfectos() {
    return !!document.querySelector('.mejoras .h.efx');
  }

  function revisar() {
    var d = borrador();
    if (!d) return;

    var ya = document.getElementById(ID);
    if (ya) { if (ya.__sync) ya.__sync(); return; }

    /* 23/10/2026 — Jazmín: «¿puede ir como pestaña directamente?». Su casa es
       la pestaña PAQUETE (invCasa en admin/3-evento.js). Un panel viejo, sin
       invCasa, lo sigue mostrando al final de EFECTOS como antes. */
    if (window.invCasa) {
      var casa = window.invCasa(ID);
      if (!casa) return;
      /* ⚠️ en su pestaña NO lleva la clase «mejoras»: muchos módulos se cuelgan
         del primer `.mejoras` que encuentran y se dibujarían adentro de éste. */
      var c = construir(d);
      c.className = 'paq-bloque';
      if (!document.getElementById('paq-css')) {
        var st = document.createElement('style'); st.id = 'paq-css';
        st.textContent = '.paq-bloque>.h{display:flex;align-items:center;gap:8px;font-family:Epilogue,sans-serif;font-size:11.5px;font-weight:800;color:var(--uva);text-transform:uppercase;letter-spacing:1.2px;margin-bottom:14px;padding-bottom:11px;border-bottom:1px solid var(--line)}.paq-bloque>.h .ic{color:var(--rosa)}';
        document.head.appendChild(st);
      }
      casa.appendChild(c);
      return;
    }
    if (!enEfectos()) return;

    /* ⚠️⚠️ VA ÚLTIMO, Y NO ES UNA PREFERENCIA: ES UN CHOQUE MEDIDO.

       La primera versión lo metía PRIMERO, porque el paquete es lo que decide
       qué corresponde en el resto. Resultado: como este bloque también lleva
       la clase «mejoras», pasó a ser el que devuelve
       `document.querySelector('.mejoras')` — y TODOS los demás módulos del
       panel, que se cuelgan justo de ahí, empezaron a dibujarse ADENTRO de
       este bloque. La colección, los colores, el fondo: todo apilado adentro
       del cartelito del paquete.

       No dio ningún error. Sólo se veía raro.

       Regla: un bloque nuevo con la clase «mejoras» NUNCA se inserta antes de
       los que ya existen. Si algún día tiene que verse arriba, se resuelve con
       CSS (`order`), no cambiando el orden del HTML. */
    var todas = document.querySelectorAll('.mejoras');
    if (!todas.length) return;
    var ultima = todas[todas.length - 1];
    if (!ultima.parentNode) return;
    ultima.parentNode.insertBefore(construir(d), ultima.nextSibling);
  }

  var n = 0;
  var t = setInterval(function () {
    if (borrador() || document.querySelector('.mejoras')) {
      clearInterval(t); setInterval(revisar, 700); revisar();
    }
    if (++n > 60) clearInterval(t);
  }, 500);
})();
