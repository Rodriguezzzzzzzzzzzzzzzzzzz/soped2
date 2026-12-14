import Link from 'next/link'
import { talks, whatsappEvento } from '@/data/eventos'
import Reveal from '@/components/programas/Reveal'

const styles = `
  .tk-hero { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
  .tk-cover { aspect-ratio: 4 / 3; border-radius: 16px; background: var(--pub-red); color: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.7rem; text-align: center; padding: 2rem; }
  .tk-cover__rule { width: 2.5rem; height: 2px; background: rgba(255,255,255,0.75); }
  .tk-cover__title { font-family: var(--font-cormorant); font-size: clamp(2rem, 4vw, 3rem); font-weight: 500; line-height: 1.1; }
  .tk-cover__sub { font-family: var(--font-outfit); font-size: 0.8rem; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(255,255,255,0.82); }
  .tk-ficha { margin-top: 1.75rem; border-top: 1px solid var(--pub-line); }
  .tk-ficha__row { display: grid; grid-template-columns: 10.5rem 1fr; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--pub-line); align-items: baseline; }
  .tk-ficha dt { font-family: var(--font-outfit); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--pub-muted); }
  .tk-ficha dd { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.55; color: var(--pub-ink-2); margin: 0; }
  .tk-cols { display: grid; grid-template-columns: 0.85fr 1.6fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
  .tk-cols__text { max-width: 62ch; }
  .tk-cols__text p + p { margin-top: 1.15rem; }
  .tk-close { background: var(--pub-surface); border: 1px solid var(--pub-line); border-radius: 20px; padding: clamp(1.75rem, 4vw, 2.75rem); display: flex; align-items: center; justify-content: space-between; gap: 1.5rem 3rem; }
  .tk-close__actions { display: flex; flex-direction: column; align-items: flex-start; gap: 0.95rem; flex-shrink: 0; }
  .tk-textlink { font-family: var(--font-outfit); font-size: 0.95rem; font-weight: 600; color: var(--pub-red); text-decoration: none; }
  .tk-textlink:hover { color: var(--pub-red-dark); text-decoration: underline; text-underline-offset: 4px; }
  .tk-textlink:focus-visible { outline: 2px solid var(--pub-red); outline-offset: 3px; border-radius: 4px; }
  .tk-wa-btn { display: inline-flex; align-items: center; gap: 0.55rem; }
  @media (max-width: 900px) {
    .tk-hero { grid-template-columns: 1fr; gap: 1.75rem; }
    .tk-cover { aspect-ratio: 16 / 10; }
    .tk-cols { grid-template-columns: 1fr; gap: 1.5rem; }
    .tk-close { flex-direction: column; align-items: flex-start; }
    .tk-ficha__row { grid-template-columns: 8.5rem 1fr; }
  }
`

function WhatsAppIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2.1-5.5A8.5 8.5 0 1 1 21 11.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <g transform="translate(4.6 4.6) scale(0.62)">
        <path fill="currentColor" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
      </g>
    </svg>
  )
}

export default function SopedTalksPage() {
  const waLink = whatsappEvento(talks)

  return (
    <>
      <style>{styles}</style>

      {/* ═══ PRESENTACIÓN ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <Reveal>
          <div className="soped-container tk-hero" style={{ paddingTop: 0 }}>
            <div>
              <div className="soped-eyebrow">
                <span className="soped-eyebrow__line" aria-hidden="true" />
                <span>Eventos SoPeD · Ciclo de conferencias</span>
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
                SoPeD <em style={{ fontStyle: 'italic', color: 'var(--pub-red)' }}>Talks</em>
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
                El ciclo de conferencias de la Sociedad Peruana de Debate: un
                espacio para seguir aprendiendo sobre debate, diplomacia y
                pensamiento crítico junto a la comunidad de SoPeD.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', marginTop: '1.6rem' }}>
                <a
                  href={waLink}
                  className="soped-btn soped-btn--primary tk-wa-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Consultar por WhatsApp sobre SoPeD Talks"
                >
                  <WhatsAppIcon />
                  Consultar por WhatsApp
                </a>
                <Link href="/eventos/" className="soped-btn soped-btn--ghost">
                  Ver todos los eventos
                </Link>
              </div>
            </div>

            <div className="tk-cover" aria-hidden="true">
              <span className="tk-cover__rule" />
              <span className="tk-cover__title">SoPeD Talks</span>
              <span className="tk-cover__sub">Ciclo de conferencias</span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ═══ QUÉ ES / A QUIÉN SE DIRIGE ═══ */}
      <section className="soped-section" aria-labelledby="que-es-title">
        <Reveal className="soped-container tk-cols">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>El ciclo</span>
            </div>
            <h2 id="que-es-title" className="soped-section__h2">
              Qué es SoPeD Talks
            </h2>
          </div>
          <div className="tk-cols__text">
            <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.8, color: 'var(--pub-muted)' }}>
              SoPeD Talks es el ciclo de conferencias de la Sociedad Peruana de
              Debate. Reúne a la comunidad de SoPeD en torno a charlas y
              encuentros vinculados al debate, la diplomacia y la formación.
            </p>
            <h3
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '1.45rem',
                fontWeight: 500,
                color: 'var(--pub-ink)',
                lineHeight: 1.25,
                margin: '2rem 0 0.7rem',
              }}
            >
              A quién se dirige
            </h3>
            <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.8, color: 'var(--pub-muted)' }}>
              Es un ciclo abierto: está dirigido a la comunidad de SoPeD —sus
              participantes, mentores y egresados— y a cualquier persona
              interesada en los temas que trabaja la institución.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ═══ INFORMACIÓN PRÁCTICA ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="practica-title">
        <Reveal className="soped-container">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Información práctica</span>
          </div>
          <h2 id="practica-title" className="soped-section__h2" style={{ marginBottom: '1.75rem' }}>
            Lo esencial, sin rodeos
          </h2>
          <dl className="tk-ficha" style={{ maxWidth: '720px' }}>
            <div className="tk-ficha__row">
              <dt>Formato</dt>
              <dd>Ciclo de conferencias</dd>
            </div>
            <div className="tk-ficha__row">
              <dt>Público</dt>
              <dd>Abierto a la comunidad de SoPeD y al público interesado.</dd>
            </div>
            <div className="tk-ficha__row">
              <dt>Próxima edición</dt>
              <dd>Por confirmar — consulta por WhatsApp para conocer la próxima fecha y cómo participar.</dd>
            </div>
            <div className="tk-ficha__row">
              <dt>Modalidad y acceso</dt>
              <dd>Por confirmar — te lo indicaremos al consultar.</dd>
            </div>
          </dl>
        </Reveal>
      </section>

      {/* ═══ CIERRE ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="talks-cierre-title">
        <div className="soped-container">
          <Reveal>
            <div className="tk-close">
              <div style={{ maxWidth: '34rem' }}>
                <h2 id="talks-cierre-title" className="soped-section__h2">
                  Conoce la próxima edición
                </h2>
                <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '1rem', lineHeight: 1.75, color: 'var(--pub-muted)', marginTop: '0.8rem' }}>
                  Consulta las fechas, los horarios y la inversión de SoPeD Talks.
                </p>
              </div>
              <div className="tk-close__actions">
                <a href={waLink} className="soped-btn soped-btn--primary tk-wa-btn" target="_blank" rel="noopener noreferrer" aria-label="Consultar por WhatsApp sobre SoPeD Talks">
                  <WhatsAppIcon />
                  Consultar por WhatsApp
                </a>
                <Link href="/eventos/" className="tk-textlink">
                  Ver todos los eventos
                </Link>
                <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--pub-muted)', maxWidth: '30ch' }}>
                  Se abrirá WhatsApp con tu consulta preparada.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
