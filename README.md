# Romeliza: landing administrable

Sitio web y CMS de **Transportes Romeliza S.A.C.** (RUC 20273841700), hecho con Next.js 16 y Payload CMS 3.

## Arranque local

```bash
cp .env.example .env          # luego ajusta PAYLOAD_SECRET
pnpm install
pnpm seed                     # carga los 25 departamentos y datos DEMO
pnpm dev                      # http://localhost:3000  ·  panel: http://localhost:3000/admin
```

- La primera vez que entres a `/admin`, crea el usuario administrador.
- Para crearlo desde el seed: `SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... pnpm seed`.

## Qué se administra desde /admin

| Sección | Qué controla |
|---|---|
| **Rutas y horarios** | Origen, destino, precio desde, duración, salidas (hora, servicio, días), imagen, "destacada" (aparece en inicio) y mensaje de WhatsApp. Cada ruta tiene su página SEO en `/rutas/<slug>`. |
| **Oficinas y agencias** | Dirección, teléfono, WhatsApp, horario, servicios y departamento. **El mapa del Perú pinta automáticamente los departamentos que tienen al menos una oficina.** |
| **Departamentos** | Los 25 departamentos (vienen del seed; no hace falta tocarlos). |
| **Preguntas frecuentes** | Por categoría. Con "Mostrar en inicio" aparecen en la home. |
| **Libro de Reclamaciones** | Hojas recibidas desde la web, con correlativo `AAAA-000001` y fecha límite (15 días hábiles). Aquí se registra la respuesta. No se pueden eliminar. |
| **Configuración general** | Razón social, RUC, logo, colores de marca, WhatsApp de ventas, redes, textos legales y SEO. |
| **Página de inicio** | Slides del hero, cifras, beneficios y títulos de las secciones. |
| **Encomiendas y carga** | Servicios, requisitos, WhatsApp de cotización y URL de rastreo opcional. |
| **Nosotros** | Historia, misión, visión, valores, flota y galería. |

Los cambios se publican al instante: los hooks de Payload revalidan la caché de Next.js.

## Producción

- **Base de datos:** si `DATABASE_URL` empieza con `postgres://`, se usa Postgres; si no, SQLite.
- **Correo:** con `SMTP_HOST` y las demás variables `SMTP_*` definidas se envían los correos de constancia del Libro de Reclamaciones. Sin ellas, los correos solo se escriben en la consola.
- **URL del sitio:** `NEXT_PUBLIC_SITE_URL` debe ser el dominio final. Se usa en el sitemap, las URLs canónicas y Open Graph.
- **Comandos:** `pnpm build && pnpm start`.

## Pruebas

`pnpm test:e2e` ejecuta una prueba de humo con Playwright. Recorre la home, el clic en el mapa, la página de una ruta y el envío de un reclamo.

Ojo: cada ejecución registra un reclamo de prueba en la base de datos.

## Pendiente del cliente

Logo, colores, rutas y horarios reales, oficinas con dirección y teléfono, números de WhatsApp, fotos de buses y destinos, historia, misión y visión, textos legales y datos SMTP. Todo lo marcado **DEMO** en el seed debe reemplazarse.

El mapa se generó a partir de los límites departamentales del INEI, vía `github.com/juaneladio/peru-geojson`.
