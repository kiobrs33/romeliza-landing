import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import { v2 as cloudinary } from 'cloudinary'
import path from 'path'

/**
 * Almacenamiento de las imágenes del CMS en Cloudinary (Payload no trae adaptador oficial).
 * Cada archivo (original y tamaños thumb/card/hero) se sube con un public_id estable
 * `<carpeta>/<nombre-sin-extensión>`, así la URL se puede calcular sin consultar a Cloudinary.
 */
export type OpcionesCloudinary = {
  cloudName: string
  apiKey: string
  apiSecret: string
  /** Carpeta dentro de Cloudinary. */
  carpeta: string
}

const sinExtension = (archivo: string) => archivo.slice(0, archivo.length - path.extname(archivo).length)

export function urlCloudinary(o: Pick<OpcionesCloudinary, 'cloudName' | 'carpeta'>, filename: string) {
  // La extensión al final indica el formato de entrega; q_auto ajusta la calidad al contenido.
  return `https://res.cloudinary.com/${o.cloudName}/image/upload/q_auto/${o.carpeta}/${encodeURI(filename)}`
}

export function adaptadorCloudinary(o: OpcionesCloudinary): Adapter {
  cloudinary.config({ cloud_name: o.cloudName, api_key: o.apiKey, api_secret: o.apiSecret, secure: true })
  const publicId = (filename: string) => `${o.carpeta}/${sinExtension(filename)}`

  return () => ({
    name: 'cloudinary',
    async handleUpload({ file }) {
      await new Promise<void>((resolve, reject) => {
        const subida = cloudinary.uploader.upload_stream(
          { public_id: publicId(file.filename), resource_type: 'image', overwrite: true, invalidate: true },
          (error) => (error ? reject(new Error(`Cloudinary: ${error.message}`)) : resolve()),
        )
        subida.end(file.buffer)
      })
    },
    async handleDelete({ filename }) {
      await cloudinary.uploader.destroy(publicId(filename), { resource_type: 'image', invalidate: true })
    },
    generateURL: ({ filename }) => urlCloudinary(o, filename),
    // /api/media/file/<archivo> (enlaces antiguos) redirige a Cloudinary.
    staticHandler: (_req, { params }) => Response.redirect(urlCloudinary(o, params.filename), 302),
  })
}
