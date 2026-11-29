import Link from 'next/link'
import CadreCompte from '../CadreCompte'

/**
 * Page d'arrivée après avoir touché le lien de changement d'adresse.
 * Elle fonctionne même si le lien s'ouvre hors de l'appli, sans être connecté.
 */
export default async function EmailConfirme({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <CadreCompte titre="Changement d'adresse">
      {error ? (
        <p style={{ fontSize: 14, lineHeight: 1.5, margin: '0 0 14px' }}>
          Ce lien n&apos;est plus valable (il a expiré ou a déjà servi). Retourne dans « Mon compte » pour
          refaire la demande.
        </p>
      ) : (
        <>
          <p style={{ fontSize: 14, lineHeight: 1.5, margin: '0 0 10px' }}>Ton lien est bien pris en compte.</p>
          <p style={{ fontSize: 14, lineHeight: 1.5, margin: '0 0 14px' }}>
            Si tu as reçu un message sur ton ancienne adresse <strong>et</strong> un sur la nouvelle, il faut
            toucher les deux liens. La nouvelle adresse sert ensuite à te connecter.
          </p>
        </>
      )}
      <p style={{ margin: 0, textAlign: 'center', fontSize: 14 }}>
        <Link href="/compte/email">Voir mon adresse</Link>
      </p>
    </CadreCompte>
  )
}
