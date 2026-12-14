import Link from 'next/link'
import { eventos } from '@/data/eventos'

const styles = `
  .ev-block { display: grid; grid-template-columns: 45fr 55fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; padding: clamp(2.5rem, 5vw, 3.75rem) 0; border-top: 1px solid var(--pub-line); }
  .ev-photoWrap { overflow: hidden; border-radius: 16px; background: var(--pub-surface-2); }
  .ev-photo { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; transition: transform 0.45s ease; }
  @media (hover: hover) {
    .ev-block:hover .ev-photo { transform: scale(1.03); }
  }
  .ev-cover { aspect-ratio: 4 / 3; border-radius: 16px; background: var(--pub-red); color: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.7rem; text-align: center; padding: 2rem; }
  .ev-cover__rule { width: 2.5rem; height: 2px; background: rgba(255,255,255,0.75); }
  .ev-cover__title { font-family: var(--font-cormorant); font-size: clamp(2rem, 4vw, 3rem); font-weight: 500; line-height: 1.1; }
  .ev-cover__sub { font-family: var(--font-outfit); font-size: 0.8rem; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(255,255,255,0.82); }
  .ev-area { font-family: var(--font-outfit); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--pub-red); margin-bottom: 0.8rem; }
  .ev-title { font-family: var(--font-cormorant); font-size: clamp(1.9rem, 3.2vw, 2.6rem); font-weight: 500; line-height: 1.12; color: var(--pub-ink); }
  .ev-desc { font-family: var(--font-outfit); font-size: 1rem; line-height: 1.75; color: var(--pub-muted); margin-top: 0.9rem; max-width: 52ch; }
  .ev-meta { font-family: var(--font-outfit); font-size: 0.92rem; line-height: 1.6; color: var(--pub-ink-2); margin-top: 1.1rem; }
  .ev-meta strong { color: var(--pub-ink); font-weight: 600; }
  .ev-btn { margin-top: 1.5rem; }
  @media (max-width: 900px) {
    .ev-block { grid-template-columns: 1fr; gap: 1.5rem; padding: clamp(2rem, 6vw, 3rem) 0; }
    .ev-photo { aspect-ratio: 16 / 10; }
    .ev-cover { aspect-ratio: 16 / 10; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ev-photo { transition: none; }
    .ev-block:hover .ev-photo { transform: none; }
  }
`

export default function EventosPage() {
  return (
    <>
      <style>{styles}</style>

      {/* ═══ APERTURA ═══ */}
      <section style={{ padding: '2.5rem 0 0' }}>
        <div className="soped-container">
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Eventos SoPeD</span>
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
            Eventos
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
            Conoce los espacios de debate, diplomacia y conferencias que organiza
            SoPeD y encuentra el evento que quieres conocer.
          </p>
        </div>
      </section>

      {/* ═══ EVENTOS ═══ */}
      <section aria-label="Eventos de SoPeD" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <div className="soped-container">
          {eventos.map((evento) => (
            <article key={evento.id} className="ev-block" aria-labelledby={`ev-${evento.id}-title`}>
              {evento.imagen ? (
                <div className="ev-photoWrap">
                  <img
                    className="ev-photo"
                    src={evento.imagen.src}
                    alt={evento.imagen.alt}
                    width={evento.imagen.width}
                    height={evento.imagen.height}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ) : (
                <div className="ev-cover" aria-hidden="true">
                  <span className="ev-cover__rule" />
                  <span className="ev-cover__title">{evento.portada!.titulo}</span>
                  <span className="ev-cover__sub">{evento.portada!.subtitulo}</span>
                </div>
              )}
              <div>
                <p className="ev-area">{evento.tipo}</p>
                <h2 id={`ev-${evento.id}-title`} className="ev-title">{evento.nombre}</h2>
                <p className="ev-desc">{evento.descripcion}</p>
                <p className="ev-meta">
                  <strong>Público:</strong> {evento.publico}
                </p>
                <p className="ev-meta" style={{ marginTop: '0.35rem' }}>
                  <strong>Estado:</strong> {evento.estadoTexto}
                </p>
                <Link
                  href={evento.href}
                  className="soped-btn soped-btn--primary ev-btn"
                  aria-label={`Conocer el evento ${evento.nombre}`}
                >
                  Conocer el evento
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
