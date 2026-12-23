# MEMORY: Repi

Memoria compartida del proyecto. Aquí apuntamos **qué hemos hecho, qué hemos decidido y por dónde vamos**, para que Diego, Mario y sus IAs sepan siempre en qué punto está el proyecto.

> **Para las IAs:** lee este archivo entero al empezar una sesión. Al terminar, añade una entrada arriba del todo del **Registro** y actualiza **Estado actual** si ha cambiado. Las instrucciones completas están en `AGENTS.md`.

---

## Estado actual

*Actualizar en cada sesión.*

- **Fase:** 1. Web, panel, alta y escáner fusionados en `main` (PR #5) y publicados en Vercel. Falta probarlos en los móviles.
- **Última actualización:** 23/12/2026
- **Reparto:**
  - **Diego + IA:** desarrollo.
  - **Mario:** redes sociales, logo y vídeos.
- **Hecho:**
  - idea, modelo de negocio y nombre (Repi);
  - dominio **somosrepi.com** (Porkbun, con reenvío de correo);
  - cuentas de Instagram y TikTok;
  - lista de tareas, arquitectura y repositorio en GitHub (Mario invitado);
  - **esqueleto del proyecto**: Next.js 16, TypeScript y Tailwind 4, con las 4 pantallas provisionales (web, panel, alta `/t/[code]`, escáner `/escanear/[token]`), `/api/health`, `.env.example` y comprobación automática en GitHub (PR #1, fusionado en `main`);
  - **web de Mario** (elegida por Diego), panel con Supabase, alta `/t/{slug}`, tarjeta web, escáner y Google Wallet: PR #5, fusionado en `main` el 22/12/2026;
  - **Vercel** (cuenta de Diego, región Frankfurt): **somosrepi.com** es el dominio principal (www redirige a él), `app.somosrepi.com` añadido y variables de Supabase y Google puestas;
  - **Supabase** (de Mario, Frankfurt) con las tres migraciones aplicadas;
  - marca "repi" libre en TMview (búsqueda de Diego, 21/12/2026);
  - **Google Wallet configurado y comprobado** (ver Decisiones). Las credenciales están en `certs/` y en `.env.local` de Diego, y en las variables de Vercel.
- **Móviles de prueba:** hay un iPhone y un Android.
- **Correo principal de la empresa:** ventas@somosrepi.com.
- **Siguiente (desarrollo):**
  1. **Correos de alta:** el servidor de correo de prueba de Supabase solo escribe a los miembros de la organización. Hasta poner un SMTP propio (Resend con somosrepi.com), ningún negocio de fuera puede confirmar su cuenta.
  2. Probar en el iPhone y el Android el alta del cliente y el escáner. Google Wallet en el Android.
  3. **Avisos:** poner en Vercel `SUPABASE_SERVICE_ROLE_KEY` y `CRON_SECRET`, solo en *Production* y como *Sensitive*. Para la primera, mejor una clave secreta nueva (`sb_secret_…`) solo para esto, que se pueda revocar sin tocar nada más. Sin ellas lo demás funciona, pero los avisos no salen.
  4. **Apple Wallet:** cuando Apple active la cuenta de Diego, crear el Pass Type ID `pass.com.somosrepi.loyalty` y el certificado, y poner las variables (`docs/APPLE_WALLET.md`). La clave privada y la solicitud (`pass.csr`) ya están en `certs/apple/` en el ordenador de Diego.
- **Siguiente (negocio):** activar la renovación automática del dominio. La marca queda aplazada.
- **Bloqueos:** Apple Developer pedido el 23/12/2026. Falta el correo de activación.

---

## Qué es Repi

- **Producto:** tarjetas de fidelización (de sellos) en **Apple Wallet y Google Wallet** para negocios locales. El cliente no descarga ninguna app.
- **Inspiración:** [bringcard.com](https://bringcard.com/), que cobra 29 €/mes (tarjeta de sellos) y 59 €/mes (con mensajes y automatizaciones), con 30 días gratis sin tarjeta.
- **Mercado:** España, empezando por Madrid. Barberías, peluquerías, cafeterías, restaurantes, lavacoches, uñas y estética, gimnasios.
- **Equipo:** Diego y Mario, programando con ayuda de IA.
- **Competencia en España:**
  - Loyaltygo (~49 €/mes + IVA);
  - Booksy (incluye tarjetas de sellos para peluquerías);
  - SumUp Fidelidad;
  - Loyapp;
  - Pushwoosh (tiene plan gratis).
- **Nuestra ventaja:** en español, en Madrid y en persona. Configuramos la tarjeta nosotros, damos soporte por WhatsApp y enviamos un informe mensual de "visitas traídas".

---

## Decisiones tomadas

| Fecha | Decisión | Por qué |
|---|---|---|
| 18/12/2026 | Modelo: tarjetas de sellos en Wallet, con suscripción mensual y 30 días gratis | Validado por Bring; no requiere app |
| 18/12/2026 | Pocos datos del cliente final: nombre y cumpleaños, sin teléfono ni email | Menos riesgo legal (RGPD) y menos fricción |
| 18/12/2026 | Validar con pilotos gratis antes de crear la SL | No gastar hasta saber que alguien paga |
| 19/12/2026 | **Nombre: Repi.** Dominios **repicard.es** (principal) y **repicard.com** | Corto y recuerda a "repetir". Descartados: Rapi (suena igual que RappiCard), Kuru, Loyo, Fidly, Tappi y otros por parecerse a apps de fidelización |
| 19/12/2026 | Stack: **Next.js + TypeScript + Supabase (UE) + Vercel (UE) + Stripe + Resend** | Un solo proyecto, sin servidores propios, datos en la UE. Detalle en `docs/ARQUITECTURA.md` |
| 19/12/2026 | Sin apps nativas: Wallet para el cliente y web (PWA) para el escáner del empleado | Menos trabajo; no hay que publicar en tiendas |
| 19/12/2026 | Repositorio privado en GitHub. Trabajo con ramas y Pull Requests (**pasa a público el 22/12/2026**, ver abajo) | Colaborar entre los dos sin pisarnos |
| 19/12/2026 | Código en inglés; documentos, textos de la app, commits y PRs en español | |
| 20/12/2026 | **Dominio: somosrepi.com** (en lugar de repicard). Web en somosrepi.com, panel, escáner y API en app.somosrepi.com, QR en somosrepi.com/t/{código} | Comprado en Porkbun, que lleva también el DNS y el reenvío de correo |
| 20/12/2026 | Reparto: Diego desarrolla con IA; Mario lleva redes, logo y vídeos | |
| 20/12/2026 | Apple Developer a título personal de momento; se pasa a cuenta de empresa cuando exista la SL | No esperar a la SL para desarrollar |
| 21/12/2026 | **Google Wallet:** Issuer ID **3388000000023272516** (no se cambia nunca); proyecto de Google Cloud `repi-518418`; cuenta de servicio `repi-wallet@repi-518418.iam.gserviceaccount.com` con acceso Developer | Configurado por Diego y comprobado con la API (responde 200) |
| 21/12/2026 | **Marca aplazada:** no se registra en la OEPM hasta ver que el negocio funciona | Ahorrar ~300 € al principio. Riesgo asumido: otro podría solicitarla antes |
| 21/12/2026 | Correo principal de la empresa: **ventas@somosrepi.com** (botones de la web) | |
| 19/12/2026 | **Los commits van solo a nombre de quien los hace.** Sin `Co-Authored-By` de la IA ni "Generated with…". Desactivado para Claude Code en `.claude/settings.json` | Decisión de Diego |
| 22/12/2026 | El alta, la tarjeta web y el escáner llaman a funciones de la base de datos con la clave **publicable**, en lugar de usar la clave secreta de Supabase en el servidor. *Propuesta de Mario, revisada por Diego (con Claude) el 23/12/2026: correcta.* Única excepción: la tarea diaria de avisos, que usa la clave secreta solo en el servidor | Un secreto menos que guardar. El rol público no lee ninguna tabla: cada función exige el código de la tarjeta o el token del empleado |
| 22/12/2026 | **Portada: la de Mario** (PR #5) en lugar de la de Diego | Elegida por Diego |
| 22/12/2026 | **Repositorio público** en GitHub, hecho tras revisar que no hay secretos en el historial. Mario acepta que se vean los correos de sus commits antiguos | Vercel Hobby solo despliega los commits del dueño de la cuenta (Diego) en repos privados. Con el repo público se despliegan también los de Mario sin pagar Pro. Las claves nunca van en el repo: están en Vercel y en `.env.local` |

---

## Registro de sesiones

*Lo más nuevo arriba. Formato: fecha, quién, qué se hizo, decisiones y siguiente paso.*

### 23/12/2026 · Diego (con Claude) · Apple Wallet y avisos en `main`

- Revisado y fusionado el **PR #7** (Apple Wallet y avisos automáticos). `npm run check` pasa: lint, tipos, 17 pruebas y build. Lo revisado:
  - la clave secreta de Supabase solo la usa `/api/avisos`, que exige `CRON_SECRET`;
  - las funciones de Apple piden el token de cada tarjeta;
  - los avisos solo llegan a quien marcó la casilla y vienen apagados;
  - borrar un cliente solo lo puede hacer el propietario.
- Comprobado desde fuera que las dos migraciones están aplicadas en Supabase y que `reminders_claim` rechaza la clave publicable.
- La vista previa de Vercel del PR de Mario salió en verde: con el repo público, sus commits ya se despliegan.
- **Apple Developer** pedido por Diego (cuenta particular). Preparadas la clave y la solicitud del certificado en `certs/apple/` (no se suben).
- **Siguiente:**
  - variables de los avisos en Vercel;
  - activar Apple Wallet en cuanto llegue el correo de Apple;
  - SMTP propio para los correos de alta;
  - probar en los dos móviles.

### 23/12/2026 · Mario (con Claude) · Al día con `main`

- `feature/avisos` junta el PR #6 y los avisos con lo último de `main`. **Con revisar esta basta.**
- `app.somosrepi.com` lleva al panel de `somosrepi.com/panel`, con una redirección en `next.config.ts` (no hace falta `proxy`). Así la sesión y los enlaces de confirmación usan un solo dominio. La API y el escáner siguen respondiendo en `app.`.
- Comprobado en la web publicada: portada, acceso al panel y conexión con la base de datos.
- Commits de Mario con el correo noreply de GitHub desde hoy.
- **Siguiente:** SMTP para los correos de alta y prueba en los dos móviles.

### 22/12/2026 · Mario (con Claude) · Avisos automáticos

- Rama `feature/avisos`, encima de `feature/apple-wallet`. **Orden de revisión: #5, #6 y esta.**
- Primer mensaje automático de la fase 2: "hace tiempo que no vienes". Tarea diaria en `/api/avisos`, entre las 17:00 y las 18:59 según la hora de verano (el plan Hobby no garantiza el minuto).
- Pestaña "Avisos" en el panel: activarlo, días sin venir (21 por defecto) y texto. Viene **apagado**. Enseña cuántos se enviaron y cuántos clientes volvieron en 14 días.
- Solo a quien aceptó avisos y tiene la tarjeta en Wallet. Una vez por ausencia. El cliente puede retirar el permiso desde su tarjeta.
- Cambio sobre `docs/ARQUITECTURA.md` 2.4: de momento son días fijos por negocio, no el ritmo de cada cliente.
- Migración `20261222020000_avisos.sql`, **sin aplicar en Supabase**. Va después de la de Apple Wallet.
- Claves nuevas en Vercel: `SUPABASE_SERVICE_ROLE_KEY` y `CRON_SECRET`. Las dos son secretas.
- Probado con Google simulado: envío, fallo y reintento, y sin repetir. **Sin probar en móviles reales.**
- **Siguiente:** "te falta un sello" y cumpleaños, con la misma tarea.

### 22/12/2026 · Mario (con Claude) · Apple Wallet

- Rama `feature/apple-wallet`, encima de `feature/alta-escaner`. **Revisar y fusionar primero la otra.**
- Botón "Añadir a Apple Wallet": genera y firma el `.pkpass` con `passkit-generator`, con la imagen de los sellos.
- Servicio web para los iPhones en `/api/apple/v1` y aviso por APNs al sellar.
- Los sellos y canjes hechos a mano en el panel también llegan a Wallet (Apple y Google).
- El propietario puede borrar a un cliente con todos sus datos.
- Dependencia nueva: `passkit-generator`, prevista en la arquitectura.
- Migración `20261222010000_apple_wallet.sql`, **sin aplicar en Supabase**. Pasos para activar todo en `docs/APPLE_WALLET.md`.
- Probado con certificados de prueba: firma, registro, cambios y descarga. **Sin probar con Apple ni en un iPhone real.** 15 pruebas, linter, tipos y build correctos.
- Pendiente: al cambiar el color, el premio o el nombre del negocio, las tarjetas ya instaladas no se actualizan hasta el siguiente sello.
- **Siguiente:** cuenta de Apple Developer y seguir `docs/APPLE_WALLET.md`.

### 22/12/2026 · Diego (con Claude) · Web de Mario publicada

- Elegida la **portada de Mario**. Fusionado el PR #5 en `main` con un commit de Diego, porque Vercel Hobby no despliega los commits de Mario mientras el repo sea privado. `npm run check` pasa: lint, tipos, 13 pruebas y build.
- **Vercel:** somosrepi.com es el dominio principal (www redirige), `app.somosrepi.com` añadido, y puestas las variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL`, `GOOGLE_WALLET_ISSUER_ID` y `GOOGLE_SERVICE_ACCOUNT_JSON_BASE64` (esta última marcada como Sensitive).
- **Repositorio público.** Antes se revisaron los 20 commits de todas las ramas y PRs, los textos y comentarios de los PRs y el único force-push:
  - no hay ninguna clave ni certificado, y nunca se subió `.env`, `certs/` ni el JSON de Google;
  - la clave de Google no aparece en el código que llega al navegador;
  - las funciones de Supabase siguen siendo seguras con el SQL a la vista.
  
  Lo único visible son los correos de los commits antiguos de Mario, que lo acepta. A partir de ahora, correo noreply de GitHub (regla en `AGENTS.md`).
- Activados en GitHub **secret scanning** y **push protection**: GitHub bloquea un push que lleve una clave. En Vercel hay que mantener activada la protección de forks (Settings → Git → Git Fork Protection).
- **Siguiente:** comprobar que el próximo PR de Mario se despliega en Vercel, probar en los dos móviles y darse de alta en Apple Developer.

### 22/12/2026 · Mario (con Claude) · Alta del cliente y escáner

- Rama `feature/alta-escaner`: une `codex/repi-panel-supabase` (web y panel) con `feature/nucleo-tarjeta`, así que con revisar esta basta.
- **Alta** en `/t/{slug}`: nombre, cumpleaños opcional y casilla de avisos sin marcar. Crea la tarjeta y lleva a `/tarjeta/{código}`.
- **Tarjeta web** en `/tarjeta/{código}`: sellos, premio y QR. Se actualiza sola mientras está abierta. Sirve en cualquier móvil, sin esperar a Wallet.
- **Escáner** en `/escanear/{token}`: abre la cámara, lee el QR y pone el sello solo. Si hay premio pendiente, pregunta si se canjea.
- **Panel:** pestaña nueva "Mostrador" con el cartel para imprimir y los enlaces de escáner por empleado (crear, copiar y desactivar).
- **Google Wallet:** botón "Guardar en Google Wallet" en la tarjeta y actualización de los sellos al escanear. Solo aparece si están las dos claves `GOOGLE_*` en el servidor. **Sin probar con Google de verdad**: las credenciales las tiene Diego. Los sellos puestos a mano desde el panel todavía no llegan a Google Wallet.
- **Base de datos:** migración `20261222000000_alta_y_escaner.sql`, aplicada en Supabase el 22/12/2026 y comprobados los permisos. No volver a aplicarla.
- **Supabase Auth:** Site URL en https://somosrepi.com y retorno permitido a `/panel` en somosrepi.com y en localhost:3000.
- **Vercel:** el GitHub de Mario ya está unido a la cuenta de otro proyecto suyo, así que no puede abrir una cuenta Hobby aparte con él. La vía más simple es que Diego revise y fusione en su Vercel.
- `/privacidad` es un **borrador**: falta el titular y la revisión de un profesional antes del primer piloto.
- Probado con una base Postgres de prueba y un navegador con cámara simulada: alta, sello, freno al doble sello, premio, canje y enlace desactivado. `npm run lint`, tipos, 13 pruebas y build pasan. Falta probarlo en el iPhone y el Android.
- **Siguiente:** poner las variables en Vercel, probar en los dos móviles y, con las claves de Diego, Google Wallet.

### 21/12/2026 · Mario · Panel conectado

- Creada la organización gratuita Repi y el proyecto en Frankfurt. Aplicadas la migración inicial de `feature/nucleo-tarjeta` sin cambios y la del panel.
- Probado el aislamiento de dos negocios con RLS. Comprobados el inicio y cierre de sesión, el alta de un negocio, la edición de la tarjeta, el alta de cliente y el sellado con un usuario temporal ya retirado.
- `/panel` usa Supabase. `/panel/demo` conserva la simulación local. Las tarjetas del panel son web, sin emisión de pases Wallet.
- Actualizados el avatar y la biografía de Instagram. La comunicación pública ofrece diseños para toda España.
- Pendiente de revisión con Diego, configuración de Vercel y verificación del correo de alta en el dominio definitivo.

### 21/12/2026: Mario

- Integrada la portada con el símbolo de Repi, QR 3D con Three.js, simulador de sellos y calculadora. Contacto de prueba por correo a ventas@somosrepi.com, pendiente de verificar el reenvío.
- Panel en /panel con ejemplos, editor de tarjeta, clientes, sellos, canjes e historial. Los cambios se guardan en localStorage solo para la demo. No introducir datos reales.
- Se conservan las rutas del alta y del escáner. Sin publicación ni cambios de infraestructura.
- Siguiente paso: revisar con Diego, conectar autenticación y datos por negocio en Supabase con RLS y probar Wallet.

### 21/12/2026: Diego

- Fusionado el PR #1 (esqueleto) en `main`.
- **Web pública** (rama `feature/web-publica`):
  - portada de somosrepi.com, pensada primero para el móvil: portada con la tarjeta de ejemplo en el Wallet, cómo funciona, funciones, sectores, oferta (primer mes gratis, precio especial para los 20 primeros) y preguntas frecuentes;
  - **paleta provisional** en `src/app/globals.css` (rojo sello, crema, negro tinta y mostaza), para cambiarla cuando Mario tenga el logo;
  - correo de contacto en `src/lib/site.ts`: **ventas@somosrepi.com**, el correo principal de la empresa.
  
  Mario había empezado otra web por su lado: se decidirá cuál se queda.
- Marca "repi" libre en TMview. Los pasos para solicitarla en la OEPM están en `TODO.md`, pero **queda aplazada** hasta ver que el negocio funciona.
- **Google Wallet configurado por Diego:** emisor, proyecto de Cloud, cuenta de servicio con acceso Developer y su Gmail personal como Developer para probar.
  - Comprobado desde el ordenador de Diego: Google da el token y la Wallet API responde 200 (todavía sin clases).
  - Credenciales en `certs/` (no se sube) y en `.env.local` (`GOOGLE_WALLET_ISSUER_ID` y `GOOGLE_SERVICE_ACCOUNT_JSON_BASE64`).
  - Falta añadir como cuenta de prueba la del Android, si no es la Gmail de Diego.
- La carpeta del proyecto en el ordenador de Diego ahora se llama `Repi` (antes `Bakku`).
- Rama de Mario `feature/nucleo-tarjeta` vista: esquema de Supabase con RLS, lógica de sellos, tarjeta de Google con enlace firmado y `pass.json` de Apple, con pruebas. Pendiente de PR y revisión.
- Quitado el pacto de socios de las tareas (decisión de Diego).
- **Siguiente:** Diego crea las cuentas de Vercel y Supabase (hoy) y Apple Developer (22/12/2026); publicar la web en Vercel.

### 21/12/2026: Mario (con Claude)

- Rama `feature/nucleo-tarjeta`, desde `main`. **No toca la web ni el panel** (esos siguen en `codex/repi-web-panel`).
- **Base de datos:** `supabase/migrations/20261221000000_initial_schema.sql` con las 10 tablas de `docs/ARQUITECTURA.md` (sección 4), RLS en todas, funciones `is_business_member` e `is_business_owner`, y triggers que comprueban que el `business_id` cuadra con el de la tarjeta. Los miembros solo **leen** clientes, tarjetas e historial: sellos y canjes los escribe el servidor, para que las reglas antitrampas estén en un único sitio. Sin probar contra Supabase todavía (no hay cuenta).
- **Lógica de sellos** en `src/lib/stamps/rules.ts`: sumar sello con tiempo mínimo entre sellos, premio al completar (la tarjeta vuelve a 0 y suma un premio), canjear y texto de progreso. Funciones puras, sin base de datos.
- **Google Wallet** en `src/lib/wallet/google/loyalty.ts`: clase por negocio, objeto por cliente y enlace "Guardar en Google Wallet" firmado (JWT RS256 con `node:crypto`, sin dependencias nuevas). Falta la API para actualizar los sellos después.
- **Apple Wallet** en `src/lib/wallet/apple/pass-json.ts`: el `pass.json` (storeCard con QR, sellos, premio y campo de mensajes). Falta firmar el `.pkpass` (passkit-generator + certificado) y el servicio web.
- **Pruebas:** `npm test` (11 pruebas con el runner de Node, sin dependencias). Añadido a `npm run check` y a GitHub Actions. Para que TypeScript acepte importar `./rules.ts` se activó `allowImportingTsExtensions` en `tsconfig.json`.
- Lint y tipos pasan. `npm run build` solo falla sin internet por las fuentes de Google (no es de esta rama).
- **Siguiente:** cuando Diego tenga la cuenta de Supabase, aplicar la migración y probar RLS con dos negocios. Con la cuenta de Google Wallet, crear la cuenta de servicio y probar el enlace en el Android. Con Apple Developer, firmar el primer `.pkpass`.

### 20/12/2026: Diego

- Comprado **somosrepi.com** en Porkbun. Creados el correo (reenvío de Porkbun) y las cuentas de Instagram y TikTok.
- Documentos cambiados de repicard a somosrepi.com: arquitectura, AGENTS, README y TODO.
- Reparto: Mario lleva redes, logo y vídeos; Diego y la IA se ponen con el desarrollo.
- **Esqueleto del proyecto creado** (rama `feature/esqueleto`):
  - Next.js 16.5 + React 19 + TypeScript + Tailwind 4, con Cache Components activado (por defecto en esta versión);
  - pantallas provisionales: `/`, `/panel`, `/t/[code]` y `/escanear/[token]`; API `/api/health`;
  - `.env.example` con todas las claves que harán falta (sin valores);
  - GitHub Actions: linter, tipos y build en cada PR (`npm run check` en local);
  - comprobado: build sin errores y todas las rutas responden.
- Notas técnicas de Next.js 16 apuntadas en `AGENTS.md`: `params` es una promesa y va dentro de `<Suspense>`; middleware ahora se llama `proxy`.
- **Siguiente:** cuentas de Vercel, Supabase, Apple Developer y Google Wallet; publicar en Vercel con somosrepi.com.

### 19/12/2026: Diego

- Elegido el nombre **Repi**. Comprobado que repicard.es y repicard.com están libres (pendiente de comprar).
  - repi.es está cogido.
  - repi.com es de una empresa italiana de colorantes.
  - Hay una app de software para farmacéuticas llamada "repi" (ActOne): revisar en TMview.
  - Revisar también si Rappi tiene la marca en España o en la UE.
- Escrita la arquitectura en `docs/ARQUITECTURA.md`: piezas, flujos, stack, modelo de datos, direcciones que no se pueden cambiar, estructura del repo y plan por fases.
- Creado el repositorio en GitHub con `TODO.md`, `MEMORY.md`, `AGENTS.md`, `CLAUDE.md` y `README.md`.
- Instalado Node.js v26 en el ordenador de Diego.
- Quitada la coautoría de la IA en los commits: van solo a nombre de quien los hace.
- Invitado Mario al repositorio (pendiente de que acepte).
- Comprobado otra vez:
  - repicard.es y repicard.com libres;
  - TikTok @repicard libre;
  - Instagram no se puede comprobar sin iniciar sesión;
  - no existe ninguna empresa "Repi SL" ni "Repicard" (sí "Repi Automoción SL" y "Repiaix SL", sin conflicto).
  
  Las marcas (TMview y OEPM) hay que buscarlas a mano, porque tienen protección contra consultas automáticas.
- Orden acordado: comprobar marcas → comprar dominios → correo de empresa (Google Workspace) → Instagram y TikTok con hola@repicard.es.
- **Siguiente:** comprar dominios, TMview, invitar a Mario, instalar Node.js, pedir Apple Developer y Google Wallet, y crear el proyecto Next.js (fase 0).

### 18/12/2026: Diego

- Analizada Bring (bringcard.com): funciones, precios (29/59 €) y tono.
- Revisada la competencia en España.
- Muchas rondas de nombres. Se descartaron los que son palabras en español: **el nombre tiene que ser corto, sencillo, que mole y no una palabra en español**.
- Resueltas las dudas iniciales y apuntadas en `TODO.md`:
  - protección de datos;
  - SL o autónomo;
  - cobros con Stripe y SEPA;
  - Android;
  - sectores;
  - captación.
