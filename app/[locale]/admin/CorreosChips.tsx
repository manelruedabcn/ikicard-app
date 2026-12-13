import { etiquetaCorreo, type CorreoResumen, type EstadoCorreo } from '@/lib/email-eventos'

// Fila de correos de una persona: una pastilla por correo, con su color según
// lo que pasó (abierto, clic, entregado sin abrir…). Al pasar el ratón, el
// detalle. Se usa en el CRM y en el panel del programa.

export const ESTADO_CORREO: Record<EstadoCorreo, { label: string; dot: string; chip: string }> = {
  clic: { label: 'Clic', dot: 'bg-[#94563B]', chip: 'bg-[#c2866b]/20 text-[#94563B]' },
  abierto: { label: 'Leído', dot: 'bg-[#7a8b6f]', chip: 'bg-[#7a8b6f]/15 text-[#4f5d47]' },
  precargado: { label: 'Solo abierto por Gmail al llegar', dot: 'bg-[#272727]/25', chip: 'bg-[#272727]/[0.07] text-[#272727]/60' },
  entregado: { label: 'Entregado, sin abrir', dot: 'bg-[#272727]/25', chip: 'bg-[#272727]/[0.07] text-[#272727]/60' },
  enviado: { label: 'Enviado', dot: 'bg-[#272727]/15', chip: 'bg-[#272727]/[0.05] text-[#272727]/50' },
  problema: { label: 'Rebotado o marcado como spam', dot: 'bg-red-700', chip: 'bg-red-50 text-red-700' },
}

const hora = (d: string | null) => d
  ? new Date(d).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' })
  : '—'

export function detalleCorreo(c: CorreoResumen): string {
  return [
    c.asunto,
    `Enviado: ${hora(c.enviadoAt)}`,
    `Entregado: ${hora(c.entregadoAt)}`,
    c.lecturas
      ? `Leído: ${hora(c.primeraLecturaAt)}${c.lecturas > 1 ? ` · última vez ${hora(c.ultimaLecturaAt)} (${c.lecturas} veces)` : ''}`
      : c.aperturas ? 'Sin leer (solo la apertura automática de Gmail al llegar)' : 'Sin abrir',
    c.clics ? `Clics: ${c.clics} · último ${hora(c.ultimoClicAt)}` : '',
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
      <span className="text-[#272727]/40">· Datos desde el 4 dic 2026. «Leído» es una apertura más de un minuto después de llegar; la que hace Gmail al entregarlo no cuenta. Los clics son fiables.</span>
    </div>
  )
}
