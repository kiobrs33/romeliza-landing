/**
 * Seed de datos iniciales. Ejecutar con:  pnpm seed
 * - Siempre sincroniza los 25 departamentos (necesarios para el mapa).
 * - Carga el contenido de demostración (rutas, oficinas, FAQ, textos) si no hay rutas.
 *   Para recargarlo: SEED_RESET=1 pnpm seed
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { PERU_DEPARTAMENTOS } from '../components/peru-departamentos'
import { lexicalParagraphs } from './lexical'

const ctx = { disableRevalidate: true }

async function seed() {
  const payload = await getPayload({ config })

  // 1. Departamentos
  const depIds: Record<string, number | string> = {}
  for (const dep of PERU_DEPARTAMENTOS) {
    const existing = await payload.find({
      collection: 'departamentos',
      where: { codigo: { equals: dep.code } },
      limit: 1,
      context: ctx,
    })
    const doc =
      existing.docs[0] ??
      (await payload.create({
        collection: 'departamentos',
        data: { nombre: dep.name, codigo: dep.code },
        context: ctx,
      }))
    depIds[dep.code] = doc.id
  }
  payload.logger.info(`Departamentos: ${Object.keys(depIds).length}`)

  // Con SEED_RESET=1 se borran rutas, oficinas y FAQ para recargar el contenido del demo.
  if (process.env.SEED_RESET === '1') {
    for (const collection of ['rutas', 'oficinas', 'faqs'] as const) {
      await payload.delete({ collection, where: { id: { exists: true } }, context: ctx })
    }
    payload.logger.info('Rutas, oficinas y FAQ eliminadas (SEED_RESET=1).')
  }

  const { totalDocs } = await payload.count({ collection: 'rutas' })
  if (totalDocs > 0) {
    payload.logger.info('Ya existen rutas; no se cargan datos demo. Usa SEED_RESET=1 para recargarlos.')
    process.exit(0)
  }

  // 2. Oficinas (contenido de demostración: direcciones referenciales)
  const oficinas = [
    { nombre: 'Oficina principal Arequipa', tipo: 'principal', dep: 'PE-ARE', ciudad: 'Arequipa', direccion: 'Av. Arturo Ibáñez s/n, Terminal Terrestre de Arequipa, Jacobo Hunter', horario: 'Lun a Dom 5:00 a. m. – 11:00 p. m.', servicios: ['pasajes', 'encomiendas', 'carga'] },
    { nombre: 'Almacén de carga Arequipa', tipo: 'almacen', dep: 'PE-ARE', ciudad: 'Arequipa', direccion: 'Av. Arturo Ibáñez s/n, zona de carga del Terminal Terrestre, Jacobo Hunter', horario: 'Lun a Sáb 7:00 a. m. – 7:00 p. m.', servicios: ['encomiendas', 'carga'] },
    { nombre: 'Agencia Camaná', tipo: 'agencia', dep: 'PE-ARE', ciudad: 'Camaná', direccion: 'Av. Lima 350, Camaná', horario: 'Lun a Dom 6:00 a. m. – 10:00 p. m.', servicios: ['pasajes', 'encomiendas'] },
    { nombre: 'Agencia Chala', tipo: 'agencia', dep: 'PE-ARE', ciudad: 'Chala', direccion: 'Panamericana Sur km 613, Chala, Caravelí', horario: 'Lun a Dom 6:00 a. m. – 11:00 p. m.', servicios: ['pasajes', 'encomiendas', 'carga'] },
    { nombre: 'Agencia Nasca', tipo: 'agencia', dep: 'PE-ICA', ciudad: 'Nasca', direccion: 'Av. Los Incas 120, Nasca', horario: 'Lun a Dom 6:00 a. m. – 11:00 p. m.', servicios: ['pasajes', 'encomiendas'] },
    { nombre: 'Agencia Lima – La Victoria', tipo: 'agencia', dep: 'PE-LIM', ciudad: 'Lima', direccion: 'Av. 28 de Julio 1250, La Victoria', horario: 'Lun a Dom 6:00 a. m. – 11:00 p. m.', servicios: ['pasajes', 'encomiendas', 'carga'] },
    { nombre: 'Terminal Plaza Norte', tipo: 'terminal', dep: 'PE-LIM', ciudad: 'Lima', direccion: 'Gran Terminal Terrestre Plaza Norte, Independencia', horario: 'Lun a Dom 8:00 a. m. – 10:00 p. m.', servicios: ['pasajes'] },
    { nombre: 'Agencia Cusco', tipo: 'terminal', dep: 'PE-CUS', ciudad: 'Cusco', direccion: 'Terminal Terrestre de Cusco, Av. Vallejo Santoni cdra. 2, Santiago', horario: 'Lun a Dom 6:00 a. m. – 10:00 p. m.', servicios: ['pasajes', 'encomiendas'] },
  ] as const
  for (const [i, o] of oficinas.entries()) {
    await payload.create({
      collection: 'oficinas',
      context: ctx,
      data: {
        nombre: o.nombre,
        tipo: o.tipo,
        departamento: depIds[o.dep] as number,
        ciudad: o.ciudad,
        direccion: o.direccion,
        horario: o.horario,
        servicios: [...o.servicios],
        orden: i,
      },
    })
  }

  // 3. Rutas y horarios (precios y horarios referenciales)
  type Salida = [hora: string, servicio: 'economico' | 'semicama' | 'cama160' | 'cama180']
  const rutas: { origen: string; destino: string; precio: number; dur: string; destacada: boolean; salidas: Salida[]; terminal: string; texto: string }[] = [
    { origen: 'Arequipa', destino: 'Lima', precio: 70, dur: '15 h', destacada: true, terminal: 'Terminal Terrestre de Arequipa', salidas: [['02:00 p. m.', 'semicama'], ['05:00 p. m.', 'cama160'], ['07:30 p. m.', 'cama180']],
      texto: 'Viaja de Arequipa a Lima por la Panamericana Sur, con paradas en Camaná, Chala y Nasca. Nuestros buses nocturnos cuentan con asientos cama, servicio a bordo y conductores que se relevan en el trayecto para tu seguridad.' },
    { origen: 'Lima', destino: 'Arequipa', precio: 70, dur: '15 h', destacada: true, terminal: 'Agencia Lima – La Victoria', salidas: [['01:00 p. m.', 'semicama'], ['04:00 p. m.', 'cama160'], ['06:30 p. m.', 'cama180']],
      texto: 'Sal de Lima por la tarde y llega a la Ciudad Blanca a primera hora de la mañana. Embarque en La Victoria; también puedes comprar en el Terminal Plaza Norte.' },
    { origen: 'Arequipa', destino: 'Cusco', precio: 50, dur: '10 h', destacada: true, terminal: 'Terminal Terrestre de Arequipa', salidas: [['08:00 p. m.', 'semicama'], ['09:30 p. m.', 'cama160']],
      texto: 'Viaje nocturno de Arequipa a la capital histórica del Perú. Llegas al Terminal Terrestre de Cusco por la mañana, listo para empezar tu día.' },
    { origen: 'Cusco', destino: 'Arequipa', precio: 50, dur: '10 h', destacada: false, terminal: 'Terminal Terrestre de Cusco', salidas: [['07:30 p. m.', 'semicama'], ['09:00 p. m.', 'cama160']],
      texto: 'Regresa de Cusco a Arequipa en nuestros buses nocturnos, con mantas y asientos reclinables.' },
    { origen: 'Arequipa', destino: 'Chala', precio: 35, dur: '6 h', destacada: true, terminal: 'Terminal Terrestre de Arequipa', salidas: [['06:30 a. m.', 'semicama'], ['01:30 p. m.', 'semicama'], ['10:00 p. m.', 'cama160']],
      texto: 'Conectamos Arequipa con Chala varias veces al día: la ruta ideal para viajes de trabajo y para visitar la costa de Caravelí.' },
    { origen: 'Chala', destino: 'Arequipa', precio: 35, dur: '6 h', destacada: false, terminal: 'Agencia Chala', salidas: [['07:00 a. m.', 'semicama'], ['03:00 p. m.', 'semicama'], ['11:00 p. m.', 'cama160']],
      texto: 'Salidas diarias desde nuestra agencia en la Panamericana Sur, en Chala.' },
    { origen: 'Arequipa', destino: 'Nasca', precio: 45, dur: '9 h', destacada: true, terminal: 'Terminal Terrestre de Arequipa', salidas: [['09:00 a. m.', 'semicama'], ['09:00 p. m.', 'cama160']],
      texto: 'Viaja a Nasca y conoce sus famosas líneas. Llegada a nuestra agencia en la Av. Los Incas.' },
    { origen: 'Arequipa', destino: 'Camaná', precio: 20, dur: '3 h', destacada: true, terminal: 'Terminal Terrestre de Arequipa', salidas: [['06:00 a. m.', 'economico'], ['10:00 a. m.', 'economico'], ['02:00 p. m.', 'economico'], ['06:00 p. m.', 'economico']],
      texto: 'Las playas de Camaná a solo tres horas de Arequipa, con cuatro salidas diarias.' },
    { origen: 'Lima', destino: 'Chala', precio: 55, dur: '10 h', destacada: false, terminal: 'Agencia Lima – La Victoria', salidas: [['08:00 p. m.', 'cama160']],
      texto: 'Servicio directo nocturno de Lima a Chala.' },
  ]
  for (const [i, r] of rutas.entries()) {
    await payload.create({
      collection: 'rutas',
      context: ctx,
      data: {
        origen: r.origen,
        destino: r.destino,
        precioDesde: r.precio,
        duracion: r.dur,
        destacada: r.destacada,
        activa: true,
        orden: i,
        descripcion: r.texto,
        horarios: r.salidas.map(([hora, servicio]) => ({ hora, servicio, dias: ['diario'], terminal: r.terminal })),
      },
    })
  }

  // 4. Preguntas frecuentes
  const faqs: [string, string, string, boolean][] = [
    ['¿Cómo compro mi pasaje?', 'Elige tu ruta y presiona “Comprar por WhatsApp”. Un asesor te confirmará el horario, los asientos disponibles y el precio. Pagas con Yape, Plin o transferencia y recibes tu boleto electrónico en el mismo chat. También puedes comprar en cualquiera de nuestras agencias.', 'compra', true],
    ['¿Con cuánta anticipación debo llegar al terminal?', 'Te recomendamos llegar 30 minutos antes de la salida para registrar tu equipaje y abordar con tranquilidad.', 'compra', true],
    ['¿Puedo cambiar la fecha de mi viaje?', 'Sí. Puedes postergar tu viaje sin costo hasta 6 horas antes de la salida, sujeto a disponibilidad. Escríbenos por WhatsApp con tu número de boleto.', 'compra', false],
    ['¿Cuánto equipaje puedo llevar?', 'Cada pasajero puede llevar hasta 20 kg en bodega y un equipaje de mano de hasta 5 kg sin costo adicional. El exceso de equipaje se cobra según la tarifa vigente de encomiendas.', 'equipaje', true],
    ['¿Qué documentos necesito para viajar?', 'DNI vigente para peruanos; pasaporte o carné de extranjería para extranjeros. Es obligatorio presentarlo al abordar.', 'documentos', true],
    ['¿Pueden viajar menores de edad?', 'Los niños desde los 5 años pagan pasaje y ocupan asiento. Los menores que viajan solos o con un solo padre necesitan autorización notarial de viaje.', 'documentos', false],
    ['¿Puedo viajar con mi mascota?', 'Aceptamos mascotas pequeñas en transportador dentro de la bodega acondicionada, con certificado de salud vigente. Consulta disponibilidad por WhatsApp antes de comprar.', 'mascotas', false],
    ['¿Cómo envío una encomienda?', 'Acércate a cualquiera de nuestras agencias con tu paquete y los datos del destinatario (nombre, DNI y teléfono). Para carga de mayor volumen, cotiza por WhatsApp.', 'encomiendas', true],
    ['¿Cuándo llega mi encomienda?', 'Las encomiendas viajan en el siguiente bus disponible y suelen estar en la agencia de destino el mismo día o al día siguiente. Te avisamos por mensaje cuando llega.', 'encomiendas', false],
  ]
  for (const [i, [pregunta, respuesta, categoria, enInicio]] of faqs.entries()) {
    await payload.create({
      collection: 'faqs',
      context: ctx,
      data: { pregunta, respuesta, categoria: categoria as 'general', orden: i, enInicio },
    })
  }

  // 5. Globals
  await payload.updateGlobal({
    slug: 'configuracion',
    context: ctx,
    data: {
      nombreComercial: 'Romeliza',
      razonSocial: 'Transportes Romeliza S.A.C.',
      ruc: '20273841700',
      eslogan: 'Más de 30 años uniendo el sur del Perú',
      direccionFiscal: 'Av. Arturo Ibáñez s/n, Terminal Terrestre, Jacobo Hunter, Arequipa',
      colorPrimario: '#FFC629',
      colorSecundario: '#0B2559',
      whatsapp: '999999999',
      telefono: '(054) 000000',
      email: 'informes@romeliza.pe',
      emailReclamos: 'reclamos@romeliza.pe',
      horarioAtencion: 'Lun a dom, 5:00 a. m. – 11:00 p. m.',
      tiempoRespuesta: 'Respondemos en unos 10 minutos',
      redes: { facebook: 'https://www.facebook.com/RomelizaSAC/' },
      terminos: lexicalParagraphs([
        'La compra de un pasaje implica la aceptación de las presentes condiciones del servicio de transporte de Transportes Romeliza S.A.C. (RUC 20273841700).',
        'El pasajero debe presentarse en el terminal de salida con al menos 30 minutos de anticipación y portar su documento de identidad. El boleto es personal e intransferible.',
        'Cada pasajero puede transportar hasta 20 kg de equipaje en bodega y 5 kg de equipaje de mano. La empresa no se responsabiliza por objetos de valor no declarados.',
        'Las postergaciones pueden solicitarse sin costo hasta 6 horas antes de la salida, sujetas a disponibilidad. Las devoluciones se rigen por la normativa vigente del MTC e INDECOPI.',
        'Está prohibido transportar sustancias peligrosas, inflamables o ilícitas. La empresa se reserva el derecho de revisar el equipaje conforme a ley.',
      ]),
      privacidad: lexicalParagraphs([
        'Transportes Romeliza S.A.C. trata los datos personales de sus clientes conforme a la Ley N.º 29733, Ley de Protección de Datos Personales, y su reglamento.',
        'Los datos que nos proporcionas (nombre, documento de identidad, teléfono y correo) se usan únicamente para emitir tu boleto, gestionar tus envíos, atender tus reclamos y cumplir obligaciones legales ante la SUNAT y el MTC.',
        'No compartimos tu información con terceros salvo mandato legal. Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición escribiendo a informes@romeliza.pe.',
      ]),
      seoTitulo: 'Romeliza | Pasajes de bus Arequipa, Lima, Cusco y Chala',
      seoDescripcion: 'Transportes Romeliza: pasajes de bus desde Arequipa a Lima, Cusco, Chala, Nasca y Camaná. Compra por WhatsApp. Envío de encomiendas y carga en el sur del Perú.',
    },
  })

  await payload.updateGlobal({
    slug: 'home',
    context: ctx,
    data: {
      slides: [
        { titulo: 'Pasajes y encomiendas *desde Arequipa*', subtitulo: 'Buses diarios a Lima, Cusco, Chala, Nasca y Camaná, y envío de encomiendas y carga entre nuestras agencias.', ctaTexto: 'Comprar pasaje' },
      ],
      cifras: [
        { valor: '+30', etiqueta: 'años de experiencia' },
        { valor: '6', etiqueta: 'ciudades conectadas' },
        { valor: '+20', etiqueta: 'salidas diarias' },
        { valor: '+1 millón', etiqueta: 'pasajeros transportados' },
      ],
      beneficiosTitulo: '¿Por qué viajar con Romeliza?',
      beneficios: [
        { icono: 'shield', titulo: 'Viaje seguro', descripcion: 'Buses con GPS monitoreado las 24 horas, dos conductores en rutas largas y mantenimiento preventivo permanente.' },
        { icono: 'clock', titulo: 'Puntualidad', descripcion: 'Salimos a la hora. Respetamos tu tiempo en cada salida.' },
        { icono: 'seat', titulo: 'Comodidad', descripcion: 'Asientos semicama y cama 160° y 180°, mantas y baño a bordo.' },
        { icono: 'box', titulo: 'Encomiendas y carga', descripcion: 'Envía paquetes a todas nuestras agencias y recógelos el mismo día.' },
      ],
      rutasTitulo: 'Nuestros destinos',
      rutasSubtitulo: 'Elige tu destino y compra tu pasaje por WhatsApp',
      mapaTitulo: 'Estamos presentes en el sur y el centro del Perú',
      mapaSubtitulo: 'Agencias en Arequipa, Ica, Lima y Cusco. Encuentra la más cercana.',
      encomiendasTitulo: 'Envía tus encomiendas y carga',
      encomiendasTexto: 'Sobres, paquetes y carga pesada a Lima, Arequipa, Cusco, Chala, Nasca y Camaná, con entrega rápida y seguimiento por WhatsApp.',
      faqTitulo: 'Preguntas frecuentes',
      ctaFinalTitulo: '¿Listo para viajar?',
      ctaFinalTexto: 'Escríbenos por WhatsApp y separa tu asiento ahora.',
    },
  })

  await payload.updateGlobal({
    slug: 'encomiendas',
    context: ctx,
    data: {
      titulo: 'Encomiendas y carga',
      introduccion: 'Enviamos tus sobres, paquetes y carga en nuestros propios buses a Arequipa, Lima, Cusco, Chala, Nasca y Camaná. Tu envío viaja en la siguiente salida disponible y te avisamos cuando llega.',
      servicios: [
        { nombre: 'Encomiendas', descripcion: 'Sobres, documentos y paquetes de hasta 30 kg.', caracteristicas: [{ texto: 'Llegada el mismo día o al día siguiente' }, { texto: 'Pago en origen o en destino' }, { texto: 'Aviso por mensaje cuando llega' }] },
        { nombre: 'Carga', descripcion: 'Mercadería y envíos de mayor peso y volumen para negocios y personas.', caracteristicas: [{ texto: 'Cotización personalizada por WhatsApp' }, { texto: 'Almacén de carga en Arequipa' }, { texto: 'Crédito para empresas con contrato' }] },
      ],
      requisitos: [
        { texto: 'Presentar el DNI del remitente' },
        { texto: 'Nombre, DNI y teléfono del destinatario' },
        { texto: 'Paquete bien embalado y rotulado' },
        { texto: 'Declarar el contenido y su valor' },
        { texto: 'No se aceptan dinero, joyas, sustancias peligrosas ni productos ilícitos' },
        { texto: 'El destinatario recoge con su DNI en la agencia de destino' },
      ],
    },
  })

  await payload.updateGlobal({
    slug: 'nosotros',
    context: ctx,
    data: {
      titulo: 'Sobre Romeliza',
      historia: lexicalParagraphs([
        'Transportes Romeliza S.A.C. nació en Arequipa en la década de 1990 como una empresa familiar dedicada al transporte interprovincial de pasajeros y encomiendas por la costa sur del Perú.',
        'Empezamos uniendo Arequipa con Camaná y Chala, acompañando a comerciantes, agricultores y familias de la provincia de Caravelí. Con los años ampliamos nuestras rutas a Nasca, Lima y Cusco, y renovamos la flota con buses semicama y cama.',
        'Hoy, desde nuestra sede en el Terminal Terrestre de Arequipa, seguimos trabajando con el mismo compromiso: llevar a cada pasajero y cada encomienda a su destino de forma segura, puntual y cómoda.',
      ]),
      mision: 'Brindar un servicio de transporte de pasajeros y encomiendas seguro, puntual y cómodo, que conecte a las familias y a los negocios del sur del Perú.',
      vision: 'Ser la empresa de transporte terrestre preferida del sur del Perú, reconocida por su seguridad, su calidad de servicio y su trato cercano.',
      valores: [
        { titulo: 'Seguridad', descripcion: 'La vida de nuestros pasajeros y colaboradores es lo primero.' },
        { titulo: 'Puntualidad', descripcion: 'Respetamos el tiempo de nuestros clientes en cada salida.' },
        { titulo: 'Responsabilidad', descripcion: 'Cuidamos cada encomienda como si fuera nuestra.' },
        { titulo: 'Cercanía', descripcion: 'Somos una empresa arequipeña que conoce a su gente.' },
      ],
      flota: [
        { nombre: 'Bus económico', descripcion: 'Para rutas cortas como Arequipa – Camaná: asientos reclinables y salidas frecuentes.' },
        { nombre: 'Bus semicama', descripcion: 'Asientos reclinables a 140°, baño a bordo y aire acondicionado.' },
        { nombre: 'Bus cama 160°', descripcion: 'Dos pisos, mayor reclinación, mantas y servicio a bordo para viajes nocturnos.' },
        { nombre: 'Bus cama 180° (VIP)', descripcion: 'Asientos que se reclinan por completo en el primer piso, ideales para Arequipa – Lima.' },
      ],
    },
  })

  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    await payload.create({
      collection: 'users',
      data: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, nombre: 'Administrador' },
    })
  }

  payload.logger.info('Seed completado.')
  process.exit(0)
}

try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
