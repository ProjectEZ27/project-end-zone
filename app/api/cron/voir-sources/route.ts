// Page de contrôle, réservée au compte admin : compare le site, Big Ball Sports et ESPN. Elle ne modifie rien.
import { BigBallSportsClient } from '@bigballsdata/sdk'
import { createClient } from '@supabase/supabase-js'
import { createClient as clientConnecte } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import { lireEspn } from '@/lib/scoresEspn'

export const dynamic = 'force-dynamic'

const EQUIPES: Record<string, string> = {
  'Arizona Cardinals': 'ARI', 'Atlanta Falcons': 'ATL', 'Baltimore Ravens': 'BAL', 'Buffalo Bills': 'BUF',
  'Carolina Panthers': 'CAR', 'Chicago Bears': 'CHI', 'Cincinnati Bengals': 'CIN', 'Cleveland Browns': 'CLE',
  'Dallas Cowboys': 'DAL', 'Denver Broncos': 'DEN', 'Detroit Lions': 'DET', 'Green Bay Packers': 'GB',
  'Houston Texans': 'HOU', 'Indianapolis Colts': 'IND', 'Jacksonville Jaguars': 'JAX', 'Kansas City Chiefs': 'KC',
  'Los Angeles Rams': 'LA', 'Los Angeles Chargers': 'LAC', 'Las Vegas Raiders': 'LV', 'Miami Dolphins': 'MIA',
  'Minnesota Vikings': 'MIN', 'New England Patriots': 'NE', 'New Orleans Saints': 'NO', 'New York Giants': 'NYG',
  'New York Jets': 'NYJ', 'Philadelphia Eagles': 'PHI', 'Pittsburgh Steelers': 'PIT', 'Seattle Seahawks': 'SEA',
  'San Francisco 49ers': 'SF', 'Tampa Bay Buccaneers': 'TB', 'Tennessee Titans': 'TEN', 'Washington Commanders': 'WAS',
}
const JOUR = 86400000
const texte = (t: string) => new Response(t, { headers: { 'content-type': 'text/plain; charset=utf-8' } })

export async function GET() {
  const sb = await clientConnecte()
  const { data: { user } } = await sb.auth.getUser()
  if (user?.id !== ADMIN_ID) return new Response('Non autorisé', { status: 401 })

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const maintenant = Date.now()
  const { data: matchs, error } = await supabase
    .from('matchs')
    .select('equipe_a, equipe_b, coup_envoi, score_a, score_b, statut')
    .gte('coup_envoi', new Date(maintenant - 6 * JOUR).toISOString())
    .lte('coup_envoi', new Date(maintenant).toISOString())
    .order('coup_envoi')
  if (error) return texte(`Lecture impossible : ${error.message}`)

  const erreurs: string[] = []
  const bbs = new Map<string, string>()
  const client = new BigBallSportsClient(process.env.BBS_API_KEY!)
  for (let i = 0; i < 7; i++) {
    const date = new Date(maintenant - i * JOUR).toISOString().slice(0, 10)
    try {
      const r = await client.matches.list({ sport: 'american_football', league: 'nfl', date })
      for (const m of r.data as any[]) {
        const a = EQUIPES[m.away?.name] ?? m.away?.short_name
        const b = EQUIPES[m.home?.name] ?? m.home?.short_name
        bbs.set(`${a} @ ${b}`, `${m.score?.away ?? '?'}-${m.score?.home ?? '?'}${m.status === 'finished' ? '' : ` (${m.status})`}`)
      }
    } catch (e: any) {
      erreurs.push(`Big Ball Sports ${date} : ${e?.message ?? 'erreur'}`)
    }
  }

  const espn = new Map<string, string>()
  const liste = await lireEspn(maintenant - 6 * JOUR, maintenant)
  if (!liste) erreurs.push('ESPN ne répond pas')
  for (const m of liste ?? []) {
    espn.set(`${m.a} @ ${m.b}`, `${m.scoreA}-${m.scoreB}${m.fini ? '' : ' (pas terminé)'}`)
  }

  const blocs = (matchs ?? []).map((m) => {
    const nom = `${m.equipe_a} @ ${m.equipe_b}`
    const site = m.statut === 'termine' ? `${m.score_a}-${m.score_b}` : 'en attente'
    const b = bbs.get(nom) ?? 'absent'
    const e = espn.get(nom) ?? 'absent'
    return `${b === site && e === site ? 'OK ' : '>>> ÉCART '}${nom}\n  Ton site : ${site}\n  Big Ball : ${b}\n  ESPN     : ${e}`
  })
  return texte([...blocs, ...erreurs].join('\n\n') || 'Aucun match sur les 6 derniers jours.')
}