/** Nombre de photos de profil validées gardées par joueur */
export const MAX_PHOTOS = 5

/** Valeur utilisée à la place de la photo d'un joueur bloqué : une silhouette grise est affichée. */
export const PHOTO_BLOQUEE = 'bloque'

export function urlPhoto(chemin: string) {
  // Un chemin qui commence par « / » est une image du site (ex. les écussons des régions)
  if (chemin.startsWith('/')) return chemin
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${chemin}`
}