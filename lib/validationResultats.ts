// Validation des scores finaux (règle de Romain, 20/12/2026) : ESPN seul.
//  - un match est validé quand ESPN le dit terminé depuis au moins 15 minutes (le score pris est celui du moment
//    de la validation : si ESPN corrige dans l'intervalle, on prend la correction) ;
//  - si ESPN rouvre un match entre-temps (plus « terminé »), le compte à rebours repart de zéro ;
//  - tâche planifiée toutes les 10 minutes + visites de la page Pronostics ;
//  - ESPN ne dit toujours pas « terminé » 5 h après le coup d'envoi : un e-mail, et Romain vérifie.
import type { SupabaseClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { lireEspn, trouverEspn } from '@/lib/scoresEspn'

const MINUTE = 60 * 1000
const HEURE = 60 * MINUTE
const DELAI_CONFIRMATION = 15 * MINUTE // ESPN doit dire « terminé » depuis au moins ce temps
const DELAI_MATCH_BLOQUE = 5 * HEURE // ESPN ne dit pas « terminé » 5 h après le coup d'envoi

// `ecart_depuis` (colonne qui existait déjà) sert maintenant à noter « depuis quand ESPN dit terminé »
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

function messageAlerte(m: Ligne, espn: string, a: number | string, b: number | string) {
  const nom = `${m.equipe_a} @ ${m.equipe_b}`
  const gagnant =
    typeof a === 'number' && typeof b === 'number'
      ? b > a ? `'${m.equipe_b}'` : a > b ? `'${m.equipe_a}'` : 'null'
      : `'EQUIPE_GAGNANTE'`
  return `<p>Le match <b>${nom}</b> n’est pas validé : 5 h après le coup d’envoi, ESPN ne le donne toujours pas comme terminé.</p>
<ul><li>ESPN : ${espn}</li></ul>
<p>Le site continue de vérifier. Si rien ne bouge, regarde le vrai score sur Google, puis dans Supabase (SQL Editor)
colle cette ligne <b>après avoir vérifié les chiffres</b> (${m.equipe_a} = score_a, ${m.equipe_b} = score_b) :</p>
<pre>update matchs set statut = 'termine', score_a = ${a}, score_b = ${b}, equipe_gagnante = ${gagnant} where id = ${m.id};</pre>`
}

/** Regarde ESPN pour chaque match en attente. « simulation » : ne modifie et n'envoie rien. */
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

  const erreursEspn: string[] = []
  const listeEspn = await lireEspn(maintenant - 72 * HEURE, maintenant, erreursEspn)
  if (!listeEspn) resultats.push('ERREUR ESPN ne répond pas')
  else if (erreursEspn.length > 0) resultats.push(`ATTENTION ${erreursEspn.length} journée(s) ESPN non lues : ${erreursEspn.slice(0, 2).join(' | ')}`)

  for (const m of enAttente) {
    const nom = `${m.equipe_a} @ ${m.equipe_b}`
    const coup = new Date(m.coup_envoi).getTime()
    const espn = trouverEspn(listeEspn, m.equipe_a, m.equipe_b, coup)

    // 1. ESPN dit « terminé »
    if (espn?.fini) {
      // 1a. Première fois qu'on le voit terminé : on note l'heure et on attend la confirmation
      if (!m.ecart_depuis) {
        resultats.push(`EN ATTENTE ${nom} : ESPN vient de dire terminé ${espn.scoreA}-${espn.scoreB}, confirmation dans 15 min`)
        if (!simulation) await supabase.from('matchs').update({ ecart_depuis: new Date(maintenant).toISOString() }).eq('id', m.id)
        continue
      }
      // 1b. Pas encore 15 minutes
      const depuis = maintenant - new Date(m.ecart_depuis).getTime()
      if (depuis < DELAI_CONFIRMATION - 60 * 1000) {
        resultats.push(`EN ATTENTE ${nom} : ESPN terminé ${espn.scoreA}-${espn.scoreB} depuis ${Math.round(depuis / MINUTE)} min (confirmation à 15 min)`)
        continue
      }
      // 1c. Confirmé : on valide avec le score actuel d'ESPN
      const a = espn.scoreA
      const b = espn.scoreB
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

    // 2. ESPN ne dit pas (ou plus) « terminé » : le compte à rebours repart de zéro
    const texteEspn = espn ? `pas terminé (${espn.statut || 'statut inconnu'}) ${espn.scoreA}-${espn.scoreB}` : 'pas de réponse pour ce match'
    resultats.push(`EN ATTENTE ${nom} (ESPN : ${texteEspn})`)
    if (simulation) continue
    if (m.ecart_depuis) await supabase.from('matchs').update({ ecart_depuis: null }).eq('id', m.id)

    if (maintenant - coup < DELAI_MATCH_BLOQUE || m.alerte_envoyee_le) continue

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
      messageAlerte(m, texteEspn, espn ? espn.scoreA : 'SCORE_A', espn ? espn.scoreB : 'SCORE_B')
    )
    if (!envoye) await supabase.from('matchs').update({ alerte_envoyee_le: null }).eq('id', m.id)
  }

  return { enAttente: enAttente.length, miseAJourTotal, resultats }
}