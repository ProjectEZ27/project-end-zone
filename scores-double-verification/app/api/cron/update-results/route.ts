import { BigBallSportsClient } from '@bigballsdata/sdk'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { notifierTribunalATous } from '@/lib/tribunal'
import { validerResultats } from '@/lib/validationResultats'
import { lireEspn } from '@/lib/scoresEspn'
import { createClient as clientConnecte } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'

export const dynamic = 'force-dynamic'
const CORRESPONDANCE_EQUIPES: Record<string, string> = {
  'Arizona Cardinals': 'ARI', 'Atlanta Falcons': 'ATL', 'Baltimore Ravens': 'BAL', 'Buffalo Bills': 'BUF',
  'Carolina Panthers': 'CAR', 'Chicago Bears': 'CHI', 'Cincinnati Bengals': 'CIN', 'Cleveland Browns': 'CLE',
  'Dallas Cowboys': 'DAL', 'Denver Broncos': 'DEN', 'Detroit Lions': 'DET', 'Green Bay Packers': 'GB',
  'Houston Texans': 'HOU', 'Indianapolis Colts': 'IND', 'Jacksonville Jaguars': 'JAX', 'Kansas City Chiefs': 'KC',
  'Los Angeles Rams': 'LA', 'Los Angeles Chargers': 'LAC', 'Las Vegas Raiders': 'LV', 'Miami Dolphins': 'MIA',
  'Minnesota Vikings': 'MIN', 'New England Patriots': 'NE', 'New Orleans Saints': 'NO', 'New York Giants': 'NYG',
  'New York Jets': 'NYJ', 'Philadelphia Eagles': 'PHI', 'Pittsburgh Steelers': 'PIT', 'Seattle Seahawks': 'SEA',
  'San Francisco 49ers': 'SF', 'Tampa Bay Buccaneers': 'TB', 'Tennessee Titans': 'TEN', 'Washington Commanders': 'WAS',
}

function trouverCodeEquipe(nomComplet: string): string | null {
  return CORRESPONDANCE_EQUIPES[nomComplet] ?? null
}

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

  const bbsClient = new BigBallSportsClient(process.env.BBS_API_KEY!)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // ?simulation=1 : montre l'état des deux sources, sans rien modifier ni envoyer
  if (new URL(request.url).searchParams.get('simulation') === '1') {
    const bilan = await validerResultats(supabase, true)
    const espn = await lireEspn(Date.now() - 8 * 86400000, Date.now())
    return NextResponse.json({ simulation: true, matchsLusChezEspn: espn?.length ?? 'ESPN inaccessible', ...bilan })
  }

  // 1. Scores finaux : validés seulement si les deux sources sont d'accord
  const { miseAJourTotal, resultats } = await validerResultats(supabase)

  // 2. Scores en direct de Big Ball Sports (comme avant), seulement si un match est en cours
  const { data: enCours } = await supabase
    .from('matchs')
    .select('id')
    .neq('statut', 'termine')
    .lte('coup_envoi', new Date().toISOString())
    .gte('coup_envoi', new Date(Date.now() - 6 * 3600 * 1000).toISOString())
    .limit(1)

  const dates: string[] = []
  for (let i = 0; i < (enCours?.length ? 2 : 0); i++) {
    const d = new Date()
    d.setUTCDate(d.getUTCDate() - i)
    dates.push(d.toISOString().split('T')[0])
  }

  for (const date of dates) {
    let liveMatches: any[] = []
    try {
      const liveResult = await bbsClient.matches.list({ sport: 'american_football', league: 'nfl', date })
      liveMatches = liveResult.data as any[]
    } catch (e: any) {
      resultats.push(`ERREUR Big Ball Sports (direct ${date}) : ${e?.message ?? 'inconnue'}`)
      continue
    }

    for (const match of liveMatches) {
      if (match.status !== 'in_progress' && match.status !== 'live') continue
      const equipeA = trouverCodeEquipe(match.away.name) ?? match.away.short_name
      const equipeB = trouverCodeEquipe(match.home.name) ?? match.home.short_name

      const { error } = await supabase
        .from('matchs')
        .update({
          score_a_direct: match.score?.away ?? null,
          score_b_direct: match.score?.home ?? null,
          quart_temps: match.period ?? null,
          temps_restant: match.clock ?? null,
        })
        .eq('equipe_a', equipeA)
        .eq('equipe_b', equipeB)
        .eq('coup_envoi', match.kickoff_utc)
        .neq('statut', 'termine')

      if (error) resultats.push(`ERREUR live ${equipeA}-${equipeB}: ${error.message}`)
    }
  }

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
  return NextResponse.json({ miseAJourTotal, tribunalNotifies, resultats })
}