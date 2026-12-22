/* ===== EL PANEL DE LOS NOVIOS =================================================

   Esto vivía ADENTRO de mi-panel.html, como un <script type="module"> inline.
   Se sacó a este archivo el 4/9/2026 por un motivo práctico y medido: con el
   script adentro, mi-panel.html pesaba 51 KB, y la herramienta con la que subo
   archivos al repo tiene un techo de ~45 KB por llamada. O sea que CUALQUIER
   cambio, por chico que fuera, obligaba a reescribir el archivo entero con
   riesgo de subirlo cortado. Ahora el HTML pesa 13 KB y este archivo 38 KB:
   los dos entran cómodos y se pueden tocar de a uno.

   QUÉ HACE
   El panel que usan los novios con su slug y su clave: ven quién confirmó,
   arman las mesas, leen los mensajes, imprimen los QR y cargan el itinerario.

   ⚠️ LOS NOVIOS NO ESCRIBEN EN LA INVITACIÓN — PERO LO QUE TOCAN LLEGA SOLO
   Todo lo que tocan queda en `inv_paneles/<slug>__<clave>`. Las reglas de
   Firestore no los dejan tocar `inv_eventos`, y está bien: cualquiera con el
   link del panel podría romper la invitación. Desde el 8/9/2026, apenas
   guardan, este panel le avisa a un portero del servidor (mesas-guardar.php e
   itinerario-guardar.php), que comprueba la clave y escribe por ellos.
   Ya no hay que traer nada a mano desde el admin.

   ⚠️ Y ESE DOCUMENTO SE BORRABA SOLO
   `admin.html` lo guardaba con `setDoc` sin `{merge:true}`: cada "Guardar y
   publicar" reemplazaba el documento entero y les borraba las mesas. Lo repara
   `/efectos/panel-novios-guardar.js`.
   ============================================================================ */

  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
  import { getFirestore, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

  // Config pública del proyecto (la apiKey web NO es secreta: lo que protege son las reglas).
  const firebaseConfig = {
    apiKey: "AIzaSyBXWZc9xdpXx7HCkJfxcyofgI00buNlIXc",
    authDomain: "invitame-9b51f.firebaseapp.com",
    projectId: "invitame-9b51f",
    storageBucket: "invitame-9b51f.appspot.com",
    messagingSenderId: "1060290054006",
    appId: "1:1060290054006:web:938ea367197d2a6462dc57"
  };
  const db = getFirestore(initializeApp(firebaseConfig));

  const $  = id => document.getElementById(id);
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const limpiarSlug = s => String(s||'').trim().toLowerCase()
    .replace(/^https?:\/\/[^/]+\//,'').replace(/^i\/\?e=/,'').replace(/[^a-z0-9-]/g,'');

  // ---------------- estado ----------------
  let SLUG='', CLAVE='', PANEL=null, GENTE=[], VISTA='resumen', FILTRO='todos', BUSCA='';
  let arrastrando = null;

  const num = v => { const n=parseInt(v,10); return isNaN(n)?0:n; };
  /* ★ 19/10/2026 — las respuestas a las PREGUNTAS EXTRA de la confirmación
     (fx.rsvp.preguntas). Las guarda /efectos/rsvp-preguntas.js en `rsvpExtras`,
     un texto JSON: [["¿Empresa?","Nexora"],["¿Cargo?","Directora"]]. */
  const extrasDe = g => {
    if(!g || !g.rsvpExtras) return [];
    try{ const a=JSON.parse(g.rsvpExtras); if(Array.isArray(a)) return a.filter(p=>Array.isArray(p)&&p[1]).map(p=>[String(p[0]||''),String(p[1])]); }catch(e){}
    return [['Respuestas', String(g.rsvpExtras)]];
  };
  const personasDe = g => (g.rsvp==='confirmado')
        ? (num(g.rsvpPersonas) || num(g.pases))
        : (g.rsvp==='rechazado' ? 0 : num(g.pases));
  const estadoDe = g => g.rsvp==='confirmado' ? 'si' : (g.rsvp==='rechazado' ? 'no' : 'sin');
  const colorDe  = e => e==='si' ? 'var(--ok)' : (e==='no' ? 'var(--no)' : 'var(--sin)');
  /* 26/11/2026: el botón de WhatsApp de cada fila con su logo (antes un 📱 gris que no se reconocía) */
  const ICONO_WA = '<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#25D366"/><path d="M16 7.2a8.8 8.8 0 0 0-7.6 13.2L7.3 24.8l4.5-1.2A8.8 8.8 0 1 0 16 7.2z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><g transform="translate(10.6 10.6) scale(.45)"><path fill="#fff" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></g></svg>';
  const linkDe   = g => location.origin + '/i/?e=' + encodeURIComponent(SLUG) + '&g=' + encodeURIComponent(g.token);

  function toast(txt){ const t=$('toast'); t.textContent=txt||'Guardado'; t.classList.add('ver');
    clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('ver'),1600); }

  // ---------------- datos ----------------
  async function traerPanel(slug, clave){
    const snap = await getDoc(doc(db,'inv_paneles', slug + '__' + clave));
    if(!snap.exists()) return null;
    return snap.data();
  }
  async function traerGente(slug, tokens){
    /* ★ 20/10/2026: de a 20 a la vez (con el link general puede haber 200 respuestas) */
    const out=[], lista=Array.from(new Set(tokens||[]));
    for(let i=0;i<lista.length;i+=20){
      await Promise.all(lista.slice(i,i+20).map(async t=>{
        try{
          const s = await getDoc(doc(db,'inv_invitados', slug + '__' + t));
          if(s.exists()){ const d=s.data(); if(d.activo!==false) out.push(Object.assign({token:t}, d)); }
        }catch(e){}
      }));
    }
    return out;
  }
  // Los novios NO escriben en la ficha de cada invitado ni en la invitacion (eso
  // lo protege la regla). Todo lo que tocan queda guardado en SU propio documento
  // de panel, cuyo id lleva la clave adentro: sin la clave, ese documento no se
  // puede ni encontrar ni tocar.
  //
  // Y DE ACA VIAJA SOLO A LA INVITACION.  (8/9/2026)
  // Antes no: las mesas y el itinerario se quedaban en este documento, que la
  // invitacion NO lee, hasta que alguien del equipo abria el admin, tocaba
  // «Traer lo de los novios» y publicaba. Si se olvidaba, la pareja veia su
  // tablero al dia y los invitados llegaban a la fiesta con la mesa vieja: el
  // pase MUESTRA el numero de mesa.
  //   Maki, textual: «si lo cambian ellos, Jazmin que tiene que ver?».
  //
  // ⚠️ EL AVISO VA ACA Y EN NINGUN OTRO LADO. Las mesas se tocan desde cuatro
  //    lugares distintos (arrastrar, elegirla de una lista en el celular,
  //    escribir el nombre en la tabla de invitados, y borrar o renombrar una
  //    mesa) y el itinerario desde tres. Todos pasan por esta funcion. Colgar el
  //    aviso de cada boton seria garantizar que el dia que se agregue el octavo
  //    camino, nadie se acuerde.
  async function guardarPanel(cambios){
    try{
      await updateDoc(doc(db,'inv_paneles', SLUG + '__' + CLAVE),
        Object.assign({}, cambios, {actualizado:new Date().toISOString()}));
      Object.assign(PANEL, cambios);
      toast('Guardado');
      sincronizarInvitacion(cambios);
      return true;
    }catch(e){ console.error(e); toast('No se pudo guardar'); return false; }
  }

  /* Le avisa al portero que corresponda, segun lo que se acaba de tocar.
     No se espera el resultado: guardar tiene que sentirse instantaneo. Pero si
     el aviso falla SI se avisa en pantalla, porque la invitacion quedaria
     desactualizada y la pareja tiene que enterarse ahora, no el dia de la
     fiesta. */
  const _sinc = {corriendo:false, pendiente:null};
  function sincronizarInvitacion(cambios){
    if(!SLUG || !CLAVE) return;
    const q = { mesas: !!(cambios.asig || cambios.mesas), itin: !!cambios.itinerario };
    if(!q.mesas && !q.itin) return;
    if(_sinc.corriendo){
      /* Mientras se estaba avisando, tocaron otra cosa. Se anota y se vuelve a
         llamar al terminar: si no, el ultimo arrastre no llegaria nunca. */
      _sinc.pendiente = _sinc.pendiente
        ? {mesas:_sinc.pendiente.mesas||q.mesas, itin:_sinc.pendiente.itin||q.itin}
        : q;
      return;
    }
    _sinc.corriendo = true;
    correrSincronizacion(q);
  }
  async function correrSincronizacion(q){
    const destinos = [];
    if(q.mesas) destinos.push('/mesas-guardar.php');
    if(q.itin)  destinos.push('/itinerario-guardar.php');
    try{
      for(const url of destinos){
        /* La primera vez, una lista larga puede no entrar en un solo pedido: el
           portero avisa cuantos quedaron y se lo vuelve a llamar. Se acuerda de
           lo que ya escribio, asi que sigue donde quedo. */
        for(let i=0;i<6;i++){
          const r = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
                                     body:JSON.stringify({slug:SLUG, clave:CLAVE})});
          const j = await r.json();
          if(!j || !j.ok) throw new Error((j && j.error) || 'sin respuesta');
          if(!j.pendientes) break;
        }
      }
    }catch(e){
      console.error('sincronizar', e);
      toast('Se guardó, pero la invitación no se actualizó. Prueba de nuevo.');
    }
    const otra = _sinc.pendiente;
    _sinc.pendiente = null;
    if(otra) return correrSincronizacion(otra);
    _sinc.corriendo = false;
  }

  // ---------------- mesas ----------------
  const mesasDe   = () => Array.isArray(PANEL.mesas) ? PANEL.mesas : [];
  const asigDe    = () => (PANEL.asig && typeof PANEL.asig==='object') ? PANEL.asig : {};
  const mesaDe    = g => {
    const a=asigDe();
    if(Object.prototype.hasOwnProperty.call(a,g.token)) return String(a[g.token]||'');
    const n = g.mesa ? String(g.mesa).trim() : '';
    if(!n || n==='-') return '';
    const m = mesasDe().find(x=>String(x.nombre)===n);
    return m ? String(m.id) : '';
  };
  const nombreMesa = id => { const m=mesasDe().find(x=>String(x.id)===String(id)); return m?m.nombre:''; };
  const enMesa    = id => GENTE.filter(g => mesaDe(g)===String(id));
  const sinMesa   = () => GENTE.filter(g => !mesaDe(g));
  const sumaPers  = arr => arr.reduce((s,g)=>s+personasDe(g),0);

  // ---------------- cuentas ----------------
  function cuentas(){
    /* ★ 16/10/2026 (Jazmín): «si una invitación es para 4 y sólo 2 confirman,
       que se vea 2 confirmaron y 2 pendientes». `pend` = personas que todavía
       no confirmaron: las de las invitaciones sin responder + lo que falta en
       las confirmadas a medias. */
    const c={inv:GENTE.length, pers:0, si:0, no:0, sin:0, vienen:0, pend:0, pNo:0, mesas:mesasDe().length};
    GENTE.forEach(g=>{
      c.pers += num(g.pases);
      const e=estadoDe(g);
      if(e==='si'){ c.si++; c.vienen += personasDe(g); c.pend += Math.max(0, num(g.pases)-personasDe(g)); }
      else if(e==='no'){ c.no++; c.pNo += num(g.pases); }
      else { c.sin++; c.pend += num(g.pases); }
    });
    return c;
  }

  // =====================================================================
  //  VISTAS
  // =====================================================================
  /* ★ 20/10/2026 — PACK ESTÁNDAR («Un solo link para todos»): el panel es sólo
     para MIRAR las confirmaciones. No hay pases, mesas ni QR: se esconden, y
     «Confirmaciones» muestra la lista completa con los totales y el Excel. */
  const GENERAL = () => !!(PANEL && PANEL.general === true);
  function menuGeneral(){
    const lat=$('lat'); if(!lat) return;
    let a=lat.querySelector('a[data-vista="confirmaciones"]');
    if(GENERAL() && !a){
      a=document.createElement('a'); a.dataset.vista='confirmaciones';
      a.innerHTML='<span class="ico" data-ico="lista"></span> Confirmaciones';
      const ref=lat.querySelector('a[data-vista="invitados"]'); ref.parentNode.insertBefore(a, ref);
      try{ if(typeof ICO!=='undefined' && ICO.lista) a.querySelector('.ico').innerHTML=ICO.lista; }catch(e){}
    }
    ['invitados','mesas','qr','puerta'].forEach(v=>{ const x=lat.querySelector('a[data-vista="'+v+'"]'); if(x) x.style.display=GENERAL()?'none':''; });
    if(a) a.style.display=GENERAL()?'':'none';
    if(GENERAL() && ['invitados','mesas','qr','puerta'].indexOf(VISTA)>=0) VISTA='confirmaciones';
  }
  function respuestasGeneral(){
    return GENTE.filter(g=>estadoDe(g)!=='sin').slice().sort((a,b)=>tiempo(b)-tiempo(a));
  }
  function tiempo(g){ const r=g.rsvpAt; if(!r) return 0; if(typeof r.toMillis==='function') return r.toMillis(); const n=Date.parse(r); return isNaN(n)?0:n; }
  function vConfirmaciones(){
    const l=respuestasGeneral();
    const si=l.filter(g=>estadoDe(g)==='si'), no=l.filter(g=>estadoDe(g)==='no');
    const per=si.reduce((s,g)=>s+Math.max(1,personasDe(g)),0);
    $('vista').innerHTML='<div class="nums">'+
        '<div class="num"><b>'+l.length+'</b><span>Respuestas</span></div>'+
        '<div class="num"><b>'+per+'</b><span>Personas confirmadas</span></div>'+
        '<div class="num"><b>'+si.length+'</b><span>Dijeron que sí</span></div>'+
        '<div class="num rojo"><b>'+no.length+'</b><span>No podrán asistir</span></div>'+
      '</div>'+
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">'+
        '<h3 style="margin:0">Asistencia actual</h3><button class="btn" id="btnBajarConf" style="width:auto;padding:9px 16px">Descargar Excel</button></div>'+
        (l.length?'<div>'+
          l.map(g=>{const e=estadoDe(g), n=Math.max(1,personasDe(g));
            return '<div style="padding:10px 2px;border-bottom:1px solid #f5efe8">'+
              '<div style="display:flex;align-items:center;gap:10px"><span style="flex:1;font-weight:800;font-size:14px">'+esc(g.nombre)+'</span>'+
              '<span style="font-size:12.5px;color:#6b6058;white-space:nowrap">'+(e==='si'?(n+(n===1?' persona':' personas')):'')+'</span>'+
              '<span class="chip '+e+'">'+(e==='si'?'Asistirá':'No asistirá')+'</span></div>'+
              (g.rsvpMensaje?'<div style="color:#6b6058;font-size:13px;font-style:italic;margin-top:3px">'+esc(g.rsvpMensaje)+'</div>':'')+
            '</div>';}).join('')+
          '</div>':'<div class="vacio">Todavía no respondió nadie. Cuando tus invitados confirmen desde la invitación, aparecen aquí.</div>')+
      '</div>';
    const b=$('btnBajarConf'); if(b) b.onclick=()=>bajarCSV('confirmaciones-'+SLUG+'.csv',
      [['Nombre y apellido','Asistirá','Personas','Mensaje']].concat(l.map(g=>{const e=estadoDe(g); return [g.nombre, e==='si'?'Sí':'No', e==='si'?Math.max(1,personasDe(g)):0, g.rsvpMensaje||''];})));
  }

  function pintar(){
    menuGeneral();
    $('ttNombres').textContent = PANEL.nombres || SLUG;
    $('ttFecha').textContent   = PANEL.fechaTexto || '';
    $('topSub').textContent    = ({resumen:'Panel de control', invitados:'Personas y pases',
      mesas:'Mesas', confirmaciones:'Confirmaciones', itinerario:'Itinerario', mensajes:'Mensajes', trivia:'Trivia', qr:'QR para imprimir', puerta:'Puerta (escáner QR)', std:'Save the date', fotos:'Fotos de la fiesta', opciones:'Opciones'})[VISTA] || 'Mi panel';
    document.querySelectorAll('.lat a[data-vista]').forEach(a=>
      a.classList.toggle('on', a.dataset.vista===VISTA));
    ({resumen:vResumen, confirmaciones:vConfirmaciones, invitados:vInvitados, mesas:vMesas, itinerario:vItinerario,
      mensajes:vMensajes, trivia:vTrivia, qr:vQR, puerta:vPuerta, std:vSTD, fotos:vFotos, opciones:vOpciones}[VISTA] || vResumen)();
  }

  /* ★ 19/10/2026 (Jazmín, «Ajustes de plataforma», punto 2): los números de
     arriba son estos seis, en este orden. «Invitados» = PERSONAS. */
  function bloqueNumeros(){
    if(GENERAL()){
      const l=respuestasGeneral(), si=l.filter(g=>estadoDe(g)==='si');
      return '<div class="nums">'+
        '<div class="num"><b>'+l.length+'</b><span>Respuestas</span></div>'+
        '<div class="num"><b>'+si.reduce((s,g)=>s+Math.max(1,personasDe(g)),0)+'</b><span>Personas confirmadas</span></div>'+
        '<div class="num"><b>'+si.length+'</b><span>Dijeron que sí</span></div>'+
        '<div class="num rojo"><b>'+(l.length-si.length)+'</b><span>No podrán asistir</span></div></div>';
    }
    const c=cuentas(), t=c.pers || 1;
    return '<div class="nums">'+
      '<div class="num"><b>'+c.inv+'</b><span>Total de invitaciones</span></div>'+
      '<div class="num"><b>'+c.sin+'</b><span>Pases sin respuesta</span></div>'+
      '<div class="num"><b>'+c.pers+'</b><span>Total de invitados</span></div>'+
      '<div class="num"><b>'+c.vienen+'</b><span>Invitados confirmados</span><div class="barra"><i style="width:'+(c.vienen/t*100)+'%"></i></div></div>'+
      '<div class="num rojo"><b>'+c.pNo+'</b><span>Invitados que no asistirán</span><div class="barra"><i style="width:'+(c.pNo/t*100)+'%"></i></div></div>'+
      '<div class="num"><b>'+c.mesas+'</b><span>Mesas</span></div>'+
    '</div>';
  }

  // ---------- 1. RESUMEN ----------
  function vResumen(){
    const conMsj = GENTE.filter(g=>g.rsvpMensaje).slice(0,6);
    const respondieron = GENTE.filter(g=>estadoDe(g)!=='sin').slice(0,12);
    $('vista').innerHTML = bloqueNumeros() +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">'+
        '<div class="card"><h3>Mensajes que te dejaron</h3>'+
          (conMsj.length
            ? conMsj.map(g=>'<div style="margin-bottom:12px"><div style="font-weight:900;font-size:13.5px">'+esc(g.nombre)+'</div>'+
                '<div style="color:#6b6058;font-size:13px;font-style:italic">'+esc(g.rsvpMensaje)+'</div></div>').join('')
              + (GENTE.filter(g=>g.rsvpMensaje).length>6 ? '<button class="lnk" data-ir="mensajes">Ver todos</button>' : '')
            : '<div class="vacio">Todavía no te dejaron mensajes.</div>')+
        '</div>'+
        '<div class="card"><h3>Quiénes ya respondieron</h3>'+
          (respondieron.length
            ? '<div>'+respondieron.map(g=>{const e=estadoDe(g);
                return '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px solid #f5efe8">'+
                  '<span style="width:9px;height:9px;border-radius:50%;background:'+colorDe(e)+'"></span>'+
                  '<span style="flex:1;font-weight:700;font-size:13.5px">'+esc(g.nombre)+'</span>'+
                  '<span class="chip '+e+'">'+(e==='si'?'Asistirá':'No asistirá')+'</span></div>';}).join('')+'</div>'+
              '<button class="lnk" data-ir="'+(GENERAL()?'confirmaciones':'invitados')+'" style="margin-top:10px">Ver todos</button>'
            : '<div class="vacio">Todavía no respondió nadie.</div>')+
        '</div>'+
      '</div>';
  }

  // ---------- ITINERARIO ----------
  // Los novios cargan los horarios (que cambian mil veces) y eligen si el
  // itinerario se ve ESCRITO --con los efectos de la coleccion-- o como una
  // IMAGEN que suben ellos.
  //
  // /!\ POR QUE NO ESCRIBE DIRECTO EN LA INVITACION
  // Las reglas de Firestore NO dejan que los novios toquen `inv_eventos`, y esta
  // bien que sea asi: cualquiera con el link del panel podria romper la
  // invitacion. Lo que cargan queda en SU documento (`inv_paneles`) y, apenas
  // guardan, `itinerario-guardar.php` lo copia solo a la invitacion. Es el
  // mismo camino que ahora usan tambien las mesas.
  const ITIN = () => (PANEL.itinerario && typeof PANEL.itinerario==='object')
    ? PANEL.itinerario : {modo:'', momentos:[]};
  const ITIN_MS = () => Array.isArray(ITIN().momentos) ? ITIN().momentos.slice() : [];

  function vItinerario(){
    const it = ITIN(), ms = ITIN_MS();
    const modo = String(it.modo||'');
    $('vista').innerHTML =
      '<div class="card"><h3>Cómo se muestra el itinerario</h3>'+
        '<div style="display:grid;gap:8px;margin:8px 0 4px">'+
          '<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer">'+
            '<input type="radio" name="itmodo" value="texto" style="width:auto;flex:none;margin:3px 0 0" '+(modo==='texto'?'checked':'')+'>'+
            '<span><b>Escrito</b><br><span style="color:#6b6058;font-size:12.5px">Cada momento con su hora. Se dibuja con el diseño de la invitación y va apareciendo al bajar.</span></span>'+
          '</label>'+
          '<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer">'+
            '<input type="radio" name="itmodo" value="imagen" style="width:auto;flex:none;margin:3px 0 0" '+(modo==='imagen'?'checked':'')+'>'+
            '<span><b>Una imagen</b><br><span style="color:#6b6058;font-size:12.5px">Suben su propio diseño. Reemplaza a la lista escrita.</span></span>'+
          '</label>'+
        '</div>'+
        (modo==='imagen'
          ? '<div style="margin-top:10px">'+
              '<button class="btn" id="itSubir" style="max-width:240px">Subir imagen del itinerario</button>'+
              '<input type="file" id="itFile" accept="image/*" style="display:none">'+
              '<div id="itPrev" style="margin-top:8px">'+
                (it.imagen ? '<img src="'+esc(it.imagen)+'" style="max-height:120px;border-radius:10px;display:block">'
                           : '<span class="vacio">Todavía no suben la imagen.</span>')+
              '</div></div>'
          : '')+
      '</div>'+
      (modo==='imagen' ? '' :
      '<div class="card"><h3>Los momentos del día</h3>'+
        '<div id="itLista">'+
          (ms.length ? ms.map((m,i)=>
            '<div style="display:grid;grid-template-columns:80px 1fr auto;gap:6px;margin-bottom:6px;align-items:start">'+
              '<input type="text" data-it="h" data-i="'+i+'" value="'+esc(m.h||'')+'" placeholder="17:00">'+
              '<div style="display:grid;gap:4px">'+
                '<input type="text" data-it="t" data-i="'+i+'" value="'+esc(m.t||'')+'" placeholder="Ceremonia">'+
                '<input type="text" data-it="d" data-i="'+i+'" value="'+esc(m.d||'')+'" placeholder="Detalle (opcional)" style="font-size:12.5px">'+
              '</div>'+
              '<button class="lnk" data-itdel="'+i+'" title="Borrar">&#10005;</button>'+
            '</div>').join('')
            : '<div class="vacio">Todavia no cargaron ningun momento.</div>')+
        '</div>'+
        '<button class="lnk" id="itMas" style="margin-top:8px">+ Agregar momento</button>'+
      '</div>')+
      '<div class="card"><button class="btn" id="itGuardar" style="max-width:200px">Guardar</button>'+
        '<div style="color:#6b6058;font-size:12.5px;margin-top:8px">Cuando guardes, se actualiza solo en tu invitación.</div>'+
      '</div>';
  }

  function leerItinerarioDeLaPantalla(){
    const modoEl = document.querySelector('input[name="itmodo"]:checked');
    const modo = modoEl ? modoEl.value : '';
    const ms = [];
    document.querySelectorAll('#itLista [data-it="h"]').forEach((h)=>{
      const i = h.dataset.i;
      const t = document.querySelector('#itLista [data-it="t"][data-i="'+i+'"]');
      const d = document.querySelector('#itLista [data-it="d"][data-i="'+i+'"]');
      ms.push({h:h.value.trim(), t:t?t.value.trim():'', d:d?d.value.trim():''});
    });
    const anterior = ITIN();
    return {modo:modo, momentos:ms.length?ms:ITIN_MS(), imagen:anterior.imagen||''};
  }

  async function subirImagenItinerario(f){
    const fd = new FormData();
    fd.append('file', f);
    fd.append('upload_preset', 'invitame_unsigned');
    fd.append('folder', 'invitame');
    const r = await fetch('https://api.cloudinary.com/v1_1/oc8cgqt4/image/upload', {method:'POST', body:fd});
    const j = await r.json();
    if (j.secure_url) return j.secure_url;
    throw new Error((j.error && j.error.message) || 'Fallo la subida');
  }

  // ---------- 2. INVITADOS ----------
  function filtrada(){
    const q=BUSCA.trim().toLowerCase();
    return GENTE.filter(g=>{
      const e=estadoDe(g);
      if(FILTRO==='si'&&e!=='si')return false;
      if(FILTRO==='no'&&e!=='no')return false;
      if(FILTRO==='sin'&&e!=='sin')return false;
      if(!q) return true;
      return (String(g.nombre||'')+' '+nombreMesa(mesaDe(g))).toLowerCase().indexOf(q)>-1;
    });
  }
  function vInvitados(){
    const lista=filtrada();
    // La columna de la voz solo aparece si el modulo del grabador esta cargado
    // (/efectos/panel-audio-invitado.js). Si fallo su descarga no queda un boton
    // muerto en la tabla: directamente no hay columna.
    const conVoz = !!window.PVGRABAR;
    $('vista').innerHTML = bloqueNumeros()+
      '<div class="barrita">'+
        '<div class="buscador"><input type="text" id="buscar" placeholder="Buscar por nombre o mesa…" value="'+esc(BUSCA)+'"></div>'+
        '<button class="filtro'+(FILTRO==='todos'?' on':'')+'" data-f="todos">Todos</button>'+
        '<button class="filtro'+(FILTRO==='si'?' on':'')+'" data-f="si">Confirmaron</button>'+
        '<button class="filtro'+(FILTRO==='no'?' on':'')+'" data-f="no">No pueden</button>'+
        '<button class="filtro'+(FILTRO==='sin'?' on':'')+'" data-f="sin">Sin responder</button>'+
        '<button class="accion" id="cargarPase">+ Cargar pases</button>'+
        '<button class="lnk" id="bajar">Descargar lista</button>'+
      '</div>'+
      (lista.length ? '<div class="desliza">Desliza la tabla para ver más →</div>' : '')+
      '<div class="tablaWrap">'+
        (lista.length ? '<table><thead><tr>'+
          '<th>Invitado</th><th>Personas</th><th>Mesa</th><th class="ocultar-chico">WhatsApp</th><th class="ocultar-chico">Usos</th>'+
          '<th>Estado</th><th class="ocultar-chico">Mensaje</th>'+
          (conVoz?'<th>Voz</th>':'')+'<th>Compartir</th>'+
        '</tr></thead><tbody>'+ lista.map((g,i)=>{
          const e=estadoDe(g);
          return '<tr class="'+(i%2?'par':'')+'">'+
            '<td><button class="lapiz" data-ver="'+esc(g.token)+'" title="Editar pase">&#9998;</button><b>'+esc(g.nombre)+'</b></td>'+
            '<td>'+personasDe(g)+' <span style="color:var(--muted);font-size:11.5px">de '+num(g.pases)+'</span></td>'+
            '<td><input class="mini mesaInput" data-tok="'+esc(g.token)+'" value="'+esc(nombreMesa(mesaDe(g)))+'" placeholder="—"></td>'+
            '<td class="ocultar-chico"><input class="mini telInput" data-tok="'+esc(g.token)+'" inputmode="tel" '+
              'value="'+esc(g.tel||'')+'" placeholder="52 999 123 4567" title="Con clave de pais. Con esto el boton de WhatsApp abre su chat directo."></td>'+
            '<td class="ocultar-chico">'+num(g.usos)+'/'+(num(g.usosMax)||num(g.pases))+'</td>'+
            '<td><span class="chip '+e+'">'+(e==='si'
                ? (personasDe(g)<num(g.pases) ? 'Confirmaron '+personasDe(g)+' de '+num(g.pases) : 'Confirmó ✓')
                : (e==='no'?'No puede':'Sin responder'))+'</span>'+
              (e==='si' && personasDe(g)<num(g.pases) ? '<div style="font-size:11px;color:var(--muted);margin-top:3px">'+(num(g.pases)-personasDe(g))+' sin confirmar</div>' : '')+'</td>'+
            '<td class="ocultar-chico" style="max-width:210px;color:#6b6058;font-size:12.5px">'+
              (g.rsvpMensaje?'<span title="'+esc(g.rsvpMensaje)+'">'+esc(String(g.rsvpMensaje).slice(0,48))+(String(g.rsvpMensaje).length>48?'…':'')+'</span>':'')+
              /* ★ 15/10/2026: la restricción alimentaria que contestó al confirmar */
              (g.rsvpRestriccion?'<div style="margin-top:3px;color:#8a4b2c;font-weight:700" title="Restricción alimentaria">Restricción: '+esc(String(g.rsvpRestriccion).slice(0,60))+'</div>':'')+
              extrasDe(g).map(p=>'<div style="margin-top:3px" title="'+esc(p[0])+'"><b>'+esc(p[0].slice(0,40))+'</b> '+esc(p[1].slice(0,60))+'</div>').join('')+'</td>'+
            (conVoz
              ? '<td><button class="pv-mic'+(g.pasevozAudio?' tiene':'')+'" data-pvgrab="'+esc(g.token)+'" '+
                'title="'+(g.pasevozAudio?'Ya tiene un mensaje de voz':'Grabarle un mensaje de voz')+'"></button></td>'
              : '')+
            '<td><div class="comp">'+
              '<button class="wa" data-wa="'+esc(g.token)+'" title="Enviar por WhatsApp" aria-label="Enviar por WhatsApp">'+ICONO_WA+'</button>'+
              '<button data-tg="'+esc(g.token)+'" title="Enviar por Telegram">&#9992;</button>'+
              '<button data-cp="'+esc(g.token)+'" title="Copiar el link">&#128203;</button>'+
            '</div></td></tr>';
        }).join('')+'</tbody></table>'
        : '<div class="vacio">No hay invitados que coincidan.</div>')+
      '</div>'+
      '<div class="hint" style="margin-top:10px">Puedes cambiar el número de mesa escribiéndolo directo en la tabla. '+
        'Para cambiar nombres o cantidad de personas, escríbele a quien te armó la invitación.</div>';
  }

  // ---------- 3. MESAS ----------
  function tarjetaMesa(id, titulo, gente, esSin, cap){
    const total = sumaPers(gente);
    const llena = (!esSin && cap>0 && total>cap);
    return '<div class="mesa'+(esSin?' sinmesa':'')+(llena?' llena':'')+'" data-mesa="'+esc(id)+'">'+
      '<div class="cab">'+
        (esSin ? '<span class="n" style="padding-left:0">Sin mesa</span>'
               : '<input class="n" data-nombre="'+esc(id)+'" value="'+esc(titulo)+'">')+
        '<span class="cuenta">'+total+' '+(total===1?'persona':'personas')+'</span>'+
        (esSin ? '' : '<button class="x" data-borrar="'+esc(id)+'" title="Quitar esta mesa">&times;</button>')+
      '</div>'+
      '<div class="zona" data-zona="'+esc(id)+'">'+
        (gente.length ? gente.map(g=>{const e=estadoDe(g);
          return '<div class="pers" draggable="true" data-tok="'+esc(g.token)+'">'+
            '<span class="pto" style="background:'+colorDe(e)+'"></span>'+
            '<span class="nom">'+esc(g.nombre)+'</span>'+
            '<span class="cant">'+personasDe(g)+'</span>'+
            '<span class="mover">&#10021;</span></div>';}).join('')
          : '<div class="mesaVacia">— vacía —</div>')+
      '</div></div>';
  }
  function vMesas(){
    const cap = num(PANEL.capacidad) || 10;
    const ms = mesasDe();
    $('vista').innerHTML =
      '<div class="barrita">'+
        '<button class="accion" id="nuevaMesa">+ Nueva mesa</button>'+
        '<button class="accion gris" id="bajarMesas">Descargar</button>'+
        '<span style="font-size:12.5px;color:var(--muted);font-weight:700;margin-left:6px">Lugares por mesa</span>'+
        '<input type="number" min="1" id="capMesa" value="'+cap+'" style="width:64px;padding:7px;border-radius:10px">'+
      '</div>'+
      '<div class="refs">'+
        '<span><i style="background:var(--ok)"></i>Asistirán</span>'+
        '<span><i style="background:var(--no)"></i>No asistirán</span>'+
        '<span><i style="background:var(--sin)"></i>Sin confirmar</span>'+
      '</div>'+
      '<div class="aviso"><span class="solo-chico">Toca a un invitado para elegir su mesa (en la compu también puedes arrastrarlo).</span><span class="solo-grande">Arrastra cada invitado a su mesa (en el celular, lo tocas y eliges la mesa).</span> Se guarda solo. '+
        'Si una mesa se pasa de lugares, se pone roja.</div>'+
      '<div class="grillaMesas">'+
        tarjetaMesa('', '', sinMesa(), true, cap)+
        ms.map(m=>tarjetaMesa(m.id, m.nombre, enMesa(m.id), false, cap)).join('')+
      '</div>';
    conectarArrastre();
  }
  function conectarArrastre(){
    document.querySelectorAll('.pers').forEach(p=>{
      p.addEventListener('dragstart', e=>{ arrastrando=p.dataset.tok; p.classList.add('arrastrando');
        try{ e.dataTransfer.setData('text/plain', p.dataset.tok); e.dataTransfer.effectAllowed='move'; }catch(_){} });
      p.addEventListener('dragend', ()=>{ arrastrando=null; p.classList.remove('arrastrando'); });
      // en el celular no hay arrastre: al tocar, se elige la mesa de una lista
      p.addEventListener('click', ()=>{ if(window.matchMedia('(max-width:820px)').matches) elegirMesa(p.dataset.tok); });
    });
    document.querySelectorAll('.zona').forEach(z=>{
      z.addEventListener('dragover', e=>{ e.preventDefault(); z.classList.add('sobre'); });
      z.addEventListener('dragleave', ()=> z.classList.remove('sobre'));
      z.addEventListener('drop', e=>{ e.preventDefault(); z.classList.remove('sobre');
        const tok = arrastrando || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
        if(tok) moverA(tok, z.dataset.zona); });
    });
  }
  async function moverA(token, mesaId){
    const a = Object.assign({}, asigDe());
    // Vacío en vez de borrar la clave: así la diseñadora sabe que lo sacaron a propósito.
    a[token] = mesaId ? String(mesaId) : '';
    PANEL.asig = a; vMesas();
    await guardarPanel({asig:a});
  }
  /* ★ 26/11/2026 — EN EL CELULAR SE ELIGE LA MESA CON BOTONES. Antes era un
     prompt() del navegador («1) Mesa de honor … escribe el número»): en el
     celular sale como ventana del sistema y confunde. Ahora es una hoja con un
     botón por mesa, más «Sin mesa» y «Cancelar». */
  function elegirMesa(token){
    const ms = mesasDe();
    if(!ms.length){ toast('Primero crea una mesa con «+ Nueva mesa»'); return; }
    const g = GENTE.find(x=>x.token===token); if(!g) return;
    const actual = mesaDe(g);
    let hoja = document.getElementById('hojaMesa'); if(hoja) hoja.remove();
    hoja = document.createElement('div'); hoja.id='hojaMesa';
    hoja.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(40,12,20,.45);display:flex;align-items:flex-end;justify-content:center';
    hoja.innerHTML='<div style="background:#fff;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:18px 16px 22px;max-height:78vh;overflow:auto;box-shadow:0 -10px 30px rgba(0,0,0,.18)">'+
      '<div style="font-weight:900;color:var(--uva);font-size:16px;margin:0 4px 4px">¿En qué mesa va?</div>'+
      '<div style="color:#6b6058;font-size:13.5px;margin:0 4px 12px">'+esc(g.nombre)+' · '+personasDe(g)+(personasDe(g)===1?' persona':' personas')+'</div>'+
      ms.map(m=>{ const n=sumaPers(enMesa(m.id)); const es=String(m.id)===String(actual);
        return '<button data-elige="'+esc(m.id)+'" style="display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px;padding:13px 14px;border-radius:12px;border:1.5px solid '+(es?'var(--uva)':'#ece2d8')+';background:'+(es?'#f7eef0':'#fff')+';font:800 15px Nunito,sans-serif;color:#3a1218;cursor:pointer">'+
          '<span>'+esc(m.nombre)+'</span><span style="font-weight:700;font-size:12.5px;color:#6b6058">'+n+' '+(n===1?'persona':'personas')+'</span></button>'; }).join('')+
      '<div style="display:flex;gap:8px;margin-top:6px">'+
        '<button data-elige="" style="flex:1;padding:12px;border-radius:12px;border:1.5px solid #ece2d8;background:#fff;font:800 14px Nunito,sans-serif;color:#6b6058;cursor:pointer">Sin mesa</button>'+
        '<button data-cerrar="1" style="flex:1;padding:12px;border-radius:12px;border:0;background:#f1ebe4;font:800 14px Nunito,sans-serif;color:#3a1218;cursor:pointer">Cancelar</button>'+
      '</div></div>';
    hoja.addEventListener('click', ev=>{
      const b = ev.target.closest('button');
      if(ev.target===hoja || (b && b.dataset.cerrar)){ hoja.remove(); return; }
      if(b && b.dataset.elige!==undefined){ ev.stopPropagation(); hoja.remove(); moverA(token, b.dataset.elige); }
    });
    document.body.appendChild(hoja);
  }
  async function nuevaMesa(){
    const ms = mesasDe().slice();
    const id = 'm'+Date.now().toString(36);
    ms.push({id, nombre:'Mesa '+(ms.length+1)});
    PANEL.mesas = ms; vMesas();
    await guardarPanel({mesas:ms});
  }
  async function borrarMesa(id){
    const gente = enMesa(id);
    if(gente.length && !confirm('Esa mesa tiene '+gente.length+' invitado(s). Se van a quedar sin mesa. ¿Seguimos?')) return;
    /* ★ 30/10: los de esa mesa quedan «sin mesa» A PROPÓSITO (''), no se borra
       la clave: borrándola, la invitación seguía mostrando la mesa vieja y al
       recargar la mesa volvía. Y se cuentan también los que puso el equipo
       (sin asignación propia, encontrados por el nombre de la mesa). */
    const a = Object.assign({}, asigDe());
    gente.forEach(g=>{ a[g.token]=''; });
    Object.keys(a).forEach(k=>{ if(a[k]===String(id)) a[k]=''; });
    const ms = mesasDe().filter(m=>m.id!==id);
    PANEL.mesas=ms; PANEL.asig=a; vMesas();
    await guardarPanel({mesas:ms, asig:a});
  }
  async function renombrarMesa(id, nombre){
    /* ★ 30/10: los que puso el equipo están en esa mesa por el NOMBRE: antes de
       cambiarlo se les anota la mesa por su id, si no quedaban «sin mesa» y la
       invitación seguía con el nombre viejo. */
    const a = Object.assign({}, asigDe()); let tocoAsig=false;
    enMesa(id).forEach(g=>{ if(!Object.prototype.hasOwnProperty.call(a,g.token)||a[g.token]!==String(id)){ a[g.token]=String(id); tocoAsig=true; } });
    const ms = mesasDe().map(m => m.id===id ? Object.assign({},m,{nombre:nombre||'Mesa'}) : m);
    PANEL.mesas = ms; if(tocoAsig) PANEL.asig=a;
    await guardarPanel(tocoAsig ? {mesas:ms, asig:a} : {mesas:ms});
  }

  // ---------- 4. MENSAJES ----------
  function vMensajes(){
    const con = GENTE.filter(g=>g.rsvpMensaje).sort((a,b)=>tiempo(b)-tiempo(a));  /* 26/11/2026: el más nuevo arriba */
    /* ★ 15/10/2026: arriba de los mensajes, las restricciones alimentarias */
    const res = GENTE.filter(g=>g.rsvpRestriccion);
    const cajaRes = res.length
      ? '<div class="card" style="margin-bottom:14px"><b>Restricciones alimentarias ('+res.length+')</b>'+
        '<div style="margin-top:8px;font-size:13.5px;line-height:1.6">'+
        res.map(g=>'<div><b>'+esc(g.nombre)+'</b>: '+esc(g.rsvpRestriccion)+'</div>').join('')+'</div></div>'
      : '';
    /* ★ 19/10/2026: y las respuestas a las preguntas extra */
    const conEx = GENTE.filter(g=>extrasDe(g).length);
    const cajaEx = conEx.length
      ? '<div class="card" style="margin-bottom:14px"><b>Respuestas a tus preguntas ('+conEx.length+')</b>'+
        '<div style="margin-top:8px;font-size:13.5px;line-height:1.6">'+
        conEx.map(g=>'<div><b>'+esc(g.nombre)+'</b>: '+extrasDe(g).map(p=>esc(p[0])+' '+esc(p[1])).join(' · ')+'</div>').join('')+'</div></div>'
      : '';
    $('vista').innerHTML = cajaRes + cajaEx + (con.length
      ? '<div class="grillaMsj">'+con.map(g=>{const e=estadoDe(g);
          return '<div class="msj"><div class="de">'+esc(g.nombre)+'</div>'+
            '<div style="margin-bottom:9px"><span class="chip '+e+'">'+
              (e==='si'?'Asistirá':(e==='no'?'No asistirá':'Sin responder'))+'</span></div>'+
            '<div class="txt">“'+esc(g.rsvpMensaje)+'”</div>'+
            '<div class="pie">'+esc(fechaCorta(g.rsvpAt))+'</div></div>';}).join('')+'</div>'
      : '<div class="card"><div class="vacio">Todavía no te dejaron mensajes.<br>'+
        '<span style="font-size:12.5px">Aparecen aquí cuando un invitado escribe algo al confirmar.</span></div></div>');
  }
  function fechaCorta(ts){
    try{
      let d = null;
      if(!ts) return '';
      if(ts.seconds) d = new Date(ts.seconds*1000);
      else if(ts.toDate) d = ts.toDate();
      else d = new Date(ts);
      if(isNaN(d.getTime())) return '';
      return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+
             ' · '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    }catch(e){ return ''; }
  }

  // ---------- 5. QR PARA IMPRIMIR ----------
  /* ★ 30/10/2026 — LA PUERTA. Maki: «como vamos a ir nosotros a todas las
     fiestas… cada fiesta con QR debe tener eso». Los novios le mandan a quien
     esté en la puerta el link del escáner y la CLAVE DE PUERTA de su fiesta
     (puerta.php la calcula; no se guarda en ningún lado). Esa persona escanea
     sin cuenta del equipo y sólo ve esta fiesta. */
  let CLAVE_PUERTA=null;
  async function vPuerta(){
    const v=$('vista');
    v.innerHTML='<div class="card">Cargando la clave de la puerta…</div>';
    if(!CLAVE_PUERTA){
      try{
        const r=await fetch('/puerta.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion:'clave',slug:SLUG,clave:CLAVE})});
        const j=await r.json(); if(j.ok) CLAVE_PUERTA=j;
      }catch(e){}
    }
    if(VISTA!=='puerta') return;
    if(!CLAVE_PUERTA){ v.innerHTML='<div class="card">No pudimos traer la clave de la puerta. Revisa tu conexión y vuelve a entrar a esta sección.</div>'; return; }
    const link=CLAVE_PUERTA.link, k=CLAVE_PUERTA.puerta;
    const msj='Hola! Para controlar la entrada de nuestra fiesta con el QR de cada invitado:\n\n1. Abre este link en tu celular: '+link+'\n2. Pon la clave de la puerta: '+k+'\n3. Toca «Entrar a la puerta», permite la cámara y escanea el QR del pase de cada invitado.\n\nVerde = puede pasar. Amarillo = ya usó todos sus lugares. Rojo = no es de esta fiesta o fue dado de baja.';
    v.innerHTML=
      '<div class="card" style="max-width:560px">'+
        '<h3 style="margin:0 0 6px">La puerta de tu fiesta</h3>'+
        '<p style="margin:0 0 14px;color:var(--text-secondary);font-size:13.5px">Envíale esto a quien vaya a controlar la entrada (el salón, el organizador o un familiar). '+
          'Escanea el QR del pase de cada invitado con su celular. No necesita cuenta, le basta el link y la clave. Y no puede ver nada más que tu fiesta.</p>'+
        '<label style="font-size:12px;font-weight:600">Link del escáner</label>'+
        '<div style="font-family:monospace;font-size:13px;background:var(--bg-soft,#f5f1ea);padding:10px;border-radius:8px;overflow-wrap:anywhere;margin:4px 0 12px">'+esc(link).replace(/([?&])/g,'<wbr>$1')+'</div>'+
        '<label style="font-size:12px;font-weight:600">Clave de la puerta</label>'+
        '<div id="pu-k" style="font-family:monospace;font-size:26px;letter-spacing:.18em;font-weight:700;margin:4px 0 16px">'+esc(k)+'</div>'+
        '<div style="display:flex;gap:10px;flex-wrap:wrap">'+
          '<a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(msj)+'">Enviar por WhatsApp</a>'+
          '<button class="btn gris" id="pu-copiar">Copiar mensaje</button>'+
        '</div>'+
        '<p style="margin:14px 0 0;color:var(--text-secondary);font-size:12.5px">Pueden escanear varios celulares a la vez: un mismo QR no entra dos veces. Necesita internet en la puerta.</p>'+
      '</div>';
    const c=$('pu-copiar'); if(c) c.onclick=()=>{ try{ navigator.clipboard.writeText(msj.replace(/\\n/g,'\n')); toast('Mensaje copiado'); }catch(e){} };
  }

  function vQR(){
    $('vista').innerHTML =
      '<div class="barrita"><button class="accion" id="imprimir">Imprimir esta hoja</button></div>'+
      '<div class="aviso">Una fila por invitado, con su link y su código. Sirve para imprimir '+
        'y repartir en mano, o para pegar en un sobre.</div>'+
      '<div class="hojaQR"><table><thead><tr><th>Invitado</th><th>Su link</th><th>Código</th></tr></thead><tbody>'+
        GENTE.map(g=>'<tr><td><b>'+esc(g.nombre)+'</b><br><span style="color:var(--muted);font-size:12px">'+
          num(g.pases)+' '+(num(g.pases)===1?'lugar':'lugares')+'</span></td>'+
          '<td class="lk">'+esc(linkDe(g))+'</td>'+
          '<td><div class="qrbox" data-qr="'+esc(linkDe(g))+'"></div></td></tr>').join('')+
      '</tbody></table></div>';
    // los códigos se dibujan aquí, en el navegador: no viaja nada a ningún servidor de afuera
    document.querySelectorAll('.qrbox').forEach(b=>{
      try{ new QRCode(b,{text:b.dataset.qr,width:130,height:130,correctLevel:QRCode.CorrectLevel.M}); }
      catch(e){ b.textContent='—'; }
    });
  }

  // ---------- 6. OPCIONES ----------
  // ---------- SAVE THE DATE (regalo) ----------
  // La vista entera vive en /efectos/std-novios.js; aquí sólo se le pasa lo suyo.
  /* 23/10/2026: Invítame Live — los novios moderan su galería (efectos/galeria-novios-panel.js) */
  function vFotos(){
    if(!window.INVGAL_NOVIOS){ $('vista').innerHTML='<div class="card">Cargando…</div>'; setTimeout(()=>{ if(VISTA==='fotos') vFotos(); }, 400); return; }
    window.INVGAL_NOVIOS.pintar($('vista'), { slug:SLUG, clave:CLAVE });
  }
  /* ★ 16/11 (Jazmín): la trivia en el panel — tabla de posiciones y preguntas */
  function vTrivia(){
    if(!window.INVTRIVIA_NOVIOS){ $('vista').innerHTML='<div class="card">Cargando…</div>'; setTimeout(()=>{ if(VISTA==='trivia') vTrivia(); }, 400); return; }
    window.INVTRIVIA_NOVIOS.pintar($('vista'), { slug:SLUG, clave:CLAVE });
  }
  function vSTD(){
    if(!window.INVSTD_NOVIOS){ $('vista').innerHTML='<div class="card">Cargando…</div>'; setTimeout(()=>{ if(VISTA==='std') vSTD(); }, 400); return; }
    window.INVSTD_NOVIOS.pintar($('vista'), { slug:SLUG, std:PANEL.std||{},
      guardar: std => { PANEL.std=std; return guardarPanel({std}); } });
  }

  function vOpciones(){
    const msj = PANEL.msjCompartir || 'Te esperamos en nuestro gran día. Aquí está tu invitación:';
    $('vista').innerHTML =
      '<div class="card" style="max-width:560px">'+
        '<h3>Mensaje para compartir</h3>'+
        '<p style="font-size:13px;color:var(--muted);margin:0 0 10px">Es el texto que se envía junto '+
          'con el link cuando tocas el botón de WhatsApp o de Telegram en la lista de invitados. Escríbelo como quieras: el link de cada invitado se agrega solo al final.</p>'+
        '<textarea id="msjComp" rows="3">'+esc(msj)+'</textarea>'+
        '<button class="btn" id="guardarOps" style="max-width:200px">Guardar</button>'+
      '</div>'+
      '<div class="card" style="max-width:560px">'+
        '<h3>Tu invitación</h3>'+
        '<p style="font-size:13px;color:#6b6058;margin:0 0 10px">Dirección: <b>'+esc(SLUG)+'</b></p>'+
        '<button class="accion gris" id="verInv2">Abrir mi invitación</button>'+
      '</div>'+
      '<div class="card" style="max-width:560px">'+
        '<h3>Cosas que no puedes cambiar desde aquí</h3>'+
        '<p style="font-size:13px;color:#6b6058;margin:0;line-height:1.6">Los nombres de tus invitados, '+
          'cuántos lugares tiene cada uno, y el diseño de la invitación los maneja quien te la armó. '+
          'Escríbele y lo cambia en el momento. Tú manejas las mesas, que es lo que se mueve todo el tiempo.</p>'+
      '</div>';
  }

  // ---------- alta de un invitado nuevo ----------
  /* ★ 19/10/2026 (Jazmín, «Ajustes de plataforma», puntos 1 y 3): el lápiz abre
     la ficha del pase CON LOS CAMPOS EDITABLES (antes era un aviso de solo
     lectura). Guarda por el portero /pase-datos.php, que escribe sólo lo que
     cambió y recalcula los usos que quedan sin regalar ni quitar los ya usados.
     La mesa se guarda igual que el casillero de la lista (tablero de mesas). */
  function ventanaEditarPase(g){
    const max=num(g.usosMax)||num(g.pases), usados=Math.max(0, max-num(g.usos));
    const e2=estadoDe(g);
    const f=document.createElement('div');
    f.className='fondo'; f.id='ventEditar';
    f.innerHTML =
      '<div class="vent">'+
        '<h3>Editar pase</h3>'+
        '<p style="font-size:12.5px;color:var(--text-secondary);margin:0 0 6px">'+
          (e2==='si'?'Confirmó: vienen '+personasDe(g):(e2==='no'?'No puede venir':'Sin responder'))+
          ' · Entradas usadas: '+usados+' de '+max+'</p>'+
        '<label>Nombre</label><input type="text" id="ep-nombre">'+
        '<div class="fila">'+
          '<div><label>Personas</label><input type="number" id="ep-personas" min="1" max="30"></div>'+
          '<div><label>Número de mesa</label><input type="text" id="ep-mesa" placeholder="—"></div>'+
        '</div>'+
        /* ★ 22/12 (Jazmín, carolina-y-gustavo-2: «que todos los invitados confirmados
           aparezcan 2»): cuántos vienen de los que YA confirmaron, corregible a mano. */
        (e2==='si' ? '<label>Confirmados que vienen</label><input type="number" id="ep-vienen" min="1" max="30">'+
          '<div class="hint">Lo que contestó el invitado al confirmar. Cámbialo si te avisaron que son más o menos.</div>' : '')+
        '<label>WhatsApp</label><input type="tel" id="ep-tel" placeholder="52 999 123 4567">'+
        '<label>Cantidad de usos</label><input type="number" id="ep-usos" min="1" max="30">'+
        '<div class="hint">Cuántas veces se puede escanear su QR en la puerta. Ya usó '+usados+'.</div>'+
        '<label>Descripción personas</label><input type="text" id="ep-desc" placeholder="Ej: 2 adultos y 1 niño">'+
        '<label>Mensaje</label><textarea id="ep-msj" rows="2" placeholder="Opcional"></textarea>'+
        '<div class="hint" style="word-break:break-all">Su link: '+esc(linkDe(g))+'</div>'+
        '<div class="err" id="ep-err"></div>'+
        '<div class="pie">'+
          '<button class="btn gris" id="ep-cerrar">Cerrar</button>'+
          '<button class="btn" id="ep-guardar">Guardar</button>'+
        '</div>'+
        '<div style="text-align:center;margin-top:12px"><button type="button" id="ep-borrar" '+
          'style="background:none;border:0;color:#b3261e;font-size:13px;text-decoration:underline;cursor:pointer">Borrar este pase</button></div>'+
      '</div>';
    document.body.appendChild(f);
    const q=s=>f.querySelector(s);
    q('#ep-nombre').value=g.nombre||'';
    q('#ep-personas').value=num(g.pases)||1;
    q('#ep-mesa').value=nombreMesa(mesaDe(g))||'';
    q('#ep-tel').value=g.tel||'';
    q('#ep-usos').value=max||1;
    if(q('#ep-vienen')) q('#ep-vienen').value=personasDe(g)||1;
    q('#ep-desc').value=g.restriccion||'';
    q('#ep-msj').value=g.notaNovios||'';
    /* si las personas y los usos eran iguales, se mueven juntos (como al crear) */
    const juntos=(num(g.pases)===max);
    q('#ep-personas').addEventListener('input',()=>{ if(juntos) q('#ep-usos').value=q('#ep-personas').value; });
    q('#ep-cerrar').addEventListener('click',()=>f.remove());
    f.addEventListener('click',e=>{ if(e.target===f) f.remove(); });
    q('#ep-guardar').addEventListener('click',()=>guardarEdicionPase(f,g));
    q('#ep-borrar').addEventListener('click',()=>borrarPase(f,g));
  }

  /* ★ 30/10/2026 (Jazmín): borrar un pase — por ejemplo el de alguien que
     confirmó que no va. Es un borrado lógico (activo=false) por el portero
     /pase-datos.php: desaparece de la lista, la puerta lo rechaza y, si la
     invitación tiene «Bloquear acceso a personas sin pase», su link ya no abre. */
  async function borrarPase(f,g){
    const q=s=>f.querySelector(s), err=q('#ep-err'), b=q('#ep-borrar');
    if(!confirm('¿Borrar el pase de «'+(g.nombre||'este invitado')+'»?\n\nYa no podrá entrar en la puerta con su código. No se puede deshacer desde aquí.')) return;
    b.disabled=true; b.textContent='Borrando…'; err.textContent='';
    try{
      const r=await fetch('/pase-datos.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:SLUG,clave:CLAVE,token:g.token,baja:true})});
      const j=await r.json().catch(()=>({}));
      if(!j.ok || j.activo!==false) throw new Error(j.error||'http'+r.status);
      const i=GENTE.findIndex(x=>x.token===g.token); if(i>=0) GENTE.splice(i,1);
      const a=Object.assign({}, asigDe()); if(a[g.token]){ delete a[g.token]; PANEL.asig=a; try{ await guardarPanel({mesas:mesasDe(), asig:a}); }catch(e){} }
      f.remove(); toast('Pase borrado'); pintar();
    }catch(e){
      err.textContent=(String(e.message)==='clave')?'No pudimos verificar tu clave. Vuelve a entrar al panel.':'No se pudo borrar. Inténtalo de nuevo.';
      b.disabled=false; b.textContent='Borrar este pase';
    }
  }

  async function guardarEdicionPase(f,g){
    const q=s=>f.querySelector(s), err=q('#ep-err'), btn=q('#ep-guardar');
    const nombre=q('#ep-nombre').value.trim();
    if(!nombre){ err.textContent='Ponle un nombre.'; return; }
    const tel=String(q('#ep-tel').value||'').replace(/[^0-9]/g,'');
    if(tel && tel.length<8){ err.textContent='El WhatsApp parece incompleto: va con clave de país.'; return; }
    const datos={slug:SLUG, clave:CLAVE, token:g.token};
    const pases=Math.max(1,Math.min(30,parseInt(q('#ep-personas').value,10)||1));
    const usos=Math.max(1,Math.min(30,parseInt(q('#ep-usos').value,10)||1));
    const max=num(g.usosMax)||num(g.pases);
    if(nombre!==(g.nombre||'')) datos.nombre=nombre;
    if(pases!==num(g.pases)) datos.pases=pases;
    if(usos!==max) datos.usosMax=usos;
    if(tel!==String(g.tel||'')) datos.tel=tel;
    const desc=q('#ep-desc').value.trim(), msj=q('#ep-msj').value.trim();
    if(desc!==(g.restriccion||'')) datos.desc=desc;
    if(msj!==(g.notaNovios||'')) datos.mensaje=msj;
    if(q('#ep-vienen')){ const v=Math.max(1,Math.min(30,parseInt(q('#ep-vienen').value,10)||1)); if(v!==personasDe(g)) datos.rsvpPersonas=v; }
    const mesaNueva=q('#ep-mesa').value.trim(), mesaAntes=nombreMesa(mesaDe(g))||'';
    btn.disabled=true; btn.textContent='Guardando…'; err.textContent='';
    try{
      if(Object.keys(datos).length>3){
        const r=await fetch('/pase-datos.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});
        const j=await r.json().catch(()=>({}));
        if(!j.ok) throw new Error(j.error||'http'+r.status);
        ['nombre','pases','usosMax','usos','tel','restriccion','notaNovios','rsvpPersonas'].forEach(k=>{ if(k in j) g[k]=j[k]; });
      }
      if(mesaNueva!==mesaAntes){
        let ms=mesasDe().slice(), destino='';
        if(mesaNueva){
          let m=ms.find(x=>String(x.nombre).toLowerCase()===mesaNueva.toLowerCase());
          if(!m){ m={id:'m'+Date.now().toString(36), nombre:mesaNueva}; ms.push(m); PANEL.mesas=ms; }
          destino=m.id;
        }
        const a=Object.assign({}, asigDe()); a[g.token]=destino||''; PANEL.asig=a;
        await guardarPanel({mesas:mesasDe(), asig:a});
      }
      f.remove(); toast('Pase guardado'); pintar();
    }catch(e){
      err.textContent = (String(e.message)==='clave') ? 'No pudimos verificar tu clave. Vuelve a entrar al panel.' : 'No se pudo guardar. Inténtalo de nuevo.';
      btn.disabled=false; btn.textContent='Guardar';
    }
  }

  function ventanaNuevoPase(){
    const f=document.createElement('div');
    f.className='fondo'; f.id='ventPase';
    f.innerHTML =
      '<div class="vent">'+
        '<h3>Nuevo pase de invitado</h3>'+
        '<p style="font-size:12.5px;color:var(--text-secondary);margin:0 0 6px">'+
          'Se crea con su código QR al instante.</p>'+
        '<label>Nombre</label><input type="text" id="np-nombre" placeholder="Familia Pérez">'+
        '<div class="fila">'+
          '<div><label>Personas</label><input type="number" id="np-personas" min="1" max="30" value="1"></div>'+
          '<div><label>Número de mesa</label><input type="text" id="np-mesa" placeholder="—"></div>'+
        '</div>'+
        '<label>WhatsApp (opcional)</label><input type="tel" id="np-tel" placeholder="52 999 123 4567">'+
        '<div class="hint">Con clave de país. Con esto, el botón de WhatsApp de la lista abre su chat directo, con el mensaje y su link ya escritos.</div>'+
        '<label>Cantidad de usos</label><input type="number" id="np-usos" min="1" max="30" value="1">'+
        '<div class="hint">Cuántas veces se puede escanear su QR en la puerta. '+
          'Normalmente, igual que la cantidad de personas.</div>'+
        '<label>Descripción personas</label>'+
        '<input type="text" id="np-desc" placeholder="Ej: 2 adultos y 1 niño">'+
        '<label>Mensaje</label><textarea id="np-msj" rows="2" placeholder="Opcional"></textarea>'+
        '<div class="err" id="np-err"></div>'+
        '<div class="pie">'+
          '<button class="btn gris" id="np-cerrar">Cerrar</button>'+
          '<button class="btn" id="np-guardar">Guardar</button>'+
        '</div>'+
      '</div>';
    document.body.appendChild(f);
    const per=f.querySelector('#np-personas'), uso=f.querySelector('#np-usos');
    per.addEventListener('input',()=>{ uso.value=per.value; });
    f.querySelector('#np-cerrar').addEventListener('click',()=>f.remove());
    f.addEventListener('click',e=>{ if(e.target===f) f.remove(); });
    f.querySelector('#np-guardar').addEventListener('click',()=>guardarNuevoPase(f));
    f.querySelector('#np-nombre').focus();
  }

  async function guardarNuevoPase(f){
    const err=f.querySelector('#np-err');
    const nombre=f.querySelector('#np-nombre').value.trim();
    if(!nombre){ err.textContent='Ponles un nombre.'; return; }
    const btn=f.querySelector('#np-guardar');
    btn.disabled=true; btn.textContent='Creando…'; err.textContent='';
    try{
      const r=await fetch('/pase-nuevo.php',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          slug:SLUG, clave:CLAVE, nombre,
          personas:parseInt(f.querySelector('#np-personas').value,10)||1,
          mesa:f.querySelector('#np-mesa').value.trim(),
          usos:parseInt(f.querySelector('#np-usos').value,10)||1,
          desc:f.querySelector('#np-desc').value.trim(),
          mensaje:f.querySelector('#np-msj').value.trim()
        })
      });
      const j=await r.json();
      if(!j.ok){
        const porQue={
          'clave':'No pudimos verificar tu clave. Vuelve a entrar al panel.',
          'sin-config':'Falta terminar una configuración del sistema. Escríbenos.',
          'login':'El sistema no pudo conectarse. Escríbenos.',
          'faltan-datos':'Falta el nombre.'
        };
        err.textContent = porQue[j.error] || 'No se pudo crear. Inténtalo de nuevo.';
        btn.disabled=false; btn.textContent='Guardar';
        return;
      }
      f.remove();
      /* El teléfono lo guarda el portero de datos, no el de alta: así
         `pase-nuevo.php` sigue haciendo una sola cosa. */
      const _tl=String((f.querySelector('#np-tel')||{}).value||'').replace(/[^0-9]/g,'');
      if(_tl.length>=8){
        try{ await fetch('/pase-datos.php',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({slug:SLUG, clave:CLAVE, token:j.token, tel:_tl})}); }catch(_e){}
      }
      PANEL.tokens=(PANEL.tokens||[]).concat([j.token]);
      await cargar();
      toast('Invitado creado');
    }catch(e){
      console.error(e);
      err.textContent='No se pudo crear. Revisa tu conexión.';
      btn.disabled=false; btn.textContent='Guardar';
    }
  }

  // ---------- descargas ----------
  function bajarCSV(nombre, filas){
    const csv = filas.map(f => f.map(c => '"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿'+csv], {type:'text/csv;charset=utf-8'}));
    a.download = nombre; a.click(); URL.revokeObjectURL(a.href);
  }
  function bajarLista(){
    /* ★ 19/10/2026: una columna por cada pregunta extra que contestó alguien */
    const lista = filtrada(), preg = [];
    lista.forEach(g=>extrasDe(g).forEach(p=>{ if(preg.indexOf(p[0])<0) preg.push(p[0]); }));
    bajarCSV('invitados-'+SLUG+'.csv',
      [['Invitado','Lugares','Vienen','Mesa','WhatsApp','Usos','Estado','Mensaje','Restricción alimentaria'].concat(preg)].concat(
        lista.map(g=>{ const e=estadoDe(g), ex=extrasDe(g);
          return [g.nombre, num(g.pases), personasDe(g), nombreMesa(mesaDe(g)), g.tel||'', num(g.usos)+'/'+(num(g.usosMax)||num(g.pases)),
                  e==='si'?'Confirmó':(e==='no'?'No puede':'Sin responder'), g.rsvpMensaje||'', g.rsvpRestriccion||'']
                 .concat(preg.map(q=>{ const p=ex.find(x=>x[0]===q); return p?p[1]:''; })); })));
  }
  function bajarMesas(){
    const filas=[['Mesa','Invitado','Personas','Estado']];
    mesasDe().forEach(m => enMesa(m.id).forEach(g=>{ const e=estadoDe(g);
      filas.push([m.nombre, g.nombre, personasDe(g), e==='si'?'Confirmó':(e==='no'?'No puede':'Sin responder')]); }));
    sinMesa().forEach(g=>{ const e=estadoDe(g);
      filas.push(['Sin mesa', g.nombre, personasDe(g), e==='si'?'Confirmó':(e==='no'?'No puede':'Sin responder')]); });
    bajarCSV('mesas-'+SLUG+'.csv', filas);
  }

  // =====================================================================
  //  EVENTOS (uno solo, delegado: la vista se redibuja todo el tiempo)
  // =====================================================================
  function textoCompartir(g){
    const base = PANEL.msjCompartir || 'Te esperamos en nuestro gran día. Aquí está tu invitación:';
    return base + ' ' + linkDe(g);
  }
  document.addEventListener('click', async e=>{
    const t = e.target.closest('button, a[data-vista], .lnk, #verInv, #verInv2');
    if(!t) return;

    if(t.dataset && t.dataset.vista){ VISTA=t.dataset.vista; $('lat').classList.remove('abierto'); pintar(); return; }
    if(t.dataset && t.dataset.ir){ VISTA=t.dataset.ir; pintar(); return; }
    if(t.dataset && t.dataset.f){ FILTRO=t.dataset.f; pintar(); return; }

    if(t.id==='cargarPase') return ventanaNuevoPase();
    if(t.id==='bajar')      return bajarLista();
    if(t.id==='bajarMesas') return bajarMesas();
    if(t.id==='imprimir')   return window.print();
    if(t.id==='nuevaMesa')  return nuevaMesa();
    if(t.id==='verInv' || t.id==='verInv2'){
      e.preventDefault();
      /* ★ 14/11: el «Ver mi invitación» del lateral es un <a> sin data-vista y
         el closest() de arriba no lo agarraba: no hacía NADA. Y con «Bloquear
         acceso sin pase» los novios ven la suya con el link de revisión. */
      let url = '/i/?e='+encodeURIComponent(SLUG);
      if(window.__invBloqueoSinPase){
        if(window.__invRev) url += '&rev='+encodeURIComponent(window.__invRev);
        else if(GENTE.length){ toast('Tu invitación sólo se abre con el link de un pase: te mostramos la de '+(GENTE[0].nombre||'un invitado')); url = linkDe(GENTE[0]); }
      }
      const w = window.open(url,'_blank'); if(!w) location.href = url;
      return;
    }

    if(t.dataset && t.dataset.borrar) return borrarMesa(t.dataset.borrar);

    if(t.dataset && t.dataset.ver){
      const g = GENTE.find(x=>x.token===t.dataset.ver); if(!g) return;
      return ventanaEditarPase(g);
    }
    if(t.dataset && t.dataset.wa){
      const g=GENTE.find(x=>x.token===t.dataset.wa); if(!g) return;
      /* ENVIO DIRECTO (8/9/2026). Con el numero guardado se abre el chat de ESA
         persona con el mensaje y su link ya escritos: un clic y enviar. Sin
         numero cae en el selector de contactos, que es lo que habia antes. */
      const _tel=String(g.tel||'').replace(/[^0-9]/g,'');
      window.open('https://wa.me/'+_tel+'?text='+encodeURIComponent(textoCompartir(g)),'_blank'); return;
    }
    if(t.dataset && t.dataset.tg){
      const g=GENTE.find(x=>x.token===t.dataset.tg); if(!g) return;
      window.open('https://t.me/share/url?url='+encodeURIComponent(linkDe(g))+
        '&text='+encodeURIComponent(PANEL.msjCompartir||''),'_blank'); return;
    }
    if(t.dataset && t.dataset.cp){
      const g=GENTE.find(x=>x.token===t.dataset.cp); if(!g) return;
      try{ await navigator.clipboard.writeText(linkDe(g)); toast('Link copiado'); }
      catch(_){ prompt('Copia el link:', linkDe(g)); }
      return;
    }
    if(t.id==='guardarOps'){
      const v=$('msjComp').value.slice(0,300);
      PANEL.msjCompartir=v; await guardarPanel({msjCompartir:v}); return;
    }
    // ---- itinerario ----
    if(t.id==='itMas'){
      const it=leerItinerarioDeLaPantalla();
      it.momentos=it.momentos.concat([{h:'',t:'',d:''}]);
      PANEL.itinerario=it; vItinerario(); return;
    }
    if(t.dataset && t.dataset.itdel!=null){
      const it=leerItinerarioDeLaPantalla();
      it.momentos.splice(parseInt(t.dataset.itdel,10),1);
      PANEL.itinerario=it; vItinerario(); return;
    }
    if(t.id==='itSubir'){ $('itFile').click(); return; }
    if(t.id==='itGuardar'){
      const it=leerItinerarioDeLaPantalla();
      t.disabled=true; const antes=t.textContent; t.textContent='Guardando…';
      const ok=await guardarPanel({itinerario:it});
      t.disabled=false; t.textContent=antes;
      if(ok){ PANEL.itinerario=it; vItinerario(); }
      return;
    }
  });

  // la imagen del itinerario (input file: no burbujea el click)
  document.addEventListener('change', async e=>{
    if(e.target.id!=='itFile') return;
    const f=e.target.files && e.target.files[0]; if(!f) return;
    const btn=$('itSubir'); const antes=btn?btn.textContent:'';
    if(btn){ btn.disabled=true; btn.textContent='Subiendo…'; }
    try{
      const url=await subirImagenItinerario(f);
      const it=leerItinerarioDeLaPantalla(); it.imagen=url; it.modo='imagen';
      const ok=await guardarPanel({itinerario:it});
      if(ok){ PANEL.itinerario=it; }
      vItinerario();
    }catch(err){ toast('No pude subir la imagen'); if(btn){ btn.disabled=false; btn.textContent=antes; } }
  });

  // cambiar entre Escrito / Imagen repinta la vista (sin perder lo escrito)
  document.addEventListener('change', e=>{
    if(e.target.name!=='itmodo') return;
    PANEL.itinerario=leerItinerarioDeLaPantalla();
    vItinerario();
  });

  document.addEventListener('input', e=>{
    if(e.target.id==='buscar'){ BUSCA=e.target.value; const p=e.target.selectionStart;
      vInvitados(); const n=$('buscar'); if(n){ n.focus(); try{n.setSelectionRange(p,p);}catch(_){} } }
  });
  document.addEventListener('change', async e=>{
    /* EL WHATSAPP DE CADA INVITADO. No se escribe en Firestore desde aca: va por
       el portero /pase-datos.php, igual que las mesas y el itinerario. */
    if(e.target.classList.contains('telInput')){
      const inp=e.target, tok=inp.dataset.tok;
      const tel=String(inp.value||'').replace(/[^0-9]/g,'');
      if(tel && tel.length<8){ toast('Ese número parece incompleto: va con clave de país'); return; }
      inp.disabled=true;
      try{
        const r=await fetch('/pase-datos.php',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({slug:SLUG, clave:CLAVE, token:tok, tel:tel})});
        const j=await r.json().catch(()=>({}));
        if(!j.ok) throw new Error(j.error||'http'+r.status);
        const g=GENTE.find(x=>x.token===tok); if(g) g.tel=tel;
        inp.value=tel; toast(tel? 'WhatsApp guardado' : 'WhatsApp borrado');
      }catch(_e){ toast('No se pudo guardar el WhatsApp'); }
      inp.disabled=false; return;
    }
    if(e.target.classList.contains('mesaInput')){
      const v=e.target.value.trim();
      const tok=e.target.dataset.tok;
      // si escribe un número suelto, lo tomamos como nombre de mesa y la creamos si no existe
      let ms=mesasDe().slice(), destino='';
      if(v){
        let m = ms.find(x=>String(x.nombre).toLowerCase()===v.toLowerCase());
        if(!m){ m={id:'m'+Date.now().toString(36), nombre:v}; ms.push(m); PANEL.mesas=ms; }
        destino=m.id;
      }
      const a=Object.assign({}, asigDe());
      a[tok] = destino || '';
      PANEL.asig=a;
      await guardarPanel({mesas:mesasDe(), asig:a});
      pintar(); return;
    }
    if(e.target.dataset && e.target.dataset.nombre)
      return renombrarMesa(e.target.dataset.nombre, e.target.value.trim());
    if(e.target.id==='capMesa'){
      const c=Math.max(1, num(e.target.value)||10);
      PANEL.capacidad=c; await guardarPanel({capacidad:c}); vMesas(); return;
    }
  });
  $('burger').addEventListener('click', ()=> $('lat').classList.toggle('abierto'));

  // =====================================================================
  //  ENTRAR / CARGAR / SALIR
  // =====================================================================
  async function cargar(){
    GENTE = await traerGente(SLUG, PANEL.tokens);
    GENTE.sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es'));
    // Las mesas que ya venían puestas desde el panel de la diseñadora se convierten en
    // tarjetas de verdad. Si no, esos invitados no aparecían en ninguna parte del tablero.
    {
      const ms = Array.isArray(PANEL.mesas) ? PANEL.mesas.slice() : [];
      const hay = new Set(ms.map(m=>String(m.nombre)));
      const a = asigDe();
      GENTE.forEach(g=>{
        if(Object.prototype.hasOwnProperty.call(a,g.token)) return;
        const n = g.mesa ? String(g.mesa).trim() : '';
        if(n && n!=='-' && !hay.has(n)){ hay.add(n); ms.push({id:'jz'+n.replace(/[^a-zA-Z0-9]/g,'')||'jz', nombre:n}); }
      });
      const cambio = JSON.stringify(ms)!==JSON.stringify(PANEL.mesas||[]);
      PANEL.mesas = ms;
      // Hay que guardarlas: si no, el panel de la diseñadora recibe ids que no conoce.
      if(cambio && ms.length) guardarPanel({mesas:ms});
    }
    pintar();
  }
  async function hacerLogin(slug, clave){
    let p = await traerPanel(slug, clave);
    if(!p) return false;
    /* ★ 13/11/2026 — la invitación se mudó a otro link («Cambiar link»): se
       entra al panel nuevo y se recuerda el nombre nuevo. */
    if(p.mudadaA && p.mudadaA!==slug){
      const p2 = await traerPanel(p.mudadaA, clave);
      if(p2){ slug=p.mudadaA; p=p2; try{ localStorage.setItem('inv_panel_novios', JSON.stringify({slug,clave})); }catch(_){} }
    }
    SLUG=slug; CLAVE=clave; PANEL=p;
    /* ★ 30/10/2026 — EL ITINERARIO ARRANCA CON EL DE LA INVITACIÓN. Antes el
       panel decía «todavía no cargaron ningún momento» aunque la diseñadora ya
       lo hubiera armado, y el primer «Guardar» de los novios lo reemplazaba
       entero. Ahora, si su panel no tiene itinerario propio, se trae el que ya
       se ve en la invitación (sólo para mostrarlo: se guarda cuando lo tocan). */
    try{
      /* ★ 30/10: si la invitación tiene «Bloquear acceso a personas sin pase»,
         el link general ya no abre: «Ver invitación» abre la de un pase. */
      try{ const s0=await getDoc(doc(db,'inv_eventos', slug)); const v0=s0.exists()?s0.data()['c_bloquear-acceso-sin-pase']:null;
           window.__invBloqueoSinPase = (v0===true||v0==='true'||v0==='1'||v0===1); window.__invRev = s0.exists()? String(s0.data().revision||'') : ''; }catch(e){}
      const yaTiene = PANEL.itinerario && Array.isArray(PANEL.itinerario.momentos) && PANEL.itinerario.momentos.length;
      if(!yaTiene){
        const se = await getDoc(doc(db,'inv_eventos', slug));
        const it = se.exists() ? ((se.data().fx||{}).itinerario||{}) : {};
        const ms = Array.isArray(it.momentos) ? it.momentos.filter(m=>m&&(m.h||m.t)).map(m=>({h:String(m.h||''), t:String(m.t||''), d:String(m.d||'')})) : [];
        if(ms.length) PANEL.itinerario = Object.assign({}, PANEL.itinerario||{}, {modo: (PANEL.itinerario&&PANEL.itinerario.modo)||it.modo||'', momentos: ms});
      }
    }catch(e){ /* sin la invitación, el panel sigue como antes */ }
    $('entrar').style.display='none';
    $('panel').style.display='';
    await cargar();
    return true;
  }
  /* ---- LO QUE ESTE PANEL LE PRESTA A /efectos/panel-audio-invitado.js -------
     Ese modulo dibuja el cartel para grabarle un mensaje de voz a cada invitado.
     Vive aparte porque este archivo ya pesa 39 KB y el techo de una subida al
     repo es ~45 KB: si estuviera adentro, cualquier retoque del grabador
     obligaria a reescribir el panel entero.

     Se le pasa lo que este panel YA tiene cargado —el slug, la clave y las
     fichas— para que no vuelva a pedirle nada a la base. Con getters, no con
     copias: al entrar o recargar, SLUG/CLAVE/GENTE cambian y el modulo tiene
     que ver lo nuevo, no una foto vieja.
     -------------------------------------------------------------------------- */
  window.MIPANEL = {
    get slug(){ return SLUG; },
    get clave(){ return CLAVE; },
    get gente(){ return GENTE; },
    invitado(tok){ return GENTE.filter(g=>g.token===tok)[0] || null; },
    recargar(){ return cargar(); },
    toast
  };

  $('btnEntrar').addEventListener('click', async ()=>{
    const slug=limpiarSlug($('slug').value), clave=$('clave').value.trim();
    const err=$('errLogin');
    if(!slug || !clave){ err.textContent='Completa la dirección de tu invitación y tu clave.'; return; }
    err.textContent='Buscando…';
    const ok = await hacerLogin(slug, clave);
    if(ok){ err.textContent=''; try{ localStorage.setItem('inv_panel_novios', JSON.stringify({slug,clave})); }catch(_){} }
    else err.textContent='No encontramos ese panel. Revisa la dirección y la clave.';
  });
  $('clave').addEventListener('keydown', e=>{ if(e.key==='Enter') $('btnEntrar').click(); });
  $('btnRecargar').addEventListener('click', async ()=>{
    const p=await traerPanel(SLUG,CLAVE); if(p) PANEL=p;
    await cargar(); toast('Actualizado');
  });
  $('btnSalir').addEventListener('click', ()=>{
    try{ localStorage.removeItem('inv_panel_novios'); }catch(_){}
    location.href = location.pathname;
  });

  (async function(){
    let g=null; try{ g=JSON.parse(localStorage.getItem('inv_panel_novios')||'null'); }catch(_){}
    const qs = new URLSearchParams(location.search).get('e');
    /* ★ 20/10/2026 (Jazmín): «cuando quiero abrir el panel me aparece el panel
       de otra invitación». La sesión guardada ganaba siempre, aunque el link
       dijera ?e=otra. Si el link pide OTRA invitación, se pide su clave. */
    const pide = qs ? limpiarSlug(qs) : '';
    if(g && g.slug && g.clave && (!pide || pide===g.slug)){ if(await hacerLogin(g.slug,g.clave)) return; }
    if(pide) $('slug').value = pide;
  })();
