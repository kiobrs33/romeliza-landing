import type { Faq } from '@/payload-types'

import { Icon } from './Icon'

/** Acordeón de preguntas: tarjetas blancas; el + gira a × al abrir. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="grid gap-3">
      {faqs.map((f) => (
        <details key={f.id} className="group rounded-2xl border border-line bg-white open:border-transparent open:shadow-(--shadow-card)">
          <summary className="flex min-h-16 select-none cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-bold text-navy [&::-webkit-details-marker]:hidden">
            {f.pregunta}
            <span className="icon-dot h-9 w-9 transition-[rotate,background-color,color] duration-200 ease-out group-open:rotate-45 group-open:bg-yellow group-open:text-navy" aria-hidden="true">
              <Icon name="plus" className="h-5 w-5" />
            </span>
          </summary>
          <p className="abre-respuesta max-w-[65ch] px-5 pb-5 leading-relaxed whitespace-pre-line text-ink-2">{f.respuesta}</p>
        </details>
      ))}
    </div>
  )
}
