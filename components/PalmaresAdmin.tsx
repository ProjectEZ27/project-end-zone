'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { BADGES, FAMILLES, NIVEAUX, NOMS_NIVEAUX, type BadgePalmares } from '@/lib/palmaresBadges'
import type { EtatPalmares } from '@/lib/palmaresEtat'

const COULEURS_NIVEAUX = ['#b8743a', '#b9bfcc', '#e0b23a', '#8fd4e8']
const GRIS = 'grayscale(1) brightness(0.55)'

type Mode = 'apercu' | 'reel' | 'joueur'

function niveauAtteint(b: BadgePalmares, etat: EtatPalmares): number {
  // 0 = pas obtenu, 1..4 = Bronze..Platine ; pour un badge unique, 1 = obtenu
  const e = etat[b.nom]
  if (!e) return 0
  if (b.seuils) return b.seuils.filter(s => (e.compte ?? 0) >= s).length
  return e.obtenu ? 1 : 0
}

function src(b: BadgePalmares, niveau: number) {
  return b.seuils ? `/palmares/${b.image}_${NIVEAUX[niveau]}.webp` : `/palmares/${b.image}.webp`
}

// `admin` : les boutons de contrôle (état réel, vue joueur, aperçu) ne sont proposés qu'à l'administrateur
// `pseudo` : renseigné quand on regarde le palmarès d'un autre joueur
export default function PalmaresAdmin({ etat, pseudo, admin = false }: { etat: EtatPalmares; pseudo?: string; admin?: boolean }) {
  const [mode, setMode] = useState<Mode>(admin ? 'reel' : 'joueur')
  const [onglet, setOnglet] = useState(FAMILLES[0].id)
  const [choisi, setChoisi] = useState<BadgePalmares | null>(null)

  // Arrivée depuis une notification (/palmares?badge=Nom) : bon onglet, badge au centre et fiche ouverte
  const demande = useSearchParams().get('badge')
  useEffect(() => {
    const b = BADGES.find(x => x.nom === demande)
    if (!b) return
    if (admin) setMode('reel')
    setOnglet(b.famille)
    setChoisi(b)
    // On retire « ?badge= » de l'adresse : une nouvelle notification pourra rouvrir la fiche
    window.history.replaceState(null, '', window.location.pathname)
    setTimeout(() => document.getElementById(`badge-${b.image}`)?.scrollIntoView({ block: 'center' }), 100)
  }, [demande, admin])

  // Fondateur : n'existe que pour son propriétaire (ni case, ni compteur pour les autres)
  const visibles = BADGES.filter(b => b.nom !== 'Fondateur' || (mode !== 'joueur' && !!etat['Fondateur']?.obtenu))
  const famille = FAMILLES.find(f => f.id === onglet)!
  const liste = visibles.filter(b => b.famille === onglet)
  const groupes = Array.from(new Set(liste.map(b => b.groupe)))
  const calcule = (b: BadgePalmares) => !!etat[b.nom]

  return (
    <div>
      {admin && (
        <>
        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
          {([
            { v: 'reel', t: 'Mon état réel' },
            { v: 'joueur', t: 'Vue d’un joueur' },
            { v: 'apercu', t: 'Aperçu complet' },
          ] as { v: Mode; t: string }[]).map(o => (
            <button
              key={o.v}
              onClick={() => setMode(o.v)}
              style={{
                flex: 1, padding: '9px 8px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer',
                border: '1px solid ' + (mode === o.v ? '#2ea866' : '#33415a'),
                background: mode === o.v ? 'rgba(46,168,102,0.15)' : '#16233F',
                color: mode === o.v ? '#fff' : '#9fb0cc',
              }}
            >
              {o.t}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 11, color: '#7a8aa5', marginTop: 6, lineHeight: 1.4 }}>
          {mode === 'joueur'
            ? 'Ce qu’un joueur verra : secrets sans explication, pas de badge Fondateur, « Bientôt » pour les badges pas encore calculés.'
            : mode === 'reel'
            ? `Ce que ${pseudo ?? 'tu'} ${pseudo ? 'aurait' : 'aurais'} aujourd’hui, d’après ${pseudo ? 'ses' : 'tes'} vrais pronostics. Les badges marqués « non calculé » ne peuvent pas encore être évalués : ils apparaissent grisés.`
            : 'Tous les badges en couleur, secrets révélés, pour juger le visuel.'}
        </div>
        </>
      )}

      <div style={{ display: 'flex', gap: 4, marginTop: 14, borderBottom: '1px solid #33415a' }}>
        {FAMILLES.map(f => {
          const l = visibles.filter(b => b.famille === f.id)
          const gagnes = l.filter(b => niveauAtteint(b, etat) > 0).length
          const actif = onglet === f.id
          return (
            <button
              key={f.id}
              onClick={() => setOnglet(f.id)}
              style={{
                flex: 1, padding: '8px 2px', background: 'none', border: 'none', cursor: 'pointer',
                borderBottom: '2px solid ' + (actif ? '#2ea866' : 'transparent'),
                color: actif ? '#fff' : '#7a8aa5', fontSize: 12, fontWeight: 700, lineHeight: 1.2,
              }}
            >
              {f.nom}
              <div style={{ fontSize: 10, fontWeight: 600, color: actif ? '#9fb0cc' : '#5d6c86', marginTop: 2 }}>
                {mode !== 'apercu' ? `${gagnes}/${l.length}` : l.length}
              </div>
            </button>
          )
        })}
      </div>

      <p style={{ fontSize: 12, color: '#9fb0cc', margin: '10px 0 0' }}>{famille.intro}</p>

      {groupes.map(g => (
        <div key={g} style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#7a8aa5', margin: '12px 0 6px' }}>{g}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {liste.filter(b => b.groupe === g).map(b => {
              const niv = niveauAtteint(b, etat)
              const reel = mode !== 'apercu'
              const obtenu = !reel || niv > 0
              const cache = reel && b.secret && niv === 0
              const e = etat[b.nom]
              const imgNiveau = b.seuils ? (reel ? Math.max(niv, 1) - 1 : 3) : 0
              let pastille = ''
              if (reel && niv > 0) {
                if (b.seuils) pastille = NOMS_NIVEAUX[niv - 1]
                else if (e?.texte) pastille = e.texte
                else if (e?.compte && e.compte > 0 && b.nom !== 'Finale') pastille = `× ${e.compte}`
                else if (e?.compte && b.nom === 'Finale') pastille = `× ${e.compte}`
              } else if (reel && e?.texte && !cache) {
                pastille = e.texte
              } else if (reel && b.seuils && calcule(b)) {
                pastille = `${e?.compte ?? 0}/${b.seuils[0]}`
              } else if (reel && !calcule(b)) {
                pastille = mode === 'joueur' ? 'Bientôt' : 'non calculé'
              }
              if (cache) pastille = 'Secret'
              return (
                <button
                  key={b.nom}
                  id={`badge-${b.image}`}
                  onClick={() => setChoisi(b)}
                  style={{ background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: '8px 4px 6px', cursor: 'pointer', color: '#fff', textAlign: 'center' }}
                  aria-label={b.nom}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img draggable={false}
                    src={src(b, imgNiveau)}
                    alt=""
                    loading="lazy"
                    style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', filter: obtenu ? 'none' : GRIS, opacity: obtenu ? 1 : 0.8 }}
                  />
                  <div style={{ fontSize: 11, fontWeight: 700, marginTop: 2, lineHeight: 1.2, minHeight: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {b.nom}
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, minHeight: 14, color: reel && niv > 0 ? (b.seuils ? COULEURS_NIVEAUX[niv - 1] : '#2ea866') : '#7a8aa5' }}>
                    {pastille}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {choisi && (
        <div
          onClick={() => setChoisi(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 520, maxHeight: '85vh', overflowY: 'auto', background: '#0f1a30', borderTop: '1px solid #33415a', borderRadius: '16px 16px 0 0', padding: '16px 16px 28px' }}
          >
            <Detail b={choisi} mode={mode} etat={etat} autre={!!pseudo && !admin} fermer={() => setChoisi(null)} />
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ b, mode, etat, autre, fermer }: { b: BadgePalmares; mode: Mode; etat: EtatPalmares; autre: boolean; fermer: () => void }) {
  const reel = mode !== 'apercu'
  const niv = niveauAtteint(b, etat)
  const e = etat[b.nom]
  const calcule = !!e
  const cache = reel && b.secret && niv === 0
  const compte = e?.compte ?? 0
  const prochain = b.seuils?.find(s => compte < s)
  const palier = b.seuils ? (reel ? Math.max(niv, 1) - 1 : 3) : 0
  const gris = reel && niv === 0
  return (
    <div style={{ textAlign: 'center' }}>
      {cache ? (
        <>
          {/* Secret pas encore obtenu : le visuel grisé et le nom, sans aucune explication */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img draggable={false} src={src(b, 0)} alt={b.nom} style={{ width: 170, height: 170, objectFit: 'contain', filter: GRIS }} />
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>{b.nom}</div>
          <div style={{ fontSize: 11, color: '#e0b23a', marginTop: 2 }}>Badge secret</div>
        </>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img draggable={false} src={src(b, palier)} alt={b.nom} style={{ width: 170, height: 170, objectFit: 'contain', filter: gris ? GRIS : 'none' }} />
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>{b.nom}</div>
          {b.secret && <div style={{ fontSize: 11, color: '#e0b23a', marginTop: 2 }}>Badge secret{reel ? '' : ' (révélé pour toi)'}</div>}
          {b.saisonProchaine && <div style={{ fontSize: 11, color: '#8fd4e8', marginTop: 2 }}>Saison prochaine (barème des cotes)</div>}
          {reel && (
            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: !calcule ? '#7a8aa5' : niv > 0 ? '#2ea866' : '#9fb0cc' }}>
              {!calcule
                ? (mode === 'joueur' ? 'Bientôt' : 'Pas encore calculé pour ce badge')
                : b.seuils
                  ? niv > 0
                    ? `Niveau ${NOMS_NIVEAUX[niv - 1]} obtenu · ${compte} au compteur`
                    : `Pas encore obtenu · ${compte} au compteur`
                  : niv > 0
                    ? 'Obtenu' + (e?.details ? (e.details.length > 1 ? ` · ${e.details.length} fois` : '') : e?.compte ? ` · ${e.compte}` : '')
                    : 'Pas encore obtenu'}
            </div>
          )}
          {/* Badges de fin de saison : une pastille par saison réussie */}
          {reel && !!e?.details?.length && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10 }}>
              {e.details.map(d => (
                <span key={d} style={{ border: '1px solid #2ea866', color: '#2ea866', borderRadius: 20, padding: '5px 14px', fontWeight: 700, fontSize: 13 }}>{d}</span>
              ))}
            </div>
          )}
          {reel && b.seuils && calcule && prochain !== undefined && (
            <div style={{ marginTop: 8 }}>
              <div style={{ height: 8, borderRadius: 4, background: '#16233F', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (compte / prochain) * 100)}%`, background: '#2ea866' }} />
              </div>
              <div style={{ fontSize: 11, color: '#7a8aa5', marginTop: 4 }}>Prochain niveau : {compte}/{prochain}</div>
            </div>
          )}
          {/* Sur le palmarès d'un autre joueur, un badge secret ne dévoile pas sa règle */}
          {!(autre && b.secret) && <p style={{ fontSize: 13, color: '#cdd7e8', lineHeight: 1.5, textAlign: 'left', margin: '12px 0 0' }}>{b.regle}</p>}
          {b.seuils && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 14 }}>
              {b.seuils.map((s, i) => {
                const fait = reel && niv > i
                const g = reel && !fait
                return (
                  <div key={i} style={{ background: '#16233F', border: '0.5px solid ' + (fait ? '#2ea866' : '#33415a'), borderRadius: 10, padding: '6px 2px' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img draggable={false} src={src(b, i)} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', filter: g ? GRIS : 'none' }} />
                    <div style={{ fontSize: 10, fontWeight: 800, color: COULEURS_NIVEAUX[i] }}>{NOMS_NIVEAUX[i]}</div>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>{s}</div>
                  </div>
                )
              })}
            </div>
          )}
          {b.seuils && b.unite && <div style={{ fontSize: 11, color: '#7a8aa5', marginTop: 6 }}>Compteur : {b.unite}</div>}
          {b.astuce && !(autre && b.secret) && <p style={{ fontSize: 12, color: '#7a8aa5', lineHeight: 1.45, textAlign: 'left', marginTop: 12 }}>{b.astuce}</p>}
        </>
      )}
      <button onClick={fermer} style={{ marginTop: 16, padding: '10px 28px', borderRadius: 10, border: '1px solid #33415a', background: '#16233F', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Fermer</button>
    </div>
  )
}