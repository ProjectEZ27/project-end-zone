import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ADMIN_ID } from '@/lib/admin'
import UserAvatar from '@/components/UserAvatar'
import { TbTargetArrow, TbTrendingUp, TbBallAmericanFootball, TbCalendarCheck, TbTrophy, TbCalendar, TbClock } from 'react-icons/tb'
import { calculerClassementSaison } from '@/lib/scoring'
import { getCouleurAccent } from '@/lib/teamColors'
import { estMatchNul } from '@/lib/matchNul'
import SloganIntro from '@/components/SloganIntro'
import MenuModeration from '@/components/MenuModeration'
import BoutonDebloquer from '@/components/BoutonDebloquer'
import { lireBloques } from '@/lib/blocages'
import { PHOTO_BLOQUEE } from '@/lib/photos'
import { PSEUDO_BLOQUE } from '@/lib/moderation'
import CarteEquipeFavorite, { couleurEquipeProfil } from '@/components/CarteEquipeFavorite'

export default async function PublicProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [profileResult, saisonResult, prochainMatchResult, userResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', id).single(),
    supabase.from('saisons').select('*').eq('statut', 'en_cours').single(),
    supabase.from('matchs').select('coup_envoi, semaine_id').neq('statut', 'termine').order('coup_envoi', { ascending: true }).limit(1).maybeSingle(),
    supabase.auth.getUser(),
  ])
  const profile = profileResult.data
  const saison = saisonResult.data
  const prochainMatchData = prochainMatchResult.data
  const visiteur = userResult.data.user

  if (!profile) {
    notFound()
  }

  // Joueur bloqué : on n'affiche ni son pseudo, ni sa photo, ni son profil
  if (visiteur && visiteur.id !== id && (await lireBloques(visiteur.id)).has(id)) {
    return (
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '56px 24px 100px', textAlign: 'center', color: 'white' }}>
        <MenuModeration cible="joueur" id={id} nom={PSEUDO_BLOQUE} bloque />
        <UserAvatar avatarId={1} size={110} photoChemin={PHOTO_BLOQUEE} />
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: '12px 0 6px' }}>{PSEUDO_BLOQUE}</h1>
        <p style={{ fontSize: 13, color: '#9fb0c9', marginBottom: 22 }}>Son pseudo et sa photo sont masqués pour toi.</p>
        <BoutonDebloquer id={id} />
      </div>
    )
  }

  // Réglage « Animation d'arrivée sur les profils » du joueur connecté (activé par défaut)
  let animationActive = true
  if (visiteur) {
    const { data: monProfil } = await supabase
      .from('profiles')
      .select('intro_animation')
      .eq('id', visiteur.id)
      .single()
    animationActive = monProfil?.intro_animation ?? true
  }

  let semaineActuelleData: { id: number; nom: string } | null = null
  if (prochainMatchData) {
    const { data } = await supabase.from('semaines').select('id, nom').eq('id', prochainMatchData.semaine_id).single()
    semaineActuelleData = data
  } else {
    const { data } = await supabase.from('semaines').select('id, nom').order('id', { ascending: false }).limit(1).single()
    semaineActuelleData = data
  }

  let totalPronostics = 0
  let totalCorrects = 0
  let meilleureSemaine = 0
  let semainesParfaites = 0
  const resultatsParSemaine: { nom: string; corrects: number; total: number }[] = []

  if (saison) {
    const { data: semaines } = await supabase
      .from('semaines')
      .select('*')
      .eq('saison_id', saison.id)
      .order('id', { ascending: true })

    if (semaines && semaines.length > 0) {
      const semaineIds = semaines.map((s) => s.id)

      const { data: matchs } = await supabase
        .from('matchs')
        .select('*')
        .in('semaine_id', semaineIds)

      if (matchs && matchs.length > 0) {
        const matchIds = matchs.map((m) => m.id)

        const { data: pronostics } = await supabase
          .from('pronostics')
          .select('*')
          .eq('utilisateur_id', id)
          .in('match_id', matchIds)

        if (pronostics) {
          const matchMap = new Map(matchs.map((m) => [m.id, m]))

          totalPronostics = pronostics.filter((p) => {
            const match = matchMap.get(p.match_id)
            return match && match.statut === 'termine' && !estMatchNul(match)
          }).length

          totalCorrects = pronostics.filter((p) => {
            const match = matchMap.get(p.match_id)
            return match && match.statut === 'termine' && p.equipe_choisie === match.equipe_gagnante
          }).length

          for (const semaine of semaines) {
            const matchsDeLaSemaine = matchs.filter((m) => m.semaine_id === semaine.id)
            const matchsTermines = matchsDeLaSemaine.filter((m) => m.statut === 'termine')
            if (matchsTermines.length === matchsDeLaSemaine.length && matchsDeLaSemaine.length > 0) {
              // Les matchs nuls ne comptent pas dans la semaine
              const matchsComptes = matchsDeLaSemaine.filter((m) => !estMatchNul(m))
              if (matchsComptes.length === 0) continue

              const mesPronosSemaine = pronostics.filter((p) =>
                matchsComptes.some((m) => m.id === p.match_id)
              )
              const corrects = mesPronosSemaine.filter((p) => {
                const match = matchMap.get(p.match_id)
                return match && p.equipe_choisie === match.equipe_gagnante
              }).length

              if (corrects > meilleureSemaine) meilleureSemaine = corrects
              if (corrects === matchsComptes.length) semainesParfaites++

              resultatsParSemaine.push({ nom: semaine.nom, corrects, total: matchsComptes.length })
            }
          }
        }
      }
    }
  }

  const tauxReussite = totalPronostics > 0 ? Math.round((totalCorrects / totalPronostics) * 100) : 0

  let monRang: number | null = null
  let totalJoueursClassement = 0
  let mesPoints = 0
  if (saison) {
    const classementSaison = await calculerClassementSaison(supabase, saison.id)
    const monIndex = classementSaison.findIndex((j) => j.utilisateur_id === id)
    monRang = monIndex >= 0 ? monIndex + 1 : null
    totalJoueursClassement = classementSaison.length
    mesPoints = monIndex >= 0 ? classementSaison[monIndex].score_saison : 0
  }

  let matchsAPronostiquer = 0
  if (semaineActuelleData) {
    const { data: matchsSemaineActuelle } = await supabase
      .from('matchs')
      .select('id')
      .eq('semaine_id', semaineActuelleData.id)
      .eq('statut', 'a_venir')

    if (matchsSemaineActuelle && matchsSemaineActuelle.length > 0) {
      const idsMatchsSemaine = matchsSemaineActuelle.map((m) => m.id)
      const { data: pronosSemaineActuelle } = await supabase
        .from('pronostics')
        .select('match_id')
        .eq('utilisateur_id', id)
        .in('match_id', idsMatchsSemaine)

      const idsDejaFaits = new Set((pronosSemaineActuelle ?? []).map((p) => p.match_id))
      matchsAPronostiquer = idsMatchsSemaine.filter((mid) => !idsDejaFaits.has(mid)).length
    }
  }

  let pronosSuperBowlPreseason: string | null = null
  let pronosSuperBowlAvantPlayoffs: string | null = null
  let pronosMvp: string | null = null
  if (saison) {
    const { data: pronosSpeciaux } = await supabase
      .from('pronostics_speciaux')
      .select('type, choix')
      .eq('utilisateur_id', id)
      .eq('saison_id', saison.id)

    pronosSuperBowlPreseason = pronosSpeciaux?.find((p) => p.type === 'super_bowl_preseason')?.choix ?? null
    pronosSuperBowlAvantPlayoffs = pronosSpeciaux?.find((p) => p.type === 'super_bowl_avant_playoffs')?.choix ?? null
    pronosMvp = pronosSpeciaux?.find((p) => p.type === 'mvp')?.choix ?? null
  }

  const stats = [
    { icon: <TbTargetArrow size={18} />, valeur: `${tauxReussite}%`, label: 'Taux de réussite' },
    { icon: <TbTrendingUp size={18} />, valeur: meilleureSemaine, label: 'Meilleure semaine' },
    { icon: <TbBallAmericanFootball size={18} />, valeur: totalPronostics, label: 'Pronostics faits' },
    { icon: <TbCalendarCheck size={18} />, valeur: semainesParfaites, label: 'Semaines parfaites' },
  ]

  const formatDateProchainMatch = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Paris' })
  }

  const accentColor = profile.equipe_favorite ? getCouleurAccent(profile.equipe_favorite) : '#C8352E'

  return (
    <>
    {/* Les trois points : signaler ou bloquer (jamais sur sa propre fiche). Placés hors du cadre de la page,
        pour s'aligner avec le bouton retour. */}
    {visiteur && visiteur.id !== profile.id && <MenuModeration cible="joueur" id={profile.id} nom={profile.pseudo} />}
    <div style={{ position: 'relative', minHeight: '100dvh' }}>

      {/* Explosion du slogan à l'arrivée (rejouée à chaque profil visité) */}
      <SloganIntro key={profile.id} team={profile.equipe_favorite ?? null} enabled={animationActive} />

      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        
backgroundImage: profile.equipe_favorite
  ? `url(/fond-profils/Profil_${profile.equipe_favorite}.webp)`
  : 'url(/fonds/Fond-Profil.webp)',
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
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '24px 24px 100px', textAlign: 'center', color: 'white' }}>
        <span style={{ display: 'inline-flex', lineHeight: 0, borderRadius: '50%', border: `3px solid ${couleurEquipeProfil(profile.equipe_favorite ?? null)}` }}>
          <UserAvatar avatarId={profile.avatar_id ?? 1} size={110} userName={profile.pseudo} photoChemin={profile.photo_chemin ?? null} />
        </span>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>{profile.pseudo}</h1>

        {profile.equipe_favorite && (
          <div style={{ marginTop: 14 }}>
            <CarteEquipeFavorite equipe={profile.equipe_favorite} titre="Son équipe" />
          </div>
        )}

        {visiteur?.id === ADMIN_ID && visiteur.id !== profile.id && (
          <Link href={`/palmares/${profile.id}`} style={{ display: 'block', marginTop: 16, padding: 12, background: 'rgba(224,178,58,0.08)', border: '1px dashed #e0b23a', borderRadius: 12, textDecoration: 'none', color: '#fff', textAlign: 'left' }}>
            <div style={{ fontSize: 10, letterSpacing: 1, color: '#e0b23a', fontWeight: 800 }}>TEST · VISIBLE PAR TOI SEUL</div>
            <div style={{ fontSize: 14, fontWeight: 800, marginTop: 2 }}>Voir son palmarès →</div>
          </Link>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 24 }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              background: '#16233F',
              border: '0.5px solid #33415a',
              borderRadius: 12,
              padding: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              position: 'relative',
              overflow: 'hidden',
              textAlign: 'left',
            }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%',
                background: '#2a1418', color: accentColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700 }}>{s.valeur}</div>
                <div style={{ fontSize: 10, color: '#9fb0c9' }}>{s.label}</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: accentColor }} />
            </div>
          ))}
        </div>

        {(pronosSuperBowlPreseason || pronosMvp) && (
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#f5b43c' }}>Pronostics de la saison</span>
            </div>

            {pronosSuperBowlAvantPlayoffs ? (
              <div style={{ background: '#16233F', borderRadius: 10, borderBottom: `2px solid ${accentColor}`, marginBottom: 10, overflow: 'hidden' }}>
                <div style={{ padding: '10px 12px 0', color: '#7a8aa5', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  🏆 Vainqueur du Super Bowl
                </div>
                <div style={{ display: 'flex' }}>
                  <div style={{ flex: 1, padding: '8px 12px 12px' }}>
                    <div style={{ color: '#5f6a80', fontSize: 9, marginBottom: 3 }}>Avant la Week 1</div>
                    <div style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>{pronosSuperBowlPreseason}</div>
                  </div>
                  <div style={{ width: 1, background: 'rgba(255,255,255,0.08)' }} />
                  <div style={{ flex: 1, padding: '8px 12px 12px' }}>
                    <div style={{ color: '#5f6a80', fontSize: 9, marginBottom: 3 }}>Avant le Wild Card</div>
                    <div style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>{pronosSuperBowlAvantPlayoffs}</div>
                  </div>
                </div>
              </div>
            ) : pronosSuperBowlPreseason ? (
              <div style={{ display: 'grid', gridTemplateColumns: pronosMvp ? '1fr 1fr' : '1fr', gap: 10, marginBottom: pronosMvp ? 10 : 0 }}>
                <div style={{ background: '#16233F', borderRadius: 10, padding: '14px 12px', borderBottom: `2px solid ${accentColor}` }}>
                  <div style={{ color: '#7a8aa5', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>🏆 Super Bowl</div>
                  <div style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>{pronosSuperBowlPreseason}</div>
                </div>
                {pronosMvp && (
                  <div style={{ background: '#16233F', borderRadius: 10, padding: '14px 12px', borderBottom: `2px solid ${accentColor}` }}>
                    <div style={{ color: '#7a8aa5', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>⭐ MVP</div>
                    <div style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>{pronosMvp}</div>
                  </div>
                )}
              </div>
            ) : pronosMvp ? (
              <div style={{ background: '#16233F', borderRadius: 10, padding: '14px 12px', borderBottom: `2px solid ${accentColor}` }}>
                <div style={{ color: '#7a8aa5', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>⭐ MVP</div>
                <div style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>{pronosMvp}</div>
              </div>
            ) : null}

            {pronosSuperBowlAvantPlayoffs && pronosMvp && (
              <div style={{ background: '#16233F', borderRadius: 10, padding: '14px 12px', borderBottom: `2px solid ${accentColor}` }}>
                <div style={{ color: '#7a8aa5', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>⭐ MVP</div>
                <div style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>{pronosMvp}</div>
              </div>
            )}
          </div>
        )}

        <div style={{ marginTop: 16, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <TbTrophy size={16} color="#EF9F27" />
            <span style={{ fontSize: 14, fontWeight: 700 }}>Sa saison {saison?.nom ?? ''}</span>
          </div>

          <div style={{ background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: 14 }}>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              <div style={{ background: '#0b1220', borderRadius: 10, padding: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 9, color: '#9fb0c9' }}>CLASSEMENT</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{monRang ? `${monRang}e` : '—'}</div>
                <div style={{ fontSize: 9, color: '#7a8aa5' }}>
                  {totalJoueursClassement > 0 ? `sur ${totalJoueursClassement} joueurs` : ''}
                </div>
              </div>
              <div style={{ background: '#0b1220', borderRadius: 10, padding: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 9, color: '#9fb0c9' }}>TOTAL POINTS</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{mesPoints} pts</div>
                <div style={{ fontSize: 9, color: '#7a8aa5' }}>cette saison</div>
              </div>
            </div>

            {resultatsParSemaine.length > 0 && (
              <>
                <div style={{ fontSize: 11, color: '#9fb0c9', marginBottom: 8 }}>
                  Évolution de son pourcentage de réussite
                </div>
                {(() => {
                  const pourcentages = resultatsParSemaine.map((r) => r.total > 0 ? (r.corrects / r.total) * 100 : 0)
                  const minReel = Math.min(...pourcentages)
                  const maxReel = Math.max(...pourcentages)

                  let axisMin = Math.max(0, Math.floor((minReel - 10) / 10) * 10)
                  let axisMax = Math.min(100, Math.ceil((maxReel + 10) / 10) * 10)
                  if (axisMax - axisMin < 20) {
                    axisMin = Math.max(0, axisMin - 10)
                    axisMax = Math.min(100, axisMax + 10)
                  }
                  const axisMid = Math.round((axisMin + axisMax) / 2)

                  const points = resultatsParSemaine.map((r, i) => {
                    const pct = r.total > 0 ? (r.corrects / r.total) * 100 : 0
                    const x = 26 + (i * (280 / Math.max(resultatsParSemaine.length - 1, 1)))
                    const y = 90 - ((pct - axisMin) / (axisMax - axisMin)) * 80
                    return { x, y }
                  })
                  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ')

                  return (
                    <svg viewBox="0 0 320 100" style={{ width: '100%', height: 'auto' }}>
                      <line x1="24" y1="10" x2="310" y2="10" stroke="#1c2942" strokeWidth="1" />
                      <line x1="24" y1="50" x2="310" y2="50" stroke="#1c2942" strokeWidth="1" />
                      <line x1="24" y1="90" x2="310" y2="90" stroke="#1c2942" strokeWidth="1" />
                      <text x="0" y="13" fontSize="7" fill="#5a6b85">{axisMax}%</text>
                      <text x="4" y="53" fontSize="7" fill="#5a6b85">{axisMid}%</text>
                      <text x="6" y="93" fontSize="7" fill="#5a6b85">{axisMin}%</text>
                      <polyline points={polyline} fill="none" stroke={accentColor} strokeWidth="2.5" />
                      {points.map((p, i) => (
                        <circle key={i} cx={p.x} cy={p.y} r={i === points.length - 1 ? 4 : 3} fill={i === points.length - 1 ? '#EF9F27' : accentColor} />
                      ))}
                    </svg>
                  )
                })()}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#5a6b85', marginTop: 2, padding: '0 24px 0 26px' }}>
                  {resultatsParSemaine.map((r, i) => (
                    <span key={i}>{r.nom.replace('Week ', 'S')}</span>
                  ))}
                </div>
              </>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 16, paddingTop: 14, borderTop: '0.5px solid #33415a' }}>
              <div style={{ textAlign: 'center' }}>
                <TbCalendar size={14} color="#7a8aa5" style={{ display: 'block', margin: '0 auto' }} />
                <div style={{ fontSize: 9, color: '#7a8aa5', marginTop: 3 }}>Semaine actuelle</div>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>{semaineActuelleData?.nom ?? '—'}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <TbClock size={14} color="#7a8aa5" style={{ display: 'block', margin: '0 auto' }} />
                <div style={{ fontSize: 9, color: '#7a8aa5', marginTop: 3 }}>Prochain match</div>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>
                  {prochainMatchData ? formatDateProchainMatch(prochainMatchData.coup_envoi) : '—'}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <TbBallAmericanFootball size={14} color="#7a8aa5" style={{ display: 'block', margin: '0 auto' }} />
                <div style={{ fontSize: 9, color: '#7a8aa5', marginTop: 3 }}>À pronostiquer</div>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>{matchsAPronostiquer} match{matchsAPronostiquer > 1 ? 's' : ''}</div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
    </>
  )
}