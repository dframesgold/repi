# MEMORY: Repi

Memoria compartida del proyecto. Aquí apuntamos **qué hemos hecho, qué hemos decidido y por dónde vamos**, para que Diego, Mario y sus IAs sepan siempre en qué punto está el proyecto.

> **Para las IAs:** lee este archivo entero al empezar una sesión. Al terminar, añade una entrada arriba del todo del **Registro** y actualiza **Estado actual** si ha cambiado. Las instrucciones completas están en `AGENTS.md`.

---

## Estado actual

*Actualizar en cada sesión.*

- **Fase:** 0, preparación. Todavía no hay código.
- **Última actualización:** 19/12/2026
- **Hecho:**
  - idea y modelo de negocio;
  - nombre (Repi);
  - lista de tareas (`TODO.md`);
  - arquitectura (`docs/ARQUITECTURA.md`);
  - repositorio en GitHub.
- **Siguiente:**
  - comprar los dominios repicard.es y repicard.com;
  - buscar la marca en TMview;
  - invitar a Mario al repositorio;
  - instalar Node.js en el ordenador de Mario (en el de Diego ya está: v26);
  - pedir Apple Developer y Google Wallet;
  - crear el proyecto Next.js.
- **Bloqueos:** ninguno.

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
| 19/12/2026 | **Los commits van solo a nombre de quien los hace.** Sin `Co-Authored-By` de la IA ni "Generated with…". Desactivado para Claude Code en `.claude/settings.json` | Decisión de Diego |

---

## Registro de sesiones

*Lo más nuevo arriba. Formato: fecha, quién, qué se hizo, decisiones y siguiente paso.*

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
  - captación;
  - pacto de socios.
