import type { Metadata } from 'next'
import Reveal from '@/components/programas/Reveal'
import ClubInterestForm from '@/components/forms/ClubInterestForm'
import './funda-tu-club.css'

export const metadata: Metadata = {
  title: 'Funda un club de debate en tu institución',
  description:
    'Acompañamos a colegios, institutos y universidades a crear o fortalecer un club de debate, oratoria y Modelos de Naciones Unidas.',
  openGraph: {
    title: 'Funda un club de debate en tu institución — SoPeD',
    description:
      'Orientación académica y conexión con otras instituciones para crear o fortalecer un club de debate, oratoria y Modelos de Naciones Unidas.',
    siteName: 'SoPeD — Sociedad Peruana de Debate',
    locale: 'es_PE',
    type: 'website',
  },
}

type ComponentKey = 'organization' | 'plan' | 'support' | 'practice'

const programComponents: {
  key: ComponentKey
  title: string
  description: string
}[] = [
  {
    key: 'organization',
    title: 'Organización del club',
    description:
      'Orientación para definir responsables, funcionamiento y constitución institucional.',
  },
  {
    key: 'plan',
    title: 'Plan de formación',
    description:
      'Malla de referencia, materiales introductorios y orientación para adaptar las actividades al nivel y los objetivos de sus integrantes.',
  },
  {
    key: 'support',
    title: 'Acompañamiento inicial',
    description:
      'Coordinación con el docente asesor o responsable para preparar la puesta en marcha y revisar los primeros avances, según el alcance acordado.',
  },
  {
    key: 'practice',
    title: 'Práctica y articulación',
    description:
      'Coordinación de oportunidades de intercambio con otros clubes e información sobre talleres, encuentros y competencias.',
  },
]

const trainingAreas = ['Debate', 'Oratoria', 'Modelos de Naciones Unidas']

const implementationSteps = [
  {
    num: '01',
    title: 'Reunión inicial',
    description:
      'Conocemos la situación de tu institución y definimos si buscan crear un club o fortalecer uno existente.',
  },
  {
    num: '02',
    title: 'Plan de colaboración',
    description:
      'Acordamos objetivos, responsables, horario y alcance del acompañamiento académico.',
  },
  {
    num: '03',
    title: 'Puesta en marcha',
    description:
      'La institución organiza el club y SoPeD acompaña el inicio de las actividades previstas.',
  },
]

const institutionResponsibilities = [
  'Designa un docente asesor o responsable institucional.',
  'Convoca a los integrantes.',
  'Facilita espacio, horario y supervisión.',
]

const sopedResponsibilities = [
  'Orienta la organización y planificación.',
  'Comparte recursos y metodología.',
  'Articula oportunidades de formación y práctica.',
]

const participationConditions = [
  {
    title: 'Quién puede iniciar',
    description:
      'Estudiantes, docentes o autoridades. La formalización se coordina con un representante de la institución.',
  },
  {
    title: 'Clubes nuevos o existentes',
    description:
      'El programa permite iniciar un club o trabajar sobre uno que ya esté en funcionamiento.',
  },
  {
    title: 'Alcance del acompañamiento',
    description:
      'La institución conserva la dirección del club. Las actividades y el apoyo de SoPeD se definen en el plan de colaboración.',
  },
  {
    title: 'Servicios adicionales',
    description:
      'Las actividades especializadas que excedan el acompañamiento inicial tendrán condiciones previamente informadas y aceptadas.',
  },
]

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 10h12" />
      <path d="m11 5 5 5-5 5" />
    </svg>
  )
}

function ArrowDownIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 4v12" />
      <path d="m5 11 5 5 5-5" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 10.5 3.2 3.2L15 7" />
    </svg>
  )
}

function ProgramIcon({ name }: { name: ComponentKey }) {
  return (
    <svg
      className="fc-component__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'organization' && (
        <>
          <path d="M5 20V9l7-4 7 4v11" />
          <path d="M9 20v-6h6v6" />
        </>
      )}
      {name === 'plan' && (
        <>
          <path d="M5 4h11l3 3v13H5z" />
          <path d="M9 11h6M9 15h6" />
        </>
      )}
      {name === 'support' && (
        <>
          <path d="M4 6h16v10H9l-5 4z" />
          <path d="M8 10h8M8 13h5" />
        </>
      )}
      {name === 'practice' && (
        <>
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="18" cy="6" r="2.2" />
          <circle cx="18" cy="18" r="2.2" />
          <path d="M8 11l8-4M8 13l8 4" />
        </>
      )}
    </svg>
  )
}

const heroBars = [22, 44, 30, 68, 46, 92, 62, 36, 54, 24]

export default function FundaTuClubPage() {
  return (
    <div className="fc-page">
      {/* ═══ 1. Presentación ═══ */}
      <section className="fc-hero" id="presentacion" aria-labelledby="fc-hero-title">
        <div className="soped-container">
          <div className="fc-hero__grid">
            <div className="fc-hero__copy">
              <p className="fc-hero__label fc-rise fc-rise--1">
                <span className="fc-hero__label-line" aria-hidden="true" />
                Programa de clubes · SoPeD
              </p>

              <h1 id="fc-hero-title" className="fc-hero__title fc-rise fc-rise--2">
                Funda un <em>club de debate</em> en tu institución
              </h1>

              <p className="fc-hero__desc fc-rise fc-rise--3">
                Acompañamos a colegios, institutos y universidades a crear o fortalecer
                un club de debate, oratoria y Modelos de Naciones Unidas, con
                orientación académica y conexión con otras instituciones.
              </p>

              <div className="fc-hero__actions fc-rise fc-rise--4">
                <a href="#formulario" className="soped-btn soped-btn--primary fc-btn">
                  Solicitar una reunión
                  <ArrowIcon />
                </a>
                <a href="#programa" className="fc-link-arrow">
                  Conocer el programa
                  <ArrowDownIcon />
                </a>
              </div>

              <p className="fc-hero__promise fc-rise fc-rise--5">
                Incorporación y acompañamiento académico inicial gratuitos.
              </p>
            </div>

            <div className="fc-hero__visual fc-visual-in">
              <div className="fc-hero__rings" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="fc-hero__bars" aria-hidden="true">
                {heroBars.map((height, index) => (
                  <span key={index} style={{ height: `${height}px` }} />
                ))}
              </div>
              <p className="fc-hero__keywords">
                Argumentación · Investigación · Oratoria · Liderazgo
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 2. Qué incluye el programa ═══ */}
      <section className="fc-section fc-section--white" id="programa" aria-labelledby="fc-program-title">
        <div className="soped-container">
          <Reveal>
            <header className="fc-section-head">
              <h2 id="fc-program-title" className="fc-h2">
                Una base académica para <em>poner el club en marcha</em>
              </h2>
              <p className="fc-section-head__intro">
                SoPeD aporta herramientas para organizar el club, orientar su formación
                y vincularlo con espacios de práctica.
              </p>
            </header>
          </Reveal>

          <Reveal>
            <div className="fc-components">
              {programComponents.map((component) => (
                <article className="fc-component" key={component.key}>
                  <ProgramIcon name={component.key} />
                  <h3 className="fc-component__title">{component.title}</h3>
                  <p className="fc-component__desc">{component.description}</p>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <div className="fc-areas">
              <div className="fc-areas__main">
                <h3 className="fc-areas__title">Áreas de formación</h3>
                <ul className="fc-areas__list">
                  {trainingAreas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </div>
              <p className="fc-areas__note">
                El plan puede incorporar formatos como Karl Popper y debate
                parlamentario, según los objetivos del club.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ 3. Cómo se implementa ═══ */}
      <section
        className="fc-section fc-section--cream"
        id="implementacion"
        aria-labelledby="fc-implementation-title"
      >
        <div className="soped-container">
          <Reveal>
            <h2 id="fc-implementation-title" className="fc-h2 fc-h2--block">
              Un plan compartido, con <em>responsabilidades claras</em>
            </h2>
          </Reveal>

          <Reveal>
            <ol className="fc-steps">
              {implementationSteps.map((step) => (
                <li className="fc-step" key={step.num}>
                  <span className="fc-step__num" aria-hidden="true">
                    {step.num}
                  </span>
                  <h3 className="fc-step__title">{step.title}</h3>
                  <p className="fc-step__desc">{step.description}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal>
            <div className="fc-compare">
              <article className="fc-compare__col fc-compare__col--institution">
                <h3 className="fc-compare__title">Tu institución</h3>
                <ul className="fc-compare__list">
                  {institutionResponsibilities.map((item) => (
                    <li key={item}>
                      <CheckIcon />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="fc-compare__col fc-compare__col--soped">
                <h3 className="fc-compare__title">SoPeD</h3>
                <ul className="fc-compare__list">
                  {sopedResponsibilities.map((item) => (
                    <li key={item}>
                      <CheckIcon />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ 4. Condiciones de participación ═══ */}
      <section
        className="fc-section fc-section--white fc-conditions"
        id="condiciones"
        aria-labelledby="fc-conditions-title"
      >
        <div className="soped-container">
          <Reveal>
            <h2 id="fc-conditions-title" className="fc-h2 fc-h2--block">
              Qué debes <em>tener en cuenta</em>
            </h2>
          </Reveal>

          <Reveal>
            <div className="fc-conditions__list">
              {participationConditions.map((condition) => (
                <article className="fc-condition" key={condition.title}>
                  <h3 className="fc-condition__title">{condition.title}</h3>
                  <p className="fc-condition__text">{condition.description}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ 5. Solicitud institucional ═══ */}
      <section className="fc-section fc-request" id="formulario" aria-labelledby="fc-form-title">
        <div className="soped-container">
          <div className="fc-request__grid">
            <Reveal>
              <div className="fc-request__intro">
                <h2 id="fc-form-title" className="fc-h2 fc-h2--light">
                  Conversemos sobre <em>tu club</em>
                </h2>
                <p className="fc-request__desc">
                  Déjanos tus datos para coordinar una primera conversación.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <ClubInterestForm />
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
