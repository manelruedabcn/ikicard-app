import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { unsubUrl } from '@/lib/notify'
import { sendInventarioEmail, sendProgramaEmail } from '@/lib/email'
import { syncCrmContact } from '@/lib/crm-sync'
import { buildDevolucion, getInvExercise } from '@/lib/inventario-content'
import { buildLectura, parseInvAnswers, type ExerciseKey, type InvAnswers } from '@/lib/inventario'
import { addDays, encuentroEnVentana, madridParts, PROGRAMA_CALENDARIO, PROGRAMA_CHECKINS, esperaTest, semanaDeJueves, type ProgramaCheckin } from '@/lib/programa'
import {
  formatProgramaDate,
  formatProgramaDateTime,
  getProgramaTexts,
  type ProgramaContext,
  type ProgramaMail,
} from '@/lib/programa-content'
import type { ProgramaSemanal } from '@/lib/programa'

// Servidor del programa «Un mes conociendo tu ikigai»: inscribir, construir
// cada correo con los datos de la persona y enviarlo una sola vez.

const APP_URL = 'https://app.ikigaier.com'
const WEB_URL = 'https://www.ikigaier.com'

export interface Inscripcion {
  id: string
  email: string
  locale: string
  start_date: string
  status: string
  confirmed_at: string | null
  created_at: string
  token: string
  lead_id: string | null
  first_attempt_id: string | null
  first_answers: unknown
  first_exercise: string | null
  user_id: string | null
  origen: string
}

const INSCRIPCION_COLS = 'id, email, locale, start_date, status, token, lead_id, first_attempt_id, first_answers, first_exercise, user_id, confirmed_at, created_at, origen'

function lang(locale: string): 'es' | 'ca' | 'en' {
  return locale === 'en' ? 'en' : locale === 'ca' ? 'ca' : 'es'
}

// PASO con cuenta solo cuando la verificación de cuentas de Supabase funcione
// (correo propio configurado). Mientras tanto, PASO sin registro.
const PASO_CON_CUENTA = process.env.PROGRAMA_PASO_CON_CUENTA === '1'

function links(insc: Inscripcion) {
  const l = lang(insc.locale)
  const libro = { es: '/es/libros/el-ikigai-que-no-te-contaron/', ca: '/ca/llibres/el-ikigai-que-no-te-contaron/', en: '/en/books/el-ikigai-que-no-te-contaron/' }[l]
  const librosPage = { es: '/es/libros/', ca: '/ca/llibres/', en: '/en/books/' }[l]
  const taller = { es: '/es/taller/', ca: '/ca/taller/', en: '/en/workshop/' }[l]
  return {
    // Con cuenta: el registro vuelve a /paso. Sin cuenta: directo a /paso.
    paso: PASO_CON_CUENTA ? `${APP_URL}/${l}/login?next=${encodeURIComponent(`/${l}/paso`)}` : `${APP_URL}/${l}/paso`,
    // El mismo enlace personal sirve para el primer test (entrada por la
    // página del programa) y para repetirlo en la semana 4.
    repetir: `${APP_URL}/${l}/inventario?prog=${insc.token}`,
    // Sin página propia del curso, no se ofrece (null).
    curso: process.env.PROGRAMA_CURSO_URL || null,
    libro: `${WEB_URL}${libro}`,
    libros: `${WEB_URL}${librosPage}`,
    // Taller presencial «Yo soy IKIGAIER» (cierre del programa).
    taller: `${WEB_URL}${taller}`,
  }
}

// Encuentros en grupo que caen dentro del mes de la persona y aún no han pasado.
async function encuentrosPara(insc: Inscripcion) {
  const admin = createAdminClient()
  const { data } = await admin
    .from('programa_encuentros')
    .select('id, starts_at, url, locale')
    .gte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: true })
  return (data || [])
    .filter(e => !e.locale || e.locale === lang(insc.locale))
    .filter(e => encuentroEnVentana(insc.start_date, madridParts(new Date(e.starts_at)).date))
    .map(e => ({ when: formatProgramaDateTime(insc.locale, e.starts_at), url: e.url as string }))
}

function checkinLinks(insc: Inscripcion, semana: number): Record<ProgramaCheckin, string> {
  const l = lang(insc.locale)
  const url = (r: ProgramaCheckin) => `${APP_URL}/api/programa/checkin?t=${insc.token}&s=${semana}&r=${r}&l=${l}`
  return Object.fromEntries(PROGRAMA_CHECKINS.map(r => [r, url(r)])) as Record<ProgramaCheckin, string>
}

// Semana 3 (Atravesar): el hilo en el tiempo y cinco minutos de presencia al
// día. Si alguno coincide con el ejercicio que ya le dio su test, su relevo.
export function ejerciciosSemana3(first: string | null): { activo: ExerciseKey; consciente: ExerciseKey } {
  return {
    activo: first === 'tiempo' ? 'dejaste' : 'tiempo',
    consciente: first === 'cotidiano' ? 'pilares' : 'cotidiano',
  }
}

async function contexto(insc: Inscripcion, semanaCheckin: number | null = null): Promise<ProgramaContext> {
  const exercise = insc.first_exercise ? getInvExercise(insc.locale, insc.first_exercise as ExerciseKey) : null
  const s3 = ejerciciosSemana3(insc.first_exercise)
  return {
    startDate: insc.start_date,
    exercise,
    semana3: { activo: getInvExercise(insc.locale, s3.activo), consciente: getInvExercise(insc.locale, s3.consciente) },
    links: links(insc),
    encuentros: await encuentrosPara(insc),
    pasoConCuenta: PASO_CON_CUENTA,
    tieneTest: Boolean(insc.first_answers),
    checkin: semanaCheckin ? checkinLinks(insc, semanaCheckin) : null,
  }
}

// Una reserva con caducidad evita que una ejecución interrumpida bloquee el
// correo para siempre. La fila del mensaje solo se crea tras la aceptación
// de Resend. Su clave de idempotencia protege también el reintento inmediato
// si el proveedor aceptó el mensaje pero se perdió la respuesta.
export async function enviarUnaVez(insc: Inscripcion, mensaje: string, mail: ProgramaMail): Promise<boolean> {
  const admin = createAdminClient()
  const previo = await admin.from('programa_envios').select('mensaje')
    .eq('inscripcion_id', insc.id).eq('mensaje', mensaje).maybeSingle()
  if (previo.error) throw new Error(previo.error.message)
  if (previo.data) return false

  const reserva = `reserva:${mensaje}`
  const vencimiento = new Date(Date.now() - 15 * 60_000).toISOString()
  const limpiar = await admin.from('programa_envios').delete()
    .eq('inscripcion_id', insc.id).eq('mensaje', reserva).lt('sent_at', vencimiento)
  if (limpiar.error) throw new Error(limpiar.error.message)
  const { data: reservado, error } = await admin.from('programa_envios')
    .upsert({ inscripcion_id: insc.id, mensaje: reserva, sent_at: new Date().toISOString() }, { onConflict: 'inscripcion_id,mensaje', ignoreDuplicates: true })
    .select('mensaje')
  if (error) throw new Error(error.message)
  if (!reservado || reservado.length === 0) return false

  try {
    // Otra ejecución pudo terminar entre la primera lectura y la reserva.
    const terminado = await admin.from('programa_envios').select('mensaje')
      .eq('inscripcion_id', insc.id).eq('mensaje', mensaje).maybeSingle()
    if (terminado.error) throw new Error(terminado.error.message)
    if (terminado.data) return false
    await sendProgramaEmail(insc.email, insc.locale, mail, unsubUrl(`prog:${insc.id}`, insc.locale), `programa/${insc.id}/${mensaje}`, [{ name: 'tipo', value: 'programa' }, { name: 'mensaje', value: mensaje }, { name: 'inscripcion', value: insc.id }])
    const guardado = await admin.from('programa_envios')
      .upsert({ inscripcion_id: insc.id, mensaje, sent_at: new Date().toISOString() }, { onConflict: 'inscripcion_id,mensaje', ignoreDuplicates: true })
    if (guardado.error) throw new Error(guardado.error.message)
    return true
  } finally {
    const liberar = await admin.from('programa_envios').delete().eq('inscripcion_id', insc.id).eq('mensaje', reserva)
    if (liberar.error) console.error('[programa] liberar reserva', insc.id, liberar.error.message)
  }
}

// Quien tiene cuenta tiene su mes en el panel: el correo lo enlaza justo
// después del primer párrafo. El correo sigue siendo completo.
function conPanel(insc: Inscripcion, mail: ProgramaMail): ProgramaMail {
  if (!insc.user_id) return mail
  const t = getProgramaTexts(insc.locale)
  const cta = { kind: 'cta' as const, href: `${APP_URL}/${lang(insc.locale)}/mes`, label: t.abrirMes }
  return { ...mail, blocks: [mail.blocks[0], cta, ...mail.blocks.slice(1)] }
}

// Frases de su libreta (panel), leídas en el servidor.
async function respuestas(insc: Inscripcion, campos: string[]): Promise<Record<string, string>> {
  if (!insc.user_id) return {}
  const admin = createAdminClient()
  const { data } = await admin
    .from('programa_respuestas')
    .select('campo, texto')
    .eq('inscripcion_id', insc.id)
    .in('campo', campos)
  return Object.fromEntries((data || []).map(r => [r.campo, r.texto as string]))
}

export async function enviarSemanal(insc: Inscripcion, key: ProgramaSemanal): Promise<boolean> {
  const t = getProgramaTexts(insc.locale)
  const mail = t.semanal[key](await contexto(insc, semanaDeJueves(key)))

  // Cierre: le devuelve sus propias frases (la del primer día y la del
  // ruido), si las escribió en su libreta del panel.
  if (key === 'cierre') {
    const r = await respuestas(insc, ['ancla', 'ruido'])
    const eco = [r.ancla && t.cierreEco.ancla(r.ancla.trim()), r.ruido && t.cierreEco.ruido(r.ruido.trim())]
      .filter((x): x is string => Boolean(x))
      .map(text => ({ kind: 'p' as const, text }))
    mail.blocks.splice(1, 0, ...eco)
  }

  // Lunes de las semanas 2-4: si el jueves anterior respondió «no» o «a
  // medias», el correo empieza reconociéndolo. Nunca bloquea nada.
  const m = /^semana(\d)$/.exec(key)
  if (m && Number(m[1]) > 1) {
    const admin = createAdminClient()
    const { data } = await admin
      .from('programa_checkins')
      .select('respuesta')
      .eq('inscripcion_id', insc.id)
      .eq('semana', Number(m[1]) - 1)
      .maybeSingle()
    const linea = data?.respuesta ? t.retomar[data.respuesta as ProgramaCheckin] : undefined
    if (linea) mail.blocks.unshift({ kind: 'p', text: linea, muted: true })
  }
  return enviarUnaVez(insc, key, conPanel(insc, mail))
}

export async function enviarAvisoEncuentro(insc: Inscripcion, encuentro: { id: string; starts_at: string; url: string }) {
  const t = getProgramaTexts(insc.locale)
  const mail = t.encuentro(formatProgramaDateTime(insc.locale, encuentro.starts_at), encuentro.url)
  return enviarUnaVez(insc, `encuentro:${encuentro.id}`, mail)
}

// Doble confirmación. Pedir el programa crea (o reutiliza) una inscripción
// «pendiente»; la persona entra al pulsar «Confirmar mi plaza» en el correo
// de su devolución. Así nadie apunta un correo ajeno ni uno con errata.
export type PreparadaEstado = 'pendiente' | 'ya'

export async function prepararInscripcion(input: {
  email: string
  locale: string
  leadId: string | null
  userId: string | null
  attemptId: string | null
  // null: entra por la página del programa y aún no ha hecho el test.
  answers: InvAnswers | null
  origen: 'test' | 'programa' | 'plantilla'
}): Promise<{ inscripcion: Inscripcion; estado: PreparadaEstado }> {
  const admin = createAdminClient()
  const { data: activa } = await admin
    .from('programa_inscripciones')
    .select(INSCRIPCION_COLS)
    .eq('email', input.email)
    .eq('status', 'activa')
    .maybeSingle()
  if (activa) return { inscripcion: activa as Inscripcion, estado: 'ya' }

  // Los datos con los que entra son los de su último test: si repite el
  // Inventario antes de confirmar, la pendiente se actualiza (mismo enlace).
  // Sin test (página del programa) no se pisan unas respuestas anteriores.
  const datos: Record<string, unknown> = { locale: lang(input.locale) }
  if (input.leadId) datos.lead_id = input.leadId
  if (input.userId) datos.user_id = input.userId
  if (input.answers) {
    datos.first_attempt_id = input.attemptId
    datos.first_answers = input.answers
    datos.first_exercise = buildLectura(input.answers).exercise
  }
  const { data: pendiente } = await admin
    .from('programa_inscripciones')
    .select('id')
    .eq('email', input.email)
    .eq('status', 'pendiente')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const res = pendiente
    ? await admin.from('programa_inscripciones').update(datos).eq('id', pendiente.id).select(INSCRIPCION_COLS).single()
    : await admin
        .from('programa_inscripciones')
        // start_date provisional: el definitivo se fija al confirmar.
        .insert({ ...datos, email: input.email, origen: input.origen, status: 'pendiente', start_date: madridParts().date })
        .select(INSCRIPCION_COLS)
        .single()
  if (res.error || !res.data) throw new Error(res.error?.message || 'inscripción no creada')
  return { inscripcion: res.data as Inscripcion, estado: 'pendiente' }
}

export async function enviarBienvenida(insc: Inscripcion): Promise<boolean> {
  const t = getProgramaTexts(insc.locale)
  const mail = t.bienvenida(await contexto(insc), formatProgramaDate(insc.locale, insc.start_date))
  return enviarUnaVez(insc, 'bienvenida', conPanel(insc, mail))
}

export async function enviarRecordatorioTest(insc: Inscripcion): Promise<boolean> {
  const t = getProgramaTexts(insc.locale)
  return enviarUnaVez(insc, 'recordatorio_test', {
    subject: t.recordatorioTest.subject,
    blocks: [
      { kind: 'p', text: t.recordatorioTest.text },
      { kind: 'cta', href: links(insc).repetir, label: t.sinTest.button },
      { kind: 'sign', text: 'Manel' },
    ],
  })
}

// ¿Ya hace (o hizo) el programa con este correo? Sirve para no invitar a
// «Un mes conociendo tu ikigai» a quien ya está dentro o lo terminó.
export async function estaEnPrograma(email: string): Promise<boolean> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('programa_inscripciones')
    .select('id')
    .eq('email', email.trim().toLowerCase())
    .in('status', ['activa', 'completada'])
    .limit(1)
  if (error) throw new Error(error.message)
  return Boolean(data?.length)
}

// Entrada al programa con cuenta. Con el intento, ese test es su punto de
// partida (lo recoge /programa/empezar).
export function empezarUrl(locale: string, attemptId: string | null): string {
  return `${APP_URL}/${lang(locale)}/programa/empezar${attemptId ? `?intento=${attemptId}` : ''}`
}

export function confirmarUrl(insc: Inscripcion): string {
  return `${APP_URL}/api/programa/confirmar?t=${insc.token}&l=${lang(insc.locale)}`
}

// Correo «Confirma tu plaza» para quien se apunta en la página del programa
// (quien viene del test lo recibe dentro de su devolución). Si lo vuelve a
// pedir, se reenvía, pero no más de una vez cada 10 minutos: nadie puede
// usar el formulario para llenar de correos el buzón de otra persona.
const REENVIO_MIN = 10

export async function enviarConfirmacion(insc: Inscripcion): Promise<boolean> {
  const admin = createAdminClient()
  const { data: previo } = await admin
    .from('programa_envios')
    .select('sent_at')
    .eq('inscripcion_id', insc.id)
    .eq('mensaje', 'confirmacion')
    .maybeSingle()
  if (previo?.sent_at && Date.now() - Date.parse(previo.sent_at) < REENVIO_MIN * 60_000) return false

  const t = getProgramaTexts(insc.locale)
  await sendProgramaEmail(insc.email, insc.locale, {
    subject: t.confirmar.subject,
    blocks: [
      { kind: 'p', text: t.confirmar.text },
      { kind: 'cta', href: confirmarUrl(insc), label: t.confirmar.button },
      { kind: 'p', text: t.confirmar.note, muted: true },
      { kind: 'sign', text: 'Manel' },
    ],
  }, null)
  await admin
    .from('programa_envios')
    .upsert({ inscripcion_id: insc.id, mensaje: 'confirmacion', sent_at: new Date().toISOString() }, { onConflict: 'inscripcion_id,mensaje' })
  return true
}

export type ConfirmarEstado = 'confirmada' | 'ya' | 'invalid'

// Pasa una inscripción pendiente a activa: su mes empieza hoy (fecha de Madrid)
// y recibe la bienvenida. Repetir el clic no hace nada (ya está activa).
export async function confirmarInscripcion(token: string): Promise<{ estado: ConfirmarEstado; inscripcion?: Inscripcion }> {
  const admin = createAdminClient()
  const insc = await inscripcionPorToken(token)
  if (!insc) return { estado: 'invalid' }
  if (insc.status === 'activa' || insc.status === 'completada') return { estado: 'ya', inscripcion: insc }
  if (insc.status !== 'pendiente') return { estado: 'invalid' }

  const { data, error } = await admin
    .from('programa_inscripciones')
    .update({ status: 'activa', start_date: madridParts().date, confirmed_at: new Date().toISOString() })
    .eq('id', insc.id)
    .eq('status', 'pendiente')
    .select(INSCRIPCION_COLS)
    .maybeSingle()
  // 23505: ya tiene otra inscripción activa con este correo (índice único).
  if (error?.code === '23505') return { estado: 'ya', inscripcion: insc }
  if (error) throw new Error(error.message)
  // Otra petición la confirmó a la vez: ya está dentro.
  if (!data) return { estado: 'ya', inscripcion: insc }
  const inscripcion = data as Inscripcion

  // Si la bienvenida falla, la persona ya está dentro: la tarea programada
  // la reintenta en la siguiente ejecución, también después del día de alta.
  await enviarBienvenida(inscripcion).catch(err => console.error('[programa] bienvenida error:', err))
  if (inscripcion.first_answers) {
    await enviarSemanal(inscripcion, 'semana1').catch(err => console.error('[programa] semana1 error:', err))
  }

  // El consentimiento de marketing es el que dio (o no) al dejar su correo.
  let marketingConsent = false
  if (inscripcion.lead_id) {
    const { data: lead } = await admin.from('inventario_leads').select('consent').eq('id', inscripcion.lead_id).maybeSingle()
    marketingConsent = Boolean(lead?.consent)
  }
  await syncCrmContact({
    userId: insc.user_id,
    email: inscripcion.email,
    marketingConsent,
    sourceType: 'programa',
    extraSourceType: inscripcion.origen === 'plantilla' ? 'plantilla' : undefined,
    sourceId: inscripcion.id,
    sourceDetail: { start_date: inscripcion.start_date, locale: inscripcion.locale },
  }).catch(err => console.error('[programa] crm sync error:', err))

  return { estado: 'confirmada', inscripcion }
}

// ── El programa con cuenta ─────────────────────────────────────
// Para hacer el programa hay que tener cuenta: la cuenta ya verifica el
// correo, así que la inscripción entra activa directamente (sin «Confirmar
// mi plaza») y la persona recibe la herramienta «programa» en su panel.

async function darPermisoPrograma(userId: string) {
  const admin = createAdminClient()
  const { data: tool } = await admin.from('tools').select('id').eq('code', 'programa').maybeSingle()
  if (!tool) throw new Error('falta la herramienta «programa» (migrations/programa-panel.sql)')
  const { data: ya } = await admin
    .from('entitlements')
    .select('id')
    .eq('user_id', userId)
    .eq('tool_id', tool.id)
    .maybeSingle()
  if (ya) return
  const { error } = await admin.from('entitlements').insert({ user_id: userId, tool_id: tool.id, source: 'free' })
  if (error) throw new Error(error.message)
}

export async function inscribirConCuenta(input: {
  userId: string
  email: string
  locale: string
  // Test hecho antes de entrar (desde el final del test): sus respuestas
  // son el punto de partida y su devolución se le envía al correo.
  attemptId: string | null
  // Llega desde la plantilla ikigai de la web (?src=plantilla).
  plantilla?: boolean
}): Promise<{ inscripcion: Inscripcion; nueva: boolean }> {
  const admin = createAdminClient()
  const email = input.email.trim().toLowerCase()

  // ¿Ya está dentro? Por su cuenta o por su correo (se apuntó antes sin cuenta).
  const porCuenta = await admin.from('programa_inscripciones').select(INSCRIPCION_COLS)
    .eq('user_id', input.userId).eq('status', 'activa').maybeSingle()
  const porCorreo = porCuenta.data ? null : await admin.from('programa_inscripciones').select(INSCRIPCION_COLS)
    .eq('email', email).eq('status', 'activa').maybeSingle()
  const activa = (porCuenta.data || porCorreo?.data) as Inscripcion | null
  if (activa) {
    if (!activa.user_id) {
      await admin.from('programa_inscripciones').update({ user_id: input.userId }).eq('id', activa.id)
      activa.user_id = input.userId
    }
    await darPermisoPrograma(input.userId)
    return { inscripcion: activa, nueva: false }
  }

  let answers: InvAnswers | null = null
  if (input.attemptId) {
    const { data: intento } = await admin.from('inventario_attempts').select('answers, user_id').eq('id', input.attemptId).maybeSingle()
    // Solo un intento sin dueño o suyo: nadie adopta el test de otra persona.
    if (intento && (!intento.user_id || intento.user_id === input.userId)) {
      answers = parseInvAnswers(intento.answers)
      if (!intento.user_id) await admin.from('inventario_attempts').update({ user_id: input.userId }).eq('id', input.attemptId)
    }
  }

  const { inscripcion } = await prepararInscripcion({
    email, locale: input.locale, leadId: null, userId: input.userId,
    attemptId: answers ? input.attemptId : null, answers, origen: input.plantilla ? 'plantilla' : answers ? 'test' : 'programa',
  })
  const r = await confirmarInscripcion(inscripcion.token)
  const final = r.inscripcion ?? inscripcion
  await darPermisoPrograma(input.userId)

  if (answers && r.estado === 'confirmada') {
    await sendInventarioEmail(email, lang(input.locale), buildDevolucion(answers, '', lang(input.locale)), null)
      .catch(err => console.error('[programa] devolución error:', err))
  }
  return { inscripcion: final, nueva: r.estado === 'confirmada' }
}

// ── El panel (/mes) ────────────────────────────────────────────
// Cada correo del calendario se abre en el panel el día que sale (fecha de
// Madrid). El contenido es el mismo que el del correo, sin el check-in por
// enlace (en el panel se responde con botones).
export interface PanelItem {
  key: ProgramaSemanal
  date: string
  abierto: boolean
  mail: ProgramaMail | null
}

export async function panelDelPrograma(insc: Inscripcion): Promise<{ items: PanelItem[]; today: string; esperandoTest: boolean; checkins: Partial<Record<number, ProgramaCheckin>> }> {
  const t = getProgramaTexts(insc.locale)
  const today = madridParts().date
  const ctx = await contexto(insc, null)
  const { data: envios, error: enviosError } = await createAdminClient().from('programa_envios')
    .select('mensaje').eq('inscripcion_id', insc.id)
  if (enviosError) throw new Error(enviosError.message)
  const esperandoTest = esperaTest(insc.first_answers, new Set((envios || []).map(e => e.mensaje)))
  const items = PROGRAMA_CALENDARIO.map(({ key, day }) => {
    const date = addDays(insc.start_date, day)
    const abierto = !esperandoTest && date <= today
    return { key, date, abierto, mail: abierto ? t.semanal[key](ctx) : null }
  })
  const admin = createAdminClient()
  const { data } = await admin.from('programa_checkins').select('semana, respuesta').eq('inscripcion_id', insc.id)
  const checkins = Object.fromEntries((data || []).map(c => [c.semana, c.respuesta as ProgramaCheckin]))
  return { items, today, esperandoTest, checkins }
}

type InscripcionToken = Inscripcion & { final_attempt_id: string | null }

export async function inscripcionPorToken(token: string): Promise<InscripcionToken | null> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('programa_inscripciones')
    .select(`${INSCRIPCION_COLS}, final_attempt_id`)
    .eq('token', token)
    .maybeSingle()
  return (data as InscripcionToken | null) ?? null
}

export { INSCRIPCION_COLS }
