import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import { urlPhoto } from '@/lib/photos'
import { SEPARATEUR_MOTIFS } from '@/lib/moderation'
import {
  changerPseudoSignale,
  retirerPhotoSignalee,
  suspendreCompte,
  reactiverCompte,
  renommerLigueSignalee,
  retirerPhotoLigueSignalee,
  cloreSignalements,
} from './actions'

export const dynamic = 'force-dynamic'

type Signalement = {
  id: number
  auteur_id: string
  cible_type: 'joueur' | 'ligue'
  cible_id: string
  motif: string
  libelle: string | null
  decision: string | null
  created_at: string
}

const carte: React.CSSProperties = {
  background: '#16233F',
  border: '0.5px solid #33415a',
  borderRadius: 12,
  padding: 16,
  marginBottom: 16,
  textAlign: 'left',
}
const bouton: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: 8,
  border: 'none',
  cursor: 'pointer',
  fontWeight: 700,
  fontSize: 13,
  color: 'white',
  backgroundColor: '#33415a',
}

const dateFr = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })

export default async function AdminSignalements({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  if (user.id !== ADMIN_ID) notFound()

  const base = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { data, error } = await base
    .from('signalements')
    .select('id, auteur_id, cible_type, cible_id, motif, libelle, decision, created_at')
    .eq('statut', 'ouvert')
    .order('created_at', { ascending: true })
    .limit(500)
  const signalements = (data ?? []) as Signalement[]

  // Un seul encadré par joueur ou par ligue signalé, même s'il y a plusieurs signalements
  const groupes = new Map<string, Signalement[]>()
  for (const s of signalements) {
    const cle = `${s.cible_type}:${s.cible_id}`
    groupes.set(cle, [...(groupes.get(cle) ?? []), s])
  }

  // Comptes suspendus (pour pouvoir les réactiver)
  const suspendus: string[] = []
  for (let page = 1; page <= 20; page++) {
    const { data: lot } = await base.auth.admin.listUsers({ page, perPage: 1000 })
    const comptes = lot?.users ?? []
    for (const u of comptes) {
      const fin = (u as { banned_until?: string }).banned_until
      if (fin && new Date(fin) > new Date()) suspendus.push(u.id)
    }
    if (comptes.length < 1000) break
  }

  const idsJoueurs = Array.from(
    new Set([
      ...signalements.map((s) => s.auteur_id),
      ...signalements.filter((s) => s.cible_type === 'joueur').map((s) => s.cible_id),
      ...suspendus,
    ])
  )
  const idsLigues = signalements.filter((s) => s.cible_type === 'ligue').map((s) => Number(s.cible_id))
  const [{ data: profils }, { data: ligues }] = await Promise.all([
    idsJoueurs.length > 0
      ? base.from('profiles').select('id, pseudo, photo_chemin').in('id', idsJoueurs)
      : Promise.resolve({ data: [] as { id: string; pseudo: string; photo_chemin: string | null }[] }),
    idsLigues.length > 0
      ? base.from('ligues').select('id, nom, photo_chemin').in('id', idsLigues)
      : Promise.resolve({ data: [] as { id: number; nom: string; photo_chemin: string | null }[] }),
  ])
  const profilParId = new Map((profils ?? []).map((p) => [String(p.id), p]))
  const ligueParId = new Map((ligues ?? []).map((l) => [String(l.id), l]))

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#0b1220', color: 'white' }}>
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '56px 24px 100px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, marginBottom: 4 }}>Signalements</h1>
        <p style={{ color: '#9fb0c9', fontSize: 13, marginBottom: 8 }}>
          {groupes.size === 0 ? 'Aucun signalement à examiner.' : `${groupes.size} à examiner`}
        </p>
        <p style={{ marginBottom: 24 }}>
          <Link href="/admin/photos" style={{ color: '#7fa8e0', fontSize: 13 }}>Photos à valider →</Link>
        </p>

        {error && (
          <p role="alert" style={{ ...carte, borderColor: '#C8352E', fontSize: 13 }}>
            Impossible de lire les signalements. Le script Supabase « signaler-bloquer » a-t-il été lancé ?
          </p>
        )}
        {erreur && (
          <p role="alert" style={{ ...carte, borderColor: '#C8352E', fontSize: 13 }}>{erreur}</p>
        )}

        {Array.from(groupes.entries()).map(([cle, liste]) => {
          const { cible_type: type, cible_id: id } = liste[0]
          const joueur = type === 'joueur' ? profilParId.get(id) : undefined
          const ligue = type === 'ligue' ? ligueParId.get(id) : undefined
          const nom = joueur?.pseudo ?? ligue?.nom
          const photo = joueur?.photo_chemin ?? ligue?.photo_chemin ?? null
          const fait = liste.map((s) => s.decision).find(Boolean)
          const estSuspendu = type === 'joueur' && suspendus.includes(id)
          const ancien = liste[0].libelle

          return (
            <div key={cle} style={carte}>
              <div style={{ fontSize: 11, color: '#9fb0c9', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {type === 'joueur' ? 'Joueur' : 'Ligue'}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, margin: '2px 0', overflowWrap: 'anywhere' }}>
                {nom ?? `${ancien ?? 'Inconnu'} (supprimé)`}
              </div>
              {nom && ancien && ancien !== nom && (
                <div style={{ fontSize: 12, color: '#9fb0c9' }}>Au moment du signalement : {ancien}</div>
              )}
              {nom && (
                <Link href={type === 'joueur' ? `/joueur/${id}` : `/leagues/${id}`} style={{ color: '#7fa8e0', fontSize: 13 }}>
                  Voir la page →
                </Link>
              )}
              {photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={urlPhoto(photo)}
                  alt="Photo signalée"
                  style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: type === 'joueur' ? '50%' : 14, display: 'block', margin: '12px auto 0' }}
                />
              )}

              <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0' }}>
                {liste.map((s) => (
                  <li key={s.id} style={{ borderTop: '1px solid #33415a', padding: '8px 0', fontSize: 13 }}>
                    {s.motif.split(SEPARATEUR_MOTIFS).map((motif, i) => {
                      // « Autre raison : détails » : le motif en gras, les détails à la suite
                      const [titre, ...reste] = motif.split(' : ')
                      return (
                        <div key={i} style={{ overflowWrap: 'anywhere', marginBottom: 4 }}>
                          <strong>{titre}</strong>
                          {reste.length > 0 && <> : {reste.join(' : ')}</>}
                        </div>
                      )
                    })}
                    <div style={{ fontSize: 11, color: '#9fb0c9' }}>
                      Par {profilParId.get(s.auteur_id)?.pseudo ?? 'un joueur'} · {dateFr(s.created_at)}
                    </div>
                  </li>
                ))}
              </ul>

              {fait && <p style={{ fontSize: 13, color: '#7ddc9f', margin: '0 0 10px' }}>Déjà fait : {fait}</p>}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {joueur && (
                  <>
                    <form action={changerPseudoSignale.bind(null, id)}>
                      <button style={bouton}>Changer le pseudo</button>
                    </form>
                    {joueur.photo_chemin && (
                      <form action={retirerPhotoSignalee.bind(null, id)}>
                        <button style={bouton}>Retirer la photo</button>
                      </form>
                    )}
                    {id !== ADMIN_ID && !estSuspendu && (
                      <details>
                        <summary style={{ ...bouton, boxSizing: 'border-box', backgroundColor: '#791F1F', textAlign: 'center', listStyle: 'none' }}>
                          Suspendre le compte
                        </summary>
                        <p style={{ fontSize: 12, color: '#9fb0c9', margin: '8px 0' }}>
                          Le joueur ne pourra plus se connecter. Son pseudo sera remplacé et sa photo retirée.
                        </p>
                        <form action={suspendreCompte.bind(null, id)}>
                          <button style={{ ...bouton, backgroundColor: '#C8352E' }}>Oui, suspendre</button>
                        </form>
                      </details>
                    )}
                  </>
                )}
                {ligue && (
                  <>
                    <form action={renommerLigueSignalee.bind(null, Number(id))}>
                      <button style={bouton}>Changer le nom de la ligue</button>
                    </form>
                    {ligue.photo_chemin && (
                      <form action={retirerPhotoLigueSignalee.bind(null, Number(id))}>
                        <button style={bouton}>Retirer la photo de la ligue</button>
                      </form>
                    )}
                  </>
                )}
                <form action={cloreSignalements.bind(null, type, id)}>
                  <button style={{ ...bouton, backgroundColor: '#0F6E56' }}>
                    {fait ? 'Terminé, retirer de la liste' : 'Classer sans suite'}
                  </button>
                </form>
              </div>
            </div>
          )
        })}

        {suspendus.length > 0 && (
          <div style={{ ...carte, marginTop: 28 }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Comptes suspendus</div>
            {suspendus.map((id) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderTop: '1px solid #33415a' }}>
                <span style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{profilParId.get(id)?.pseudo ?? 'Compte sans profil'}</span>
                <form action={reactiverCompte.bind(null, id)}>
                  <button style={{ ...bouton, width: 'auto' }}>Réactiver</button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
