// Réglages communs à « Signaler » et « Bloquer » (utilisables côté serveur et côté écran).

export type CibleSignalement = 'joueur' | 'ligue'

export const MOTIFS: Record<CibleSignalement, readonly string[]> = {
  joueur: ['Pseudo injurieux ou haineux', 'Photo choquante', 'Triche ou compte en double', 'Autre raison'],
  ligue: ['Nom injurieux ou haineux', 'Photo choquante', 'Autre raison'],
}

/** Le motif qui ouvre la zone « donne des détails ». */
export const MOTIF_AUTRE = 'Autre raison'

/** Longueur maximale des détails écrits avec « Autre raison ». */
export const MAX_DETAILS = 500

/** Nombre de motifs qu'un même signalement en cours peut cumuler (le premier compris). */
export const MAX_MOTIFS_PAR_SIGNALEMENT = 4

/** Sépare les motifs cumulés dans un même signalement. */
export const SEPARATEUR_MOTIFS = ' · '

/** Nombre de signalements qu'un même joueur peut envoyer en 24 heures. */
export const MAX_SIGNALEMENTS_PAR_JOUR = 20

/** Ce qu'on affiche à la place du pseudo d'un joueur bloqué. */
export const PSEUDO_BLOQUE = 'Joueur bloqué'
