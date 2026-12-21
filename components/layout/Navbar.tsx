'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

const leftLinks = [
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Programas', href: '/programas' },
  { label: 'Funda tu club', href: '/funda-tu-club' },
  { label: 'Eventos', href: '/eventos' },
]

const rightLinks = [
  { label: 'MUN', href: '/mun' },
  { label: 'Debate', href: '/debate-escolar' },
]

const navLinks = [...leftLinks, ...rightLinks]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    setActiveSection(null)

    const sectionIds = navLinks
      .map((l) => l.href.replace('/', ''))
      .filter(Boolean)

    const observers: IntersectionObserver[] = []

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id)
            }
          })
        },
        { threshold: 0.6 }
      )

      observer.observe(el)
      observers.push(observer)
    })

    return () => observers.forEach((o) => o.disconnect())
  }, [pathname])

  const isCurrentPath = (href: string) =>
    pathname === href || pathname === `${href}/` || pathname.startsWith(`${href}/`)

  const toggleMenu = () => setMenuOpen((prev) => !prev)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      closeMenu()
      document.querySelector<HTMLButtonElement>('.pub-nav__burger')?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const renderLink = (link: (typeof navLinks)[number]) => {
    const id = link.href.replace('/', '')
    const current = isCurrentPath(link.href)
    const isActive = current || activeSection === id
    return (
      <Link
        key={link.href}
        href={link.href}
        className={`pub-nav__link${isActive ? ' pub-nav__link--active' : ''}`}
        aria-current={current ? 'page' : undefined}
      >
        {link.label}
      </Link>
    )
  }

  return (
    <>
      <nav className="pub-nav" aria-label="Navegación principal">
        <div className="pub-nav__bar">
          {/* Marca: centrada en móvil/tablet, alineada a la izquierda en escritorio */}
          <Link href="/" className="pub-nav__logo" onClick={closeMenu} aria-label="SoPeD — Inicio">
            <Image
              src="/logo soped simple.png"
              alt=""
              width={72}
              height={72}
              className="pub-nav__logo-img"
            />
            <span className="pub-nav__brand-sub">Sociedad Peruana de Debate</span>
          </Link>

          {/* Navegación de escritorio */}
          <nav className="pub-nav__links" aria-label="Secciones">
            {navLinks.map(renderLink)}
          </nav>

          {/* Acciones de escritorio */}
          <div className="pub-nav__actions">
            <Link href="/login" className="pub-nav__signin">Ingresar</Link>
            <Link href="/membresia" className="pub-nav__cta">Ser miembro</Link>
          </div>

          {/* Botón de menú (móvil) */}
          <button
            type="button"
            onClick={toggleMenu}
            className={`pub-nav__burger${menuOpen ? ' pub-nav__burger--open' : ''}`}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            aria-controls="soped-mobile-menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        id="soped-mobile-menu"
        className="soped-mobile-menu"
        data-open={menuOpen}
        onClick={(e) => { if (e.target === e.currentTarget) closeMenu() }}
      >
        <div className="soped-mobile-menu__panel">
          <button
            type="button"
            onClick={closeMenu}
            className="soped-mobile-menu__close"
            aria-label="Cerrar menú"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <nav className="soped-mobile-menu__nav" aria-label="Menú móvil">
            {navLinks.map((link, i) => {
              const id = link.href.replace('/', '')
              const current = isCurrentPath(link.href)
              const isActive = current || activeSection === id

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`soped-mobile-menu__link ${isActive ? 'soped-mobile-menu__link--active' : ''}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                  aria-current={current ? 'page' : undefined}
                >
                  <span className="soped-mobile-menu__link-text">{link.label}</span>
                  <span className="soped-mobile-menu__link-indicator" />
                </Link>
              )
            })}
          </nav>

          <div className="soped-mobile-menu__divider" />

          <div className="soped-mobile-menu__cta">
            <Link href="/login" className="soped-btn soped-btn--ghost soped-mobile-menu__btn" onClick={closeMenu}>
              Ingresar
            </Link>
            <Link href="/membresia" className="soped-btn soped-btn--primary soped-mobile-menu__btn" onClick={closeMenu}>
              Ser miembro
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
