// Playoffs : création automatique des matchs dès que le tour précédent est terminé (demande de Romain, 24/12/2026).
// Source : ESPN. Tant qu'une équipe est « à déterminer » ou qu'une heure n'est pas fixée, rien n'est créé :
// on réessaie au passage suivant (toutes les 10 minutes avec la vérification des scores).
import type { SupabaseClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { versCodeBase } from '@/lib/scoresEspn'
import { COULEURS_EQUIPES } from '@/lib/teamColors'

// ⚠️ Dates de la saison 2026 (dates américaines) : à mettre à jour chaque saison
const TOURS = [
  { nom: 'wild card', precedent: 'week 18', nb: 6, jours: ['20270116', '20270117', '20270118'] },
  { nom: 'divisionnaire', precedent: 'wild card', nb: 4, jours: ['20270123', '20270124'] },
  { nom: 'finale de conférence', precedent: 'divisionnaire', nb: 2, jours: ['20270131'] },
  { nom: 'super bowl', precedent: 'finale de conférence', nb: 1, jours: ['20270214'] },
]

const estEquipe = (code: string) => code in COULEURS_EQUIPES

/** Cote américaine (« -240 », « +199 ») vers cote décimale ; null si absente. */
function decimale(valeur: unknown): number | null {
  const n = Number(String(valeur ?? '').replace('+', ''))
  if (!Number.isFinite(n) || n === 0) return null
  return Math.round((n > 0 ? 1 + n / 100 : 1 + 100 / -n) * 100) / 100
}

type MatchPlayoffs = { a: string; b: string; coup: string; coteA: number | null; coteB: number | null }

async function lireTour(jours: string[]): Promise<MatchPlayoffs[]> {
  const matchs: MatchPlayoffs[] = []
  for (const jour of jours) {
    const reponse = await fetch(`https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${jour}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!reponse.ok) throw new Error(`ESPN ${jour} : réponse ${reponse.status}`)
    const donnees: any = await reponse.json()
    for (const ev of donnees?.events ?? []) {
      const competition = ev.competitions?.[0]
      if (ev.season?.type !== 3 || competition?.timeValid === false) continue
      const away = competition?.competitors?.find((c: any) => c.homeAway === 'away')
      const home = competition?.competitors?.find((c: any) => c.homeAway === 'home')
      const a = versCodeBase(away?.team?.abbreviation)
      const b = versCodeBase(home?.team?.abbreviation)
      if (!estEquipe(a) || !estEquipe(b)) continue
      const ml = competition?.odds?.[0]?.moneyline
      matchs.push({
        a,
        b,
        coup: new Date(ev.date).toISOString(),
        coteA: decimale(ml?.away?.close?.odds ?? ml?.away?.open?.odds),
        coteB: decimale(ml?.home?.close?.odds ?? ml?.home?.open?.odds),
      })
    }
  }
  return matchs
}

async function prevenir(sujet: string, html: string) {
  if (!process.env.RESEND_API_KEY) return
  try {
    await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM ?? 'Project End Zone <onboarding@resend.dev>',
      to: process.env.ALERTE_EMAIL ?? 'projectendzone27@gmail.com',
      subject: sujet,
      html,
    })
  } catch (e) {
    console.error('[playoffs] e-mail non envoyé :', e)
  }
}

/**
 * Crée les matchs du tour de playoffs suivant s'il est prêt. `supabase` = clé serveur.
 * « simulation » : ne modifie et n'envoie rien.
 */
export async function preparerPlayoffs(supabase: SupabaseClient, simulation = false): Promise<string> {
  const { data: saison } = await supabase.from('saisons').select('id').eq('statut', 'en_cours').single()
  if (!saison) return 'Pas de saison en cours.'
  const { data: semaines } = await supabase.from('semaines').select('id, nom').eq('saison_id', saison.id)
  const semaine = (nom: string) => semaines?.find((s) => s.nom?.toLowerCase().trim() === nom)

  for (const tour of TOURS) {
    const actuelle = semaine(tour.nom)
    const avant = semaine(tour.precedent)
    if (!actuelle || !avant) return `Semaine introuvable : ${tour.nom}.`
    const { count, error } = await supabase.from('matchs').select('id', { count: 'exact', head: true }).eq('semaine_id', actuelle.id)
    if (error) return `Lecture impossible : ${error.message}`
    if (count) continue // tour déjà créé : on regarde le suivant

    const { data: precedents } = await supabase.from('matchs').select('statut').eq('semaine_id', avant.id)
    if (!precedents?.length || precedents.some((m) => m.statut !== 'termine')) {
      return `${actuelle.nom} : en attente de la fin du tour précédent.`
    }

    const matchs = await lireTour(tour.jours)
    if (matchs.length !== tour.nb) return `${actuelle.nom} : ESPN donne ${matchs.length} match(s) complet(s) sur ${tour.nb}, nouvel essai plus tard.`
    const liste = matchs.map((m) => `${m.a} @ ${m.b}`).join(', ')
    if (simulation) return `${actuelle.nom} : prêt à créer ${liste}`

    const { data: crees, error: erreur } = await supabase
      .from('matchs')
      .insert(matchs.map((m) => ({ semaine_id: actuelle.id, equipe_a: m.a, equipe_b: m.b, coup_envoi: m.coup, statut: 'a_venir' })))
      .select('id, equipe_a, equipe_b')
    if (erreur) return `${actuelle.nom} : création impossible (${erreur.message})`

    // Cotes figées en même temps que les matchs (visibles par l'administrateur seul)
    const cotes = (crees ?? []).flatMap((c) => {
      const m = matchs.find((x) => x.a === c.equipe_a && x.b === c.equipe_b)
      return m?.coteA && m?.coteB ? [{ match_id: c.id, cote_a: m.coteA, cote_b: m.coteB, source: 'ESPN (création du tour)' }] : []
    })
    if (cotes.length) await supabase.from('cotes_matchs').insert(cotes)

    await prevenir(
      `PEZ : ${actuelle.nom} ouverte`,
      `<p>Les matchs sont créés et pronosticables : <b>${liste}</b>.</p><p>Cotes enregistrées : ${cotes.length} sur ${matchs.length}.</p>`
    )
    return `${actuelle.nom} créée : ${liste}`
  }
  return 'Tous les tours sont créés.'
}

export type TetesDeSerie = { AFC: string[]; NFC: string[] }

/** Les qualifiés de chaque conférence, dans l'ordre des têtes de série (1 à 7). null si ESPN ne répond pas. */
export async function lireTetesDeSerie(): Promise<TetesDeSerie | null> {
  try {
    const reponse = await fetch('https://site.api.espn.com/apis/v2/sports/football/nfl/standings', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    })
    if (!reponse.ok) return null
    const donnees: any = await reponse.json()
    const tetes: TetesDeSerie = { AFC: [], NFC: [] }
    for (const conference of donnees?.children ?? []) {
      const nom = conference.abbreviation === 'AFC' || conference.name === 'American Football Conference' ? 'AFC' : 'NFC'
      tetes[nom] = (conference.standings?.entries ?? [])
        .map((e: any) => ({
          code: versCodeBase(e.team?.abbreviation),
          rang: Number(e.stats?.find((s: any) => s.name === 'playoffSeed')?.value),
        }))
        .filter((e: any) => e.rang >= 1 && e.rang <= 7 && estEquipe(e.code))
        .sort((a: any, b: any) => a.rang - b.rang)
        .map((e: any) => e.code)
    }
    return tetes.AFC.length === 7 && tetes.NFC.length === 7 ? tetes : null
  } catch {
    return null
  }
}

/** Les 14 qualifiés, par ordre alphabétique. */
export async function lireQualifies(): Promise<string[] | null> {
  const tetes = await lireTetesDeSerie()
  return tetes ? [...tetes.AFC, ...tetes.NFC].sort() : null
}
