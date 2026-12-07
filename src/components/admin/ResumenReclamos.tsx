import type { Payload } from 'payload'

const fecha = (iso: string) =>
  new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Lima' }).format(
    new Date(iso),
  )

/**
 * Arriba del escritorio: lo único con plazo legal. Las hojas sin responder, cuántas vencieron
 * y cuál vence primero (15 días hábiles por norma).
 */
export async function ResumenReclamos({ payload }: { payload: Payload }) {
  const abiertas = await payload.find({
    collection: 'reclamaciones',
    where: { estado: { in: ['pendiente', 'revision'] } },
    sort: 'fechaLimite',
    limit: 200,
    depth: 0,
    select: { numero: true, fechaLimite: true },
  })
  const ahora = Date.now()
  const vencidas = abiertas.docs.filter((d) => d.fechaLimite && new Date(d.fechaLimite).getTime() < ahora)
  const proxima = abiertas.docs.find((d) => d.fechaLimite && new Date(d.fechaLimite).getTime() >= ahora)
  const base = '/admin/collections/reclamaciones'
  const filtro = `${base}?where[estado][in][0]=pendiente&where[estado][in][1]=revision&sort=fechaLimite`
  const alerta = vencidas.length > 0

  return (
    <section aria-labelledby="resumen-reclamos" className={`rm-aviso ${alerta ? 'rm-aviso--alerta' : abiertas.totalDocs ? 'rm-aviso--pendiente' : ''}`}>
      <div>
        <h2 id="resumen-reclamos">
          {abiertas.totalDocs === 0
            ? 'Libro de Reclamaciones al día'
            : `${abiertas.totalDocs} ${abiertas.totalDocs === 1 ? 'reclamo sin responder' : 'reclamos sin responder'}`}
        </h2>
        <p>
          {abiertas.totalDocs === 0
            ? 'No hay hojas pendientes. Cada hoja nueva debe responderse en 15 días hábiles.'
            : alerta
              ? vencidas.length === 1
                ? `1 venció el plazo legal de 15 días hábiles (N.º ${vencidas[0].numero}). Respóndela primero.`
                : `${vencidas.length} vencieron el plazo legal de 15 días hábiles. Respóndelas primero.`
              : `La próxima vence el ${fecha(proxima!.fechaLimite as string)} (N.º ${proxima!.numero}).`}
        </p>
      </div>
      <a href={abiertas.totalDocs > 0 ? filtro : base} className={`btn btn--size-medium ${abiertas.totalDocs > 0 ? 'btn--style-primary' : 'btn--style-secondary'}`}>
        {abiertas.totalDocs > 0 ? 'Ver reclamos por responder' : 'Abrir el libro'}
      </a>
    </section>
  )
}
