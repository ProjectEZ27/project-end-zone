import { createClient } from '@supabase/supabase-js'
import { NextResponse, after } from 'next/server'
import { revalidatePath } from 'next/cache'
import { notifierTribunalATous } from '@/lib/tribunal'
import { notifierBadges } from '@/lib/palmaresNotifications'
import { cloturerSaisons } from '@/lib/palmaresSaison'
import { validerResultats } from '@/lib/validationResultats'
import { preparerPlayoffs } from '@/lib/playoffs'
import { lireEspn } from '@/lib/scoresEspn'
import { createClient as clientConnecte } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'

export const dynamic = 'force-dynamic'
export async function GET(request: Request) {
  // Secret de Vercel ou de cron-job.org, ou compte admin connecté (test dans le navigateur)
  const secrets = [process.env.CRON_SECRET, process.env.RAPPELS_SECRET].filter((x): x is string => !!x)
  const recu = request.headers.get('authorization')
  let autorise = secrets.some((x) => recu === `Bearer ${x}`)
  if (!autorise) {
    const sb = await clientConnecte()
    const { data: { user } } = await sb.auth.getUser()
    autorise = user?.id === ADMIN_ID
  }
  if (!autorise) return new NextResponse('Non autorisé', { status: 401 })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // ?simulation=1 : montre l'état des deux sources, sans rien modifier ni envoyer
  if (new URL(request.url).searchParams.get('simulation') === '1') {
    const bilan = await validerResultats(supabase, true)
    const espn = await lireEspn(Date.now() - 8 * 86400000, Date.now())
    const playoffs = await preparerPlayoffs(supabase, true)
    return NextResponse.json({ playoffs, simulation: true, matchsLusChezEspn: espn?.length ?? 'ESPN inaccessible', ...bilan })
  }

  // 1. Scores finaux : validés seulement si les deux sources sont d'accord
  const { miseAJourTotal, resultats } = await validerResultats(supabase)

  // Playoffs : le tour suivant est créé (et donc pronosticable) dès que le précédent est terminé
  let playoffs = ''
  try {
    playoffs = await preparerPlayoffs(supabase)
    if (playoffs.includes(' créée : ')) {
      revalidatePath('/pronostics')
      revalidatePath('/')
    }
  } catch (e: any) {
    console.error('[playoffs] préparation échouée :', e)
    playoffs = `Erreur : ${e?.message ?? e}`
  }

  // Les scores en direct viennent d'ESPN (/api/direct) : plus de demande à Big Ball Sports pour ça

  if (miseAJourTotal > 0) {
    revalidatePath('/pronostics')
    revalidatePath('/classement')
    revalidatePath('/profile')
    revalidatePath('/')
  }

  // Le Tribunal du mardi s'ouvre 1 h après le dernier match : notification (sans doublon) à tous les joueurs
  let tribunalNotifies = 0
  try {
    tribunalNotifies = await notifierTribunalATous()
  } catch (e) {
    console.error('[tribunal] notification échouée :', e)
  }

  // Badges débloqués : notification à chaque joueur. Vérifié à chaque passage (toutes les 10 minutes),
  // pour ne pas attendre un résultat de match (Fiche joueur, Esprit d'équipe, Premier pronostic…).
  // Fin de saison : fige les titres et lit le MVP officiel (ne fait rien avant le Super Bowl)
  let clotures: string[] = []
  try {
    clotures = await cloturerSaisons()
  } catch (e) {
    console.error('[badges] clôture de saison échouée :', e)
  }
  // Lancé après la réponse : le calcul pour tous les joueurs ne doit pas faire attendre cron-job.org
  after(async () => {
    try {
      const envoyees = await notifierBadges()
      if (envoyees) console.log(`[badges] ${envoyees} notification(s)`)
    } catch (e) {
      console.error('[badges] notifications échouées :', e)
    }
  })
  return NextResponse.json({ miseAJourTotal, playoffs, tribunalNotifies, clotures, resultats })
}