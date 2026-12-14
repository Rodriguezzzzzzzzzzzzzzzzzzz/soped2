'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthService } from '@/lib/auth'
import { validateEmail } from '@/lib/auth/validators'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    setError('')

    const { valid, message } = validateEmail(email)
    if (!valid) {
      setError(message || 'Ingresa un correo válido.')
      return
    }

    setLoading(true)
    const result = await AuthService.sendPasswordReset(email)
    setLoading(false)

    if (result.success) {
      setSent(true)
    } else {
      setError(result.error || 'No se pudo enviar el correo.')
    }
  }

  return (
    <div className="auth-shell" style={{ minHeight: '100vh', display: 'flex', background: '#FFFFFF' }}>
      <style jsx>{`
        .auth-brand { flex: 0 0 42%; display: flex; flex-direction: column; justify-content: center; padding: 4rem 3rem; background: var(--pub-surface); }
        @media (max-width: 900px) {
          .auth-shell { flex-direction: column; }
          .auth-form { order: -1; flex: none !important; padding: 1.75rem 1.25rem !important; }
          .auth-brand { flex: none !important; padding: 1.5rem !important; }
          .auth-brand img { width: 52px !important; height: 52px !important; margin-bottom: 0.7rem !important; }
          .auth-brand h1 { font-size: 1.45rem !important; margin-bottom: 0.5rem !important; }
          .auth-brand > div > div { display: none; }
                    .auth-brand p { display: none; }
        }
        @media (max-width: 480px) {
          .auth-form > div > div { padding: 1.5rem 1.25rem !important; }
        }
      `}</style>
      {/* ─── Brand panel ─── */}
      <div className="auth-brand">
        <div style={{ maxWidth: 380 }}>
          <img
            src="/soped-dark.png"
            alt=""
            width={84}
            height={84}
            style={{ objectFit: 'contain', display: 'block', marginBottom: '1.4rem' }}
          />
          <h1
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(1.9rem, 2.6vw, 2.5rem)',
              fontWeight: 500,
              color: '#27211D',
              letterSpacing: '0.01em',
              lineHeight: 1.15,
              marginBottom: '0.9rem',
            }}
          >
            Sociedad Peruana de Debate
          </h1>
          <div style={{ width: 50, height: 2, background: '#A01028', marginBottom: '1.4rem' }} />
          <p
            style={{
              fontFamily: 'var(--font-outfit)',
              fontSize: '0.95rem',
              color: 'rgba(39,33,29,0.68)',
              lineHeight: 1.75,
            }}
          >
            Te ayudaremos a restablecer el acceso a tu cuenta de SoPeD.
          </p>
        </div>
      </div>

      {/* ─── Form panel ─── */}
      <div
        className="auth-form"
        style={{
          flex: '0 0 58%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '4rem 3rem',
          background: '#FFFFFF',
        }}
      >
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid rgba(39,33,29,0.12)',
              borderRadius: 16,
              overflow: 'hidden',
              padding: '2.5rem 2.5rem 2rem',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: '#A01028',
              }}
            />
            <div style={{ marginBottom: '2rem' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '1.6rem',
                  fontWeight: 600,
                  color: '#27211D',
                  marginBottom: '0.35rem',
                }}
              >
                Recuperar contraseña
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-outfit)',
                  fontSize: '0.82rem',
                  color: 'rgba(39,33,29,0.68)',
                  fontWeight: 300,
                }}
              >
                {sent
                  ? 'Revisa tu bandeja de entrada para restablecer tu contraseña'
                  : 'Ingresa tu correo y te enviaremos un enlace de recuperación'}
              </p>
            </div>

            {sent ? (
              <>
                <div
                  style={{
                    padding: '1rem',
                    background: 'rgba(56,142,60,0.06)',
                    border: '1px solid rgba(56,142,60,0.2)',
                    marginBottom: '1.5rem',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'var(--font-outfit)',
                      fontSize: '0.78rem',
                      color: 'var(--state-success)',
                      lineHeight: 1.6,
                    }}
                  >
                    Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.
                    Revisa también tu carpeta de spam.
                  </p>
                </div>
                <button
                  onClick={() => router.push('/login')}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1.5rem',
                    background: '#A01028',
                    color: '#FFFFFF',
                    border: 'none',
                    fontFamily: 'var(--font-outfit)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    transition: 'background 0.25s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#9A0021')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '#A01028')}
                >
                  Volver al inicio de sesión
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-outfit)',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'rgba(39,33,29,0.74)',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      background: '#FFFFFF',
                      border: '1px solid rgba(39,33,29,0.18)',
                      borderRadius: 10,
                      color: '#27211D',
                      fontFamily: 'var(--font-outfit)',
                      fontSize: '0.88rem',
                      outline: 'none',
                      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#A01028'
                      e.target.style.boxShadow = '0 0 0 3px rgba(160,16,40,0.12)'
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(39,33,29,0.72)'
                      e.target.style.boxShadow = 'none'
                    }}
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    autoComplete="email"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
                  />
                </div>

                {error && (
                  <p
                    style={{
                      fontFamily: 'var(--font-outfit)',
                      fontSize: '0.78rem',
                      color: 'rgba(200,0,48,0.85)',
                      padding: '0.6rem 0.875rem',
                      background: 'rgba(200,0,48,0.06)',
                      border: '1px solid rgba(200,0,48,0.2)',
                    }}
                  >
                    {error}
                  </p>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1.5rem',
                    background: '#A01028',
                    color: '#FFFFFF',
                    border: 'none',
                    fontFamily: 'var(--font-outfit)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
                    transition: 'background 0.25s ease, opacity 0.25s ease',
                    marginTop: '0.25rem',
                  }}
                  onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = '#9A0021' }}
                  onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = '#A01028' }}
                >
                  {loading ? 'Enviando…' : 'Enviar enlace de recuperación'}
                </button>

                <button
                  onClick={() => router.push('/login')}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    background: 'transparent',
                    border: 'none',
                    fontFamily: 'var(--font-outfit)',
                    fontSize: '0.78rem',
                    color: 'rgba(39,33,29,0.62)',
                    cursor: 'pointer',
                    transition: 'color 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#A01028')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(39,33,29,0.62)')}
                >
                  Volver al inicio de sesión
                </button>
              </div>
            )}
          </div>

          <p
            style={{
              fontFamily: 'var(--font-outfit)',
              fontSize: '0.68rem',
              color: 'rgba(39,33,29,0.72)',
              textAlign: 'center',
              marginTop: '2rem',
              letterSpacing: '0.04em',
            }}
          >
            Formando líderes en debate, diplomacia y pensamiento crítico
          </p>
        </div>
      </div>
    </div>
  )
}
