import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { TbChevronRight, TbTrash } from 'react-icons/tb'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { estSaPhoto } from '@/lib/menagePhotos'
import { changerPseudo } from '@/app/profile/actions'
import BoutonEnvoi from '@/components/BoutonEnvoi'
import SupprimerCompte from '@/components/SupprimerCompte'
import MaPhoto from '@/components/MaPhoto'
import ListeBloques from '@/components/ListeBloques'
import { lireListeBloques } from '@/lib/blocages'
import PasswordInput from '@/app/PasswordInput'
import { PSEUDO_MIN, PSEUDO_MAX } from '@/lib/pseudo'
import { changerEmail, changerMotDePasse } from '../actions'
import CadreCompte from '../CadreCompte'

const TITRES: Record<string, string> = {
  'photo': 'Ma photo ou mon avatar',
  'pseudo': 'Mon pseudo',
  'email': 'Mon adresse e-mail',
  'mot-de-passe': 'Mot de passe',
  'bloques': 'Joueurs bloqués',
  'conditions': 'Conditions et données',
  'supprimer': 'Supprimer mon compte',
}

const libelle: React.CSSProperties = { display: 'block', fontSize: 13, color: '#9fb0c9', margin: '0 0 4px' }
const champ: React.CSSProperties = { width: '100%', padding: 10, background: '#0b1220', borderRadius: 8 }
const bloc: React.CSSProperties = { marginBottom: 14 }
const bouton: React.CSSProperties = { width: '100%', padding: 11, fontSize: 14, borderRadius: 8 }
const texte: React.CSSProperties = { fontSize: 13, color: '#c9d4e5', lineHeight: 1.5, margin: '0 0 14px' }

export default async function PageCompte({
  params,
  searchParams,
}: {
  params: Promise<{ rubrique: string }>
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { rubrique } = await params
  const { error, ok } = await searchParams
  if (!Object.hasOwn(TITRES, rubrique)) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let pseudo = ''
  if (rubrique === 'pseudo') {
    const { data } = await supabase.from('profiles').select('pseudo').eq('id', user.id).single()
    pseudo = data?.pseudo ?? ''
  }

  let photo = {
    pseudo: '',
    avatarId: 1,
    photoChemin: null as string | null,
    enAttente: null as { url: string | null; remplaceId: number | null } | null,
    validees: [] as { id: number; chemin: string }[],
  }
  if (rubrique === 'photo') {
    const [profil, attente, validees] = await Promise.all([
      supabase.from('profiles').select('pseudo, avatar_id, photo_chemin').eq('id', user.id).single(),
      supabase.from('photos_perso').select('chemin, remplace_id').eq('type', 'profil').eq('cible', user.id).eq('statut', 'en_attente').order('id', { ascending: false }).limit(1),
      supabase.from('photos_perso').select('id, chemin').eq('type', 'profil').eq('cible', user.id).eq('statut', 'validee').order('created_at', { ascending: false }),
    ])
    // La photo en attente est dans un dossier privé : lien temporaire (1 h) pour que le joueur revoie la sienne
    const demande = attente.data?.[0]
    let enAttente = null
    if (demande) {
      let url: string | null = null
      if (estSaPhoto(demande.chemin, user.id)) {
        const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
        const { data } = await admin.storage.from('photos-attente').createSignedUrl(demande.chemin, 3600)
        url = data?.signedUrl ?? null
      }
      enAttente = { url, remplaceId: demande.remplace_id as number | null }
    }
    photo = {
      pseudo: profil.data?.pseudo ?? '',
      avatarId: profil.data?.avatar_id ?? 1,
      photoChemin: profil.data?.photo_chemin ?? null,
      enAttente,
      validees: validees.data ?? [],
    }
  }

  const joueursBloques = rubrique === 'bloques' ? await lireListeBloques(user.id) : null

  const reussite: Record<string, string> = {
    'pseudo': 'Ton pseudo est changé.',
    'email': 'E-mail envoyé. Touche le lien reçu pour confirmer ta nouvelle adresse.',
    'mot-de-passe': 'Ton mot de passe est changé.',
  }

  return (
    <CadreCompte titre={TITRES[rubrique]}>
      {error && (
        <p role="alert" style={{ ...texte, color: '#ff8a80' }}>{error}</p>
      )}
      {ok && reussite[rubrique] && (
        <p role="status" style={{ ...texte, color: '#6fd69b' }}>{reussite[rubrique]}</p>
      )}

      {rubrique === 'photo' && (
        <MaPhoto
          pseudo={photo.pseudo}
          avatarId={photo.avatarId}
          photoChemin={photo.photoChemin}
          photoEnAttente={photo.enAttente}
          photosValidees={photo.validees}
          userId={user.id}
        />
      )}

      {rubrique === 'pseudo' && (
        <form action={changerPseudo}>
          <div style={bloc}>
            <label htmlFor="pseudo" style={libelle}>Pseudo affiché dans les classements et les ligues</label>
            <input
              key={pseudo}
              id="pseudo"
              name="pseudo"
              type="text"
              defaultValue={pseudo}
              required
              minLength={PSEUDO_MIN}
              maxLength={PSEUDO_MAX}
              style={champ}
            />
          </div>
          <BoutonEnvoi style={bouton} texte="Enregistrer" texteEnCours="Enregistrement…" />
        </form>
      )}

      {rubrique === 'email' && (
        <>
          <p style={{ ...libelle }}>Adresse actuelle</p>
          <p style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, overflowWrap: 'anywhere' }}>{user.email}</p>

          {user.new_email && (
            <p style={{ ...texte, color: '#f5c969', overflowWrap: 'anywhere' }}>
              En attente de confirmation : {user.new_email}. Si tu as reçu un message sur chacune des deux
              adresses, touche les deux liens.
            </p>
          )}

          <form action={changerEmail} style={{ borderTop: '1px solid #33415a', paddingTop: 14 }}>
            <div style={bloc}>
              <label htmlFor="email" style={libelle}>Nouvelle adresse</label>
              <input id="email" name="email" type="email" autoComplete="email" required style={champ} />
            </div>
            <div style={bloc}>
              <label htmlFor="mot_de_passe_actuel" style={libelle}>Ton mot de passe actuel</label>
              <PasswordInput id="mot_de_passe_actuel" name="mot_de_passe_actuel" autoComplete="current-password" required />
            </div>
            <BoutonEnvoi style={bouton} texte="Changer mon adresse" texteEnCours="Envoi en cours…" />
          </form>
        </>
      )}

      {rubrique === 'mot-de-passe' && (
        <form action={changerMotDePasse}>
          {/* Champ caché : indique au gestionnaire de mots de passe quel compte mettre à jour */}
          <input type="email" name="identifiant" autoComplete="username" value={user.email ?? ''} readOnly hidden />
          <div style={bloc}>
            <label htmlFor="mot_de_passe_actuel" style={libelle}>Mot de passe actuel</label>
            <PasswordInput id="mot_de_passe_actuel" name="mot_de_passe_actuel" autoComplete="current-password" required />
          </div>
          <div style={bloc}>
            <label htmlFor="nouveau" style={libelle}>Nouveau mot de passe (6 caractères minimum)</label>
            <PasswordInput id="nouveau" name="nouveau" autoComplete="new-password" required minLength={6} />
          </div>
          <div style={bloc}>
            <label htmlFor="confirmation" style={libelle}>Nouveau mot de passe, une seconde fois</label>
            <PasswordInput id="confirmation" name="confirmation" autoComplete="new-password" required minLength={6} />
          </div>
          <BoutonEnvoi style={bouton} texte="Changer mon mot de passe" texteEnCours="Changement en cours…" />
          <p style={{ ...texte, margin: '14px 0 0', textAlign: 'center' }}>
            <Link href="/mot-de-passe-oublie">Mot de passe actuel oublié ?</Link>
          </p>
        </form>
      )}

      {rubrique === 'bloques' && <ListeBloques joueurs={joueursBloques} />}

      {rubrique === 'conditions' && (
        <>
          {[
            { href: '/legal/cgu', nom: "Conditions d'utilisation" },
            { href: '/legal/confidentialite', nom: 'Confidentialité et données' },
            { href: '/legal/mentions', nom: 'Mentions légales' },
          ].map((page, i) => (
            <Link
              key={page.href}
              href={page.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '12px 0',
                borderTop: i === 0 ? 'none' : '1px solid #33415a',
                textDecoration: 'none',
                fontSize: 14,
              }}
            >
              {page.nom}
              <TbChevronRight size={18} color="#9fb0c9" />
            </Link>
          ))}
          <Link
            href="/compte/supprimer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 0 4px',
              borderTop: '1px solid #33415a',
              textDecoration: 'none',
              fontSize: 14,
              color: '#ff8a80',
            }}
          >
            <TbTrash size={18} />
            Supprimer mon compte
          </Link>
        </>
      )}

      {rubrique === 'supprimer' && (
        <>
          <p style={{ ...texte, margin: 0 }}>
            La suppression efface pour de bon ton compte, tes pronostics, tes points et ta place dans les
            ligues. Une confirmation te sera demandée.
          </p>
          <SupprimerCompte />
        </>
      )}
    </CadreCompte>
  )
}
