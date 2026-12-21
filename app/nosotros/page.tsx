import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import TeamDirectivo from '@/components/equipo/TeamDirectivo'
import Trayectorias from '@/components/institucional/Trayectorias'

const values = [
  {
    title: 'Rigor académico',
    body: 'Cada argumento se construye sobre evidencia sólida. Entrenamos mentes que piensan antes de hablar.',
  },
  {
    title: 'Respeto intelectual',
    body: 'Debatir es un diálogo, no un combate. Formamos líderes que escuchan con la misma intensidad con que argumentan.',
  },
  {
    title: 'Excelencia continua',
    body: 'El estándar de calidad no es un límite: es el punto de partida desde donde seguimos mejorando.',
  },
  {
    title: 'Inclusión activa',
    body: 'El pensamiento crítico no tiene barreras. Trabajamos para que el talento llegue antes que el privilegio.',
  },
]

const methodology = [
  { step: 'I', title: 'Fundamentación', desc: 'Construcción de base argumentativa sólida. Investigación, lógica y evidencia.' },
  { step: 'II', title: 'Práctica guiada', desc: 'Simulaciones reales con feedback inmediato de mentores especializados.' },
  { step: 'III', title: 'Competencia', desc: 'Torneos y conferencias donde el aprendizaje se convierte en resultado.' },
  { step: 'IV', title: 'Liderazgo', desc: 'Transición del participante al mentor. El ciclo que forma instituciones.' },
]

const styles = `
  .n-open { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
  .n-open__photo { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; object-position: center 22%; border-radius: 18px; display: block; }
  .n-facts { display: flex; flex-wrap: wrap; gap: 0.6rem 1.75rem; margin-top: 2rem; padding-top: 1.25rem; border-top: 1px solid var(--pub-line); font-family: var(--font-outfit); font-size: 0.85rem; color: var(--pub-muted); }
  .n-facts strong { color: var(--pub-ink); font-weight: 600; }
  .n-cols { display: grid; grid-template-columns: 0.85fr 1.6fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
  .n-cols__text { max-width: 65ch; }
  .n-cols__text p + p { margin-top: 1.15rem; }
  .n-h3 { font-family: var(--font-cormorant); font-size: 1.45rem; font-weight: 500; color: var(--pub-ink); line-height: 1.25; margin: 2rem 0 0.7rem; }
  .n-lead { font-family: var(--font-cormorant); font-size: clamp(1.45rem, 2.4vw, 1.9rem); line-height: 1.45; color: var(--pub-ink); }
  .n-lead em { font-style: italic; color: var(--pub-red); }
  .n-body { font-family: var(--font-outfit); font-size: 1rem; line-height: 1.8; color: var(--pub-muted); }
  .n-mv { display: grid; grid-template-columns: 1.35fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
  .n-mv__statement { font-family: var(--font-cormorant); font-size: clamp(1.5rem, 2.6vw, 2.05rem); line-height: 1.4; color: var(--pub-ink); }
  .n-label { font-family: var(--font-outfit); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--pub-red); margin-bottom: 1rem; }
  .n-values { display: grid; grid-template-columns: 1fr 1fr; gap: 0 3.5rem; }
  .n-value { padding: 1.6rem 0; border-top: 1px solid var(--pub-line); }
  .n-value h3 { font-family: var(--font-outfit); font-size: 1rem; font-weight: 600; color: var(--pub-ink); margin-bottom: 0.45rem; }
  .n-value p { font-family: var(--font-outfit); font-size: 0.92rem; line-height: 1.7; color: var(--pub-muted); }
  .n-steps__row { display: grid; grid-template-columns: 4.5rem 1fr; gap: 1.25rem; padding: 1.5rem 0; border-top: 1px solid var(--pub-line); align-items: baseline; }
  .n-steps__num { font-family: var(--font-cormorant); font-size: 1.3rem; font-style: italic; color: var(--pub-red); }
  .n-steps__row h3 { font-family: var(--font-cormorant); font-size: 1.4rem; font-weight: 500; color: var(--pub-ink); margin-bottom: 0.35rem; }
  .n-steps__row p { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.75; color: var(--pub-muted); max-width: 58ch; }
  .n-close { background: var(--pub-surface); border: 1px solid var(--pub-line); border-radius: 20px; padding: clamp(2rem, 5vw, 3.25rem); display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; }
  .n-legal { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: clamp(1.5rem, 4vw, 3.5rem); align-items: center; padding: clamp(1.5rem, 3.5vw, 2.5rem); background: var(--pub-surface); border: 1px solid var(--pub-line); border-radius: 20px; }
  .n-legal__brand { display: grid; place-items: center; padding: clamp(1rem, 2.5vw, 1.6rem) clamp(1.25rem, 3vw, 2rem); background: var(--pub-red); border-radius: 14px; }
  .n-legal__brand img { display: block; width: 100%; max-width: 320px; height: auto; }
  @media (max-width: 900px) {
    .n-open { grid-template-columns: 1fr; }
    .n-open__photo { aspect-ratio: 16 / 11; object-position: center 30%; }
    .n-cols { grid-template-columns: 1fr; gap: 1.5rem; }
    .n-mv { grid-template-columns: 1fr; gap: 2.5rem; }
    .n-values { grid-template-columns: 1fr; }
    .n-legal { grid-template-columns: 1fr; }
  }
  .n-open__photo.n-open__photo--team { aspect-ratio: 1 / 1; object-position: center; }
`

export default function NosotrosPage() {
  return (
    <Layout>
      <style>{styles}</style>

      {/* ═══ APERTURA ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <div className="soped-container n-open">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Nosotros</span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: 'clamp(2.6rem, 5.2vw, 4.4rem)',
                fontWeight: 400,
                color: 'var(--pub-ink)',
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                maxWidth: '14ch',
              }}
            >
              Somos la Sociedad Peruana de <em style={{ fontStyle: 'italic', color: 'var(--pub-red)' }}>Debate</em>
            </h1>
            <p className="n-body" style={{ marginTop: '1.4rem', maxWidth: '34rem' }}>
              Una institución académica dedicada a la formación en debate
              competitivo, pensamiento crítico y argumentación rigurosa.
              Formamos estudiantes que investigan, estructuran ideas y las
              defienden con evidencia y respeto.
            </p>
            <div className="n-facts" aria-label="Datos institucionales">
              <span><strong>Desde 2016</strong></span>
              <span>Cusco, Perú</span>
              <span>Debate · Argumentación · Pensamiento crítico</span>
            </div>
          </div>
          <img
            className="n-open__photo n-open__photo--team"
            src="/nosotros.png"
            alt="Miembros de la Sociedad Peruana de Debate reunidos"
            width={1080}
            height={1080}
            fetchPriority="high"
          />
        </div>
      </section>

      {/* ═══ HISTORIA Y PROPÓSITO ═══ */}
      <section className="soped-section" aria-labelledby="historia-title" style={{ paddingBottom: '1rem' }}>
        <div className="soped-container n-cols">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Historia y propósito</span>
            </div>
            <h2 id="historia-title" className="soped-section__h2">
              Por qué existe SoPeD
            </h2>
          </div>
          <div className="n-cols__text">
            <p className="n-lead">
              Formamos estudiantes que no solo saben <em>hablar</em>: saben
              pensar, estructurar, investigar y defender ideas con evidencia
              y respeto.
            </p>
            <p className="n-body" style={{ marginTop: '1.4rem' }}>
              SoPeD nació de una convicción simple: el debate no es un
              deporte, es la herramienta más poderosa que puede tener una
              mente joven para transformar su entorno. Frente a la respuesta
              improvisada, proponemos una formación que obliga a estudiar el
              tema, escuchar al otro y responder con argumentos.
            </p>
            <h3 className="n-h3">A quién nos dirigimos</h3>
            <p className="n-body">
              Estudiantes escolares que participan en competencias de debate,
              y universitarios que se forman para delegar en Modelos de
              Naciones Unidas, dirigir comités o enseñar a otros. En ambos
              casos, el trabajo es el mismo: investigar, estructurar y
              argumentar mejor.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ MISIÓN, VISIÓN Y VALORES ═══ */}
      <section className="soped-section" aria-labelledby="mision-title" style={{ paddingTop: '1.5rem' }}>
        <div className="soped-container">
          <div className="n-mv">
            <div>
              <p className="n-label">Misión</p>
              <h2 id="mision-title" className="n-mv__statement">
                Formar líderes intelectuales a través del debate competitivo,
                el pensamiento crítico y la argumentación rigurosa.
              </h2>
              <p className="n-body" style={{ marginTop: '1.2rem', maxWidth: '52ch' }}>
                Creemos que el debate es una herramienta de transformación
                personal y social. Formamos ciudadanos capaces de defender
                ideas con evidencia, respeto y claridad.
              </p>
            </div>
            <div>
              <p className="n-label">Visión</p>
              <p className="n-mv__statement" style={{ fontSize: 'clamp(1.3rem, 2vw, 1.65rem)' }}>
                Ser la institución de referencia en debate académico del Perú
                y Latinoamérica.
              </p>
            </div>
          </div>

          <div style={{ marginTop: '4rem' }}>
            <h3 className="n-h3" style={{ marginTop: 0 }}>Valores</h3>
            <div className="n-values">
              {values.map((v) => (
                <div key={v.title} className="n-value">
                  <h3>{v.title}</h3>
                  <p>{v.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CÓMO TRABAJAMOS ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="metodo-title">
        <div className="soped-container n-cols">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Cómo trabajamos</span>
            </div>
            <h2 id="metodo-title" className="soped-section__h2">
              Un proceso,<br />cuatro momentos
            </h2>
            <p className="n-body" style={{ marginTop: '1.1rem', maxWidth: '36ch' }}>
              La formación avanza de la fundamentación a la competencia:
              cada etapa prepara la siguiente.
            </p>
            <Link href="/programas" className="soped-btn soped-btn--ghost" style={{ marginTop: '1.6rem' }}>
              Ver programas
            </Link>
          </div>
          <div>
            {methodology.map((m) => (
              <div key={m.step} className="n-steps__row">
                <span className="n-steps__num" aria-hidden="true">{m.step}</span>
                <div>
                  <h3>{m.title}</h3>
                  <p>{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ EQUIPO ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-label="Directorio Institucional">
        <div className="soped-container">
          <TeamDirectivo />
        </div>
      </section>

      {/* ═══ DEPARTAMENTO LEGAL ═══ */}
      <section aria-labelledby="legal-title" style={{ padding: '0 0 4rem' }}>
        <div className="soped-container">
          <div className="n-legal">
            <div>
              <div className="soped-eyebrow">
                <span className="soped-eyebrow__line" aria-hidden="true" />
                <span>Estructura institucional</span>
              </div>
              <h2 id="legal-title" className="soped-section__h2">
                Nuestro departamento legal
              </h2>
              <p className="n-body" style={{ marginTop: '0.9rem', maxWidth: '46ch' }}>
                Mentoría Firma Legal es el departamento legal de la Sociedad
                Peruana de Debate.
              </p>
            </div>
            <div className="n-legal__brand">
              <img
                src="/mentoria-mark.webp"
                alt="Mentoría Firma Legal"
                width={600}
                height={249}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ TRAYECTORIAS (visible solo con historias documentadas) ═══ */}
      <Trayectorias />

      {/* ═══ CIERRE ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="cierre-title">
        <div className="soped-container">
          <div className="n-close">
            <div style={{ maxWidth: '36rem' }}>
              <h2 id="cierre-title" className="soped-section__h2">
                Conoce lo que hacemos
              </h2>
              <p className="n-body" style={{ marginTop: '0.9rem' }}>
                Revisa nuestros programas de formación y, si quieres
                participar, consulta las inscripciones abiertas.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              <Link href="/programas" className="soped-btn soped-btn--primary">
                Ver programas
              </Link>
              <Link href="/inscripcion" className="soped-btn soped-btn--ghost">
                Inscribirse
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
