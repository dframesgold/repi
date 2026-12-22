# Instrucciones para la IA

Vale para Claude, ChatGPT, Cursor, Copilot o cualquier otra IA que trabaje en este repositorio.

**Repi**: tarjetas de fidelización (de sellos) en Apple Wallet y Google Wallet para negocios locales de España, empezando por Madrid. Lo construyen Diego y Mario con ayuda de IA.

## Al empezar cada sesión

1. Lee **`MEMORY.md`**: estado actual, decisiones tomadas y registro de lo hecho.
2. Si la tarea es técnica, lee **`docs/ARQUITECTURA.md`**. Si es de negocio, lee **`TODO.md`**.
3. No contradigas una decisión de `MEMORY.md` sin decirlo antes y preguntar.

## Al terminar cada sesión (o después de un cambio importante)

1. Añade una entrada **arriba del todo** del Registro de `MEMORY.md` con:
   - fecha y quién ha trabajado;
   - qué se hizo;
   - decisiones;
   - siguiente paso.
2. Actualiza **Estado actual** en `MEMORY.md` si ha cambiado.
3. Si se tomó una decisión nueva, añádela a la tabla de **Decisiones tomadas**.
4. Marca en `TODO.md` (o en `docs/ARQUITECTURA.md`, sección 8) lo que se haya terminado.
5. Si cambia la arquitectura, actualiza `docs/ARQUITECTURA.md`.

## Normas

- **Idioma:**
  - código (variables, funciones, tablas, carpetas) en inglés;
  - documentos, textos de la app, mensajes de commit y Pull Requests en español de España.
- **Autoría de los commits:** cada commit va solo a nombre de la persona que lo hace (Diego o Mario). **Nunca** añadas líneas como `Co-Authored-By` de una IA ni "Generated with…" en commits ni en Pull Requests. Para Claude Code ya está desactivado en `.claude/settings.json`.
- **Ramas:** no subas código directamente a `main`. Crea una rama (`feature/...`, `fix/...`) y abre un Pull Request. Los cambios pequeños en documentos pueden ir directos a `main`.
- **Secretos:** nunca subas a git claves ni certificados. Esto incluye:
  - archivos `.env*` (salvo `.env.example`);
  - certificados de Apple (`.p12`, `.pem`, `.cer`);
  - JSON de cuentas de servicio de Google;
  - claves de Stripe, Supabase o Resend.
  
  Si ves uno a punto de subirse, para y avisa.
- **El repositorio es público** desde el 22/12/2026. Cualquiera puede leer todo el código, el historial, los PRs y sus comentarios:
  - una clave que llegue a un commit está expuesta para siempre, aunque se borre después. Si pasa, avisa: hay que cambiarla (rotarla) en el servicio;
  - no pongas datos personales (correos personales, teléfonos, DNI, cuentas bancarias) ni de clientes en el código, los documentos o los PRs;
  - haz los commits con el correo `…@users.noreply.github.com` de GitHub, no con el personal;
  - no autorices en Vercel el despliegue de un PR que venga del fork de un desconocido: su código se ejecutaría con nuestras claves.
- **Datos personales:**
  - del cliente final solo guardamos nombre, cumpleaños (día y mes) y consentimiento;
  - todas las tablas llevan `business_id` y tienen seguridad por filas (RLS) en Supabase;
  - servidores en la UE.
- **No cambiar nunca** sin acordarlo los dos:
  - la URL del QR (`somosrepi.com/t/{código}`);
  - la `webServiceURL` de Apple;
  - los identificadores de Apple (Pass Type ID) y Google (Issuer ID).
  
  Ver `docs/ARQUITECTURA.md`, sección 5.
- **Probar en móviles reales** (iPhone y Android) todo lo que toque Wallet.
- Antes de añadir una dependencia o un servicio nuevo, comprueba si encaja con el stack de `docs/ARQUITECTURA.md`, sección 3.
- Antes de subir código, pasa `npm run check` (linter, tipos y build). Es lo mismo que comprueba GitHub en cada Pull Request.

## Notas técnicas de Next.js 16

- Usamos **Next.js 16** con **Cache Components** activado (`cacheComponents: true`).
- Los `params` de páginas y rutas son una promesa. En las páginas con segmentos dinámicos (`[code]`, `[token]`), el acceso a `params` va dentro de `<Suspense>`.
- Para tipar se usan `PageProps<'/ruta/[param]'>` y `RouteContext<'/ruta/[param]'>`, que son globales y no se importan.
- El antiguo `middleware` ahora se llama **`proxy`** (`src/proxy.ts`).
- La documentación de la versión instalada está en `node_modules/next/dist/docs/`. **Consúltala antes de escribir código de Next.js.**

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
