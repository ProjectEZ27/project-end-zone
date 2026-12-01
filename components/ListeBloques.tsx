import UserAvatar from '@/components/UserAvatar'
import BoutonDebloquer from '@/components/BoutonDebloquer'
import { PHOTO_BLOQUEE } from '@/lib/photos'
import type { JoueurBloqueListe } from '@/lib/blocages'

const texte: React.CSSProperties = { fontSize: 13, color: '#c9d4e5', lineHeight: 1.5, margin: 0 }

/** Contenu de la page « Joueurs bloqués » du compte. */
export default function ListeBloques({ joueurs }: { joueurs: JoueurBloqueListe[] | null }) {
  if (joueurs === null) {
    return <p role="alert" style={{ ...texte, color: '#ff8a80' }}>Impossible d&apos;afficher la liste pour le moment.</p>
  }
  if (joueurs.length === 0) {
    return (
      <p style={texte}>
        Tu n&apos;as bloqué personne. Pour bloquer un joueur, ouvre sa fiche et touche les trois points en haut.
      </p>
    )
  }
  return (
    <>
      <p style={{ ...texte, marginBottom: 8 }}>
        Tu ne vois ni leur photo ni leurs réactions. Leur pseudo n&apos;apparaît que sur cette page.
      </p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {joueurs.map((joueur) => (
          <li
            key={joueur.id}
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, padding: '12px 0', borderTop: '1px solid #33415a' }}
          >
            <UserAvatar avatarId={1} size={36} photoChemin={PHOTO_BLOQUEE} />
            <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 700, textAlign: 'left', overflowWrap: 'anywhere' }}>
              {joueur.pseudo}
            </span>
            <BoutonDebloquer id={joueur.id} nom={joueur.pseudo} />
          </li>
        ))}
      </ul>
    </>
  )
}
