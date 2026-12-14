'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Entrada sutil una sola vez al entrar en pantalla.
 * Sin JavaScript (o con prefers-reduced-motion) el contenido se muestra
 * tal cual: la clase de ocultación solo se añade desde el cliente.
 */
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (typeof IntersectionObserver === 'undefined') return
    el.classList.add('pd-pre')
    const reveal = () => {
      el.classList.remove('pd-pre')
      el.classList.add('pd-in')
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal()
          obs.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    )
    obs.observe(el)
    const fallback = window.setTimeout(reveal, 3000)
    return () => { obs.disconnect(); window.clearTimeout(fallback) }
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
