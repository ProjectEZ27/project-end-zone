// Catalogue des badges (validé avec Romain). Aperçu réservé à l'admin.
export type BadgePalmares = {
  nom: string
  famille: 'carriere' | 'perf' | 'fun' | 'honneurs'
  groupe: string
  regle: string
  seuils?: number[]
  unite?: string
  secret?: boolean
  astuce?: string
  saisonProchaine?: boolean
  image: string
}

export const NIVEAUX = ['bronze', 'argent', 'or', 'platine'] as const
export const NOMS_NIVEAUX = ['Bronze', 'Argent', 'Or', 'Platine']

export const FAMILLES: { id: BadgePalmares['famille']; nom: string; intro: string }[] = [
  { id: 'carriere', nom: 'Carrière', intro: 'Ton histoire sur le site : débuts, présence, ancienneté.' },
  { id: 'perf', nom: 'Performances', intro: 'Ton niveau de jeu, de Bronze à Platine ou en badges uniques.' },
  { id: 'fun', nom: 'Défis fun', intro: 'Défis par équipes, calendrier et clins d’œil.' },
  { id: 'honneurs', nom: 'Honneurs', intro: 'Les titres et distinctions rares.' },
]

export const BADGES: BadgePalmares[] = [
 {
  "nom": "Fiche joueur",
  "famille": "carriere",
  "groupe": "Débuts",
  "regle": "Remplir son profil : pseudo, avatar et équipe favorite",
  "image": "67_fiche_joueur"
 },
 {
  "nom": "Premier pronostic",
  "famille": "carriere",
  "groupe": "Débuts",
  "regle": "Poster son tout premier pronostic",
  "image": "02_premier_pronostic"
 },
 {
  "nom": "Touchdown",
  "famille": "carriere",
  "groupe": "Débuts",
  "regle": "Réussir son premier bon pronostic",
  "image": "05_touchdown"
 },
 {
  "nom": "Kickoff",
  "famille": "carriere",
  "groupe": "Débuts",
  "regle": "Pronostiquer dès la semaine 1.",
  "image": "41_kickoff"
 },
 {
  "nom": "Soirée d'ouverture",
  "famille": "carriere",
  "groupe": "Débuts",
  "regle": "Avoir pronostiqué le match d'ouverture de la saison.",
  "image": "42_ouverture"
 },
 {
  "nom": "Régularité",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Pronostiquer 4 semaines d'affilée",
  "image": "07_regularite"
 },
 {
  "nom": "Playoffs",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Pronostiquer tous les matchs des playoffs.",
  "image": "43_playoffs"
 },
 {
  "nom": "Finale",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Avoir pronostiqué la finale (le Super Bowl).",
  "image": "44_finale"
 },
 {
  "nom": "Supporter",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Pronostiquer au moins 15 des 17 matchs de saison régulière de son équipe favorite (environ 88 %). Un niveau de plus à chaque saison réussie : Platine en 4 saisons.",
  "seuils": [
   1,
   2,
   3,
   4
  ],
  "unite": "saisons",
  "image": "49_supporter"
 },
 {
  "nom": "Comeback",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Revenir pronostiquer après 4 semaines d'absence",
  "image": "45_comeback"
 },
 {
  "nom": "Dernier round",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Pronostiquer tous les matchs de la dernière semaine de la saison régulière.",
  "image": "54_dernier_round"
 },
 {
  "nom": "Rookie",
  "famille": "carriere",
  "groupe": "Ancienneté",
  "regle": "Première saison sur le site",
  "image": "01_rookie"
 },
 {
  "nom": "Vétéran",
  "famille": "carriere",
  "groupe": "Ancienneté",
  "regle": "Revenir pour une 2e saison",
  "image": "46_veteran"
 },
 {
  "nom": "Dynastie",
  "famille": "carriere",
  "groupe": "Ancienneté",
  "regle": "Présent depuis 3 saisons ou plus",
  "image": "47_dynastie"
 },
 {
  "nom": "Fan",
  "famille": "carriere",
  "groupe": "Ancienneté",
  "regle": "Pronostiquer au moins 90 % des matchs de la saison régulière.",
  "seuils": [
   1,
   2,
   3,
   4
  ],
  "unite": "saisons",
  "image": "11_fan_nfl"
 },
 {
  "nom": "Esprit d'équipe",
  "famille": "carriere",
  "groupe": "Communauté",
  "regle": "Créer une ligue",
  "image": "15_esprit_equipe"
 },
 {
  "nom": "Coach adjoint",
  "famille": "carriere",
  "groupe": "Communauté",
  "regle": "Avoir envoyé un signalement de problème ou une idée d'amélioration retenue par l'administrateur",
  "image": "40_coach_adjoint"
 },
 {
  "nom": "Série de la saison",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Badge de fin de saison : votre meilleure série de bons pronostics d'affilée",
  "image": "09_hot_streak"
 },
 {
  "nom": "Précision de la saison",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Badge de fin de saison : votre taux de réussite sur la saison",
  "image": "06_precision"
 },
 {
  "nom": "Solide",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Semaines de saison régulière avec plus de 75 % de bons pronostics.",
  "seuils": [
   2,
   6,
   12,
   20
  ],
  "unite": "semaines solides",
  "image": "08_solide"
 },
 {
  "nom": "Infaillible",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Semaine parfaite : tous les matchs de la semaine justes.",
  "image": "14_infaillible"
 },
 {
  "nom": "Expert",
  "famille": "perf",
  "groupe": "Volume et flair",
  "regle": "Bons pronostics cumulés.",
  "seuils": [
   100,
   190,
   380,
   570
  ],
  "unite": "bons pronostics",
  "image": "17_expert"
 },
 {
  "nom": "Outsider",
  "famille": "perf",
  "groupe": "Saison prochaine (barème des cotes)",
  "regle": "Bons pronostics sur l'outsider d'un match",
  "seuils": [
   15,
   30,
   60,
   95
  ],
  "unite": "outsiders trouvés",
  "saisonProchaine": true,
  "image": "37_outsider"
 },
 {
  "nom": "Exploit",
  "famille": "perf",
  "groupe": "Saison prochaine (barème des cotes)",
  "regle": "Avoir trouvé un outsider à 20 pts (écart de cote de 4,00 ou plus).",
  "saisonProchaine": true,
  "image": "36_exploit"
 },
 {
  "nom": "Chasseur de cotes",
  "famille": "perf",
  "groupe": "Saison prochaine (barème des cotes)",
  "regle": "Points gagnés en plus grâce aux outsiders (les points au-dessus de 10 sur chaque bon prono)",
  "seuils": [
   50,
   120,
   250,
   400
  ],
  "unite": "points bonus",
  "saisonProchaine": true,
  "image": "38_chasseur_de_cotes"
 },
 {
  "nom": "Banco",
  "famille": "perf",
  "groupe": "Secrets",
  "regle": "Trouver 3 outsiders à 15 pts ou plus la même semaine.",
  "secret": true,
  "saisonProchaine": true,
  "image": "39_banco"
 },
 {
  "nom": "Clutch",
  "famille": "perf",
  "groupe": "Matchs ciblés",
  "regle": "Bons pronostics sur les matchs de playoffs",
  "seuils": [
   5,
   10,
   20,
   30
  ],
  "unite": "bons pronostics en playoffs",
  "image": "52_clutch"
 },
 {
  "nom": "Prime time",
  "famille": "perf",
  "groupe": "Matchs ciblés",
  "regle": "Bons pronostics sur un match de prime time de la semaine.",
  "seuils": [
   17,
   35,
   70,
   105
  ],
  "unite": "bons pronostics",
  "image": "51_prime_time"
 },
 {
  "nom": "Derby",
  "famille": "perf",
  "groupe": "Matchs ciblés",
  "regle": "Bons pronostics sur les matchs entre équipes d'une même division",
  "seuils": [
   32,
   64,
   128,
   190
  ],
  "unite": "bons pronostics",
  "image": "53_derby"
 },
 {
  "nom": "Overtime",
  "famille": "perf",
  "groupe": "Secrets",
  "regle": "Avoir trouvé des matchs allés en prolongation",
  "secret": true,
  "image": "56_overtime"
 },
 {
  "nom": "Roi de la jungle",
  "famille": "fun",
  "groupe": "Familles d'équipes",
  "regle": "Semaine sans faute sur tous les matchs des félins (Bengals, Lions, Jaguars, Panthers), avec au moins 3 matchs de la famille dans la semaine.",
  "seuils": [
   4,
   9,
   15,
   22
  ],
  "unite": "semaines sans faute",
  "image": "57_roi_de_la_jungle"
 },
 {
  "nom": "Volière",
  "famille": "fun",
  "groupe": "Familles d'équipes",
  "regle": "Semaine sans faute sur tous les matchs des oiseaux (Ravens, Seahawks, Eagles, Falcons, Cardinals), avec au moins 3 matchs de la famille dans la semaine.",
  "seuils": [
   3,
   7,
   11,
   16
  ],
  "unite": "semaines sans faute",
  "image": "58_voliere"
 },
 {
  "nom": "Tour du monde",
  "famille": "fun",
  "groupe": "Familles d'équipes",
  "regle": "Équipes maîtrisées (au moins 65 % de leurs matchs de saison régulière trouvés), parmi les 32. Le calcul se fait à la fin de la saison régulière. Une fois maîtrisée, une équipe reste acquise pour les saisons suivantes.",
  "seuils": [
   10,
   20,
   26,
   30
  ],
  "unite": "équipes sur 32",
  "image": "16_tour_du_monde"
 },
 {
  "nom": "Globe-trotter",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir trouvé tous les matchs joués hors des États-Unis sur une saison.",
  "image": "59_globe_trotter"
 },
 {
  "nom": "Thanksgiving",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Bons pronostics sur les matchs de Thanksgiving.",
  "image": "60_thanksgiving"
 },
 {
  "nom": "Noël",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir plus de 75 % de bons pronostics sur la semaine de jeu de Noël (du jeudi au mardi, celle qui contient le 25 décembre).",
  "image": "61_noel"
 },
 {
  "nom": "Halloween",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir plus de 75 % de bons pronostics sur la semaine de jeu d'Halloween (du jeudi au mardi, celle qui contient le 31 octobre).",
  "image": "62_halloween"
 },
 {
  "nom": "Black Friday",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir trouvé le match du vendredi après Thanksgiving.",
  "image": "63_black_friday"
 },
 {
  "nom": "Samedi soir",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Bons pronostics sur les matchs joués le samedi soir.",
  "image": "64_samedi_soir"
 },
 {
  "nom": "Réveillon",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir trouvé au moins un match joué le 31 décembre ou le 1er janvier.",
  "image": "66_reveillon"
 },
 {
  "nom": "Premier choix de draft",
  "famille": "fun",
  "groupe": "Pour rire",
  "regle": "Finir parmi les 10 % derniers joueurs actifs du classement général d'une saison",
  "image": "65_premier_choix"
 },
 {
  "nom": "Girouette",
  "famille": "fun",
  "groupe": "Pour rire",
  "regle": "Avoir changé son pronostic avant le coup d'envoi sur plus de la moitié des matchs d'une même semaine de saison régulière",
  "secret": true,
  "image": "24_girouette"
 },
 {
  "nom": "Fumble",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Semaine de saison régulière d'au moins 10 matchs où tous les pronostics sont justes, sauf un des 2 derniers matchs de la semaine (le Sunday Night ou le Monday Night).",
  "secret": true,
  "image": "25_fumble"
 },
 {
  "nom": "Noctambule",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Pronostiquer entre 2 h et 5 h du matin.",
  "secret": true,
  "image": "26_noctambule"
 },
 {
  "nom": "Two-minute warning",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Pronostiquer dans la dernière minute avant le coup d'envoi.",
  "secret": true,
  "image": "27_two_minute_warning"
 },
 {
  "nom": "Lève-tôt",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Saison régulière uniquement. Pronostiquer tous les matchs de la semaine le mardi matin, dès que les pronostics sont ouverts et jusqu'à 12 h, puis ne plus y toucher jusqu'au dernier match de la semaine.",
  "secret": true,
  "image": "28_leve_tot"
 },
 {
  "nom": "Pile ou face",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Avoir trouvé le bon résultat d'un match où les deux équipes ont la même cote",
  "seuils": [
   3,
   7,
   13,
   20
  ],
  "unite": "matchs trouvés",
  "secret": true,
  "saisonProchaine": true,
  "image": "29_pile_ou_face"
 },
 {
  "nom": "Vendredi 13",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Trouver le bon résultat avec un pronostic posté un vendredi 13 et plus modifié ensuite.",
  "secret": true,
  "image": "30_vendredi_13"
 },
 {
  "nom": "Pleine lune",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Avoir au moins un bon pronostic sur un match joué un soir de pleine lune",
  "secret": true,
  "image": "31_pleine_lune"
 },
 {
  "nom": "Champion",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "1er du classement général d'une saison",
  "image": "12_champion"
 },
 {
  "nom": "MVP",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir trouvé, avant la saison, le joueur élu MVP de la NFL (avec l'année de la saison)",
  "image": "19_mvp"
 },
 {
  "nom": "Podium",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "Finir 2e ou 3e du classement général d'une saison, avec l'année et le rang",
  "image": "35_podium"
 },
 {
  "nom": "Leader",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "Gagner une ligue sur une saison (ligue de 5 joueurs actifs minimum). La taille de la plus grosse ligue gagnée s'affiche sur le badge.",
  "image": "13_leader"
 },
 {
  "nom": "Élite",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "Finir la saison parmi les 10 % meilleurs joueurs actifs du classement général",
  "image": "68_elite"
 },
 {
  "nom": "Pionnier",
  "famille": "honneurs",
  "groupe": "Rares",
  "regle": "Avoir joué la saison 2026",
  "image": "32_pionnier"
 },
 {
  "nom": "Prophète",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir trouvé, en début de saison, le vainqueur du Super Bowl (avec l'année de la saison)",
  "image": "33_prophete"
 },
 {
  "nom": "Oracle",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir trouvé, juste avant les playoffs, le vainqueur du Super Bowl (avec l'année de la saison)",
  "image": "21_oracle"
 },
 {
  "nom": "Doublé",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir réussi 2 des 3 pronostics anticipés (Prophète, MVP, Oracle) la même saison",
  "image": "22_double"
 },
 {
  "nom": "Triplé",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir réussi les 3 pronostics anticipés (Prophète, MVP, Oracle) la même saison.",
  "secret": true,
  "image": "23_triple"
 },
 {
  "nom": "Fondateur",
  "famille": "honneurs",
  "groupe": "Rares",
  "regle": "Réservé au créateur du site",
  "secret": true,
  "image": "34_fondateur"
 }
]