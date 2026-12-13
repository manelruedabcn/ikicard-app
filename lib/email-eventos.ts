import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'

// Lectura de los eventos de correo de Resend (enviado, entregado, abierto,
// clic, rebote) para el CRM y el panel del programa. Los datos los escribe
// /api/resend/webhook en email_eventos; la vista email_resumen da una fila por
// correo. Solo hay datos desde el 04-12-2026.

// 'abierto' = leído por la persona (apertura más de un minuto después de la
// entrega). 'precargado' = solo la apertura automática de Gmail al entregarlo:
// no dice nada de si lo ha leído. Ver migrations/email-eventos.sql.
export type EstadoCorreo = 'problema' | 'clic' | 'abierto' | 'precargado' | 'entregado' | 'enviado'

export interface CorreoResumen {
  emailId: string
  destinatario: string
  asunto: string
  tipo: string | null          // 'programa' | 'seguimiento' | null (otros)
  mensaje: string | null       // semana1, jueves1… en los del programa
  inscripcionId: string | null
  enviadoAt: string | null
  entregadoAt: string | null
  aperturaAt: string | null
  aperturas: number
  lecturas: number
  primeraLecturaAt: string | null
  ultimaLecturaAt: string | null
  clics: number
  ultimoClicAt: string | null
  estado: EstadoCorreo
}

// Los colores de cada estado viven en app/[locale]/admin/CorreosChips.tsx
// (Tailwind solo lee las clases que hay dentro de app/).

// Etiqueta corta para los correos del programa y del seguimiento.
export function etiquetaCorreo(c: Pick<CorreoResumen, 'tipo' | 'mensaje' | 'asunto'>): string {
  if (c.tipo === 'seguimiento') return 'Test'
  const m = c.mensaje || ''
  if (m === 'bienvenida') return 'Bienv.'
  if (m === 'cierre') return 'Cierre'
  const s = m.match(/^semana(\d)$/)
  if (s) return `S${s[1]}`
  const j = m.match(/^jueves(\d)$/)
  if (j) return `J${j[1]}`
  return m || c.asunto.slice(0, 18)
}

interface FilaVista {
  email_id: string
  destinatario: string | null
  asunto: string | null
  tipo: string | null
  mensaje: string | null
  inscripcion_id: string | null
  enviado_at: string | null
  entregado_at: string | null
  primera_apertura_at: string | null
  aperturas: number | null
  clics: number | null
  problema: boolean | null
  lecturas: number | null
  primera_lectura_at: string | null
  ultima_lectura_at: string | null
  ultimo_clic_at: string | null
}

function aResumen(f: FilaVista): CorreoResumen {
  const aperturas = Number(f.aperturas || 0)
  const clics = Number(f.clics || 0)
  const lecturas = Number(f.lecturas || 0)
  const estado: EstadoCorreo = f.problema ? 'problema'
    : clics > 0 ? 'clic'
    : lecturas > 0 ? 'abierto'
    : aperturas > 0 ? 'precargado'
    : f.entregado_at ? 'entregado' : 'enviado'
  return {
    emailId: f.email_id,
    destinatario: (f.destinatario || '').toLowerCase(),
    asunto: f.asunto || '',
    tipo: f.tipo,
    mensaje: f.mensaje,
    inscripcionId: f.inscripcion_id,
    enviadoAt: f.enviado_at,
    entregadoAt: f.entregado_at,
    aperturaAt: f.primera_apertura_at,
    aperturas,
    lecturas,
    primeraLecturaAt: f.primera_lectura_at,
    ultimaLecturaAt: f.ultima_lectura_at,
    clics,
    ultimoClicAt: f.ultimo_clic_at,
    estado,
  }
}

// Todos los correos con eventos, del más antiguo al más reciente. El volumen
// es pequeño (un puñado de correos al día); si crece, filtrar por destinatario.
export async function todosLosCorreos(): Promise<CorreoResumen[]> {
  const admin = createAdminClient()
  const { data, error } = await admin.from('email_resumen').select('*').limit(5000)
  if (error) {
    console.error('[email eventos]', error.message)
    return []
  }
  return ((data || []) as FilaVista[])
    .map(aResumen)
    .sort((a, b) => (a.enviadoAt || a.entregadoAt || '').localeCompare(b.enviadoAt || b.entregadoAt || ''))
}

// Gmail ignora los puntos: manel.rueda@ y manelrueda@ son el mismo buzón. Se
// quitan para que el CRM los junte. Lo que va tras «+» se mantiene: son
// direcciones de prueba distintas y conviene verlas por separado.
export function normalizarCorreo(email: string | null | undefined): string {
  const e = (email || '').trim().toLowerCase()
  const [local, dominio] = e.split('@')
  if (!dominio) return e
  if (dominio === 'gmail.com' || dominio === 'googlemail.com') return `${local.replace(/\./g, '')}@gmail.com`
  return e
}

export function porDestinatario(correos: CorreoResumen[]): Map<string, CorreoResumen[]> {
  const m = new Map<string, CorreoResumen[]>()
  for (const c of correos) {
    if (!c.destinatario) continue
    const clave = normalizarCorreo(c.destinatario)
    const lista = m.get(clave) || []
    lista.push(c)
    m.set(clave, lista)
  }
  return m
}

export function porInscripcion(correos: CorreoResumen[]): Map<string, CorreoResumen[]> {
  const m = new Map<string, CorreoResumen[]>()
  for (const c of correos) {
    if (!c.inscripcionId) continue
    const lista = m.get(c.inscripcionId) || []
    lista.push(c)
    m.set(c.inscripcionId, lista)
  }
  return m
}

// Cuántos de estos correos se leyeron (o se pulsó algo en ellos). La
// apertura automática de Gmail no cuenta.
export function tasaApertura(correos: CorreoResumen[]): { total: number; abiertos: number; pct: number | null } {
  const validos = correos.filter(c => c.estado !== 'problema')
  const abiertos = validos.filter(c => c.estado === 'abierto' || c.estado === 'clic').length
  return { total: correos.length, abiertos, pct: validos.length ? Math.round((abiertos / validos.length) * 100) : null }
}

// Última señal de que la persona ha estado con sus correos: la lectura o el
// clic más reciente. null si aún no hay ninguna.
export function ultimaSenal(correos: CorreoResumen[]): { at: string; asunto: string; clic: boolean } | null {
  let mejor: { at: string; asunto: string; clic: boolean } | null = null
  for (const c of correos) {
    for (const [at, clic] of [[c.ultimaLecturaAt, false], [c.ultimoClicAt, true]] as const) {
      if (at && (!mejor || at > mejor.at)) mejor = { at, asunto: c.asunto, clic }
    }
  }
  return mejor
}
