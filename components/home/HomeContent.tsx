import Link from 'next/link'
import AlliancesRibbon from '@/components/institucional/AlliancesRibbon'
import ClubsSupport from '@/components/home/ClubsSupport'

// ─── DATA ────────────────────────────────────────────────────────────────────

const programs = [
  {
    index: '01',
    title: 'SoPeD MUN',
    tag: 'Competitivo Internacional',
    description: 'Modelo de Naciones Unidas de nivel internacional. Debate diplomático, resoluciones y formación en política global.',
    href: '/mun',
  },
  {
    index: '02',
    title: 'SoPeDebate',
    tag: 'Programa Educativo',
    description: 'Programa integral de debate para estudiantes de secundaria. Oratoria, argumentación y pensamiento crítico.',
    href: '/debate-escolar',
  },
  {
    index: '03',
    title: 'Talleres & Formación',
    tag: 'Desarrollo Académico',
    description: 'Talleres especializados en argumentación, oratoria, investigación y liderazgo académico.',
    href: '/programas',
  },
]

const pillars = [
  {
    title: 'Metodología probada',
    desc: 'Técnicas de debate parlamentario y diplomático adaptadas al contexto latinoamericano.',
  },
  {
    title: 'Mentores especializados',
    desc: 'Formadores con experiencia en competencias nacionales e internacionales.',
  },
  {
    title: 'Red académica',
    desc: 'Comunidad de egresados activos en universidades de élite del Perú y el mundo.',
  },
  {
    title: 'Reconocimiento oficial',
    desc: 'Certificaciones válidas y reconocidas por instituciones educativas.',
  },
]

// ─── SECTIONS ────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="pub-hero" aria-labelledby="hero-title">
      <div className="pub-hero__frame">
        <video
          className="pub-hero__img"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/img/hero-mun.jpg"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/hero-bandera.mp4" type="video/mp4" />
        </video>
        <div className="pub-hero__scrim" aria-hidden="true" />
        <div className="pub-hero__content">
          <p className="pub-hero__eyebrow">Sociedad Peruana de Debate</p>
          <h1 id="hero-title" className="pub-hero__title">
            Donde el pensamiento <em>se transforma en liderazgo.</em>
          </h1>
          <p className="pub-hero__sub">
            La plataforma académica líder en debate competitivo del Perú.
            Formamos líderes, diplomáticos y oradores mediante estándares internacionales de excelencia.
          </p>
          <div className="pub-hero__actions">
            <Link href="/programas" className="soped-btn soped-btn--primary">
              Conocer programas
            </Link>
            <Link href="/nosotros" className="soped-btn soped-btn--ghost">
              Conocer la institución
            </Link>
          </div>
        </div>
      </div>

      <div className="pub-hero__strip">
        <p className="pub-hero__strip-text">
          <strong>Participa en SoPeD</strong>
          Inscripciones abiertas para el próximo ciclo académico.
        </p>
        <Link href="/inscripcion" className="pub-hero__strip-btn">
          Inscribirse ahora
        </Link>
      </div>
    </section>
  )
}

function IntroSection() {
  return (
    <section className="soped-section" aria-labelledby="intro-title">
      <div className="soped-container pub-intro">
        <div>
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Nuestra institución</span>
          </div>
          <h2 id="intro-title" className="soped-section__h2">
            Bienvenidos a SoPeD
          </h2>
          <p className="pub-intro__body" style={{ marginTop: '1.25rem' }}>
            SoPeD es la plataforma académica líder en debate competitivo del
            Perú. Formamos estudiantes con pensamiento crítico avanzado,
            capacidad argumentativa y liderazgo intelectual.
          </p>
          <Link href="/nosotros" className="soped-btn soped-btn--ghost" style={{ marginTop: '1.75rem' }}>
            Conocer la institución
          </Link>
        </div>
        <img
          className="pub-intro__img"
          src="/img/intro-pedro.jpg"
          alt="Integrante de SoPeD en un campus universitario"
          width={1100}
          height={1467}
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  )
}

function ProgramsSection() {
  return (
    <section className="soped-section" aria-labelledby="programs-title">
      <div className="soped-container">
        <header className="soped-section__header">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Nuestros Programas</span>
          </div>
          <h2 id="programs-title" className="soped-section__h2">
            Formación académica<br />de élite
          </h2>
        </header>

        <div className="soped-programs">
          {programs.map((p) => (
            <Link href={p.href} key={p.index} className="soped-program-card">
              <span className="soped-program-card__index">{p.index}</span>
              <div className="soped-program-card__body">
                <span className="soped-tag">{p.tag}</span>
                <h3 className="soped-program-card__title">{p.title}</h3>
                <p className="soped-program-card__desc">{p.description}</p>
              </div>
              <span className="soped-program-card__arrow">Conocer el programa →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureSection() {
  return (
    <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="feature-title">
      <div className="soped-container">
        <div className="pub-feature">
          <img
            className="pub-feature__img"
            src="/img/mun-lucero.jpg"
            alt="Delegada de SoPeD frente a un panel con emblemas de Naciones Unidas"
            width={626}
            height={628}
            loading="lazy"
            decoding="async"
          />
          <div className="pub-feature__body">
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Actividad destacada</span>
            </div>
            <h2 id="feature-title" className="soped-section__h2">
              SoPeD MUN
            </h2>
            <p className="pub-intro__body" style={{ marginTop: '1rem' }}>
              Modelo de Naciones Unidas de nivel internacional. Debate
              diplomático, resoluciones y formación en política global para
              estudiantes que quieren argumentar con rigor y representar a
              su institución con solvencia.
            </p>
            <Link href="/mun" className="soped-btn soped-btn--primary">
              Explorar SoPeD MUN
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function WhySection() {
  return (
    <section
      className="soped-section"
      style={{ background: 'var(--pub-surface)' }}
      aria-labelledby="why-title"
    >
      <div className="soped-container">
        <header className="soped-section__header">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Por qué SoPeD</span>
          </div>
          <h2 id="why-title" className="soped-section__h2">
            Más que debate.<br />
            <em className="soped-gold-italic">Una formación completa.</em>
          </h2>
        </header>

        <div className="pub-pillars">
          {pillars.map((item, i) => (
            <div key={i} className="soped-pillar">
              <span className="soped-pillar__dot" aria-hidden="true" />
              <div>
                <p className="soped-pillar__title">{item.title}</p>
                <p className="soped-pillar__desc">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="soped-section soped-cta" aria-labelledby="cta-title">
      <div className="soped-container soped-cta__inner">
        <div className="soped-eyebrow soped-eyebrow--center">
          <span className="soped-eyebrow__line" aria-hidden="true" />
          <span>Únete a SoPeD</span>
          <span className="soped-eyebrow__line" aria-hidden="true" />
        </div>
        <h2 id="cta-title" className="soped-cta__h2">
          Tu formación como líder<br />comienza aquí.
        </h2>
        <p className="soped-cta__sub">
          Inscripciones abiertas para el próximo ciclo académico.
        </p>
        <div className="soped-hero__actions" style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
          <Link href="/inscripcion" className="soped-btn soped-btn--primary">
            Inscribirse ahora
          </Link>
          <Link href="/nosotros" className="soped-btn soped-btn--ghost">
            Conocer más
          </Link>
        </div>
      </div>
    </section>
  )
}

// ─── EXPORT ───────────────────────────────────────────────────────────────────

export default function HomeContent() {
  return (
    <>
      <Hero />
      <IntroSection />
      <ClubsSupport />
      <ProgramsSection />
      <FeatureSection />
      <WhySection />
      <AlliancesRibbon />
      <CTASection />
    </>
  )
}
