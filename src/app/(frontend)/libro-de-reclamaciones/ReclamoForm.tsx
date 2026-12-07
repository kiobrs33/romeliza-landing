'use client'

import { useActionState, useEffect, useRef, useState } from 'react'

import { Icon } from '@/components/Icon'
import { leerReclamo, resumenErrores, validarReclamo } from '@/lib/reclamo'

import { enviarReclamo, type ReclamoState } from './actions'

const LABELS: Record<string, string> = {
  nombreCompleto: 'Nombre completo',
  tipoDocumento: 'Tipo de documento',
  numeroDocumento: 'N.º de documento',
  domicilio: 'Domicilio',
  telefono: 'Teléfono',
  email: 'Correo electrónico',
  apoderado: 'Padre, madre o apoderado',
  tipoBien: 'Qué contrataste',
  montoReclamado: 'Monto reclamado',
  descripcionBien: 'Descripción',
  tipo: 'Reclamo o queja',
  detalle: 'Detalle',
  pedido: 'Pedido',
  acepta: 'Declaración y autorización',
}

const DOCUMENTOS = {
  DNI: { label: 'DNI', maxLength: 8, pattern: '\\d{8}', hint: '8 dígitos', numeric: true },
  CE: { label: 'Carné de extranjería', maxLength: 12, pattern: undefined, hint: 'Hasta 12 caracteres', numeric: false },
  PAS: { label: 'Pasaporte', maxLength: 12, pattern: undefined, hint: 'Hasta 12 caracteres', numeric: false },
  RUC: { label: 'RUC', maxLength: 11, pattern: '\\d{11}', hint: '11 dígitos', numeric: true },
} as const
type TipoDoc = keyof typeof DOCUMENTOS

function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
  className = '',
}: {
  label: string
  name: string
  error?: string
  hint?: string
  required?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label mb-0">
        {label} {required && <span className="text-alarm" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1 text-sm text-ink-2">
          {hint}
        </p>
      )}
      {error && <ErrorText id={`${name}-error`}>{error}</ErrorText>}
    </div>
  )
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex gap-1.5 text-sm font-semibold text-alarm">
      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
      {children}
    </p>
  )
}

export function ReclamoForm({ razonSocial, ruc }: { razonSocial: string; ruc: string }) {
  const [state, action, pending] = useActionState<ReclamoState, FormData>(enviarReclamo, { status: 'idle' })
  const [menor, setMenor] = useState(false)
  const [tipoDoc, setTipoDoc] = useState<TipoDoc>('DNI')
  const summaryRef = useRef<HTMLDivElement>(null)

  const isError = state.status === 'error'
  const v = isError ? (state.values ?? {}) : {}
  const attempt = isError ? state.attempt : 0

  // Errores visibles: vienen del navegador (antes de enviar) o del servidor (respaldo).
  const [fe, setFe] = useState<Record<string, string>>({})
  // Resumen: foto de los errores al enviar. No se encoge mientras el usuario corrige, para que el
  // botón de envío no se mueva bajo el dedo. `n` cambia en cada intento para volver a enfocarlo.
  const [aviso, setAviso] = useState<{ errores: Record<string, string>; message?: string; n: number } | null>(null)

  useEffect(() => {
    if (state.status !== 'error') return
    const errores = state.fieldErrors ?? {}
    setFe(errores)
    setAviso((a) => ({ errores, message: Object.keys(errores).length ? undefined : state.message, n: (a?.n ?? 0) + 1 }))
  }, [state])

  // Tras cada intento fallido, llevar el foco (y la vista) al resumen de errores.
  useEffect(() => {
    if (!aviso || !summaryRef.current) return
    // El resumen puede ser más alto que la pantalla: llevarlo arriba, bajo el encabezado fijo.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    summaryRef.current.focus({ preventScroll: true })
    summaryRef.current.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }, [aviso])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const errores = validarReclamo(leerReclamo(new FormData(e.currentTarget)))
    if (Object.keys(errores).length) {
      e.preventDefault()
      setFe(errores)
      setAviso((a) => ({ errores, n: (a?.n ?? 0) + 1 }))
    }
  }

  // Revalidar un campo marcado con error: el aviso desaparece en cuanto queda bien.
  function revalidar(form: HTMLFormElement, name: string) {
    if (!name || !fe[name]) return
    const msg = validarReclamo(leerReclamo(new FormData(form)))[name]
    if (!msg) setFe(({ [name]: _, ...rest }) => rest)
    else if (msg !== fe[name]) setFe((prev) => ({ ...prev, [name]: msg }))
  }
  // Texto: al salir del campo (no mientras escribe). Si el foco va directo al botón de envío, no se toca
  // nada: quitar el error movería el botón y el toque no llegaría a enviar.
  function onBlur(e: React.FocusEvent<HTMLFormElement>) {
    const el = e.target as unknown as HTMLInputElement
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') return
    if ((e.relatedTarget as HTMLButtonElement | null)?.type === 'submit') return
    revalidar(e.currentTarget, el.name)
  }
  // Casillas, opciones y selectores: al cambiar.
  function onChange(e: React.FormEvent<HTMLFormElement>) {
    const el = e.target as HTMLInputElement
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') revalidar(e.currentTarget, el.name)
  }

  const a11y = (name: string, hint?: boolean) => ({
    id: name,
    name,
    'aria-invalid': !!fe[name] || undefined,
    'aria-describedby': fe[name] ? `${name}-error` : hint ? `${name}-hint` : undefined,
  })
  const resumen = aviso?.errores ?? {}
  const nErrores = Object.keys(resumen).length
  const titulo = nErrores ? resumenErrores(nErrores) : aviso?.message
  const doc = DOCUMENTOS[tipoDoc]

  if (state.status === 'ok') {
    return (
      <div role="status" className="panel p-8 print:border-0 print:p-0">
        <div className="flex items-start justify-between gap-4"><h2 className="text-3xl font-extrabold text-navy">{state.tipo} registrado</h2><span className="rise-in inline-flex h-10 items-center gap-2 rounded-xl bg-[#e7f6ec] px-3 text-sm font-bold text-[#17673a]"><Icon name="check" className="h-4 w-4" />Recibido</span></div>
        <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-ink sm:grid-cols-2">
          <div><dt className="font-semibold">N.º de hoja</dt><dd className="text-xl font-bold tabular-nums">{state.numero}</dd></div>
          <div><dt className="font-semibold">Fecha de registro</dt><dd>{state.fecha}</dd></div>
          <div><dt className="font-semibold">Proveedor</dt><dd>{razonSocial} — RUC {ruc}</dd></div>
          <div><dt className="font-semibold">Te responderemos a más tardar el</dt><dd>{state.fechaLimite}</dd></div>
        </dl>
        {state.emailEnviado ? (
          <p className="mt-6 text-ink">
            Enviamos una copia de esta constancia a <strong>{state.email}</strong>. Guarda tu número de hoja para cualquier consulta.
          </p>
        ) : (
          <p className="mt-6 flex gap-2 rounded-2xl border-[1.5px] border-alarm/60 p-4 text-ink">
            Tu {state.tipo.toLowerCase()} quedó registrado, pero no pudimos enviarte la copia por correo. Imprime esta constancia o
            toma una captura de pantalla y guarda tu número de hoja.
          </p>
        )}
        <button type="button" onClick={() => window.print()} className="btn-outline mt-6 print:hidden">
          Imprimir constancia
        </button>
      </div>
    )
  }

  return (
    <form key={attempt} action={action} onSubmit={onSubmit} onBlur={onBlur} onChange={onChange} noValidate className="space-y-10">
      <p className="text-ink-2">
        Los campos con <span aria-hidden="true">*</span>
        <span className="sr-only">asterisco</span> son obligatorios.
      </p>
      {aviso && titulo && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-2xl border-[1.5px] border-alarm bg-[#fdf1f0] p-5 text-ink">
          <p className="flex gap-2 font-semibold">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            {titulo}
          </p>
          {nErrores > 0 && (
            <ul className="mt-2 space-y-1.5 pl-6">
              {Object.entries(resumen).map(([k, msg]) => (
                <li key={k}>
                  <a href={`#${k}`} className="font-medium underline underline-offset-2">
                    {LABELS[k] ?? k}
                  </a>
                  : {msg}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>No llenar <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 text-2xl font-extrabold text-navy">1. Tus datos</legend>
        <Field label="Nombre completo" name="nombreCompleto" error={fe.nombreCompleto} required className="sm:col-span-2">
          <input {...a11y('nombreCompleto')} defaultValue={v.nombreCompleto} className="field h-11" autoComplete="name" required maxLength={200} />
        </Field>
        <Field label="Tipo de documento" name="tipoDocumento" error={fe.tipoDocumento} required>
          <select {...a11y('tipoDocumento')} className="field h-11" value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value as TipoDoc)}>
            {Object.entries(DOCUMENTOS).map(([k, d]) => (
              <option key={k} value={k}>{d.label}</option>
            ))}
          </select>
        </Field>
        <Field label="N.º de documento" name="numeroDocumento" error={fe.numeroDocumento} hint={doc.hint} required>
          <input
            {...a11y('numeroDocumento', true)}
            defaultValue={v.numeroDocumento}
            className="field h-11 tabular-nums"
            inputMode={doc.numeric ? 'numeric' : 'text'}
            maxLength={doc.maxLength}
            pattern={doc.pattern}
            title={doc.hint}
            required
          />
        </Field>
        <Field label="Domicilio" name="domicilio" error={fe.domicilio} required className="sm:col-span-2">
          <input {...a11y('domicilio')} defaultValue={v.domicilio} className="field h-11" autoComplete="street-address" required maxLength={300} />
        </Field>
        <Field label="Teléfono" name="telefono" error={fe.telefono} required>
          <input {...a11y('telefono')} defaultValue={v.telefono} className="field h-11" type="tel" autoComplete="tel" required maxLength={30} />
        </Field>
        <Field label="Correo electrónico" name="email" error={fe.email} hint="Aquí te enviaremos la constancia y la respuesta" required>
          <input {...a11y('email', true)} defaultValue={v.email} className="field h-11" type="email" autoComplete="email" required maxLength={200} />
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm sm:col-span-2">
          <input type="checkbox" name="menorDeEdad" checked={menor} onChange={(e) => setMenor(e.target.checked)} className="h-5 w-5 accent-navy" />
          Soy menor de edad
        </label>
        {menor && (
          <Field label="Nombre del padre, madre o apoderado" name="apoderado" error={fe.apoderado} required className="sm:col-span-2">
            <input {...a11y('apoderado')} defaultValue={v.apoderado} className="field h-11" required maxLength={200} />
          </Field>
        )}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 text-2xl font-extrabold text-navy">2. Qué contrataste</legend>
        <Field label="Qué contrataste" name="tipoBien" error={fe.tipoBien} hint="Un pasaje o una encomienda es un servicio" required>
          <select {...a11y('tipoBien', true)} className="field h-11" defaultValue={v.tipoBien || 'servicio'}>
            <option value="servicio">Servicio (pasaje, encomienda, carga)</option>
            <option value="producto">Producto</option>
          </select>
        </Field>
        <Field label="Monto reclamado (S/)" name="montoReclamado" error={fe.montoReclamado} hint="Opcional">
          <input {...a11y('montoReclamado', true)} defaultValue={v.montoReclamado} className="field h-11 tabular-nums" inputMode="decimal" pattern="\d+([.,]\d{1,2})?" title="Solo números, por ejemplo 70 o 70.50" maxLength={12} />
        </Field>
        <Field label="Descripción (ruta, fecha de viaje, N.º de boleto o de guía)" name="descripcionBien" error={fe.descripcionBien} required className="sm:col-span-2">
          <textarea {...a11y('descripcionBien')} defaultValue={v.descripcionBien} className="field" rows={3} required maxLength={2000} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-5" aria-describedby={fe.tipo ? 'tipo-error' : undefined}>
        <legend className="mb-5 text-2xl font-extrabold text-navy">3. Tu reclamo y lo que pides</legend>
        <div role="radiogroup" aria-label="Tipo de reclamación" className="grid gap-3 sm:grid-cols-2">
          {[
            ['reclamo', 'Reclamo', 'Disconformidad relacionada a los productos o servicios.'],
            ['queja', 'Queja', 'Disconformidad no relacionada a los productos o servicios, o malestar respecto a la atención al público.'],
          ].map(([value, title, desc]) => (
            <label key={value} className="flex cursor-pointer gap-3 rounded-xl border-[1.5px] border-line bg-white p-4 has-checked:border-blue has-checked:bg-blue-50">
              <input type="radio" name="tipo" value={value} defaultChecked={(v.tipo || 'reclamo') === value} className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />
              <span><strong>{title}</strong><span className="mt-0.5 block text-sm text-ink-2">{desc}</span></span>
            </label>
          ))}
        </div>
        {fe.tipo && <ErrorText id="tipo-error">{fe.tipo}</ErrorText>}
        <Field label="Detalle: ¿qué pasó?" name="detalle" error={fe.detalle} required>
          <textarea {...a11y('detalle')} defaultValue={v.detalle} className="field" rows={5} required maxLength={5000} />
        </Field>
        <Field label="Pedido: ¿qué solución esperas?" name="pedido" error={fe.pedido} required>
          <textarea {...a11y('pedido')} defaultValue={v.pedido} className="field" rows={3} required maxLength={3000} />
        </Field>
      </fieldset>

      <div>
        <label className={`flex cursor-pointer gap-3 rounded-2xl py-2 text-sm ${fe.acepta ? 'px-3 ring-[1.5px] ring-alarm' : ''}`}>
          <input
            type="checkbox"
            id="acepta"
            name="acepta"
            required
            defaultChecked={v.acepta === 'on'}
            className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
            aria-invalid={!!fe.acepta || undefined}
            aria-describedby={fe.acepta ? 'acepta-error' : undefined}
          />
          <span className="max-w-[68ch]">
            Declaro que la información es verdadera y autorizo el tratamiento de mis datos personales para atender esta
            reclamación (Ley N.º 29733).
          </span>
        </label>
        {fe.acepta && <ErrorText id="acepta-error">{fe.acepta}</ErrorText>}
      </div>

      <button type="submit" disabled={pending} className="btn-go h-13 w-full px-8 text-base disabled:opacity-60 sm:w-auto">
        {pending ? 'Enviando…' : 'Enviar hoja de reclamación'}
      </button>
    </form>
  )
}
