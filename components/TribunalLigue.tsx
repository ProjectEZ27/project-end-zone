import type { SupabaseClient } from '@supabase/supabase-js'
import JournalDuMardi from '@/components/JournalDuMardi'
import { journalSemaineRapide } from '@/lib/journal'
import { tribunalActuel, liguesTribunalLu } from '@/lib/accueil'

/*
 * Le Tribunal d'une ligue, en haut de la page Résultats.
 * Il reste fermé à l'arrivée pour que les résultats soient visibles tout de suite.
 */
export default async function TribunalLigue({
  supabase,
  ligueId,
  membreIds,
  userId,
  infosCompte,
  bloques,
}: {
  supabase: SupabaseClient
  ligueId: number
  membreIds: string[]
  userId: string
  infosCompte: Record<string, unknown> | undefined
  bloques: Set<string>
}) {
  const tribunal = await tribunalActuel(supabase)
  if (!tribunal || tribunal.etat === 'ferme') return null
  const semaineId = tribunal.semaineId

  const journal = await journalSemaineRapide(supabase, semaineId, membreIds, [...bloques])
  if (journal.articles.length === 0) return null

  // Réactions des joueurs sur les articles
  const [{ data: reacs }, { data: profils }] = await Promise.all([
    supabase
      .from('journal_reactions')
      .select('article_id, emoji, utilisateur_id')
      .eq('ligue_id', ligueId)
      .eq('semaine_id', semaineId),
    supabase.from('profiles').select('id, pseudo').in('id', membreIds),
  ])
  const pseudos = new Map((profils ?? []).map((p) => [p.id, p.pseudo as string]))
  const parArticle: Record<string, { emoji: string; utilisateur_id: string; pseudo: string }[]> = {}
  for (const r of reacs ?? []) {
    if (bloques.has(r.utilisateur_id)) continue
    if (!parArticle[r.article_id]) parArticle[r.article_id] = []
    parArticle[r.article_id].push({ emoji: r.emoji, utilisateur_id: r.utilisateur_id, pseudo: pseudos.get(r.utilisateur_id) ?? 'Joueur' })
  }

  return (
    <div style={{ marginTop: -20, marginBottom: 20 }}>
      <JournalDuMardi
        key={`${ligueId}-${semaineId}`}
        ligueId={ligueId}
        semaineId={semaineId}
        dejaLu={liguesTribunalLu(infosCompte, semaineId).includes(ligueId)}
        semaine={journal.semaine}
        nomTribunal={journal.nomTribunal}
        exceptionnel={journal.exceptionnel}
        articles={journal.articles}
        enVedette={tribunal.etat === 'vedette'}
        reactions={{
          ligueId,
          semaineId,
          monId: userId,
          monPseudo: pseudos.get(userId) ?? 'Moi',
          parArticle,
        }}
      />
    </div>
  )
}
