import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

// Eventos de correo que manda Resend (enviado, entregado, abierto, clic,
// rebotado…). Se guarda uno por fila en email_eventos; la vista
// email_resumen los junta por correo. Ver migrations/email-eventos.sql.
// La firma se comprueba con RESEND_WEBHOOK_SECRET (el «signing secret» del
// webhook en Resend); sin ella, no se guarda nada.

interface EventoResend {
  type?: string
  created_at?: string
  data?: {
    email_id?: string
    to?: string[] | string
    subject?: string
    tags?: Record<string, string> | { name: string; value: string }[]
    click?: { link?: string }
  }
}

// Resend manda las etiquetas como objeto o como lista según la versión.
function etiquetas(tags: Record<string, string> | { name: string; value: string }[] | undefined) {
  if (!tags) return null
  if (Array.isArray(tags)) return Object.fromEntries(tags.map(t => [t.name, t.value]))
  return tags
}

export async function POST(req: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET
  if (!secret) return NextResponse.json({ ok: false, error: 'not configured' }, { status: 500 })

  const payload = await req.text()
  let evento: EventoResend
  try {
    evento = new Resend(process.env.RESEND_API_KEY).webhooks.verify({
      payload,
      headers: {
        id: req.headers.get('svix-id') || '',
        timestamp: req.headers.get('svix-timestamp') || '',
        signature: req.headers.get('svix-signature') || '',
      },
      webhookSecret: secret,
    }) as EventoResend
  } catch {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const d = evento.data
  const emailId = d?.email_id
  const tipo = (evento.type || '').replace(/^email\./, '')
  if (!emailId || !tipo) return NextResponse.json({ ok: true, skipped: true })

  const admin = createAdminClient()
  const { error } = await admin.from('email_eventos').upsert({
    email_id: emailId,
    tipo,
    destinatario: Array.isArray(d.to) ? d.to[0] : d.to || null,
    asunto: d.subject || null,
    etiquetas: etiquetas(d.tags),
    enlace: d.click?.link || null,
    ocurrido_at: evento.created_at || new Date().toISOString(),
  }, { onConflict: 'email_id,tipo,ocurrido_at', ignoreDuplicates: true })
  if (error) {
    console.error('[resend webhook]', error.message)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
