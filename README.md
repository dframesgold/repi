# Repi

Tarjetas de fidelización en **Apple Wallet y Google Wallet** para negocios locales. El cliente no descarga ninguna app: escanea un QR en el mostrador, añade la tarjeta a su móvil y acumula sellos en cada visita.

Empezamos en Madrid. Web: **somosrepi.com** (en construcción).

## Documentos

| Archivo | Para qué |
|---|---|
| [MEMORY.md](MEMORY.md) | Por dónde vamos, qué hemos decidido y registro de progreso. **Empieza por aquí.** |
| [TODO.md](TODO.md) | Tareas pendientes de negocio y de desarrollo |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Cómo está montado Repi, qué tecnología usamos y el plan por fases |
| [AGENTS.md](AGENTS.md) | Instrucciones para las IAs que trabajan en el repo |

## Cómo empezar a trabajar en el repo

1. Acepta la invitación al repositorio en GitHub (te llega por email).
2. Instala:
   - [git](https://git-scm.com/);
   - [Node.js LTS](https://nodejs.org/);
   - [GitHub CLI](https://cli.github.com/);
   - VS Code con Claude Code (u otra IA).
3. Inicia sesión en GitHub desde la terminal: `gh auth login`.
4. Clona el repo: `gh repo clone dframesgold/repi`.
5. Abre la carpeta con tu IA y dile: *"Lee AGENTS.md y MEMORY.md y dime por dónde vamos"*.
6. Al acabar cada sesión, pídele que actualice `MEMORY.md`.

## Forma de trabajar

- `main` siempre funciona. Cada tarea va en una rama y se abre un Pull Request para que el otro lo revise.
- Las claves y certificados **nunca** se suben a GitHub: van en `.env.local` y en Vercel.
