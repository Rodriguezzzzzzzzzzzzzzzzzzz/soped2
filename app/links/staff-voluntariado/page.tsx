import type { Metadata } from 'next'
import Link from 'next/link'
import { whatsappMembresia } from '@/data/programas'
import { WhatsAppIcon } from '@/components/programas/ProgramaDetalle'

export const metadata: Metadata = {
  title: 'Staff y Voluntariado',
  description:
    'Colabora con SoPeD como staff o voluntario: logística, protocolo, prensa y soporte operacional en eventos y programas. Consulta las convocatorias por WhatsApp.',
}

export default function StaffVoluntariadoPage() {
  const wa = whatsappMembresia('staff')

  return (
    <section style={{ padding: '2.5rem 0 5rem' }}>
      <div className="soped-container" style={{ maxWidth: '820px' }}>
        <Link
          href="/links/"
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
          <span aria-hidden="true">←</span> Volver a enlaces
        </Link>

        <div className="soped-eyebrow">
          <span className="soped-eyebrow__line" aria-hidden="true" />
          <span>Colaboración SoPeD</span>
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
          Staff y Voluntariado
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
          Si quieres colaborar en la organización de eventos y programas de
          SoPeD —logística, protocolo, prensa y soporte operacional—, escríbenos
          por WhatsApp y te indicaremos las convocatorias vigentes y cómo postular.
        </p>

        <dl
          style={{
            marginTop: '2rem',
            borderTop: '1px solid var(--pub-line)',
            maxWidth: '640px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '11rem 1fr', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid var(--pub-line)', alignItems: 'baseline' }}>
            <dt style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--pub-muted)' }}>Rol</dt>
            <dd style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--pub-ink-2)', margin: 0 }}>Colaboración en eventos y programas (no equivale a una membresía).</dd>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '11rem 1fr', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid var(--pub-line)', alignItems: 'baseline' }}>
            <dt style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--pub-muted)' }}>Convocatorias</dt>
            <dd style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--pub-ink-2)', margin: 0 }}>Por confirmar — consúltanos por WhatsApp para conocer las convocatorias vigentes y cómo postular.</dd>
          </div>
        </dl>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.8rem 1.4rem', marginTop: '2rem' }}>
          <a
            href={wa}
            className="soped-btn soped-btn--primary"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar convocatoria de Staff y Voluntariado por WhatsApp"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}
          >
            <WhatsAppIcon />
            Consultar convocatoria
          </a>
          <Link href="/membresia/" className="soped-btn soped-btn--ghost">
            Ver membresía
          </Link>
        </div>
        <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--pub-muted)', marginTop: '0.9rem', maxWidth: '46ch' }}>
          Se abrirá WhatsApp con tu consulta preparada sobre staff y voluntariado; revísala y envíala desde allí. Una consulta no confirma ninguna postulación.
        </p>
      </div>
    </section>
  )
}
