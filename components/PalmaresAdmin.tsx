'use client'

import { useState } from 'react'
import { BADGES, FAMILLES, NIVEAUX, NOMS_NIVEAUX, type BadgePalmares } from '@/lib/palmaresBadges'

const COULEURS_NIVEAUX = ['#b8743a', '#b9bfcc', '#e0b23a', '#8fd4e8']

function src(b: BadgePalmares, niveau: number) {
  return b.seuils ? `/palmares/${b.image}_${NIVEAUX[niveau]}.webp` : `/palmares/${b.image}.webp`
}

export default function PalmaresAdmin() {
  // true = tout en couleur, secrets révélés (aperçu). false = comme verra un joueur qui n'a rien débloqué.
  const [apercu, setApercu] = useState(true)
  const [choisi, setChoisi] = useState<BadgePalmares | null>(null)

  return (
    <div>
      <div style={{ padding: '10px 12px', border: '1px dashed #e0b23a', borderRadius: 10, background: 'rgba(224,178,58,0.08)', color: '#e0b23a', fontSize: 12, lineHeight: 1.4 }}>
        <strong>TEST · VISIBLE PAR TOI SEUL.</strong> Aucun badge n’est encore calculé : cette page sert à valider le rendu.
      </div>

      <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
        {[
          { v: true, t: 'Aperçu complet' },
          { v: false, t: 'Vue joueur' },
        ].map(o => (
          <button
            key={o.t}
            onClick={() => setApercu(o.v)}
            style={{
              flex: 1, padding: '9px 8px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer',
              border: '1px solid ' + (apercu === o.v ? '#2ea866' : '#33415a'),
              background: apercu === o.v ? 'rgba(46,168,102,0.15)' : '#16233F',
              color: apercu === o.v ? '#fff' : '#9fb0cc',
            }}
          >
            {o.t}
          </button>
        ))}
      </div>
      <div style={{ fontSize: 11, color: '#7a8aa5', marginTop: 6 }}>
        {apercu ? 'Tous les badges en couleur, secrets révélés.' : 'Comme un joueur qui n’a encore rien débloqué : badges grisés, secrets cachés.'}
      </div>

      {FAMILLES.map(f => {
        const liste = BADGES.filter(b => b.famille === f.id)
        const groupes = Array.from(new Set(liste.map(b => b.groupe)))
        return (
          <section key={f.id} style={{ marginTop: 22 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>{f.nom} <span style={{ fontSize: 12, color: '#7a8aa5', fontWeight: 600 }}>· {liste.length}</span></h2>
            <p style={{ fontSize: 12, color: '#9fb0cc', margin: '2px 0 8px' }}>{f.intro}</p>
            {groupes.map(g => (
              <div key={g} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#7a8aa5', margin: '8px 0 6px' }}>{g}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {liste.filter(b => b.groupe === g).map(b => {
                    const cache = !apercu && b.secret
                    const grise = !apercu
                    return (
                      <button
                        key={b.nom}
                        onClick={() => setChoisi(b)}
                        style={{ background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: '8px 4px 6px', cursor: 'pointer', color: '#fff', textAlign: 'center' }}
                        aria-label={cache ? 'Badge secret' : b.nom}
                      >
                        {cache ? (
                          <div style={{ width: '100%', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, color: '#33415a' }}>?</div>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={src(b, b.seuils ? 3 : 0)}
                            alt=""
                            loading="lazy"
                            style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', filter: grise ? 'grayscale(1) brightness(0.55)' : 'none', opacity: grise ? 0.8 : 1 }}
                          />
                        )}
                        <div style={{ fontSize: 11, fontWeight: 700, marginTop: 2, lineHeight: 1.2, minHeight: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {cache ? 'Secret' : b.nom}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </section>
        )
      })}

      {choisi && (
        <div
          onClick={() => setChoisi(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 520, maxHeight: '85vh', overflowY: 'auto', background: '#0f1a30', borderTop: '1px solid #33415a', borderRadius: '16px 16px 0 0', padding: '16px 16px 28px' }}
          >
            <Detail b={choisi} apercu={apercu} fermer={() => setChoisi(null)} />
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ b, apercu, fermer }: { b: BadgePalmares; apercu: boolean; fermer: () => void }) {
  const cache = !apercu && b.secret
  return (
    <div style={{ textAlign: 'center' }}>
      {cache ? (
        <>
          <div style={{ fontSize: 64, fontWeight: 800, color: '#33415a' }}>?</div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Badge secret</div>
          <p style={{ fontSize: 13, color: '#9fb0cc', lineHeight: 1.45 }}>Personne ne te dit comment l’obtenir : à toi de chercher.</p>
        </>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src(b, b.seuils ? 3 : 0)} alt={b.nom} style={{ width: 170, height: 170, objectFit: 'contain', filter: apercu ? 'none' : 'grayscale(1) brightness(0.6)' }} />
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>{b.nom}</div>
          {b.secret && <div style={{ fontSize: 11, color: '#e0b23a', marginTop: 2 }}>Badge secret (révélé pour toi)</div>}
          {b.saisonProchaine && <div style={{ fontSize: 11, color: '#8fd4e8', marginTop: 2 }}>Saison prochaine (barème des cotes)</div>}
          <p style={{ fontSize: 13, color: '#cdd7e8', lineHeight: 1.5, textAlign: 'left', margin: '12px 0 0' }}>{b.regle}</p>
          {b.seuils && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 14 }}>
              {b.seuils.map((s, i) => (
                <div key={i} style={{ background: '#16233F', border: '0.5px solid #33415a', borderRadius: 10, padding: '6px 2px' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(b, i)} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', filter: apercu ? 'none' : 'grayscale(1) brightness(0.55)' }} />
                  <div style={{ fontSize: 10, fontWeight: 800, color: COULEURS_NIVEAUX[i] }}>{NOMS_NIVEAUX[i]}</div>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{s}</div>
                </div>
              ))}
            </div>
          )}
          {b.seuils && b.unite && <div style={{ fontSize: 11, color: '#7a8aa5', marginTop: 6 }}>Compteur : {b.unite}</div>}
          {b.astuce && <p style={{ fontSize: 12, color: '#7a8aa5', lineHeight: 1.45, textAlign: 'left', marginTop: 12 }}>{b.astuce}</p>}
        </>
      )}
      <button onClick={fermer} style={{ marginTop: 16, padding: '10px 28px', borderRadius: 10, border: '1px solid #33415a', background: '#16233F', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Fermer</button>
    </div>
  )
}
