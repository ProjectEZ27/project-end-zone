import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createClient as clientConnecte } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { validerResultats } from '@/lib/validationResultats'

export const dynamic = 'force-dynamic'

// Mémoire de 60 secondes : plusieurs joueurs en même temps = un seul appel
let memoire: { t: number; corps: any } | null = null

export async function GET() {
  // Sécurité : seul un joueur connecté peut déclencher cette mise à jour
  const session = await clientConnecte()
  const { data: { user } } = await session.auth.getUser()
  if (!user) {
    return NextResponse.json({ erreur: 'Non autorisé' }, { status: 401 })
  }

  if (memoire && Date.now() - memoire.t < 60000) {
    return NextResponse.json(memoire.corps)
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const ilYa = (heures: number) => new Date(Date.now() - heures * 3600 * 1000).toISOString()

  const corps = await validerResultats(supabase)

  if (corps.miseAJourTotal > 0) {
    revalidatePath('/pronostics')
    revalidatePath('/classement')
    revalidatePath('/profile')
    revalidatePath('/')
  }

  memoire = { t: Date.now(), corps }
  return NextResponse.json(corps)
}
