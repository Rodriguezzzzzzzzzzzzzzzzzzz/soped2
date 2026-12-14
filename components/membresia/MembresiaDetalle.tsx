import Link from 'next/link'
import { whatsappMembresia, type TipoMembresia } from '@/data/programas'
import { WhatsAppIcon } from '@/components/programas/ProgramaDetalle'

interface Props {
  tipo: TipoMembresia
  titulo: string
  descripcion: string
  paraQuien: string
  incluye: string[]
}

export default function MembresiaDetalle({ tipo, titulo, descripcion, paraQuien, incluye }: Props) {
  const wa = whatsappMembresia(tipo)
  const esStaff = tipo === 'staff'
  const etiquetaBoton = esStaff ? 'Consultar convocatoria' : 'Consultar membresía por WhatsApp'

  return (
    <section style={{ padding: '2.5rem 0 5rem' }}>
      <div className="soped-container" style={{ maxWidth: '820px' }}>
        <Link
          href="/membresia/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontFamily: 'var(--font-outfit)',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--pub-ink-2)',
            textDecoration: 'none',
            marginBottom: '1.75rem',
          }}
        >
          <span aria-hidden="true">←</span> Volver a membresía
        </Link>

        <div className="soped-eyebrow">
          <span className="soped-eyebrow__line" aria-hidden="true" />
          <span>Membresía SoPeD</span>
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(2.4rem, 5vw, 3.6rem)',
            fontWeight: 400,
            color: 'var(--pub-ink)',
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
          }}
        >
          {titulo}
        </h1>
        <p
          style={{
            fontFamily: 'var(--font-outfit)',
            fontSize: '1.05rem',
            lineHeight: 1.75,
            color: 'var(--pub-muted)',
            marginTop: '1rem',
            maxWidth: '58ch',
          }}
        >
          {descripcion}
        </p>

        <dl
          style={{
            marginTop: '2rem',
            borderTop: '1px solid var(--pub-line)',
            maxWidth: '640px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '11rem 1fr', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid var(--pub-line)', alignItems: 'baseline' }}>
            <dt style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--pub-muted)' }}>Dirigido a</dt>
            <dd style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--pub-ink-2)', margin: 0 }}>{paraQuien}</dd>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '11rem 1fr', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid var(--pub-line)', alignItems: 'baseline' }}>
            <dt style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--pub-muted)' }}>Requisitos, vigencia e inversión</dt>
            <dd style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--pub-ink-2)', margin: 0 }}>Por confirmar — consúltanos por WhatsApp y te indicaremos las condiciones vigentes.</dd>
          </div>
        </dl>

        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '1.6rem',
            fontWeight: 500,
            color: 'var(--pub-ink)',
            marginTop: '2.5rem',
            marginBottom: '0.9rem',
          }}
        >
          Qué incluye
        </h2>
        <ul style={{ listStyle: 'none', maxWidth: '60ch' }}>
          {incluye.map((item) => (
            <li
              key={item}
              style={{
                fontFamily: 'var(--font-outfit)',
                fontSize: '0.95rem',
                lineHeight: 1.6,
                color: 'var(--pub-ink-2)',
                padding: '0.4rem 0',
              }}
            >
              <span
                aria-hidden="true"
                style={{ display: 'inline-block', width: '0.8rem', height: 2, background: 'var(--pub-red)', marginRight: '0.65rem', verticalAlign: 'middle' }}
              />
              {item}
            </li>
          ))}
        </ul>
        <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.88rem', lineHeight: 1.65, color: 'var(--pub-muted)', marginTop: '1rem', maxWidth: '58ch' }}>
          El alcance concreto de cada punto (acceso, descuentos o participación en
          actividades) depende de la modalidad y de cada convocatoria; te lo
          detallamos al consultar, sin que nada se dé por incluido automáticamente.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.8rem 1.4rem', marginTop: '2rem' }}>
          <a
            href={wa}
            className="soped-btn soped-btn--primary"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${etiquetaBoton}: ${titulo}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}
          >
            <WhatsAppIcon />
            {etiquetaBoton}
          </a>
          <Link href="/membresia/" className="soped-btn soped-btn--ghost">
            Ver otras modalidades
          </Link>
        </div>
        <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--pub-muted)', marginTop: '0.9rem', maxWidth: '46ch' }}>
          Se abrirá WhatsApp con tu consulta preparada sobre la membresía {titulo.toLowerCase()}; revísala y envíala desde allí. Una consulta no confirma la afiliación.
        </p>
      </div>
    </section>
  )
}
