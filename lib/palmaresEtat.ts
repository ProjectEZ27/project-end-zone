// Calcul de l'état réel des badges pour un joueur (aperçu admin).
// Seuls les badges calculables avec les données actuelles sont renseignés ; les autres restent « non calculés ».
import type { SupabaseClient } from '@supabase/supabase-js'

export type EtatBadge = { compte?: number; obtenu?: boolean }
export type EtatPalmares = Record<string, EtatBadge>

const DIVISIONS: string[][] = [
  ['BUF', 'MIA', 'NE', 'NYJ'], ['BAL', 'CIN', 'CLE', 'PIT'], ['HOU', 'IND', 'JAX', 'TEN'], ['DEN', 'KC', 'LAC', 'LV'],
  ['DAL', 'NYG', 'PHI', 'WAS'], ['CHI', 'DET', 'GB', 'MIN'], ['ATL', 'CAR', 'NO', 'TB'], ['ARI', 'LA', 'SEA', 'SF'],
]
const memeDivision = (a: string, b: string) => DIVISIONS.some(d => d.includes(a) && d.includes(b))
const SEMAINES_PLAYOFFS = ['Wild Card', 'Divisionnaire', 'Finale de Conférence', 'Super Bowl']

type MatchRow = { id: number | string; semaine_id: number | string; equipe_a: string; equipe_b: string; coup_envoi: string; statut: string; equipe_gagnante: string | null }
type SemaineRow = { id: number | string; saison_id: number | string; nom: string }
type PronoRow = { match_id: number | string; equipe_choisie: string }

export async function calculerEtatPalmares(supabase: SupabaseClient, userId: string): Promise<EtatPalmares> {
  const [pronosR, matchsR, semainesR, liguesR, profilR] = await Promise.all([
    supabase.from('pronostics').select('match_id, equipe_choisie').eq('utilisateur_id', userId),
    supabase.from('matchs').select('id, semaine_id, equipe_a, equipe_b, coup_envoi, statut, equipe_gagnante').limit(2000),
    supabase.from('semaines').select('id, saison_id, nom').limit(500),
    supabase.from('ligues').select('id').eq('commissaire_id', userId),
    supabase.from('profiles').select('pseudo, avatar_id, photo_chemin, equipe_favorite').eq('id', userId).maybeSingle(),
  ])
  const pronos = (pronosR.data ?? []) as PronoRow[]
  const matchs = (matchsR.data ?? []) as MatchRow[]
  const semaines = (semainesR.data ?? []) as SemaineRow[]
  const profil = profilR.data as { pseudo: string | null; avatar_id: number | null; photo_chemin: string | null; equipe_favorite: string | null } | null

  const choix = new Map<string, string>()
  pronos.forEach(p => choix.set(String(p.match_id), p.equipe_choisie))
  const semaineParId = new Map(semaines.map(s => [String(s.id), s]))
  const estJuste = (m: MatchRow) => m.statut === 'termine' && !!m.equipe_gagnante && choix.get(String(m.id)) === m.equipe_gagnante

  // Matchs regroupés par semaine
  const parSemaine = new Map<string, MatchRow[]>()
  matchs.forEach(m => {
    const k = String(m.semaine_id)
    parSemaine.set(k, [...(parSemaine.get(k) ?? []), m])
  })
  const estPlayoffs = (semId: string) => SEMAINES_PLAYOFFS.includes(semaineParId.get(semId)?.nom ?? '')

  let bonsTotal = 0
  let bonsPlayoffs = 0
  let bonsDerby = 0
  let semainesSolides = 0
  let semainesParfaites = 0
  const semainesJouees: { debut: number; joue: boolean }[] = []
  let kickoff = false
  let dernierRound = false
  let finale = 0
  let playoffsComplets = false

  matchs.forEach(m => {
    if (estJuste(m)) {
      bonsTotal++
      if (estPlayoffs(String(m.semaine_id))) bonsPlayoffs++
      if (memeDivision(m.equipe_a, m.equipe_b)) bonsDerby++
    }
  })

  parSemaine.forEach((ms, semId) => {
    const nom = semaineParId.get(semId)?.nom ?? ''
    const joue = ms.some(m => choix.has(String(m.id)))
    const debut = Math.min(...ms.map(m => new Date(m.coup_envoi).getTime()))
    if (!estPlayoffs(semId)) semainesJouees.push({ debut, joue })
    const toutTermine = ms.length > 0 && ms.every(m => m.statut === 'termine')
    const bons = ms.filter(estJuste).length
    if (!estPlayoffs(semId) && toutTermine && bons / ms.length > 0.75) semainesSolides++
    if (toutTermine && bons === ms.length) semainesParfaites++
    if (nom === 'Week 1' && joue) kickoff = true
    if (nom === 'Week 18' && ms.every(m => choix.has(String(m.id)))) dernierRound = true
    if (nom === 'Super Bowl') finale += ms.filter(m => choix.has(String(m.id))).length
  })

  // Playoffs : tous les matchs des 4 tours pronostiqués
  const matchsPlayoffs = matchs.filter(m => estPlayoffs(String(m.semaine_id)))
  playoffsComplets = matchsPlayoffs.length > 0 && matchsPlayoffs.every(m => choix.has(String(m.id)))

  // Soirée d'ouverture : premier match de chaque saison
  let ouverture = false
  const parSaison = new Map<string, MatchRow[]>()
  matchs.forEach(m => {
    const sid = String(semaineParId.get(String(m.semaine_id))?.saison_id ?? '?')
    parSaison.set(sid, [...(parSaison.get(sid) ?? []), m])
  })
  parSaison.forEach(ms => {
    const premier = [...ms].sort((a, b) => +new Date(a.coup_envoi) - +new Date(b.coup_envoi))[0]
    if (premier && choix.has(String(premier.id))) ouverture = true
  })

  // Régularité : 4 semaines de saison régulière d'affilée avec au moins un pronostic
  const ordonnees = semainesJouees.sort((a, b) => a.debut - b.debut)
  let serie = 0
  let regularite = false
  ordonnees.forEach(s => {
    serie = s.joue ? serie + 1 : 0
    if (serie >= 4) regularite = true
  })

  // Saisons jouées
  const saisonsJouees = Array.from(parSaison.entries()).filter(([, ms]) => ms.some(m => choix.has(String(m.id)))).length

  const aPronos = pronos.length > 0
  const etat: EtatPalmares = {
    'Fiche joueur': { obtenu: !!(profil?.pseudo && (profil.avatar_id || profil.photo_chemin) && profil.equipe_favorite) },
    'Premier pronostic': { obtenu: aPronos },
    'Touchdown': { obtenu: bonsTotal > 0 },
    'Kickoff': { obtenu: kickoff },
    "Soirée d'ouverture": { obtenu: ouverture },
    'Régularité': { obtenu: regularite },
    'Playoffs': { obtenu: playoffsComplets },
    'Finale': { obtenu: finale > 0, compte: finale },
    'Dernier round': { obtenu: dernierRound },
    'Rookie': { obtenu: aPronos },
    'Vétéran': { obtenu: saisonsJouees >= 2 },
    'Dynastie': { obtenu: saisonsJouees >= 3 },
    "Esprit d'équipe": { obtenu: (liguesR.data ?? []).length > 0 },
    'Solide': { compte: semainesSolides },
    'Infaillible': { obtenu: semainesParfaites > 0, compte: semainesParfaites },
    'Expert': { compte: bonsTotal },
    'Clutch': { compte: bonsPlayoffs },
    'Derby': { compte: bonsDerby },
  }
  return etat
}
