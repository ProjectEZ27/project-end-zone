export interface ResumeEquipe {
  texte: string
  forces?: string[]
  faiblesses?: string[]
  historique?: string
}

export const RESUMES_EQUIPES: Record<string, ResumeEquipe> = {
  SF: {
    texte: "Victoire jeudi soir contre les Chargers, avec trois possessions d'avance en fin de match. Toujours l'équipe la plus complète et la plus professionnelle de la ligue (13-1).",
    forces: ['Équipe la plus complète', 'Expérience et résilience'],
    faiblesses: ['Effectif le plus âgé de la ligue'],
  },
  BUF: {
    texte: "Plus belle victoire de la saison contre les Bears, qui met fin à leur série de huit succès, grâce à une seconde mi-temps offensive. Josh Allen retrouve son meilleur niveau et Buffalo a de vraies chances de gagner l'AFC (12-2).",
    forces: ['Attaque explosive en seconde mi-temps', 'Josh Allen de retour à son meilleur'],
    faiblesses: ['Début de match parfois lent'],
    historique: "⭐ Josh Allen, élu MVP de la ligue pour la saison 2024.",
  },
  CHI: {
    texte: "Courte défaite à Buffalo qui stoppe leur série de huit victoires. Les Bears ont tenu tête à la deuxième meilleure équipe et ne méritent pas de reculer (11-3).",
    forces: ['Très bonne équipe', 'Combativité'],
    faiblesses: ['Attaque irrégulière sur quatre quarts-temps', 'Marge de progression'],
  },
  DET: {
    texte: "Victoire à Minnesota (27-24) dans un duel de division. Malgré les blessures, les Lions restent l'équipe la plus régulière derrière San Francisco, avec une défense en nette progression (11-3).",
    forces: ['Régularité', 'Défense en forte progression'],
    faiblesses: ['Nombreuses blessures'],
  },
  MIN: {
    texte: "Défaite à domicile contre les Lions (27-24), décevante mais honorable. Les Vikings devraient jouer à l'extérieur dès le premier tour des playoffs (10-4).",
    forces: ['Défense solide'],
    faiblesses: ['La défense ne suffit plus pour quatre quarts-temps', 'Ajustements tardifs face aux meilleures équipes'],
  },
  JAX: {
    texte: "Victoire à Houston (16-10) avec Quinn Ewers au poste de quarterback, grâce à la défense. Deuxième titre de division de suite dans l'AFC Sud (10-4).",
    forces: ['Défense', 'Résilience'],
    faiblesses: ['Niveau du quarterback remplaçant', 'Doutes pour le mois de janvier'],
  },
  DEN: {
    texte: "Succès sur le terrain des Raiders, décroché grâce à un nouveau drive gagnant de Bo Nix, dans un match où la défense n'a pas dominé. Ce n'est pas joli, mais les victoires s'enchaînent (11-3).",
    forces: ['Bo Nix décisif en fin de match', 'Sens de la victoire'],
    faiblesses: ['Matchs souvent très serrés'],
  },
  SEA: {
    texte: "Victoire à Philadelphie après un début de match très faible. L'attaque de Sam Darnold s'est réveillée en seconde mi-temps, sans dépendre uniquement de Jaxon Smith-Njigba (9-5).",
    forces: ['Attaque qui trouve son rythme', 'Sam Darnold'],
    faiblesses: ['Débuts de match trop timides'],
    historique: "🏆 Vainqueur du Super Bowl LX (saison 2025), leur 2e titre après celui de 2013.",
  },
  CAR: {
    texte: "Large victoire contre les Bengals, qui ont encaissé 45 points, et titre de division dans la NFC Sud. 97 points marqués en deux semaines pour une attaque redoutable (8-6).",
    forces: ['Attaque en pleine forme', 'Titre de division'],
    faiblesses: ['Défense imparfaite'],
  },
  NYG: {
    texte: "Victoire 21-13 contre les Browns après avoir pris le dessus en seconde mi-temps. Les Giants ont quasiment gagné la NFC Est : une équipe diminuée par les blessures mais très dure au combat (8-5-1).",
    forces: ['Dureté physique', 'Jeu au sol en seconde mi-temps'],
    faiblesses: ['Effectif touché par les blessures'],
  },
  GB: {
    texte: "Bonne réaction après la défaite contre Buffalo : succès 28-7 contre Miami, avec un jeu de passe rapide et plus de courses. Trois matchs décisifs pour la qualification (8-6).",
    forces: ['Contrôle du ballon', 'Jeu de passe rapide'],
    faiblesses: ['Qualification pas encore assurée'],
  },
  CLE: {
    texte: "Défaite 21-13 à New York. Trois pertes de balle de Shedeur Sanders ont cassé l'élan, et la défense n'a pas su arrêter le jeu au sol (8-6).",
    forces: ['Bon rythme offensif avant ce match'],
    faiblesses: ['Pertes de balle', 'Défense contre la course'],
  },
  NE: {
    texte: "Victoire 23-20 à Kansas City avec Tommy DeVito à la place de Drake Maye blessé, grâce à un drive gagnant dans la dernière minute. Un retour en playoffs devient possible (8-6).",
    forces: ['Défense en progrès', 'Équipe solidaire autour du remplaçant'],
    faiblesses: ['Absence de Drake Maye (blessé à la jambe)'],
  },
  CIN: {
    texte: "Défaite à Carolina en encaissant 45 points. Les Bengals sont fragiles quand ils ne produisent ni jeux explosifs ni ballons récupérés (9-5).",
    forces: ['Jeux explosifs', 'Joe Burrow'],
    faiblesses: ['Défense fragile en décembre', 'Dépendent des ballons récupérés'],
  },
  KC: {
    texte: "Deuxième défaite de suite, 23-20 contre New England à domicile. Les choix d'Andy Reid dans les moments clés sont critiqués et l'attaque inquiète (9-5).",
    forces: ['Expérience', 'Régularité en playoffs'],
    faiblesses: ['Attaque en difficulté', 'Décisions de fin de match'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2023, l'une des équipes les plus titrées de la décennie.",
  },
  LA: {
    texte: "Victoire à domicile contre Dallas avec 30 points marqués, grâce à une défense qui a gêné Dak Prescott. Il faudrait un petit miracle pour atteindre les playoffs (8-6).",
    forces: ['Défense contre la passe', 'Attaque patiente'],
    faiblesses: ['Plafond limité', 'Place en playoffs très compliquée'],
    historique: "⭐ Matthew Stafford, élu MVP de la ligue pour la saison 2025.",
  },
  LV: {
    texte: "Défaite à domicile contre Denver, après un match accroché terminé par un drive gagnant de Bo Nix. Bon match de Fernando Mendoza et signes encourageants sous Klint Kubiak (5-9).",
    forces: ['Combativité', 'Fernando Mendoza en progrès'],
    faiblesses: ['Trop peu de victoires'],
  },
  NYJ: {
    texte: "Victoire facile à Arizona malgré trois pertes de balle de Geno Smith. Cade Klubnik a lancé sa première passe de touchdown en carrière (5-9).",
    forces: ['Domination face à Arizona'],
    faiblesses: ['Pertes de balle de Geno Smith', 'Saison décevante'],
  },
  PIT: {
    texte: "Match nul 13-13 contre Baltimore, dans un duel très pauvre en attaque. Les Steelers restent en course pour les playoffs mais leur attaque inquiète (8-5-1).",
    forces: ['Toujours en course pour les playoffs'],
    faiblesses: ['Attaque très limitée', 'Pas de solution évidente'],
  },
  WAS: {
    texte: "Défaite à domicile contre Atlanta (3-10 avant le match), qui pèse lourd pour l'avenir de Dan Quinn. Le rookie Sonny Styles a toutefois brillé avec son premier touchdown (6-7-1).",
    forces: ['Sonny Styles, rookie en vue'],
    faiblesses: ['Défaite contre une équipe à 3-10', 'Espoirs de playoffs minces'],
  },
  TEN: {
    texte: "Victoire contre Indianapolis, portée par Cam Ward et par de jeunes joueurs qui font des différences. Une équipe de plus en plus agréable à regarder (3-11).",
    forces: ['Cam Ward', 'Jeunes joueurs en progrès'],
    faiblesses: ['Déjà éliminés des playoffs'],
  },
  NO: {
    texte: "Victoire à Tampa Bay, la première fois depuis la semaine 6 que les Saints gardent une avance à l'extérieur, grâce à un match énorme de Chase Young (4-10).",
    forces: ['Chase Young dominant'],
    faiblesses: ['Saison qui devrait mener à des changements'],
  },
  IND: {
    texte: "Défaite à Tennessee : dominés d'entrée, les Colts ont manqué de temps pour finir leur remontée. L'audition d'Anthony Richardson reste la principale raison de les regarder (4-10).",
    forces: ['Jeunes joueurs qui se battent'],
    faiblesses: ['Début de match raté', 'Déjà éliminés des playoffs'],
  },
  TB: {
    texte: "Effondrement contre les Saints : les Bucs menaient 17-6 et ont fini par perdre. Baker Mayfield a de nouveau commis des erreurs et un changement d'entraîneur est probable (5-9).",
    forces: ['Baker Mayfield sous contrat'],
    faiblesses: ['Erreurs de Baker Mayfield', 'Attaque à rebâtir'],
  },
  HOU: {
    texte: "Défaite 16-10 contre les Jaguars de Quinn Ewers, un nouveau point bas. L'avenir de DeMeco Ryans est désormais évoqué (5-9).",
    faiblesses: ['Problèmes dans plusieurs secteurs', 'Forte régression en 2026'],
  },
  DAL: {
    texte: "Défaite à Los Angeles : une défense très faible qui rend respectable n'importe quelle attaque adverse, et une attaque incapable de porter l'équipe (5-9).",
    faiblesses: ['Défense très faible', 'Attaque limitée'],
  },
  ATL: {
    texte: "Victoire surprise à Washington grâce à Andy Dalton, dans un match sans enjeu. Beaucoup d'efforts pour une équipe déjà hors course (4-10).",
    forces: ['Andy Dalton en forme', 'Effort maximal'],
    faiblesses: ['Déjà éliminés des playoffs'],
  },
  PHI: {
    texte: "Défaite à domicile contre Seattle après deux quarts-temps et demi solides, avec un bon plan de jeu face à Joe Milton III. Les Eagles ont fini par craquer (4-10).",
    forces: ['Bon plan de jeu', 'Joe Milton III'],
    faiblesses: ['Écroulement en fin de match', 'Saison décevante'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2024, leur 2e titre après celui de 2017.",
  },
  BAL: {
    texte: "Match nul 13-13 à Pittsburgh qui met fin à une série de huit défaites. Pas de quoi se réjouir, mais c'est mieux qu'une nouvelle défaite (4-9-1).",
    forces: ['Combativité'],
    faiblesses: ['Attaque quasi absente', 'Saison très décevante'],
    historique: "⭐ Lamar Jackson, élu MVP de la ligue pour la saison 2023 (son 2e titre de MVP).",
  },
  LAC: {
    texte: "Défaite jeudi soir contre San Francisco : bon début de match, puis un jeu trop prudent et une défense sans réponse. Justin Herbert n'a pas perdu le ballon (2-12).",
    forces: ['Justin Herbert sans perte de balle'],
    faiblesses: ['Jeu trop prudent', 'Ballons lâchés par Quentin Johnston'],
  },
  MIA: {
    texte: "Défaite 28-7 à Green Bay. Malik Willis est revenu et a lancé un touchdown à Kevin Coleman Jr., mais la reconstruction de l'effectif sera longue (1-13).",
    forces: ['Retour de Malik Willis'],
    faiblesses: ['Effectif à reconstruire'],
  },
  ARI: {
    texte: "Lourde défaite à domicile contre les Jets. Les jeunes receveurs Harrison Wallace III et Reggie Virgil ont chacun marqué, mais les problèmes sont nombreux (4-10).",
    forces: ['Jeunes receveurs prometteurs'],
    faiblesses: ['Nombreux problèmes à régler'],
  },
}