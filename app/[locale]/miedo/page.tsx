export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { hasAccess } from '@/lib/entitlements'
import MiedoClient from './MiedoClient'

// ¿De quién es tu miedo? Misma estructura que /heridas: con cuenta y con
// la herramienta concedida. Cruza con el resultado de /mascaras si existe.
export default async function MiedoPage({
  params: { locale },
  searchParams,
}: {
  params: { locale: string }
  searchParams: { volver?: string }
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(`/${locale}/login`)
  if (!(await hasAccess('miedo'))) redirect(`/${locale}/dashboard`)

  // Resultado guardado del usuario (privado por RLS). Una fila por usuario.
  const { data: result } = await supabase
    .from('miedo_results')
    .select('scores, dominant, origin, vigencia, reflection')
    .eq('user_id', user.id)
    .maybeSingle()

  // Máscara dominante, si el usuario ya hizo /mascaras. Solo para el cruce
  // (la máscara es lo que se ve, el miedo lo que la mueve), nunca cerrado.
  const { data: mask } = await supabase
    .from('mask_results')
    .select('dominant, scores')
    .eq('user_id', user.id)
    .maybeSingle()

  // Enlace de vuelta cuando la herramienta se invoca desde otra (solo rutas
  // internas), igual que /mascaras y /heridas.
  const volver =
    searchParams.volver && searchParams.volver.startsWith('/') ? searchParams.volver : null

  return (
    <MiedoClient
      userId={user.id}
      locale={locale}
      volver={volver}
      maskDominant={mask?.dominant ?? null}
      maskScores={(mask?.scores as Record<string, number>) ?? {}}
      initial={{
        scores: (result?.scores as Record<string, number>) ?? {},
        dominant: result?.dominant ?? null,
        origin: (result?.origin as Record<string, string>) ?? {},
        vigencia: (result?.vigencia as Record<string, number>) ?? {},
        reflection: (result?.reflection as Record<string, string>) ?? {},
      }}
    />
  )
}
