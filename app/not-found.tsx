import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - var(--navbar-height))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(3rem, 8vw, 6rem) clamp(1.25rem, 4vw, 2.5rem)',
        background: 'var(--pub-surface, #faf8f4)',
        color: 'var(--pub-ink, #27211d)',
      }}
    >
      <div
        style={{
          maxWidth: '720px',
          width: '100%',
          textAlign: 'center',
          background: '#ffffff',
          border: '1px solid var(--pub-line, rgba(39, 33, 29, 0.12))',
          borderRadius: '22px',
          padding: 'clamp(2rem, 5vw, 3.5rem)',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: 'block',
            marginBottom: '1.25rem',
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(4.5rem, 12vw, 7.5rem)',
            fontWeight: 400,
            lineHeight: 0.8,
            letterSpacing: '-0.04em',
            color: 'var(--pub-red, #a01028)',
          }}
        >
          404
        </span>

        <p
          style={{
            margin: '0 0 0.75rem',
            fontFamily: 'var(--font-outfit)',
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--pub-red, #a01028)',
          }}
        >
          Punto de Orden (404)
        </p>

        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(2.4rem, 5.5vw, 3.8rem)',
            fontWeight: 400,
            lineHeight: 1.02,
            letterSpacing: '-0.025em',
            color: 'var(--pub-ink, #27211d)',
            textWrap: 'balance',
          }}
        >
          Esa moción no está en orden.
        </h1>

        <p
          style={{
            maxWidth: '46ch',
            margin: '1rem auto 0',
            fontFamily: 'var(--font-outfit)',
            fontSize: '1rem',
            lineHeight: 1.75,
            color: 'var(--pub-muted, rgba(39, 33, 29, 0.68))',
          }}
        >
          La página que buscas no fue admitida a debate. Es posible que nunca haya existido, haya sido retirada de la agenda o que la dirección esté fuera de orden.
        </p>

        <Link
          href="/"
          className="soped-btn soped-btn--primary"
          style={{ marginTop: '1.75rem' }}
        >
          Regresar al debate
        </Link>
      </div>
    </div>
  )
}
