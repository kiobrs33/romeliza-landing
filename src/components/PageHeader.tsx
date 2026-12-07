/** Cabecera de las páginas internas: banda azul marino con el título en blanco. */
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string | null; children?: React.ReactNode }) {
  return (
    <div className="bg-navy text-white">
      <div className="container-x py-12 sm:py-16">
        <h1 className="font-display max-w-[20ch] text-[2.4rem] sm:text-[3.25rem]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-[60ch] text-lg text-white/80">{subtitle}</p>}
        {children}
      </div>
    </div>
  )
}
