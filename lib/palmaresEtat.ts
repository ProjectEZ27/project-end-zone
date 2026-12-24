// Calcul de l'état réel des badges pour un joueur (aperçu admin).
// Seuls les badges calculables avec les données actuelles sont renseignés ; les autres restent « non calculés ».
import type { SupabaseClient } from '@supabase/supabase-js'
import { badgesDeSaison } from '@/lib/palmaresSaison'

export type EtatBadge = { compte?: number; obtenu?: boolean; texte?: string; details?: string[] }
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
type PronoRow = { match_id: number | string; equipe_choisie: string; created_at: string; derniere_modification: string | null }

// Matchs joués hors des États-Unis (badge Globe-trotter) : saison, puis « semaine + les deux équipes ».
// À compléter à chaque nouvelle saison.
const MATCHS_A_L_ETRANGER: Record<string, [number, string, string][]> = {
  '2026': [
    [1, 'SF', 'LA'], [3, 'BAL', 'DAL'], [4, 'IND', 'WAS'], [5, 'PHI', 'JAX'], [6, 'HOU', 'JAX'],
    [7, 'PIT', 'NO'], [9, 'CIN', 'ATL'], [10, 'NE', 'DET'], [11, 'MIN', 'SF'],
  ],
}

// Soirs de pleine lune (date côté États-Unis, heure de la côte Est), jusqu'à fin 2031
const PLEINES_LUNES = new Set((
  '2026-08-28 2026-09-26 2026-10-26 2026-11-24 2026-12-23 2027-01-22 2027-02-20 2027-03-22 2027-04-20 2027-05-20 ' +
  '2027-06-18 2027-07-18 2027-08-17 2027-09-15 2027-10-15 2027-11-13 2027-12-13 2028-01-11 2028-02-10 2028-03-10 ' +
  '2028-04-09 2028-05-08 2028-06-07 2028-07-06 2028-08-05 2028-09-03 2028-10-03 2028-11-02 2028-12-01 2028-12-31 ' +
  '2029-01-30 2029-02-28 2029-03-29 2029-04-28 2029-05-27 2029-06-25 2029-07-25 2029-08-23 2029-09-22 2029-10-22 ' +
  '2029-11-20 2029-12-20 2030-01-19 2030-02-18 2030-03-19 2030-04-17 2030-05-17 2030-06-15 2030-07-14 2030-08-13 ' +
  '2030-09-11 2030-10-11 2030-11-09 2030-12-09 2031-01-08 2031-02-07 2031-03-08 2031-04-07 2031-05-06 2031-06-05 ' +
  '2031-07-04 2031-08-02 2031-09-01 2031-09-30 2031-10-30 2031-11-28 2031-12-28'
).split(' '))

// Heure française d'un instant : date « AAAA-MM-JJ » et heure de 0 à 23
const dateParis = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(iso))
const heureParis = (iso: string) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso)))
const heureEst = (iso: string) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso)))
const estVendredi13 = (jour: string) => jour.endsWith('-13') && new Date(jour + 'T12:00:00Z').getUTCDay() === 5

// La base ne renvoie que 1000 lignes à la fois : on lit page par page
async function toutLire<T>(page: (de: number, a: number) => PromiseLike<{ data: unknown }>): Promise<{ data: T[] }> {
  const lignes: T[] = []
  for (let de = 0; ; de += 1000) {
    const { data } = await page(de, de + 999)
    const lot = (data ?? []) as T[]
    lignes.push(...lot)
    if (lot.length < 1000) return { data: lignes }
  }
}

export async function calculerEtatPalmares(supabase: SupabaseClient, userId: string): Promise<EtatPalmares> {
  const [pronosR, matchsR, semainesR, liguesR, profilR, saisonsR] = await Promise.all([
    toutLire<PronoRow>((de, a) => supabase.from('pronostics').select('match_id, equipe_choisie, created_at, derniere_modification').eq('utilisateur_id', userId).order('id').range(de, a)),
    toutLire<MatchRow>((de, a) => supabase.from('matchs').select('id, semaine_id, equipe_a, equipe_b, coup_envoi, statut, equipe_gagnante').order('id').range(de, a)),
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

  // Tour du monde : équipes « maîtrisées » (65 % de leurs matchs de saison régulière trouvés).
  // Une saison ne compte qu'une fois sa saison régulière terminée (semaine 18 jouée).
  const maitrisees = new Set<string>()
  const parSaisonEquipe = new Map<string, { vus: number; justes: number }>()
  const saisonsFinies = new Set<string>()
  parSaison.forEach((ms, sid) => {
    const reguliers = ms.filter(m => !estPlayoffs(String(m.semaine_id)))
    const semaine18 = reguliers.some(m => semaineParId.get(String(m.semaine_id))?.nom === 'Week 18')
    if (semaine18 && reguliers.every(m => m.statut === 'termine')) saisonsFinies.add(sid)
  })
  matchs.forEach(m => {
    if (!saisonsFinies.has(saisonDe(m)) || estPlayoffs(String(m.semaine_id))) return
    ;[m.equipe_a, m.equipe_b].forEach(eq => {
      const k = `${saisonDe(m)}|${eq}`
      const c = parSaisonEquipe.get(k) ?? { vus: 0, justes: 0 }
      c.vus++
      if (estJuste(m)) c.justes++
      parSaisonEquipe.set(k, c)
    })
  })
  parSaisonEquipe.forEach((c, k) => {
    if (c.justes / c.vus >= 0.65) maitrisees.add(k.split('|')[1])
  })

  // Pionnier : avoir joué la saison 2026
  const idsSaisons2026 = new Set(saisons.filter(s => s.nom.startsWith('2026')).map(s => String(s.id)))
  const pionnier = matchs.some(m => idsSaisons2026.has(saisonDe(m)) && choix.has(String(m.id)))

  // ----- Présence : Supporter, Fan, Comeback -----
  let saisonsSupporter = 0
  let saisonsFan = 0
  const favorite = profil?.equipe_favorite as string | undefined
  parSaison.forEach(ms => {
    const reguliers = ms.filter(m => !estPlayoffs(String(m.semaine_id)))
    if (reguliers.filter(m => choix.has(String(m.id))).length >= Math.ceil(reguliers.length * 0.9) && reguliers.length >= 270) saisonsFan++
    const miens = reguliers.filter(m => m.equipe_a === favorite || m.equipe_b === favorite)
    if (miens.filter(m => choix.has(String(m.id))).length >= 15) saisonsSupporter++
  })
  // Comeback : un pronostic, puis au moins 4 semaines sans rien, puis un nouveau pronostic
  let absences = 0
  let dejaJoue = false
  let comeback = false
  ordonnees.filter(s => s.debut <= Date.now()).forEach(s => {
    if (s.joue) {
      if (dejaJoue && absences >= 4) comeback = true
      dejaJoue = true
      absences = 0
    } else absences++
  })

  // ----- Prime time et Pleine lune -----
  const dernierDimanche = new Map<string, number>() // semaine -> coup d'envoi du dernier match du dimanche soir
  matchs.forEach(m => {
    if (jourEst(m.coup_envoi) !== 'Sun' || heureEst(m.coup_envoi) < 19) return
    const k = String(m.semaine_id)
    dernierDimanche.set(k, Math.max(dernierDimanche.get(k) ?? 0, Date.parse(m.coup_envoi)))
  })
  let primeTime = 0
  const lunes = new Set<string>()
  matchs.forEach(m => {
    if (!estJuste(m)) return
    const j = jourEst(m.coup_envoi)
    const soir = heureEst(m.coup_envoi) >= 19
    if ((soir && (j === 'Thu' || j === 'Mon')) || dernierDimanche.get(String(m.semaine_id)) === Date.parse(m.coup_envoi)) primeTime++
    const jour = dateEst(m.coup_envoi)
    if (PLEINES_LUNES.has(jour)) lunes.add(jour)
  })

  // ----- Heure des pronostics : Vendredi 13, Noctambule, Two-minute warning -----
  const vendredis = new Set<string>()
  let noctambule = false
  let deuxMinutes = false
  const prono = new Map(pronos.map(p => [String(p.match_id), p]))
  matchs.forEach(m => {
    const p = prono.get(String(m.id))
    if (!p) return
    const coup = Date.parse(m.coup_envoi)
    // Vendredi 13 : bon pronostic dont la dernière saisie date d'un vendredi 13 (donc pas modifié ensuite)
    const derniere = p.derniere_modification ?? p.created_at
    if (estJuste(m) && Date.parse(derniere) <= coup && estVendredi13(dateParis(derniere))) vendredis.add(dateParis(derniere))
    ;[p.created_at, p.derniere_modification ?? p.created_at].forEach(t => {
      const avant = coup - Date.parse(t)
      if (avant < 0) return // enregistré après le coup d'envoi : ne compte pas
      const jour = dateParis(t)
      const h = heureParis(t)
      if (h >= 2 && h < 5) noctambule = true
      if (avant <= 60000) deuxMinutes = true
    })
  })

  // ----- Fumble, Lève-tôt -----
  let fumble = 0
  let leveTot = 0
  parSemaine.forEach((ms, semId) => {
    if (ms.length === 0 || !ms.every(m => choix.has(String(m.id)))) return
    const tries = [...ms].sort((a, b) => Date.parse(a.coup_envoi) - Date.parse(b.coup_envoi))
    // Fumble et Lève-tôt : saison régulière uniquement
    if (estPlayoffs(semId)) return
    if (ms.length >= 10 && ms.every(m => m.statut === 'termine')) {
      const rates = tries.filter(m => !estJuste(m))
      const seuil = Date.parse(tries[tries.length - 2].coup_envoi)
      if (rates.length === 1 && Date.parse(rates[0].coup_envoi) >= seuil) fumble++
    }
    // Le mardi qui précède le premier match de la semaine
    let mardi = ajouterJours(dateEst(tries[0].coup_envoi), -1)
    while (new Date(mardi + 'T12:00:00Z').getUTCDay() !== 2) mardi = ajouterJours(mardi, -1)
    const leMardiMatin = (t: string) => dateParis(t) === mardi && heureParis(t) < 12
    if (ms.every(m => {
      const p = prono.get(String(m.id))!
      return leMardiMatin(p.created_at) && leMardiMatin(p.derniere_modification ?? p.created_at)
    })) leveTot++
  })

  // ----- Globe-trotter : tous les matchs à l'étranger d'une saison trouvés -----
  let globeTrotter = 0
  parSaison.forEach((ms, sid) => {
    const annee = saisons.find(s => String(s.id) === sid)?.nom.slice(0, 4) ?? ''
    const liste = MATCHS_A_L_ETRANGER[annee]
    if (!liste) return
    const tousTrouves = liste.every(([semaine, a, b]) =>
      ms.some(m => semaineParId.get(String(m.semaine_id))?.nom === `Week ${semaine}` &&
        [m.equipe_a, m.equipe_b].includes(a) && [m.equipe_a, m.equipe_b].includes(b) && estJuste(m)))
    if (tousTrouves) globeTrotter++
  })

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
    'Supporter': { compte: saisonsSupporter },
    'Fan': { compte: saisonsFan },
    'Comeback': { obtenu: comeback },
    'Prime time': { compte: primeTime },
    'Pleine lune': { obtenu: lunes.size > 0, compte: lunes.size },
    'Vendredi 13': { obtenu: vendredis.size > 0, compte: vendredis.size },
    'Noctambule': { obtenu: noctambule },
    'Two-minute warning': { obtenu: deuxMinutes },
    'Fumble': { obtenu: fumble > 0, compte: fumble },
    'Lève-tôt': { obtenu: leveTot > 0, compte: leveTot },
    'Globe-trotter': { obtenu: globeTrotter > 0, compte: globeTrotter },
  }
  // Badges de fin de saison (voir lib/palmaresSaison.ts)
  Object.assign(etat, await badgesDeSaison(supabase, userId))
  return etat
}