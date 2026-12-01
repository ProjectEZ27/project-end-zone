import type { PrevisionMeteo, Stade } from '@/lib/stades'

/*
 * Météo prévue au coup d'envoi, fournie gratuitement par MET Norway (api.met.no).
 * Leurs règles : se présenter (User-Agent avec un contact), au plus 4 décimales pour la position,
 * garder les réponses en mémoire (ici 3 heures) et citer la source à l'écran.
 */

const ADRESSE = 'https://api.met.no/weatherapi/locationforecast/2.0/compact'
const PRESENTATION = 'ProjectEndZone/1.0 https://projectendzone.fr projectendzone27@gmail.com'
const TROIS_HEURES_EN_SECONDES = 3 * 3600
const UNE_HEURE = 3600 * 1000
const PORTEE = 10 * 24 * UNE_HEURE // au-delà, il n'existe pas encore de prévision

type Periode = { summary?: { symbol_code?: string } }
export type PointPrevision = {
  time: string
  data: {
    instant?: { details?: { air_temperature?: number; wind_speed?: number } }
    next_1_hours?: Periode
    next_6_hours?: Periode
    next_12_hours?: Periode
  }
}

/** Dans la liste des prévisions, celle qui couvre le coup d'envoi. */
export function choisirPrevision(points: PointPrevision[], coupEnvoi: string): PrevisionMeteo | null {
  const debut = Date.parse(coupEnvoi)
  if (!Number.isFinite(debut)) return null
  // Dernier point avant (ou à) l'heure du match
  let point: PointPrevision | null = null
  for (const p of points) {
    if (Date.parse(p.time) <= debut) point = p
    else break
  }
  // Les prévisions lointaines vont de 6 heures en 6 heures : au-delà, le point ne couvre plus le match
  if (!point || debut - Date.parse(point.time) >= 6 * UNE_HEURE) return null
  const { instant, next_1_hours, next_6_hours, next_12_hours } = point.data
  const symbole = (next_1_hours ?? next_6_hours ?? next_12_hours)?.summary?.symbol_code
  const temperature = instant?.details?.air_temperature
  const vent = instant?.details?.wind_speed
  if (!symbole || typeof temperature !== 'number' || typeof vent !== 'number') return null
  // « || 0 » évite d'afficher « -0 °C » ; le vent arrive en mètres par seconde
  return { symbole, temperature: Math.round(temperature) || 0, vent: Math.round(vent * 3.6) }
}

/** Prévision pour un match à venir. En cas de souci, la page s'affiche quand même (sans météo). */
export async function lirePrevision(stade: Stade, coupEnvoi: string): Promise<PrevisionMeteo | null> {
  const attente = Date.parse(coupEnvoi) - Date.now()
  if (!(attente > 0 && attente < PORTEE)) return null
  try {
    const reponse = await fetch(`${ADRESSE}?lat=${stade.lat.toFixed(4)}&lon=${stade.lon.toFixed(4)}`, {
      headers: { 'User-Agent': PRESENTATION },
      next: { revalidate: TROIS_HEURES_EN_SECONDES },
      signal: AbortSignal.timeout(3000),
    })
    if (!reponse.ok) throw new Error(`MET Norway a répondu ${reponse.status}`)
    const corps = await reponse.json()
    return choisirPrevision(corps?.properties?.timeseries ?? [], coupEnvoi)
  } catch (e) {
    console.error('[météo] prévision indisponible pour', stade.nom, ':', e instanceof Error ? e.message : e)
    return null
  }
}
