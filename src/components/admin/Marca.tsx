import { figtreePanel } from './fuente'

// Importarla aquí la carga en todas las vistas del panel (el ícono está en todas).
void figtreePanel

/** Marca del panel: el mismo cuadro amarillo con bus del sitio. Estilos en línea: el panel no carga Tailwind. */
const BUS = 'M9 22V11a3 3 0 013-3h8a3 3 0 013 3v11M9 17h14M11 22v2M21 22v2M8 22h16'

function Cuadro({ size }: { size: number | string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden style={{ flexShrink: 0, display: 'block' }}>
      <rect width="32" height="32" rx="7" fill="#FFC629" />
      <path d={BUS} fill="none" stroke="#0B2559" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Barra superior: Payload le da una caja de 16–18 px; el ícono la llena. */
export function IconoPanel() {
  return <Cuadro size="100%" />
}

/** Pantalla de inicio de sesión. */
export function LogoPanel() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <Cuadro size={52} />
      <div style={{ lineHeight: 1.15 }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--theme-text)' }}>Romeliza</div>
        <div style={{ fontSize: 14, color: 'var(--theme-elevation-600)' }}>Panel de contenidos</div>
      </div>
    </div>
  )
}
