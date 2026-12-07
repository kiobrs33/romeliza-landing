import type { Metadata } from 'next'

import { FaqList } from '@/components/FaqList'
import { Icon, WhatsAppIcon } from '@/components/Icon'
import { PageHeader } from '@/components/PageHeader'
import { getConfiguracion, getPayloadClient } from '@/lib/payload'
import { buildWaLink } from '@/lib/whatsapp'

export const metadata: Metadata = { title: 'Preguntas frecuentes', description: 'Resolvemos tus dudas sobre pasajes, equipaje, documentos y encomiendas.' }

const CATEGORIAS: Record<string, string> = {
  compra: 'Compra de pasajes',
  equipaje: 'Equipaje',
  documentos: 'Menores y documentos',
  mascotas: 'Mascotas',
  encomiendas: 'Encomiendas',
  general: 'General',
}

export default async function FaqPage() {
  const payload = await getPayloadClient()
  const [{ docs }, config] = await Promise.all([payload.find({ collection: 'faqs', sort: 'orden', limit: 200 }), getConfiguracion()])
  const grupos = Object.entries(CATEGORIAS)
    .map(([key, label]) => ({ key, label, items: docs.filter((f) => (f.categoria || 'general') === key) }))
    .filter((g) => g.items.length)

  return (
    <>
      <PageHeader title="Preguntas frecuentes" subtitle="Pasajes, equipaje, documentos y encomiendas." />
      <div className="container-x max-w-3xl py-12 sm:py-16">
        {grupos.map((g) => (
          <section key={g.key} className="mb-10" aria-labelledby={`faq-${g.key}`}>
            <h2 id={`faq-${g.key}`} className="mb-4 text-2xl font-extrabold text-navy">{g.label}</h2>
            <FaqList faqs={g.items} />
          </section>
        ))}
        <aside className="mt-4 flex flex-col gap-5 rounded-2xl bg-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-yellow">
              <Icon name="headset" className="h-6 w-6" />
            </span>
            <div>
              <p className="text-lg font-extrabold">¿No encontraste tu respuesta?</p>
              <p className="mt-1 text-white/80">Escríbenos y te responde una persona de nuestras agencias.</p>
            </div>
          </div>
          <a
            href={buildWaLink(config.whatsapp, 'Hola Romeliza, tengo una consulta.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-go shrink-0"
          >
            <WhatsAppIcon className="h-5 w-5" /> Escribir por WhatsApp
          </a>
        </aside>
      </div>
    </>
  )
}
