export interface ResumeEquipe {
  texte: string
  forces?: string[]
  faiblesses?: string[]
  historique?: string
}

export const RESUMES_EQUIPES: Record<string, ResumeEquipe> = {
  BUF: {
    texte: "Nouveau n°1 après une victoire à Denver le jour de Noël, la plus importante de leur saison. Buffalo est désormais vu comme le favori pour remporter l'AFC.",
    forces: ['Josh Allen', "Résistance mentale face à l'adversité"],
    faiblesses: ['Un manque de caractère dans les saisons passées'],
    historique: "⭐ Josh Allen, élu MVP de la ligue pour la saison 2024.",
  },
  CHI: {
    texte: "Une victoire 21-19 contre Green Bay, bâtie sur un jeu au sol obstiné et un arrêt décisif sur une conversion à deux points.",
    forces: ["Jeu au sol (D'Andre Swift)", 'Culture de groupe'],
    faiblesses: ['Jeu aérien irrégulier'],
  },
  SF: {
    texte: "Battus à Kansas City, où leur attaque a été limitée à 9 points. Ils perdent deux places, mais restent dans le trio de tête.",
    forces: ['Expérience', 'Équipe très complète'],
    faiblesses: ['Un blocage mental face aux Chiefs'],
  },
  DET: {
    texte: "Une nouvelle victoire contre les Giants lundi soir. L'attaque n'explose plus, mais l'équipe reste régulière et finit les matchs devant.",
    forces: ['Régularité', 'Défense solide'],
    faiblesses: ['Blessures à la ligne offensive'],
  },
  SEA: {
    texte: "Une victoire contre les Rams : Seattle a retrouvé son jeu au sol, sa défense tient bon et Jaxon Smith-Njigba brille.",
    forces: ['Jaxon Smith-Njigba', 'Défense', 'Jeu au sol retrouvé'],
    faiblesses: ['Départs parfois lents dans les matchs'],
    historique: "🏆 Vainqueur du Super Bowl LX (saison 2025), leur 2e titre après celui de 2013.",
  },
  KC: {
    texte: "Une victoire surprise contre San Francisco, dont l'attaque est restée à 9 points : un bond de 9 places porté par une défense en pleine montée.",
    forces: ['Défense en progression', 'Expérience'],
    faiblesses: ['Attaque en difficulté'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2023, l'une des équipes les plus titrées de la décennie.",
  },
  JAX: {
    texte: "Une victoire accrochée contre Dallas dimanche soir, obtenue grâce à quelques arrêts défensifs décisifs.",
    forces: ['Défense', 'Capacité à tenir bon'],
    faiblesses: ['Ligne offensive inquiétante'],
  },
  DEN: {
    texte: "Battus à domicile par Buffalo le jour de Noël, trop crispés dans la dernière phase du match.",
    forces: ['Capacité à gagner dans le dernier quart-temps', 'Bo Nix'],
    faiblesses: ['Manque de sang-froid dans les moments clés'],
  },
  MIN: {
    texte: "Une défaite à domicile contre Washington. L'attaque manque d'identité et la défense est un cran en dessous de son meilleur niveau.",
    forces: ['Défense encore très bonne'],
    faiblesses: ['Attaque sans identité', 'Peu de réussite dans les moments clés'],
  },
  CAR: {
    texte: "Une victoire à Pittsburgh face à la pire attaque de la ligue. Attention : blitzer Bryce Young peut dérégler leur attaque.",
    forces: ['Attaque explosive quand elle tourne', 'Bryce Young'],
    faiblesses: ['Vulnérable aux blitz', 'Défense inégale'],
  },
  CIN: {
    texte: "Une large victoire à Indianapolis, avec un jeu au sol retrouvé et quatre passes de touchdown de Joe Burrow.",
    forces: ['Joe Burrow', 'Jeu au sol retrouvé'],
    faiblesses: ['Dépendance aux gros jeux'],
  },
  NYG: {
    texte: "Battus lundi soir à Detroit malgré une belle remontée. J.J. McCarthy s'est cassé le pouce et manquera le match à Dallas.",
    forces: ['Esprit de combat', 'Saison positive pour les fans'],
    faiblesses: ['Pas de jeu au sol', 'Blessure de McCarthy'],
  },
  GB: {
    texte: "Une défaite 21-19 à Chicago, marquée par neuf pénalités et une conversion à deux points manquée.",
    forces: ['Toujours dans la course aux playoffs'],
    faiblesses: ['Pénalités', 'Jeu au sol'],
  },
  WAS: {
    texte: "Une victoire surprise à Minnesota, grâce à des jeux créatifs et du talent dans les moments décisifs. Washington gagne 6 places.",
    forces: ['Jeux créatifs en fin de match'],
    faiblesses: ['Irrégularité', "Avenir de l'entraîneur incertain"],
  },
  LA: {
    texte: "Les Rams ont poussé Seattle presque jusqu'au bout, mais leur attaque manque d'armes explosives. Les playoffs semblent hors de portée.",
    forces: ['Capacité à rivaliser avec un rival de division'],
    faiblesses: ["Manque d'armes explosives", 'Nombreuses blessures'],
    historique: "⭐ Matthew Stafford, élu MVP de la ligue pour la saison 2025.",
  },
  NYJ: {
    texte: "Une victoire écrasante contre les Patriots, malgré la sortie précoce de Geno Smith : l'attaque a joué à son meilleur niveau.",
    forces: ["Nombreux joueurs d'attaque de talent"],
    faiblesses: ['Saison décevante (6-9)'],
  },
  LV: {
    texte: "Une victoire contre les Titans avec un Fernando Mendoza très efficace, qui s'appuie sur Brock Bowers et Ashton Jeanty.",
    forces: ['Brock Bowers', 'Fernando Mendoza', 'Défense en progrès'],
    faiblesses: ['Victoires surtout contre des équipes du bas de classement'],
  },
  CLE: {
    texte: "Battus à Baltimore en prolongation. Le jeu de passe, avec Shedeur Sanders, et la ligne offensive ont fait défaut.",
    forces: ['Défense'],
    faiblesses: ['Jeu de passe', 'Ligne offensive'],
  },
  NE: {
    texte: "Une lourde défaite chez les Jets, un match à oublier pour les Patriots.",
    forces: ['Combativité face aux gros adversaires'],
    faiblesses: ['Manque de régularité face aux équipes plus faibles'],
  },
  NO: {
    texte: "Une victoire facile contre Arizona, avec une belle sortie offensive de Spencer Rattler. Les Saints jouent mieux depuis quelques semaines.",
    forces: ['Attaque en forme', 'Spencer Rattler'],
    faiblesses: ['Avenir du staff incertain'],
  },
  TEN: {
    texte: "Une défaite à Las Vegas : l'attaque a mis trop de temps à se lancer et Cam Ward a perdu un ballon décisif.",
    forces: ['Cam Ward'],
    faiblesses: ['Attaque en panne au début', 'Interception décisive'],
  },
  TB: {
    texte: "Une victoire propre à Atlanta, avec Baker Mayfield efficace et Sean Tucker en vedette, alors que les Bucs étaient déjà éliminés.",
    forces: ['Baker Mayfield', 'Sean Tucker'],
    faiblesses: ['Déjà éliminés des playoffs'],
  },
  BAL: {
    texte: "Une première vraie victoire, en prolongation contre Cleveland, sur un field goal gagnant. Les Ravens remontent de 6 places.",
    forces: ['Capacité à réagir après un effondrement'],
    faiblesses: ['Effondrements en fin de match', 'Avenir du coach en question'],
    historique: "⭐ Lamar Jackson, élu MVP de la ligue pour la saison 2023 (son 2e titre de MVP).",
  },
  DAL: {
    texte: "Une défaite contre Jacksonville, malgré quatre quarts-temps de combat et une vraie chance de l'emporter. Douze pénalités ont coûté cher.",
    forces: ['Capacité à produire des points', 'Caleb Downs'],
    faiblesses: ['Erreurs et pénalités', 'Décisions discutables'],
  },
  IND: {
    texte: "Une défaite contre Cincinnati. Anthony Richardson continue son audition jusqu'à la fin de la saison.",
    forces: ['Jeunes joueurs qui donnent le maximum'],
    faiblesses: ['Défense contre la course', "Irrégularité d'Anthony Richardson"],
  },
  PIT: {
    texte: "Battus par Carolina malgré une défense de très haut niveau. Les joueurs critiquent ouvertement l'attaque et le manque de direction.",
    forces: ['Défense'],
    faiblesses: ['Attaque en grande difficulté', 'Tensions dans le vestiaire'],
  },
  HOU: {
    texte: "Une victoire à Philadelphie, sous la pluie, décrochée grâce à un touchdown dans la dernière minute.",
    forces: ['Capacité à finir les matchs'],
    faiblesses: ['Saison décevante (6-9)'],
  },
  PHI: {
    texte: "Battus par Houston sur un touchdown dans la dernière minute, avec un effectif très diminué.",
    forces: ['Combativité malgré les absences'],
    faiblesses: ['Effectif très diminué'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2024, leur 2e titre après celui de 2017.",
  },
  LAC: {
    texte: "Une victoire à Miami dans un match surnommé le « Toilet Bowl », qui éloigne probablement les Chargers du premier choix de la draft.",
    forces: ['Victoire importante pour le moral'],
    faiblesses: ['Saison très décevante (3-12)'],
  },
  MIA: {
    texte: "Battus par les Chargers (1-14). Les joueurs ne veulent pas perdre volontairement et se battent chaque semaine.",
    forces: ['Combativité', 'Quelques jeunes talents des deux côtés du ballon'],
    faiblesses: ['Pas encore de victoires'],
  },
  ATL: {
    texte: "Battus à domicile par Tampa Bay, avec Daniel Jones titulaire à la place d'Andy Dalton. Les Falcons perdent 4 places.",
    forces: ['Aucune vraie satisfaction cette semaine'],
    faiblesses: ['Attaque sans vie', 'Choix du quarterback discutable'],
  },
  ARI: {
    texte: "Battus de 25 points à La Nouvelle-Orléans, avec trois interceptions de Carson Beck. Jeremiyah Love a trouvé un peu de succès.",
    forces: ['Jeremiyah Love'],
    faiblesses: ['Trois interceptions de Carson Beck', 'Beaucoup de problèmes à régler'],
  },
}
