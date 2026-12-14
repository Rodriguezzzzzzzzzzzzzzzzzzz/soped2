import Link from 'next/link'
import { whatsappMembresia } from '@/data/programas'
import { WhatsAppIcon } from '@/components/programas/ProgramaDetalle'

const beneficios = [
  {
    titulo: 'Dirección de proyectos',
    texto: 'Articula proyectos académicos y de impacto con el acompañamiento, los recursos y el soporte institucional de SoPeD.',
  },
  {
    titulo: 'Constancia de membresía',
    texto: 'Certificado que acredita tu condición de miembro oficial de la Sociedad Peruana de Debate, según la modalidad.',
  },
  {
    titulo: 'Comunidad y red institucional',
    texto: 'Conecta con estudiantes, docentes y líderes de distintas instituciones del país que forman parte de la comunidad SoPeD.',
  },
  {
    titulo: 'Participación y liderazgo',
    texto: 'Posiciones de staff organizador, coordinación de comités y roles de liderazgo en los programas institucionales, según convocatoria.',
  },
  {
    titulo: 'Formación en debate',
    texto: 'Formación en técnicas de argumentación, oratoria y debate formal.',
  },
  {
    titulo: 'Orientación para participar',
    texto: 'Información y orientación para participar en programas y eventos de SoPeD, según la modalidad y cada convocatoria.',
  },
]

const modalidades = [
  {
    tipo: 'individual' as const,
    nombre: 'Individual',
    etiqueta: 'Membresía',
    descripcion: 'Para personas naturales que buscan desarrollarse en debate, diplomacia y pensamiento crítico.',
    incluye: [
      'Participación en programas académicos SoPeD, según convocatoria',
      'Participación en MUN y debate escolar',
      'Certificaciones por programa completado',
      'Comunidad estudiantil de SoPeD',
    ],
    detalleHref: '/membresia/individual/',
    boton: 'Consultar membresía por WhatsApp',
  },
  {
    tipo: 'institucional' as const,
    nombre: 'Institucional',
    etiqueta: 'Membresía',
    descripcion: 'Para grupos, círculos, colegios y universidades que desean participar como delegaciones oficiales y representar a su institución en programas SoPeD.',
    incluye: [
      'Representación oficial de tu institución',
      'Delegaciones completas en MUN',
      'Gestión centralizada de miembros',
      'Información y orientación sobre convocatorias y eventos',
      'Soporte directo del equipo SoPeD',
    ],
    detalleHref: '/membresia/institucional/',
    boton: 'Consultar membresía por WhatsApp',
  },
  {
    tipo: 'staff' as const,
    nombre: 'Staff y Voluntariado',
    etiqueta: 'Colaboración',
    descripcion: 'Para quienes desean contribuir activamente en la organización de eventos y programas desde dentro de la institución. Es una modalidad de colaboración, no una membresía equivalente.',
    incluye: [
      'Rol activo en la organización de eventos',
      'Formación interna de SoPeD',
      'Experiencia de colaboración en eventos y programas',
      'Comunidad de organizadores de SoPeD',
    ],
    detalleHref: '/links/staff-voluntariado/',
    boton: 'Consultar convocatoria',
  },
]

const styles = `
  .mb-open { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
  .mb-open__photo { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; object-position: center 25%; border-radius: 16px; display: block; background: var(--pub-surface-2); }
  .mb-cols { display: grid; grid-template-columns: 0.85fr 1.6fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
  .mb-cols__text { max-width: 62ch; }
  .mb-cols__text p + p { margin-top: 1.15rem; }
  .mb-body { font-family: var(--font-outfit); font-size: 1rem; line-height: 1.8; color: var(--pub-muted); }
  .mb-rows { border-bottom: 1px solid var(--pub-line); }
  .mb-row { display: grid; grid-template-columns: 16rem 1fr; gap: 1rem 2.5rem; padding: 1.4rem 0; border-top: 1px solid var(--pub-line); }
  .mb-row h3 { font-family: var(--font-cormorant); font-size: 1.35rem; font-weight: 500; color: var(--pub-ink); line-height: 1.25; }
  .mb-row p { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.75; color: var(--pub-muted); max-width: 58ch; }
  .mb-mods { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .mb-mod { border-top: 2px solid var(--pub-line); padding-top: 1.4rem; display: flex; flex-direction: column; }
  .mb-mod__tag { font-family: var(--font-outfit); font-size: 0.68rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--pub-red); margin-bottom: 0.5rem; }
  .mb-mod h3 { font-family: var(--font-cormorant); font-size: 1.7rem; font-weight: 500; color: var(--pub-ink); line-height: 1.15; }
  .mb-mod__desc { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.7; color: var(--pub-muted); margin-top: 0.7rem; }
  .mb-mod ul { list-style: none; margin-top: 1rem; flex: 1; }
  .mb-mod li { font-family: var(--font-outfit); font-size: 0.9rem; line-height: 1.55; color: var(--pub-ink-2); padding: 0.35rem 0; }
  .mb-dash { display: inline-block; width: 0.8rem; height: 2px; background: var(--pub-red); margin-right: 0.65rem; vertical-align: middle; }
  .mb-mod__pending { font-family: var(--font-outfit); font-size: 0.85rem; line-height: 1.6; color: var(--pub-muted); margin-top: 1.1rem; padding-top: 1rem; border-top: 1px solid var(--pub-line); }
  .mb-mod__btn { margin-top: 1.4rem; align-self: flex-start; }
  .mb-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .mb-step { border-top: 1px solid var(--pub-line); padding-top: 1.1rem; }
  .mb-step__num { font-family: var(--font-cormorant); font-style: italic; font-size: 1.2rem; color: var(--pub-red); display: block; margin-bottom: 0.5rem; }
  .mb-step h3 { font-family: var(--font-outfit); font-size: 1rem; font-weight: 600; color: var(--pub-ink); margin-bottom: 0.4rem; }
  .mb-step p { font-family: var(--font-outfit); font-size: 0.92rem; line-height: 1.7; color: var(--pub-muted); }
  @media (max-width: 900px) {
    .mb-open { grid-template-columns: 1fr; gap: 1.75rem; }
    .mb-open__photo { aspect-ratio: 16 / 10; }
    .mb-cols { grid-template-columns: 1fr; gap: 1.5rem; }
    .mb-row { grid-template-columns: 1fr; gap: 0.45rem; }
    .mb-mods { grid-template-columns: 1fr; gap: 2.5rem; }
    .mb-steps { grid-template-columns: 1fr; gap: 1.5rem; }
  }
`

export default function MembresiaPage() {
  return (
    <>
      <style>{styles}</style>

      {/* ═══ APERTURA ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <div className="soped-container mb-open">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Membresía SoPeD</span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: 'clamp(2.6rem, 5vw, 4.2rem)',
                fontWeight: 400,
                color: 'var(--pub-ink)',
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                maxWidth: '15ch',
              }}
            >
              Ser miembro de <em style={{ fontStyle: 'italic', color: 'var(--pub-red)' }}>SoPeD</em>
            </h1>
            <p className="mb-body" style={{ marginTop: '1.2rem', maxWidth: '34rem' }}>
              La membresía es la afiliación institucional a la comunidad de la
              Sociedad Peruana de Debate. Es distinta de tener una cuenta en la
              plataforma: crear una cuenta no otorga membresía.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', marginTop: '1.6rem' }}>
              <a href="#modalidades" className="soped-btn soped-btn--primary">
                Ver modalidades
              </a>
              <Link href="/login" className="soped-btn soped-btn--ghost">
                Ya tengo cuenta
              </Link>
            </div>
          </div>
          <img
            className="mb-open__photo"
            src="/img/team/rodrigo.jpg"
            alt="Presidente nacional de SoPeD en una actividad institucional"
            width={740}
            height={738}
            fetchPriority="high"
          />
        </div>
      </section>

      {/* ═══ QUÉ SIGNIFICA + QUÉ OCURRE DESPUÉS ═══ */}
      <section className="soped-section" aria-labelledby="significa-title">
        <div className="soped-container mb-cols">
          <div>
            <div className="soped-eyebrow">
              <span className="soped-eyebrow__line" aria-hidden="true" />
              <span>Qué significa</span>
            </div>
            <h2 id="significa-title" className="soped-section__h2">
              Formar parte, con un compromiso claro
            </h2>
          </div>
          <div className="mb-cols__text">
            <p className="mb-body">
              Ser miembro de SoPeD significa integrarte a su comunidad
              académica de debate, diplomacia y pensamiento crítico, con un
              vínculo formal según la modalidad que elijas: individual,
              institucional o como staff/voluntario colaborador.
            </p>
            <p className="mb-body">
              Los requisitos, la vigencia y la inversión se confirman al
              consultarnos, según la modalidad vigente. Ningún beneficio se da
              por automático sin conocer esas condiciones.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ BENEFICIOS ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="beneficios-title">
        <div className="soped-container">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Beneficios</span>
          </div>
          <h2 id="beneficios-title" className="soped-section__h2">
            Qué incluye ser miembro
          </h2>
          <p className="mb-body" style={{ marginTop: '0.9rem', maxWidth: '62ch' }}>
            El alcance concreto de cada beneficio —acceso, descuentos o
            participación incluida— depende de la modalidad y de la convocatoria
            de cada programa o evento. Te lo detallamos al consultar, sin que
            nada se dé por incluido automáticamente.
          </p>
          <div className="mb-rows" style={{ marginTop: '1.5rem' }}>
            {beneficios.map((b) => (
              <div key={b.titulo} className="mb-row">
                <h3>{b.titulo}</h3>
                <p>{b.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MODALIDADES ═══ */}
      <section id="modalidades" className="soped-section" style={{ paddingTop: 0, scrollMarginTop: '110px' }} aria-labelledby="modalidades-title">
        <div className="soped-container">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Modalidades</span>
          </div>
          <h2 id="modalidades-title" className="soped-section__h2" style={{ marginBottom: '2.5rem' }}>
            Elige tu modalidad
          </h2>

          <div className="mb-mods">
            {modalidades.map((m) => (
              <article key={m.tipo} className="mb-mod">
                <p className="mb-mod__tag">{m.etiqueta}</p>
                <h3>{m.nombre}</h3>
                <p className="mb-mod__desc">{m.descripcion}</p>
                <ul>
                  {m.incluye.map((item) => (
                    <li key={item}><span className="mb-dash" aria-hidden="true" />{item}</li>
                  ))}
                </ul>
                <p className="mb-mod__pending">
                  Requisitos, vigencia e inversión: por confirmar al consultar.
                </p>
                <a
                  href={whatsappMembresia(m.tipo)}
                  className="soped-btn soped-btn--primary mb-mod__btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${m.boton}: ${m.nombre}`}
                >
                  {m.boton}
                </a>
                <Link
                  href={m.detalleHref}
                  style={{
                    fontFamily: 'var(--font-outfit)',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: 'var(--pub-red)',
                    textDecoration: 'none',
                    marginTop: '0.8rem',
                  }}
                >
                  Ver detalle →
                </Link>
              </article>
            ))}
          </div>

          <div className="mb-steps" style={{ marginTop: '3.5rem' }}>
            <div className="mb-step">
              <span className="mb-step__num" aria-hidden="true">1</span>
              <h3>Consulta por WhatsApp</h3>
              <p>Elige tu modalidad y cuéntanos tu interés. El mensaje ya viene preparado con el programa indicado.</p>
            </div>
            <div className="mb-step">
              <span className="mb-step__num" aria-hidden="true">2</span>
              <h3>Recibe las condiciones</h3>
              <p>Te indicamos los requisitos, la vigencia y la inversión vigentes para esa modalidad.</p>
            </div>
            <div className="mb-step">
              <span className="mb-step__num" aria-hidden="true">3</span>
              <h3>Siguiente paso</h3>
              <p>Si decides continuar, te indicamos cómo completar tu afiliación. La consulta no confirma la membresía.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
