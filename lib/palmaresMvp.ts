// Compare le nom écrit par un joueur au MVP officiel : accents, majuscules et petites fautes sont tolérés.
import { POSTES, JOUEURS } from '@/lib/joueursMvp'

const normaliser = (nom: string) =>
  nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[.'’]/g, '').replace(/[^a-z ]/g, ' ')
    .split(/\s+/).filter(m => m && !['jr', 'sr', 'ii', 'iii', 'iv'].includes(m))

// Nombre de lettres à ajouter, retirer, remplacer ou inverser pour passer d'un mot à l'autre
function ecart(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}

export type Verdict = 'oui' | 'non' | 'douteux'

export function comparerMvp(saisi: string, officiel: string): Verdict {
  const s = normaliser(saisi)
  const o = normaliser(officiel)
  if (s.length === 0 || o.length === 0) return 'douteux'
  const sj = s.join('')
  const oj = o.join('')
  if (sj === oj) return 'oui'

  const connus = POSTES.flatMap(p => JOUEURS[p].map(j => normaliser(j.nom)))
  // Le nom d'un autre joueur de la liste, écrit exactement : c'est un autre joueur
  if (connus.some(c => c.join('') === sj)) return 'non'

  const nomO = o[o.length - 1]
  const nomS = s[s.length - 1]
  const unique = !connus.some(c => c[c.length - 1] === nomO && c.join('') !== oj)

  // Nom de famille seul (« Mahomes », « Mahommes »)
  if (s.length === 1) {
    if (ecart(sj, nomO) <= (nomO.length >= 5 ? 1 : 0)) return unique ? 'oui' : 'douteux'
    return ecart(sj, nomO) <= 2 || ecart(sj, o[0]) <= 1 ? 'douteux' : 'non'
  }
  // Prénom raccourci et nom exact (« Matt Stafford », « Pat Mahomes »)
  if (nomS === nomO && unique && s[0].length >= 3 && o[0].startsWith(s[0])) return 'oui'
  // Prénom et nom : une ou deux fautes (« Patrick Mahommes », « Patrik Mahomes »)
  const prenomProche = ecart(s[0], o[0]) <= 2 || (s[0].length === 1 && o[0].startsWith(s[0]))
  if (prenomProche && ecart(nomS, nomO) <= 2 && (ecart(sj, oj) <= 2 || s[0].length === 1)) return 'oui'
  return ecart(nomS, nomO) <= 2 || ecart(sj, oj) <= 4 ? 'douteux' : 'non'
}
