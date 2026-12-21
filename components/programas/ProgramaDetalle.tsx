'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { whatsappConsulta, type Programa } from '@/data/programas'
import Reveal from './Reveal'

const MUN_PREREGISTRO_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSdVYmiG7359XW-jUuTUfrfo17F7fWXWGtzXxbdjXR5cNbx1OA/viewform?usp=publish-editor'
const MUN_PREREGISTRO_EMBED =
  'https://docs.google.com/forms/d/e/1FAIpQLSdVYmiG7359XW-jUuTUfrfo17F7fWXWGtzXxbdjXR5cNbx1OA/viewform?embedded=true'

const styles = `
  .pd-hero { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
  .pd-photoWrap { overflow: hidden; border-radius: 16px; background: var(--pub-surface-2); }
  .pd-hero__photo { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; object-position: center 25%; display: block; transition: transform 0.45s ease; }
  @media (hover: hover) {
    .pd-hero:hover .pd-hero__photo { transform: scale(1.03); }
  }
  .pd-ficha { margin-top: 1.75rem; border-top: 1px solid var(--pub-line); }
  .pd-ficha__row { display: grid; grid-template-columns: 10.5rem 1fr; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--pub-line); align-items: baseline; }
  .pd-ficha dt { font-family: var(--font-outfit); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--pub-muted); }
  .pd-ficha dd { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.55; color: var(--pub-ink-2); margin: 0; }
  .pd-actions { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 1.6rem; }
  .pd-module { border-top: 1px solid var(--pub-line); }
  .pd-module:last-child { border-bottom: 1px solid var(--pub-line); }
  .pd-module__button { display: flex; align-items: baseline; gap: 1rem; width: 100%; text-align: left; background: none; border: none; padding: 1.25rem 0.25rem; cursor: pointer; font-family: inherit; }
  .pd-module__button:focus-visible { outline: 2px solid var(--pub-red); outline-offset: 3px; border-radius: 4px; }
  .pd-module__num { font-family: var(--font-cormorant); font-style: italic; font-size: 1.15rem; color: var(--pub-red); min-width: 2.2rem; }
  .pd-module__head { flex: 1; }
  .pd-module__name { font-family: var(--font-cormorant); font-size: 1.4rem; font-weight: 500; color: var(--pub-ink); line-height: 1.25; display: block; }
  .pd-module__resumen { font-family: var(--font-outfit); font-size: 0.9rem; color: var(--pub-muted); display: block; margin-top: 0.2rem; }
  .pd-chev { width: 9px; height: 9px; border-right: 2px solid var(--pub-red); border-bottom: 2px solid var(--pub-red); transform: rotate(45deg); flex-shrink: 0; align-self: center; transition: transform 0.28s ease; }
  .pd-module__button[aria-expanded="true"] .pd-chev { transform: rotate(225deg); }
  .pd-acc__panel { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 0.28s ease, opacity 0.28s ease; }
  .pd-acc__panel[data-open="true"] { grid-template-rows: 1fr; opacity: 1; }
  .pd-acc__inner { overflow: hidden; }
  .pd-module__body { padding: 0.25rem 0.5rem 1.5rem 3.45rem; max-width: 62ch; }
  .pd-module__body ul { list-style: none; }
  .pd-module__body li { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.6; color: var(--pub-ink-2); padding: 0.3rem 0; }
  .pd-dash { display: inline-block; width: 0.8rem; height: 2px; background: var(--pub-red); margin-right: 0.65rem; vertical-align: middle; }
  .pd-module__actividad { font-family: var(--font-outfit); font-size: 0.92rem; line-height: 1.65; color: var(--pub-muted); margin-top: 0.9rem; }
  .pd-module__actividad strong { color: var(--pub-ink); font-weight: 600; }
  .pd-dev { display: grid; grid-template-columns: 0.85fr 1.6fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
  .pd-steps__row { display: grid; grid-template-columns: 4.5rem 1fr; gap: 1.25rem; padding: 1.4rem 0; border-top: 1px solid var(--pub-line); align-items: baseline; }
  .pd-steps__num { font-family: var(--font-cormorant); font-size: 1.25rem; font-style: italic; color: var(--pub-red); }
  .pd-steps__row h3 { font-family: var(--font-cormorant); font-size: 1.35rem; font-weight: 500; color: var(--pub-ink); margin-bottom: 0.3rem; }
  .pd-steps__row p { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.75; color: var(--pub-muted); max-width: 60ch; }
  .soped-btn.pd-wa-btn { display: inline-flex; align-items: center; gap: 0.65rem; padding: 0.42rem 1.45rem 0.42rem 0.42rem; min-height: 48px; }
  .pd-wa-btn__badge { width: 2.05rem; height: 2.05rem; border-radius: 999px; background: #ffffff; color: var(--pub-red); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease; }
  .pd-wa-btn__badge svg { width: 1.08rem; height: 1.08rem; display: block; }
  .soped-btn.pd-wa-btn--ghost { background: #ffffff; color: var(--pub-red); border-color: rgba(160, 16, 40, 0.34); }
  .soped-btn.pd-wa-btn--ghost .pd-wa-btn__badge { background: var(--pub-red); color: #ffffff; }
  .soped-btn.pd-wa-btn--ghost:hover { background: var(--pub-red-soft); border-color: var(--pub-red); color: var(--pub-red-dark); }
  .pd-actions .soped-btn:focus-visible, .pd-closeMun__actions .soped-btn:focus-visible, .pd-sticky__btn:focus-visible { outline: 2px solid var(--pub-ink); outline-offset: 3px; }
  @media (hover: hover) {
    .soped-btn.pd-wa-btn:hover .pd-wa-btn__badge { transform: scale(1.06); }
  }
  .pd-wa-note { font-family: var(--font-outfit); font-size: 0.85rem; line-height: 1.6; color: var(--pub-muted); }
  .pd-textlink { font-family: var(--font-outfit); font-size: 0.95rem; font-weight: 600; color: var(--pub-red); text-decoration: none; }
  .pd-textlink:hover { color: var(--pub-red-dark); text-decoration: underline; text-underline-offset: 4px; }
  .pd-textlink:focus-visible { outline: 2px solid var(--pub-red); outline-offset: 3px; border-radius: 4px; }
  .pd-temarioGrid { display: grid; grid-template-columns: 1fr 2fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: start; }
  .pd-closeMun { background: var(--pub-surface); border: 1px solid var(--pub-line); border-radius: 20px; padding: clamp(1.75rem, 4vw, 2.75rem); display: flex; align-items: center; justify-content: space-between; gap: 1.5rem 3rem; }
  .pd-closeMun__actions { display: flex; flex-direction: column; align-items: flex-start; gap: 0.95rem; flex-shrink: 0; }
  .pd-formEmbed { max-width: 760px; margin: 0 auto; }
  .pd-formEmbed__head { max-width: 640px; margin: 0 auto 1.6rem; }
  .pd-formEmbed__head p { font-family: var(--font-outfit); font-size: 0.98rem; line-height: 1.75; color: var(--pub-muted); margin-top: 0.85rem; }
  .pd-formEmbed__frame { max-width: 640px; margin: 0 auto; border: 1px solid var(--pub-line); border-radius: 18px; overflow: hidden; background: #ffffff; }
  .pd-formEmbed__frame iframe { display: block; width: 100%; height: 1611px; border: 0; background: #ffffff; }
  @media (max-width: 640px) {
    .pd-formEmbed__frame iframe { height: 1850px; }
  }
  @media (max-width: 900px) {
    .pd-temarioGrid { grid-template-columns: 1fr; gap: 1.75rem; }
    .pd-closeMun { flex-direction: column; align-items: flex-start; }
  }
  .pd-sticky { display: none; }
  .pd-sticky__copy { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
  .pd-sticky__name { font-family: var(--font-outfit); font-size: 0.84rem; font-weight: 600; color: var(--pub-ink); line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pd-sticky__status { font-family: var(--font-outfit); font-size: 0.72rem; line-height: 1.35; color: var(--pub-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  @media (max-width: 900px) {
    .pd-hero { grid-template-columns: 1fr; gap: 1.75rem; }
    .pd-hero__photo { aspect-ratio: 16 / 10; object-position: center 30%; }
    .pd-ficha__row { grid-template-columns: 8.5rem 1fr; }
    .pd-module__body { padding-left: 0.25rem; }
    .pd-dev { grid-template-columns: 1fr; gap: 1.75rem; }
  }
  @media (max-width: 768px) {
    .pd-sticky {
      display: flex; align-items: center; gap: 0.85rem;
      position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); z-index: 9000;
      background: #ffffff; border: 1px solid var(--pub-line); border-radius: 16px;
      padding: 0.55rem 0.6rem 0.55rem 1rem;
      transform: translateY(140%); transition: transform 0.3s ease;
    }
    .pd-sticky--visible { transform: translateY(0); }
    .pd-sticky__btn { flex-shrink: 0; }
    .soped-btn.pd-wa-btn.pd-sticky__btn { padding: 0.4rem 0.95rem 0.4rem 0.4rem; min-height: 44px; }
    .pd-sticky__btn .pd-wa-btn__badge { width: 1.8rem; height: 1.8rem; }
    .pd-sticky__btn .pd-wa-btn__badge svg { width: 0.95rem; height: 0.95rem; }
  }
  @media (max-width: 480px) {
    .pd-actions .soped-btn, .pd-closeMun__actions .soped-btn { max-width: 100%; }
  }
  @media (max-width: 360px) {
    .pd-sticky { gap: 0.5rem; padding-left: 0.8rem; padding-right: 0.5rem; }
    .soped-btn.pd-wa-btn.pd-sticky__btn { gap: 0.5rem; padding-right: 0.8rem; }
    .pd-sticky__name { font-size: 0.76rem; }
    .pd-sticky__status { font-size: 0.66rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .pd-chev, .pd-sticky, .pd-hero__photo, .pd-acc__panel, .pd-wa-btn__badge { transition: none; }
    .pd-hero:hover .pd-hero__photo, .soped-btn.pd-wa-btn:hover .pd-wa-btn__badge { transform: none; }
  }
`

export function WhatsAppIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.39a9.86 9.86 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.13-2.9-7A9.83 9.83 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.03-.2-.31a8.2 8.2 0 0 1-1.26-4.4c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.26.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.02 2.56.13.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28Z" />
    </svg>
  )
}

export default function ProgramaDetalle({ programa, disenoCompacto = false }: { programa: Programa; disenoCompacto?: boolean }) {
  const heroCtaRef = useRef<HTMLDivElement>(null)
  const [stickyVisible, setStickyVisible] = useState(false)
  const [openModules, setOpenModules] = useState<number[]>([0])

  const waLink = whatsappConsulta(programa)
  const esAbierta = programa.estado === 'inscripcion-abierta'
  const esMun = programa.slug === 'mun-workshop'
  const accionWhatsApp = 'Escribir por WhatsApp'
  const etiquetaWhatsApp = `Escribir por WhatsApp sobre ${programa.nombre} (se abre en una pestaña nueva)`
  const accionPrincipal = esMun
    ? '¡Pre-regístrate gratis aquí!'
    : esAbierta
      ? 'Inscribirme'
      : accionWhatsApp
  const hrefPrincipal = esMun
    ? MUN_PREREGISTRO_URL
    : esAbierta
      ? `/inscripcion?program=${programa.id}`
      : waLink
  const ariaPrincipal = esMun
    ? `Pre-regístrate gratis en el ${programa.nombre}`
    : esAbierta
      ? `Inscribirme en ${programa.nombre}`
      : etiquetaWhatsApp
  const enlaceExterno = esMun || !esAbierta

  useEffect(() => {
    const heroEl = heroCtaRef.current
    if (!heroEl) return
    let heroOut = false
    let formIn = false
    let embedIn = false
    let footerIn = false
    let formFocus = false
    const update = () => setStickyVisible(heroOut && !formIn && !embedIn && !footerIn && !formFocus)

    const heroObs = new IntersectionObserver(
      ([e]) => { heroOut = !e.isIntersecting && e.boundingClientRect.top < 0; update() },
      { threshold: 0 }
    )
    heroObs.observe(heroEl)

    const formEl = document.getElementById('contacto')
    let formObs: IntersectionObserver | undefined
    if (formEl) {
      formObs = new IntersectionObserver(
        ([e]) => { formIn = e.isIntersecting; update() },
        { threshold: 0.08 }
      )
      formObs.observe(formEl)
    }

    const embedEl = document.getElementById('formulario')
    let embedObs: IntersectionObserver | undefined
    if (embedEl) {
      embedObs = new IntersectionObserver(
        ([e]) => { embedIn = e.isIntersecting; update() },
        { threshold: 0.08 }
      )
      embedObs.observe(embedEl)
    }

    const footerEl = document.querySelector('footer')
    let footerObs: IntersectionObserver | undefined
    if (footerEl) {
      footerObs = new IntersectionObserver(
        ([e]) => { footerIn = e.isIntersecting; update() },
        { threshold: 0 }
      )
      footerObs.observe(footerEl)
    }

    const onFocusIn = (e: FocusEvent) => {
      if (formEl?.contains(e.target as Node)) { formFocus = true; update() }
    }
    const onFocusOut = () => { formFocus = false; update() }
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)

    return () => {
      heroObs.disconnect()
      formObs?.disconnect()
      embedObs?.disconnect()
      footerObs?.disconnect()
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  const toggleModule = (i: number) => {
    setOpenModules((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))
  }

const temarioModulos = (
          <div>
            {programa.contenidos.map((mod, i) => {
              const open = openModules.includes(i)
              return (
                <div key={mod.nombre} className="pd-module">
                  <button
                    type="button"
                    className="pd-module__button"
                    aria-expanded={open}
                    aria-controls={`pd-panel-${programa.id}-${i}`}
                    id={`pd-btn-${programa.id}-${i}`}
                    onClick={() => toggleModule(i)}
                  >
                    <span className="pd-module__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="pd-module__head">
                      <span className="pd-module__name">{mod.nombre}</span>
                      <span className="pd-module__resumen">{mod.resumen}</span>
                    </span>
                    <span className="pd-chev" aria-hidden="true" />
                  </button>
                  <div
                    id={`pd-panel-${programa.id}-${i}`}
                    className="pd-acc__panel"
                    data-open={open ? 'true' : 'false'}
                    aria-hidden={!open}
                    role="region"
                    aria-labelledby={`pd-btn-${programa.id}-${i}`}
                  >
                    <div className="pd-acc__inner">
                      <div className="pd-module__body">
                        <ul>
                          {mod.temas.map((t) => (
                            <li key={t}><span className="pd-dash" aria-hidden="true" />{t}</li>
                          ))}
                        </ul>
                        <p className="pd-module__actividad">
                          <strong>Actividad:</strong> {mod.actividad}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
)

  return (
    <>
      <style jsx global>{styles}</style>

      {/* ═══ PRESENTACIÓN ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <Reveal>
          <div className="soped-container pd-hero" style={{ paddingTop: 0 }}>
            <div>
              <div className="soped-eyebrow">
                <span className="soped-eyebrow__line" aria-hidden="true" />
                <span>Formación SoPeD · {programa.area}</span>
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: 'clamp(2.6rem, 5vw, 4.2rem)',
                  fontWeight: 400,
                  color: 'var(--pub-ink)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.02em',
                }}
              >
                {programa.nombre}
              </h1>
              <p
                style={{
                  fontFamily: 'var(--font-outfit)',
                  fontSize: '1.05rem',
                  lineHeight: 1.75,
                  color: 'var(--pub-muted)',
                  marginTop: '1.1rem',
                  maxWidth: '34rem',
                }}
              >
                {programa.descripcionLarga}
              </p>

              <dl className="pd-ficha">
                <div className="pd-ficha__row">
                  <dt>Área formativa</dt>
                  <dd>{programa.area}</dd>
                </div>
                <div className="pd-ficha__row">
                  <dt>Dirigido a</dt>
                  <dd>{programa.publico}</dd>
                </div>
                <div className="pd-ficha__row">
                  <dt>Formato</dt>
                  <dd>Taller de formación</dd>
                </div>
                <div className="pd-ficha__row">
                  <dt>Próxima edición</dt>
                  <dd>Por confirmar — escribe por WhatsApp para conocer fechas e inversión.</dd>
                </div>
              </dl>

              <div className="pd-actions" ref={heroCtaRef}>
                <a
                  href={hrefPrincipal}
                  className={`soped-btn soped-btn--primary${!esAbierta && !esMun ? ' pd-wa-btn' : ''}`}
                  target={enlaceExterno ? '_blank' : undefined}
                  rel={enlaceExterno ? 'noopener noreferrer' : undefined}
                  aria-label={ariaPrincipal}
                >
                  {!esAbierta && !esMun && (
                    <span className="pd-wa-btn__badge" aria-hidden="true"><WhatsAppIcon /></span>
                  )}
                  {accionPrincipal}
                </a>
                <a href="#temario" className="soped-btn soped-btn--ghost">
                  Ver temario
                </a>
              </div>
              {esMun ? (
                <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--pub-muted)', marginTop: '0.9rem', maxWidth: '46ch' }}>
                  Se abrirá Google Forms en una pestaña nueva. El enlace directo es la opción recomendada; también puedes usar el formulario integrado al final de la página.
                </p>
              ) : !esAbierta && (
                <p className="pd-wa-note" style={{ marginTop: '0.9rem', maxWidth: '44ch' }}>
                  Se abrirá WhatsApp con un mensaje listo sobre {programa.nombre}; puedes revisarlo antes de enviarlo.
                </p>
              )}
            </div>

            <div className="pd-photoWrap">
              <img
                className="pd-hero__photo"
                src={programa.imagen.src}
                alt={programa.imagen.alt}
                width={programa.imagen.width}
                height={programa.imagen.height}
                fetchPriority="high"
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ═══ CONTENIDOS ═══ */}
      <section id="temario" className="soped-section" style={{ scrollMarginTop: '110px' }} aria-labelledby="temario-title">
        <Reveal className="soped-container">
          {disenoCompacto ? (
            <div className="pd-temarioGrid">
              <div>
                <div className="soped-eyebrow">
                  <span className="soped-eyebrow__line" aria-hidden="true" />
                  <span>Contenidos del programa</span>
                </div>
                <h2 id="temario-title" className="soped-section__h2">
                  Qué se trabaja
                </h2>
                <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.8, color: 'var(--pub-muted)', marginTop: '1rem', maxWidth: '38ch' }}>
                  {programa.comoSeTrabaja}
                </p>
              </div>
              {temarioModulos}
            </div>
          ) : (
            <>
              <div className="soped-eyebrow">
                <span className="soped-eyebrow__line" aria-hidden="true" />
                <span>Contenidos del programa</span>
              </div>
              <h2 id="temario-title" className="soped-section__h2" style={{ marginBottom: '0.6rem' }}>
                Qué se trabaja
              </h2>
              <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.75, color: 'var(--pub-muted)', maxWidth: '60ch', marginBottom: '2rem' }}>
                Cuatro módulos que avanzan desde los fundamentos hasta la práctica
                evaluada. Toca cada módulo para ver sus contenidos y la actividad
                con la que se trabaja.
              </p>
              {temarioModulos}
            </>
          )}
        </Reveal>
      </section>

{!disenoCompacto && (
      <section className="soped-section" style={{ paddingTop: 0, background: 'var(--pub-surface)' }} aria-labelledby="desarrollo-title">
        <Reveal className="soped-container pd-dev">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Desarrollo de la formación</span>
            </div>
            <h2 id="desarrollo-title" className="soped-section__h2">
              Cómo se trabaja
            </h2>
            <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.8, color: 'var(--pub-muted)', marginTop: '1.1rem', maxWidth: '40ch' }}>
              {programa.desarrollo.parrafo}
            </p>
          </div>
          <div>
            {programa.desarrollo.pasos.map((paso, i) => (
              <div key={paso.titulo} className="pd-steps__row" style={{ borderTop: i === 0 ? 'none' : undefined, paddingTop: i === 0 ? 0 : undefined }}>
                <span className="pd-steps__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{paso.titulo}</h3>
                  <p>{paso.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

            )}

{/* ═══ CONTACTO / PRÓXIMA EDICIÓN ═══ */}
      <section id="contacto" className="soped-section" style={{ paddingTop: disenoCompacto ? '1rem' : '3.5rem', scrollMarginTop: '110px' }} aria-labelledby="contacto-title">
        <div className="soped-container">
          {disenoCompacto ? (
            <Reveal>
              {esMun ? (
                <div className="pd-closeMun">
                  <div style={{ maxWidth: '36rem' }}>
                    <div className="soped-eyebrow">
                      <span className="soped-eyebrow__line" aria-hidden="true" />
                      <span>Pre-registro gratuito</span>
                    </div>
                    <h2 id="contacto-title" className="soped-section__h2">
                      Pre-regístrate en el MUN Workshop
                    </h2>
                    <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.75, color: 'var(--pub-muted)', marginTop: '0.8rem' }}>
                      Completa el formulario de pre-registro para la próxima edición. El pre-registro no tiene costo.
                    </p>
                    <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--pub-muted)', marginTop: '0.7rem' }}>
                      El enlace directo es la opción recomendada. También puedes completar el formulario integrado al final de esta página.
                    </p>
                  </div>
                  <div className="pd-closeMun__actions">
                    <a href={MUN_PREREGISTRO_URL} className="soped-btn soped-btn--primary" target="_blank" rel="noopener noreferrer" aria-label={`Pre-regístrate gratis en el ${programa.nombre}`}>
                      ¡Pre-regístrate gratis aquí!
                    </a>
                    <a href={waLink} className="soped-btn pd-wa-btn pd-wa-btn--ghost" target="_blank" rel="noopener noreferrer" aria-label={etiquetaWhatsApp}>
                      <span className="pd-wa-btn__badge" aria-hidden="true"><WhatsAppIcon /></span>
                      {accionWhatsApp}
                    </a>
                    <p className="pd-wa-note" style={{ maxWidth: '30ch' }}>
                      Se abrirá WhatsApp con un mensaje listo sobre {programa.nombre}; puedes revisarlo antes de enviarlo.
                    </p>
                    <Link href="/programas/" className="pd-textlink">
                      Ver otros programas
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="pd-closeMun">
                  <div style={{ maxWidth: '34rem' }}>
                    <div className="soped-eyebrow">
                      <span className="soped-eyebrow__line" aria-hidden="true" />
                      <span>Próxima edición e inversión</span>
                    </div>
                    <h2 id="contacto-title" className="soped-section__h2">
                      Conoce la próxima edición
                    </h2>
                    <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.75, color: 'var(--pub-muted)', marginTop: '0.8rem' }}>
                      Consulta las fechas, los horarios y la inversión de {programa.nombre}.
                    </p>
                  </div>
                  <div className="pd-closeMun__actions">
                    <a href={waLink} className="soped-btn soped-btn--primary pd-wa-btn" target="_blank" rel="noopener noreferrer" aria-label={etiquetaWhatsApp}>
                      <span className="pd-wa-btn__badge" aria-hidden="true"><WhatsAppIcon /></span>
                      {accionWhatsApp}
                    </a>
                    <p className="pd-wa-note" style={{ maxWidth: '30ch' }}>
                      Se abrirá WhatsApp con un mensaje listo sobre {programa.nombre}; puedes revisarlo antes de enviarlo.
                    </p>
                    <Link href="/programas/" className="pd-textlink">
                      Ver otros programas
                    </Link>
                  </div>
                </div>
              )}
            </Reveal>
          ) : (
            <Reveal>
              <div className="soped-eyebrow">
                <span className="soped-eyebrow__line" aria-hidden="true" />
                <span>Próxima edición e inversión</span>
              </div>
              <h2 id="contacto-title" className="soped-section__h2">
                Conoce la próxima edición
              </h2>
              <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.75, color: 'var(--pub-muted)', maxWidth: '52ch', marginTop: '0.9rem' }}>
                Consulta las fechas, los horarios y la inversión de {programa.nombre}.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.4rem', flexWrap: 'wrap', marginTop: '1.6rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.65rem' }}>
                  <a href={waLink} className="soped-btn soped-btn--primary pd-wa-btn" target="_blank" rel="noopener noreferrer" aria-label={etiquetaWhatsApp}>
                    <span className="pd-wa-btn__badge" aria-hidden="true"><WhatsAppIcon /></span>
                    {accionWhatsApp}
                  </a>
                  <p className="pd-wa-note" style={{ maxWidth: '44ch' }}>
                    Se abrirá WhatsApp con un mensaje listo sobre {programa.nombre}; puedes revisarlo antes de enviarlo.
                  </p>
                </div>
                <Link href="/programas/" className="pd-textlink">
                  Ver otros programas
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {esMun && (
        <section id="formulario" className="soped-section" style={{ paddingTop: 0, scrollMarginTop: '110px' }} aria-labelledby="formulario-title">
          <Reveal className="soped-container">
            <div className="pd-formEmbed">
              <div className="pd-formEmbed__head">
                <div className="soped-eyebrow">
                  <span className="soped-eyebrow__line" aria-hidden="true" />
                  <span>Formulario integrado</span>
                </div>
                <h2 id="formulario-title" className="soped-section__h2">
                  Pre-registro en esta página
                </h2>
                <p>
                  Alternativa al enlace directo. Si el formulario no carga aquí, usa el botón de pre-registro.
                </p>
                <p style={{ marginTop: '0.6rem' }}>
                  <a href={MUN_PREREGISTRO_URL} className="pd-textlink" target="_blank" rel="noopener noreferrer">
                    Abrir el formulario en una pestaña nueva
                  </a>
                </p>
              </div>
              <div className="pd-formEmbed__frame">
                <iframe
                  src={MUN_PREREGISTRO_EMBED}
                  title="Formulario de pre-registro del MUN Workshop"
                  width={640}
                  height={1611}
                  loading="lazy"
                >
                  Cargando…
                </iframe>
              </div>
            </div>
          </Reveal>
        </section>
      )}

{/* ═══ Barra móvil de acción ═══ */}
      <div className={`pd-sticky${stickyVisible ? ' pd-sticky--visible' : ''}`} aria-hidden={!stickyVisible}>
        <span className="pd-sticky__copy">
          <span className="pd-sticky__name">{programa.nombre}</span>
          <span className="pd-sticky__status">{esMun ? 'Pre-registro gratuito' : 'Próxima edición por confirmar'}</span>
        </span>
        <a
          href={hrefPrincipal}
          className={`soped-btn soped-btn--primary pd-sticky__btn${!esAbierta && !esMun ? ' pd-wa-btn' : ''}`}
          target={enlaceExterno ? '_blank' : undefined}
          rel={enlaceExterno ? 'noopener noreferrer' : undefined}
          tabIndex={stickyVisible ? 0 : -1}
          aria-label={ariaPrincipal}
        >
          {!esAbierta && !esMun && (
            <span className="pd-wa-btn__badge" aria-hidden="true"><WhatsAppIcon /></span>
          )}
          {esMun ? 'Pre-regístrate' : esAbierta ? 'Inscribirme' : 'Escribir'}
        </a>
      </div>
    </>
  )
}
