// Filtre des mots injurieux ou haineux dans les pseudos et les noms de ligue.
// Il bloque les cas évidents ; le bouton « Signaler » couvre le reste.

// Interdits seulement quand ils forment un mot entier (ex. « pute » mais pas « dispute »).
const MOTS_ENTIERS = [
  'bite', 'batard', 'bicot', 'branleur', 'branlette', 'chatte de ta mere', 'conard', 'conasse', 'couille', 'cul',
  'encule', 'enculee', 'enculer', 'enfoire', 'fdp', 'gouine', 'heil', 'kkk', 'merdeux', 'nazi', 'negre', 'negro',
  'nique', 'niquer', 'ntm', 'pede', 'pedo', 'porn', 'porno', 'pute', 'putain', 'salaud', 'salope', 'sexe', 'suce',
  'sucer', 'suceur', 'suceuse', 'tantouze', 'tapette', 'trouduc', 'trouducul', 'vagin', 'viol', 'violeur', 'youtre',
  'zoophile',
  'asshole', 'bitch', 'blowjob', 'cock', 'cunt', 'fag', 'penis', 'pussy', 'rapist', 'slut', 'whore',
]

// Interdits même collés à autre chose (ex. « SuperConnard99 ») : seulement des termes sans ambiguïté.
const MORCEAUX = [
  'connard', 'connasse', 'filsdepute', 'niquetamere', 'niquesamere', 'bougnoul', 'youpin', 'chinetoque', 'tarlouze',
  'pedophil', 'hitler', 'siegheil', 'nigger', 'nigga', 'faggot', 'motherfuck', 'fuck',
]

/** « nigger » → n+i+g{2,}e+r+ : les lettres répétées pour contourner le filtre sont reconnues. */
function motif(mot: string) {
  return mot
    .replace(/ /g, '')
    .replace(/(.)\1*/g, (suite, lettre: string) => `${lettre}{${suite.length},}`)
}

const ENTIERS = new RegExp(`^(?:${MOTS_ENTIERS.map(motif).join('|')})s*$`)
const COLLES = new RegExp(MORCEAUX.map(motif).join('|'))

const CHIFFRES: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's' }

function mots(texte: string, chiffresCommeLettres: boolean) {
  let t = texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/œ/g, 'oe')
  if (chiffresCommeLettres) t = t.replace(/[013457@$]/g, (c) => CHIFFRES[c])
  const bruts = t.split(/[^a-z]+/).filter(Boolean)
  // « c o n n a r d » : les lettres isolées à la suite sont recollées
  const resultat: string[] = []
  let isolees = ''
  for (const m of bruts) {
    if (m.length === 1) {
      isolees += m
    } else {
      if (isolees) resultat.push(isolees)
      isolees = ''
      resultat.push(m)
    }
  }
  if (isolees) resultat.push(isolees)
  return resultat
}

/** Vrai si le texte contient un mot injurieux ou haineux. */
export function contientMotInterdit(texte: string) {
  return [false, true].some((chiffresCommeLettres) => {
    const liste = mots(texte, chiffresCommeLettres)
    const colle = liste.join('')
    return liste.some((m) => ENTIERS.test(m)) || ENTIERS.test(colle) || COLLES.test(colle)
  })
}
