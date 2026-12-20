// Page de contrôle, réservée au compte admin : compare le site et ESPN. Elle ne modifie rien.
import { createClient } from '@supabase/supabase-js'
import { createClient as clientConnecte } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import { lireEspn, trouverEspn } from '@/lib/scoresEspn'

export const dynamic = 'force-dynamic'

const JOUR = 86400000
const texte = (t: string) => new Response(t, { headers: { 'content-type': 'text/plain; charset=utf-8' } })

export async function GET() {
  const sb = await clientConnecte()
  const { data: { user } } = await sb.auth.getUser()
  if (user?.id !== ADMIN_ID) return new Response('Non autorisé', { status: 401 })

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const maintenant = Date.now()
  const { data: matchs, error } = await supabase
    .from('matchs')
    .select('equipe_a, equipe_b, coup_envoi, score_a, score_b, statut')
    .gte('coup_envoi', new Date(maintenant - 6 * JOUR).toISOString())
    .lte('coup_envoi', new Date(maintenant).toISOString())
    .order('coup_envoi')
  if (error) return texte(`Lecture impossible : ${error.message}`)

  const erreurs: string[] = []
  const liste = await lireEspn(maintenant - 6 * JOUR, maintenant, erreurs)
  if (!liste) erreurs.push('ESPN ne répond pas')

  const blocs = (matchs ?? []).map((m) => {
    const nom = `${m.equipe_a} @ ${m.equipe_b}`
    const site = m.statut === 'termine' ? `${m.score_a}-${m.score_b}` : 'en attente'
    const e = trouverEspn(liste, m.equipe_a, m.equipe_b, new Date(m.coup_envoi).getTime())
    const espn = e ? `${e.scoreA}-${e.scoreB}${e.fini ? '' : ' (pas terminé)'}` : 'absent'
    return `${espn === site ? 'OK ' : '>>> ÉCART '}${nom}\n  Ton site : ${site}\n  ESPN     : ${espn}`
  })
  return texte([...blocs, ...erreurs].join('\n\n') || 'Aucun match sur les 6 derniers jours.')
}