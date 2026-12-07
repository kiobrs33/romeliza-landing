import type { CollectionConfig } from 'payload'

import { anyone } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Departamentos: CollectionConfig = {
  slug: 'departamentos',
  labels: { singular: 'Departamento', plural: 'Departamentos' },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'codigo'],
    group: 'Red de agencias',
    description:
      'Los 25 departamentos del Perú. Se pintan en el mapa cuando tienen al menos una oficina asociada.',
  },
  access: { read: anyone },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'nombre', type: 'text', required: true },
    {
      name: 'codigo',
      label: 'Código ISO',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Ej.: PE-ARE. Debe coincidir con el mapa; no lo cambies.' },
    },
  ],
}
