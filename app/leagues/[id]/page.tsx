import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { acceptMembership, rejectMembership } from './actions'
import EnTeteLigue from '@/components/EnTeteLigue'
import LeagueSubNav from '@/components/LeagueSubNav'
import ShareLeagueBox from '@/components/ShareLeagueBox'
import {
  TbUsers,
  TbHistory,
  TbSettings,
  TbCrown,
  TbCheck,
  TbX,
  TbChevronRight,
} from 'react-icons/tb'
import { lireBloques, masquerProfils } from '@/lib/blocages'
import MenuModeration from '@/components/MenuModeration'

export default async function LeagueDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params
  const { error: errorMessage } = await searchParams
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

  const estCommissaire = league.commissaire_id === user.id
  // Ligue ouverte (région, sponsor) : pas de code d'invitation à partager, pas de limite de joueurs affichée
  const ouverte = league.type === 'ouverte'

  // Toutes ces lectures sont indépendantes : on les lance en même temps au lieu d'attendre chacune
  const [
    { data: codes },
    photoAttenteRes,
    monAdhesionRes,
    adhesionsDataRes,
    { data: adhesionsMembres },
  ] = await Promise.all([
    // Codes de partage : la base ne les donne qu'aux membres actifs (et le code de secours au commissaire)
    supabase.rpc('codes_ligue', { p_ligue: Number(id) }),
    // Photo de ligue en attente de validation (visible seulement par la commissaire)
    estCommissaire
      ? supabase.from('photos_perso').select('id').eq('type', 'ligue').eq('cible', id).eq('statut', 'en_attente').limit(1)
      : Promise.resolve({ data: [] as { id: number }[] }),
    estCommissaire
      ? Promise.resolve({ data: null })
      : supabase.from('adhesions').select('statut').eq('ligue_id', id).eq('utilisateur_id', user.id).eq('statut', 'actif').maybeSingle(),
    estCommissaire
      ? supabase.from('adhesions').select('id, utilisateur_id').eq('ligue_id', id).eq('statut', 'en_attente')
      : Promise.resolve({ data: [] as { id: number; utilisateur_id: string }[] }),
    supabase.from('adhesions').select('utilisateur_id').eq('ligue_id', id).eq('statut', 'actif'),
  ])

  const codeInvitation: string = codes?.[0]?.code_invitation ?? ''
  const codeSecours: string | undefined = codes?.[0]?.code_secours ?? undefined
  const photoEnAttente = (photoAttenteRes.data ?? []).length > 0

  const estMembreActif = estCommissaire || !!monAdhesionRes.data

  const statutLabel: Record<string, { label: string; bg: string; color: string }> = {
    en_cours: { label: 'EN COURS', bg: '#0F6E56', color: '#E1F5EE' },
    a_venir: { label: 'À VENIR', bg: '#854F0B', color: '#FAEEDA' },
    terminee: { label: 'TERMINÉE', bg: '#5F5E5A', color: '#F1EFE8' },
  }
  const badgeStatut = statutLabel[league.statut] ?? { label: league.statut, bg: '#33415a', color: 'white' }

  const membreIdsLigue = Array.from(new Set([
    league.commissaire_id,
    ...(adhesionsMembres ?? []).map((a) => a.utilisateur_id),
  ]))

  // Pseudos des demandes d'adhésion
  const adhesionsData = adhesionsDataRes.data ?? []
  // Joueurs bloqués : pseudo masqué pour celui qui regarde
  const bloques = await lireBloques(user.id)

  const profilesDemandes = adhesionsData.length > 0
    ? (await supabase.from('profiles').select('id, pseudo').in('id', adhesionsData.map((a) => a.utilisateur_id))).data ?? []
    : []

  const demandes: any[] = adhesionsData.map((a) => ({
    ...a,
    pseudo: masquerProfils(bloques, profilesDemandes).find((p) => p.id === a.utilisateur_id)?.pseudo ?? 'Joueur inconnu',
  }))

  // Les autres pages de la ligue
  const nbJoueurs = membreIdsLigue.length
  const rubriques = [
    { href: `/leagues/${id}/membres`, label: 'Membres', detail: `${nbJoueurs} joueur${nbJoueurs > 1 ? 's' : ''}`, Icon: TbUsers },
    { href: `/leagues/${id}/historique`, label: 'Historique', detail: '', Icon: TbHistory },
  ]
  if (estCommissaire) {
    rubriques.push({ href: `/leagues/${id}/parametres`, label: 'Paramètres', detail: '', Icon: TbSettings })
  }

  return (
    <>
    {/* « Signaler cette ligue » : pas pour son commissaire, ni pour les ligues ouvertes et les régions */}
    {!estCommissaire && !ouverte && <MenuModeration cible="ligue" id={id} nom={league.nom} />}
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

      <div style={{ maxWidth: 500, margin: '0 auto', padding: '40px 24px 100px', textAlign: 'center', color: 'white' }}>
        {errorMessage && (
          <p style={{ color: '#e05252', marginBottom: 12 }}>⚠️ {errorMessage}</p>
        )}

        {estMembreActif && (
          <LeagueSubNav ligueId={id} ligueNom={league.nom} actif="ligue" estCommissaire={estCommissaire} />
        )}

        <EnTeteLigue
          ligueId={id}
          nom={league.nom}
          logoId={league.logo_id ?? 1}
          estCommissaire={estCommissaire}
          photoChemin={league.photo_chemin ?? null}
          photoEnAttente={photoEnAttente}
        />
        <p style={{ fontSize: 13, color: '#9fb0c9', marginTop: 4 }}>
          {ouverte ? 'Ligue ouverte' : `${league.taille_max} joueurs max`}{' '}
          <span style={{ margin: '0 4px' }}>·</span>
          Statut :{' '}
          <span style={{
            display: 'inline-block',
            background: badgeStatut.bg,
            color: badgeStatut.color,
            fontSize: 11,
            fontWeight: 600,
            padding: '2px 10px',
            borderRadius: 20,
            marginLeft: 4,
          }}>
            {badgeStatut.label}
          </span>
        </p>

        {estCommissaire && demandes.length > 0 && (
          <div style={{ marginTop: 20, background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: 16, textAlign: 'left' }}>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>Demandes en attente ({demandes.length})</p>
            {demandes.map((demande) => (
              <div key={demande.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <span>{demande.pseudo}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <form action={acceptMembership}>
                    <input type="hidden" name="adhesion_id" value={demande.id} />
                    <button type="submit" style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 4, background: '#0F6E56', border: 'none', borderRadius: 6, color: 'white' }}>
                      <TbCheck size={14} /> Accepter
                    </button>
                  </form>
                  <form action={rejectMembership}>
                    <input type="hidden" name="adhesion_id" value={demande.id} />
                    <button type="submit" style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 4, background: '#791F1F', border: 'none', borderRadius: 6, color: 'white' }}>
                      <TbX size={14} /> Refuser
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
        {estCommissaire && !ouverte && (
          <div style={{ marginTop: 20, background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: 16 }}>
            <TbCrown size={20} color="#EF9F27" style={{ display: 'block', margin: '0 auto 6px' }} />
            <div style={{ fontSize: 14, fontWeight: 600 }}>Bienvenue dans la ligue</div>
            <div style={{ fontSize: 11, color: '#7fa8e0', marginBottom: 12 }}>Tu es le commissaire de cette ligue</div>

            <ShareLeagueBox
              codeInvitation={codeInvitation}
              codeSecours={codeSecours}
              leagueName={league.nom}
            />
          </div>
        )}

        {!estCommissaire && estMembreActif && !ouverte && (
          <div style={{ marginTop: 20, background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: 16 }}>
            <ShareLeagueBox
              codeInvitation={codeInvitation}
              leagueName={league.nom}
            />
          </div>
        )}


        <div style={{ marginTop: 20, textAlign: 'left' }}>
          {rubriques.map(({ href, label, detail, Icon }) => (
            <Link
              key={href}
              href={href}
              style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: '12px 14px', textDecoration: 'none', color: 'white' }}
            >
              <Icon size={20} color="#9fb0c9" />
              <span style={{ flex: 1, fontSize: 14 }}>
                {label}
                {detail && <span style={{ display: 'block', fontSize: 11, color: '#9fb0c9' }}>{detail}</span>}
              </span>
              <TbChevronRight size={18} color="#9fb0c9" />
            </Link>
          ))}
        </div>
      </div>
    </div>
    </>
  )
}