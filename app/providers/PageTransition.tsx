'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const premiumEase = [0.22, 1, 0.36, 1] as const

/**
 * Transición de página institucional.
 *
 * Mantiene el navbar y el footer estables mientras el contenido de la nueva
 * ruta entra con un desplazamiento mínimo y una opacidad progresiva. La
 * animación es solo de entrada para evitar retener la navegación; el cambio
 * de ruta se siente inmediato.
 *
 * Con `prefers-reduced-motion` se desactiva por completo y se renderiza el
 * contenido sin animación.
 */
export default function PageTransition({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const prefersReducedMotion = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  if (prefersReducedMotion) {
    return <div className="soped-content">{children}</div>
  }

  return (
    <motion.div
      key={pathname}
      className="soped-content route-transition"
      initial={ready ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: premiumEase }}
    >
      {children}
    </motion.div>
  )
}
