import type { CollectionConfig } from 'payload'

import { anyone } from '../lib/access'
import { opciones, SERVICIOS_OFICINA, TIPOS_OFICINA } from '../lib/opciones'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Oficinas: CollectionConfig = {
  slug: 'oficinas',
  labels: { singular: 'Oficina / Agencia', plural: 'Oficinas y agencias' },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'ciudad', 'departamento', 'tipo'],
    group: 'Red de agencias',
  },
  access: { read: anyone },
  defaultSort: 'orden',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'nombre', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          defaultValue: 'agencia',
          options: opciones(TIPOS_OFICINA),
        },
        {
          name: 'departamento',
          type: 'relationship',
          relationTo: 'departamentos',
          required: true,
        },
        { name: 'ciudad', type: 'text', required: true },
      ],
    },
    { name: 'direccion', label: 'Dirección', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'telefono', label: 'Teléfono', type: 'text' },
        { name: 'whatsapp', label: 'WhatsApp', type: 'text', admin: { description: 'Ej.: 987654321' } },
      ],
    },
    { name: 'horario', type: 'text', admin: { description: 'Ej.: Lun a Dom 6:00 a. m. – 10:00 p. m.' } },
    {
      name: 'servicios',
      type: 'select',
      hasMany: true,
      defaultValue: ['pasajes', 'encomiendas'],
      options: opciones(SERVICIOS_OFICINA),
    },
    {
      name: 'mapsUrl',
      label: 'Enlace de Google Maps',
      type: 'text',
      admin: { description: 'Si lo dejas vacío, se genera a partir de la dirección.' },
    },
    { name: 'orden', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
