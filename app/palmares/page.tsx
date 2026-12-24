import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import PalmaresAdmin from '@/components/PalmaresAdmin'
import { calculerEtatPalmares } from '@/lib/palmaresEtat'

// Mon palmarès : ouvert à tous les joueurs connectés
export default async function PalmaresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const admin = user.id === ADMIN_ID

  const etat = await calculerEtatPalmares(supabase, user.id)
  // Fondateur : un seul propriétaire
  if (admin) etat['Fondateur'] = { obtenu: true }

  return (
    <div style={{ minHeight: '100vh', color: '#fff', padding: '16px 16px 80px' }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <Link href="/profile" style={{ color: '#9fb0cc', fontSize: 13, textDecoration: 'none' }}>← Mon profil</Link>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '8px 0 12px' }}>Mon palmarès</h1>
        <PalmaresAdmin etat={etat} admin={admin} />
      </div>
    </div>
  )
}
