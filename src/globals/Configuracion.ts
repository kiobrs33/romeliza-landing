import type { GlobalConfig } from 'payload'

import { anyone } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

const hex = (v: unknown) =>
  !v || /^#[0-9a-fA-F]{6}$/.test(String(v)) || 'Usa un color hexadecimal, por ejemplo #C8102E'

export const Configuracion: GlobalConfig = {
  slug: 'configuracion',
  label: 'Configuración general',
  admin: { group: 'Contenido' },
  access: { read: anyone },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Empresa',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'nombreComercial', type: 'text', required: true, defaultValue: 'Romeliza' },
                {
                  name: 'razonSocial',
                  label: 'Razón social',
                  type: 'text',
                  required: true,
                  defaultValue: 'Transportes Romeliza S.A.C.',
                },
                { name: 'ruc', label: 'RUC', type: 'text', required: true, defaultValue: '20273841700' },
              ],
            },
            { name: 'eslogan', type: 'text' },
            { name: 'direccionFiscal', label: 'Dirección fiscal', type: 'text' },
            { name: 'logo', type: 'upload', relationTo: 'media' },
            {
              type: 'row',
              fields: [
                {
                  name: 'colorPrimario',
                  type: 'text',
                  defaultValue: '#FFC629',
                  validate: hex,
                  admin: { description: 'Botones principales y palabra destacada. Hoy: amarillo #FFC629.' },
                },
                {
                  name: 'colorSecundario',
                  type: 'text',
                  defaultValue: '#0B2559',
                  validate: hex,
                  admin: { description: 'Encabezados, títulos y pie de página. Hoy: azul marino #0B2559.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Contacto',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'whatsapp',
                  label: 'WhatsApp de ventas',
                  type: 'text',
                  required: true,
                  admin: { description: 'Número al que llegan las compras de pasajes' },
                },
                { name: 'telefono', label: 'Teléfono / central', type: 'text' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email' },
                {
                  name: 'emailReclamos',
                  label: 'Email que recibe los reclamos',
                  type: 'email',
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'horarioAtencion', label: 'Horario de atención', type: 'text' },
                {
                  name: 'tiempoRespuesta',
                  label: 'Tiempo de respuesta por WhatsApp',
                  type: 'text',
                  defaultValue: 'Respondemos en unos 10 minutos',
                  admin: { description: 'Se muestra junto a los botones de compra para dar confianza' },
                },
              ],
            },
            {
              name: 'redes',
              label: 'Redes sociales',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'facebook', type: 'text', defaultValue: 'https://www.facebook.com/RomelizaSAC/' },
                    { name: 'instagram', type: 'text' },
                    { name: 'tiktok', type: 'text' },
                    { name: 'youtube', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Textos legales',
          fields: [
            { name: 'terminos', label: 'Términos y condiciones', type: 'richText' },
            { name: 'privacidad', label: 'Política de privacidad', type: 'richText' },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'seoTitulo', label: 'Título del sitio', type: 'text' },
            { name: 'seoDescripcion', label: 'Descripción del sitio', type: 'textarea' },
            { name: 'seoImagen', label: 'Imagen para compartir', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
