import { createClient } from '@supabase/supabase-js'
import { ADMIN_ID } from '@/lib/admin'
import { marquerNotificationLue } from '@/lib/notifications'
import { MAX_PHOTOS } from '@/lib/photos'

// Ménage des photos de profil. À n'utiliser que côté serveur.

type Photo = { id: number; chemin: string }

function clientService() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

/** Vrai si le fichier est bien dans le dossier de ce joueur : on n'efface et n'affiche jamais le fichier d'un autre. */
export function estSaPhoto(chemin: string, joueurId: string) {
  const dossier = `profils/${joueurId}/`
  return chemin.startsWith(dossier) && /^[A-Za-z0-9_-]+\.jpg$/.test(chemin.slice(dossier.length))
}

/** Efface des photos : leur ligne dans la base, puis leur fichier. */
async function supprimer(joueurId: string, photos: Photo[]) {
  if (photos.length === 0) return false
  const admin = clientService()
  const { error } = await admin.from('photos_perso').delete().in('id', photos.map((p) => p.id))
  if (error) {
    console.error('[menagePhotos] suppression :', error.message)
    return false
  }
  const fichiers = photos.map((p) => p.chemin).filter((c) => estSaPhoto(c, joueurId))
  if (fichiers.length > 0) {
    await admin.storage.from('photos').remove(fichiers)
    await admin.storage.from('photos-attente').remove(fichiers)
  }
  return true
}

/** Une seule photo en attente à la fois : un nouvel envoi remplace les précédents. */
export async function retirerAnciennesDemandes(joueurId: string, nouvelleId: number) {
  const { data, error } = await clientService()
    .from('photos_perso')
    .select('id, chemin')
    .eq('type', 'profil')
    .eq('cible', joueurId)
    .eq('statut', 'en_attente')
    .lt('id', nouvelleId)
  if (error) {
    console.error('[menagePhotos] demandes en attente :', error.message)
    return
  }
  if (!(await supprimer(joueurId, data ?? []))) return
  for (const p of data ?? []) await marquerNotificationLue(ADMIN_ID, `photo-a-valider:${p.chemin}`)
}

/**
 * Après la validation d'une photo : efface celle que le joueur a choisi de remplacer,
 * puis les plus anciennes s'il en reste plus que le maximum. La nouvelle est toujours gardée.
 */
export async function limiterPhotos(joueurId: string, nouvelleId: number, remplaceId: number | null) {
  const { data, error } = await clientService()
    .from('photos_perso')
    .select('id, chemin')
    .eq('type', 'profil')
    .eq('cible', joueurId)
    .eq('statut', 'validee')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('[menagePhotos] photos validées :', error.message)
    return
  }
  const anciennes = (data ?? []).filter((p) => p.id !== nouvelleId)
  const choisie = anciennes.filter((p) => p.id === remplaceId)
  const autres = anciennes.filter((p) => p.id !== remplaceId)
  // La nouvelle photo occupe une des places
  await supprimer(joueurId, [...choisie, ...autres.slice(MAX_PHOTOS - 1)])
}
