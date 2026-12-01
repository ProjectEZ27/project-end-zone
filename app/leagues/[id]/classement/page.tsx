import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { calculerClassementSaison, calculerClassementSemaine, calculerHistoriqueSemaines } from '@/lib/scoring'
import { trouverSemaineReference, calculerDeltas, type SemaineReference } from '@/lib/mouvements'
import { lireBloques, masquerLignes, masquerProfils } from '@/lib/blocages'
import LeagueSubNav from '@/components/LeagueSubNav'
import UserAvatar from '@/components/UserAvatar'
import TeamStripe, { largeurBandes } from '@/components/TeamStripe'
import MouvementFleche from '@/components/MouvementFleche'
import { TbChevronRight } from 'react-icons/tb'

const TAILLE_PAGE = 50
const HAUTEUR_LIGNE = 67

export default async function ClassementLigue({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ mode?: string; semaine?: string; page?: string }>
}) {
  const { id } = await params
  const { mode, semaine: semaineParam, page: pageParam } = await searchParams
  const vueSemaine = mode === 'semaine'
  const vueHistorique = mode === 'historique'
  const pageActuelle = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Infos de la ligue, sans ses codes d'invitation (protégés côté base)
  const { data: league, error } = await supabase.rpc('ligue_infos', { p_ligue: Number(id) })

  if (error || !league) {
    notFound()
  }

  const { data: saison } = await supabase
    .from('saisons')
    .select('*')
    .eq('statut', 'en_cours')
    .single()

  if (!saison) {
    return (
      <div style={{ maxWidth: 500, margin: '80px auto', padding: 24, textAlign: 'center' }}>
        <h1>🏆 Classement — {league.nom}</h1>
        <p>Aucune saison en cours pour le moment.</p>
      </div>
    )
  }

  const { data: adhesions } = await supabase
    .from('adhesions')
    .select('utilisateur_id')
    .eq('ligue_id', id)
    .eq('saison_id', saison.id)
    .eq('statut', 'actif')

  const membresIds = new Set((adhesions ?? []).map((a) => a.utilisateur_id))

  const { data: semaines } = await supabase
    .from('semaines')
    .select('id, nom, statut')
    .eq('saison_id', saison.id)
    .order('id', { ascending: true })

  // On ignore le champ "statut" des semaines (jamais mis à jour côté base) et on
  // détermine l'état réel de chaque semaine à partir des vrais matchs.
  const semaineIds = (semaines ?? []).map((s) => s.id)
  const { data: matchsToutesSemaines } = semaineIds.length > 0
    ? await supabase.from('matchs').select('semaine_id, statut, coup_envoi').in('semaine_id', semaineIds)
    : { data: [] as any[] }

  const maintenant = new Date()
  const etatParSemaine = new Map<number, 'cloturee' | 'en_cours' | 'a_venir'>()
  for (const s of semaines ?? []) {
    const matchsDeCetteSemaine = (matchsToutesSemaines ?? []).filter((m) => m.semaine_id === s.id)
    if (matchsDeCetteSemaine.length === 0) {
      etatParSemaine.set(s.id, 'a_venir')
      continue
    }
    const tousTermines = matchsDeCetteSemaine.every((m) => m.statut === 'termine')
    const auMoinsUnCommence = matchsDeCetteSemaine.some((m) => new Date(m.coup_envoi) <= maintenant)
    if (tousTermines) etatParSemaine.set(s.id, 'cloturee')
    else if (auMoinsUnCommence) etatParSemaine.set(s.id, 'en_cours')
    else etatParSemaine.set(s.id, 'a_venir')
  }

  let semaineActive: { id: number; nom: string } | null = null
  if (vueSemaine && semaines && semaines.length > 0) {
    if (semaineParam) {
      semaineActive = semaines.find((s) => String(s.id) === semaineParam) ?? null
    }
    if (!semaineActive) {
      const semainesCommencees = semaines.filter((s) => etatParSemaine.get(s.id) !== 'a_venir')
      semaineActive = semainesCommencees.length > 0
        ? semainesCommencees[semainesCommencees.length - 1]
        : semaines[0]
    }
  }

  let lignes: { utilisateur_id: string; pseudo: string; score: number }[] = []
  let historique: { semaines: { id: number; nom: string }[]; lignes: { utilisateur_id: string; pseudo: string; scores: number[] }[] } | null = null
  let deltas = new Map<string, number>()
  let semaineRef: SemaineReference | null = null

  if (vueHistorique) {
    historique = await calculerHistoriqueSemaines(supabase, saison.id, membresIds)
  } else if (vueSemaine && semaineActive) {
    const classementSemaine = await calculerClassementSemaine(supabase, semaineActive.id)
    lignes = classementSemaine
      .filter((j) => membresIds.has(j.utilisateur_id))
      .map((j) => ({ utilisateur_id: j.utilisateur_id, pseudo: j.pseudo, score: j.score_semaine }))
  } else {
    const classementComplet = await calculerClassementSaison(supabase, saison.id)
    lignes = classementComplet
      .filter((j) => membresIds.has(j.utilisateur_id))
      .map((j) => ({ utilisateur_id: j.utilisateur_id, pseudo: j.pseudo, score: j.score_saison }))

    // Flèches : places gagnées ou perdues dans la ligue depuis le début de la semaine en cours
    semaineRef = await trouverSemaineReference(supabase, saison.id)
    if (semaineRef) {
      const avantComplet = await calculerClassementSaison(supabase, saison.id, { avantSemaineId: semaineRef.id })
      deltas = calculerDeltas(
        lignes.map((j) => j.utilisateur_id),
        avantComplet.filter((j) => membresIds.has(j.utilisateur_id)).map((j) => j.utilisateur_id)
      )
    }
  }

  // Joueurs bloqués : pseudo et photo masqués pour celui qui regarde
  const bloques = await lireBloques(user.id)
  lignes = masquerLignes(bloques, lignes)
  if (historique) historique = { ...historique, lignes: masquerLignes(bloques, historique.lignes) }

  // Animation du mardi : seulement si la semaine est complète et si le joueur n'a pas désactivé les animations
  const { data: monProfil } = await supabase
    .from('profiles')
    .select('intro_animation')
    .eq('id', user.id)
    .maybeSingle()
  const animationsActives = monProfil?.intro_animation !== false
  const animer = !!semaineRef?.terminee && animationsActives
  const cleAnimation = `pez-mvt-${user.id}-ligue-${id}-${semaineRef?.id ?? 0}`

  const idsPourAvatars = lignes.map((j) => j.utilisateur_id)
  const { data: profils } = idsPourAvatars.length > 0
    ? await supabase.from('profiles').select('id, avatar_id, photo_chemin, equipe_favorite').in('id', idsPourAvatars)
    : { data: [] as any[] }
  const avatarMap = new Map((profils ?? []).map((p) => [p.id, p.avatar_id ?? 1]))
  const photoMap = new Map(masquerProfils(bloques, profils).map((p) => [p.id, p.photo_chemin ?? null]))
  const equipeMap = new Map((profils ?? []).map((p) => [p.id, p.equipe_favorite ?? null]))

  const totalPages = Math.max(1, Math.ceil(lignes.length / TAILLE_PAGE))
  const pageCorrigee = Math.min(pageActuelle, totalPages)
  const debutPage = (pageCorrigee - 1) * TAILLE_PAGE
  const lignesPage = lignes.slice(debutPage, debutPage + TAILLE_PAGE)

  const construireUrlPage = (p: number) => {
    const params = new URLSearchParams()
    if (mode) params.set('mode', mode)
    if (semaineParam) params.set('semaine', semaineParam)
    params.set('page', String(p))
    return `/leagues/${id}/classement?${params.toString()}`
  }

  const boutonStyle = (actif: boolean) => ({
    padding: '6px 14px',
    borderRadius: 6,
    textDecoration: 'none',
    color: 'white',
    backgroundColor: actif ? '#C8352E' : '#16233F',
  })

  const styleBordure = (rang: number) => {
    if (rang === 1) return '#EF9F27'
    if (rang === 2) return '#B9C1CC'
    if (rang === 3) return '#B5651D'
    return '#33415a'
  }
  const styleChiffre = (rang: number) => {
    if (rang === 1) return '#EF9F27'
    if (rang === 2) return '#B9C1CC'
    if (rang === 3) return '#CD8B5C'
    return '#7a8aa5'
  }

  const LigneJoueur = ({ joueur, rang, moi }: { joueur: typeof lignes[number]; rang: number; moi: boolean }) => {
    const equipe = equipeMap.get(joueur.utilisateur_id) ?? null
    const paddingDroite = equipe ? largeurBandes(HAUTEUR_LIGNE) + 8 : 12
    const delta = deltas.get(joueur.utilisateur_id) ?? 0
    return (
      <Link
        href={`/joueur/${joueur.utilisateur_id}`}
        prefetch={false}
        style={{
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
          height: HAUTEUR_LIGNE,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: moi ? '#22160e' : '#16233F',
          border: `1px solid ${moi ? '#C8352E' : styleBordure(rang)}`,
          borderRadius: 10,
          padding: `0 ${paddingDroite}px 0 12px`,
          textDecoration: 'none',
          color: 'white',
        }}
      >
        <TeamStripe team={equipe} rowHeight={HAUTEUR_LIGNE} />
        <span style={{ fontSize: 13, fontWeight: 700, color: moi ? '#E8544C' : styleChiffre(rang), width: 20 }}>
          {rang}
        </span>
        <UserAvatar avatarId={avatarMap.get(joueur.utilisateur_id) ?? 1} size={45} photoChemin={photoMap.get(joueur.utilisateur_id) ?? null} />
        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
          <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {joueur.pseudo} {moi && <span style={{ color: '#E8544C', fontSize: 10, fontWeight: 700 }}>(TOI)</span>}
          </div>
          <div style={{ fontSize: 10, color: '#9fb0c9' }}>{joueur.score} pts</div>
        </div>
        {delta !== 0 && (
          <MouvementFleche delta={delta} moi={moi} cleAnimation={cleAnimation} animer={animer} />
        )}
        <TbChevronRight size={16} color={moi ? '#E8544C' : '#7a8aa5'} />
      </Link>
    )
  }

  return (
    <div style={{ position: 'relative', minHeight: '100dvh' }}>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        
        backgroundImage: 'url(/fonds/Fond-Ligue.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'left center',
        backgroundRepeat: 'no-repeat',
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(11,18,32,0.72) 0%, rgba(11,18,32,0.92) 100%)',
        }} />
      </div>
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '40px 24px 100px', textAlign: 'center', color: 'white' }}>
<LeagueSubNav ligueId={id} ligueNom={league.nom} actif="classement" estCommissaire={league.commissaire_id === user.id} />
      <p>Saison {saison.nom}</p>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        <Link href={`/leagues/${id}/classement?mode=saison`} style={boutonStyle(!vueSemaine && !vueHistorique)}>
          Saison
        </Link>
        <Link href={`/leagues/${id}/classement?mode=semaine`} style={boutonStyle(vueSemaine)}>
          Semaine
        </Link>
        <Link href={`/leagues/${id}/classement?mode=historique`} style={boutonStyle(vueHistorique)}>
          Historique
        </Link>
      </div>

      {vueSemaine && semaines && semaines.length > 0 && (
        <form method="GET" style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'center' }}>
          <input type="hidden" name="mode" value="semaine" />
          <select name="semaine" defaultValue={semaineActive?.id} style={{ padding: 6 }}>
            {semaines.map((s) => {
              const etat = etatParSemaine.get(s.id)
              const suffixe = etat === 'en_cours' ? ' (en cours)' : etat === 'cloturee' ? '' : ' (à venir)'
              return (
                <option key={s.id} value={s.id}>
                  {s.nom}{suffixe}
                </option>
              )
            })}
          </select>
          <button type="submit" style={{ padding: '6px 12px' }}>Voir</button>
        </form>
      )}

      {vueHistorique ? (
        !historique || historique.semaines.length === 0 ? (
          <p style={{ marginTop: 24 }}>Aucune semaine clôturée pour le moment.</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ccc' }}>
                  <th style={{ padding: 8, textAlign: 'left', position: 'sticky', left: 0, backgroundColor: '#0d1420' }}>Joueur</th>
                  {historique.semaines.map((s) => (
                    <th key={s.id} style={{ padding: '8px 6px', textAlign: 'right', whiteSpace: 'nowrap', fontSize: 12 }}>
                      {s.nom.replace('Week ', 'S')}
                    </th>
                  ))}
                  <th style={{ padding: 8, textAlign: 'right', fontWeight: 'bold' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {historique.lignes.map((joueur) => (
                  <tr key={joueur.utilisateur_id} style={{ borderBottom: '1px solid #eee', fontWeight: joueur.utilisateur_id === user.id ? 'bold' : 'normal' }}>
                    <td style={{ padding: 8, textAlign: 'left', position: 'sticky', left: 0, backgroundColor: '#0d1420' }}>{joueur.pseudo}</td>
                    {joueur.scores.map((score, i) => (
                      <td key={i} style={{ padding: '8px 6px', textAlign: 'right' }}>{score}</td>
                    ))}
                    <td style={{ padding: 8, textAlign: 'right', fontWeight: 'bold' }}>
                      {joueur.scores.reduce((a, b) => a + b, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : lignes.length === 0 ? (
        <p style={{ marginTop: 24 }}>Aucun résultat pour le moment.</p>
      ) : (
        <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 24 }}>
          {lignesPage.map((joueur, index) => {
            const rangReel = debutPage + index + 1
            return (
              <LigneJoueur
                key={joueur.utilisateur_id}
                joueur={joueur}
                rang={rangReel}
                moi={joueur.utilisateur_id === user.id}
              />
            )
          })}
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={construireUrlPage(p)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  textDecoration: 'none',
                  color: 'white',
                  backgroundColor: p === pageCorrigee ? '#C8352E' : '#16233F',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
        </>
      )}
      </div>
    </div>
  )
}