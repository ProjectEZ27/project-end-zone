'use server'

import { revalidatePath } from 'next/cache'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'
import { creerNotification } from '@/lib/notifications'
import { envoyerEmailAuJoueur } from '@/lib/emails'
import { MOTIFS, MAX_SIGNALEMENTS_PAR_JOUR, type CibleSignalement } from '@/lib/moderation'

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

/** Envoie un signalement à l'administrateur du site (notification et e-mail). */
export async function signaler(type: CibleSignalement, cibleId: string, motif: string): Promise<Reponse> {
  const user = await joueurConnecte()
  if (!user) return RECONNEXION
  const echec = {
    ok: false as const,
    message: "Le signalement n'a pas pu être envoyé. Réessaie plus tard, ou écris-nous depuis « Nous contacter ».",
  }
  if (type !== 'joueur' && type !== 'ligue') return echec
  if (!MOTIFS[type].includes(motif)) return echec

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

  const { data: cree, error } = await base
    .from('signalements')
    .insert({ auteur_id: user.id, cible_type: type, cible_id: cible, motif, libelle })
    .select('id')
    .single()
  // 23505 : ce joueur a déjà un signalement en cours sur la même cible, inutile d'en créer un second
  if (error?.code === '23505') return { ok: true }
  if (error || !cree) {
    console.error('[signaler] création :', error?.message)
    return echec
  }

  const objet = type === 'joueur' ? 'Joueur' : 'Ligue'
  await creerNotification({
    userId: ADMIN_ID,
    type: 'site',
    titre: 'Nouveau signalement',
    message: `${objet} « ${libelle} » : ${motif}`,
    lien: '/admin/signalements',
    cle: `signalement:${cree.id}`,
  })
  await envoyerEmailAuJoueur(
    ADMIN_ID,
    'Nouveau signalement à examiner',
    `<p>${objet} signalé : <strong>${echapper(libelle)}</strong><br>Motif : ${echapper(motif)}</p>
     <p><a href="https://projectendzone.fr/admin/signalements">Ouvrir la page des signalements</a></p>`
  )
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
