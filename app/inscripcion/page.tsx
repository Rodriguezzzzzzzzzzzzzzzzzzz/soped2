'use client'

import React, { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Layout from '@/components/layout/Layout'
import { BackButton } from '@/components/ui/back-button'

// ── Types ─────────────────────────────────────────────────────────────────────

type ProgramId = 'mun' | 'sopedebate' | 'sopedtalks' | 'membresia' | 'equipo'
type MunModalidadId = 'individual' | 'small' | 'large' | 'institutional' | 'faculty' | 'staff' | 'embajadores'
type ModalidadStatus = 'abierto' | 'proximamente' | 'cerrado'

type ViewState =
  | { screen: 'hub' }
  | { screen: 'mun-modalidades' }
  | { screen: 'mun-form'; modalidad: MunModalidadId }
  | { screen: 'other-form'; program: Exclude<ProgramId, 'mun'> }

// ── Configuration ────────────────────────────────────────────────────────────

const REGISTRATIONS_OPEN = false

// ── Per-modality form URLs (override the placeholder when available) ──────────

const MUN_FORM_URLS: Partial<Record<MunModalidadId, { iframe: string; external: string; height?: number }>> = {
  staff: {
    iframe: 'https://docs.google.com/forms/d/e/1FAIpQLSdaMSoTYN2V8VjnEXTSg0MNu_chnzZ8p-oZnG8SYUa4ZGUPhw/viewform?embedded=true',
    external: 'https://docs.google.com/forms/d/e/1FAIpQLSdaMSoTYN2V8VjnEXTSg0MNu_chnzZ8p-oZnG8SYUa4ZGUPhw/viewform?usp=dialog',
    height: 1947,
  },
  embajadores: {
    iframe: 'https://docs.google.com/forms/d/e/1FAIpQLSf2QvBqDN2luRPGgiWOrC4GHKjZMibHMoxhPQbbFG6HQNQKVw/viewform?embedded=true',
    external: 'https://docs.google.com/forms/d/e/1FAIpQLSf2QvBqDN2luRPGgiWOrC4GHKjZMibHMoxhPQbbFG6HQNQKVw/viewform?usp=dialog',
    height: 2225,
  },
}

// ── Data ──────────────────────────────────────────────────────────────────────

const PROGRAMS = [
  {
    id: 'mun' as const,
    index: '01',
    title: 'SoPeD MUN 2027',
    subtitle: 'Modelo de Naciones Unidas',
    category: 'Internacional',
    status: REGISTRATIONS_OPEN ? 'Inscripciones abiertas' : 'Próximamente',
    active: REGISTRATIONS_OPEN,
    detail: '12 comités · 6 modalidades · Presencial',
    featured: true,
  },
  {
    id: 'sopedebate' as const,
    index: '02',
    title: 'SoPeDebate',
    subtitle: 'Competencia de Debate Escolar',
    category: 'Secundaria',
    status: 'Ciclo 2027 activo',
    active: true,
    detail: 'Categorías A, B y C · Nacional',
    featured: false,
  },
  {
    id: 'sopedtalks' as const,
    index: '03',
    title: 'SoPeD Talks',
    subtitle: 'Ciclo de Conferencias',
    category: 'Abierto',
    status: 'Próxima edición',
    active: false,
    detail: 'Oradores internacionales · Registro libre',
    featured: false,
  },
  {
    id: 'membresia' as const,
    index: '04',
    title: 'Membresía SoPeD',
    subtitle: 'Comunidad Institucional',
    category: 'Comunidad',
    status: 'Registro abierto',
    active: true,
    detail: 'Individual · Institución · Staff',
    featured: false,
  },
  {
    id: 'equipo' as const,
    index: '05',
    title: 'Equipo SoPeD',
    subtitle: 'Convocatoria Interna 2027',
    category: 'Convocatoria',
    status: 'Postulaciones abiertas',
    active: true,
    detail: 'Coordinación · Dirección · Logística',
    featured: false,
  },
]

const MUN_MODALIDADES = [
  {
    id: 'institutional' as const,
    cat: 'Oficial',
    title: 'Delegación Institucional',
    sub: 'Representación oficial completa',
    desc: 'Modalidad de máximo rango para instituciones educativas con delegación completa. Incluye acreditación oficial, reconocimiento institucional pleno y protocolo de representación en todos los actos de la conferencia.',
    cap: 'Registro exclusivo',
    featured: true,
  },
  {
    id: 'large' as const,
    cat: 'Delegación',
    title: 'Delegación Grande',
    sub: '10 o más delegados',
    desc: 'Para instituciones que presentan delegaciones amplias. Incluye coordinación dedicada y proceso de incorporación prioritaria.',
    cap: '10+ delegados',
    featured: false,
  },
  {
    id: 'small' as const,
    cat: 'Delegación',
    title: 'Delegación Pequeña',
    sub: '2 a 9 delegados',
    desc: 'Para instituciones que inscriben entre 2 y 9 delegados en distintos comités del modelo.',
    cap: '2–9 delegados',
    featured: false,
  },
  {
    id: 'individual' as const,
    cat: 'Delegado',
    title: 'Delegado Individual',
    sub: 'Participación independiente',
    desc: 'Participación como delegado independiente representando a un país asignado en un comité específico de la conferencia.',
    cap: 'Cupos disponibles',
    featured: false,
  },
  {
    id: 'faculty' as const,
    cat: 'Asesoría',
    title: 'Faculty Advisor',
    sub: 'Asesor académico oficial',
    desc: 'Para docentes y asesores que acompañan y orientan a sus delegaciones durante la conferencia.',
    cap: 'Registro abierto',
    featured: false,
  },
  {
    id: 'staff' as const,
    cat: 'Equipo',
    title: 'Staff & Voluntariado',
    sub: 'Equipo organizador',
    desc: 'Participa activamente en la organización del MUN: logística, protocolo, prensa y soporte operacional.',
    cap: 'Cupos limitados',
    featured: false,
    status: 'abierto' as ModalidadStatus,
  },
  {
    id: 'embajadores' as const,
    cat: 'Programa',
    title: 'Embajadores SOPEDMUN',
    sub: 'Representa SOPEDMUN en tu comunidad',
    desc: 'Representa SOPEDMUN en tu comunidad y forma parte de nuestro Programa de Embajadores.',
    cap: 'Postulación abierta',
    featured: false,
    status: 'abierto' as ModalidadStatus,
  },
]

// ── Sub-components ────────────────────────────────────────────────────────────

function BackBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return <BackButton onClick={onClick} label={label} />
}

// ── Form fallback: abrir el formulario en una nueva pestaña ──────────────────

function FormHelpFallback({ externalUrl }: { externalUrl?: string } = {}) {
  if (!externalUrl) return null
  const href = externalUrl
  return (
    <div className="insc-form-help">
      <div className="insc-form-help__icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M6 3h8l4 4v14H6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
          <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
          <path d="M9 11h6M9 15h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      </div>
      <h3 className="insc-form-help__title">¿No puedes ver el formulario?</h3>
      <p className="insc-form-help__text">
        Si el formulario no carga correctamente, puedes abrirlo directamente
        en una nueva pestaña e iniciar sesión con tu cuenta de Google.
      </p>
      <a
        className="insc-form-help__btn"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        Abrir formulario
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.5 12.5 12.5 3.5M12.5 3.5H6M12.5 3.5v6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </a>
      <p className="insc-form-help__note">
        No necesitas volver a la página anterior ni recargar el formulario.
      </p>
    </div>
  )
}

// ── Screen: HUB ───────────────────────────────────────────────────────────────

function HubScreen({ onSelect }: { onSelect: (id: ProgramId) => void }) {
  return (
    <div className="insc-screen">

      {/* ── Opening statement ── */}
      <div className="insc-hero">
        <div className="insc-hero__eyebrow">
          <span className="insc-dot" />
          SoPeD · Centro de Inscripciones · 2027
        </div>

        <div className="insc-hero__grid">
          <h1 className="insc-hero__h1">
            La puerta a una<br />
            <em>formación académica</em><br />
            de élite.
          </h1>
          <p className="insc-hero__sub">
            Selecciona el programa al que deseas postular.
            Cada convocatoria está diseñada para desarrollar líderes
            con rigor intelectual, visión global y capacidad
            argumentativa de primer nivel.
          </p>
        </div>
      </div>

      {/* ── Registration notice ── */}
      {!REGISTRATIONS_OPEN && (
        <div className="insc-notice" role="status">
          <div className="insc-notice__inner">
            <div className="insc-notice__accent" aria-hidden="true" />
            <div className="insc-notice__content">
              <span className="insc-notice__eyebrow">Estado de inscripciones</span>
              <h3 className="insc-notice__title">Próximamente</h3>
              <p className="insc-notice__text">
                Se aperturarán las inscripciones para los programas de SoPeD.
                Mantente atento a los canales oficiales para conocer las fechas.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Rule ── */}
      <div className="insc-rule" />

      {/* ── Program directory ── */}
      <div className="insc-dir">
        <div className="insc-dir__head">
          <span className="insc-dir__label">Programas disponibles</span>
          <span className="insc-dir__count">{PROGRAMS.length} convocatorias</span>
        </div>

        <div className="insc-dir__list">
          {PROGRAMS.map((p) => (
            <button
              key={p.id}
              className={`insc-prog${p.featured ? ' insc-prog--featured' : ''}`}
              onClick={() => onSelect(p.id)}
            >
              <span className="insc-prog__idx">{p.index}</span>

              <span className="insc-prog__main">
                <span className="insc-prog__title">{p.title}</span>
                <span className="insc-prog__sub">{p.subtitle}</span>
              </span>

              <span className="insc-prog__detail">{p.detail}</span>

              <span className="insc-prog__meta">
                <span className={`insc-status${p.active ? ' insc-status--on' : ''}`}>
                  <span className="insc-status__dot" />
                  {p.status}
                </span>
                <span className="insc-prog__cat">{p.category}</span>
              </span>

              <span className="insc-prog__arrow" aria-hidden>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            </button>
          ))}
        </div>
      </div>

    </div>
  )
}

// ── Screen: MUN MODALIDADES ───────────────────────────────────────────────────

function MunModalidadesScreen({
  onSelect,
  onBack,
}: {
  onSelect: (id: MunModalidadId) => void
  onBack: () => void
}) {
  const featured = MUN_MODALIDADES.find(m => m.featured)!
  const others = MUN_MODALIDADES.filter(m => !m.featured)

  return (
    <div className="insc-screen">
      <BackBtn onClick={onBack} label="Volver a programas" />

      {/* Header */}
      <div className="insc-mun-head">
        <div className="insc-mun-head__eye">
          <span className="insc-dot" />
          SoPeD MUN 2027 · Acreditación de Delegados
        </div>
        <h2 className="insc-mun-head__h2">
          Selecciona tu<br /><em>modalidad de participación.</em>
        </h2>
        <p className="insc-mun-head__sub">
          Elige la categoría que corresponde a tu perfil. Cada modalidad tiene
          requisitos, capacidades y beneficios específicos dentro de la conferencia.
        </p>
      </div>

      {/* ── Registration notice ── */}
      {!REGISTRATIONS_OPEN && (
        <div className="insc-notice" role="status">
          <div className="insc-notice__inner">
            <div className="insc-notice__accent" aria-hidden="true" />
            <div className="insc-notice__content">
              <span className="insc-notice__eyebrow">Estado de inscripciones</span>
              <h3 className="insc-notice__title">Próximamente</h3>
              <p className="insc-notice__text">
                Se aperturarán las inscripciones para el SoPeD MUN 2027.
                Las modalidades y formularios estarán disponibles pronto.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Featured — Institucional */}
      <button className="insc-inst" onClick={() => onSelect(featured.id)}>
        <div className="insc-inst__top">
          <span className="insc-inst__badge">Representación Oficial</span>
          <span className="insc-inst__priority">Prioridad máxima</span>
        </div>
        <div className="insc-inst__body">
          <div className="insc-inst__left">
            <div className="insc-inst__cat">{featured.cat}</div>
            <h3 className="insc-inst__title">{featured.title}</h3>
            <p className="insc-inst__desc">{featured.desc}</p>
          </div>
          <div className="insc-inst__right">
            <span className="insc-inst__cta">
              Registrar institución
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </div>
        </div>
      </button>

      {/* Other modalidades */}
      <div className="insc-mods">
        {others.map((m) => (
          <button
            key={m.id}
            className="insc-mod"
            onClick={() => onSelect(m.id)}
          >
            <div className="insc-mod__left">
              {m.status && (
                <span className={`insc-mod__status insc-mod__status--${m.status}`}>
                  <span className="insc-mod__status-dot" aria-hidden="true" />
                  {m.status === 'abierto' ? 'Abierto' : m.status === 'proximamente' ? 'Próximamente' : 'Cerrado'}
                </span>
              )}
              <div className="insc-mod__cat">{m.cat}</div>
              <div className="insc-mod__title">{m.title}</div>
            </div>
            <div className="insc-mod__center">
              <div className="insc-mod__desc">{m.desc}</div>
              <div className="insc-mod__sub">{m.sub}</div>
            </div>
            <div className="insc-mod__right">
              <span className="insc-mod__cap">{m.cap}</span>
              <svg className="insc-mod__arrow" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </button>
        ))}
      </div>

      {/* Process timeline */}
      <div className="insc-process">
        <div className="insc-process__label">Proceso de inscripción</div>
        <div className="insc-process__steps">
          {['Selecciona modalidad', 'Completa formulario', 'Verifica tu correo', 'Aguarda confirmación'].map((s, i) => (
            <div key={s} className="insc-step">
              <div className="insc-step__n">{['I', 'II', 'III', 'IV'][i]}</div>
              <div className="insc-step__l">{s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Aviso:formulario aún no disponible (destino honesto, sin iframe ficticio) ──

function ClosedFormNotice({ titulo, contexto }: { titulo: string; contexto: string }) {
  const wa = 'https://wa.me/51926553131?text=' + encodeURIComponent('Hola, quiero informacion sobre las inscripciones de ' + contexto + '.')
  return (
    <div className="insc-form-help">
      <h3 className="insc-form-help__title">Próximamente</h3>
      <p className="insc-form-help__text">
        Las inscripciones para {titulo} aún no están abiertas. Te avisaremos
        aquí cuando estén disponibles; mientras tanto, puedes consultar por WhatsApp.
      </p>
      <a className="insc-form-help__btn" href={wa} target="_blank" rel="noopener noreferrer" style={{ color: '#FFFFFF' }}>
        Consultar por WhatsApp
      </a>
    </div>
  )
}

// ── Screen: MUN FORM ──────────────────────────────────────────────────────────

function MunFormScreen({ modalidad, onBack }: { modalidad: MunModalidadId; onBack: () => void }) {
  const m = MUN_MODALIDADES.find(x => x.id === modalidad)!
  const urls = MUN_FORM_URLS[modalidad]
  return (
    <div className="insc-screen">
      <BackBtn onClick={onBack} label="Volver a modalidades" />
      <div className="insc-fhead">
        <div className="insc-fhead__tag">{m.cat}</div>
        <h2 className="insc-fhead__title">{m.title}</h2>
        <p className="insc-fhead__sub">{m.desc}</p>
      </div>
      <div className="insc-fbody">
        {urls ? (
          <>
            <div className="insc-form-embed">
              <iframe
                src={urls.iframe}
                width="100%"
                height={urls.height || 1200}
                frameBorder="0"
                marginHeight={0}
                marginWidth={0}
                title="Formulario SoPeD MUN"
              >
                Cargando formulario...
              </iframe>
            </div>
            <FormHelpFallback externalUrl={urls.external} />
          </>
        ) : (
          <ClosedFormNotice titulo={m.title} contexto="SoPeD MUN 2027" />
        )}
      </div>
    </div>
  )
}

// ── Screen: OTHER FORM ────────────────────────────────────────────────────────

function OtherFormScreen({
  program,
  onBack,
}: {
  program: Exclude<ProgramId, 'mun'>
  onBack: () => void
}) {
  const p = PROGRAMS.find(x => x.id === program)!

  return (
    <div className="insc-screen">
      <BackBtn onClick={onBack} label="Volver a programas" />
      <div className="insc-fhead">
        <div className="insc-fhead__tag">{p.category}</div>
        <h2 className="insc-fhead__title">{p.title}</h2>
        <p className="insc-fhead__sub">{p.subtitle}</p>
      </div>
      <div className="insc-fbody">
        <ClosedFormNotice titulo={p.title} contexto={p.title} />
      </div>
    </div>
  )
}

// ── Page Root ─────────────────────────────────────────────────────────────────

export default function InscripcionPage() {
  // Wrapped with Suspense per Next.js 14 requirement for useSearchParams
  return (
    <Suspense fallback={null}>
      <InscripcionPageInner />
    </Suspense>
  )
}

function InscripcionPageInner() {
  const searchParams = useSearchParams()
  const program = searchParams.get('program')
  const [view, setView] = useState<ViewState>(() =>
    program === 'mun'
      ? { screen: 'mun-modalidades' }
      : { screen: 'hub' }
  )

  const handleProgram = (id: ProgramId) => {
    if (id === 'mun') setView({ screen: 'mun-modalidades' })
    else setView({ screen: 'other-form', program: id as Exclude<ProgramId, 'mun'> })
  }

  return (
    <Layout>
      <style jsx global>{`

        /* ═══════════════════════════════════════════════════
           INSCRIPCION 2027 — Editorial Premium Redesign
           ═══════════════════════════════════════════════════ */

        /* ── Page shell ── */

        .insc-page {
          position: relative;
          min-height: 100vh;
          padding: 8rem 0 9rem;
          isolation: isolate;
        }

        .insc-wrap {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 2rem;
        }
        @media (min-width: 768px)  { .insc-wrap { padding: 0 3rem; } }
        @media (min-width: 1280px) { .insc-wrap { padding: 0 2.5rem; } }

        /* ── Screen transition ── */

        .insc-screen {
          animation: inscIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes inscIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Back navigation spacing ── */

        .insc-screen > .bb {
          margin-bottom: 2.25rem;
        }

        /* ── Staggered card animations ── */

        .insc-prog,
        .insc-mod,
        .insc-step {
          opacity: 0;
          animation: inscCardIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes inscCardIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .insc-dir__list > .insc-prog:nth-child(1) { animation-delay: 0.05s; }
        .insc-dir__list > .insc-prog:nth-child(2) { animation-delay: 0.10s; }
        .insc-dir__list > .insc-prog:nth-child(3) { animation-delay: 0.15s; }
        .insc-dir__list > .insc-prog:nth-child(4) { animation-delay: 0.20s; }
        .insc-dir__list > .insc-prog:nth-child(5) { animation-delay: 0.25s; }

        .insc-mods > .insc-mod:nth-child(1) { animation-delay: 0.08s; }
        .insc-mods > .insc-mod:nth-child(2) { animation-delay: 0.14s; }
        .insc-mods > .insc-mod:nth-child(3) { animation-delay: 0.20s; }
        .insc-mods > .insc-mod:nth-child(4) { animation-delay: 0.26s; }
        .insc-mods > .insc-mod:nth-child(5) { animation-delay: 0.32s; }

        .insc-process__steps > .insc-step:nth-child(1) { animation-delay: 0.10s; }
        .insc-process__steps > .insc-step:nth-child(2) { animation-delay: 0.18s; }
        .insc-process__steps > .insc-step:nth-child(3) { animation-delay: 0.26s; }
        .insc-process__steps > .insc-step:nth-child(4) { animation-delay: 0.34s; }

        /* ── Utilities ── */

        .insc-dot {
          display: inline-block;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(39,33,29, 0.65);
          flex-shrink: 0;
        }

        .insc-rule {
          height: 1px;
          background: linear-gradient(90deg, rgba(39,33,29,0.12), rgba(39,33,29,0.04), transparent);
          margin: 3.5rem 0;
        }

        /* ── Status badges ── */

        .insc-status {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-family: var(--font-outfit);
          font-size: 0.63rem;
          color: rgba(39,33,29,0.62);
          letter-spacing: 0.02em;
        }
        .insc-status__dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #FFFFFF;
          flex-shrink: 0;
        }
        .insc-status--on .insc-status__dot {
          background: #4ade80;
          box-shadow: 0 0 7px rgba(74, 222, 128, 0.55);
        }
        .insc-status--on { color: rgba(39,33,29,0.62); }

        /* ════════════════════════════════════════
           HUB SCREEN  —  Hero
           ════════════════════════════════════════ */

        .insc-hero {
          position: relative;
          margin-bottom: 0;
        }
        .insc-hero::after {
          content: 'SoPeD';
          position: absolute;
          top: -0.5rem;
          right: -1rem;
          font-family: var(--font-cormorant);
          font-size: clamp(8rem, 18vw, 16rem);
          font-weight: 300;
          font-style: italic;
          color: rgba(39,33,29,0.025);
          line-height: 1;
          pointer-events: none;
          user-select: none;
          letter-spacing: -0.04em;
        }

        .insc-hero__eyebrow {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(39,33,29,0.72);
          margin-bottom: 2rem;
        }

        .insc-hero__grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: start;
          margin-bottom: 3rem;
        }
        @media (max-width: 860px) {
          .insc-hero__grid { grid-template-columns: 1fr; gap: 2rem; }
        }

        .insc-hero__h1 {
          font-family: var(--font-cormorant);
          font-size: clamp(2.8rem, 5vw, 5.2rem);
          font-weight: 300;
          color: rgba(39,33,29,0.92);
          line-height: 1.04;
          letter-spacing: -0.02em;
        }
        .insc-hero__h1 em {
          font-style: italic;
          color: rgba(39,33,29, 0.88);
        }

        .insc-hero__sub {
          font-family: var(--font-outfit);
          font-size: 0.875rem;
          color: rgba(39,33,29,0.66);
          line-height: 1.9;
          align-self: center;
        }

        /* ── Metrics ── */

        .insc-hero__metrics {
          display: flex;
          gap: 2.5rem;
          padding-top: 2.5rem;
          border-top: 1px solid rgba(39,33,29, 0.06);
          flex-wrap: wrap;
        }
        .insc-metric {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .insc-metric__n {
          display: block;
          font-family: var(--font-cormorant);
          font-size: 2.8rem;
          font-weight: 300;
          color: rgba(39,33,29, 0.82);
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .insc-metric__l {
          display: block;
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          color: rgba(39,33,29,0.62);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        /* ════════════════════════════════════════
           HUB SCREEN  —  Program directory
           ════════════════════════════════════════ */

        .insc-dir {}

        .insc-dir__head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }
        .insc-dir__label {
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(39,33,29,0.62);
        }
        .insc-dir__count {
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          color: rgba(39,33,29,0.72);
          letter-spacing: 0.04em;
        }

        .insc-dir__list {
          display: flex;
          flex-direction: column;
          border-top: 1px solid rgba(39,33,29, 0.06);
        }

        /* ── Program row (premium card) ── */

        .insc-prog {
          display: grid;
          grid-template-columns: 2.5rem 1fr 1fr 200px 1.5rem;
          align-items: center;
          gap: 1.5rem;
          padding: 1.4rem 1.5rem;
          background: #FFFFFF;
          border: 1px solid rgba(39,33,29,0.05);
          border-radius: 8px;
          cursor: pointer;
          text-align: left;
          position: relative;
          transition:
            background 0.25s ease,
            border-color 0.25s ease,
            box-shadow 0.3s ease,
            transform 0.3s ease;
          margin-bottom: 0.5rem;
        }
        .insc-prog::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 8px;
          background: linear-gradient(135deg, rgba(39,33,29,0.03), transparent 50%);
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .insc-prog:hover {
          background: #F7F4EE;
          border-color: rgba(39,33,29,0.6);
          box-shadow: 0 8px 28px rgba(0,0,0,0.35);
          transform: translateY(-2px);
        }
        .insc-prog:hover::before {
          opacity: 1;
        }
        .insc-prog:focus-visible {
          outline: 2px solid rgba(39,33,29,0.62);
          outline-offset: 2px;
        }
        .insc-prog > * {
          position: relative;
          z-index: 1;
        }
        .insc-prog:hover .insc-prog__title { color: rgba(39,33,29,0.92); }
        .insc-prog:hover .insc-prog__idx { color: rgba(39,33,29,0.60); }
        .insc-prog:hover .insc-prog__arrow {
          color: rgba(39,33,29,0.7);
          transform: translateX(4px);
        }

        .insc-prog--featured {
          background: linear-gradient(135deg, rgba(160,16,40,0.2), rgba(160,16,40,0.08));
          border-color: rgba(160,16,40,0.25);
        }
        .insc-prog--featured .insc-prog__title {
          color: rgba(39,33,29, 0.92);
        }
        .insc-prog--featured .insc-prog__idx {
          color: rgba(39,33,29, 0.35);
        }
        .insc-prog--featured:hover {
          background: linear-gradient(135deg, rgba(160,16,40,0.08), rgba(160,16,40,0.12));
        }

        @media (max-width: 900px) {
          .insc-prog {
            grid-template-columns: 2rem 1fr auto 1.5rem;
            padding: 1.2rem 1rem;
          }
          .insc-prog__detail { display: none; }
          .insc-prog__cat    { display: none; }
        }
        @media (max-width: 560px) {
          .insc-prog {
            grid-template-columns: 2rem 1fr auto;
            gap: 0.75rem;
            padding: 1rem 0.75rem;
          }
          .insc-prog__arrow { display: none; }
        }

        .insc-prog__idx {
          font-family: var(--font-cormorant);
          font-size: 0.9rem;
          font-weight: 400;
          color: #A01028;
          letter-spacing: 0.04em;
          flex-shrink: 0;
          transition: color 0.25s ease;
        }

        .insc-prog__main {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }
        .insc-prog__title {
          font-family: var(--font-cormorant);
          font-size: 1.5rem;
          font-weight: 400;
          color: rgba(39,33,29, 0.85);
          line-height: 1;
          letter-spacing: -0.01em;
          transition: color 0.25s ease;
        }
        .insc-prog__sub {
          font-family: var(--font-outfit);
          font-size: 0.7rem;
          color: rgba(39,33,29,0.62);
          letter-spacing: 0.02em;
        }

        .insc-prog__detail {
          font-family: var(--font-outfit);
          font-size: 0.7rem;
          color: rgba(39,33,29,0.62);
        }

        .insc-prog__meta {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.4rem;
        }
        .insc-prog__cat {
          font-family: var(--font-outfit);
          font-size: 0.58rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(39,33,29,0.66);
          border: 1px solid rgba(39,33,29, 0.14);
          padding: 0.15rem 0.5rem;
          border-radius: 2px;
        }

        .insc-prog__arrow {
          color: rgba(39,33,29, 0.1);
          display: flex;
          align-items: center;
          flex-shrink: 0;
          transition: color 0.25s ease, transform 0.25s ease;
        }

        /* ════════════════════════════════════════
           MUN SCREEN  —  Modalidades
           ════════════════════════════════════════ */

        .insc-mun-head {
          position: relative;
          margin-bottom: 2.5rem;
        }
        .insc-mun-head__eye {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(39,33,29,0.72);
          margin-bottom: 1.5rem;
        }
        .insc-mun-head__h2 {
          font-family: var(--font-cormorant);
          font-size: clamp(3.5rem, 7vw, 6rem);
          font-weight: 300;
          color: rgba(39,33,29,0.92);
          line-height: 1.07;
          letter-spacing: -0.02em;
          margin-bottom: 1rem;
        }
        .insc-mun-head__h2 em {
          font-style: italic;
          color: rgba(39,33,29, 0.85);
        }
        .insc-mun-head__sub {
          font-family: var(--font-outfit);
          font-size: 1.15rem;
          color: rgba(39,33,29, 0.45);
          line-height: 1.9;
          max-width: 820px;
        }

        /* ── Institutional card ── */

        .insc-inst {
          width: 100%;
          background: linear-gradient(160deg, rgba(160,16,40,0.12) 0%, rgba(160,16,40,0.15) 100%);
          border: 1px solid rgba(39,33,29, 0.18);
          border-radius: 12px;
          padding: 2rem 2.25rem;
          cursor: pointer;
          text-align: left;
          margin-bottom: 1.5rem;
          position: relative;
          overflow: hidden;
          transition:
            border-color 0.25s ease,
            background 0.25s ease,
            box-shadow 0.3s ease;
          isolation: isolate;
        }
        .insc-inst::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 70% 80% at 85% 50%, rgba(39,33,29,0.08) 0%, transparent 65%);
          pointer-events: none;
          z-index: 0;
        }
        .insc-inst::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -30%;
          width: 60%;
          height: 200%;
          background: linear-gradient(90deg, transparent, rgba(39,33,29,0.03), transparent);
          transform: rotate(25deg);
          pointer-events: none;
          transition: transform 0.6s ease;
          z-index: 0;
        }
        .insc-inst:hover {
          border-color: rgba(39,33,29, 0.35);
          background: linear-gradient(160deg, rgba(160,16,40,0.10) 0%, rgba(160,16,40,0.2) 100%);
          box-shadow:
            0 20px 56px rgba(0,0,0,0.45),
            0 0 0 1px rgba(39,33,29,0.06);
          transform: translateY(-2px);
        }
        .insc-inst:hover::after {
          transform: rotate(25deg) translateX(20%);
        }
        .insc-inst:hover .insc-inst__cta {
          color: rgba(39,33,29,0.9);
        }
        .insc-inst:hover .insc-inst__cta svg {
          transform: translateX(4px);
        }
        .insc-inst:focus-visible {
          outline: 2px solid rgba(39,33,29,0.62);
          outline-offset: 2px;
        }
        .insc-inst > * {
          position: relative;
          z-index: 1;
        }

        .insc-inst__top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        .insc-inst__badge {
          font-family: var(--font-outfit);
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(39,33,29, 0.82);
          background: rgba(39,33,29, 0.07);
          border: 1px solid rgba(39,33,29, 0.25);
          padding: 0.22rem 0.65rem;
          border-radius: 2px;
        }
        .insc-inst__priority {
          font-family: var(--font-outfit);
          font-size: 0.58rem;
          color: rgba(39,33,29,0.6);
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .insc-inst__body {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 2rem;
        }
        @media (max-width: 640px) {
          .insc-inst__body { flex-direction: column; align-items: flex-start; }
        }
        .insc-inst__left {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .insc-inst__cat {
          font-family: var(--font-outfit);
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(39,33,29, 0.5);
        }
        .insc-inst__title {
          font-family: var(--font-cormorant);
          font-size: clamp(1.6rem, 2.5vw, 2.3rem);
          font-weight: 400;
          color: rgba(39,33,29, 0.9);
          line-height: 1.05;
        }
        .insc-inst__desc {
          font-family: var(--font-outfit);
          font-size: 0.8rem;
          color: rgba(39,33,29,0.62);
          line-height: 1.72;
          max-width: 560px;
        }
        .insc-inst__right {
          flex-shrink: 0;
        }
        .insc-inst__cta {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-outfit);
          font-size: 0.8rem;
          font-weight: 500;
          color: rgba(39,33,29,0.72);
          transition: color 0.25s ease;
          white-space: nowrap;
        }
        .insc-inst__cta svg {
          transition: transform 0.25s ease;
        }

        /* ── Modalidades grid ── */

        .insc-mods {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1.25rem;
          margin-bottom: 4rem;
        }

        .insc-mod {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1rem;
          padding: 2rem;
          background: #FFFFFF;
          border: 1px solid rgba(39,33,29,0.06);
          border-radius: 12px;
          cursor: pointer;
          text-align: left;
          width: 100%;
          min-height: 260px;
          transition:
            transform 0.3s ease,
            border-color 0.3s ease,
            box-shadow 0.3s ease,
            background 0.3s ease;
        }
        .insc-mod:hover {
          transform: translateY(-4px);
          border-color: rgba(39,33,29,0.25);
          background: #F7F4EE;
          box-shadow: 0 18px 44px rgba(0,0,0,0.4);
        }
        .insc-mod:focus-visible {
          outline: 2px solid rgba(39,33,29,0.62);
          outline-offset: 2px;
        }
        .insc-mod:hover .insc-mod__arrow {
          color: rgba(39,33,29,0.7);
          transform: translateX(3px);
        }

        @media (max-width: 768px) {
          .insc-mod {
            min-height: auto;
            padding: 1.5rem;
          }
          .insc-mod__right {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            width: 100%;
          }
        }

        .insc-mod__left {
          display: flex;
          flex-direction: column;
          gap: 0.28rem;
        }
        .insc-mod__cat {
          font-family: var(--font-outfit);
          font-size: 0.56rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(39,33,29,0.66);
        }
        .insc-mod__title {
          font-family: var(--font-cormorant);
          font-size: 1.35rem;
          font-weight: 400;
          color: rgba(39,33,29, 0.88);
          line-height: 1.1;
        }

        .insc-mod__center {
          display: flex;
          flex-direction: column;
          gap: 0.28rem;
        }
        .insc-mod__desc {
          font-family: var(--font-outfit);
          font-size: 0.76rem;
          color: rgba(39,33,29, 0.27);
          line-height: 1.65;
        }
        .insc-mod__sub {
          font-family: var(--font-outfit);
          font-size: 0.62rem;
          color: rgba(39,33,29, 0.14);
        }

        .insc-mod__right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
          margin-top: auto;
        }
        .insc-mod__cap {
          font-family: var(--font-outfit);
          font-size: 0.58rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(39,33,29, 0.4);
          border: 1px solid rgba(39,33,29, 0.14);
          padding: 0.17rem 0.5rem;
          border-radius: 2px;
          white-space: nowrap;
        }

        /* ── Status indicator ── */
        .insc-mod__status {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-family: var(--font-outfit);
          font-size: 0.54rem;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          margin-bottom: 0.15rem;
        }
        .insc-mod__status-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .insc-mod__status--abierto {
          color: rgba(39,33,29, 0.7);
        }
        .insc-mod__status--abierto .insc-mod__status-dot {
          background: #C80030;
          box-shadow: 0 0 6px rgba(200, 0, 48, 0.4);
        }
        .insc-mod__status--proximamente {
          color: rgba(39,33,29, 0.45);
        }
        .insc-mod__status--proximamente .insc-mod__status-dot {
          background: rgba(160, 16, 40, 0.5);
        }
        .insc-mod__status--cerrado {
          color: rgba(39,33,29,0.62);
        }
        .insc-mod__status--cerrado .insc-mod__status-dot {
          background: #FFFFFF;
        }
        .insc-mod__arrow {
          color: rgba(39,33,29, 0.1);
          display: flex;
          align-items: center;
          flex-shrink: 0;
          transition: color 0.25s ease, transform 0.25s ease;
        }

        /* ── Process timeline ── */

        .insc-process {
          border-top: 1px solid rgba(39,33,29, 0.06);
          padding-top: 2.5rem;
        }
        .insc-process__label {
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(39,33,29, 0.14);
          margin-bottom: 1.5rem;
        }
        .insc-process__steps {
          display: flex;
          position: relative;
        }
        .insc-process__steps::before {
          content: '';
          position: absolute;
          top: 1.25rem;
          left: 1.5rem;
          right: 1.5rem;
          height: 1px;
          background: linear-gradient(90deg, rgba(39,33,29,0.25), rgba(39,33,29,0.05), transparent);
        }

        .insc-step {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          position: relative;
          z-index: 1;
        }
        .insc-step__n {
          width: 2.5rem;
          height: 2.5rem;
          border: 1px solid rgba(39,33,29, 0.18);
          border-radius: 50%;
          background: #F7F4EE;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-cormorant);
          font-size: 0.85rem;
          color: rgba(39,33,29, 0.55);
          transition: border-color 0.25s ease, background 0.25s ease;
        }
        .insc-step:hover .insc-step__n {
          border-color: rgba(39,33,29, 0.4);
          background: rgba(39,33,29,0.04);
        }
        .insc-step__l {
          font-family: var(--font-outfit);
          font-size: 0.62rem;
          color: rgba(39,33,29,0.62);
          text-align: center;
          line-height: 1.45;
          max-width: 80px;
        }

        @media (max-width: 560px) {
          .insc-process__steps {
            flex-direction: column;
            gap: 0.5rem;
          }
          .insc-process__steps::before { display: none; }
          .insc-step {
            flex-direction: row;
            align-items: center;
            gap: 0.75rem;
          }
          .insc-step__l {
            text-align: left;
            max-width: none;
          }
        }

        /* ════════════════════════════════════════
           FORM SCREENS
           ════════════════════════════════════════ */

        .insc-fhead {
          position: relative;
          margin-bottom: 2.5rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(39,33,29, 0.06);
        }
        .insc-fhead__tag {
          font-family: var(--font-outfit);
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(39,33,29, 0.55);
          margin-bottom: 0.75rem;
        }
        .insc-fhead__title {
          font-family: var(--font-cormorant);
          font-size: clamp(2rem, 3.5vw, 3.2rem);
          font-weight: 300;
          color: rgba(39,33,29,0.92);
          line-height: 1.1;
          margin-bottom: 0.75rem;
        }
        .insc-fhead__sub {
          font-family: var(--font-outfit);
          font-size: 0.85rem;
          color: rgba(39,33,29, 0.28);
          line-height: 1.8;
          max-width: 580px;
        }

        .insc-fbody {
          width: 100%;
        }

        .insc-form-embed {
          position: relative;
          width: 100%;
          border: 1px solid rgba(160,16,40,0.12);
          border-radius: 12px;
          overflow: hidden;
          background: #F7F4EE;
          box-shadow: 0 8px 32px rgba(0,0,0,0.35);
        }

        .insc-form-embed iframe {
          display: block;
          position: relative;
          z-index: 1;
          width: 100%;
          min-height: 1200px;
          background: #fff;
        }

        /* ── Registration notice ── */

        .insc-notice {
          margin-bottom: 2.5rem;
          opacity: 0;
          animation: inscCardIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards;
        }
        .insc-notice__inner {
          position: relative;
          display: flex;
          overflow: hidden;
          border-radius: 12px;
          background:
            linear-gradient(160deg, rgba(160,16,40,0.15) 0%, rgba(160,16,40,0.06) 50%, transparent 100%),
            #FFFFFF;
          border: 1px solid rgba(160,16,40,0.25);
        }
        .insc-notice__accent {
          width: 4px;
          flex-shrink: 0;
          background: linear-gradient(180deg, #A01028, #C80030);
        }
        .insc-notice__content {
          padding: 1.75rem 2rem;
        }
        .insc-notice__eyebrow {
          display: block;
          font-family: var(--font-outfit);
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(200,0,48,0.7);
          margin-bottom: 0.5rem;
        }
        .insc-notice__title {
          font-family: var(--font-cormorant);
          font-size: clamp(1.6rem, 3vw, 2.2rem);
          font-weight: 400;
          color: rgba(39,33,29,0.92);
          line-height: 1.15;
          margin-bottom: 0.6rem;
        }
        .insc-notice__text {
          font-family: var(--font-outfit);
          font-size: 0.82rem;
          color: rgba(39,33,29,0.66);
          line-height: 1.8;
          max-width: 480px;
        }

        @media (max-width: 480px) {
          .insc-notice__content { padding: 1.25rem 1.25rem; }
        }

        /* ── Form fallback block ── */

        .insc-form-help {
          margin: 2rem auto 0;
          max-width: 560px;
          text-align: center;
          padding: 2.5rem 2rem;
          background:
            linear-gradient(160deg, rgba(160,16,40,0.12) 0%, transparent 55%),
            #FFFFFF;
          border: 1px solid rgba(39,33,29, 0.1);
          border-radius: 12px;
          opacity: 0;
          animation: inscCardIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .insc-prog, .insc-mod, .insc-step, .insc-notice, .insc-notice__inner { opacity: 1; animation: none; }
        }
        .insc-form-help__icon {
          width: 44px;
          height: 44px;
          margin: 0 auto 1.25rem;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(39,33,29, 0.78);
          background: linear-gradient(135deg, rgba(200,0,48,0.16), rgba(160,16,40,0.08));
          border: 1px solid rgba(200, 0, 48, 0.3);
        }
        .insc-form-help__title {
          font-family: var(--font-cormorant);
          font-size: 1.4rem;
          font-weight: 400;
          color: rgba(39,33,29, 0.92);
          letter-spacing: -0.01em;
          line-height: 1.2;
          margin-bottom: 0.6rem;
        }
        .insc-form-help__text {
          font-family: var(--font-outfit);
          font-size: 0.82rem;
          color: rgba(39,33,29,0.66);
          line-height: 1.8;
          max-width: 420px;
          margin: 0 auto 1.75rem;
        }
        .insc-form-help__btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          min-height: 48px;
          padding: 0 1.9rem;
          font-family: var(--font-outfit);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #27211D;
          text-decoration: none;
          background: linear-gradient(135deg, #A01028 0%, #C80030 100%);
          border: 1px solid rgba(39,33,29, 0.14);
          border-radius: 6px;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(200, 0, 48, 0.28);
          transition:
            transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.25s ease;
        }
        .insc-form-help__btn svg {
          transition: transform 0.25s ease;
        }
        .insc-form-help__btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 38px rgba(200, 0, 48, 0.38);
        }
        .insc-form-help__btn:hover svg {
          transform: translate(2px, -2px);
        }
        .insc-form-help__btn:active {
          transform: translateY(0) scale(0.98);
          transition-duration: 0.06s;
        }
        .insc-form-help__btn:focus-visible {
          outline: 2px solid rgba(39,33,29, 0.6);
          outline-offset: 3px;
        }
        .insc-form-help__note {
          font-family: var(--font-outfit);
          font-size: 0.62rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(39,33,29, 0.2);
          margin-top: 1.25rem;
        }

        @media (max-width: 480px) {
          .insc-form-help {
            padding: 2rem 1.25rem;
          }
          .insc-form-help__btn {
            width: 100%;
            max-width: 340px;
          }
        }

      `}</style>

      <div className="insc-page">
        <div className="insc-wrap">

          {view.screen === 'hub' && (
            <HubScreen onSelect={handleProgram} />
          )}

          {view.screen === 'mun-modalidades' && (
            <MunModalidadesScreen
              onSelect={(m) => setView({ screen: 'mun-form', modalidad: m })}
              onBack={() => setView({ screen: 'hub' })}
            />
          )}

          {view.screen === 'mun-form' && (
            <MunFormScreen
              modalidad={view.modalidad}
              onBack={() => setView({ screen: 'mun-modalidades' })}
            />
          )}

          {view.screen === 'other-form' && (
            <OtherFormScreen
              program={view.program}
              onBack={() => setView({ screen: 'hub' })}
            />
          )}

        </div>
      </div>
    </Layout>
  )
}