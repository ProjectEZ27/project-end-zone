'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { traduireErreurAuth } from '@/lib/authErrors'

const SITE = 'https://projectendzone.fr'

function erreur(page: 'email' | 'mot-de-passe', message: string): never {
  redirect(`/compte/${page}?error=` + encodeURIComponent(message))
}

/** Vérifie le mot de passe actuel avant tout changement sensible. */
async function verifierMotDePasse(page: 'email' | 'mot-de-passe', motDePasse: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) redirect('/login')

  const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: motDePasse })
  if (error) {
    erreur(page, error.message === 'Invalid login credentials'
      ? 'Mot de passe actuel incorrect'
      : traduireErreurAuth(error.message))
  }
  return { supabase, email: user.email }
}

export async function changerEmail(formData: FormData) {
  const nouvelle = String(formData.get('email') ?? '').trim().toLowerCase()
  const actuel = String(formData.get('mot_de_passe_actuel') ?? '')

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nouvelle)) erreur('email', 'Adresse email invalide')

  const { supabase, email } = await verifierMotDePasse('email', actuel)
  if (nouvelle === email.toLowerCase()) erreur('email', "C'est déjà ton adresse actuelle")

  // L'adresse ne change qu'une fois le lien reçu par e-mail touché
  const { error } = await supabase.auth.updateUser(
    { email: nouvelle },
    { emailRedirectTo: `${SITE}/compte/email-confirme` },
  )
  if (error) erreur('email', traduireErreurAuth(error.message))

  redirect('/compte/email?ok=1')
}

export async function changerMotDePasse(formData: FormData) {
  const actuel = String(formData.get('mot_de_passe_actuel') ?? '')
  const nouveau = String(formData.get('nouveau') ?? '')
  const confirmation = String(formData.get('confirmation') ?? '')

  if (nouveau.length < 6) erreur('mot-de-passe', 'Le mot de passe doit faire au moins 6 caractères')
  if (nouveau !== confirmation) erreur('mot-de-passe', 'Les deux nouveaux mots de passe ne sont pas identiques')
  if (nouveau === actuel) erreur('mot-de-passe', "Le nouveau mot de passe doit être différent de l'ancien")

  const { supabase } = await verifierMotDePasse('mot-de-passe', actuel)
  const { error } = await supabase.auth.updateUser({ password: nouveau })
  if (error) erreur('mot-de-passe', traduireErreurAuth(error.message))

  redirect('/compte/mot-de-passe?ok=1')
}
