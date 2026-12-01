'use server'
 
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { envoyerEmailAuJoueur } from '@/lib/emails'
import { creerNotification } from '@/lib/notifications'
import { lireBloques } from '@/lib/blocages'
 
export async function joinLeague(formData: FormData) {
  const supabase = await createClient()
 
  const { data: { user } } = await supabase.auth.getUser()
 
  if (!user) {
    redirect('/login')
  }
 
  const ligue_id = formData.get('ligue_id') as string
 
  const { data: saison } = await supabase
    .from('saisons')
    .select('id')
    .eq('statut', 'en_cours')
    .single()
 
  if (!saison) {
    redirect('/leagues/' + ligue_id + '?error=' + encodeURIComponent('Aucune saison en cours'))
  }
 
  // Vérifie si une adhésion existe déjà pour cette ligue (en attente OU déjà acceptée)
  const { data: adhesionExistante } = await supabase
    .from('adhesions')
    .select('id, statut')
    .eq('utilisateur_id', user.id)
    .eq('ligue_id', Number(ligue_id))
    .maybeSingle()
 
  if (adhesionExistante) {
    if (adhesionExistante.statut === 'actif') {
      redirect('/leagues/' + ligue_id + '?error=' + encodeURIComponent('Tu es déjà membre de cette ligue'))
    }
    redirect('/leagues?demande=deja_envoyee')
  }
 
  // Ligue complète : inutile d'envoyer une demande
  const { data: ligueVisee } = await supabase
    .from('ligues')
    .select('taille_max')
    .eq('id', Number(ligue_id))
    .maybeSingle()
  const { count: membresActifs } = await supabase
    .from('adhesions')
    .select('id', { count: 'exact', head: true })
    .eq('ligue_id', Number(ligue_id))
    .eq('statut', 'actif')
  if (ligueVisee?.taille_max && (membresActifs ?? 0) >= ligueVisee.taille_max) {
    redirect('/leagues/' + ligue_id + '?error=' + encodeURIComponent(`Cette ligue est complète (${ligueVisee.taille_max} joueurs maximum)`))
  }

  const { error } = await supabase
    .from('adhesions')
    .insert({
      utilisateur_id: user.id,
      ligue_id: Number(ligue_id),
      saison_id: saison.id,
      statut: 'en_attente',
    })
 
  if (error) {
    const message = error.code === '23505'
      ? 'Tu es déjà membre ou en attente pour cette ligue'
      : error.message
    redirect('/leagues/' + ligue_id + '?error=' + encodeURIComponent(message))
  }
 
  // Notifier le commissaire dans la cloche
  const { data: ligueDemandee } = await supabase
    .from('ligues')
    .select('nom, commissaire_id')
    .eq('id', Number(ligue_id))
    .maybeSingle()
  if (ligueDemandee?.commissaire_id && ligueDemandee.commissaire_id !== user.id) {
    const { data: demandeur } = await supabase.from('profiles').select('pseudo').eq('id', user.id).maybeSingle()
    // Si le commissaire a bloqué ce joueur, son pseudo n'apparaît pas dans la notification
    const bloque = (await lireBloques(ligueDemandee.commissaire_id)).has(user.id)
    await creerNotification({
      userId: ligueDemandee.commissaire_id,
      type: 'ligue',
      titre: "Nouvelle demande d'adhésion",
      message: `${(!bloque && demandeur?.pseudo) || 'Un joueur'} veut rejoindre ta ligue ${ligueDemandee.nom}.`,
      lien: `/leagues/${ligue_id}`,
      cle: `demande-adhesion:${ligue_id}:${user.id}`,
    })
  }
 
  // Notifier le commissaire par e-mail
  if (ligueDemandee?.commissaire_id) {
    await envoyerEmailAuJoueur(
      ligueDemandee.commissaire_id,
      "Nouvelle demande d'adhésion",
      `<p>Un joueur souhaite rejoindre une de tes ligues. Va sur ton tableau de bord pour valider ou refuser la demande.</p>`
    )
  }
 
  redirect('/leagues?demande=envoyee')
}