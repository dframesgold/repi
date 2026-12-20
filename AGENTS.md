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
