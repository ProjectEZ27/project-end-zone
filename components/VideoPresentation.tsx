'use client'

import { useEffect, useRef } from 'react'

/**
 * Vidéo de présentation de la page d'accueil.
 * Elle démarre seulement quand le téléphone est entièrement à l'écran, puis tourne en boucle.
 * Dès qu'on ne la voit plus du tout, elle s'arrête et revient au début.
 */
export default function VideoPresentation() {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = video.current
    if (!v) return
    v.muted = true // indispensable pour que le téléphone accepte le lancement automatique

    const observateur = new IntersectionObserver(
      (entrees) => {
        const e = entrees[entrees.length - 1]
        const ecran = e.rootBounds?.height ?? window.innerHeight
        // Sur un petit écran plus court que le téléphone dessiné, il suffit qu'il remplisse l'écran
        const entiere = Math.min(e.boundingClientRect.height, ecran) * 0.98

        if (e.isIntersecting && entiere > 0 && e.intersectionRect.height >= entiere) {
          if (v.paused) v.play().catch(() => {}) // refusé en mode économie d'énergie : l'image reste affichée
        } else if (!e.isIntersecting) {
          v.pause()
          if (v.currentTime > 0) v.currentTime = 0
        }
      },
      // Prévient à chaque pour cent de vidéo qui entre ou sort de l'écran
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
    )

    observateur.observe(v)
    return () => observateur.disconnect()
  }, [])

  return (
    <video
      ref={video}
      src="/landing/teaser.mp4"
      poster="/landing/pronos.jpg"
      muted
      loop
      playsInline
      preload="auto"
      aria-label="Présentation du jeu en vidéo"
    />
  )
}
