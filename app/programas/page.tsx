import Link from 'next/link'
import { programas as programasData } from '@/data/programas'
import Reveal from '@/components/programas/Reveal'

const programs = programasData.map((p) => ({
  id: p.id,
  area: p.area,
  title: p.nombre,
  description: p.descripcion,
  contents: p.destacados,
  interest: p.interes,
  href: `/programas/${p.slug}/`,
  image: p.imagen.src,
  imageAlt: p.imagen.alt,
  imageWidth: p.imagen.width,
  imageHeight: p.imagen.height,
}))

const comparison = [
  { text: 'Prepararme para participar como delegado', program: 'MUN Workshop', href: '/programas/mun-workshop/' },
  { text: 'Construir y defender argumentos', program: 'Argumentación & Persuasión', href: '/programas/argumentacion-y-persuasion/' },
  { text: 'Hablar ante público con mayor seguridad', program: 'Oratoria Workshop', href: '/programas/oratoria-workshop/' },
]

const styles = `
  .pr-block { display: grid; grid-template-columns: 45fr 55fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; padding: clamp(2.5rem, 5vw, 3.75rem) 0; border-top: 1px solid var(--pub-line); }
  .pr-block:first-of-type { padding-top: 0.5rem; }
  .pr-photoWrap { overflow: hidden; border-radius: 16px; background: var(--pub-surface-2); }
  .pr-photo { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; object-position: center 25%; display: block; transition: transform 0.45s ease; }
  @media (hover: hover) {
    .pr-block:hover .pr-photo { transform: scale(1.03); }
  }
  .pr-area { font-family: var(--font-outfit); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--pub-red); margin-bottom: 0.8rem; }
  .pr-title { font-family: var(--font-cormorant); font-size: clamp(1.9rem, 3.2vw, 2.6rem); font-weight: 500; line-height: 1.12; color: var(--pub-ink); }
  .pr-desc { font-family: var(--font-outfit); font-size: 1rem; line-height: 1.75; color: var(--pub-muted); margin-top: 0.9rem; max-width: 52ch; }
  .pr-list { list-style: none; margin-top: 1.35rem; }
  .pr-list li { font-family: var(--font-outfit); font-size: 0.95rem; line-height: 1.6; color: var(--pub-ink-2); padding: 0.45rem 0; }
  .pr-dash { display: inline-block; width: 0.8rem; height: 2px; background: var(--pub-red); margin-right: 0.65rem; vertical-align: middle; }
  .pr-interest { font-family: var(--font-cormorant); font-style: italic; font-size: 1.12rem; line-height: 1.5; color: var(--pub-ink-2); margin-top: 1.35rem; max-width: 46ch; }
  .pr-link { display: inline-flex; align-items: center; gap: 0.45rem; margin-top: 1.5rem; font-family: var(--font-outfit); font-size: 0.95rem; font-weight: 600; color: var(--pub-red); text-decoration: none; }
  .pr-link:hover { color: var(--pub-red-dark); text-decoration: underline; text-underline-offset: 4px; }
  .pr-link:focus-visible { outline: 2px solid var(--pub-red); outline-offset: 3px; border-radius: 4px; }
  .pr-compare { border-top: 1px solid var(--pub-line); }
  .pr-compare__row { display: flex; align-items: center; justify-content: space-between; gap: 1rem 2rem; flex-wrap: wrap; padding: 1.35rem 0.25rem; border-bottom: 1px solid var(--pub-line); text-decoration: none; }
  .pr-compare__row:hover .pr-compare__text { color: var(--pub-red); }
  .pr-compare__row:focus-visible { outline: 2px solid var(--pub-red); outline-offset: 3px; border-radius: 4px; }
  .pr-compare__text { font-family: var(--font-outfit); font-size: 1.05rem; font-weight: 500; color: var(--pub-ink); transition: color 0.25s ease; }
  .pr-compare__program { font-family: var(--font-outfit); font-size: 0.8rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--pub-red); white-space: nowrap; }
  .pr-close { background: var(--pub-surface); border: 1px solid var(--pub-line); border-radius: 20px; padding: clamp(2rem, 5vw, 3rem); display: flex; align-items: center; justify-content: space-between; gap: 1.5rem 2.5rem; flex-wrap: wrap; }
  .pr-clubes { background: var(--pub-red); border-radius: 22px; padding: clamp(1.9rem, 4.5vw, 3rem); display: grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(1.5rem, 4vw, 3rem); align-items: center; margin-top: 1rem; }
  .pr-clubes__tag { font-family: var(--font-outfit); font-size: 0.66rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #ffdbe1; }
  .pr-clubes h2 { font-family: var(--font-cormorant); font-size: clamp(1.9rem, 3.6vw, 2.8rem); font-weight: 400; line-height: 1.05; color: #ffffff; margin-top: 0.75rem; }
  .pr-clubes p { font-family: var(--font-outfit); font-size: 0.94rem; line-height: 1.75; color: rgba(255, 255, 255, 0.88); margin-top: 0.85rem; max-width: 46ch; }
  .pr-clubes__side { display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; border-left: 1px solid rgba(255, 255, 255, 0.24); padding-left: clamp(1.25rem, 3vw, 2rem); }
  .pr-clubes__facts { display: flex; gap: 1.75rem; flex-wrap: wrap; }
  .pr-clubes__fact strong { display: block; font-family: var(--font-cormorant); font-size: 1.8rem; font-weight: 500; line-height: 1; color: #ffffff; }
  .pr-clubes__fact span { display: block; font-family: var(--font-outfit); font-size: 0.72rem; line-height: 1.4; color: rgba(255, 255, 255, 0.82); margin-top: 0.3rem; }
  .pr-clubes__btn { background: #ffffff; color: var(--pub-red); border: 1px solid #ffffff; }
  .pr-clubes__btn:hover { background: var(--pub-surface-2); border-color: var(--pub-surface-2); color: var(--pub-red-dark); }
  .pr-clubes__btn:focus-visible { outline: 2px solid #ffffff; outline-offset: 3px; }
  @media (max-width: 900px) {
    .pr-block { grid-template-columns: 1fr; gap: 1.5rem; padding: clamp(2rem, 6vw, 3rem) 0; }
    .pr-photo { aspect-ratio: 16 / 10; }
    .pr-clubes { grid-template-columns: 1fr; }
    .pr-clubes__side { border-left: 0; border-top: 1px solid rgba(255, 255, 255, 0.24); padding-left: 0; padding-top: 1.35rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .pr-photo, .pr-link, .pr-compare__text { transition: none; }
    .pr-block:hover .pr-photo { transform: none; }
  }
`

export default function ProgramasPage() {
  return (
    <>
      <style>{styles}</style>

      {/* ═══ APERTURA ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <div className="soped-container">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Formación SoPeD</span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(2.6rem, 5vw, 4rem)',
              fontWeight: 400,
              color: 'var(--pub-ink)',
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
          >
            Nuestros programas
          </h1>
          <p
            style={{
              fontFamily: 'var(--font-outfit)',
              fontSize: '1.05rem',
              lineHeight: 1.75,
              color: 'var(--pub-muted)',
              maxWidth: '38rem',
              marginTop: '1.1rem',
            }}
          >
            Explora nuestros talleres de diplomacia, argumentación y oratoria.
            Conoce qué se trabaja en cada uno y encuentra el que responde a tus intereses.
          </p>
        </div>
      </section>

      {/* ═══ BLOQUES DE PROGRAMAS ═══ */}
      <section aria-label="Programas de formación" style={{ paddingTop: '1.5rem' }}>
        <div className="soped-container">
          {programs.map((p) => (
            <Reveal key={p.id}>
            <article className="pr-block" aria-labelledby={`${p.id}-title`}>
              <div className="pr-photoWrap">
                <img
                  className="pr-photo"
                  src={p.image}
                  alt={p.imageAlt}
                  width={p.imageWidth}
                  height={p.imageHeight}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div>
                <p className="pr-area">{p.area}</p>
                <h2 id={`${p.id}-title`} className="pr-title">{p.title}</h2>
                <p className="pr-desc">{p.description}</p>
                <ul className="pr-list">
                  {p.contents.map((c) => (
                    <li key={c}><span className="pr-dash" aria-hidden="true" />{c}</li>
                  ))}
                </ul>
                <p className="pr-interest">{p.interest}</p>
                <Link
                  href={p.href}
                  className="soped-btn soped-btn--primary"
                  style={{ marginTop: '1.5rem' }}
                  aria-label={`Ver programa y temario de ${p.title}`}
                >
                  Ver programa y temario
                </Link>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ CLUBES INSTITUCIONALES ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="clubes-prog-title">
        <div className="soped-container">
          <div className="pr-clubes">
            <div>
              <p className="pr-clubes__tag">Red de clubes SoPeD</p>
              <h2 id="clubes-prog-title">Fundamos tu club de debate</h2>
              <p>
                Acompañamos a colegios, institutos y universidades en la creación y
                fortalecimiento de clubes de debate, oratoria y Modelos de Naciones Unidas.
              </p>
            </div>
            <div className="pr-clubes__side">
              <div className="pr-clubes__facts">
                <div className="pr-clubes__fact">
                  <strong>Gratuita</strong>
                  <span>incorporación a la red</span>
                </div>
                <div className="pr-clubes__fact">
                  <strong>Inicial</strong>
                  <span>acompañamiento académico</span>
                </div>
              </div>
              <Link href="/funda-tu-club" className="soped-btn pr-clubes__btn">
                Funda o fortalece tu club
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ COMPARACIÓN ═══ */}
      <section className="soped-section" style={{ paddingTop: '1rem' }} aria-labelledby="comparar-title">
        <div className="soped-container">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Elige según tu interés</span>
          </div>
          <h2 id="comparar-title" className="soped-section__h2" style={{ marginBottom: '1.75rem' }}>
            ¿Qué quieres trabajar?
          </h2>
          <div className="pr-compare">
            {comparison.map((row) => (
              <Link key={row.href} href={row.href} className="pr-compare__row">
                <span className="pr-compare__text">{row.text}</span>
                <span className="pr-compare__program">{row.program} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CIERRE ═══ */}
      <section className="soped-section" style={{ paddingTop: 0 }} aria-labelledby="inscripcion-title">
        <div className="soped-container">
          <div className="pr-close">
            <div style={{ maxWidth: '34rem' }}>
              <h2 id="inscripcion-title" className="soped-section__h2">
                Cómo inscribirse
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-outfit)',
                  fontSize: '1rem',
                  lineHeight: 1.75,
                  color: 'var(--pub-muted)',
                  marginTop: '0.8rem',
                }}
              >
                Consulta el proceso de inscripción y los pasos para postular a
                nuestros programas de formación.
              </p>
            </div>
            <Link href="/inscripcion/" className="soped-btn soped-btn--primary">
              Ver proceso de inscripción
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
