export interface ResumeEquipe {
  texte: string
  forces?: string[]
  faiblesses?: string[]
  historique?: string
}

export const RESUMES_EQUIPES: Record<string, ResumeEquipe> = {
  SF: {
    texte: "Menés de 14 points en seconde période, les 49ers renversent Seattle (20-17) avec Mac Jones à la place de Brock Purdy. Leur ligne défensive, devenue étonnamment profonde, est désormais leur plus grand atout.",
    forces: ['Équipe la plus complète de la ligue', 'Ligne défensive profonde'],
    faiblesses: ['Absence de Brock Purdy sur ce match'],
  },
  BUF: {
    texte: "Une victoire serrée contre Kansas City (13-10) le soir de Thanksgiving, dans des conditions météo très difficiles. Le niveau de jeu de Josh Allen cette saison suscite toutefois des inquiétudes.",
    forces: ['Défense solide', 'Capacité à gagner les matchs serrés'],
    faiblesses: ['Josh Allen en dessous de son niveau de MVP'],
    historique: "⭐ Josh Allen, élu MVP de la ligue pour la saison 2024.",
  },
  KC: {
    texte: "Une courte défaite à Buffalo (13-10) sous une météo extrême, marquée par quelques petites erreurs. NFL.com les fait tout de même monter d'une place et les attend encore au premier plan en janvier.",
    forces: ['Défense solide', 'Potentiel pour les playoffs'],
    faiblesses: ['Petites erreurs dans les moments clés', 'Attaque discrète à Buffalo'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2023, l'une des équipes les plus titrées de la décennie.",
  },
  CHI: {
    texte: "Une remontée folle dans le dernier quart-temps pour battre Detroit (39-35) le jour de Thanksgiving. Les Bears montrent qu'ils ne lâchent jamais rien.",
    forces: ['Force de caractère', 'Attaque capable de remontées'],
    faiblesses: ['35 points encaissés contre Detroit'],
  },
  DET: {
    texte: "Une défaite cruelle contre Chicago (39-35) après avoir cédé dans le dernier quart-temps. L'attaque reste très régulière et variée.",
    forces: ['Attaque régulière et variée'],
    faiblesses: ['Défense en difficulté', 'Avance perdue en fin de match'],
  },
  JAX: {
    texte: "Une victoire tranquille à domicile contre Tennessee (37-20), qui permet de rebondir et de battre les Titans pour la deuxième fois de la saison.",
    forces: ['Domination à domicile', 'Maîtrise face aux équipes plus faibles'],
    faiblesses: ['Succès obtenu contre un adversaire modeste'],
  },
  MIN: {
    texte: "Une victoire plus serrée qu'espéré contre Atlanta (28-14), débloquée par trois ballons récupérés par la défense dans le dernier quart-temps. L'attaque cherche encore ses marques avec Kirk Cousins.",
    forces: ['Défense', 'Ballons récupérés dans les moments clés'],
    faiblesses: ['Attaque encore en rodage'],
  },
  CIN: {
    texte: "Une victoire contre La Nouvelle-Orléans (19-9) grâce à une défense qui a tenu bon. Pour le deuxième match de suite sous la pluie, l'attaque a peiné à marquer.",
    forces: ['Défense solide sur ce match'],
    faiblesses: ['Attaque en difficulté par mauvais temps'],
  },
  NYG: {
    texte: "Un succès à Indianapolis (34-30) arraché grâce à un retour de punt jusqu'à l'en-but. Les Giants s'adaptent au niveau de leur adversaire mais continuent de gagner.",
    forces: ['Capacité à gagner les matchs serrés', 'Équipes spéciales décisives'],
    faiblesses: ['Niveau de jeu irrégulier'],
  },
  DEN: {
    texte: "Une lourde défaite à Pittsburgh (27-5) sous une météo difficile, avec une attaque totalement perdue. Bo Nix a notamment lancé une interception retournée en touchdown par Jalen Ramsey.",
    forces: ['Défense redoutable'],
    faiblesses: ['Jeu au sol insuffisant', 'Jeu à la passe en difficulté'],
  },
  LA: {
    texte: "Une victoire contre Green Bay (26-13) portée par les 184 yards au sol de Blake Corum, la cinquième de rang. Une série de matchs relevés va maintenant tester cet élan.",
    forces: ['Duo de coureurs Corum et Williams', 'Défense qui monte en puissance'],
    faiblesses: ['Peu de menaces chez les receveurs'],
    historique: "⭐ Matthew Stafford, élu MVP de la ligue pour la saison 2025.",
  },
  PIT: {
    texte: "Plus forte progression de la semaine : juste après leur séparation avec Aaron Rodgers, les Steelers écrasent Denver (27-5) avec deux touchdowns marqués par la défense.",
    forces: ['Défense agressive', 'Quelques grosses actions en attaque'],
    faiblesses: ['Régularité à confirmer sans Aaron Rodgers'],
  },
  CAR: {
    texte: "Une démonstration à Tampa Bay (38-20), avec 198 yards au sol et 3 touchdowns pour Chuba Hubbard. La défense a aussi mis Baker Mayfield à terre six fois et l'a intercepté à deux reprises.",
    forces: ['Jeu au sol', 'Pression défensive'],
    faiblesses: ['Régularité à confirmer'],
  },
  SEA: {
    texte: "Une défaite à San Francisco (20-17) après avoir compté 14 points d'avance. Sam Darnold, revenu de blessure, reste titulaire malgré les doutes qui l'entourent.",
    forces: ['Défense toujours solide', 'Jaxon Smith-Njigba'],
    faiblesses: ['Quarterback sous pression et pertes de balle', 'Attaque trop dépendante d’un seul receveur'],
    historique: "🏆 Vainqueur du Super Bowl LX (saison 2025), leur 2e titre après celui de 2013.",
  },
  GB: {
    texte: "Une prestation décevante à Los Angeles (défaite 26-13) qui fragilise les espoirs de playoffs. Micah Parsons a fait son retour avec un sack.",
    forces: ['Retour de Micah Parsons'],
    faiblesses: ['Dépendance au jeu à la passe', 'Pertes de balle'],
  },
  HOU: {
    texte: "Une victoire en prolongation contre Baltimore (26-23) après une remontée, avec des équipes spéciales décisives. Les Texans restent en vie dans la course aux playoffs.",
    forces: ['C.J. Stroud', 'Botteur Ka’imi Fairbairn décisif'],
    faiblesses: ['Marge d’erreur très réduite'],
  },
  LV: {
    texte: "Un succès à Cleveland (16-13) sous la pluie, le premier en carrière pour le jeune quarterback Fernando Mendoza.",
    forces: ['Fernando Mendoza prometteur', 'Occasions bien exploitées'],
    faiblesses: ['Espoirs de playoffs très minces'],
  },
  CLE: {
    texte: "Une défaite contre Las Vegas (16-13) doublée d'une importante blessure au genou du quarterback Deshaun Watson en toute fin de match.",
    forces: ['Calendrier à venir favorable'],
    faiblesses: ['Blessure de Deshaun Watson', 'Attaque fragilisée'],
  },
  WAS: {
    texte: "Une troisième victoire de suite, en Arizona (27-17), pour une équipe qui se bat chaque semaine. La course au titre de division reste ouverte.",
    forces: ['Combativité', 'Bonne série en cours'],
    faiblesses: ['Marge de manœuvre réduite'],
  },
  TB: {
    texte: "Une nette défaite à domicile contre Carolina (38-20), avec un Baker Mayfield en grande difficulté. Les espoirs de playoffs s'éloignent fortement.",
    faiblesses: ['Baker Mayfield en difficulté', 'Pression défensive insuffisante'],
  },
  NE: {
    texte: "Une large victoire chez les Chargers (35-10), avec 4 touchdowns pour Rhamondre Stevenson et une prestation solide de Tommy DeVito en l'absence de Drake Maye.",
    forces: ['Rhamondre Stevenson', 'Retours de blessure'],
    faiblesses: ['Défense encore fragile', 'Absence de Drake Maye'],
  },
  NYJ: {
    texte: "Une victoire sérieuse à Miami (23-12), la deuxième de rang, portée par une défense très active.",
    forces: ['Défense', 'David Bailey, jeune défenseur en vue'],
    faiblesses: ['Attaque encore limitée'],
  },
  PHI: {
    texte: "Une remontée spectaculaire à Dallas (39-38), conclue par un coup de pied de 59 yards de Jake Elliott à deux secondes de la fin.",
    forces: ['Combativité', 'Longues passes vers DeVonta Smith'],
    faiblesses: ['38 points encaissés à Dallas'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2024, leur 2e titre après celui de 2017.",
  },
  DAL: {
    texte: "Plus forte chute de la semaine : malgré une attaque prolifique, la défense laisse filer le match à domicile contre Philadelphie (39-38).",
    forces: ['Attaque prolifique'],
    faiblesses: ['Défense incapable de tenir une avance'],
  },
  IND: {
    texte: "Une courte défaite contre les Giants (34-30), mais un bel état d'esprit avec le retour d'Anthony Richardson comme titulaire.",
    forces: ['Jonathan Taylor au sol', 'Combativité'],
    faiblesses: ['Absence de plusieurs joueurs majeurs'],
  },
  TEN: {
    texte: "Une défaite logique à Jacksonville (37-20). Le quarterback Cam Ward continue néanmoins de progresser, notamment avec Carnell Tate.",
    forces: ['Progression de Cam Ward'],
    faiblesses: ['Défense en grande difficulté'],
  },
  BAL: {
    texte: "Une septième défaite de suite, en prolongation à Houston (26-23), après avoir mené 20-6 et vu un coup de pied potentiellement gagnant être contré.",
    faiblesses: ['Avances gaspillées', 'Saison à la dérive'],
    historique: "⭐ Lamar Jackson, élu MVP de la ligue pour la saison 2023 (son 2e titre de MVP).",
  },
  ATL: {
    texte: "Un bon début de match gâché à Minnesota (défaite 28-14) par les trois interceptions et le ballon perdu de Michael Penix Jr.",
    forces: ['Bijan Robinson', 'Pression sur le quarterback adverse'],
    faiblesses: ['Pertes de balle du quarterback'],
  },
  MIA: {
    texte: "Une défaite à domicile contre les Jets (23-12). La défense reste accrocheuse, mais l'attaque menée par Kyle McCord peine énormément.",
    forces: ['Défense accrocheuse'],
    faiblesses: ['Attaque très limitée'],
  },
  NO: {
    texte: "Une défaite à Cincinnati (19-9) qui confirme une mauvaise passe, entre un Tyler Shough mal à l'aise et des choix offensifs critiqués.",
    faiblesses: ['Attaque en panne', 'Défense affaiblie'],
  },
  ARI: {
    texte: "Une défaite contre Washington (27-17) avec six ballons perdus, dont trois interceptions de Josh Johnson. Son remplaçant Kedon Slovis a provoqué un bref sursaut.",
    forces: ['Résistance malgré les erreurs'],
    faiblesses: ['Pertes de balle', 'Instabilité au poste de quarterback'],
  },
  LAC: {
    texte: "Une nouvelle correction, à domicile contre New England (35-10), qui envoie les Chargers à la dernière place du classement.",
    faiblesses: ['Défense dépassée', 'Équipe sans dynamique'],
  },
}
