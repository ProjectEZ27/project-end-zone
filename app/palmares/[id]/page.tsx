import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import PalmaresAdmin from '@/components/PalmaresAdmin'
import { calculerEtatPalmares } from '@/lib/palmaresEtat'

// Palmarès d'un autre joueur : visible uniquement par l'administrateur. Rien n'est enregistré, le joueur n'est pas prévenu.
export default async function PalmaresJoueurPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.id !== ADMIN_ID) notFound()

  const { data: profil } = await supabase.from('profiles').select('pseudo').eq('id', id).maybeSingle()
  if (!profil) notFound()

  const etat = await calculerEtatPalmares(supabase, id)

  return (
    <div style={{ minHeight: '100vh', color: '#fff', padding: '16px 16px 80px' }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <Link href={`/joueur/${id}`} style={{ color: '#9fb0cc', fontSize: 13, textDecoration: 'none' }}>← Profil de {profil.pseudo}</Link>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '8px 0 12px' }}>Palmarès de {profil.pseudo}</h1>
        <PalmaresAdmin etat={etat} pseudo={profil.pseudo ?? 'ce joueur'} />
      </div>
    </div>
  )
}