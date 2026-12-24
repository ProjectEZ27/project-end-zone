import Link from 'next/link'
import { redirect } from 'next/navigation'
import { TbArrowLeft } from 'react-icons/tb'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import TableauPlayoffs, { type MatchTableau } from '@/components/TableauPlayoffs'
import { lireTetesDeSerie } from '@/lib/playoffs'
import { estTourPlayoffs } from '@/lib/semaineOuverture'

export default async function Tableau() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  // Pour le moment réservé à l’administrateur (demande du 24/12) : retirer cette ligne et la condition du bouton pour l’ouvrir à tous
  if (user.id !== ADMIN_ID) redirect('/pronostics')

  const { data: saison } = await supabase.from('saisons').select('id').eq('statut', 'en_cours').single()
  const { data: semaines } = await supabase.from('semaines').select('id, nom').eq('saison_id', saison?.id ?? 0)
  const noms = new Map((semaines ?? []).map((s) => [s.id, String(s.nom).toLowerCase().trim()]))
  const utiles = [...noms].filter(([, nom]) => nom === 'week 18' || estTourPlayoffs(nom)).map(([id]) => id)
  const { data: lignes } = await supabase
    .from('matchs')
    .select('semaine_id, equipe_a, equipe_b, coup_envoi, statut, equipe_gagnante, score_a, score_b')
    .in('semaine_id', utiles)
    .order('coup_envoi', { ascending: true })
  const matchs: MatchTableau[] = (lignes ?? []).map((m) => ({ ...m, semaine: noms.get(m.semaine_id) ?? '' }))

  // Les équipes ne sont affichées qu'une fois la saison régulière terminée (avant, le classement peut encore changer)
  const dernieres = matchs.filter((m) => m.semaine === 'week 18')
  const saisonFinie = dernieres.length > 0 && dernieres.every((m) => m.statut === 'termine')
  const tetes = saisonFinie ? await lireTetesDeSerie() : null

  return (
    <div style={{ maxWidth: 500, margin: '0 auto', padding: '40px 14px 100px', textAlign: 'center', color: 'white' }}>
      <Link
        href="/pronostics"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 42, borderRadius: 10, border: '1px solid #33415a', background: 'rgba(255,255,255,0.05)', color: '#d5deee', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}
      >
        <TbArrowLeft size={17} />
        Retour aux pronos
      </Link>
      <h1 style={{ margin: '14px 0 4px' }}>Tableau des playoffs</h1>
      <TableauPlayoffs matchs={matchs} tetes={tetes} />
    </div>
  )
}
