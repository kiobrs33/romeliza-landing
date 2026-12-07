import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'

import { PageHeader } from '@/components/PageHeader'
import { getConfiguracion } from '@/lib/payload'

export const metadata: Metadata = { title: 'Política de privacidad' }

export default async function Page() {
  const config = await getConfiguracion()
  return (
    <>
      <PageHeader title="Política de privacidad" />
      <div className="container-x max-w-3xl py-12 sm:py-16">
        {config.privacidad ? <RichText data={config.privacidad} className="prose-cms text-lg text-ink-2" /> : <p>Contenido en preparación.</p>}
      </div>
    </>
  )
}
