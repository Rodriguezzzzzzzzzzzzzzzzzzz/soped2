import Link from 'next/link'
import Layout from '@/components/layout/Layout'

const committees: Record<string, any> = {
  CSNU: {
    name: 'Consejo de Seguridad',
    level: 'Avanzado',
    mode: 'Presencial',
    description:
      'Comité encargado de abordar amenazas a la paz y seguridad internacional mediante diplomacia, resoluciones, negociación estratégica y mecanismos de seguridad colectiva entre los Estados miembros.',
    logo: '/unsc.svg',
  },

  AGONU: {
    name: 'Asamblea General',
    level: 'Intermedio',
    mode: 'Presencial',
    description:
      'Foro principal de deliberación multilateral de las Naciones Unidas enfocado en cooperación internacional, desarrollo sostenible y construcción de consensos frente a desafíos globales.',
    logo: '/agun.svg',
  },

  ECOSOC: {
    name: 'Consejo Económico y Social',
    level: 'Intermedio',
    mode: 'Presencial',
    description:
      'Órgano dedicado al análisis de políticas económicas y sociales internacionales, promoviendo cooperación multilateral, desarrollo sostenible y soluciones frente a desigualdades globales.',
    logo: '/ecosoc.svg',
  },

  CRISIS: {
    name: 'Comité de Crisis Fantástica',
    level: 'Avanzado',
    mode: 'Presencial',
    description:
      'Comité dinámico de respuesta estratégica inmediata donde las decisiones diplomáticas, militares y políticas alteran constantemente el desarrollo de la simulación internacional.',
    logo: '/CRISIS.svg',
  },

  PCC: {
    name: 'Consejo de Contingencia Planetaria',
    level: 'Avanzado',
    mode: 'Presencial',
    description:
      'Espacio de coordinación internacional frente a amenazas planetarias, crisis globales y escenarios de contingencia extrema que requieren acción rápida y cooperación multilateral.',
    logo: '/pcc.svg',
  },

  ONUMUJERES: {
    name: 'ONU Mujeres',
    level: 'Intermedio',
    mode: 'Presencial',
    description:
      'Comité orientado al diseño de políticas internacionales sobre igualdad de género, inclusión, empoderamiento y protección de derechos fundamentales en distintos contextos globales.',
    logo: '/onumujeres.svg',
  },

  OEA: {
    name: 'Organización de los Estados Americanos',
    level: 'Intermedio',
    mode: 'Presencial',
    description:
      'Foro regional centrado en democracia, derechos humanos y cooperación política entre los Estados americanos frente a desafíos hemisféricos contemporáneos.',
    logo: '/oea.svg',
  },

  OMS: {
    name: 'Organización Mundial de la Salud',
    level: 'Intermedio',
    mode: 'Presencial',
    description:
      'Comité especializado en salud pública internacional, gestión sanitaria y respuesta coordinada ante emergencias epidemiológicas y desafíos globales de salud.',
    logo: '/oms.svg',
  },

  DISEC: {
    name: 'Comité de Desarme y Seguridad Internacional',
    level: 'Intermedio–Avanzado',
    mode: 'Presencial',
    description:
      'Órgano enfocado en desarme, amenazas globales, conflictos internacionales y mecanismos multilaterales de seguridad y estabilidad internacional.',
    logo: '/DISEC.svg',
  },

  TPA: {
    name: 'Third Party Actors',
    level: 'Intermedio',
    mode: 'Presencial',
    description:
      'Comité compuesto por actores no estatales, medios y organizaciones con influencia estratégica capaz de alterar el desarrollo de conflictos y dinámicas internacionales.',
    logo: '/tpa.svg',
  },

  UNHRCENG: {
    name: 'UNHRC — English Committee',
    level: 'Avanzado',
    mode: 'Presencial',
    description:
      'Human rights committee focused on international legal analysis, diplomatic negotiation, humanitarian protection, and contemporary global human rights challenges.',
    logo: '/unhrcenglish.svg',
  },

  UNHRCESP: {
    name: 'UNHRC — Español',
    level: 'Intermedio',
    mode: 'Virtual',
    description:
      'Comité orientado al debate jurídico y diplomático sobre protección internacional de los derechos humanos y mecanismos multilaterales de supervisión internacional.',
    logo: '/unhrc.svg',
  },
}

export function generateStaticParams() {
  return [
    { abbr: 'CSNU' }, { abbr: 'AGONU' }, { abbr: 'ECOSOC' },
    { abbr: 'CRISIS' }, { abbr: 'PCC' }, { abbr: 'ONUMUJERES' },
    { abbr: 'OEA' }, { abbr: 'OMS' }, { abbr: 'DISEC' },
    { abbr: 'TPA' }, { abbr: 'UNHRCENG' }, { abbr: 'UNHRCESP' },
  ]
}

export default async function CommitteePage({ params }: any) {
  const { abbr } = params

  const committee = committees[abbr]

  if (!committee) {
    return (
      <Layout>
        <div style={{ padding: '8rem 2rem', textAlign: 'center' }}>
          <h1 style={{ color: '#27211D' }}>Comité no encontrado</h1>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <style suppressHydrationWarning>{`
        .mun-comite-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          min-height: 48px;
          margin-top: 1.6rem;
          padding: 0.85rem 2.2rem;
          background: #A01028;
          color: #FFFFFF;
          font-family: var(--font-outfit, sans-serif);
          font-size: 0.82rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-decoration: none;
          border: none;
          cursor: pointer;
          position: relative;
          z-index: 2;
          transition: background 0.22s ease, transform 0.18s ease, box-shadow 0.22s ease;
        }
        .mun-comite-cta:hover {
          background: #7E0C20;
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(236, 229, 214, 0.35);
        }
        .mun-comite-cta:active {
          transform: translateY(0) scale(0.98);
          transition-duration: 0.06s;
        }
        .mun-comite-cta:focus-visible {
          outline: 2px solid #A01028;
          outline-offset: 3px;
        }
        .mun-comite-cta svg {
          transition: transform 0.22s ease;
        }
        .mun-comite-cta:hover svg {
          transform: translateX(4px);
        }
        @media (max-width: 640px) {
          .mun-comite-cta {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

      <section
        style={{
          padding: 'clamp(2.5rem, 6vw, 5rem) 0 4.5rem',
          minHeight: '100vh', 
          backgroundColor: '#FFFFFF',
          background:
            '#FFFFFF',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-12">

          {/* HEADER */}
          <div
            style={{
              padding: 'clamp(1.5rem, 6vw, 4rem)',
              marginBottom: '2.5rem',
              border: '1px solid rgba(39,33,29,0.12)',
              background: '#FAF8F4',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              boxShadow: 'none',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <p
              style={{
                color: '#A01028',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontSize: '0.8rem',
                marginBottom: '1rem',
                position: 'relative',
                zIndex: 2,
              }}
            >
              {abbr}
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '2rem',
                marginBottom: '2rem',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  flex: 1,
                  minWidth: 'min(280px, 100%)',
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                <h1
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: 'clamp(2.6rem, 9vw, 4.5rem)',
                    lineHeight: 1,
                    letterSpacing: '-0.03em',
                    color: '#27211D',
                    marginBottom: '0.8rem',
                  }}
                >
                  {committee.name}
                </h1>

                <p
                  style={{
                    color: 'rgba(39,33,29,0.7)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    fontSize: '0.78rem',
                  }}
                >
                  SoPeD MUN 2027 Committee
                </p>
                <p
                  style={{
                    color: 'rgba(39,33,29,0.8)',
                    lineHeight: 1.8,
                    maxWidth: '700px',
                    marginTop: '1.2rem',
                    position: 'relative',
                    zIndex: 2,
                    fontSize: '1rem',
                  }}
                >
                  {committee.description}
                </p>

                <Link
                  href="/inscripcion?program=mun"
                  className="mun-comite-cta"
                >
                  Inscribirme
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
              </div>

              <div
                style={{
                  width: '220px',
                  height: '220px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  opacity: 0.95,
                  position: 'relative',
                  marginLeft: '-1rem',
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    background: 'rgba(160,16,40,0.06)',
                    filter: 'blur(30px)',
                  }}
                />

                <img
                  src={committee.logo}
                  alt=""
                  draggable={false}
                  style={{
                    objectFit: 'contain',
                    width: '200px',
                    height: '200px',
                    position: 'relative',
                    zIndex: 1,
                    display: 'block',
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '1rem',
                marginTop: '2rem',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  padding: '0.9rem 1.15rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(39,33,29,0.14)',
                  background: '#FFFFFF',
                  color: '#27211D',
                  fontSize: '0.92rem',
                  backdropFilter: 'blur(10px)',
                }}
              >
                Nivel: {committee.level}
              </span>

              <span
                style={{
                  padding: '0.9rem 1.15rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(39,33,29,0.14)',
                  background: '#FFFFFF',
                  color: '#27211D',
                  fontSize: '0.92rem',
                  backdropFilter: 'blur(10px)',
                }}
              >
                Modalidad: {committee.mode}
              </span>
            </div>
          </div>

          {/* CONTENT GRID */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {[
              'Guía de estudio',
              'Background Guide',
              'Reglas del comité',
              'Países y representaciones',
              'Position Paper',
              'Criterios de evaluación',
            ].map((item) => (
              <div
                key={item}
                className="glass--light"
                style={{
                  padding: '2rem',
                  minHeight: 0,
                  cursor: 'default',
                }}
              >
                <h3
                  style={{
                    color: '#27211D',
                    marginBottom: '0.6rem',
                    fontSize: '1.1rem',
                  }}
                >
                  {item}
                </h3>

                <p
                  style={{
                    color: 'rgba(39,33,29,0.72)',
                    lineHeight: 1.7,
                    fontSize: '0.9rem',
                  }}
                >
                  Próximamente disponible para este comité.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  )
}