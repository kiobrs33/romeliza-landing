import type { GlobalConfig } from 'payload'

import { anyone } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

export const Nosotros: GlobalConfig = {
  slug: 'nosotros',
  label: 'Nosotros',
  admin: { group: 'Contenido' },
  access: { read: anyone },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'titulo', type: 'text', defaultValue: 'Sobre Romeliza' },
    { name: 'imagen', type: 'upload', relationTo: 'media' },
    { name: 'historia', type: 'richText' },
    {
      type: 'row',
      fields: [
        { name: 'mision', label: 'Misión', type: 'textarea' },
        { name: 'vision', label: 'Visión', type: 'textarea' },
      ],
    },
    {
      name: 'valores',
      type: 'array',
      fields: [
        { name: 'titulo', type: 'text', required: true },
        { name: 'descripcion', type: 'textarea' },
      ],
    },
    {
      name: 'flota',
      type: 'array',
      labels: { singular: 'Bus / servicio', plural: 'Flota' },
      fields: [
        { name: 'nombre', type: 'text', required: true },
        { name: 'descripcion', type: 'textarea' },
        { name: 'imagen', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'galeria',
      label: 'Galería',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
  ],
}
