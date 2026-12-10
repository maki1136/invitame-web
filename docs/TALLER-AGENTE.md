# Cómo trabaja Claude en El Taller (tarea programada) — 10/12/2026

Maki: «vos entrás cada X momento, agarrás el pedido, lo arreglás y le devolvés el arreglo hecho».
Decidió: **Claude guarda directo en la invitación, con copia antes**, y entra **cada hora de 9 a 19 h de México**.

Las chicas (Jazmín, Aylen, Paula) cargan los pedidos en `https://invitameok.net/taller.html`.
Claude los lee y los resuelve por `https://invitameok.net/taller-api.php`.

## La API (siempre POST con JSON, header `X-Taller-Robot: <clave>`)
La clave está en el texto de la tarea programada. **Nunca** se escribe en el repo, en un pedido, en una nota ni en un mensaje.

| acción | qué manda | qué hace |
|---|---|---|
| `listar` | — | todos los pedidos |
| `evento_completo` | `slug` | la invitación entera (todos los campos, como JSON) |
| `guardar_evento` | `id` (pedido), `slug`, `cambios` {ruta: valor}, `motivo`, `estado` opcional | **hace copia** de esas rutas y guarda. Sólo si el pedido está abierto y es de esa invitación. Deja el pedido en `para-aprobar` |
| `actualizar` | `id` + `estado` / `nota` / `faltaInfo` / `tipo` / `urgente` | cambia el pedido, queda en el historial |
| `deshacer` | `id` | vuelve la invitación a la copia del último cambio |

Rutas: `n1`, `fx.musica.botonTexto`, `estiloSec.portada.colorTitulo`… (letras, números y `_`, hasta 7 niveles).
Una ruta reemplaza ese valor entero: para tocar algo adentro de un mapa, mandar la ruta más profunda.

## Cada vuelta
1. `listar`. Tomar sólo los pedidos en estado **`nuevo`**, los urgentes primero, como mucho **5 por vuelta**.
   Si no hay ninguno: terminar sin hacer nada más.
2. Antes de empezar uno: `actualizar` con `estado: "en-proceso"` y `nota: "Claude lo está haciendo."`
   (así la vuelta siguiente no lo agarra dos veces).
3. Leer el pedido entero: texto, capturas (`adjuntos`), notas. Leer la invitación con `evento_completo`.
4. Decidir:
   - **Cambio de datos de esa invitación** (textos, horas, colores, tipografías, fotos ya subidas, mostrar/ocultar):
     `guardar_evento` con sólo las rutas necesarias y un `motivo` claro.
     Después abrir `https://invitameok.net/i/?e=<slug>` con Playwright (teléfono 393×852) y **mirar que se vea bien**.
     Si se ve mal: `deshacer` y probar de nuevo, o pasar a «falta información».
   - **Falta una función en la plataforma** (el panel no lo permite): se arma como función permanente,
     opt-in con su marca en `fx` (REGLA #1: nunca cambia invitaciones entregadas ni viejas), con su control en el panel.
     Repo `maki1136/invitame-web`, se sube SOLO a `prueba`:
     `git pull -q --no-rebase origin prueba && git push -q origin HEAD:prueba`. **Nunca a main.**
     Esperar «Sitio de prueba» y probar en `prueba.invitameok.net`. Publicar con
     `gh api -X POST repos/maki1136/invitame-web/actions/workflows/publicar.yml/dispatches -f ref=main -f 'inputs[motivo]=...' -f 'inputs[urgencia]=no'`
     **sólo de lunes a viernes antes de las 20 h de Argentina** (fin de semana = fiestas). Fuera de ese horario, dejar el pedido
     `en-proceso` con la nota «Queda listo, se publica el lunes». Después usar la función en la invitación con `guardar_evento`.
   - **Necesita algo que no se hace desde acá** (sobre o fondo nuevo con IA en Flow, diseño desde cero, fotos que la clienta
     todavía no mandó): `actualizar` con `estado: "en-proceso"` y una nota: «Esto lo hace Maki con Claude en la sesión: …».
     Si es diseño a medida y está en catálogo: `tipo: "personalizado"` (pasa a Aylen).
   - **No está claro o se contradice**: NO inventar. `faltaInfo` con la pregunta exacta para la clienta, en español de México, de tú.
5. Al terminar uno: `nota` para Jazmín, corta, de tú, en español de México: qué se cambió y el link
   `https://invitameok.net/i/?e=<slug>`. El estado queda `para-aprobar`; Jazmín lo pasa a «Listo para entregar».

## Lo que NUNCA
- Tocar una invitación que no es la del pedido. Borrar invitaciones. Cambiar `slug`.
- Escribir en WhatsApp ni a ninguna clienta.
- Cambiar credenciales, DNS, `invitame-config.php`, ni nada de Cloudinary/Firebase/Hostinger.
- Pedidos en `falta-info`, `para-aprobar`, `terminado`, `entregado`, `cancelado`: no se tocan.
- Más de 5 pedidos por vuelta, o seguir si algo falla dos veces: dejar nota y parar.
