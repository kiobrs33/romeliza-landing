import { Icon } from './Icon'

/** La cifra que distingue a cada bus: su reclinación (140°, 160°, 180°), tomada del texto del CMS. */
export function Reclinacion({ texto }: { texto: string }) {
  const grados = texto.match(/(\d{3})\s*°/)?.[1]
  if (!grados) {
    return (
      <span className="icon-dot h-12 w-12">
        <Icon name="seat" className="h-6 w-6" />
      </span>
    )
  }
  return (
    <p className="text-[2.5rem] leading-none font-extrabold tracking-[-0.03em] text-navy tabular-nums">
      {grados}°<span className="ml-2 align-middle text-sm font-semibold tracking-normal text-ink-2">de reclinación</span>
    </p>
  )
}
