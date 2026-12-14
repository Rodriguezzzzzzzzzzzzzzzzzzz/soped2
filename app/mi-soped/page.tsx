import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mi SoPeD',
  description:
    'Accede al portal privado de Mi SoPeD con tu cuenta institucional de Google: tus cursos, proyectos, afiliación y avisos en un solo lugar.',
}

const styles = `
  .ms-wrap { max-width: 860px; }
  .ms-rows { border-bottom: 1px solid var(--pub-line); margin-top: 1.75rem; }
  .ms-row { display: grid; grid-template-columns: 15rem 1fr; gap: 0.75rem 2.5rem; padding: 1.25rem 0; border-top: 1px solid var(--pub-line); align-items: baseline; }
  .ms-row h3 { font-family: var(--font-cormorant); font-size: 1.35rem; font-weight: 500; color: var(--pub-ink); line-height: 1.25; }
  .ms-row p { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.7; color: var(--pub-muted); max-width: 52ch; }
  .ms-pending { background: var(--pub-surface); border: 1px solid var(--pub-line); border-radius: 16px; padding: 1.5rem 1.75rem; margin-top: 1.75rem; }
  .ms-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; margin-top: 1.75rem; }
  .ms-step { border-top: 1px solid var(--pub-line); padding-top: 1.1rem; }
  .ms-step__num { font-family: var(--font-cormorant); font-style: italic; font-size: 1.2rem; color: var(--pub-red); display: block; margin-bottom: 0.5rem; }
  .ms-step h3 { font-family: var(--font-outfit); font-size: 1rem; font-weight: 600; color: var(--pub-ink); margin-bottom: 0.4rem; }
  .ms-step p { font-family: var(--font-outfit); font-size: 0.92rem; line-height: 1.7; color: var(--pub-muted); }
  @media (max-width: 760px) {
    .ms-row { grid-template-columns: 1fr; gap: 0.4rem; }
    .ms-steps { grid-template-columns: 1fr; gap: 1.25rem; }
  }
`

const espacios = [
  {
    titulo: 'Mi aula',
    texto: 'Tus cursos activos y completados, con acceso a tus clases de Google Classroom y a tus actividades.',
  },
  {
    titulo: 'Mis proyectos y tareas',
    texto: 'Los proyectos en los que participas y las tareas asignadas a tu responsabilidad.',
  },
  {
    titulo: 'Mi afiliación',
    texto: 'Tu condición como miembro —individual, institucional o colaborador— y su vigencia.',
  },
  {
    titulo: 'Avisos y mi perfil',
    texto: 'Avisos de tus grupos y proyectos, y tus datos institucionales en un solo lugar.',
  },
]

export default function MiSopedPage() {
  const appUrl = process.env.NEXT_PUBLIC_APPSHEET_URL?.trim() ?? ''
  const urlValida = appUrl.startsWith('https://www.appsheet.com/')

  return (
    <>
      <style>{styles}</style>

      {/* ═══ APERTURA ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <div className="soped-container ms-wrap">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Mi SoPeD</span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(2.6rem, 5vw, 4.2rem)',
              fontWeight: 400,
              color: 'var(--pub-ink)',
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              maxWidth: '16ch',
            }}
          >
            Tu espacio en <em style={{ fontStyle: 'italic', color: 'var(--pub-red)' }}>SoPeD</em>
          </h1>
          <p
            style={{
              fontFamily: 'var(--font-outfit)',
              fontSize: '1.05rem',
              lineHeight: 1.75,
              color: 'var(--pub-muted)',
              marginTop: '1.1rem',
              maxWidth: '44rem',
            }}
          >
            Accede con tu cuenta institucional de Google a tus cursos, proyectos,
            afiliación y avisos. Un solo ingreso, y solo verás los espacios que
            te corresponden.
          </p>

          {urlValida ? (
            <>
              <div style={{ marginTop: '1.8rem' }}>
                <a
                  href={appUrl}
                  className="soped-btn soped-btn--primary"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Abrir Mi SoPeD con tu cuenta institucional de Google"
                >
                  Abrir Mi SoPeD
                </a>
              </div>
              <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.88rem', lineHeight: 1.65, color: 'var(--pub-muted)', marginTop: '0.9rem', maxWidth: '46ch' }}>
                Inicia sesión con tu cuenta institucional de Google. Si aún no tienes acceso, escríbenos a{' '}
                <a href="mailto:presidencia@soped.pe" style={{ color: 'var(--pub-red)', fontWeight: 600 }}>presidencia@soped.pe</a>.
              </p>
            </>
          ) : (
            <div className="ms-pending" role="status">
              <h2
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '1.5rem',
                  fontWeight: 500,
                  color: 'var(--pub-ink)',
                }}
              >
                Acceso en preparación
              </h2>
              <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.98rem', lineHeight: 1.75, color: 'var(--pub-muted)', marginTop: '0.6rem', maxWidth: '56ch' }}>
                El portal privado de Mi SoPeD está en configuración. Cuando esté
                listo, el botón de esta página abrirá la aplicación con tu cuenta
                institucional de Google. Si necesitas ayuda mientras tanto,
                escríbenos a{' '}
                <a href="mailto:presidencia@soped.pe" style={{ color: 'var(--pub-red)', fontWeight: 600 }}>presidencia@soped.pe</a>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ═══ QUÉ ENCONTRARÁS ═══ */}
      <section className="soped-section" style={{ paddingTop: '3rem' }} aria-labelledby="espacios-title">
        <div className="soped-container ms-wrap">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Qué encontrarás</span>
          </div>
          <h2 id="espacios-title" className="soped-section__h2">
            Todo en un solo lugar
          </h2>
          <div className="ms-rows">
            {espacios.map((e) => (
              <div key={e.titulo} className="ms-row">
                <h3>{e.titulo}</h3>
                <p>{e.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CÓMO ACCEDER ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="acceso-title">
        <div className="soped-container ms-wrap">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Cómo acceder</span>
          </div>
          <h2 id="acceso-title" className="soped-section__h2">
            Tres pasos
          </h2>
          <div className="ms-steps">
            <div className="ms-step">
              <span className="ms-step__num" aria-hidden="true">1</span>
              <h3>Abre Mi SoPeD</h3>
              <p>Usa el botón de esta página cuando el portal esté habilitado.</p>
            </div>
            <div className="ms-step">
              <span className="ms-step__num" aria-hidden="true">2</span>
              <h3>Ingresa con Google</h3>
              <p>Accede con tu cuenta institucional de Google, la misma de tu correo de SoPeD.</p>
            </div>
            <div className="ms-step">
              <span className="ms-step__num" aria-hidden="true">3</span>
              <h3>¿Sin acceso todavía?</h3>
              <p>Escribe a <a href="mailto:presidencia@soped.pe" style={{ color: 'var(--pub-red)', fontWeight: 600 }}>presidencia@soped.pe</a> y te ayudamos a habilitarlo.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
