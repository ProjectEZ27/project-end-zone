// Badges de fin de saison : Série, Précision, Champion, Podium, Élite, Leader, Prophète, MVP, Oracle, Doublé, Triplé.
// Une saison compte quand son Super Bowl est terminé.
// - Les titres qui dépendent des autres joueurs (Champion, Podium, Élite, Leader) sont calculés UNE fois puis figés
//   dans les informations du compte : un départ de ligue ou un compte supprimé plus tard ne les change pas.
// - Le MVP officiel est lu chez ESPN, puis le résultat est noté dans la colonne « resultat » de pronostics_speciaux
//   (« gagne » ou « perdu »). Tu peux corriger cette case à la main dans Supabase.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { ADMIN_ID } from '@/lib/admin'
import { calculerClassementSaison } from '@/lib/scoring'
import { comparerMvp } from '@/lib/palmaresMvp'

type Titres = { champion?: boolean; podium?: number; elite?: boolean; leader?: number }
type Cloture = { titres?: boolean; mvp?: string }
type Match = { id: number; semaine_id: number; coup_envoi: string; statut: string; equipe_gagnante: string | null }
type Semaine = { id: number; saison_id: number; nom: string }
type Saison = { id: number; nom: string }

const PLAYOFFS = ['Wild Card', 'Divisionnaire', 'Finale de Conférence', 'Super Bowl']
const RATES_AUTORISES = 18 // joueur actif : 18 pronostics manqués au maximum, et tous les matchs de playoffs
const LIGUE_MINIMUM = 5

export const clientService = () =>
  process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null

async function toutLire<T>(page: (de: number, a: number) => PromiseLike<{ data: unknown }>): Promise<T[]> {
  const lignes: T[] = []
  for (let de = 0; ; de += 1000) {
    const { data } = await page(de, de + 999)
    const lot = (data ?? []) as T[]
    lignes.push(...lot)
    if (lot.length < 1000) return lignes
  }
}

async function lireSaisons(s: SupabaseClient) {
  const [{ data: saisons }, { data: semaines }, matchs] = await Promise.all([
    s.from('saisons').select('id, nom'),
    s.from('semaines').select('id, saison_id, nom').limit(500),
    toutLire<Match>((de, a) => s.from('matchs').select('id, semaine_id, coup_envoi, statut, equipe_gagnante').order('id').range(de, a)),
  ])
  const sem = (semaines ?? []) as Semaine[]
  return ((saisons ?? []) as Saison[]).map(saison => {
    const siennes = sem.filter(x => x.saison_id === saison.id)
    const ids = new Set(siennes.map(x => x.id))
    const ms = matchs.filter(m => ids.has(m.semaine_id)).sort((a, b) => Date.parse(a.coup_envoi) - Date.parse(b.coup_envoi) || a.id - b.id)
    const nom = new Map(siennes.map(x => [x.id, x.nom]))
    const superBowl = ms.find(m => nom.get(m.semaine_id) === 'Super Bowl')
    return {
      id: saison.id,
      annee: saison.nom.slice(0, 4),
      matchs: ms,
      playoffs: (m: Match) => PLAYOFFS.includes(nom.get(m.semaine_id) ?? ''),
      finie: !!superBowl && superBowl.statut === 'termine',
      vainqueur: superBowl?.equipe_gagnante ?? null,
    }
  })
}

async function lireCompte(s: SupabaseClient, id: string) {
  const { data } = await s.auth.admin.getUserById(id)
  return (data?.user?.app_metadata ?? {}) as Record<string, any>
}

// ---------- Ce que voit la page Palmarès ----------

export type BadgeSaison = { obtenu: boolean; compte?: number; texte?: string; details?: string[] }

export async function badgesDeSaison(client: SupabaseClient, userId: string): Promise<Record<string, BadgeSaison>> {
  const s = clientService() ?? client
  const [saisons, pronos, { data: speciaux }, compte, admin] = await Promise.all([
    lireSaisons(s),
    toutLire<{ match_id: number; equipe_choisie: string }>((de, a) => s.from('pronostics').select('match_id, equipe_choisie').eq('utilisateur_id', userId).order('id').range(de, a)),
    s.from('pronostics_speciaux').select('saison_id, type, choix, resultat').eq('utilisateur_id', userId),
    lireCompte(s, userId),
    lireCompte(s, ADMIN_ID),
  ])
  const choix = new Map(pronos.map(p => [p.match_id, p.equipe_choisie]))
  const clos = (admin.saisons_closes ?? {}) as Record<string, Cloture>
  const titres = (compte.titres ?? {}) as Record<string, Titres>

  type Ligne = { annee: string; detail?: string }
  const gains: Record<string, Ligne[]> = {}
  const ajouter = (badge: string, annee: string, detail?: string) => (gains[badge] ??= []).push({ annee, detail })
  const series: { annee: string; n: number }[] = []
  const precisions: { annee: string; n: number }[] = []
  const tailles: number[] = []

  saisons.filter(x => x.finie).sort((a, b) => a.annee.localeCompare(b.annee)).forEach(x => {
    // Série et précision : les matchs nuls (sans vainqueur) sont ignorés
    let serie = 0, meilleure = 0, justes = 0, faits = 0
    x.matchs.filter(m => m.statut === 'termine' && m.equipe_gagnante).forEach(m => {
      const c = choix.get(m.id)
      if (c) { faits++; if (c === m.equipe_gagnante) justes++ }
      serie = c === m.equipe_gagnante ? serie + 1 : 0
      meilleure = Math.max(meilleure, serie)
    })
    if (faits > 0) {
      series.push({ annee: x.annee, n: meilleure })
      precisions.push({ annee: x.annee, n: Math.round((justes / faits) * 100) })
    }

    const t = titres[String(x.id)] ?? {}
    if (t.champion) ajouter('Champion', x.annee)
    if (t.podium) ajouter('Podium', x.annee, `${t.podium}e`)
    if (t.elite) ajouter('Élite', x.annee)
    if (t.leader) { ajouter('Leader', x.annee, `sur ${t.leader}`); tailles.push(t.leader) }

    // Pronostics anticipés
    const miens = (speciaux ?? []).filter(p => p.saison_id === x.id)
    const de = (type: string) => miens.find(p => p.type === type)
    const prophete = !!x.vainqueur && de('super_bowl_preseason')?.choix === x.vainqueur
    const oracle = !!x.vainqueur && de('super_bowl_avant_playoffs')?.choix === x.vainqueur
    const mvp = !!clos[String(x.id)]?.mvp && de('mvp')?.resultat === 'gagne'
    if (prophete) ajouter('Prophète', x.annee)
    if (mvp) ajouter('MVP', x.annee)
    if (oracle) ajouter('Oracle', x.annee)
    const reussis = [prophete, mvp, oracle].filter(Boolean).length
    if (reussis >= 2) ajouter('Doublé', x.annee)
    if (reussis === 3) ajouter('Triplé', x.annee)
  })

  const etat: Record<string, BadgeSaison> = {}
  for (const nom of ['Champion', 'Podium', 'Élite', 'Leader', 'Prophète', 'MVP', 'Oracle', 'Doublé', 'Triplé']) {
    const l = gains[nom] ?? []
    const n = l.length
    let texte: string | undefined
    if (n === 1) texte = l[0].detail ? `${l[0].detail} · ${l[0].annee}` : l[0].annee
    if (n > 1) texte = nom === 'Leader' ? `× ${n} · sur ${Math.max(...tailles)}` : `× ${n}`
    etat[nom] = { obtenu: n > 0, compte: n, texte, details: l.map(g => (g.detail ? `${g.annee} · ${g.detail}` : g.annee)) }
  }

  const resultat = (liste: { annee: string; n: number }[], dire: (n: number) => string): BadgeSaison => {
    if (liste.length === 0) return { obtenu: false, texte: 'Fin de saison', details: [] }
    const record = Math.max(...liste.map(x => x.n))
    return {
      obtenu: true,
      compte: liste.length,
      texte: liste.length === 1 ? `${dire(record)} · ${liste[0].annee}` : `Record : ${dire(record)}`,
      details: liste.map(x => `${x.annee} · ${dire(x.n)}`),
    }
  }
  etat['Série de la saison'] = resultat(series, n => `${n} d'affilée`)
  etat['Précision de la saison'] = resultat(precisions, n => `${n} %`)
  return etat
}

// ---------- Clôture automatique (appelée toutes les 10 minutes) ----------

async function prevenir(sujet: string, html: string) {
  if (!process.env.RESEND_API_KEY) return
  await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.RESEND_FROM ?? 'Project End Zone <onboarding@resend.dev>',
    to: process.env.ALERTE_EMAIL ?? 'projectendzone27@gmail.com',
    subject: sujet,
    html,
  })
}

const echapper = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

async function lireJson(url: string) {
  const r = await fetch(url.replace(/^http:/, 'https:'), { cache: 'no-store' })
  if (!r.ok) throw new Error(`ESPN ${r.status}`)
  return r.json()
}

/** Nom du MVP officiel de la saison chez ESPN, ou null s'il n'est pas encore annoncé. */
export async function lireMvpEspn(annee: string): Promise<string | null> {
  const liste = await lireJson(`https://sports.core.api.espn.com/v2/sports/football/leagues/nfl/seasons/${annee}/awards?limit=100`)
  for (const item of liste?.items ?? []) {
    const prix = await lireJson(item.$ref)
    if (prix?.name !== 'NFL MVP') continue
    const lien = prix.winners?.[0]?.athlete?.$ref
    if (!lien) return null
    return (await lireJson(lien))?.fullName ?? null
  }
  return null
}

async function figerTitres(s: SupabaseClient, saisonId: number, matchs: Match[], playoffs: (m: Match) => boolean) {
  const classement = await calculerClassementSaison(s, saisonId)
  if (classement.length === 0) return false
  const cle = (j: (typeof classement)[number]) => [j.score_saison, j.semaines_parfaites, j.meilleur_pourcentage_semaine]
  const devant = (a: number[], b: number[]) => { const i = a.findIndex((v, k) => v !== b[k]); return i >= 0 && a[i] > b[i] }
  // Deux joueurs à égalité parfaite partagent le même rang
  const rangDans = (liste: typeof classement, j: (typeof classement)[number]) => 1 + liste.filter(x => devant(cle(x), cle(j))).length

  const ids = matchs.map(m => m.id)
  const pronos = await toutLire<{ utilisateur_id: string; match_id: number }>((de, a) => s.from('pronostics').select('utilisateur_id, match_id').in('match_id', ids).order('id').range(de, a))
  const faits = new Map<string, Set<number>>()
  pronos.forEach(p => (faits.get(p.utilisateur_id) ?? faits.set(p.utilisateur_id, new Set()).get(p.utilisateur_id)!).add(p.match_id))
  const actifs = classement.filter(j => {
    const f = faits.get(j.utilisateur_id)
    if (!f) return false
    return matchs.filter(m => !f.has(m.id)).length <= RATES_AUTORISES && matchs.filter(playoffs).every(m => f.has(m.id))
  })
  const placesElite = Math.ceil(actifs.length * 0.1)

  const titres = new Map<string, Titres>()
  const de = (id: string) => titres.get(id) ?? titres.set(id, {}).get(id)!
  classement.forEach(j => {
    const rang = rangDans(classement, j)
    if (rang === 1) de(j.utilisateur_id).champion = true
    else if (rang <= 3) de(j.utilisateur_id).podium = rang
  })
  actifs.forEach(j => { if (rangDans(actifs, j) <= placesElite) de(j.utilisateur_id).elite = true })

  const adhesions = await toutLire<{ ligue_id: number; utilisateur_id: string }>((d, a) => s.from('adhesions').select('ligue_id, utilisateur_id').eq('statut', 'actif').order('id').range(d, a))
  const ligues = new Map<number, Set<string>>()
  adhesions.forEach(a => (ligues.get(a.ligue_id) ?? ligues.set(a.ligue_id, new Set()).get(a.ligue_id)!).add(a.utilisateur_id))
  const actif = new Set(actifs.map(j => j.utilisateur_id))
  ligues.forEach(membres => {
    const joueurs = classement.filter(j => membres.has(j.utilisateur_id))
    const taille = joueurs.filter(j => actif.has(j.utilisateur_id)).length
    if (taille < LIGUE_MINIMUM) return
    joueurs.filter(j => rangDans(joueurs, j) === 1).forEach(j => {
      const t = de(j.utilisateur_id)
      t.leader = Math.max(t.leader ?? 0, taille) // plusieurs ligues gagnées : la plus grosse
    })
  })

  for (const [id, t] of titres) {
    const meta = await lireCompte(s, id)
    const { error } = await s.auth.admin.updateUserById(id, { app_metadata: { titres: { ...(meta.titres ?? {}), [saisonId]: t } } })
    if (error) throw new Error(error.message)
  }
  return true
}

async function noterMvp(s: SupabaseClient, saisonId: number, annee: string) {
  const officiel = await lireMvpEspn(annee)
  if (!officiel) return null
  const { data } = await s.from('pronostics_speciaux').select('id, choix').eq('saison_id', saisonId).eq('type', 'mvp')
  const douteux: string[] = []
  for (const p of data ?? []) {
    const verdict = comparerMvp(p.choix, officiel)
    if (verdict === 'douteux') douteux.push(p.choix)
    const resultat = verdict === 'oui' ? 'gagne' : verdict === 'non' ? 'perdu' : 'a_verifier'
    const { error } = await s.from('pronostics_speciaux').update({ resultat }).eq('id', p.id)
    if (error) throw new Error(error.message)
  }
  const doute = douteux.length
    ? `<p><b>En attente de ta décision</b> : ${douteux.map(echapper).join(', ')}.</p><p>Pour répondre :</p><ol><li>Ouvre Supabase, puis <b>Table Editor</b>.</li><li>Clique sur la table <b>pronostics_speciaux</b>.</li><li>Cherche les lignes où la colonne <b>resultat</b> vaut <b>a_verifier</b> (bouton Filter).</li><li>Double-clique sur la case, écris <b>gagne</b> ou <b>perdu</b> (sans accent), puis enregistre.</li></ol>`
    : '<p>Tous les noms saisis ont été reconnus.</p>'
  await prevenir(`PEZ : MVP ${annee} = ${officiel}`, `<p>MVP officiel lu chez ESPN : <b>${echapper(officiel)}</b>.</p>${doute}`)
  return officiel
}

/** Fige les titres et note le MVP des saisons dont le Super Bowl est joué. Ne fait rien le reste du temps. */
export async function cloturerSaisons(): Promise<string[]> {
  const faits: string[] = []
  const s = clientService()
  if (!s) return faits
  const saisons = (await lireSaisons(s)).filter(x => x.finie)
  if (saisons.length === 0) return faits
  const clos = ((await lireCompte(s, ADMIN_ID)).saisons_closes ?? {}) as Record<string, Cloture>
  const enregistrer = async () => {
    await s.auth.admin.updateUserById(ADMIN_ID, { app_metadata: { saisons_closes: clos } })
  }
  for (const x of saisons) {
    const c = (clos[x.id] ??= {})
    if (!c.titres && (await figerTitres(s, x.id, x.matchs, x.playoffs))) {
      c.titres = true
      await enregistrer()
      faits.push(`Titres ${x.annee} figés`)
    }
    if (!c.mvp) {
      const mvp = await noterMvp(s, x.id, x.annee)
      if (mvp) {
        c.mvp = mvp
        await enregistrer()
        faits.push(`MVP ${x.annee} : ${mvp}`)
      }
    }
  }
  return faits
}
