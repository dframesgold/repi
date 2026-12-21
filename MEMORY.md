# MEMORY: Repi

Memoria compartida del proyecto. Aquí apuntamos **qué hemos hecho, qué hemos decidido y por dónde vamos**, para que Diego, Mario y sus IAs sepan siempre en qué punto está el proyecto.

> **Para las IAs:** lee este archivo entero al empezar una sesión. Al terminar, añade una entrada arriba del todo del **Registro** y actualiza **Estado actual** si ha cambiado. Las instrucciones completas están en `AGENTS.md`.

---

## Estado actual

*Actualizar en cada sesión.*

- **Fase:** 0 → 1. Empezamos a programar: esqueleto del proyecto (paso 1 del plan).
- **Última actualización:** 20/12/2026
- **Reparto:**
  - **Diego + IA:** desarrollo.
  - **Mario:** redes sociales, logo y vídeos.
- **Hecho:**
  - idea, modelo de negocio y nombre (Repi);
  - dominio **somosrepi.com** (Porkbun, con reenvío de correo);
  - cuentas de Instagram y TikTok;
  - lista de tareas, arquitectura y repositorio en GitHub (Mario invitado);
  - **esqueleto del proyecto**: Next.js 16, TypeScript y Tailwind 4, con las 4 pantallas provisionales (web, panel, alta `/t/[code]`, escáner `/escanear/[token]`), `/api/health`, `.env.example` y comprobación automática en GitHub (PR #1, fusionado en `main`).
- **Siguiente (desarrollo):**
  1. Cuentas: Vercel y Supabase (gratis), Apple Developer (99 €/año, a título personal de momento) y Google Pay & Wallet Console.
  2. Publicar en Vercel con somosrepi.com y conectar Supabase.
  3. Prueba con Apple Wallet: una tarjeta de verdad en un iPhone que se actualiza sola.
  4. Prueba con Google Wallet.
  5. Escáner.
- **Siguiente (negocio):** buscar la marca en TMview; activar la renovación automática del dominio.
- **Rama `feature/nucleo-tarjeta`** (Mario): esquema de Supabase con RLS, lógica de sellos y constructores de tarjetas de Google y Apple, con pruebas. Pendiente de revisión de Diego.
- **Bloqueos:** para probar Wallet hacen falta las cuentas de Apple Developer y Google.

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
| 19/12/2026 | Repositorio privado en GitHub. Trabajo con ramas y Pull Requests | Colaborar entre los dos sin pisarnos |
| 19/12/2026 | Código en inglés; documentos, textos de la app, commits y PRs en español | |
| 20/12/2026 | **Dominio: somosrepi.com** (en lugar de repicard). Web en somosrepi.com, panel, escáner y API en app.somosrepi.com, QR en somosrepi.com/t/{código} | Comprado en Porkbun, que lleva también el DNS y el reenvío de correo |
| 20/12/2026 | Reparto: Diego desarrolla con IA; Mario lleva redes, logo y vídeos | |
| 20/12/2026 | Apple Developer a título personal de momento; se pasa a cuenta de empresa cuando exista la SL | No esperar a la SL para desarrollar |
| 19/12/2026 | **Los commits van solo a nombre de quien los hace.** Sin `Co-Authored-By` de la IA ni "Generated with…". Desactivado para Claude Code en `.claude/settings.json` | Decisión de Diego |

---

## Registro de sesiones

*Lo más nuevo arriba. Formato: fecha, quién, qué se hizo, decisiones y siguiente paso.*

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
