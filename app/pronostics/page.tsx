import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { NOMS_EQUIPES } from '@/lib/teamBadge'
import SelecteurSemaine from './SelecteurSemaine'
import MatchLine from '@/components/MatchLine'
import { SpecialPicksPreseason, SpecialPicksAvantPlayoffs, SpecialPicksRecap } from '@/components/SpecialPicksCards'
import { grouperMatchsParCreneau } from '@/lib/groupMatchsByCreneau'
import WeekGroupHeader from '@/components/WeekGroupHeader'
import { estSemaineOuverte, calculerDateOuverture } from '@/lib/semaineOuverture'
import { getPowerIndexRanking } from '@/lib/powerIndex'
import { RESUMES_EQUIPES } from '@/lib/resumesEquipes'
import { lireMatchsTermines, calculerBilan, calculerForme, type MatchTermine } from '@/lib/bilanEquipes'
import BarreActionsSemaine from '@/components/BarreActionsSemaine'
import { estMatchNul, seuilsSemaine } from '@/lib/matchNul'
import { orienter } from '@/lib/domicile'
import DirectRafraichisseur from '@/components/DirectRafraichisseur'
import ResultatsRafraichisseur from '@/components/ResultatsRafraichisseur'
import AnneauScore from '@/components/AnneauScore'
import { listerSemainesAvecScores } from '@/lib/scoresSemaines'
import { choisirInfos, lirePhotos, enregistrerPhotos, signatureInfos, type InfosMatch, type Photo } from '@/lib/infosAvantMatch'
import { stadeDuMatch, type InfosStade, type PrevisionMeteo } from '@/lib/stades'
import { lirePrevision } from '@/lib/meteo'
import { ADMIN_ID } from '@/lib/admin'
import { lireQualifies } from '@/lib/playoffs'
import { semaineSansProchainMatch } from '@/lib/semaineSuivante'
import { pointsDepuisCotes, calculerRecapPoints } from '@/lib/pointsCotes'
import RecapPointsTest from '@/components/RecapPointsTest'
import BoutonTableauPlayoffs from '@/components/BoutonTableauPlayoffs'
import MatchsPlayoffsVides from '@/components/MatchsPlayoffsVides'
import { estTourPlayoffs } from '@/lib/semaineOuverture'

export default async function Pronostics({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  const { semaine: semaineParam } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Semaine par défaut = celle du prochain match non terminé (chronologiquement),
  // sinon la toute dernière semaine si tout est déjà joué.
  const chercherSemaineParDefaut = async () => {
    const { data: prochainMatch } = await supabase
      .from('matchs')
      .select('semaine_id, coup_envoi')
      .neq('statut', 'termine')
      .order('coup_envoi', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (prochainMatch) {
      const { data } = await supabase.from('semaines').select('*').eq('id', prochainMatch.semaine_id).single()
      return data
    }
    return semaineSansProchainMatch(supabase)
  }

  // La saison et ce qui n'en dépend que (matchs déjà joués, pronostics spéciaux) partent tout de suite
  const saisonP = supabase.from('saisons').select('id, nom').eq('statut', 'en_cours').single()
  const matchsJouesP = saisonP.then((r) =>
    r.data ? lireMatchsTermines(supabase, r.data.id) : ([] as MatchTermine[])
  )
  const speciauxP = saisonP.then(async (r) => {
    if (!r.data) return [] as { type: string; choix: string }[]
    const { data } = await supabase
      .from('pronostics_speciaux')
      .select('type, choix')
      .eq('utilisateur_id', user.id)
      .eq('saison_id', r.data.id)
    return (data ?? []) as { type: string; choix: string }[]
  })

  // Toutes les lectures indépendantes en même temps
  const [{ data: profilExpert }, { data: lignesExpert, error: erreurExpert }, lignesSemaines, semaineParamResult, classement, semaineDefaut] = await Promise.all([
    // Mode expert : réglage du joueur + statistiques des 32 équipes (remplies chaque semaine par /api/cron/stats-expert)
    supabase.from('profiles').select('mode_expert').eq('id', user.id).maybeSingle(),
    supabase.from('stats_expert_equipes').select('equipe, derniere_semaine, mis_a_jour, valeurs, rangs'),
    listerSemainesAvecScores(supabase, user.id),
    semaineParam
      ? supabase.from('semaines').select('*').eq('id', semaineParam).single()
      : Promise.resolve({ data: null }),
    getPowerIndexRanking(new Date().getFullYear()),
    semaineParam ? Promise.resolve(null) : chercherSemaineParDefaut(),
  ])
  const modeExpert = profilExpert?.mode_expert ?? true
  const statsExpert = new Map((lignesExpert ?? []).map((l) => [l.equipe as string, l]))

  let semaine = semaineParamResult.data ?? semaineDefaut
  // Semaine demandée introuvable : on retombe sur la semaine par défaut
  if (!semaine && semaineParam) semaine = await chercherSemaineParDefaut()
  const rangParEquipe = new Map(classement.map((e) => [e.code, e.rang]))
  const descCourte = (code: string) => {
    return RESUMES_EQUIPES[code]?.texte ?? null
  }
  // Les infos du jour pour les deux équipes d'un match
  const infosDuJour = (a: string, b: string): InfosMatch =>
    Object.fromEntries(
      [a, b].map((code) => [
        code,
        { rang: rangParEquipe.get(code) ?? null, texte: descCourte(code), stats: statsExpert.get(code) ?? null },
      ])
    )
  // Le stade d'un match (chez l'équipe qui reçoit : `equipe_b`), avec la météo prévue si on l'a
  const infosStade = (domicile: string, meteo: PrevisionMeteo | null = null): InfosStade | null => {
    const stade = stadeDuMatch(domicile, semaine?.nom)
    return stade ? { type: stade.type, meteo: stade.type === 'couvert' ? null : meteo } : null
  }
  // Ce que la ligne de match doit recevoir pour son « i » et ses Duels expert
  const proprietesInfos = (infos: InfosMatch | null, a: string, b: string, domicile: string) => {
    const s1 = infos?.[a]?.stats
    const s2 = infos?.[b]?.stats
    return {
      rank1: infos?.[a]?.rang ?? null,
      rank2: infos?.[b]?.rang ?? null,
      desc1: infos?.[a]?.texte ?? null,
      desc2: infos?.[b]?.texte ?? null,
      expert: s1 && s2
        ? { actif: modeExpert, stats1: s1, stats2: s2, stade: infos?.[domicile]?.stade ?? infosStade(domicile) }
        : null,
    }
  }

  if (!semaine) {
    return (
      <div style={{ maxWidth: 500, margin: '80px auto', padding: 24, textAlign: 'center' }}>
        <h1>🏈 Pronostics</h1>
        <p>Aucune semaine ouverte pour le moment.</p>
      </div>
    )
  }

  const estPremiereSemaine = semaine.nom?.toLowerCase().trim() === 'week 1'
  const estSemaineWildCard = semaine.nom?.toLowerCase().trim() === 'wild card'
  const estSemaineSuperBowl = semaine.nom?.toLowerCase().trim() === 'super bowl'
  const estSemaineDivisionnaire = semaine.nom?.toLowerCase().trim() === 'divisionnaire'
  const estSemaineFinaleConference = semaine.nom?.toLowerCase().trim() === 'finale de conférence'

  const infosPlaceholderPlayoffs: Record<string, { titre: string; texte: string }> = {
    'wild card': {
      titre: 'Format Wild Card',
      texte: "Les équipes classées 2e à 7e de chaque conférence (AFC et NFC) s'affrontent. Le 1er de chaque conférence est exempté ce tour-ci et attend directement le tour Divisionnaire.",
    },
    'divisionnaire': {
      titre: 'Format Divisionnaire',
      texte: "Le 1er de chaque conférence affronte le vainqueur du Wild Card le moins bien classé. Les deux autres vainqueurs du Wild Card s'affrontent entre eux.",
    },
    'finale de conférence': {
      titre: 'Format Finale de Conférence',
      texte: "Les 2 équipes restantes de l'AFC s'affrontent pour désigner le champion AFC, et pareil côté NFC pour désigner le champion NFC.",
    },
    'super bowl': {
      titre: 'Format Super Bowl',
      texte: "Le champion AFC affronte le champion NFC pour le titre de champion NFL.",
    },
  }


  // Matchs de la semaine, mes pronostics de la semaine (lus directement par la semaine), saison, matchs joués, spéciaux : en même temps
  const [matchsResult, mesPronosticsResult, saisonResult, matchsJoues, pronosSpeciauxResult] = await Promise.all([
    supabase.from('matchs').select('*').eq('semaine_id', semaine.id).order('coup_envoi', { ascending: true }),
    supabase
      .from('pronostics')
      .select('*, matchs!inner(semaine_id)')
      .eq('utilisateur_id', user.id)
      .eq('matchs.semaine_id', semaine.id),
    saisonP,
    matchsJouesP,
    speciauxP,
  ])
  const matchs = matchsResult.data
  const bilanParEquipe = calculerBilan(matchsJoues)
  const saison = saisonResult.data
  const estSemainePlayoffsVide =
    (!matchs || matchs.length === 0) &&
    (estSemaineWildCard || estSemaineDivisionnaire || estSemaineFinaleConference || estSemaineSuperBowl)

  const mesPronostics = (mesPronosticsResult.data ?? []).map(({ matchs: _m, ...p }: any) => p)
  const mesPronosSpeciaux = pronosSpeciauxResult

  const mesPronosticsMap = new Map((mesPronostics ?? []).map((p) => [p.match_id, p]))
  const matchsNuls = (matchs ?? []).filter(estMatchNul)
  const idsMatchsNuls = new Set(matchsNuls.map((m) => m.id))
  const nombreMatchsComptes = (matchs?.length ?? 0) - matchsNuls.length

  const nombreFaits = (mesPronostics ?? []).filter((p) => !idsMatchsNuls.has(p.match_id)).length
  const nombreTotal = nombreMatchsComptes

  // TEST administrateur : points de chaque équipe selon les cotes figées de la semaine.
  // La base ne répond qu'au compte administrateur : pour tous les autres joueurs, rien n'est lu ni affiché.
  const pointsParMatch = new Map<number, [number, number]>()
  if (user.id === ADMIN_ID && (matchs ?? []).length > 0) {
    const { data: cotes } = await supabase
      .from('cotes_matchs')
      .select('match_id, cote_a, cote_b')
      .in('match_id', (matchs ?? []).map((m) => m.id))
    for (const c of cotes ?? []) pointsParMatch.set(c.match_id, pointsDepuisCotes(c.cote_a, c.cote_b))
  }
  const testPointsActif = pointsParMatch.size > 0
  const pointsDuMatch = (matchId: number | string): [number | null, number | null] => {
    const p = pointsParMatch.get(Number(matchId))
    return p ? orienter(p[0], p[1]) : [null, null]
  }
  const recapPoints = testPointsActif
    ? calculerRecapPoints(matchs ?? [], mesPronostics, pointsParMatch, idsMatchsNuls)
    : null

  // Super Bowl « avant playoffs » : ouvert seulement quand les matchs du Wild Card existent, avec les 14 qualifiés
  const wildCardPrete = estSemaineWildCard && (matchs ?? []).length > 0
  const qualifies = wildCardPrete ? await lireQualifies() : null

  // Score du joueur sur une semaine terminée (rien tant que la semaine n'est pas finie)
  const semaineTerminee = (matchs ?? []).length > 0 && (matchs ?? []).every((m) => m.statut === 'termine')
  let scoreSemaineTexte: string | null = null
  let scoreAnneau: { score: number; corrects: number; total: number } | null = null
  if (semaineTerminee) {
    if ((mesPronostics ?? []).length === 0) {
      scoreSemaineTexte = "Tu n'as pas pronostiqué cette semaine"
    } else {
      // Score calculé sur place, avec les mêmes règles que le classement de la semaine (lib/scoring.ts)
      const matchParId = new Map((matchs ?? []).map((m) => [m.id, m]))
      const bonsPronos = (mesPronostics ?? []).filter((p) => {
        const m = matchParId.get(p.match_id)
        return !!m && m.statut === 'termine' && p.equipe_choisie === m.equipe_gagnante
      }).length
      const regles = seuilsSemaine(semaine, nombreMatchsComptes, (matchs ?? []).length)
      let monScore = bonsPronos * (semaine.points_par_pronostic ?? 1)
      if (nombreMatchsComptes > 0 && bonsPronos === nombreMatchsComptes) {
        monScore += regles.bonus_perfect ?? 0
      } else if (regles.seuil_bonus_2 && bonsPronos >= regles.seuil_bonus_2) {
        monScore += regles.bonus_2 ?? 0
      } else if (regles.seuil_bonus_1 && bonsPronos >= regles.seuil_bonus_1) {
        monScore += regles.bonus_1 ?? 0
      }
      scoreAnneau = { score: monScore, corrects: bonsPronos, total: nombreMatchsComptes }
    }
  }

  const premierMatch = matchs && matchs.length > 0 ? matchs[0] : null
  const semaineOuverte = estPremiereSemaine
    ? true
    : (premierMatch ? estSemaineOuverte(premierMatch.coup_envoi, semaine.nom) : true)
  const dateOuverture = premierMatch ? calculerDateOuverture(premierMatch.coup_envoi) : null

  const formatDateOuverture = (date: Date) => {
    const jour = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })
    return jour.charAt(0).toUpperCase() + jour.slice(1)
  }

  const maintenant = Date.now()
  const directActif = (matchs ?? []).some((m) => {
    const debutMatch = new Date(m.coup_envoi).getTime()
    return m.statut !== 'termine' && maintenant >= debutMatch - 15 * 60 * 1000 && maintenant - debutMatch < 5 * 3600 * 1000
  })
  const resultatsAttendus = (matchs ?? []).some((m) => {
    const debutMatch = new Date(m.coup_envoi).getTime()
    return m.statut !== 'termine' && maintenant - debutMatch > 2.5 * 3600 * 1000 && maintenant - debutMatch < 48 * 3600 * 1000
  })

  const creneaux = grouperMatchsParCreneau(matchs ?? [])

  // « Infos avant le match » : photo rafraîchie avant le coup d'envoi, figée ensuite (voir lib/infosAvantMatch.ts)
  const infosParMatch = new Map<string, { infos: InfosMatch | null; figees: boolean }>()
  if (semaineOuverte && (matchs ?? []).length > 0) {
    // Photos déjà enregistrées et météo des matchs à venir, en même temps
    const [photos, previsions] = await Promise.all([
      lirePhotos((matchs ?? []).map((m) => String(m.id))),
      Promise.all(
        (matchs ?? []).map(async (m) => {
          const stade = stadeDuMatch(m.equipe_b, semaine.nom)
          const aVenir = m.statut === 'a_venir' && maintenant < new Date(m.coup_envoi).getTime()
          return stade && aVenir && stade.type !== 'couvert' ? lirePrevision(stade, m.coup_envoi) : null
        })
      ),
    ])
    const aRafraichir: Photo[] = []
    const aRattraper: Photo[] = []
    for (const [index, match] of (matchs ?? []).entries()) {
      const id = String(match.id)
      const photo = photos.get(id)
      const actuelles = infosDuJour(match.equipe_a, match.equipe_b)
      // Si la météo ne répond pas cette fois-ci, on garde la dernière prévision enregistrée
      const stade = infosStade(match.equipe_b, previsions[index] ?? photo?.contenu[match.equipe_b]?.stade?.meteo ?? null)
      if (stade && actuelles[match.equipe_b]) actuelles[match.equipe_b].stade = stade
      const choix = choisirInfos({
        actuelles,
        photo,
        coupEnvoi: match.coup_envoi,
        commence: match.statut !== 'a_venir' || maintenant >= new Date(match.coup_envoi).getTime(),
        termine: match.statut === 'termine',
        maintenant,
      })
      infosParMatch.set(id, choix)
      if (choix.enregistrer) {
        const liste = choix.enregistrer === 'rafraichir' ? aRafraichir : aRattraper
        liste.push({ match_id: id, contenu: actuelles, signature: signatureInfos(actuelles) })
      }
    }
    // Enregistrement après l'envoi de la page (le joueur n'attend pas). Si les statistiques n'ont pas
    // pu être lues, on n'écrit rien pour ne pas abîmer une photo.
    if (!erreurExpert && aRafraichir.length + aRattraper.length > 0) {
      after(() => enregistrerPhotos(aRafraichir, aRattraper))
    }
  }
  const infosPasseesDisponibles = [...infosParMatch.values()].some((c) => c.infos !== null)

  return (
    <div style={{ position: 'relative', minHeight: '100dvh' }}>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        
        backgroundImage: 'url(/fonds/Fond-Pronostics.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'right center',
        backgroundRepeat: 'no-repeat',
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(11,18,32,0.72) 0%, rgba(11,18,32,0.92) 100%)',
        }} />
      </div>
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '40px 24px 100px', textAlign: 'center', color: 'white' }}>
      <SelecteurSemaine
        lignes={lignesSemaines}
        semaineActuelle={semaine.id}
      />
      <DirectRafraichisseur actif={directActif} />
      <ResultatsRafraichisseur actif={resultatsAttendus} />
      {/* Pour le moment réservé à l’administrateur (demande du 24/12) */}
      {user.id === ADMIN_ID && estTourPlayoffs(semaine.nom) && <BoutonTableauPlayoffs />}
      <h1 style={{ margin: '0 0 8px' }}>🏈 {semaine.nom}</h1>
      {matchsNuls.length > 0 && (
        <p style={{ fontSize: 12, color: '#f0c869', margin: '4px 0 0' }}>
          {nombreMatchsComptes} matchs comptés · {matchsNuls.length} {matchsNuls.length > 1 ? 'matchs nuls non comptabilisés' : 'match nul non comptabilisé'}
        </p>
      )}
      {scoreSemaineTexte && (
        <p style={{ fontSize: 15, fontWeight: 700, margin: '12px 0 0' }}>{scoreSemaineTexte}</p>
      )}
      {scoreAnneau && <AnneauScore {...scoreAnneau} />}
      {nombreTotal > 0 && !semaineTerminee && (() => {
        const etat =
          nombreFaits === 0
            ? { texte: `Aucun pronostic · 0/${nombreTotal}`, couleur: '#ff8f87', fond: 'rgba(200,53,46,0.12)', bord: 'rgba(200,53,46,0.5)' }
            : nombreFaits < nombreTotal
              ? { texte: `En cours · ${nombreFaits}/${nombreTotal}`, couleur: '#f0c869', fond: 'rgba(214,143,31,0.12)', bord: 'rgba(214,143,31,0.5)' }
              : { texte: `Complet · ${nombreTotal}/${nombreTotal}`, couleur: '#6fe0a0', fond: 'rgba(46,168,102,0.12)', bord: 'rgba(46,168,102,0.5)' }
        return (
          <div style={{ margin: '10px 0 0' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                borderRadius: 20,
                padding: '5px 14px',
                fontSize: 13,
                fontWeight: 600,
                color: etat.couleur,
                background: etat.fond,
                border: `1px solid ${etat.bord}`,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: etat.couleur }} />
              {etat.texte}
            </span>
          </div>
        )
      })()}

      {recapPoints && (
        <RecapPointsTest
          recap={recapPoints}
          semaineTerminee={semaineTerminee}
          nombreMatchsComptes={nombreMatchsComptes}
        />
      )}

      {(!semaineTerminee || infosPasseesDisponibles) && (
        <BarreActionsSemaine
          key={semaine.id}
          avecInfos={nombreTotal > 0 && !estSemainePlayoffsVide}
          modeExpert={modeExpert}
          semainePassee={semaineTerminee}
        />
      )}

      {estPremiereSemaine && saison && (
        <SpecialPicksPreseason saisonId={saison.id} mesPronosSpeciaux={mesPronosSpeciaux} />
      )}

      {estSemaineWildCard && saison && (
        <SpecialPicksAvantPlayoffs
          saisonId={saison.id}
          mesPronosSpeciaux={mesPronosSpeciaux}
          ouvert={wildCardPrete}
          equipes={qualifies}
        />
      )}

      {estSemaineSuperBowl && saison && (
        <SpecialPicksRecap mesPronosSpeciaux={mesPronosSpeciaux} />
      )}

      {!semaineOuverte && dateOuverture && (
        <div
          style={{
            position: 'relative',
            borderRadius: 10,
            padding: '16px 18px',
            marginTop: 20,
            marginBottom: 12,
            textAlign: 'center',
            backgroundColor: '#10141f',
            border: '1.5px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ fontSize: 22 }}>🔒</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 }}>
            Ouverture des pronostics
          </div>
          <div style={{ fontSize: 20, fontWeight: 900 }}>{formatDateOuverture(dateOuverture)}</div>
        </div>
      )}

      {/* Administrateur seul pour le moment (24/12) : matchs préparés sans équipes à la place de l'encadré */}
      {estSemainePlayoffsVide && user.id === ADMIN_ID && <MatchsPlayoffsVides nomSemaine={semaine.nom} />}

      {estSemainePlayoffsVide && user.id !== ADMIN_ID && (
        <div
          style={{
            border: '1px solid rgba(200,53,46,0.35)',
            borderRadius: 10,
            padding: 20,
            marginTop: 20,
            marginBottom: 12,
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(200,53,46,0.15), rgba(200,53,46,0.05))',
          }}
        >
          <div style={{ fontSize: 22 }}>🏈</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>
            Matchs à venir
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>
            {infosPlaceholderPlayoffs[semaine.nom?.toLowerCase().trim() ?? '']?.titre}
          </div>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 1.5, margin: 0 }}>
            {infosPlaceholderPlayoffs[semaine.nom?.toLowerCase().trim() ?? '']?.texte}
          </p>
        </div>
      )}

      <div>
        {estSemainePlayoffsVide ? null : semaineOuverte ? (
          creneaux.map((creneau) => (
            <div key={creneau.coupEnvoi}>
              <WeekGroupHeader
                coupEnvoi={creneau.coupEnvoi}
                nombreMatchs={creneau.matchs.length}
                estActif={creneau.estActif}
                estVerrouille={creneau.estVerrouille}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {creneau.matchs.map((match) => {
                  const monPronostic = mesPronosticsMap.get(match.id)
                  const verrouille = match.statut !== 'a_venir' || new Date() >= new Date(match.coup_envoi)
                  const termine = match.statut === 'termine'
                  const [codeG, codeD] = orienter(match.equipe_a, match.equipe_b)
                  const [scoreG, scoreD] = orienter(match.score_a, match.score_b)
                  const [directG, directD] = orienter(match.score_a_direct, match.score_b_direct)
                  const choix = infosParMatch.get(String(match.id))
                  const [pointsG, pointsD] = pointsDuMatch(match.id)
                  return (
                    <MatchLine
                      key={match.id}
                      matchId={match.id}
                      team1={{ code: codeG, name: NOMS_EQUIPES[codeG] ?? codeG }}
                      team2={{ code: codeD, name: NOMS_EQUIPES[codeD] ?? codeD }}
                      score1={scoreG}
                      score2={scoreD}
                      selectedTeam={monPronostic?.equipe_choisie ?? null}
                      locked={verrouille}
                      finished={termine}
                      equipeGagnante={match.equipe_gagnante}
                      scoreDirectA={directG}
                      scoreDirectB={directD}
                      quartTemps={match.quart_temps}
                      tempsRestant={match.temps_restant}
                      {...proprietesInfos(choix?.infos ?? null, codeG, codeD, match.equipe_b)}
                      infosAvantMatch={choix?.figees ?? false}
                      bilan1={bilanParEquipe[codeG] ?? null}
                      bilan2={bilanParEquipe[codeD] ?? null}
                      forme1={calculerForme(matchsJoues, codeG, match.coup_envoi)}
                      forme2={calculerForme(matchsJoues, codeD, match.coup_envoi)}
                      points1={pointsG}
                      points2={pointsD}
                    />
                  )
                })}
              </div>
            </div>
          ))
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            {(matchs ?? []).map((match) => {
              const [codeG, codeD] = orienter(match.equipe_a, match.equipe_b)
              const [scoreG, scoreD] = orienter(match.score_a, match.score_b)
              const [pointsG, pointsD] = pointsDuMatch(match.id)
              return (
                <MatchLine
                  key={match.id}
                  matchId={match.id}
                  team1={{ code: codeG, name: NOMS_EQUIPES[codeG] ?? codeG }}
                  team2={{ code: codeD, name: NOMS_EQUIPES[codeD] ?? codeD }}
                  score1={scoreG}
                  score2={scoreD}
                  points1={pointsG}
                  points2={pointsD}
                  selectedTeam={null}
                  locked={false}
                  finished={false}
                  equipeGagnante={null}
                  ouvert={false}
                  {...proprietesInfos(infosDuJour(codeG, codeD), codeG, codeD, match.equipe_b)}
                  bilan1={bilanParEquipe[codeG] ?? null}
                  bilan2={bilanParEquipe[codeD] ?? null}
                  forme1={calculerForme(matchsJoues, codeG, match.coup_envoi)}
                  forme2={calculerForme(matchsJoues, codeD, match.coup_envoi)}
                />
              )
            })}
          </div>
        )}
      </div>
      </div>
    </div>
  )
}