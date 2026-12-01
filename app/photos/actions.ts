'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { ADMIN_ID } from '@/lib/admin'
import { creerNotification } from '@/lib/notifications'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { retirerAnciennesDemandes } from '@/lib/menagePhotos'
import { MAX_PHOTOS } from '@/lib/photos'

export async function envoyerPhoto(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, message: 'Tu dois être connecté.' }

  const type = String(formData.get('type'))
  const cible = String(formData.get('cible'))
  const fichier = formData.get('fichier')

  if (type !== 'profil' && type !== 'ligue') return { ok: false, message: 'Demande invalide.' }
  if (type === 'profil' && cible !== user.id) return { ok: false, message: 'Demande invalide.' }
  if (type === 'ligue') {
    // Seul le commissaire peut proposer la photo de sa ligue
    const { data: ligue } = await supabase.from('ligues').select('commissaire_id').eq('id', cible).maybeSingle()
    if (!ligue || ligue.commissaire_id !== user.id) {
      return { ok: false, message: 'Seul le commissaire peut changer la photo de la ligue.' }
    }
  }
  if (!(fichier instanceof File) || fichier.size === 0 || fichier.size > 500_000) {
    return { ok: false, message: 'Image invalide ou trop lourde.' }
  }

  // Déjà le maximum de photos : le joueur doit dire laquelle la nouvelle remplacera si elle est validée
  let remplaceId: number | null = null
  if (type === 'profil') {
    const { data: validees, error } = await supabase
      .from('photos_perso')
      .select('id')
      .eq('type', 'profil')
      .eq('cible', user.id)
      .eq('statut', 'validee')
    if (error) return { ok: false, message: "L'envoi a échoué, réessaie." }
    if ((validees ?? []).length >= MAX_PHOTOS) {
      const demande = Number(formData.get('remplace_id'))
      if (!(validees ?? []).some((p) => p.id === demande)) {
        return { ok: false, message: 'Choisis la photo à remplacer.' }
      }
      remplaceId = demande
    }
  }

  const dossier = type === 'profil' ? `profils/${user.id}` : `ligues/${cible}`
  // Nom impossible à deviner, et rangement dans le dossier PRIVÉ tant que la photo n'est pas validée
  const chemin = `${dossier}/${crypto.randomUUID()}.jpg`

  const { error: erreurEnvoi } = await supabase.storage
    .from('photos-attente')
    .upload(chemin, fichier, { contentType: 'image/jpeg' })
  if (erreurEnvoi) return { ok: false, message: "L'envoi a échoué, réessaie." }

  const { data: demandeCreee, error: erreurBase } = await supabase
    .from('photos_perso')
    .insert({ type, cible, chemin, ...(remplaceId ? { remplace_id: remplaceId } : {}) })
    .select('id')
    .single()
  if (erreurBase) return { ok: false, message: "L'envoi a échoué, réessaie." }
  if (type === 'profil') await retirerAnciennesDemandes(user.id, demandeCreee.id)

  // La notification part aussi quand l'administrateur envoie lui-même une photo (pour la valider depuis /admin/photos)
  let message = 'Une nouvelle photo est en attente de validation.'
  if (type === 'profil') {
    const { data: profil } = await supabase.from('profiles').select('pseudo').eq('id', user.id).maybeSingle()
    if (profil?.pseudo) message = `Photo de profil de ${profil.pseudo}.`
  } else {
    const { data: ligue } = await supabase.from('ligues').select('nom').eq('id', cible).maybeSingle()
    if (ligue?.nom) message = `Photo de la ligue ${ligue.nom}.`
  }
  await creerNotification({
    userId: ADMIN_ID,
    type: 'photo',
    titre: 'Photo à valider',
    message,
    lien: '/admin/photos',
    cle: `photo-a-valider:${chemin}`,
  })

  revalidatePath('/profile')
  revalidatePath('/compte/photo')
  if (type === 'ligue') revalidatePath(`/leagues/${cible}`)
  return { ok: true, message: 'Photo envoyée, elle sera visible après validation.' }
}

export async function retirerPhotoProfil() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('profiles').update({ photo_chemin: null }).eq('id', user.id)
  revalidatePath('/', 'layout')
}

/** Remet comme photo de profil une photo que le joueur a déjà fait valider. */
export async function reutiliserPhoto(id: number): Promise<{ ok: boolean; message: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, message: 'Tu dois être connecté.' }

  const echec = { ok: false, message: "La photo n'a pas pu être changée, réessaie." }

  // Seulement une photo de profil à soi, et déjà validée
  const { data: photo } = await supabase
    .from('photos_perso')
    .select('chemin')
    .eq('id', id)
    .eq('type', 'profil')
    .eq('cible', user.id)
    .eq('statut', 'validee')
    .maybeSingle()
  if (!photo) return echec

  // La base interdit au joueur d'écrire lui-même une photo sur son profil : c'est le serveur qui le fait, après la vérification ci-dessus
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { error } = await admin.from('profiles').update({ photo_chemin: photo.chemin }).eq('id', user.id)
  if (error) {
    console.error('[reutiliserPhoto]', error.message)
    return echec
  }

  revalidatePath('/', 'layout')
  return { ok: true, message: 'Ta photo est changée.' }
}

/** Affiche un avatar à la place de la photo. La photo reste disponible dans « Mes photos ». */
export async function choisirAvatar(avatarId: number): Promise<{ ok: boolean; message: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, message: 'Tu dois être connecté.' }
  if (!Number.isInteger(avatarId) || avatarId < 1 || avatarId > 16) return { ok: false, message: 'Avatar invalide.' }

  const { error } = await supabase
    .from('profiles')
    .update({ avatar_id: avatarId, photo_chemin: null })
    .eq('id', user.id)
  if (error) {
    console.error('[choisirAvatar]', error.message)
    return { ok: false, message: "L'avatar n'a pas pu être changé, réessaie." }
  }

  revalidatePath('/', 'layout')
  return { ok: true, message: 'Ton avatar est affiché.' }
}

export async function retirerPhotoLigue(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  const ligueId = String(formData.get('ligue_id'))
  const { data: ligue } = await supabase.from('ligues').select('commissaire_id').eq('id', ligueId).maybeSingle()
  if (!ligue || ligue.commissaire_id !== user.id) return
  await supabase.from('ligues').update({ photo_chemin: null }).eq('id', ligueId)
  revalidatePath(`/leagues/${ligueId}`)
  revalidatePath('/leagues')
  revalidatePath('/')
}