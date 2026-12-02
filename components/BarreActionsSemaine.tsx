'use client'

import { useState } from 'react'
import { TbBolt, TbChartBar, TbChevronDown, TbChevronUp, TbLock } from 'react-icons/tb'
import { MISE_A_JOUR_INFOS } from '@/lib/miseAJourInfos'

const bouton = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  height: 42,
  borderRadius: 10,
  border: '1px solid #33415a',
  background: 'rgba(255,255,255,0.05)',
  color: '#d5deee',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  textDecoration: 'none',
}

/**
 * Deux boutons côte à côte : le power ranking et les stats expert (grisées avec un cadenas
 * sans mode expert), puis une ligne fine « Tout déplier » pour afficher toutes les infos équipes sous les matchs
 * (si la semaine a des matchs).
 */
export default function BarreActionsSemaine({
  avecInfos,
  modeExpert,
  semainePassee = false,
}: {
  avecInfos: boolean
  modeExpert: boolean
  semainePassee?: boolean // semaine terminée : on montre les infos figées avant les matchs
}) {
  const [open, setOpen] = useState(false)

  function basculer() {
    const suivant = !open
    // Prévient chaque match (composant DuelsExpert) d'ouvrir ou fermer son petit « i »
    window.dispatchEvent(new CustomEvent('infos-equipes', { detail: suivant }))
    setOpen(suivant)
  }

  return (
    <div style={{ margin: '16px 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <a href="/infos-equipes" style={bouton}>
          <TbChartBar size={17} />
          Power ranking
        </a>
        {/* Sans mode expert : grisé avec un cadenas (la page explique comment l'activer) */}
        <a
          href="/infos-equipes?vue=expert"
          style={{
            ...bouton,
            ...(modeExpert ? { borderColor: '#6b5a22', color: '#f0c040' } : { opacity: 0.7, color: '#9fb0c9' }),
          }}
        >
          {modeExpert ? <TbBolt size={17} /> : <TbLock size={17} />}
          Stats expert
        </a>
      </div>
      {avecInfos && (
        <button
          type="button"
          onClick={basculer}
          aria-pressed={open}
          aria-label={open ? 'Masquer toutes les infos équipes' : 'Afficher toutes les infos équipes'}
          style={{
            ...bouton,
            width: '100%',
            height: 34,
            marginTop: 8,
            fontSize: 12,
            fontWeight: 500,
            color: '#9fb0c9',
            ...(open
              ? { borderColor: '#6fb1ff', color: '#9cc8ff', background: 'rgba(111,177,255,0.12)' }
              : {}),
          }}
        >
          {open ? <TbChevronUp size={18} /> : <TbChevronDown size={18} />}
          {open ? 'Tout replier' : 'Tout déplier'}
        </button>
      )}
      {avecInfos && open && (
        <p
          style={{
            margin: '8px 0 0',
            fontSize: 11,
            color: '#9fb0c9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ee892' }} />
          {semainePassee ? 'Infos telles qu’elles étaient avant les matchs' : MISE_A_JOUR_INFOS}
        </p>
      )}
    </div>
  )
}