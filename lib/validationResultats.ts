// Validation des scores finaux (règle de Romain, 10/12/2026) :
//  - un match n'est validé que si Big Ball Sports ET ESPN le disent terminé, avec le même score ;
//  - sinon il reste en attente et on revérifie (tâche planifiée toutes les 10 minutes) ;
//  - toujours bloqué au bout d'1 heure : un e-mail, et Romain vérifie.
import { BigBallSportsClient } from '@bigballsdata/sdk'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { lireEspn, trouverEspn } from '@/lib/scoresEspn'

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

const HEURE = 3600 * 1000
const DELAI_ALERTE = 1 * HEURE // désaccord depuis 1 h
const DELAI_MATCH_BLOQUE = 5 * HEURE // aucune des deux sources ne dit « terminé » 5 h après le coup d'envoi

type Ligne = {
  id: number
  equipe_a: string
  equipe_b: string
  coup_envoi: string
  ecart_depuis: string | null
  alerte_envoyee_le: string | null
}

export type Bilan = { enAttente: number; miseAJourTotal: number; resultats: string[] }

async function envoyerAlerte(sujet: string, html: string): Promise<boolean> {
  try {
    if (!process.env.RESEND_API_KEY) return false
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM ?? 'Project End Zone <onboarding@resend.dev>',
      to: process.env.ALERTE_EMAIL ?? 'projectendzone27@gmail.com',
      subject: sujet,
      html,
    })
    if (error) console.error('[resultats] e-mail non envoyé :', error.message)
    return !error
  } catch (e) {
    console.error('[resultats] e-mail non envoyé :', e)
    return false
  }
}

function messageAlerte(m: Ligne, bbs: string, espn: string, a: number | string, b: number | string) {
  const nom = `${m.equipe_a} @ ${m.equipe_b}`
  const gagnant =
    typeof a === 'number' && typeof b === 'number'
      ? b > a ? `'${m.equipe_b}'` : a > b ? `'${m.equipe_a}'` : 'null'
      : `'EQUIPE_GAGNANTE'`
  return `<p>Le match <b>${nom}</b> n’est pas validé : les deux sources ne sont pas d’accord.</p>
<ul><li>Big Ball Sports : ${bbs}</li><li>ESPN : ${espn}</li></ul>
<p>Le site continue de vérifier. Si rien ne bouge, regarde le vrai score sur Google, puis dans Supabase (SQL Editor)
colle cette ligne <b>après avoir vérifié les chiffres</b> (${m.equipe_a} = score_a, ${m.equipe_b} = score_b) :</p>
<pre>update matchs set statut = 'termine', score_a = ${a}, score_b = ${b}, equipe_gagnante = ${gagnant} where id = ${m.id};</pre>`
}

/** Compare les deux sources pour chaque match en attente. « simulation » : ne modifie et n'envoie rien. */
export async function validerResultats(supabase: SupabaseClient, simulation = false): Promise<Bilan> {
  const maintenant = Date.now()
  const { data, error } = await supabase
    .from('matchs')
    .select('id, equipe_a, equipe_b, coup_envoi, ecart_depuis, alerte_envoyee_le')
    .neq('statut', 'termine')
    .lte('coup_envoi', new Date(maintenant - 2 * HEURE).toISOString())
    .gte('coup_envoi', new Date(maintenant - 72 * HEURE).toISOString())
    .limit(50)
  if (error) return { enAttente: 0, miseAJourTotal: 0, resultats: [`ERREUR lecture : ${error.message}`] }

  const enAttente = (data ?? []) as Ligne[]
  const resultats: string[] = []
  let miseAJourTotal = 0
  if (enAttente.length === 0) return { enAttente: 0, miseAJourTotal, resultats }

  const bbsClient = new BigBallSportsClient(process.env.BBS_API_KEY!)
  const listeBbs: any[] = []
  // On ne demande que les dates des matchs en attente (pour économiser les demandes).
  // Un match joué la nuit en heure UTC peut être classé à la date de la veille.
  const dates = new Set<string>()
  for (const m of enAttente) {
    const coup = new Date(m.coup_envoi).getTime()
    dates.add(new Date(coup).toISOString().split('T')[0])
    dates.add(new Date(coup - 12 * HEURE).toISOString().split('T')[0])
  }
  for (const date of dates) {
    try {
      const r = await bbsClient.matches.list({ sport: 'american_football', league: 'nfl', date })
      listeBbs.push(...(r.data as any[]))
    } catch (e: any) {
      resultats.push(`ERREUR Big Ball Sports (${date}) : ${e?.message ?? 'inconnue'}`)
    }
  }
  const listeEspn = await lireEspn(maintenant - 72 * HEURE, maintenant)

  for (const m of enAttente) {
    const nom = `${m.equipe_a} @ ${m.equipe_b}`
    const coup = new Date(m.coup_envoi).getTime()
    const bbs = listeBbs.find(
      (x) =>
        (CORRESPONDANCE_EQUIPES[x.away?.name] ?? x.away?.short_name) === m.equipe_a &&
        (CORRESPONDANCE_EQUIPES[x.home?.name] ?? x.home?.short_name) === m.equipe_b &&
        Math.abs(new Date(x.kickoff_utc).getTime() - coup) < 6 * HEURE
    )
    const espn = trouverEspn(listeEspn, m.equipe_a, m.equipe_b, coup)

    const bbsFini = bbs?.status === 'finished' && bbs.score?.away != null && bbs.score?.home != null
    const espnFini = !!espn?.fini

    // 1. Les deux sont d'accord : on valide
    if (bbsFini && espnFini && bbs.score.away === espn!.scoreA && bbs.score.home === espn!.scoreB) {
      const a = espn!.scoreA
      const b = espn!.scoreB
      if (!simulation) {
        const { error: erreurMaj, count } = await supabase
          .from('matchs')
          .update(
            { statut: 'termine', score_a: a, score_b: b, equipe_gagnante: b > a ? m.equipe_b : a > b ? m.equipe_a : null },
            { count: 'exact' }
          )
          .eq('id', m.id)
          .neq('statut', 'termine')
        if (erreurMaj) {
          resultats.push(`ERREUR ${nom} : ${erreurMaj.message}`)
          continue
        }
        if (!count) continue
        miseAJourTotal++
      }
      resultats.push(`OK ${nom} : ${a}-${b}`)
      continue
    }

    // 2. Pas d'accord : on laisse en attente
    const texteBbs = bbsFini ? `terminé ${bbs.score.away}-${bbs.score.home}` : bbs ? 'pas terminé' : 'pas de réponse pour ce match'
    const texteEspn = espn ? `${espnFini ? 'terminé' : 'pas terminé'} ${espn.scoreA}-${espn.scoreB}` : 'pas de réponse pour ce match'
    resultats.push(`EN ATTENTE ${nom} (Big Ball Sports : ${texteBbs} ; ESPN : ${texteEspn})`)
    if (simulation) continue

    const unDitFini = bbsFini || espnFini
    if (unDitFini && !m.ecart_depuis) {
      await supabase.from('matchs').update({ ecart_depuis: new Date(maintenant).toISOString() }).eq('id', m.id)
      continue
    }
    const aSignaler =
      (m.ecart_depuis && maintenant - new Date(m.ecart_depuis).getTime() >= DELAI_ALERTE - 60 * 1000) ||
      maintenant - coup >= DELAI_MATCH_BLOQUE
    if (!aSignaler || m.alerte_envoyee_le) continue

    // On réserve l'alerte avant d'envoyer : jamais deux e-mails pour le même match
    const { data: reserve } = await supabase
      .from('matchs')
      .update({ alerte_envoyee_le: new Date(maintenant).toISOString() })
      .eq('id', m.id)
      .is('alerte_envoyee_le', null)
      .select('id')
    if (!reserve?.length) continue
    const envoye = await envoyerAlerte(
      `PEZ : score à vérifier ${nom}`,
      messageAlerte(m, texteBbs, texteEspn, espn ? espn.scoreA : 'SCORE_A', espn ? espn.scoreB : 'SCORE_B')
    )
    if (!envoye) await supabase.from('matchs').update({ alerte_envoyee_le: null }).eq('id', m.id)
  }

  return { enAttente: enAttente.length, miseAJourTotal, resultats }
}
