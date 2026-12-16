export interface ResumeEquipe {
  texte: string
  forces?: string[]
  faiblesses?: string[]
  historique?: string
}

export const RESUMES_EQUIPES: Record<string, ResumeEquipe> = {
  SF: {
    texte: "Une nouvelle victoire contre les Rams, qui leur offre le premier titre de division de la saison et confirme qu'ils sont la référence de la ligue.",
    forces: ['Équipe la plus complète de la ligue', 'Premier titre de division de la saison'],
  },
  BUF: {
    texte: "Menés 30-13 à Green Bay, les Bills ont réussi à renverser le match, une vraie réaction de caractère portée par Josh Allen.",
    forces: ['Mental sous pression', 'Josh Allen qui retrouve du rythme'],
    faiblesses: ['Défense qui inquiète encore'],
    historique: "⭐ Josh Allen, élu MVP de la ligue pour la saison 2024.",
  },
  CHI: {
    texte: "Une victoire contre Miami, mais les Bears ont du mal à écarter les équipes plus faibles depuis un mois.",
    forces: ['11 victoires pour 2 défaites'],
    faiblesses: ['Moins dominants face aux équipes inférieures'],
  },
  MIN: {
    texte: "Une victoire 10-9 à New England, peu convaincante en attaque mais assurée par une défense toujours excellente.",
    forces: ['Défense excellente'],
    faiblesses: ['Attaque en difficulté sur semaine courte'],
  },
  DET: {
    texte: "Une victoire de sept points contre Tennessee. Les Lions restent l'une des équipes les plus stables malgré les blessures qui s'accumulent.",
    forces: ['Régularité'],
    faiblesses: ['Accumulation de blessures clés'],
  },
  JAX: {
    texte: "Une victoire nette contre Pittsburgh sous la pluie, avec une défense très présente. Trevor Lawrence est en protocole commotion cérébrale.",
    forces: ['Défense en forme', 'Jeu physique sous la pluie'],
    faiblesses: ['Incertitude sur Trevor Lawrence'],
  },
  DEN: {
    texte: "Une courte victoire contre les Jets, sans éclat mais dans la continuité de leur façon de gagner depuis le début de saison.",
    forces: ['Capacité à gagner les matchs serrés'],
    faiblesses: ['Victoires sans éclat'],
  },
  SEA: {
    texte: "Une victoire contre les Giants, deuxième succès de suite contre une équipe de la NFC, avec un jeu au sol relancé et Jaxon Smith-Njigba en grande forme.",
    forces: ['Jeu au sol relancé', 'Jaxon Smith-Njigba'],
    faiblesses: ['Place en playoffs pas encore assurée'],
    historique: "🏆 Vainqueur du Super Bowl LX (saison 2025), leur 2e titre après celui de 2013.",
  },
  CLE: {
    texte: "Une victoire largement dominante contre Atlanta, avec un Shedeur Sanders en progrès et une défense toujours solide.",
    forces: ['Défense solide', 'Progression de Shedeur Sanders'],
    faiblesses: ['Deshaun Watson absent pour la saison'],
  },
  CIN: {
    texte: "Une victoire contre Kansas City dans les dernières secondes, grâce à un touchdown sur fumble récupéré, après la défaite à Cleveland.",
    forces: ['Défense opportuniste'],
    faiblesses: ['Dépendance au jeu aérien'],
  },
  KC: {
    texte: "Une défaite à Cincinnati, la deuxième en trois matchs sur des écarts d'une possession. Patrick Mahomes traverse aussi une période difficile.",
    forces: ['Expérience', 'Régularité en playoffs'],
    faiblesses: ['Mahomes en difficulté', 'Défaites serrées récentes'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2023, l'une des équipes les plus titrées de la décennie.",
  },
  PIT: {
    texte: "Une défaite sous la pluie à Jacksonville, où l'attaque est revenue à ses difficultés et où la défense n'a pas su arrêter le jeu au sol.",
    forces: ['Deux victoires de suite avant ce revers'],
    faiblesses: ['Attaque peu productive', 'Défense poreuse contre la course'],
  },
  NYG: {
    texte: "Une défaite à Seattle après une première mi-temps compétitive, la suite a montré leurs limites, à commencer par le poste de quarterback.",
    forces: ['Première saison réussie sous John Harbaugh'],
    faiblesses: ['Limites au poste de quarterback'],
  },
  CAR: {
    texte: "Une victoire contre La Nouvelle-Orléans avec 52 points marqués, qui rapproche Carolina d'un deuxième titre de suite dans la NFC South.",
    forces: ['Attaque explosive'],
    faiblesses: ['Défense défaillante', 'Irrégularité de semaine en semaine'],
  },
  NE: {
    texte: "Une courte défaite (9-10) contre Minnesota. La défense progresse mais l'attaque manque de puissance.",
    forces: ['Défense en progrès'],
    faiblesses: ['Attaque sans Drake Maye'],
  },
  GB: {
    texte: "Une défaite à domicile contre Buffalo après avoir mené 30-13, un revers lourd pour la course aux playoffs.",
    forces: ['Jordan Love et son jeu de passe en profondeur'],
    faiblesses: ['Un seul style de jeu', 'Défense fragile contre la course'],
  },
  TB: {
    texte: "Une victoire à Baltimore sur la dernière action, avec une passe de touchdown de Baker Mayfield pour Cade Otton.",
    forces: ['Baker Mayfield retrouve son niveau', 'Défense décisive dans les moments clés'],
    faiblesses: ['Bilan encore négatif (5-8)'],
  },
  WAS: {
    texte: "Une victoire utile contre Houston malgré seulement 65 yards de passe nets, grâce à la défense et à deux courses décisives de Jayden Daniels.",
    forces: ['Défense dans les moments clés', 'Jeu au sol'],
    faiblesses: ['Jeu aérien très faible'],
  },
  LA: {
    texte: "Une lourde défaite à San Francisco : l'attaque est bridée et la défense ne suffit plus face aux meilleures équipes.",
    forces: ['Jeu orienté vers la course'],
    faiblesses: ['Attaque limitée', 'Difficultés contre les meilleures équipes'],
    historique: "⭐ Matthew Stafford, élu MVP de la ligue pour la saison 2025.",
  },
  HOU: {
    texte: "Une défaite à Washington après des occasions manquées près de la ligne. Les playoffs paraissent désormais très lointains.",
    forces: ['Attaque aérienne parfois efficace'],
    faiblesses: ['Mauvaise conversion près de la ligne', 'Défaites serrées à répétition'],
  },
  NYJ: {
    texte: "Une nouvelle défaite en fin de match contre Denver, après avoir repris l'avantage grâce à un beau drive.",
    forces: ['Capacité à revenir dans le match'],
    faiblesses: ['Fins de match perdues', 'Choix défensifs risqués'],
  },
  IND: {
    texte: "Une victoire sur blanchissage à Philadelphie, avec une défense solide sur sa ligne de but et un Anthony Richardson prometteur.",
    forces: ['Défense solide près de la ligne de but', 'Anthony Richardson prometteur'],
    faiblesses: ['Saison compliquée (4-9)'],
  },
  LV: {
    texte: "Une lourde défaite 41-18 contre les Chargers, qui rappelle que l'équipe est encore loin des playoffs.",
    forces: ['Fernando Mendoza prometteur'],
    faiblesses: ['Encore loin des playoffs'],
  },
  TEN: {
    texte: "Une défaite à Detroit moins nette que le score, avec une défense meilleure que d'habitude et Cam Ward en progrès.",
    forces: ['Progrès de Cam Ward', 'Défense en amélioration'],
    faiblesses: ['Bilan de 2-11'],
  },
  LAC: {
    texte: "Une large victoire 41-18 à Las Vegas, avec trois passes de touchdown de Justin Herbert, après le renvoi du coordinateur offensif Mike McDaniel.",
    forces: ['Justin Herbert retrouve son niveau'],
    faiblesses: ['Saison décevante (2-11)'],
  },
  NO: {
    texte: "Une défaite contre Carolina : 35 points marqués, mais 52 encaissés.",
    forces: ['Attaque capable de marquer'],
    faiblesses: ['Défense en grande difficulté'],
  },
  DAL: {
    texte: "Une semaine de repos après leur pire match de la saison à Seattle, avec l'avenir de Brian Schottenheimer en jeu.",
    faiblesses: ['Défense indisciplinée', 'Avenir de Schottenheimer incertain'],
  },
  ARI: {
    texte: "Une semaine de repos après la victoire spectaculaire contre Philadelphie, portée par Kedon Slovis pour son premier match de titulaire.",
    forces: ['Kedon Slovis prometteur', 'Jeunes receveurs en confiance'],
    faiblesses: ['Bilan de 4-9'],
  },
  BAL: {
    texte: "Une défaite sur la dernière action contre Tampa Bay, la huitième de suite pour les Ravens.",
    forces: ['Combativité malgré les défaites'],
    faiblesses: ['Huit défaites de suite'],
    historique: "⭐ Lamar Jackson, élu MVP de la ligue pour la saison 2023 (son 2e titre de MVP).",
  },
  MIA: {
    texte: "Une défaite contre Chicago, mais Miami a tenu quatre quarts et Kyle McCord a dépassé les 300 yards de passe.",
    forces: ['Compétitivité face aux meilleurs'],
    faiblesses: ['Bilan de 1-12'],
  },
  ATL: {
    texte: "Une défaite nette à Cleveland, avec une équipe qui ne parvient pas à relancer Bijan Robinson ni à plaquer correctement.",
    forces: ['Drake London en grande forme'],
    faiblesses: ['Plaquages', 'Jeu au sol peu utilisé'],
  },
  PHI: {
    texte: "Un blanchissage à domicile contre Indianapolis, avec seulement 168 yards d'attaque, une prestation jugée très faible.",
    faiblesses: ['Attaque très limitée'],
    historique: "🏆 Vainqueur du Super Bowl à l'issue de la saison 2024, leur 2e titre après celui de 2017.",
  },
}