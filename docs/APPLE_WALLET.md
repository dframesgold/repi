# Poner en marcha Apple Wallet

El código ya está. Falta la cuenta de Apple Developer (99 $ al año) y su certificado.

## 1. Identificador del pase

En [developer.apple.com/account](https://developer.apple.com/account) → Certificates, Identifiers & Profiles → Identifiers → **+** → **Pass Type IDs**.

- Descripción: `Repi`.
- Identificador: `pass.com.somosrepi.loyalty`. ⚠️ **No se puede cambiar nunca**: va dentro de cada tarjeta.

## 2. Certificado

En la terminal, en una carpeta **fuera del repositorio**:

```bash
openssl req -new -newkey rsa:2048 -nodes -keyout pass.key -out pass.csr -subj "/CN=Repi"
```

En la web de Apple, abre el identificador → **Create Certificate** → sube `pass.csr` → descarga `pass.cer`. Descarga también **Worldwide Developer Relations - G4** en [apple.com/certificateauthority](https://www.apple.com/certificateauthority/).

```bash
openssl x509 -inform DER -in pass.cer -out pass.pem
openssl x509 -inform DER -in AppleWWDRCAG4.cer -out wwdr.pem
```

`pass.key` es secreta: guárdala en el gestor de contraseñas, junto con `pass.pem`. El certificado caduca: apunta la fecha un mes antes.

## 3. Variables

En `.env.local` y en Vercel:

| Variable | Valor |
|---|---|
| `APPLE_TEAM_ID` | Team ID de la cuenta (Membership details) |
| `APPLE_PASS_TYPE_ID` | `pass.com.somosrepi.loyalty` |
| `APPLE_PASS_CERT_PEM_BASE64` | `base64 -i pass.pem` |
| `APPLE_PASS_KEY_PEM_BASE64` | `base64 -i pass.key` |
| `APPLE_WWDR_CERT_PEM_BASE64` | `base64 -i wwdr.pem` |
| `NEXT_PUBLIC_APP_URL` | `https://app.somosrepi.com` ⚠️ tiene que funcionar antes de dar la primera tarjeta, y no se cambia nunca |

## 4. Base de datos

Aplicar `supabase/migrations/20261222010000_apple_wallet.sql` en el SQL Editor de Supabase.

## 5. Prueba con el iPhone

1. Crear una tarjeta desde el QR del mostrador y pulsar **Añadir a Apple Wallet**.
2. Sellarla con el escáner. En unos segundos la tarjeta debe cambiar sola.
3. Si no cambia, mirar los registros de Vercel: ahí salen los errores del aviso y los que manda el iPhone.

## Antes de vender

- Apple restringe firmar con nuestro certificado pases de otros negocios. Hay que leer el anexo de Wallet de la licencia de Apple Developer y decidir si las tarjetas las emite Repi o cada comercio.
- El botón definitivo tiene que ser la insignia oficial «Añadir a Apple Wallet» que publica Apple.
