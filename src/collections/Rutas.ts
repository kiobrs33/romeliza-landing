import type { CollectionConfig } from 'payload'

import { anyone } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'
import { DIAS, opciones, SERVICIOS_BUS } from '../lib/opciones'
import { slugify } from '../lib/slugify'

// Reexportado para quien ya lo importaba desde aquí.
export { SERVICIOS_BUS }

export const Rutas: CollectionConfig = {
  slug: 'rutas',
  labels: { singular: 'Ruta', plural: 'Rutas y horarios' },
  admin: {
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'precioDesde', 'destacada', 'activa'],
    group: 'Pasajes',
  },
  access: { read: anyone },
  defaultSort: 'orden',
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.origen && data?.destino) {
          data.titulo = `${data.origen} → ${data.destino}`
          if (!data.slug) data.slug = slugify(`${data.origen}-a-${data.destino}`)
        }
        return data
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'titulo', type: 'text', admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        { name: 'origen', type: 'text', required: true },
        { name: 'destino', type: 'text', required: true },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'URL de la ruta. Se genera sola: arequipa-a-lima' },
    },
    { name: 'activa', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    {
      name: 'destacada',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Se muestra en la página de inicio' },
    },
    { name: 'orden', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'imagen', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'precioDesde', label: 'Precio desde (S/)', type: 'number', min: 0 },
        { name: 'duracion', label: 'Duración aprox.', type: 'text', admin: { description: 'Ej.: 16 h' } },
      ],
    },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'horarios',
      type: 'array',
      labels: { singular: 'Salida', plural: 'Salidas' },
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'hora', type: 'text', required: true, admin: { description: 'Ej.: 07:30 p. m.' } },
            { name: 'servicio', type: 'select', options: opciones(SERVICIOS_BUS) },
            { name: 'dias', label: 'Días', type: 'select', hasMany: true, defaultValue: ['diario'], options: opciones(DIAS) },
          ],
        },
        { name: 'terminal', label: 'Terminal de salida', type: 'text' },
      ],
    },
    {
      name: 'mensajeWhatsApp',
      label: 'Mensaje de WhatsApp (opcional)',
      type: 'textarea',
      admin: { description: 'Si lo dejas vacío se usa un mensaje automático con origen y destino.' },
    },
    {
      name: 'whatsapp',
      label: 'WhatsApp de venta (opcional)',
      type: 'text',
      admin: { description: 'Si lo dejas vacío se usa el WhatsApp principal de la configuración.' },
    },
  ],
}
