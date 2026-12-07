import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

export const getPayloadClient = cache(async () => getPayload({ config }))

export const getConfiguracion = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'configuracion', depth: 1 })
})

export const getOficinasConDepartamento = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'oficinas',
    depth: 1,
    limit: 500,
    sort: ['orden', 'nombre'],
  })
  return docs
})

export const getDepartamentos = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'departamentos',
    limit: 100,
    sort: 'nombre',
  })
  return docs
})
