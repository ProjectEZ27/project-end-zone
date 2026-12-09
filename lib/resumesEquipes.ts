export interface ResumeEquipe {
  texte: string
  forces?: string[]
  faiblesses?: string[]
  historique?: string
}

export const RESUMES_EQUIPES: Record<string, ResumeEquipe> = {
  SF: {
    texte: "Victoire 33-23 chez les Giants (11-1). NFL.com voit toujours en San Francisco l’équipe la plus complète de la ligue.",
    forces: ['Attaque très efficace', 'Brock Purdy en candidat MVP', 'Pass rush en progrès'],
  },
  CHI: {
    texte: "Victoire 27-9 contre Jacksonville sous la pluie (10-2), avec encore quelques actions décisives de Caleb Williams.",
    forces: ['Caleb Williams', 'Défense en progrès', 'Capacité à surmonter les difficultés'],
  },
  KC: {
    texte: "Victoire en prime time chez les Rams (9-3), avec 399 yards gagnés contre une bonne défense.",
    forces: ['Défense en pleine montée en puissance', 'Patrick Mahomes en rythme'],
    faiblesses: ['Interceptions'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2023, l'une des équipes les plus titrées de la décennie.",
  },
  MIN: {
    texte: "Large succès 30-17 contre Carolina (9-3), porté par les 219 yards de Justin Jefferson. Andrew Van Ginkel, meilleur sackeur de l’équipe, va toutefois manquer la fin de saison.",
    forces: ['Attaque en plein réveil', 'Justin Jefferson'],
    faiblesses: ['Perte d’Andrew Van Ginkel (épaule)'],
  },
  BUF: {
    texte: "Défaite 26-24 chez les Patriots (10-2), qui battent Buffalo pour la deuxième fois cette saison.",
    forces: ['Prétendant au Super Bowl', 'Josh Allen'],
    faiblesses: ['Interceptions', 'Balayé par New England'],
    historique: "⭐ Josh Allen, élu MVP de la ligue pour la saison 2024.",
  },
  DET: {
    texte: "Victoire 20-12 à Atlanta (9-3), mais le tackle Penei Sewell s’est blessé au genou et devrait manquer le reste de la saison régulière.",
    forces: ['Défense en progrès', 'Retour de Kerby Joseph'],
    faiblesses: ['Accumulation des blessures'],
  },
  DEN: {
    texte: "Victoire écrasante 41-10 contre Miami (9-3), une réaction nette après la déconvenue à Pittsburgh.",
    forces: ['Capacité de réaction', 'Large succès offensif'],
    faiblesses: ['Régularité à confirmer'],
  },
  JAX: {
    texte: "Défaite 27-9 à Chicago sous la pluie (8-4), la deuxième en trois matchs.",
    forces: ['Trevor Lawrence, moteur de l’attaque'],
    faiblesses: ['Erreurs de Lawrence dans les défaites', 'Absences en attaque'],
  },
  SEA: {
    texte: "Démonstration 36-10 contre Dallas lundi soir (7-5), avec trois ballons récupérés par la défense. Seattle reste pour l’instant hors des places en playoffs.",
    forces: ['Domination des deux côtés du ballon', 'Pression défensive', 'Jeu au sol face à Dallas'],
    faiblesses: ['Attaque aérienne très centrée sur Smith-Njigba'],
    historique: "🏆 Vainqueur du Super Bowl LX (saison 2025), leur 2e titre après celui de 2013.",
  },
  PIT: {
    texte: "Victoire 13-10 contre Houston (8-4), la deuxième de suite, qui fait entrer Pittsburgh dans le top 10.",
    forces: ['Défense étouffante', 'Robustesse retrouvée'],
    faiblesses: ['Attaque peu prolifique'],
  },
  NYG: {
    texte: "Défaite 33-23 contre San Francisco (7-4-1) après une belle résistance.",
    forces: ['Combativité', 'Bons moments de J.J. McCarthy'],
    faiblesses: ['Jeu au sol absent', 'Irrégularité'],
  },
  CLE: {
    texte: "Victoire 27-10 contre Cincinnati (7-5) avec Shedeur Sanders au poste de quarterback, après la blessure de Deshaun Watson.",
    forces: ['Pass rush (5 sacks)', 'Shedeur Sanders', 'État d’esprit'],
    faiblesses: ['Perte de Deshaun Watson'],
  },
  CIN: {
    texte: "Défaite 27-10 à Cleveland (8-4) qui expose une trop grande dépendance au jeu de passe.",
    forces: ['Joe Burrow', 'Ja’Marr Chase'],
    faiblesses: ['Jeu au sol faible', 'Défense irrégulière', 'Attaque prévisible sans Tee Higgins'],
  },
  NE: {
    texte: "Victoire 26-24 contre Buffalo (7-5), la deuxième cette saison face aux Bills. Tommy DeVito réussit ses deux premières titularisations en remplacement de Drake Maye.",
    forces: ['Sang-froid de Tommy DeVito', 'Dynamique positive'],
    faiblesses: ['Absence de Drake Maye'],
  },
  LA: {
    texte: "La défaite de jeudi contre Kansas City (7-5) a montré les limites d’une attaque devenue très dépendante de la course.",
    forces: ['Jeu au sol', 'Capacité d’adaptation'],
    faiblesses: ['Attaque bridée'],
    historique: "⭐ Matthew Stafford, élu MVP de la ligue pour la saison 2025.",
  },
  GB: {
    texte: "Victoire 33-20 à La Nouvelle-Orléans (7-5), avec un Jordan Love très en réussite sur les passes longues.",
    forces: ['Jordan Love', 'Jeu de passe en profondeur'],
    faiblesses: ['Défense contre la course (246 yards concédés)'],
  },
  CAR: {
    texte: "Défaite nette 30-17 dans le Minnesota (6-6), une occasion manquée de s’affirmer.",
    forces: ['Bien placée dans une division faible'],
    faiblesses: ['Difficultés face aux meilleures équipes'],
  },
  HOU: {
    texte: "Défaite 13-10 à Pittsburgh (5-7) qui compromet presque totalement les espoirs de playoffs.",
    forces: ['Succès dans les airs', 'Défense correcte au tableau d’affichage'],
    faiblesses: ['Seulement 10 points marqués', 'Défense qui craque en fin de match'],
  },
  LV: {
    texte: "Semaine de repos (5-7) après la victoire surprise à Cleveland. Il reste cinq matchs pour entretenir l’élan et un mince espoir de playoffs.",
    forces: ['Fernando Mendoza, promesse d’avenir', 'Entraîneur Klint Kubiak'],
    faiblesses: ['Chances de playoffs très faibles'],
  },
  TB: {
    texte: "Victoire 20-12 contre les Chargers (4-8), avec un Baker Mayfield en net rebond.",
    forces: ['Rebond de Baker Mayfield', 'Encore en course dans la division'],
    faiblesses: ['Saison irrégulière du quarterback'],
  },
  NYJ: {
    texte: "Semaine de repos (4-8) abordée sur deux victoires de suite, avant de recevoir Denver.",
    forces: ['Deux victoires de suite'],
    faiblesses: ['Bilan encore négatif'],
  },
  IND: {
    texte: "Semaine de repos (3-9). Anthony Richardson a eu du temps en plus pour préparer le match contre Philadelphie.",
    forces: ['Prestation encourageante avant la pause', 'Temps de préparation'],
    faiblesses: ['Bilan de 3-9'],
  },
  TEN: {
    texte: "Victoire 27-20 contre Washington (2-10), avec une défense enfin au niveau et une attaque de Cam Ward qui progresse.",
    forces: ['Progrès de Cam Ward', 'Défense en nette amélioration dimanche'],
    faiblesses: ['Défense irrégulière jusqu’ici'],
  },
  NO: {
    texte: "Défaite 33-20 contre Green Bay (3-9), mais avec du mieux : Spencer Rattler a bien tenu son rôle en remplacement de Tyler Shough, blessé.",
    forces: ['Jeu au sol retrouvé', 'Mobilité de Spencer Rattler'],
    faiblesses: ['Pertes de balle en fin de match', 'Blessure de Tyler Shough'],
  },
  DAL: {
    texte: "Lourde défaite 36-10 à Seattle (5-8), en difficulté dans les trois phases du jeu.",
    forces: ['Bon début de match en attaque'],
    faiblesses: ['Défense très faible', 'Indiscipline', 'Jeu au sol absent'],
  },
  WAS: {
    texte: "Défaite surprise 27-20 chez les Titans (5-6-1), avec en plus une nouvelle sortie sur blessure de Jayden Daniels.",
    forces: ['Bonne dynamique le mois précédent'],
    faiblesses: ['Blessure de Jayden Daniels', 'Match sans énergie'],
  },
  ARI: {
    texte: "Victoire 39-38 contre Philadelphie (4-9), menée par Kedon Slovis pour sa première titularisation en NFL.",
    forces: ['Kedon Slovis', 'Éclosion de Reggie Virgil et Harrison Wallace III'],
    faiblesses: ['Saison globalement difficile'],
  },
  PHI: {
    texte: "Défaite 39-38 en Arizona (4-8) après un effondrement en fin de match.",
    forces: ['Quelques belles passes de Joe Milton III'],
    faiblesses: ['Effondrement au 4e quart-temps', 'Défense prise en défaut'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2024, leur 2e titre après celui de 2017.",
  },
  ATL: {
    texte: "Défaite 20-12 contre Detroit (3-9). Andy Dalton a remplacé Michael Penix Jr., blessé à l’épaule.",
    forces: ['Combativité'],
    faiblesses: ['Blessure de Michael Penix Jr.', 'Potentiel limité'],
  },
  BAL: {
    texte: "Semaine de repos (4-8), avec une série de sept défaites à interrompre sur les cinq derniers matchs.",
    forces: ['Lamar Jackson'],
    faiblesses: ['Sept défaites de suite'],
    historique: "⭐ Lamar Jackson, élu MVP de la ligue pour la saison 2023 (son 2e titre de MVP).",
  },
  LAC: {
    texte: "Défaite 20-12 à Tampa Bay (1-11). Le coordinateur offensif Mike McDaniel a été limogé lundi.",
    forces: ['Talent de Justin Herbert'],
    faiblesses: ['Interceptions', 'Instabilité du staff'],
  },
  MIA: {
    texte: "Lourde défaite 41-10 à Denver (1-11), qui fait tomber Miami à la dernière place.",
    forces: ['Défense qui maintenait l’équipe à flot jusqu’ici'],
    faiblesses: ['Attaque non compétitive', 'Blessure de Malik Willis'],
  },
}