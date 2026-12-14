import { TRAYECTORIAS_PUBLICABLES } from '@/data/trayectorias'

/**
 * Sección editorial «Trayectorias SoPeD».
 *
 * Se muestra únicamente cuando existe al menos una historia documentada
 * y autorizada en data/trayectorias.ts. Con la lista vacía no renderiza
 * nada (sin sección vacía en el recorrido). En modo `preview` muestra
 * marcadores explícitos de los datos pendientes, solo apto para revisión
 * local previa a la publicación.
 */
export default function Trayectorias({ preview = false }: { preview?: boolean }) {
  const historias = TRAYECTORIAS_PUBLICABLES

  if (historias.length === 0 && !preview) return null

  return (
    <section aria-labelledby="trayectorias-title" style={{ padding: '0 0 4rem' }}>
      <div className="soped-container">
        <div className="soped-eyebrow">
          <span className="soped-eyebrow__line" aria-hidden="true" />
          <span>Trayectorias SoPeD</span>
        </div>
        <h2 id="trayectorias-title" className="soped-section__h2">
          Formación que se convierte en trayectoria
        </h2>

        {historias.length === 0 ? (
          <div
            role="note"
            style={{
              marginTop: '2rem',
              border: '1px dashed rgba(39,33,29,0.35)',
              borderRadius: 16,
              padding: '2rem',
              background: 'var(--pub-surface)',
              fontFamily: 'var(--font-outfit)',
              color: 'var(--pub-ink-2)',
              lineHeight: 1.7,
            }}
          >
            <strong style={{ color: 'var(--pub-ink)' }}>Vista previa — datos pendientes.</strong>
            {' '}Aquí irá una historia destacada y relatos breves cuando se
            documenten: nombre, fotografía real identificada, relación con
            SoPeD, experiencia verificable, relato y autorización de
            publicación. No publicar historias ficticias.
          </div>
        ) : (
          historias.map((h) => (
            <article key={h.nombre} style={{ marginTop: '2rem', maxWidth: '65ch' }}>
              <h3 className="soped-section__h2" style={{ fontSize: '1.6rem' }}>{h.nombre}</h3>
              <p style={{ fontFamily: 'var(--font-outfit)', color: 'var(--pub-red)', fontWeight: 600, marginTop: '0.4rem' }}>
                {h.relacionConSoped}
              </p>
              <p style={{ fontFamily: 'var(--font-outfit)', color: 'var(--pub-ink-2)', lineHeight: 1.8, marginTop: '0.8rem' }}>
                {h.relato}
              </p>
              {h.citaAutorizada && (
                <blockquote style={{ fontFamily: 'var(--font-cormorant)', fontStyle: 'italic', fontSize: '1.3rem', lineHeight: 1.5, marginTop: '1rem' }}>
                  «{h.citaAutorizada}»
                </blockquote>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  )
}
