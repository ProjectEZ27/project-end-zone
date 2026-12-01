/*
 * Les stades de la saison 2026 : type de toit et position (pour la météo).
 * Le stade d'un match est celui de l'équipe qui reçoit (colonne `equipe_b` de la table `matchs`).
 * Saison suivante : vérifier les nouveaux stades et les matchs joués à l'étranger (voir EXCEPTIONS).
 */

export type TypeStade = 'couvert' | 'ouvrant' | 'plein-air'
export type Stade = { nom: string; type: TypeStade; lat: number; lon: number }

export type PrevisionMeteo = {
  symbole: string // code MET Norway, ex. « partlycloudy_night »
  temperature: number // °C
  vent: number // km/h
}
// Ce qui est affiché (et gardé avec les « infos avant le match »)
export type InfosStade = { type: TypeStade; meteo: PrevisionMeteo | null }

const s = (nom: string, type: TypeStade, lat: number, lon: number): Stade => ({ nom, type, lat, lon })

const SOFI = s('SoFi Stadium', 'couvert', 33.9535, -118.3392)
const METLIFE = s('MetLife Stadium', 'plein-air', 40.8135, -74.0745)

// Rangés par code de l'équipe qui reçoit
const STADES: Record<string, Stade> = {
  ARI: s('State Farm Stadium', 'ouvrant', 33.5276, -112.2626),
  ATL: s('Mercedes-Benz Stadium', 'ouvrant', 33.7554, -84.4009),
  BAL: s('M&T Bank Stadium', 'plein-air', 39.278, -76.6227),
  BUF: s('Highmark Stadium', 'plein-air', 42.7738, -78.787),
  CAR: s('Bank of America Stadium', 'plein-air', 35.2258, -80.8528),
  CHI: s('Soldier Field', 'plein-air', 41.8623, -87.6167),
  CIN: s('Paycor Stadium', 'plein-air', 39.0955, -84.5161),
  CLE: s('Huntington Bank Field', 'plein-air', 41.5061, -81.6995),
  DAL: s('AT&T Stadium', 'ouvrant', 32.7473, -97.0945),
  DEN: s('Empower Field at Mile High', 'plein-air', 39.7439, -105.0201),
  DET: s('Ford Field', 'couvert', 42.34, -83.0456),
  GB: s('Lambeau Field', 'plein-air', 44.5013, -88.0622),
  HOU: s('NRG Stadium', 'ouvrant', 29.6847, -95.4107),
  IND: s('Lucas Oil Stadium', 'ouvrant', 39.7601, -86.1639),
  JAX: s('EverBank Stadium', 'plein-air', 30.3239, -81.6373),
  KC: s('Arrowhead Stadium', 'plein-air', 39.0489, -94.4839),
  LA: SOFI,
  LAC: SOFI,
  LV: s('Allegiant Stadium', 'couvert', 36.0909, -115.1833),
  MIA: s('Hard Rock Stadium', 'plein-air', 25.958, -80.2389),
  MIN: s('U.S. Bank Stadium', 'couvert', 44.9737, -93.2577),
  NE: s('Gillette Stadium', 'plein-air', 42.0909, -71.2643),
  NO: s('Caesars Superdome', 'couvert', 29.9511, -90.0812),
  NYG: METLIFE,
  NYJ: METLIFE,
  PHI: s('Lincoln Financial Field', 'plein-air', 39.9008, -75.1675),
  PIT: s('Acrisure Stadium', 'plein-air', 40.4468, -80.0158),
  SEA: s('Lumen Field', 'plein-air', 47.5952, -122.3316),
  SF: s("Levi's Stadium", 'plein-air', 37.403, -121.9698),
  TB: s('Raymond James Stadium', 'plein-air', 27.9759, -82.5033),
  TEN: s('Nissan Stadium', 'plein-air', 36.1665, -86.7713),
  WAS: s('Northwest Stadium', 'plein-air', 38.9076, -76.8645),
}

// Matchs joués ailleurs que chez l'équipe qui reçoit, rangés par nom de semaine (en minuscules).
// Plus de match à l'étranger après le 22/11/2026 : il ne reste que le Super Bowl.
const EXCEPTIONS: Record<string, Stade> = {
  'super bowl': SOFI,
}

export function stadeDuMatch(domicile: string, nomSemaine?: string | null): Stade | null {
  return EXCEPTIONS[nomSemaine?.toLowerCase().trim() ?? ''] ?? STADES[domicile] ?? null
}
