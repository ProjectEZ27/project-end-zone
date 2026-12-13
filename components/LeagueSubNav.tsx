import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import LeagueMenu from './LeagueMenu'
import {
  TbBallAmericanFootball,
  TbTrophy,
  TbUsers,
} from 'react-icons/tb'

export default async function LeagueSubNav({
  ligueId,
  ligueNom,
  actif,
  estCommissaire,
}: {
  ligueId: string
  ligueNom: string
  actif: 'pronostics' | 'classement' | 'ligue' | 'membres' | 'historique' | 'parametres'
  estCommissaire?: boolean
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const parId = new Map<string, { id: number | string; nom: string; logo_id?: number | null; photo_chemin?: string | null }>()
  if (user) {
    const { data: adhesions } = await supabase
      .from('adhesions')
      .select('ligues(id, nom, logo_id, photo_chemin)')
      .eq('utilisateur_id', user.id)
      .eq('statut', 'actif')

    for (const a of (adhesions ?? []) as any[]) {
      const l = Array.isArray(a.ligues) ? a.ligues[0] : a.ligues
      if (l) parId.set(String(l.id), { id: l.id, nom: l.nom, logo_id: l.logo_id, photo_chemin: l.photo_chemin })
    }
  }
  if (!parId.has(String(ligueId))) {
    parId.set(String(ligueId), { id: ligueId, nom: ligueNom })
  }
  const ligues = [...parId.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))

  // Commissaire : nombre de demandes d'adhésion en attente, affiché sur « Ma ligue »
  let demandes = 0
  if (estCommissaire) {
    const { count } = await supabase
      .from('adhesions')
      .select('id', { count: 'exact', head: true })
      .eq('ligue_id', ligueId)
      .eq('statut', 'en_attente')
    demandes = count ?? 0
  }

  // Membres, historique et paramètres sont rangés dans « Ma ligue »
  const onglet = actif === 'pronostics' || actif === 'classement' ? actif : 'ligue'

  const pastilles = [
    { key: 'pronostics', href: `/leagues/${ligueId}/pronostics`, label: 'Résultats', Icon: TbBallAmericanFootball, badge: 0 },
    { key: 'classement', href: `/leagues/${ligueId}/classement`, label: 'Classement', Icon: TbTrophy, badge: 0 },
    { key: 'ligue', href: `/leagues/${ligueId}`, label: 'Ma ligue', Icon: TbUsers, badge: demandes },
  ]

  return (
    <div style={{ marginBottom: 20 }}>
      <LeagueMenu ligueActuelleId={String(ligueId)} ligues={ligues} actif={actif} />

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
        {pastilles.map(({ key, href, label, Icon, badge }) => {
          const estActif = key === onglet
          return (
            <Link
              key={key}
              href={href}
              style={{
                position: 'relative',
                flex: 1,
                background: '#16233F',
                border: estActif ? '1px solid #C8352E' : '0.5px solid #33415a',
                borderRadius: 8,
                padding: '10px 8px',
                textAlign: 'center',
                textDecoration: 'none',
                color: 'white',
              }}
            >
              <Icon size={24} color={estActif ? '#C8352E' : '#9fb0c9'} style={{ display: 'block', margin: '0 auto' }} />
              <div style={{ fontSize: 11, marginTop: 4 }}>{label}</div>
              {badge > 0 && (
                <span
                  aria-label={`${badge} demande(s) en attente`}
                  style={{ position: 'absolute', top: 6, right: 10, minWidth: 18, height: 18, borderRadius: 9, background: '#C8352E', fontSize: 11, fontWeight: 700, lineHeight: '18px' }}
                >
                  {badge}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}