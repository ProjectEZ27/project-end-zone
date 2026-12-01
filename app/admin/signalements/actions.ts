'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import { creerNotification, marquerNotificationLue } from '@/lib/notifications'
import { envoyerEmailAuJoueur } from '@/lib/emails'
import { estSaPhoto } from '@/lib/menagePhotos'
import { MAX_MOTIFS_PAR_SIGNALEMENT, type CibleSignalement } from '@/lib/moderation'

// Toutes les actions de cette page sont réservées à l'administrateur.

const PAGE = '/admin/signalements'
const DUREE_SUSPENSION = '876000h' // 100 ans : jusqu'à réactivation

async function baseAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.id !== ADMIN_ID) redirect('/')
  return createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

type Base = Awaited<ReturnType<typeof baseAdmin>>

function echec(etape: string, message?: string): never {
  console.error(`[signalements] ${etape} :`, message)
  redirect(`${PAGE}?erreur=${encodeURIComponent(etape)}`)
}

/** Garde la trace de ce qui a été fait sur les signalements en cours de cette cible. */
async function noter(base: Base, type: CibleSignalement, cibleId: string, action: string) {
  const { data } = await base
    .from('signalements')
    .select('id, decision')
    .eq('cible_type', type)
    .eq('cible_id', cibleId)
    .eq('statut', 'ouvert')
  for (const s of data ?? []) {
    const faites = s.decision ? String(s.decision).split(', ') : []
    if (!faites.includes(action)) faites.push(action)
    await base.from('signalements').update({ decision: faites.join(', ') }).eq('id', s.id)
  }
}

/** Écrit un nom de remplacement (« Joueur4821 ») en recommençant s'il est déjà pris. */
async function remplacerNom(base: Base, table: 'profiles' | 'ligues', id: string | number) {
  const colonne = table === 'profiles' ? 'pseudo' : 'nom'
  for (let essai = 0; essai < 6; essai++) {
    const numero = Math.floor(1000 + Math.random() * 9000)
    const valeur = table === 'profiles' ? `Joueur${numero}` : `Ligue ${numero}`
    const { error } = await base.from(table).update({ [colonne]: valeur }).eq('id', id)
    if (!error) return valeur
    if (error.code !== '23505') echec('Le nom n’a pas pu être changé', error.message)
  }
  echec('Le nom n’a pas pu être changé')
}

/** Efface la photo affichée sur un profil : le joueur ne pourra pas la remettre. */
async function effacerPhotoJoueur(base: Base, joueurId: string) {
  const { data } = await base.from('profiles').select('photo_chemin').eq('id', joueurId).maybeSingle()
  const chemin = data?.photo_chemin as string | null | undefined
  if (!chemin) return false
  const { error } = await base.from('profiles').update({ photo_chemin: null }).eq('id', joueurId)
  if (error) echec('La photo n’a pas pu être retirée', error.message)
  await base.from('photos_perso').delete().eq('type', 'profil').eq('cible', joueurId).eq('chemin', chemin)
  if (estSaPhoto(chemin, joueurId)) {
    await base.storage.from('photos').remove([chemin])
    await base.storage.from('photos-attente').remove([chemin])
  }
  return true
}

export async function changerPseudoSignale(joueurId: string) {
  const base = await baseAdmin()
  const pseudo = await remplacerNom(base, 'profiles', joueurId)
  await noter(base, 'joueur', joueurId, 'pseudo changé')
  await creerNotification({
    userId: joueurId,
    type: 'site',
    titre: 'Ton pseudo a été changé',
    message: `Il ne respectait pas les règles du site. Tu t'appelles ${pseudo} pour le moment : tu peux en choisir un autre.`,
    lien: '/compte/pseudo',
  })
  revalidatePath('/', 'layout')
}

export async function retirerPhotoSignalee(joueurId: string) {
  const base = await baseAdmin()
  if (await effacerPhotoJoueur(base, joueurId)) {
    await noter(base, 'joueur', joueurId, 'photo retirée')
    await creerNotification({
      userId: joueurId,
      type: 'photo',
      titre: 'Ta photo a été retirée',
      message: 'Elle ne respectait pas les règles du site. Tu peux en envoyer une autre.',
      lien: '/compte/photo',
    })
  }
  revalidatePath('/', 'layout')
}

/** Suspend un compte : connexion bloquée, pseudo remplacé et photo retirée. */
export async function suspendreCompte(joueurId: string) {
  const base = await baseAdmin()
  if (joueurId === ADMIN_ID) echec('Le compte administrateur ne peut pas être suspendu')
  const { error } = await base.auth.admin.updateUserById(joueurId, { ban_duration: DUREE_SUSPENSION })
  if (error) echec('Le compte n’a pas pu être suspendu', error.message)
  await remplacerNom(base, 'profiles', joueurId)
  await effacerPhotoJoueur(base, joueurId)
  await noter(base, 'joueur', joueurId, 'compte suspendu')
  await envoyerEmailAuJoueur(
    joueurId,
    'Ton compte Project End Zone est suspendu',
    `<p>Ton compte a été suspendu car il ne respectait pas les règles du site.</p>
     <p>Pour en parler : <a href="https://projectendzone.fr/contact">nous contacter</a>.</p>`
  )
  revalidatePath('/', 'layout')
}

export async function reactiverCompte(joueurId: string) {
  const base = await baseAdmin()
  const { error } = await base.auth.admin.updateUserById(joueurId, { ban_duration: 'none' })
  if (error) echec('Le compte n’a pas pu être réactivé', error.message)
  await envoyerEmailAuJoueur(
    joueurId,
    'Ton compte Project End Zone est réactivé',
    `<p>Tu peux de nouveau te connecter à Project End Zone.</p>`
  )
  revalidatePath(PAGE)
}

export async function renommerLigueSignalee(ligueId: number) {
  const base = await baseAdmin()
  const { data: ligue } = await base.from('ligues').select('nom, commissaire_id').eq('id', ligueId).maybeSingle()
  if (!ligue) echec('Ligue introuvable')
  const nom = await remplacerNom(base, 'ligues', ligueId)
  await noter(base, 'ligue', String(ligueId), 'nom changé')
  if (ligue.commissaire_id) {
    await creerNotification({
      userId: ligue.commissaire_id,
      type: 'ligue',
      titre: 'Le nom de ta ligue a été changé',
      message: `Il ne respectait pas les règles du site. Elle s'appelle ${nom} pour le moment : tu peux choisir un autre nom.`,
      lien: `/leagues/${ligueId}`,
    })
  }
  revalidatePath('/', 'layout')
}

export async function retirerPhotoLigueSignalee(ligueId: number) {
  const base = await baseAdmin()
  const { data: ligue } = await base.from('ligues').select('nom, commissaire_id, photo_chemin').eq('id', ligueId).maybeSingle()
  if (!ligue?.photo_chemin) return
  const chemin = ligue.photo_chemin as string
  const { error } = await base.from('ligues').update({ photo_chemin: null }).eq('id', ligueId)
  if (error) echec('La photo n’a pas pu être retirée', error.message)
  await base.from('photos_perso').delete().eq('type', 'ligue').eq('cible', String(ligueId)).eq('chemin', chemin)
  // On n'efface que les fichiers du dossier de cette ligue (jamais une image du site)
  if (chemin.startsWith(`ligues/${ligueId}/`)) {
    await base.storage.from('photos').remove([chemin])
    await base.storage.from('photos-attente').remove([chemin])
  }
  await noter(base, 'ligue', String(ligueId), 'photo retirée')
  if (ligue.commissaire_id) {
    await creerNotification({
      userId: ligue.commissaire_id,
      type: 'photo',
      titre: 'La photo de ta ligue a été retirée',
      message: `La photo de ${ligue.nom} ne respectait pas les règles du site. Tu peux en envoyer une autre.`,
      lien: `/leagues/${ligueId}`,
    })
  }
  revalidatePath('/', 'layout')
}

/** Retire de la liste tous les signalements en cours sur cette cible. */
export async function cloreSignalements(type: CibleSignalement, cibleId: string) {
  const base = await baseAdmin()
  const { data, error } = await base
    .from('signalements')
    .update({ statut: 'traite', traite_le: new Date().toISOString() })
    .eq('cible_type', type)
    .eq('cible_id', cibleId)
    .eq('statut', 'ouvert')
    .select('id')
  if (error) echec('Le signalement n’a pas pu être clos', error.message)
  for (const s of data ?? []) {
    await marquerNotificationLue(ADMIN_ID, `signalement:${s.id}`)
    // Les notifications « Signalement complété » du même signalement
    for (let n = 2; n <= MAX_MOTIFS_PAR_SIGNALEMENT; n++) {
      await marquerNotificationLue(ADMIN_ID, `signalement:${s.id}:${n}`)
    }
  }
  revalidatePath(PAGE)
}
