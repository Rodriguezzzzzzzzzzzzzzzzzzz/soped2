'use client'

import { useState, useEffect } from 'react'
import IntroLoader from '@/components/home/IntroLoader'
import HomeContent from '@/components/home/HomeContent'

const INTRO_SESSION_KEY = 'soped-intro-seen'

// Persiste entre remounts dentro de la misma carga de página (p. ej. StrictMode)
let introYaInicio = false

export default function HomePage() {
  const [ready, setReady] = useState(false)
  const [showIntro, setShowIntro] = useState(false)

  useEffect(() => {
    setReady(true)

    // Una sola reproducción por sesión; acceso inmediato con movimiento reducido.
    try {
      const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const yaVisto = window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1'
      if (reducido || yaVisto || introYaInicio) return
      introYaInicio = true
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
      setShowIntro(true)
    } catch {
      // Sin sessionStorage disponible: no reproducir la presentación.
    }
  }, [])

  if (!ready) {
    return (
      <>
        <div id="intro-gate" style={{ position: 'fixed', inset: 0, background: '#1C0408', zIndex: 99999 }} />
        <noscript><style>{'#intro-gate{display:none}'}</style></noscript>
      </>
    )
  }

  return (
    <>
      {showIntro && (
        <IntroLoader onComplete={() => setShowIntro(false)} />
      )}

      {/* Content always rendered — fully painted under the overlay */}
      <HomeContent />
    </>
  )
}
