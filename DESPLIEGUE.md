# Despliegue en Vercel

El sitio corre en Vercel. La base de datos es PostgreSQL 17 en Easypanel y las
imágenes que se suben desde `/admin` se guardan en Cloudinary.

En local se sigue usando SQLite (`romeliza.db`) y la carpeta `media/`: no hace
falta Postgres para desarrollar.

## Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `postgres://postgres:<clave>@easypanel.digo.net.pe:5438/romza` |
| `PAYLOAD_SECRET` | Cadena larga y aleatoria. No cambiarla después: cierra todas las sesiones. |
| `NEXT_PUBLIC_SITE_URL` | URL pública exacta, sin `/` final. Ej.: `https://romeliza-landing.vercel.app` |
| `CLOUDINARY_CLOUD_NAME` | `dks25ivcf` |
| `CLOUDINARY_API_KEY` | API key de Cloudinary |
| `CLOUDINARY_API_SECRET` | API secret de Cloudinary |
| `CLOUDINARY_FOLDER` | `romeliza` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Opcional: correos del Libro de Reclamaciones |

## Primer despliegue

1. En Vercel: **Add New → Project** e importar `kiobrs33/romeliza-landing`.
2. Framework: Next.js (se detecta solo). No cambiar los comandos: `vercel.json`
   ya define el build (`pnpm run ci`) y la región `gru1` (São Paulo, la más
   cercana al servidor de Arequipa).
3. Cargar las variables de la tabla y pulsar **Deploy**.
4. Si la URL final no coincide con `NEXT_PUBLIC_SITE_URL`, corregir la variable
   y volver a desplegar (**Deployments → … → Redeploy**). Sin esto el inicio de
   sesión en `/admin` puede fallar.

## Cada despliegue

`pnpm run ci` ejecuta `payload migrate` (aplica las migraciones pendientes en
Postgres) y luego `next build`.

## Cambios en colecciones o globals

Con Postgres el esquema no se actualiza solo. Después de cambiar un campo:

```bash
DATABASE_URL=postgres://... pnpm payload migrate:create nombre-del-cambio
```

Subir el archivo generado en `src/migrations/` junto con el cambio; Vercel lo
aplica en el siguiente despliegue.

## Antes de entregar al cliente

- Cambiar la contraseña del administrador desde `/admin` (o crear el usuario
  del cliente y borrar el de prueba).
- Reemplazar el WhatsApp de ejemplo (999 999 999) y las cifras de ejemplo del
  inicio por los datos reales.
- Generar un API secret nuevo en Cloudinary y actualizarlo en Vercel.
- Activar SSL en Postgres o restringir el puerto 5438 en el firewall.
