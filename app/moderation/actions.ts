'use server'

import { revalidatePath } from 'next/cache'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import { creerNotification } from '@/lib/notifications'
import { envoyerEmailAuJoueur } from '@/lib/emails'
import {
  MOTIFS,
  MOTIF_AUTRE,
  MAX_DETAILS,
  MAX_MOTIFS_PAR_SIGNALEMENT,
  MAX_SIGNALEMENTS_PAR_JOUR,
  SEPARATEUR_MOTIFS,
  type CibleSignalement,
} from '@/lib/moderation'

type Reponse = { ok: true } | { ok: false; message: string }

const RECONNEXION = { ok: false as const, message: 'Reconnecte-toi pour continuer.' }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function clientService() {
  return createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

async function joueurConnecte() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

function echapper(texte: string) {
  return texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Texte libre écrit par le joueur : une seule ligne, sans caractères invisibles, longueur limitée. */
function nettoyerDetails(saisie: unknown) {
  if (typeof saisie !== 'string') return ''
  const texte = saisie
    .slice(0, MAX_DETAILS * 4)
    .replace(/\s+/g, ' ')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replaceAll('·', '-')
    .trim()
  return Array.from(texte).slice(0, MAX_DETAILS).join('')
}

/** Prévient l'administrateur : notification (cloche et téléphone) et e-mail. */
async function prevenirAdmin(cle: string, titre: string, objet: string, libelle: string, motif: string) {
  const message = `${objet} « ${libelle} » : ${motif}`
  const lettres = Array.from(message)
  await creerNotification({
    userId: ADMIN_ID,
    type: 'site',
    titre,
    message: lettres.length > 150 ? `${lettres.slice(0, 149).join('')}…` : message,
    lien: '/admin/signalements',
    cle,
  })
  await envoyerEmailAuJoueur(
    ADMIN_ID,
    'Nouveau signalement à examiner',
    `<p>${objet} signalé : <strong>${echapper(libelle)}</strong><br>Motif : ${echapper(motif)}</p>
     <p><a href="https://projectendzone.fr/admin/signalements">Ouvrir la page des signalements</a></p>`
  )
}

/** Envoie un signalement à l'administrateur du site (notification et e-mail). */
export async function signaler(
  type: CibleSignalement,
  cibleId: string,
  motif: string,
  details?: string
): Promise<Reponse> {
  const user = await joueurConnecte()
  if (!user) return RECONNEXION
  const echec = {
    ok: false as const,
    message: "Le signalement n'a pas pu être envoyé. Réessaie plus tard, ou écris-nous depuis « Nous contacter ».",
  }
  if (type !== 'joueur' && type !== 'ligue') return echec
  if (!MOTIFS[type].includes(motif)) return echec
  // Les détails n'accompagnent que « Autre raison »
  const precisions = motif === MOTIF_AUTRE ? nettoyerDetails(details) : ''
  const motifComplet = precisions ? `${motif} : ${precisions}` : motif

  const base = clientService()
  const cible = String(cibleId)

  // La cible doit exister ; son nom du moment est gardé avec le signalement
  let libelle = ''
  if (type === 'joueur') {
    if (!UUID.test(cible) || cible === user.id) return echec
    const { data } = await base.from('profiles').select('pseudo').eq('id', cible).maybeSingle()
    if (!data) return echec
    libelle = data.pseudo ?? ''
  } else {
    if (!/^\d{1,18}$/.test(cible)) return echec
    const { data } = await base.from('ligues').select('nom, commissaire_id, type').eq('id', Number(cible)).maybeSingle()
    if (!data || data.commissaire_id === user.id || data.type === 'ouverte') return echec
    libelle = data.nom ?? ''
  }

  const depuis = new Date(Date.now() - 86400000).toISOString()
  const { count, error: erreurCompte } = await base
    .from('signalements')
    .select('id', { count: 'exact', head: true })
    .eq('auteur_id', user.id)
    .gte('created_at', depuis)
  if (erreurCompte) {
    console.error('[signaler] lecture :', erreurCompte.message)
    return echec
  }
  if ((count ?? 0) >= MAX_SIGNALEMENTS_PAR_JOUR) {
    return { ok: false, message: "Tu as envoyé beaucoup de signalements aujourd'hui. Réessaie demain." }
  }

  const objet = type === 'joueur' ? 'Joueur' : 'Ligue'
  const { data: cree, error } = await base
    .from('signalements')
    .insert({ auteur_id: user.id, cible_type: type, cible_id: cible, motif: motifComplet, libelle })
    .select('id')
    .single()

  // 23505 : ce joueur a déjà un signalement en cours sur la même cible.
  // Pas de second signalement, mais un nouveau motif ou de nouveaux détails sont ajoutés au premier.
  if (error?.code === '23505') {
    const { data: ouvert, error: erreurLecture } = await base
      .from('signalements')
      .select('id, motif')
      .eq('auteur_id', user.id)
      .eq('cible_type', type)
      .eq('cible_id', cible)
      .eq('statut', 'ouvert')
      .maybeSingle()
    if (erreurLecture || !ouvert) {
      console.error('[signaler] lecture du signalement en cours :', erreurLecture?.message)
      return echec
    }
    const motifs = String(ouvert.motif).split(SEPARATEUR_MOTIFS)
    if (motifs.includes(motifComplet) || motifs.length >= MAX_MOTIFS_PAR_SIGNALEMENT) return { ok: true }
    motifs.push(motifComplet)
    const { error: erreurAjout } = await base
      .from('signalements')
      .update({ motif: motifs.join(SEPARATEUR_MOTIFS) })
      .eq('id', ouvert.id)
    if (erreurAjout) {
      console.error('[signaler] ajout :', erreurAjout.message)
      return echec
    }
    await prevenirAdmin(
      `signalement:${ouvert.id}:${motifs.length}`,
      'Signalement complété',
      objet,
      libelle,
      motifComplet
    )
    return { ok: true }
  }
  if (error || !cree) {
    console.error('[signaler] création :', error?.message)
    return echec
  }

  await prevenirAdmin(`signalement:${cree.id}`, 'Nouveau signalement', objet, libelle, motifComplet)
  return { ok: true }
}

/** Bloque un joueur : son pseudo, sa photo et ses réactions ne sont plus visibles pour celui qui bloque. */
export async function bloquer(joueurId: string): Promise<Reponse> {
  const user = await joueurConnecte()
  if (!user) return RECONNEXION
  const echec = { ok: false as const, message: "Le blocage n'a pas pu être enregistré. Réessaie plus tard." }
  const cible = String(joueurId)
  if (!UUID.test(cible) || cible === user.id) return echec

  const base = clientService()
  const { data } = await base.from('profiles').select('id').eq('id', cible).maybeSingle()
  if (!data) return echec
  const { error } = await base
    .from('blocages')
    .upsert({ bloqueur_id: user.id, bloque_id: cible }, { onConflict: 'bloqueur_id,bloque_id', ignoreDuplicates: true })
  if (error) {
    console.error('[bloquer]', error.message)
    return echec
  }
  revalidatePath('/', 'layout')
  return { ok: true }
}

export async function debloquer(joueurId: string): Promise<Reponse> {
  const user = await joueurConnecte()
  if (!user) return RECONNEXION
  const echec = { ok: false as const, message: "Le déblocage n'a pas pu être enregistré. Réessaie plus tard." }
  const cible = String(joueurId)
  if (!UUID.test(cible)) return echec

  const { error } = await clientService().from('blocages').delete().eq('bloqueur_id', user.id).eq('bloque_id', cible)
  if (error) {
    console.error('[debloquer]', error.message)
    return echec
  }
  revalidatePath('/', 'layout')
  return { ok: true }
}
