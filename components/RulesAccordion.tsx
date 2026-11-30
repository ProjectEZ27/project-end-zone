'use client'

import { TiretsForme, RondsForme, useEnvolForme, legendeForme } from '@/components/Forme'
import type { ResultatForme } from '@/lib/bilanEquipes'

interface RulesAccordionProps {
  title: string
  badge?: string
  defaultOpen?: boolean
  forme?: ResultatForme[] // page Infos équipes : 5 derniers résultats de l'équipe
  children: React.ReactNode
}

export default function RulesAccordion({ title, badge, defaultOpen = false, forme, children }: RulesAccordionProps) {
  const { racine, ouvert: open, changer } = useEnvolForme<HTMLDivElement>(defaultOpen)
  const avecForme = forme != null // liste vide en début de saison : 5 cases grises

  return (
    <div
      ref={racine}
      style={{
        position: 'relative',
        backgroundColor: '#16233F',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 10,
        marginBottom: 12,
        // Les tirets doivent pouvoir voler d'un endroit à l'autre sans être coupés
        overflow: avecForme ? 'visible' : 'hidden',
      }}
    >
      <button
        onClick={() => changer(!open)}
        aria-expanded={open}
        style={{
          all: 'unset',
          boxSizing: 'border-box',
          width: '100%',
          padding: '16px 20px',
          cursor: 'pointer',
          fontSize: 15,
          fontWeight: 700,
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>
          {title}
          {badge && (
            <span
              style={{
                display: 'inline-block',
                backgroundColor: 'rgba(200,53,46,0.2)',
                color: '#ff8a7f',
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 10,
                marginLeft: 8,
              }}
            >
              {badge}
            </span>
          )}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {avecForme && <TiretsForme equipe={title} forme={forme} partis={open} dansListe />}
          <span style={{ fontSize: 20, color: 'rgba(255,255,255,0.5)', width: 14, textAlign: 'center' }}>{open ? '−' : '+'}</span>
        </span>
      </button>

      {open && (
        <div style={{ padding: '0 20px 18px', fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, textAlign: 'left' }}>
          {avecForme && (
            <div style={{ marginBottom: 12, textAlign: 'center' }}>
              <RondsForme equipe={title} forme={forme} />
              <div style={{ fontSize: 10, color: '#9fb0c9', marginTop: 4 }}>
                {legendeForme(forme)}
              </div>
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  )
}