/* ===== PERSONAS EN GRUPOS: UNA DEBAJO DE LA OTRA, CON SU TÍTULO ARRIBA (30/12/2026)
   Taller, alejandra (Paula): «en donde va MIS PADRINOS, primero pongas MIS PAPÁS
   (nombres) y ya abajo de eso que vaya lo de MIS PADRINOS y su foto de ellos».

   `fx.personas.estilo = 'grupos'` (casilla en PERSONAS). Cada persona (o pareja)
   va en su renglón, centrada, y su «relación» se muestra ARRIBA como un subtítulo
   con la letra del título de la sección (ej. «Mis padrinos»). Las fotos se
   respetan (con «sin foto» en la persona, va sólo el nombre).
   Opt-in: sin la marca no hace nada.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__invPersonasGrupos) return; window.__invPersonasGrupos = 1;
  var ID = 'inv-personas-grupos';
  var S = 'html.inv-pg.inv-pg body [data-sec="padres"] .padres.padres';
  var CSS = S + '{display:flex!important;flex-direction:column!important;align-items:center!important;gap:34px!important;grid-template-columns:none!important;max-width:100%!important}' +
    S + ' > .p{width:100%!important;max-width:340px!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;align-self:center!important}' +
    S + ' > .p .rl{order:-1!important;margin:0 0 14px!important;opacity:1!important;line-height:1.15!important;text-transform:uppercase!important;letter-spacing:.06em!important}' +
    S + ' > .p .rl:empty{display:none!important}' +
    S + ' > .p .av{margin-left:auto!important;margin-right:auto!important}' +
    S + ' > .p .nm{white-space:normal!important}' +
    S + ' > .p .nm .pg-l{display:block}';
  function aplicar() {
    var ev = window.INVEV; if (!ev) return;
    var on = !!(ev.fx && ev.fx.personas && ev.fx.personas.estilo === 'grupos');
    document.documentElement.classList.toggle('inv-pg', on);
    var st = document.getElementById(ID);
    if (on && !st) { st = document.createElement('style'); st.id = ID; st.textContent = CSS; document.head.appendChild(st); }
    if (!on) return;
    var sec = document.querySelector('[data-sec="padres"]'); if (!sec) return;
    var h = sec.querySelector('#padres-h2, h2');
    var cs = h ? getComputedStyle(h) : null;
    [].forEach.call(sec.querySelectorAll('.padres > .p'), function (p) {
      var rl = p.querySelector('.rl');
      if (rl && cs) {
        rl.style.setProperty('font-family', cs.fontFamily, 'important');
        rl.style.setProperty('font-weight', cs.fontWeight, 'important');
        rl.style.setProperty('font-style', cs.fontStyle, 'important');
        rl.style.setProperty('color', cs.color, 'important');
        var px = parseFloat(cs.fontSize) || 28;
        rl.style.setProperty('font-size', Math.round(px * 0.78) + 'px', 'important');
        if (cs.textShadow && cs.textShadow !== 'none') rl.style.setProperty('text-shadow', cs.textShadow, 'important');
      }
      /* renglones del nombre (Enter en el panel) → cada uno en su línea */
      var nm = p.querySelector('.nm');
      if (nm && !nm.getAttribute('data-pg') && (nm.textContent || '').indexOf('\n') >= 0) {
        var ls = nm.textContent.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        nm.textContent = ''; nm.setAttribute('data-pg', '1');
        ls.forEach(function (s) { var x = document.createElement('span'); x.className = 'pg-l'; x.textContent = s; nm.appendChild(x); });
      }
    });
  }
  var n = 0, t = setInterval(function () { aplicar(); if (++n > 40) clearInterval(t); }, 350);
  window.addEventListener('message', function () { setTimeout(aplicar, 150); setTimeout(aplicar, 700); });
})();
