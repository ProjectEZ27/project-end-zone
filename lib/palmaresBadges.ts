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
  "regle": "Pronostiquer dès la semaine 1. Badge unique, sans compteur.",
  "image": "41_kickoff"
 },
 {
  "nom": "Soirée d'ouverture",
  "famille": "carriere",
  "groupe": "Débuts",
  "regle": "Avoir pronostiqué le match d'ouverture de la saison. Badge unique, sans compteur.",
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
  "regle": "Pronostiquer tous les matchs des playoffs. Badge unique, sans compteur.",
  "image": "43_playoffs"
 },
 {
  "nom": "Finale",
  "famille": "carriere",
  "groupe": "Présence",
  "regle": "Avoir pronostiqué la finale (le Super Bowl). Badge unique : le nombre de finales pronostiquées s'affiche en dessous, toutes saisons.",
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
  "regle": "Pronostiquer tous les matchs de la dernière semaine de la saison régulière. Badge unique, sans compteur.",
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
  "regle": "Pronostiquer au moins 90 % des matchs de la saison régulière. Un niveau de plus à chaque saison réussie : Platine en 4 saisons.",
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
  "regle": "Avoir envoyé un signalement de problème ou une idée d'amélioration retenue par l'administrateur (attribué à la main)",
  "image": "40_coach_adjoint"
 },
 {
  "nom": "Série de la saison",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Badge de fin de saison : votre meilleure série de bons pronostics d'affilée, avec l'année (ex. « 17 d'affilée · 2026 »). La statistique reste aussi sur le profil, avec le record de la carrière.",
  "astuce": "Donné à tous les joueurs à la fin de la saison.",
  "image": "09_hot_streak"
 },
 {
  "nom": "Précision de la saison",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Badge de fin de saison : votre taux de réussite sur la saison, avec l'année (ex. « 67 % · 2026 »), pour tous les joueurs. La statistique reste aussi sur le profil.",
  "astuce": "Un bon joueur est autour de 67 %.",
  "image": "06_precision"
 },
 {
  "nom": "Solide",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Semaines de saison régulière avec plus de 75 % de bons pronostics (au moins 13 sur 16, 12 sur 15, 11 sur 14, 10 sur 13), cumulées sur toutes les saisons",
  "seuils": [
   2,
   6,
   12,
   20
  ],
  "unite": "semaines solides",
  "astuce": "Un joueur à 67 % réussit environ 3 semaines solides par saison : Platine à 20 demande plusieurs saisons. À confirmer, ou badge unique avec compteur.",
  "image": "08_solide"
 },
 {
  "nom": "Infaillible",
  "famille": "perf",
  "groupe": "Séries et précision",
  "regle": "Semaine parfaite : tous les matchs de la semaine justes. Un seul badge : le nombre de fois où vous l'avez réussi s'affiche en dessous.",
  "astuce": "Extrêmement rare : environ une semaine parfaite par saison dans tout un groupe, parfois aucune.",
  "image": "14_infaillible"
 },
 {
  "nom": "Expert",
  "famille": "perf",
  "groupe": "Volume et flair",
  "regle": "Bons pronostics cumulés, toutes saisons",
  "seuils": [
   100,
   190,
   380,
   570
  ],
  "unite": "bons pronostics",
  "astuce": "285 pronostics par saison à 67 % de réussite font environ 191 bons : Bronze en milieu de saison 1, Argent fin de saison 1, Or fin de saison 2, Platine fin de saison 3.",
  "image": "17_expert"
 },
 {
  "nom": "Outsider",
  "famille": "perf",
  "groupe": "Saison prochaine (barème des cotes)",
  "regle": "Bons pronostics sur l'outsider d'un match (l'équipe qui vaut plus de 10 pts)",
  "seuils": [
   15,
   30,
   60,
   95
  ],
  "unite": "outsiders trouvés",
  "astuce": "En moyenne, 1 pronostic sur 4,5 est un outsider et il gagne 1 fois sur 2 : environ 31 outsiders trouvés par saison.",
  "saisonProchaine": true,
  "image": "37_outsider"
 },
 {
  "nom": "Exploit",
  "famille": "perf",
  "groupe": "Saison prochaine (barème des cotes)",
  "regle": "Avoir trouvé un outsider à 20 pts (écart de cote de 4,00 ou plus). Badge unique : le nombre d'exploits s'affiche en dessous, toutes saisons.",
  "astuce": "Très rare : quelques matchs par saison ont un tel écart, et le favori gagne presque toujours. Compté en total toutes saisons.",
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
  "astuce": "Exemple : un outsider à 16 pts rapporte 6 points bonus. Environ 31 outsiders trouvés par saison, soit 90 à 150 points bonus par saison.",
  "saisonProchaine": true,
  "image": "38_chasseur_de_cotes"
 },
 {
  "nom": "Banco",
  "famille": "perf",
  "groupe": "Secrets",
  "regle": "Trouver 3 outsiders à 15 pts ou plus la même semaine. Badge unique et secret : le nombre de semaines banco s'affiche en dessous.",
  "secret": true,
  "astuce": "Badge secret, très rare.",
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
  "astuce": "13 matchs de playoffs par saison, environ 10 trouvés (environ 77 % sur Wild Card et Divisional, 62 % ensuite).",
  "image": "52_clutch"
 },
 {
  "nom": "Prime time",
  "famille": "perf",
  "groupe": "Matchs ciblés",
  "regle": "Bons pronostics sur les 3 matchs de prime time de la semaine, tous vers 2 h 20 du matin en France : celui du jeudi soir, le dernier match du dimanche (dans la nuit du dimanche au lundi) et celui du lundi soir",
  "seuils": [
   17,
   35,
   70,
   105
  ],
  "unite": "bons pronostics",
  "astuce": "Environ 52 matchs par saison, environ 35 trouvés à 67 %.",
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
  "astuce": "Environ 96 matchs de division par saison, environ 64 trouvés à 67 %.",
  "image": "53_derby"
 },
 {
  "nom": "Overtime",
  "famille": "perf",
  "groupe": "Secrets",
  "regle": "Avoir trouvé des matchs allés en prolongation. Badge unique et secret : le nombre de matchs en prolongation trouvés s'affiche en dessous, toutes saisons.",
  "secret": true,
  "astuce": "Environ 22 matchs par saison vont en prolongation, environ 11 trouvés (50 %, car ce sont des matchs très serrés).",
  "image": "56_overtime"
 },
 {
  "nom": "Roi de la jungle",
  "famille": "fun",
  "groupe": "Familles d'équipes",
  "regle": "Semaine sans faute sur tous les matchs des félins (Bengals, Lions, Jaguars, Panthers), avec au moins 3 matchs de la famille dans la semaine. On compte le nombre de semaines réussies, toutes saisons.",
  "seuils": [
   4,
   9,
   15,
   22
  ],
  "unite": "semaines sans faute",
  "astuce": "Environ 4 semaines sans faute par saison à 67 % de réussite : Platine demande environ 5 saisons et demie, un badge long à obtenir voulu comme ça.",
  "image": "57_roi_de_la_jungle"
 },
 {
  "nom": "Volière",
  "famille": "fun",
  "groupe": "Familles d'équipes",
  "regle": "Semaine sans faute sur tous les matchs des oiseaux (Ravens, Seahawks, Eagles, Falcons, Cardinals), avec au moins 3 matchs de la famille dans la semaine. On compte le nombre de semaines réussies, toutes saisons.",
  "seuils": [
   3,
   7,
   11,
   16
  ],
  "unite": "semaines sans faute",
  "astuce": "Environ 3 semaines sans faute par saison à 67 % de réussite : Platine demande environ 5 saisons, un badge long à obtenir voulu comme ça.",
  "image": "58_voliere"
 },
 {
  "nom": "Tour du monde",
  "famille": "fun",
  "groupe": "Familles d'équipes",
  "regle": "Équipes maîtrisées (au moins 65 % de leurs matchs trouvés sur une saison), parmi les 32. Une fois maîtrisée, une équipe reste acquise. Niveau Émeraude secret à 32 équipes : invisible pour les joueurs, il se débloque tout seul.",
  "seuils": [
   10,
   20,
   26,
   30
  ],
  "unite": "équipes sur 32",
  "astuce": "Seuils inchangés mais équipe maîtrisée à 65 % : c'est plus dur qu'avec 60 %, à revoir après une saison de données. Les 32 sont quasi impossibles : c'est le futur niveau Émeraude, caché.",
  "image": "16_tour_du_monde"
 },
 {
  "nom": "Globe-trotter",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir trouvé tous les matchs joués hors des États-Unis sur une saison. Badge unique : le nombre de saisons réussies s'affiche en dessous.",
  "astuce": "7 à 9 matchs hors des États-Unis par saison : tous les trouver est très rare (3 à 6 % de chances par saison à 67 % de réussite). Le calendrier change chaque année.",
  "image": "59_globe_trotter"
 },
 {
  "nom": "Thanksgiving",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Bons pronostics sur les matchs de Thanksgiving. Un seul badge : le nombre de matchs trouvés s'affiche en dessous.",
  "astuce": "3 matchs chaque année.",
  "image": "60_thanksgiving"
 },
 {
  "nom": "Noël",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir plus de 75 % de bons pronostics sur la semaine de jeu de Noël (du jeudi au mardi, celle qui contient le 25 décembre). Badge unique : le nombre de saisons réussies s'affiche en dessous.",
  "astuce": "Plus de 75 % veut dire au moins 10 sur 13, 11 sur 14, 12 sur 15 ou 13 sur 16, selon le nombre de matchs de la semaine.",
  "image": "61_noel"
 },
 {
  "nom": "Halloween",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir plus de 75 % de bons pronostics sur la semaine de jeu d'Halloween (du jeudi au mardi, celle qui contient le 31 octobre). Badge unique : le nombre de saisons réussies s'affiche en dessous.",
  "astuce": "Plus de 75 % veut dire au moins 10 sur 13, 11 sur 14, 12 sur 15 ou 13 sur 16, selon le nombre de matchs de la semaine.",
  "image": "62_halloween"
 },
 {
  "nom": "Black Friday",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir trouvé le match du vendredi après Thanksgiving. Un seul badge : le nombre de matchs trouvés s'affiche en dessous.",
  "astuce": "1 match par saison, et seulement les années où il est programmé : compté en total toutes saisons.",
  "image": "63_black_friday"
 },
 {
  "nom": "Samedi soir",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Bons pronostics sur les matchs joués le samedi soir ou dans la nuit du samedi au dimanche. Un seul badge : le nombre de matchs trouvés s'affiche en dessous.",
  "astuce": "Surtout en décembre et en janvier. Le nombre de matchs change selon les saisons.",
  "image": "64_samedi_soir"
 },
 {
  "nom": "Réveillon",
  "famille": "fun",
  "groupe": "Calendrier",
  "regle": "Avoir trouvé au moins un match joué le 31 décembre ou le 1er janvier. Un seul badge : le nombre de matchs trouvés s'affiche en dessous, toutes saisons. À confirmer.",
  "astuce": "Dépend du calendrier : certaines années il y a plusieurs matchs ces jours-là, d'autres années aucun. À vérifier sur les prochains calendriers.",
  "image": "66_reveillon"
 },
 {
  "nom": "Premier choix de draft",
  "famille": "fun",
  "groupe": "Pour rire",
  "regle": "Finir parmi les 10 % derniers joueurs actifs du classement général d'une semaine (90 % des joueurs actifs sont devant vous). Badge unique : le nombre de fois s'affiche en dessous. À confirmer. Idée à part : un badge du même genre dans les ligues (le dernier de la ligue), visible seulement par les membres de la ligue.",
  "astuce": "Avec 20 joueurs actifs, cela fait les 2 derniers de la semaine. Le pourcentage s'adapte tout seul quand le site grandit.",
  "image": "65_premier_choix"
 },
 {
  "nom": "Girouette",
  "famille": "fun",
  "groupe": "Pour rire",
  "regle": "Avoir changé son pronostic avant le coup d'envoi sur plus de la moitié des matchs d'une même semaine (chaque match compte une seule fois, même si on change 6 fois d'avis sur lui). Badge unique et secret, sans compteur.",
  "secret": true,
  "astuce": "À confirmer : dépend de la possibilité de modifier un pronostic.",
  "image": "24_girouette"
 },
 {
  "nom": "Fumble",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Semaine d'au moins 10 matchs où tous les pronostics sont justes, sauf un des 2 derniers matchs de la semaine (en général le Monday Night). Badge unique et secret : le nombre de fois où vous l'avez vécu s'affiche en dessous.",
  "secret": true,
  "astuce": "Très rare : environ une fois tous les 10 ans à 67 % de réussite, une fois tous les 8 ans pour un très bon joueur.",
  "image": "25_fumble"
 },
 {
  "nom": "Noctambule",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Pronostiquer entre 2 h et 5 h du matin. Badge unique et secret, sans compteur.",
  "secret": true,
  "image": "26_noctambule"
 },
 {
  "nom": "Two-minute warning",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Pronostiquer dans la dernière minute avant le coup d'envoi. Badge unique et secret, sans compteur.",
  "secret": true,
  "astuce": "Maximum 18, soit une fois par semaine.",
  "image": "27_two_minute_warning"
 },
 {
  "nom": "Lève-tôt",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Saison régulière uniquement. Pronostiquer tous les matchs de la semaine le mardi matin, dès que les pronostics sont ouverts et jusqu'à 12 h, puis ne plus y toucher jusqu'au dernier match de la semaine. Badge unique et secret : le nombre de semaines réussies s'affiche en dessous.",
  "secret": true,
  "astuce": "Une fois par semaine de saison régulière au maximum. Il faut que les pronostics s'ouvrent le mardi matin et qu'on soit là avant midi.",
  "image": "28_leve_tot"
 },
 {
  "nom": "Pile ou face",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Avoir trouvé le bon résultat d'un match où les deux équipes ont presque la même cote (10 points chacune, ou très proches). Rien à voir avec les ligues. Badge unique et secret : le nombre de matchs trouvés s'affiche en dessous, toutes saisons.",
  "secret": true,
  "astuce": "Dépend du nouveau barème des cotes de 2027 : on ne sait pas encore combien de matchs auront deux équipes à 10 points.",
  "saisonProchaine": true,
  "image": "29_pile_ou_face"
 },
 {
  "nom": "Vendredi 13",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Avoir un pronostic pour la semaine d'un vendredi 13 (pronostic posté ce jour-là, ou modifié ce jour-là et laissé tel quel jusqu'au match). Badge unique et secret : le compteur gagne 1 point par vendredi 13, pas par match pronostiqué, cumulé sur toutes les saisons.",
  "secret": true,
  "astuce": "1 ou 2 par saison, parfois aucun.",
  "image": "30_vendredi_13"
 },
 {
  "nom": "Pleine lune",
  "famille": "fun",
  "groupe": "Secrets",
  "regle": "Avoir au moins un bon pronostic sur un match joué un soir de pleine lune. C'est la date officielle du match qui compte (le soir américain) : un match joué dans la nuit du jeudi au vendredi en France est un match du jeudi soir, donc il ne compte pas si la pleine lune tombe le vendredi. Badge unique et secret : le compteur gagne 1 point par soir de pleine lune, pas par pronostic.",
  "secret": true,
  "astuce": "Environ 5 pleines lunes pendant une saison.",
  "image": "31_pleine_lune"
 },
 {
  "nom": "Champion",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "1er du classement général d'une saison, avec l'année de la saison sur le badge",
  "image": "12_champion"
 },
 {
  "nom": "MVP",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir choisi, avant la saison, le joueur élu MVP de la NFL (avec l'année de la saison)",
  "image": "19_mvp"
 },
 {
  "nom": "Podium",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "Finir 2e ou 3e du classement général d'une saison, avec l'année et le rang (le 1er reçoit Champion, pas Podium)",
  "image": "35_podium"
 },
 {
  "nom": "Leader",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "Gagner une ligue sur une saison (ligue de 5 joueurs actifs minimum). La taille de la plus grosse ligue gagnée et l'année s'affichent (ex. « Leader sur 300 · 2026 »).",
  "image": "13_leader"
 },
 {
  "nom": "Élite",
  "famille": "honneurs",
  "groupe": "Saison",
  "regle": "Finir la saison parmi les 10 % meilleurs joueurs actifs du classement général (avec l'année de la saison). Badge unique, sans compteur.",
  "astuce": "Avec 20 joueurs actifs, cela fait les 2 meilleurs, donc presque comme le Podium. Le badge prend son sens quand le site grandit : le pourcentage s'adapte tout seul.",
  "image": "68_elite"
 },
 {
  "nom": "Pionnier",
  "famille": "honneurs",
  "groupe": "Rares",
  "regle": "Avoir joué la saison 2026, la dernière avec l'ancien barème (1 point par bon prono)",
  "image": "32_pionnier"
 },
 {
  "nom": "Prophète",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir choisi, en début de saison, le vainqueur du Super Bowl (avec l'année de la saison)",
  "image": "33_prophete"
 },
 {
  "nom": "Oracle",
  "famille": "honneurs",
  "groupe": "Pronostics anticipés",
  "regle": "Avoir choisi, juste avant les playoffs, le vainqueur du Super Bowl (avec l'année de la saison)",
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
  "regle": "Avoir réussi les 3 pronostics anticipés (Prophète, MVP, Oracle) la même saison. Le Triplé donne aussi le Doublé.",
  "secret": true,
  "image": "23_triple"
 },
 {
  "nom": "Fondateur",
  "famille": "honneurs",
  "groupe": "Rares",
  "regle": "Réservé au créateur du site, attribué à la main. Invisible pour tous les autres joueurs : seul son propriétaire le voit, même son nom.",
  "secret": true,
  "image": "34_fondateur"
 }
]
