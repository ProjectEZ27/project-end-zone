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
type SaisonRow = { id: number | string; nom: string }

// Familles d'équipes (badges Roi de la jungle et Volière)
const FELINS = ['CIN', 'DET', 'JAX', 'CAR']
const OISEAUX = ['BAL', 'SEA', 'PHI', 'ATL', 'ARI']

// Date d'un match côté États-Unis (heure de la côte Est), au format AAAA-MM-JJ, et jour de la semaine
const dateEst = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(iso))
const jourEst = (iso: string) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' }).format(new Date(iso))
const ajouterJours = (jour: string, n: number) => new Date(Date.parse(jour + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10)
// Thanksgiving : 4e jeudi de novembre
function thanksgiving(annee: number) {
  let jeudis = 0
  for (let j = 1; j <= 30; j++) {
    const d = new Date(Date.UTC(annee, 10, j, 12))
    if (d.getUTCDay() === 4 && ++jeudis === 4) return d.toISOString().slice(0, 10)
  }
  return ''
}
type PronoRow = { match_id: number | string; equipe_choisie: string }

export async function calculerEtatPalmares(supabase: SupabaseClient, userId: string): Promise<EtatPalmares> {
  const [pronosR, matchsR, semainesR, liguesR, profilR, saisonsR] = await Promise.all([
    supabase.from('pronostics').select('match_id, equipe_choisie').eq('utilisateur_id', userId),
    supabase.from('matchs').select('id, semaine_id, equipe_a, equipe_b, coup_envoi, statut, equipe_gagnante').limit(2000),
    supabase.from('semaines').select('id, saison_id, nom').limit(500),
    supabase.from('ligues').select('id').eq('commissaire_id', userId),
    supabase.from('profiles').select('pseudo, avatar_id, photo_chemin, equipe_favorite').eq('id', userId).maybeSingle(),
    supabase.from('saisons').select('id, nom'),
  ])
  const saisons = (saisonsR.data ?? []) as SaisonRow[]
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


  // Soirée d'ouverture : premier match de chaque saison
  let ouverture = false
  const parSaison = new Map<string, MatchRow[]>()
  matchs.forEach(m => {
    const sid = String(semaineParId.get(String(m.semaine_id))?.saison_id ?? '?')
    parSaison.set(sid, [...(parSaison.get(sid) ?? []), m])
  })
  // Playoffs : tous les matchs des 4 tours d'une même saison pronostiqués.
  // La saison ne compte qu'une fois le Super Bowl créé, sinon le badge tomberait dès le premier tour.
  parSaison.forEach(ms => {
    const po = ms.filter(m => estPlayoffs(String(m.semaine_id)))
    const superBowl = po.some(m => semaineParId.get(String(m.semaine_id))?.nom === 'Super Bowl')
    if (superBowl && po.every(m => choix.has(String(m.id)))) playoffsComplets = true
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

  // ----- Badges de calendrier et de familles d'équipes -----
  const saisonDe = (m: MatchRow) => String(semaineParId.get(String(m.semaine_id))?.saison_id ?? '?')
  let halloween = 0
  let noel = 0
  parSemaine.forEach((ms, semId) => {
    if (estPlayoffs(semId) || ms.length === 0) return
    const debut = dateEst(new Date(Math.min(...ms.map(m => new Date(m.coup_envoi).getTime()))).toISOString())
    const fenetre = [0, 1, 2, 3, 4, 5].map(n => ajouterJours(debut, n)) // du jeudi au mardi
    const toutTermine = ms.every(m => m.statut === 'termine')
    const reussie = toutTermine && ms.filter(estJuste).length / ms.length > 0.75
    if (reussie && fenetre.some(j => j.endsWith('-10-31'))) halloween++
    if (reussie && fenetre.some(j => j.endsWith('-12-25'))) noel++
  })

  let felins = 0
  let oiseaux = 0
  parSemaine.forEach((ms, semId) => {
    if (estPlayoffs(semId)) return
    const sansFaute = (famille: string[]) => {
      const fam = ms.filter(m => famille.includes(m.equipe_a) || famille.includes(m.equipe_b))
      return fam.length >= 3 && fam.every(m => m.statut === 'termine' && estJuste(m))
    }
    if (sansFaute(FELINS)) felins++
    if (sansFaute(OISEAUX)) oiseaux++
  })

  let nbThanksgiving = 0
  let nbBlackFriday = 0
  let nbReveillon = 0
  let nbSamediSoir = 0
  matchs.forEach(m => {
    if (!estJuste(m)) return
    const jour = dateEst(m.coup_envoi)
    const tg = thanksgiving(Number(jour.slice(0, 4)))
    if (tg && jour === tg) nbThanksgiving++
    if (tg && jour === ajouterJours(tg, 1)) nbBlackFriday++
    if (jour.endsWith('-12-31') || jour.endsWith('-01-01')) nbReveillon++
    if (jourEst(m.coup_envoi) === 'Sat') nbSamediSoir++
  })

  // Tour du monde : équipes « maîtrisées » (65 % de leurs matchs trouvés sur une saison, au moins 10 matchs terminés)
  const maitrisees = new Set<string>()
  const parSaisonEquipe = new Map<string, { vus: number; justes: number }>()
  matchs.forEach(m => {
    if (m.statut !== 'termine' || estPlayoffs(String(m.semaine_id))) return
    ;[m.equipe_a, m.equipe_b].forEach(eq => {
      const k = `${saisonDe(m)}|${eq}`
      const c = parSaisonEquipe.get(k) ?? { vus: 0, justes: 0 }
      c.vus++
      if (estJuste(m)) c.justes++
      parSaisonEquipe.set(k, c)
    })
  })
  parSaisonEquipe.forEach((c, k) => {
    if (c.vus >= 10 && c.justes / c.vus >= 0.65) maitrisees.add(k.split('|')[1])
  })

  // Pionnier : avoir joué la saison 2026
  const idsSaisons2026 = new Set(saisons.filter(s => s.nom.startsWith('2026')).map(s => String(s.id)))
  const pionnier = matchs.some(m => idsSaisons2026.has(saisonDe(m)) && choix.has(String(m.id)))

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
    'Halloween': { obtenu: halloween > 0, compte: halloween },
    'Noël': { obtenu: noel > 0, compte: noel },
    'Thanksgiving': { obtenu: nbThanksgiving > 0, compte: nbThanksgiving },
    'Black Friday': { obtenu: nbBlackFriday > 0, compte: nbBlackFriday },
    'Réveillon': { obtenu: nbReveillon > 0, compte: nbReveillon },
    'Samedi soir': { obtenu: nbSamediSoir > 0, compte: nbSamediSoir },
    'Roi de la jungle': { compte: felins },
    'Volière': { compte: oiseaux },
    'Tour du monde': { compte: maitrisees.size },
    'Pionnier': { obtenu: pionnier },
  }
  return etat
}