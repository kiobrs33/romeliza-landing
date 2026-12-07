import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

const SHOTS = process.env.SHOTS_DIR || 'test-results'
const BASE = 'http://localhost:3000'

// La prueba del libro registra una hoja real; el panel no deja borrarlas (deben conservarse),
// así que se quitan aquí para no dejar reclamos falsos en la base.
const EMAIL_PRUEBA = 'juan@example.com'
test.afterAll(async () => {
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'reclamaciones', where: { email: { equals: EMAIL_PRUEBA } } })
})

test.beforeEach(async ({ context }) => {
  // No salir a internet: WhatsApp responde con una página vacía.
  await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'wa', contentType: 'text/plain' }))
})

test('home: buscador, pedido completo y mapa', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => r.status() >= 400 && !r.url().includes('favicon') && errors.push(`${r.status()} ${r.url()}`))

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  await expect(page.locator('h1')).toHaveCount(1)
  await page.screenshot({ path: `${SHOTS}/home.png`, fullPage: true })

  // El buscador: sin destino ni fecha avisa qué falta; completo, envía el pedido
  const boleto = page.locator('#pasaje form')
  await boleto.getByRole('button', { name: /Pedir pasaje/ }).click()
  await expect(boleto.getByRole('alert')).toHaveText(/Falta el destino y la fecha de viaje/)
  await expect(boleto.getByLabel('Hacia')).toBeFocused()
  await boleto.getByLabel('Hacia').selectOption('Lima')
  await boleto.getByLabel('Fecha de viaje').fill('2027-01-15')
  await boleto.getByLabel('Pasajeros').selectOption('2')
  await boleto.getByLabel('Salida').selectOption('07:30 p. m.')
  await expect(boleto.getByText('Arequipa a Lima desde')).toBeVisible()
  await expect(boleto.getByRole('alert')).toHaveCount(0)
  await boleto.getByRole('button', { name: 'Invertir origen y destino' }).click()
  await expect(boleto.getByLabel('Desde')).toHaveValue('Lima')
  await expect(boleto.getByLabel('Hacia')).toHaveValue('Arequipa')
  await boleto.getByRole('button', { name: 'Invertir origen y destino' }).click()
  await boleto.getByLabel('Salida').selectOption('07:30 p. m.')
  const [popup] = await Promise.all([page.waitForEvent('popup'), boleto.getByRole('button', { name: /Pedir pasaje/ }).click()])
  const text = decodeURIComponent(new URL(popup.url()).searchParams.get('text') || '')
  expect(popup.url()).toContain('https://wa.me/51999999999')
  expect(text).toContain('2 pasajes de Arequipa a Lima para el viernes, 15 de enero, salida de las 07:30 p. m. (Cama 180° VIP)')
  await popup.close()

  // Mapa: clic en Arequipa -> /oficinas?dep=PE-ARE
  await page.getByRole('button', { name: /^Arequipa:/ }).first().click()
  await page.waitForURL(/oficinas\?dep=PE-ARE/)
  await expect(page.getByRole('heading', { name: 'Arequipa', level: 2 })).toBeVisible()

  expect(errors).toEqual([])
})

test('detalle de ruta en móvil: sin desborde, salida preseleccionada', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${BASE}/rutas/arequipa-a-lima`)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  await page.screenshot({ path: `${SHOTS}/ruta-mobile.png`, fullPage: true })

  // "Elegir" en una salida: preselecciona el horario, enfoca la fecha, confirma y marca la fila
  const boton = page.getByRole('listitem').filter({ hasText: '07:30 p. m.' }).getByRole('button', { name: /Elegir salida/ })
  await boton.click()
  const comprar = page.locator('#comprar')
  await expect(comprar.getByLabel('Horario')).toHaveValue('07:30 p. m.')
  await expect(comprar.getByLabel('Fecha de viaje')).toBeFocused()
  await expect(comprar).toContainText('Elegiste la salida de las 07:30 p. m.')
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await comprar.getByLabel('Fecha de viaje').fill('2027-01-15')
  const [popup] = await Promise.all([page.waitForEvent('popup'), comprar.getByRole('button', { name: /Comprar por WhatsApp/ }).click()])
  const text = decodeURIComponent(new URL(popup.url()).searchParams.get('text') || '')
  expect(text).toContain('salida de las 07:30 p. m. (Cama 180° VIP)')
  await expect(comprar).toContainText('Número oficial: +51 999 999 999')

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(`${BASE}/rutas/arequipa-a-lima`)
  await page.screenshot({ path: `${SHOTS}/ruta.png`, fullPage: true })
})

test('libro de reclamaciones: valida en el navegador y no borra lo escrito', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${BASE}/libro-de-reclamaciones`)

  // Vacío: resumen propio (no avisos nativos), enfocado, con un enlace por campo
  await page.getByRole('button', { name: /Enviar hoja/ }).click()
  const resumen = page.getByRole('alert').filter({ hasText: /Falta corregir \d+ datos/ })
  await expect(resumen).toBeFocused()
  await expect(resumen).toContainText('Escribe tu domicilio: calle, número y distrito')
  await expect(page.locator('#nombreCompleto')).toHaveAttribute('aria-invalid', 'true')

  await page.fill('#nombreCompleto', 'Juan Pérez Prueba')
  await page.fill('#numeroDocumento', '1234')
  await page.fill('#domicilio', 'Calle Falsa 123, Arequipa')
  await page.fill('#telefono', '987654321')
  await page.fill('#email', 'juan@example')
  await page.fill('#descripcionBien', 'Pasaje Arequipa - Lima del 01/12')
  await page.fill('#detalle', 'El bus salió con 2 horas de retraso.')
  await page.fill('#pedido', 'Devolución parcial.')
  await page.locator('#acepta').check()
  // Al salir de un campo corregido, su error desaparece
  await expect(page.locator('#nombreCompleto')).not.toHaveAttribute('aria-invalid', 'true')

  await page.getByRole('button', { name: /Enviar hoja/ }).click()
  const resumen2 = page.getByRole('alert').filter({ hasText: /Falta corregir 2 datos:/ })
  await expect(resumen2).toBeFocused()
  await expect(resumen2).toContainText('El DNI debe tener 8 dígitos y tiene 4')
  await expect(resumen2).toContainText('falta el dominio')
  await expect(page.locator('#detalle')).toHaveValue('El bus salió con 2 horas de retraso.')
  await expect(page.locator('#acepta')).toBeChecked()
  await page.screenshot({ path: `${SHOTS}/reclamo-error.png`, fullPage: true })

  // Corregir y enviar: constancia honesta (sin SMTP no promete el correo)
  await page.fill('#numeroDocumento', String(10000000 + Math.floor(Math.random() * 89999999)))
  await page.fill('#email', EMAIL_PRUEBA)
  await page.getByRole('button', { name: /Enviar hoja/ }).click()
  await expect(page.getByRole('heading', { name: 'Reclamo registrado' })).toBeVisible()
  await expect(page.getByText(/no pudimos enviarte la copia por correo/)).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/reclamo-ok.png`, fullPage: true })
})

test('menú móvil: marca la página actual y se cierra con Esc y al navegar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${BASE}/rutas`)
  const abrir = page.locator('summary', { hasText: 'Menú' })
  await page.waitForLoadState('networkidle')
  await abrir.click()
  const menu = page.getByRole('navigation', { name: 'Menú móvil' })
  await expect(menu.getByRole('link', { name: 'Rutas y horarios' })).toHaveAttribute('aria-current', 'page')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(abrir).toBeFocused()

  await abrir.click()
  await menu.getByRole('link', { name: 'Oficinas' }).click()
  await page.waitForURL(/\/oficinas$/)
  await expect(menu).toBeHidden()
})

test('home móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(BASE)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  await page.screenshot({ path: `${SHOTS}/home-mobile.png`, fullPage: true })
})
