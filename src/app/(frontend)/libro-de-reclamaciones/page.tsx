import type { Metadata } from 'next'

import { Icon } from '@/components/Icon'
import { PageHeader } from '@/components/PageHeader'
import { getConfiguracion } from '@/lib/payload'

import { ReclamoForm } from './ReclamoForm'

// La fecha del día debe calcularse en cada visita.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Libro de Reclamaciones',
  description: 'Libro de Reclamaciones virtual conforme al Código de Protección y Defensa del Consumidor.',
}

export default async function LibroPage() {
  const config = await getConfiguracion()
  const hoy = new Date().toLocaleDateString('es-PE', { timeZone: 'America/Lima' })
  return (
    <>
      <PageHeader title="Libro de Reclamaciones" subtitle="Conforme a lo establecido en el Código de Protección y Defensa del Consumidor (Ley N.º 29571)." />
      <div className="container-x max-w-3xl py-12 sm:py-16">
        <div className="panel mb-8 overflow-hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 bg-blue-50 px-6 py-3">
            <p className="text-xl font-extrabold text-navy">Hoja de reclamación</p>
            <p className="text-sm font-semibold text-ink-2">Fecha: <span className="tabular-nums">{hoy}</span></p>
          </div>
          <dl className="grid gap-x-6 gap-y-3 p-6 sm:grid-cols-2">
            <div><dt className="text-sm text-ink-2">Razón social</dt><dd className="mt-0.5 font-semibold">{config.razonSocial}</dd></div>
            <div><dt className="text-sm text-ink-2">RUC</dt><dd className="mt-0.5 font-semibold tabular-nums">{config.ruc}</dd></div>
            {config.direccionFiscal && <div className="sm:col-span-2"><dt className="text-sm text-ink-2">Dirección</dt><dd className="mt-0.5">{config.direccionFiscal}</dd></div>}
          </dl>
        </div>
        <p className="mb-10 flex gap-3 text-lg text-ink">
          <Icon name="clock" className="mt-1 h-5 w-5 shrink-0 text-blue" />
          <span>
            Al enviar recibirás un <strong>número de hoja</strong> al instante. Te responderemos por correo en un plazo máximo de{' '}
            <strong>15 días hábiles</strong>.
          </span>
        </p>
        <ReclamoForm razonSocial={config.razonSocial} ruc={config.ruc} />
        <p className="mt-12 max-w-[60ch] border-t border-line pt-6 text-sm leading-relaxed text-ink-2">
          La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para
          interponer una denuncia ante el INDECOPI. El proveedor deberá dar respuesta al reclamo en un plazo no mayor a quince
          (15) días hábiles.
        </p>
      </div>
    </>
  )
}
