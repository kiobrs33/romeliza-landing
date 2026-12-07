import type { DefaultServerCellComponentProps } from 'payload'

/** "Sí" / "No" legible en las listas del panel, en vez de "verdadero" / "falso" en letra de código. */
export function CeldaSiNo({ cellData }: DefaultServerCellComponentProps) {
  const si = Boolean(cellData)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontWeight: si ? 600 : 400,
        color: si ? 'var(--theme-text)' : 'var(--theme-elevation-500)',
      }}
    >
      <span
        aria-hidden
        style={{
          width: 8,
          height: 8,
          borderRadius: 9999,
          background: si ? '#16a34a' : 'var(--theme-elevation-250)',
        }}
      />
      {si ? 'Sí' : 'No'}
    </span>
  )
}
