import { ESTADO_CORREO, etiquetaCorreo, type CorreoResumen } from '@/lib/email-eventos'

// Fila de correos de una persona: una pastilla por correo, con su color según
// lo que pasó (abierto, clic, entregado sin abrir…). Al pasar el ratón, el
// detalle. Se usa en el CRM y en el panel del programa.

const hora = (d: string | null) => d
  ? new Date(d).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' })
  : '—'

export function detalleCorreo(c: CorreoResumen): string {
  return [
    c.asunto,
    `Enviado: ${hora(c.enviadoAt)}`,
    `Entregado: ${hora(c.entregadoAt)}`,
    c.aperturaAt ? `Abierto: ${hora(c.aperturaAt)} (${c.aperturas} ${c.aperturas === 1 ? 'vez' : 'veces'})` : 'Sin abrir',
    c.clics ? `Clics: ${c.clics}` : '',
  ].filter(Boolean).join('\n')
}

export function CorreosChips({ correos, vacio = 'Sin datos aún' }: { correos: CorreoResumen[]; vacio?: string }) {
  if (!correos.length) return <span className="text-[11px] text-[#272727]/35">{vacio}</span>
  return (
    <div className="flex flex-wrap gap-1">
      {correos.map(c => (
        <span key={c.emailId} title={detalleCorreo(c)} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ${ESTADO_CORREO[c.estado].chip}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${ESTADO_CORREO[c.estado].dot}`} />
          {etiquetaCorreo(c)}
        </span>
      ))}
    </div>
  )
}

export function LeyendaCorreos() {
  return (
    <div className="flex flex-wrap gap-3 text-[11px] text-[#272727]/55">
      {(['abierto', 'clic', 'entregado', 'problema'] as const).map(e => (
        <span key={e} className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${ESTADO_CORREO[e].dot}`} />{ESTADO_CORREO[e].label}</span>
      ))}
      <span className="text-[#272727]/40">· Datos desde el 4 dic 2026. La apertura es orientativa; los clics son fiables.</span>
    </div>
  )
}
