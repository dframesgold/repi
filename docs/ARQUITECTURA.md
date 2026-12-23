# Arquitectura de Repi

Cómo está montado Repi, qué tecnología usamos y en qué orden lo construimos. Si cambia algo importante, se actualiza este documento y se apunta en `MEMORY.md`.

Última actualización: 20/12/2026

---

## 1. Las piezas

Repi tiene 6 piezas, pero todas viven en **un solo proyecto de código** (una sola app de Next.js) para que sea fácil de mantener entre dos personas.

| # | Pieza | Dirección | Quién la usa | Qué hace |
|---|---|---|---|---|
| 1 | **Web pública** | somosrepi.com | Dueños de negocios | Explica Repi, precios y "Pruébalo gratis" |
| 2 | **Panel del negocio** | app.somosrepi.com | Dueño | Diseñar la tarjeta, descargar el cartel con QR, ver clientes y estadísticas, mandar mensajes, pagar |
| 3 | **Página de alta** | somosrepi.com/t/{código} | Cliente final | La abre el QR del mostrador. Pide nombre y cumpleaños y muestra los botones "Añadir a Apple Wallet" y "Añadir a Google Wallet" |
| 4 | **Escáner** | app.somosrepi.com/escanear/{token} | Empleados | Web en el móvil del empleado. Abre la cámara, lee la tarjeta del cliente, suma un sello o canjea el premio |
| 5 | **La tarjeta** | Apple Wallet y Google Wallet | Cliente final | La tarjeta de sellos en el móvil. Se actualiza sola y recibe avisos |
| 6 | **Backend** | app.somosrepi.com/api/… | Todo lo anterior | Crea y firma tarjetas, las actualiza, manda avisos, ejecuta tareas diarias y mensuales y recibe los pagos de Stripe |

```mermaid
flowchart LR
  subgraph Cliente final
    QR[Cartel con QR en el mostrador] --> Alta[Página de alta]
    AW[Tarjeta en Apple Wallet]
    GW[Tarjeta en Google Wallet]
  end
  subgraph Negocio
    Panel[Panel del dueño]
    Escaner[Escáner del empleado]
  end
  Alta --> API
  Escaner -->|lee la tarjeta| API
  Panel --> API
  API[Backend Next.js en Vercel UE] --> DB[(Base de datos Supabase UE)]
  API -->|crea, actualiza y avisa| AW
  API -->|crea, actualiza y avisa| GW
  API --> Stripe[Stripe: cobros]
  API --> Email[Resend: emails e informes]
  Cron[Tareas diarias y mensuales] --> API
```

> No hay app en la App Store ni en Google Play. El cliente usa la Wallet que ya tiene en el móvil, y el empleado usa una web que se puede añadir a la pantalla de inicio.

---

## 2. Cómo funciona por dentro

### 2.1 Un cliente se apunta

1. El cliente escanea con la cámara el QR del cartel → se abre `somosrepi.com/t/{código}`.
2. Escribe su nombre y su cumpleaños (día y mes) y marca si quiere recibir avisos y ofertas.
3. Creamos en la base de datos el **cliente** y su **tarjeta**, con un número de serie y un código secreto.
4. Según su móvil:
   - **iPhone:** descargamos un archivo `.pkpass` firmado con nuestro certificado de Apple y el iPhone lo añade a Wallet.
   - **Android:** le mandamos a un enlace "Guardar en Google Wallet" (firmado con nuestra cuenta de Google) y Google crea la tarjeta.
   - **Sin Wallet** (por ejemplo, Huawei): le enseñamos una **tarjeta web** con su QR, que puede guardar en la pantalla de inicio.

### 2.2 El empleado pone un sello

1. El empleado abre el escáner y lee el QR de la tarjeta del cliente.
2. El backend comprueba:
   - que la tarjeta es de ese negocio;
   - que no se ha sellado hace poco (por ejemplo, 1 sello cada 2 horas, para evitar trampas).
3. Guardamos la visita (quién, cuándo y qué empleado) y sumamos el sello.
4. **La tarjeta se actualiza sola en el móvil:**
   - **Apple:** mandamos un aviso vacío por APNs (el servicio de notificaciones de Apple). El iPhone nos pide la tarjeta nueva y la cambia.
   - **Google:** modificamos la tarjeta por la API de Google Wallet.
5. Si llega al número de sellos del premio, la tarjeta muestra "🎁 Premio disponible" y el empleado puede canjearlo.

### 2.3 El dueño manda un mensaje

- **Apple:** cambiamos un campo de la tarjeta que tiene configurado un `changeMessage`. El iPhone muestra el texto como notificación en la pantalla de bloqueo.
- **Google:** añadimos un mensaje a la tarjeta con notificación (`TEXT_AND_NOTIFY`). Google limita cuántos avisos se pueden mandar al día por tarjeta.
- Guardamos a quién le llegó cada mensaje, para poder medir después quién volvió.

### 2.4 Mensajes automáticos (una vez al día)

Una tarea programada revisa a todos los clientes y manda, como mucho, un mensaje al día a cada uno:

| Mensaje | Cuándo |
|---|---|
| Bienvenida | Al añadir la tarjeta |
| "Te echamos de menos" | Tarda más de lo normal en volver (según su ritmo de visitas) |
| "Te falta 1 sello" | Le falta un sello para el premio |
| "Tienes un premio esperando" | Tiene un premio sin usar desde hace 2 semanas |
| Cumpleaños | El día de su cumpleaños o unos días antes |
| Reseña de Google | Después de la 2ª visita, una sola vez y **sin dar nada a cambio** (Google lo prohíbe) |

### 2.5 Informe mensual (el día 1 de cada mes)

Se envía un email (y más adelante un WhatsApp) a cada dueño con:
- tarjetas nuevas, visitas y premios canjeados;
- **visitas traídas por Repi**: visitas que llegaron en los 14 días siguientes a un mensaje;
- **dinero estimado**: visitas traídas × ticket medio que ha puesto el dueño. Indicar siempre que es una estimación.

Esto es lo que evita que se den de baja: la mayoría de dueños nunca entrará al panel.

---

## 3. Tecnología elegida

Criterio: **todo en TypeScript, en un solo proyecto, con servicios que se usen sin montar servidores propios y en la UE**. Es lo más fácil para dos personas que programan con IA.

| Para qué | Qué usamos | Por qué |
|---|---|---|
| Lenguaje | **TypeScript** | Una sola lengua para todo y la que mejor maneja la IA |
| Web, panel, escáner y API | **Next.js** (App Router) | Todo en un solo proyecto y un solo despliegue |
| Diseño | **Tailwind CSS + shadcn/ui** | Componentes bonitos y rápidos de hacer |
| Base de datos, login y archivos | **Supabase** (Postgres), región **Frankfurt** | Base de datos, usuarios y almacenamiento de logos en un solo sitio, dentro de la UE |
| Alojamiento | **Vercel**, funciones en región **Frankfurt (fra1)** | Despliega solo cada vez que subimos código y crea una vista previa por cada Pull Request |
| Tarjetas Apple | **passkit-generator** + APNs | Genera y firma los `.pkpass` y avisa al iPhone de que hay cambios |
| Tarjetas Google | **Google Wallet API** (librería `googleapis`) | Crea y actualiza las tarjetas y manda mensajes |
| Imagen de los sellos | **@vercel/og** (Satori) | Dibuja al momento la imagen con los sellos marcados |
| Cartel PDF con QR | **@react-pdf/renderer** + `qrcode` | El dueño descarga e imprime su cartel |
| Leer QR en el escáner | **@zxing/browser** o `html5-qrcode` | Lee el QR con la cámara del móvil desde la web |
| Emails | **Resend** + React Email | Informes mensuales, avisos al dueño y recuperar contraseña |
| Pagos | **Stripe** (Billing, Checkout y portal del cliente; tarjeta + SEPA) | Suscripciones, 30 días de prueba y domiciliación |
| Tareas programadas | **Vercel Cron** | Mensajes automáticos diarios e informe mensual |
| Errores | **Sentry** (plan gratis) | Para enterarnos cuando algo falla |
| Estadísticas de la web | **Plausible** o **Umami** | Sin cookies, así no hace falta banner de cookies para eso |

### Lo que decidimos NO hacer (de momento)

- **No hacemos apps nativas.** Ni para el cliente ni para el empleado: Wallet y una web bastan.
- **No separamos backend y frontend.** Si algún día hace falta, se separa.
- **No montamos servidores propios** (Hetzner, Docker…). Más trabajo de mantenimiento sin ventaja ahora.

### Costes aproximados (comprobar precios actuales)

| Fase | Coste |
|---|---|
| Desarrollo | **0 €/mes** con planes gratis + **99 €/año** de Apple Developer |
| Con clientes de pago | Vercel Pro (~20 $/mes por persona; el plan gratis **no permite uso comercial**) + Supabase Pro (~25 $/mes, incluye copias diarias) + dominios (~25 €/año) ≈ **50-70 €/mes** |
| Stripe | Comisión por cobro (~1,5 % + 0,25 € con tarjeta; ~0,35 € con SEPA) |

---

## 4. Los datos

Cada negocio solo ve lo suyo. **Todas las tablas llevan `business_id`** y usamos la seguridad por filas de Supabase (RLS) para que un negocio no pueda leer datos de otro. Es básico para la protección de datos.

| Tabla | Qué guarda |
|---|---|
| `businesses` | El negocio: nombre, slug, logo, colores, sector, dirección, enlace de reseñas de Google, ticket medio, plan, ids de Stripe, fin de la prueba |
| `business_members` | Qué usuarios (dueños o encargados) pueden entrar al panel de cada negocio y con qué rol |
| `staff_links` | Un enlace de escáner por empleado: nombre, token secreto, si está activo |
| `programs` | Las reglas de la tarjeta: sellos para el premio, texto del premio, minutos mínimos entre sellos |
| `customers` | El cliente final: nombre, cumpleaños (día y mes), consentimiento para recibir mensajes, fecha de alta. **Nada más** |
| `cards` | Cada tarjeta: cliente, plataforma (apple, google o web), número de serie, código secreto, sellos actuales, premios disponibles, última visita |
| `card_events` | Historial: sello, canje o ajuste manual, con fecha y empleado |
| `apple_registrations` | Qué iPhones tienen cada tarjeta y su token para avisarles |
| `messages` | Mensajes enviados (manuales o automáticos): texto, tipo, grupo de destino, fecha |
| `message_deliveries` | A qué tarjeta llegó cada mensaje y cuándo. Sirve para medir quién volvió |

### Acceso al panel y puesta en marcha

El panel `/panel` utiliza Supabase Auth con correo y contraseña. Al entrar por primera vez, el usuario crea un negocio y queda como propietario. La demo `/panel/demo` está separada y nunca sincroniza sus datos. Las tarjetas nuevas se registran como web, sin emisión de pases.

En el proyecto Repi de Frankfurt ya se aplicaron las tres migraciones de `supabase/migrations`. La primera coincide con la de la rama del núcleo. No volver a aplicarla a mano. La prueba `supabase/tests/panel.sql` comprueba RLS con dos negocios y revierte los datos creados.

- En Vercel, definir `NEXT_PUBLIC_SUPABASE_URL` con la URL del proyecto y `NEXT_PUBLIC_SUPABASE_ANON_KEY` con la **clave publicable**. Volver a desplegar tras configurarlas. El panel no necesita claves secretas.
- En Supabase Auth, configurar el dominio definitivo y permitir la URL exacta de retorno terminada en `/panel`. Comprobar el correo de confirmación y el acceso antes de invitar negocios.
- `panel_read` usa RLS. `panel_write` comprueba la pertenencia y el rol y ejecuta los cambios en una transacción. En el sellado bloquea la tarjeta, valida la versión y respeta el intervalo mínimo, de 120 minutos por defecto. Los canjes se descuentan de los premios disponibles.
- `join_info`, `join_shop`, `card_info`, `scan_info` y `scan_card` son las únicas funciones que puede llamar el rol público (`anon`), que no tiene acceso a ninguna tabla. `panel_staff` gestiona los enlaces de escáner. Las prueba `supabase/tests/alta_escaner.sql`.
- El resumen se actualiza al guardar y al pulsar «Actualizar». Para el piloto se carga el historial del negocio completo.

---

## 5. Direcciones que no se pueden cambiar nunca ⚠️

- **`somosrepi.com/t/{código}`**: está impresa en los carteles de los negocios. Si cambia, todos los carteles dejan de funcionar.
- **La URL del servicio de Apple** (`webServiceURL`, por ejemplo `https://app.somosrepi.com/api/apple`): va dentro de cada tarjeta ya instalada. Si cambia, esas tarjetas dejan de actualizarse.
- **Los identificadores de Apple y Google** (Pass Type ID e Issuer ID): no se pueden cambiar sin rehacer todas las tarjetas.

---

## 6. Estructura del repositorio

```
repi/
├── AGENTS.md              ← instrucciones para cualquier IA (leer primero)
├── CLAUDE.md              ← lo lee Claude Code; apunta a AGENTS.md
├── MEMORY.md              ← estado, decisiones y registro de progreso
├── TODO.md                ← tareas de negocio y de desarrollo
├── README.md
├── docs/
│   └── ARQUITECTURA.md    ← este documento
│
│   (esto se creará en la fase 0)
├── src/
│   ├── app/
│   │   ├── (web)/             ← web pública
│   │   ├── (panel)/           ← panel del negocio
│   │   ├── t/[code]/          ← página de alta del cliente
│   │   ├── escanear/[token]/  ← escáner
│   │   └── api/
│   │       ├── apple/         ← servicio web que llaman los iPhones
│   │       ├── stripe/        ← avisos de pagos de Stripe
│   │       └── cron/          ← tareas diarias y mensuales
│   ├── lib/
│   │   ├── wallet/apple/      ← crear .pkpass y avisar por APNs
│   │   ├── wallet/google/     ← Google Wallet API
│   │   ├── stamps/            ← lógica de sellos, premios y antitrampas
│   │   └── messages/          ← mensajes manuales y automáticos
│   └── emails/                ← plantillas de email
├── supabase/
│   └── migrations/            ← cambios de la base de datos, en orden
└── .env.example               ← lista de claves necesarias (sin valores)
```

Los **secretos** (claves de Stripe, Supabase y Resend, certificado de Apple, JSON de la cuenta de servicio de Google) **nunca van a GitHub**:
- en local, en `.env.local`;
- en producción, en las variables de entorno de Vercel;
- entre nosotros, en un gestor de contraseñas compartido (Bitwarden o 1Password).

---

## 7. Cómo trabajamos

- **`main` siempre funciona.** Cada tarea se hace en una rama (por ejemplo `feature/escaner`) y se abre un **Pull Request**.
- El otro lo revisa (o le pide a su IA que lo revise) y se fusiona. Vercel crea una vista previa de cada PR para probarlo en el móvil.
- **Código** (variables, funciones, tablas) **en inglés**. **Todo lo demás** (documentos, textos de la app, commits y PRs) **en español**.
- **Al empezar**, la IA lee `AGENTS.md` → `MEMORY.md` → `TODO.md`. **Al terminar**, apunta lo hecho en `MEMORY.md`.
- Más adelante, las tareas de desarrollo pueden pasar a GitHub Issues con un tablero (GitHub Projects).
- **Probar siempre en móviles de verdad:** Wallet no funciona bien en los simuladores. Mínimo un iPhone y un Android (mejor un Samsung y un Xiaomi).

---

## 8. Plan de construcción

### Fase 0: Preparación (semana 1)

- [ ] Instalar en los dos ordenadores: Node.js (LTS), git, GitHub CLI (`gh`) y VS Code con Claude Code u otra IA.
- [ ] Cuentas: GitHub (Mario invitado al repo), Vercel, Supabase, Resend, gestor de contraseñas.
- [ ] **Pedir ya** (tardan): Apple Developer Program y cuenta de emisor en Google Pay & Wallet Console.
- [x] Crear el proyecto Next.js (esqueleto con las 4 pantallas, API de prueba y comprobación automática en GitHub).
- [ ] Conectarlo a Supabase y desplegarlo en Vercel (hacen falta las cuentas).
- [ ] Apuntar el dominio a Vercel: somosrepi.com y app.somosrepi.com (el DNS está en Porkbun).

### Fase 1: Tarjeta de sellos, lo mínimo para los pilotos (semanas 2-5)

- [x] Esquema de base de datos con RLS (`supabase/migrations/`), sin aplicar aún.
- [x] Lógica de sellos, premios y antitrampas (`src/lib/stamps/`), con pruebas.
- [x] Contenido de las tarjetas: objeto de Google Wallet con enlace firmado y `pass.json` de Apple (`src/lib/wallet/`), con pruebas. Falta firmar el `.pkpass` y actualizar las tarjetas.

- [x] Registro y login del dueño. Crear el negocio.
- [ ] Configurar la tarjeta: nombre, logo, color, número de sellos y premio.
- [x] Cartel con el QR (se imprime o se guarda en PDF desde el navegador).
- [x] Página de alta y tarjeta web para cualquier móvil.
- [ ] Botón de Google Wallet: hecho, falta probarlo con las claves reales.
- [ ] Botón de Apple Wallet: hecho, falta el certificado y probarlo (`docs/APPLE_WALLET.md`).
- [x] Escáner: sumar sello, canjear premio y antitrampas.
- [ ] La tarjeta se actualiza sola al sellar (APNs en Apple, API en Google).
- [ ] Estadísticas básicas en el panel.
- [ ] Textos legales mínimos (privacidad y casilla de consentimiento).

**Con esto empiezan los pilotos gratis en Madrid.**

### Fase 2: Mensajes y que vuelvan (semanas 6-8)

- [ ] Mensajes manuales a todos o a un grupo.
- [ ] Mensajes automáticos (bienvenida, ~~te echamos de menos~~ hecho en `feature/avisos`, casi premio, premio esperando, cumpleaños).
- [ ] Pedir reseña de Google.
- [ ] Informe mensual por email con "visitas traídas" y dinero estimado.

### Fase 3: Cobrar (cuando haya SL o autónomo)

- [ ] Stripe: 30 días de prueba sin tarjeta, tarjeta + SEPA, portal para cambiar de plan o darse de baja.
- [ ] Facturas compatibles con VeriFactu (Holded o Quaderno conectados a Stripe).
- [ ] Planes Starter/Pro y precio fundador.

### Fase 4: Extras

- [ ] Invitar a un amigo (sellos extra para los dos).
- [ ] Aviso al pasar cerca de la tienda (comprobar si sigue funcionando en las versiones actuales de iOS y Android).
- [ ] Varios locales por negocio y empleados con permisos.
- [ ] Botones de reservar, llamar o pedir en la tarjeta (iPhone).
- [ ] Informe mensual por WhatsApp.

---

## 9. Riesgos técnicos que hay que probar pronto

| Riesgo | Qué hacer |
|---|---|
| Apple y Google tardan en aprobar las cuentas | Pedirlas en la fase 0 |
| Wallet se comporta distinto en cada móvil | Probar desde el primer día en iPhone, Samsung y Xiaomi |
| Google limita los avisos por tarjeta | Respetar "como mucho 1 mensaje al día" y leer los límites actuales en la documentación de Google |
| El certificado de Apple caduca cada año | Poner un recordatorio en el calendario, un mes antes |
| En una cafetería con cola el escaneo tiene que ser instantáneo | Escáner muy simple: abrir, apuntar y listo, menos de 2 segundos |
| Fugas de datos entre negocios | RLS en todas las tablas y tests que lo comprueben |
