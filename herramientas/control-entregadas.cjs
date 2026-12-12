/* ============================================================================
 * CONTROL DE LAS INVITACIONES ENTREGADAS — antes de publicar (11/12/2026)
 *
 * Maki: «lo que sí me preocupa es la plataforma… cómo nos aseguramos de que no
 * rompa nada… que no rompa las invitaciones que ya están hechas».
 *
 * Qué hace: toma las invitaciones entregadas con fiesta por delante (las más
 * próximas primero), abre cada una en el SITIO DE VERDAD (lo que ven hoy los
 * invitados) y en el SITIO DE PRUEBA (lo que se va a publicar), como un iPhone,
 * abre el sobre, recorre la invitación entera y compara las dos capturas pixel
 * por pixel. Si alguna cambia, sale con código 1 y NO SE PUBLICA.
 *
 * Mismo reloj en las dos (la cuenta regresiva no cuenta como diferencia), sin
 * animaciones, y con videos y lienzos tapados (se mueven solos).
 *
 * Uso:   TALLER_ROBOT=<clave> node herramientas/control-entregadas.cjs [cantidad=20]
 *        SALIDA=<carpeta> para dejar las capturas y las diferencias (por defecto ./control-salida)
 * La clave es la del robot del Taller. NUNCA se escribe en el repo.
 * ========================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const CANT = parseInt(process.argv[2] || '20', 10);
const KEY = process.env.TALLER_ROBOT || '';
const OUT = process.env.SALIDA || path.resolve('control-salida');
const VIVO = 'https://invitameok.net';
const PRUEBA = 'https://prueba.invitameok.net';
const UMBRAL = 0.004;          // más de 0,4 % de pixeles distintos = cambió
const RELOJ = new Date('2026-12-11T15:00:00Z');

async function entregadas() {
  if (process.env.SLUGS) return process.env.SLUGS.split(',').map(s => ({ slug: s.trim() })).filter(x => x.slug);
  if (!KEY) throw new Error('Falta TALLER_ROBOT (o SLUGS=a,b,c).');
  let j = {};
  for (const base of [VIVO, PRUEBA]) {          // la primera vez la acción existe sólo en prueba
    const r = await fetch(base + '/taller-api.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Taller-Robot': KEY }, body: JSON.stringify({ accion: 'entregadas', max: CANT }) });
    try { j = await r.json(); } catch (e) { j = {}; }
    if (j.ok) break;
  }
  if (!j.ok) throw new Error('La lista de entregadas falló: ' + JSON.stringify(j));
  return j.entregadas;
}

async function captura(browser, base, slug, pref) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(RELOJ);
  const errores = [];
  p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  await p.goto(base + '/i/?e=' + encodeURIComponent(slug), { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(6000);
  await p.mouse.click(196, 500);                 // abrir el sobre
  await p.waitForTimeout(9000);
  await p.evaluate(() => document.fonts && document.fonts.ready);
  const alto = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 600) { await p.evaluate(v => window.scrollTo(0, v), y); await p.waitForTimeout(250); }
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}' });
  // videos, lienzos e iframes se mueven solos: se tapan con un bloque gris igual en los dos sitios
  await p.evaluate(() => {
    document.querySelectorAll('video,audio').forEach(v => { try { v.pause(); } catch (e) {} });
    document.querySelectorAll('video,canvas,iframe').forEach(el => {
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;z-index:2147483646;pointer-events:none;background:#7f7f7f;left:' + (r.left + scrollX) + 'px;top:' + (r.top + scrollY) + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      document.body.appendChild(d);
    });
  });
  await p.waitForTimeout(800);
  const secs = await p.evaluate(() => {
    let els = Array.from(document.querySelectorAll('[data-sec]')).filter(e => !e.parentElement.closest('[data-sec]'));
    if (!els.length) els = Array.from(document.querySelectorAll('section'));
    const vistos = {};
    return els.map((e, i) => {
      const r = e.getBoundingClientRect(); const st = getComputedStyle(e);
      let k = e.getAttribute('data-sec') || e.id || ('sec' + i); vistos[k] = (vistos[k] || 0) + 1; if (vistos[k] > 1) k += '-' + vistos[k];
      /* 11/12: las secciones con reproductor de afuera (Spotify, YouTube) cambian de alto según
         lo que tarda en cargar el reproductor: ahí sólo se compara el texto. */
      return { k, visible: st.display !== 'none' && st.visibility !== 'hidden' && r.height > 2, h: Math.round(r.height), externo: !!e.querySelector('iframe'), texto: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 4000) };
    });
  });
  for (const sc of secs) {
    if (!sc.visible || sc.h > 6000) continue;
    const el = p.locator('[data-sec="' + sc.k.replace(/-\d+$/, '') + '"]').nth((sc.k.match(/-(\d+)$/) || [0, 1])[1] - 1);
    try { await el.screenshot({ path: pref + '-' + sc.k + '.png', timeout: 8000 }); sc.png = pref + '-' + sc.k + '.png'; } catch (e) {}
  }
  await ctx.close();
  return { secs, errores };
}

async function comparar(page, a, b) {
  return page.evaluate(async ([da, db]) => {
    const carga = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
    const [ia, ib] = await Promise.all([carga(da), carga(db)]);
    const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
    const lienzo = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#f0f'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const A = lienzo(ia), B = lienzo(ib); let dist = 0;
    for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 48) dist++;
    return dist / (w * h);
  }, ['data:image/png;base64,' + fs.readFileSync(a).toString('base64'), 'data:image/png;base64,' + fs.readFileSync(b).toString('base64')]);
}

/* Compara vivo contra prueba sección por sección. Lo que cambia solo (vivo contra vivo) no
   cuenta en pixeles: ahí se exige el mismo texto y casi el mismo alto. */
async function revisar(page, v1, v2, pr) {
  const malos = [];
  const idx = o => Object.fromEntries(o.secs.map(x => [x.k, x]));
  const A = idx(v1), A2 = idx(v2), B = idx(pr);
  for (const k of Object.keys(A)) {
    const a = A[k], a2 = A2[k], b = B[k];
    if (!b) { if (a.visible) malos.push(k + ': falta en prueba'); continue; }
    if (a.visible !== b.visible) { malos.push(k + ': ' + (a.visible ? 'se ve en vivo y no en prueba' : 'aparece en prueba')); continue; }
    if (!a.visible) continue;
    const textoEstable = !a2 || a2.texto === a.texto;
    if (textoEstable && a.texto !== b.texto) { malos.push(k + ': cambió el texto'); continue; }
    if (a.externo || b.externo) continue;              // reproductor externo: alcanza con el texto
    const tol = Math.max(8, a2 ? Math.abs(a2.h - a.h) * 2 : 8);
    if (Math.abs(a.h - b.h) > tol) { malos.push(k + ': alto ' + a.h + '→' + b.h); continue; }
    if (a.png && b.png && a2 && a2.png) {
      const ruido = await comparar(page, a.png, a2.png);
      if (ruido > UMBRAL) continue;                      // se mueve sola: alcanza con texto y alto
      const d = await comparar(page, a.png, b.png);
      if (d > Math.max(UMBRAL, ruido * 3)) malos.push(k + ': se ve distinta (' + (d * 100).toFixed(1) + '%)');
    }
  }
  for (const k of Object.keys(B)) if (!A[k] && B[k].visible) malos.push(k + ': sección nueva en prueba');
  const nuevos = pr.errores.filter(e => !v1.errores.includes(e) && !v2.errores.includes(e));
  if (nuevos.length) malos.push('errores nuevos: ' + nuevos.join(' | '));
  return malos;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const lista = (await entregadas()).slice(0, CANT);
  console.log('Controlando ' + lista.length + ' invitaciones entregadas: vivo vs prueba\n');
  const browser = await chromium.launch();
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const malas = [];
  for (const it of lista) {
    const s = it.slug; const d = path.join(OUT, s); fs.mkdirSync(d, { recursive: true });
    try {
      const [v1, v2, pr] = await Promise.all([captura(browser, VIVO, s, d + '/vivo'), captura(browser, VIVO, s, d + '/vivo2'), captura(browser, PRUEBA, s, d + '/prueba')]);
      let malos = await revisar(page, v1, v2, pr);
      if (malos.length) {                               // segunda vuelta: descarta cargas lentas
        const [w1, w2, p2] = await Promise.all([captura(browser, VIVO, s, d + '/vivo'), captura(browser, VIVO, s, d + '/vivo2'), captura(browser, PRUEBA, s, d + '/prueba')]);
        malos = await revisar(page, w1, w2, p2);
      }
      console.log((malos.length ? 'CAMBIÓ   ' : 'IGUAL    ') + s + '  (' + v1.secs.filter(x => x.visible).length + ' secciones)' + (malos.length ? '\n         · ' + malos.join('\n         · ') : ''));
      if (malos.length) malas.push(s);
    } catch (e) {
      console.log('NO PUDE  ' + s + '  ' + String(e.message).split('\n')[0]);
      malas.push(s);
    }
  }
  await browser.close();
  console.log('\n' + (malas.length ? 'NO PUBLICAR: cambian ' + malas.length + ' (' + malas.join(', ') + '). Las capturas por sección están en ' + OUT + '/<slug>/' : 'Todo igual: se puede publicar.'));
  process.exit(malas.length ? 1 : 0);
})().catch(e => { console.error('El control no pudo correr:', e.message); process.exit(2); });
