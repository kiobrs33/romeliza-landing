import type { GlobalConfig } from 'payload'

import { anyone } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

export const Encomiendas: GlobalConfig = {
  slug: 'encomiendas',
  label: 'Encomiendas y carga',
  admin: { group: 'Contenido' },
  access: { read: anyone },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'titulo', type: 'text', defaultValue: 'Encomiendas y carga' },
    { name: 'introduccion', label: 'Introducción', type: 'textarea' },
    { name: 'imagen', type: 'upload', relationTo: 'media' },
    {
      name: 'servicios',
      type: 'array',
      labels: { singular: 'Servicio', plural: 'Servicios' },
      fields: [
        { name: 'nombre', type: 'text', required: true },
        { name: 'descripcion', type: 'textarea' },
        { name: 'caracteristicas', type: 'array', fields: [{ name: 'texto', type: 'text', required: true }] },
      ],
    },
    {
      name: 'requisitos',
      label: 'Requisitos / recomendaciones',
      type: 'array',
      fields: [{ name: 'texto', type: 'text', required: true }],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'whatsappCotizacion',
          label: 'WhatsApp para cotizar',
          type: 'text',
          admin: { description: 'Vacío = WhatsApp de ventas' },
        },
        {
          name: 'urlRastreo',
          label: 'URL de rastreo (opcional)',
          type: 'text',
          admin: { description: 'Si tienes un sistema de tracking, pega aquí su enlace' },
        },
      ],
    },
  ],
}
