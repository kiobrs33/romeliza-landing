import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { es } from '@payloadcms/translations/languages/es'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Departamentos } from './collections/Departamentos'
import { Faqs } from './collections/Faqs'
import { Media } from './collections/Media'
import { Oficinas } from './collections/Oficinas'
import { Reclamaciones } from './collections/Reclamaciones'
import { Rutas } from './collections/Rutas'
import { Users } from './collections/Users'
import { Configuracion } from './globals/Configuracion'
import { Encomiendas } from './globals/Encomiendas'
import { Home } from './globals/Home'
import { Nosotros } from './globals/Nosotros'
import { adaptadorCloudinary } from './lib/cloudinary'
import { etiquetar } from './lib/etiquetas'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseUrl = process.env.DATABASE_URL || 'file:./romeliza.db'
const isPostgres = databaseUrl.startsWith('postgres')

// En producción (Postgres) las imágenes van a Cloudinary; en local (SQLite) quedan en ./media.
const cloudinaryEnv = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.CLOUDINARY_API_KEY || '',
  apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  carpeta: process.env.CLOUDINARY_FOLDER || 'romeliza',
}
const usarCloudinary = isPostgres && !!(cloudinaryEnv.cloudName && cloudinaryEnv.apiKey && cloudinaryEnv.apiSecret)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Romeliza',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icono.svg' }],
    },
    // 06/12/2026 14:30, como se escribe en Perú (por defecto salía "diciembre 6º 2026").
    dateFormat: 'dd/MM/yyyy HH:mm',
    components: {
      graphics: {
        Logo: '/components/admin/Marca#LogoPanel',
        Icon: '/components/admin/Marca#IconoPanel',
      },
      // Escritorio propio: tareas agrupadas con descripción y conteo, y el aviso de reclamos arriba.
      views: { dashboard: { Component: '/components/admin/Escritorio#Escritorio' } },
    },
  },
  i18n: { supportedLanguages: { es }, fallbackLanguage: 'es' },
  collections: [Rutas, Oficinas, Departamentos, Faqs, Reclamaciones, Media, Users].map(etiquetar),
  globals: [Configuracion, Home, Encomiendas, Nosotros].map(etiquetar),
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: isPostgres
    ? postgresAdapter({
        // Pool corto: en Vercel cada función abre el suyo.
        pool: { connectionString: databaseUrl, max: 5 },
        // En Postgres el esquema solo cambia con migraciones (pnpm payload migrate).
        push: false,
        migrationDir: path.resolve(dirname, 'migrations'),
      })
    : sqliteAdapter({ client: { url: databaseUrl } }),
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'no-reply@romeliza.pe',
        defaultFromName: 'Transportes Romeliza',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  sharp,
  plugins: [
    cloudStoragePlugin({
      enabled: usarCloudinary,
      collections: {
        media: {
          adapter: usarCloudinary ? adaptadorCloudinary(cloudinaryEnv) : null,
          disableLocalStorage: true,
          // Las URLs de las imágenes apuntan directo a Cloudinary (sin pasar por el servidor).
          disablePayloadAccessControl: true,
        },
      },
    }),
  ],
})
