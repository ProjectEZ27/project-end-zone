import { TbCloud, TbCloudFog, TbCloudRain, TbCloudSnow, TbCloudStorm, TbMoon, TbSnowflake, TbSun, TbSunWind } from 'react-icons/tb'
import type { IconType } from 'react-icons'
import type { InfosStade } from '@/lib/stades'

// Dôme à facettes (dessin maison) : fermé, ou ouvert en son milieu pour les toits ouvrants
function Dome({ ouvrant }: { ouvrant: boolean }) {
  return (
    <svg viewBox="0 0 48 48" width={30} height={30} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ouvrant ? (
        <>
          <path d="M5 36C5 24 10 16 18 13.5V36ZM43 36C43 24 38 16 30 13.5V36ZM3 41H45" />
          <path strokeWidth={1.6} d="M6.5 27H18M30 27H41.5M6.5 36L12 27L18 36M30 36L36 27L41.5 36M12 27L18 17M36 27L30 17" />
          <path d="M17 6H31M20 3L17 6L20 9M28 3L31 6L28 9" />
        </>
      ) : (
        <>
          <path d="M5 36C5 20 13 11 24 11S43 20 43 36ZM3 41H45" />
          <path strokeWidth={1.6} d="M6.5 27H41.5M12 17.5H36M6.5 36L14 27L19.5 36L24 27L28.5 36L34 27L41.5 36M14 27L18 17.5L24 27L30 17.5L34 27M18 17.5L24 11L30 17.5" />
        </>
      )}
    </svg>
  )
}

// Codes MET Norway (https://api.met.no) → texte et icône. L'ordre compte : « orage » avant « pluie », etc.
export function decrireTemps(symbole: string): { texte: string; Icone: IconType } {
  const nuit = symbole.endsWith('_night')
  const base = symbole.split('_')[0]
  const leger = base.startsWith('light')
  const fort = base.startsWith('heavy')
  if (base.includes('thunder')) return { texte: 'Orage', Icone: TbCloudStorm }
  if (base.includes('sleet')) return { texte: 'Pluie et neige', Icone: TbCloudSnow }
  if (base.includes('snow')) return { texte: leger ? 'Neige faible' : fort ? 'Forte neige' : 'Neige', Icone: TbSnowflake }
  if (base.includes('rain')) {
    const texte = base.includes('showers') ? 'Averses' : leger ? 'Pluie faible' : fort ? 'Forte pluie' : 'Pluie'
    return { texte, Icone: TbCloudRain }
  }
  if (base === 'fog') return { texte: 'Brouillard', Icone: TbCloudFog }
  if (base === 'cloudy') return { texte: 'Nuageux', Icone: TbCloud }
  if (base === 'partlycloudy') return { texte: nuit ? 'Quelques nuages' : 'Éclaircies', Icone: nuit ? TbMoon : TbSunWind }
  if (base === 'fair') return { texte: 'Peu nuageux', Icone: nuit ? TbMoon : TbSun }
  if (base === 'clearsky') return { texte: nuit ? 'Ciel dégagé' : 'Soleil', Icone: nuit ? TbMoon : TbSun }
  return { texte: 'Temps variable', Icone: TbCloud }
}

/**
 * La ligne « stade et météo » en haut du panneau « Duels expert ».
 * Stade couvert : la mention seule. `commence` : le match a débuté (la prévision est celle d'avant le match).
 */
export default function LigneStade({ stade, commence }: { stade: InfosStade; commence: boolean }) {
  const { type } = stade
  const meteo = type === 'couvert' ? null : stade.meteo
  // Match en plein air commencé sans prévision gardée : rien d'utile à dire
  if (type === 'plein-air' && !meteo && commence) return null

  const temps = meteo ? decrireTemps(meteo.symbole) : null
  const detail = meteo && temps ? `${temps.texte}, ${meteo.temperature} °C` : null
  const vent = meteo ? `vent ${meteo.vent} km/h` : null

  let titre: string
  let suite: string | null
  if (type === 'couvert') {
    titre = 'Stade couvert'
    suite = null
  } else if (type === 'ouvrant') {
    titre = 'Toit ouvrant'
    suite = detail ? `dehors : ${detail.charAt(0).toLowerCase()}${detail.slice(1)}` : null
  } else {
    titre = detail ?? 'Plein air'
    suite = vent ?? 'météo quelques jours avant le match'
  }
  const Icone = type === 'plein-air' ? (temps?.Icone ?? TbSunWind) : null

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: '#16233f',
        borderRadius: 10,
        padding: '8px 10px',
        marginBottom: 10,
        fontSize: 12,
        color: '#e4ecfa',
        textAlign: 'left',
      }}
    >
      <span style={{ display: 'inline-flex', justifyContent: 'center', width: 30, flexShrink: 0 }}>
        {Icone ? <Icone size={24} aria-hidden="true" /> : <Dome ouvrant={type === 'ouvrant'} />}
      </span>
      <span>
        <b>{titre}</b>
        {suite ? ` · ${suite}` : ''}
        {meteo && (
          <span style={{ display: 'block', fontSize: 10, color: '#9fb0c9', marginTop: 2 }}>
            {commence ? 'Prévision avant le match : ' : 'Prévision : '}
            <a href="https://api.met.no/doc/License" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
              MET Norway
            </a>
          </span>
        )}
      </span>
    </div>
  )
}
