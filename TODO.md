# To-do: Repi

Última actualización: 21/12/2026

---

## 1. Nombre: decidido ✅

**Marca: Repi.** **Dominio: somosrepi.com**, comprado el 20/12/2026 en Porkbun, que también lleva el DNS y el reenvío de correo. Al final no se compraron repicard.es ni repicard.com.

- [x] Comprar el dominio (somosrepi.com).
- [ ] Comprobar en Porkbun que la **renovación automática** está activada: si caduca, lo puede comprar otro.
- [ ] Opcional: comprar también somosrepi.es (libre a 20/12/2026, unos 10 € al año) para que nadie lo use, y redirigirlo a somosrepi.com.
- **Comprobado el 19/12/2026** (cuando el plan era repicard):
  - repicard.es y repicard.com siguen libres.
  - En TikTok están libres @repicard, @repi.card, @repicard.es y @repi_card (@repi está cogido).
  - En Instagram no se puede comprobar sin iniciar sesión: se verá al crear la cuenta.
  - No existe ninguna empresa "Repi SL" ni "Repicard". Hay "Repi Automoción SL" (Barcelona, recambios) y "Repiaix SL" (Girona), así que "Repicard SL" no choca.
  - Las marcas hay que buscarlas a mano: TMview bloquea las consultas automáticas y la OEPM tiene captcha.
- [x] **Buscar en TMview** (hecho el 21/12/2026: "repi" está libre). Detalles de la búsqueda: "Repi", "Repicard" y "Rappi". TMview incluye las marcas españolas (OEPM) y las europeas (EUIPO).
  - Filtros: Offices **ES**, **EM** y **WO**; estado "Registered" y "Filed".
  - Repasarlo también en el Localizador de la OEPM (consultas2.oepm.es/LocalizadorWeb) con "que contengan: repi".
  - Mirar las clases:
  - 9 (software)
  - 35 (publicidad y fidelización)
  - 42 (software online)
  
  Comprobar sobre todo:
  - si Rappi tiene la marca en España o en la UE (tiene la tarjeta RappiCard y se opone a marcas parecidas);
  - qué tiene registrado "repi", una app de software para farmacéuticas (ActOne).
- [x] **Abrir las cuentas de Instagram y TikTok** (hecho el 20/12/2026). Mario se encarga de las redes, el logo y los vídeos.
- [ ] **APLAZADO (21/12/2026): registrar la marca "Repi" en la OEPM** cuando veamos que el negocio funciona. Ojo: que esté libre no la reserva, es de quien la solicita primero.
  - Cuándo: antes de que Mario publique mucho con el nombre y antes de imprimir folletos.
  - Dónde: sede electrónica de la OEPM (sede.oepm.gob.es) → Marcas → solicitud de marca. Hace falta identificarse con certificado digital, DNIe o Cl@ve.
  - Qué pedir:
    - **Marca denominativa** con el texto **REPI** (protege la palabra con cualquier letra o logo);
    - titular: Diego, como persona física. Cuando exista la SL, se le cede.
  - Clases y productos. Comprobar en TMclass (tmclass.tmdn.org) que los textos son aceptados:
    - **35:** gestión de programas de fidelización de clientes; publicidad.
    - **42:** software como servicio (SaaS) para crear y gestionar tarjetas de fidelización digitales.
    - **9:** software descargable para tarjetas de fidelización.
    - Si hay que ahorrar, 35 y 42 son las importantes.
  - Coste: unos 300-350 € las 3 clases (unos 220 € con 2). La propia web calcula el total al pagar.
  - Después: la OEPM la publica, hay 2 meses para que alguien se oponga y, si no hay problemas, se concede en unos 4-6 meses. Dura 10 años, renovables.
  - La marca europea (850 € solo la primera clase) puede esperar.
- [ ] **Al crear la SL**, la gestoría pide al Registro Mercantil Central un certificado de que el nombre está libre (unos 15-20 €). El nombre de la empresa puede ser distinto de la marca, por ejemplo "Repi Card SL".
- Plan B si TMview sale mal: Rekku (rekku.es), Okku (okku.es) o Velto (velto.es está a la venta).
- Descartados: Rapi (suena igual que RappiCard), Kuru, Loyo, Fidly, Kambak, Boomi, Loopu, Tappi.

---

## 1b. Desarrollo (ver `docs/ARQUITECTURA.md`, sección 8)

- [x] Crear el repositorio en GitHub con TODO, MEMORY y la arquitectura.
- [x] Invitar a Mario al repositorio.
- [x] Instalar Node.js, GitHub CLI y git en el ordenador de Diego. (Mario lo hará cuando programe.)
- [ ] **Vercel (Diego):** vercel.com/signup → "Continue with GitHub" (dframesgold) → plan Hobby (gratis) → importar `repi` → Deploy → dominio somosrepi.com (DNS en Porkbun, sin tocar MX ni el TXT de SPF).
- [ ] **Supabase (Mario):**
  1. supabase.com → entrar con GitHub → crear la organización **Repi** (Free) → New project:
     - nombre `repi`;
     - región **Central EU (Frankfurt)**;
     - contraseña de la base de datos generada y guardada en el gestor de contraseñas.
  2. **Invitar a Diego** a la organización: Organization settings → Team → Invite, como Owner.
  3. Aplicar la migración `supabase/migrations/20261221000000_initial_schema.sql`, con la CLI de Supabase (`npx supabase link` + `npx supabase db push`) o pegándola en el SQL Editor.
  4. Probar el RLS con dos negocios de prueba.
  5. Pasar a Diego por el gestor de contraseñas (no por WhatsApp ni por GitHub):
     - Project URL;
     - publishable key (antes "anon");
     - secret key (antes "service_role").
     
     Van en `.env.local` de cada uno y en las variables de entorno de Vercel.
- [ ] **Gestor de contraseñas compartido** con Mario (Bitwarden, gratis para 2 personas): ahí van todas las contraseñas y claves.
- [ ] Resend (emails): más adelante.
- [x] Crear el proyecto Next.js (esqueleto con las 4 pantallas, API de prueba y comprobación automática en GitHub). PR #1 fusionado el 20/12/2026.
- [ ] Conectarlo a Supabase y desplegarlo en Vercel (hacen falta las cuentas).
- [ ] Conseguir un iPhone y un Android (mejor Samsung y Xiaomi) para pruebas.
- Las fases 1 a 4 (tarjeta de sellos, mensajes, cobros y extras) están en `docs/ARQUITECTURA.md`.

---

## 2. Protección de datos (mirarlo bien)

Cada negocio es el **responsable** de los datos de sus clientes. Nosotros somos el **encargado del tratamiento**: guardamos y usamos esos datos por cuenta del negocio.

- [ ] Decidir qué datos pedimos: los mínimos (nombre y cumpleaños, sin teléfono ni email).
- [ ] Poner una casilla de consentimiento para recibir avisos y ofertas al añadir la tarjeta (lo exige la ley de comercio electrónico, LSSI).
- [ ] Política de privacidad para el cliente final, visible al añadir la tarjeta.
- [ ] Contrato de encargado del tratamiento (art. 28 RGPD) con cada negocio, dentro de los términos que aceptan al darse de alta.
- [ ] Lista de proveedores que tocan datos (hosting, Apple, Google, Stripe, email).
- [ ] Registro de actividades de tratamiento (un documento interno).
- [ ] Aviso legal y política de cookies en nuestra web.
- [ ] Servidores dentro de la UE.
- [ ] Leer las guías de la AEPD (aepd.es) para hacerse una idea, gratis.
- [ ] Pedir presupuesto a un abogado o consultora de protección de datos para que nos prepare las plantillas (unos cientos de euros, una sola vez) y preguntar si la gestoría lo incluye. **Antes de cobrar al primer cliente.**

---

## 3. Correo, web, WhatsApp Business y banco

- [x] Preparar la web de Repi con demo y calculadora en Next.js.
- [x] Prototipo de panel con clientes ficticios, tarjeta, sellos, canjes y estadísticas locales.
- [ ] Verificar el buzón ventas@somosrepi.com antes de publicar y revisar el piloto.
- [ ] Conectar el panel con autenticación y Supabase con aislamiento por negocio.
- [x] Correo con el dominio: creado el 20/12/2026 en somosrepi.com con el reenvío de correo de Porkbun.
- [ ] Más adelante, si hace falta enviar desde @somosrepi.com con buena entregabilidad o tener Drive compartido: **Google Workspace** (unos 7-8 € al mes por persona) o Zoho Mail (tiene plan gratis).
  - Dos usuarios (el mío y el de Mario) y **ventas@somosrepi.com** (el correo principal) como grupo gratis que llega a los dos.
  - Pasos:
    1. Alta en workspace.google.com con el dominio somosrepi.com.
    2. Verificar el dominio con el registro TXT que da Google (se pone en el panel DNS de Porkbun).
    3. Poner los registros MX de Google.
    4. Poner SPF (`v=spf1 include:_spf.google.com ~all`), activar DKIM en la consola de Google y poner DMARC (`v=DMARC1; p=none`). Así los emails a negocios no caen en spam.
    5. Crear el usuario de Mario y el grupo hola@.
- [ ] **Usar el correo de empresa (no el personal) para todas las cuentas:** Apple Developer, Google Wallet, Stripe, Vercel, Supabase, Instagram, TikTok… Guardar las contraseñas en un gestor compartido (Bitwarden) y activar la verificación en dos pasos.
- [ ] WhatsApp Business (app gratis) con un número aparte (una SIM barata):
  - perfil con logo, web y horario;
  - mensaje de bienvenida y de ausencia;
  - respuestas rápidas (precio, cómo funciona, demo);
  - etiquetas para clientes: "contactado", "en prueba", "paga".
- [ ] **Cuenta bancaria de empresa:** se abre a nombre de la empresa, así que va después de crearla. Las opciones online, como Qonto o BBVA, son rápidas y tienen IBAN español.

---

## 4. Cobros: domiciliación bancaria (SEPA)

**Qué es:** el negocio nos autoriza a cobrarle cada mes directamente de su cuenta bancaria, como el recibo de la luz. Firma una **orden de domiciliación (mandato SEPA)** con su IBAN, una sola vez.

- Hay dos modalidades:
  - **CORE** (la normal): el pagador puede pedir que le devuelvan un cobro hasta 8 semanas después, sin dar motivos.
  - **B2B**: solo para empresas y sin devolución, pero el banco del cliente tiene que registrar el mandato. Más lío para un negocio pequeño.
- Para nosotros: **CORE**.

**Cómo se hace:**

- **Opción fácil, con Stripe (recomendada):**
  1. Activar "Adeudo directo SEPA" en el panel de Stripe.
  2. Al darse de alta, el negocio escribe su IBAN y acepta el mandato online. Stripe genera el texto del mandato y lo guarda.
  3. Stripe cobra solo cada mes (unos 0,35 € por cobro, aprox.) y reintenta si falla.
  4. El primer cobro tarda unos días en confirmarse; puede fallar si no hay saldo.
- **Opción con el banco (más barata pero más manual):**
  1. Pedir al banco el **identificador de acreedor SEPA** y el servicio de **remesas de recibos**.
  2. Guardar firmado el mandato de cada cliente.
  3. Cada mes, generar un fichero de recibos (formato SEPA, "cuaderno 19.14"; programas como Holded lo hacen) y subirlo al banco.

**Tareas:**

- [ ] Abrir Stripe (cuando haya empresa o autónomo) y activar tarjeta + SEPA.
- [ ] Conectar Stripe a un programa de facturación compatible con **VeriFactu** (Holded, Quaderno…). Para sociedades es obligatorio desde el 1 de enero de 2027, si no lo vuelven a aplazar: confirmarlo con la gestoría.
- [ ] Poner los precios siempre "+ IVA".

---

## 5. Forma legal: ¿SL, autónomo o qué?

Durante el mes de prueba gratis **no hace falta nada**, porque no facturamos. Hay que decidirlo antes del primer cobro.

| Opción | A favor | En contra |
|---|---|---|
| **A. Uno de los dos se hace autónomo** y factura los primeros meses | Alta gratis y en el día (Hacienda, modelo 036, y Seguridad Social por Import@ss). Tarifa plana de unos 80 € al mes el primer año. Sin gestoría cara | Responde con su patrimonio personal. Todo va a su nombre (clientes, Stripe, Apple). El reparto con el otro socio es solo de palabra o con un contrato privado. Pasar después a una SL da papeleo |
| **B. SL entre los dos desde el principio** | Responsabilidad limitada. 50/50 claro y por escrito. Las empresas nuevas pagan un 15 % de impuesto de sociedades los 2 primeros años con beneficios. Da más confianza a los clientes | Constitución: 300-600 €. Gestoría: 60-150 € al mes. **Si los dos trabajamos en ella, los dos tenemos que ser autónomos societarios**: tarifa plana el primer año (confirmar) y luego más de 300 € al mes cada uno |
| **C. Esperar**: validar gratis y crear la SL cuando haya, por ejemplo, 5-10 negocios que quieran pagar | No gastamos nada hasta saber que funciona | No podemos cobrar hasta tenerla. Se tarda unos días o semanas en montar |

**Mi inclinación:** C, y en cuanto haya clientes que quieran pagar, B. Si hay prisa por cobrar antes, A durante unos meses.

- [ ] Pedir presupuesto a 2-3 gestorías (constitución + cuota mensual) y preguntar:
  - ¿tenemos derecho los dos a la tarifa plana como societarios?
  - ¿cuándo nos aplica VeriFactu?
  - ¿incluís los textos de protección de datos?
- [ ] Si alguno cobra el paro, preguntar por **capitalizar el paro** para montar la empresa.

---

## 6. Pedir Apple Wallet y Google Wallet (empezar ya, tarda)

**Apple:**

- [ ] Darse de alta en el **Apple Developer Program** (99 € al año), **a título personal** (decidido el 20/12/2026; se pasa a empresa cuando exista la SL).
  - Opción más fácil: app **Apple Developer** en el iPhone → pestaña Cuenta → Inscribirse → foto del DNI → pagar desde la app.
  - Opción web: developer.apple.com/programs/enroll → tipo "Individual / Sole Proprietor".
  - Hace falta un Apple ID con verificación en dos pasos (vale el personal del iPhone).
  - Apple suele aprobarlo en 1-2 días y manda el email "Welcome to the Apple Developer Program".
- [ ] (Juntos, cuando esté aprobado) Crear un **Pass Type ID** y su certificado (en Certificates, Identifiers & Profiles). Con eso el servidor firma las tarjetas y envía las actualizaciones.
- No hace falta pasar la revisión de la App Store para las tarjetas.

**Google (gratis):**

- [x] Crear una **cuenta de Google con el correo de la empresa** (accounts.google.com → Crear cuenta → "Usar mi dirección de correo actual"), para que sea de Repi y no personal.
- [x] **Cuenta de emisor** (pay.google.com/business/console, con la cuenta de Google de la empresa):
  1. Rellenar el nombre público del negocio (**Repi**) y aceptar las condiciones.
  2. En la tarjeta "Google Wallet API": **Create a pass** → **Build your first pass** → aceptar las condiciones de la Google Wallet API.
  3. Apuntar el **Issuer ID** (un número largo que sale en la página de la Google Wallet API). No es secreto, pero no se cambia nunca.
- [x] **Google Cloud** (console.cloud.google.com, con la misma cuenta):
  1. Crear un proyecto llamado `repi`.
  2. APIs y servicios → Biblioteca → buscar "Google Wallet API" → **Habilitar**.
  3. IAM y administración → Cuentas de servicio → **Crear cuenta de servicio** (nombre `repi-wallet`, sin roles) → Listo.
  4. Abrir esa cuenta → pestaña Claves → Agregar clave → Crear clave nueva → **JSON**. Se descarga un archivo.
     - ⚠️ Es una clave secreta. Guardarla en el gestor de contraseñas y en la carpeta `certs/` del proyecto, que no se sube a GitHub. Nunca por chat ni por email.
  5. Copiar el email de la cuenta de servicio (acaba en `@...iam.gserviceaccount.com`).
- [x] **Autorizar la cuenta de servicio**: en la Pay & Wallet Console → **Users** → invitar ese email con acceso **Developer**.
- [ ] **Cuentas de prueba** (pendiente: añadir la cuenta del Android cuando lo tengamos; tu Gmail personal ya puede probar porque es Developer): Google Wallet API → **Manage** → **Set up test accounts** → añadir la cuenta de Google del móvil Android → Update testers.
  - Mientras estemos en modo prueba, solo esas cuentas (y los admins y developers) pueden guardar tarjetas, y salen con "[TEST ONLY]".
- [ ] (Juntos) Crear la tarjeta de fidelización y probarla en el Android.
- [ ] **Pedir acceso de publicación.** Google lo revisa y, hasta que lo aprueba, los clientes reales no pueden añadir la tarjeta.

---

## 7. Producto: enseñar cada mes cuántas visitas les hemos traído (IMPORTANTE)

Si el dueño no ve que le traemos clientes, se da de baja cuando revisa gastos. Cómo hacerlo:

- **No hace falta una web distinta por negocio.** Una sola web con login, donde cada negocio entra con su cuenta y ve solo sus datos, como Booksy o Stripe.
- Cada negocio tiene además su **página pública** (por ejemplo, nombre.es/barberia-paco), que es la que abre el QR del mostrador para añadir la tarjeta.
- Qué enseñar en el panel:
  - tarjetas nuevas este mes;
  - visitas (sellos);
  - premios canjeados;
  - **clientes que volvieron después de un mensaje**;
  - **dinero estimado** = visitas × ticket medio (el dueño pone su ticket medio). Indicar siempre que es una estimación.
- **Lo más importante: un informe mensual automático por email o WhatsApp**, porque la mayoría de dueños nunca entrará al panel. Por ejemplo: "En noviembre: 34 tarjetas nuevas, 112 visitas, 18 clientes recuperados ≈ 630 €".

- [ ] Decidir qué datos guardamos para poder calcularlo (visitas con fecha, mensajes enviados y quién vino después).
- [ ] Diseñar el panel y el informe mensual.
- [ ] Si empezamos con una plataforma de marca blanca, comprobar que tenga estadísticas así.

---

## 8. Reseñas en Google

- [ ] Función: después de una visita (por ejemplo, la 2ª), la tarjeta manda un aviso: "¿Qué tal? Si te ha gustado, déjanos una reseña", con el enlace de reseñas del negocio (lo saca de su Perfil de Empresa de Google).
- **Sin dar sellos ni premios a cambio:** Google lo prohíbe.
- **Pedirla a todos los clientes, no solo a los contentos:** filtrar también va contra sus normas.
- [ ] Que el dueño pueda pegar su enlace de reseñas en el panel.

---

## 9. Precio fundador

- [ ] **Para los 20 primeros: 19 € al mes + IVA para siempre** (mientras no se den de baja), a cambio de una opinión por escrito y un vídeo corto (30-60 s).
- [ ] Dejarlo por escrito (vale un email) con permiso para usar su nombre, logo y vídeo.
- [ ] Llevar una lista de quién tiene precio fundador.

---

## 10. Instagram y TikTok

- [x] **Crear las cuentas de Instagram y TikTok** (hecho el 20/12/2026). Responsable: **Mario** (redes, logo y vídeos). Revisar que estén bien configuradas:
  - **Instagram:**
    - Pasarla a cuenta profesional → Empresa.
    - Bio y enlace a somosrepi.com.
  - **TikTok:**
    - Pasarla a cuenta de empresa.
    - Ojo: en las cuentas de empresa solo se puede usar música de la biblioteca comercial.
  - Reservar también el mismo usuario en YouTube y crear la página de LinkedIn.
  - Mismo usuario, foto (el logo) y bio en todas.
- [ ] Primeros vídeos:
  1. "Montamos una startup en Madrid: día 1".
  2. Los 50 nombres que descartamos (la historia de Rapi y Rappi).
  3. Preguntando por la calle a dueños de cafeterías si usan tarjeta de sellos.
  4. Por qué la tarjeta de cartón no funciona.
  5. La demo: la tarjeta entra en el Wallet en 10 segundos (cuando el producto funcione).
- [ ] **Contar el proceso en público**: "Día 1 vendiendo nuestra startup puerta a puerta en Madrid", los "no", el primer cliente…
- [ ] **Mostrar casos con datos reales**, con permiso del negocio: "Esta cafetería ha recuperado 40 clientes este mes".
- [ ] Vídeo demo: la tarjeta entra en el Wallet en 10 segundos.
- [ ] Pedir permiso antes de grabar dentro de un local y no sacar caras de clientes sin permiso.
- [ ] Publicar el mismo vídeo en los dos sitios, 3-4 veces por semana.

---

## Otras cosas pendientes (de la primera conversación)

- [x] **Decidir quién programa**: Diego con IA (decidido el 20/12/2026).
- [ ] **Definir qué es "sale bien"** antes de la prueba. Por ejemplo: de 10 negocios, al menos 5 pagan, y cada uno consigue más de 50 tarjetas en 30 días.
- [x] **Móviles para probar**: tenemos un iPhone y un Android (21/12/2026). Más adelante, preparar una tarjeta web para Huawei.
- [ ] **Mirar a la competencia** (Loyaltygo, Booksy, SumUp Fidelidad, Loyapp, Pushwoosh) y decidir el precio.
- [ ] **Elegir 1-2 sectores y un barrio de Madrid** para empezar (por ejemplo, cafeterías y barberías). Sectores posibles:

  | Negocio | Frecuencia | Mecánica típica | Qué les vendemos |
  |---|---|---|---|
  | Cafetería o panadería | Diaria | 10 cafés → 1 gratis | Escaneo en 1 segundo, porque hay cola |
  | Barbería o peluquería | Cada 3-6 semanas | 5 cortes → premio | Aviso de "te toca corte" y botón de reservar |
  | Uñas o estética | Cada 2-4 semanas | Sellos y regalo de cumpleaños | Bonos de sesiones |
  | Bar con menú del día | Semanal | 5 menús → postre gratis | Ofertas para días flojos |
  | Lavacoches | Mensual | 6º lavado gratis | Bonos de prepago |
  | Gimnasio, yoga o pilates | Varias veces por semana | Bonos y asistencia | Recuperar a los que dejan de venir |

  Mismo producto con plantillas por sector, no un producto distinto para cada uno. Ojo: Booksy ya incluye tarjetas de sellos para peluquerías.
- [ ] **Folleto A5 con un QR** que añada una tarjeta de ejemplo a su móvil: el folleto es la demo.
