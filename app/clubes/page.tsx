import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { WHATSAPP_NUMERO } from '@/data/programas'
import './clubes.css'

export const metadata: Metadata = {
  title: 'Fundamos tu club de debate',
  description:
    'SoPeD acompaña a colegios, institutos y universidades en la creación y fortalecimiento de clubes de debate y Modelos de Naciones Unidas.',
  openGraph: {
    title: 'Fundamos tu club de debate — SoPeD',
    description:
      'Acompañamiento académico para colegios, institutos y universidades en la creación y fortalecimiento de clubes de debate y Modelos de Naciones Unidas.',
    siteName: 'SoPeD — Sociedad Peruana de Debate',
    locale: 'es_PE',
    type: 'website',
  },
}

const waBase = `https://wa.me/${WHATSAPP_NUMERO}?text=`

const waLink =
  waBase +
  encodeURIComponent(
    'Hola, represento a una institución y quiero información para fundar o fortalecer un club de debate. ¿Podemos coordinar una conversación?'
  )

const waLinks = {
  crear:
    waBase +
    encodeURIComponent(
      'Hola, represento a una institución y quiero crear un club de debate desde cero. ¿Podemos coordinar una conversación?'
    ),
  fortalecer:
    waBase +
    encodeURIComponent(
      'Hola, represento a una institución y ya tenemos un club de debate que queremos fortalecer. ¿Podemos coordinar una conversación?'
    ),
}

type FeatureIcon = 'plan' | 'malla' | 'docente' | 'sello'

const incluye: {
  num: string
  titulo: string
  texto: string
  icon: FeatureIcon
}[] = [
  {
    num: '01',
    titulo: 'Diagnóstico y plan',
    texto:
      'Definimos el punto de partida, los objetivos formativos, el cronograma y las evidencias para sostener el club durante el año académico.',
    icon: 'plan',
  },
  {
    num: '02',
    titulo: 'Malla curricular',
    texto:
      '36 sesiones de 90 minutos en una malla referencial de seis etapas, de fundamentos a simulación.',
    icon: 'malla',
  },
  {
    num: '03',
    titulo: 'Docente asesor',
    texto:
      'Orientación para conducir sesiones, evaluar avances y dar continuidad sin depender de una sola persona externa.',
    icon: 'docente',
  },
  {
    num: '04',
    titulo: 'Reconocimiento',
    texto:
      'Rúbrica de 100 puntos para valorar buenas prácticas institucionales. El Sello se encuentra en proceso de aprobación.',
    icon: 'sello',
  },
]

const pasos = [
  {
    titulo: 'Conversación inicial',
    texto: 'Nos cuentas qué tienes hoy y qué te gustaría construir en tu institución.',
  },
  {
    titulo: 'Diagnóstico',
    texto: 'Revisamos estudiantes, docentes, espacios, experiencia y expectativas.',
  },
  {
    titulo: 'Plan académico',
    texto: 'Adaptamos la malla y definimos objetivos, cronograma e hitos verificables.',
  },
  {
    titulo: 'Fundación del club',
    texto: 'Se constituye el club, se designa al docente asesor y comienza la formación.',
  },
  {
    titulo: 'Seguimiento',
    texto: 'Acompañamos con revisiones, evidencias y un plan de continuidad.',
  },
]

const caminos = [
  {
    num: '01',
    tag: 'Crear',
    titulo: 'Un club desde cero',
    texto:
      'Para instituciones que aún no tienen una práctica organizada de debate o MUN y quieren comenzar con una ruta clara, un docente acompañado y objetivos verificables.',
    items: [
      'Diagnóstico y plan académico',
      'Formación inicial del docente asesor',
      'Acompañamiento en la fundación',
    ],
    cta: 'Quiero crear un club',
    wa: waLinks.crear,
    suave: false,
  },
  {
    num: '02',
    tag: 'Fortalecer',
    titulo: 'Un club que ya existe',
    texto:
      'Para instituciones que ya tienen un club y buscan ordenar su plan, formar a su docente asesor, sistematizar evidencias o preparar una evaluación institucional.',
    items: [
      'Revisión del plan y de evidencias',
      'Formación para el docente asesor',
      'Preparación para la evaluación',
    ],
    cta: 'Quiero fortalecer mi club',
    wa: waLinks.fortalecer,
    suave: true,
  },
]

const dimensiones = [
  { nombre: 'Institucionalización y sostenibilidad', puntos: 20 },
  { nombre: 'Calidad de la formación académica', puntos: 30 },
  { nombre: 'Participación y desarrollo estudiantil', puntos: 20 },
  { nombre: 'Seguridad, integridad y buenas prácticas', puntos: 15 },
  { nombre: 'Evaluación, mejora continua y proyección', puntos: 15 },
]

const categorias = [
  { nombre: 'Bronce', rango: '70 – 79', detalle: 'Buenas prácticas' },
  { nombre: 'Plata', rango: '80 – 89', detalle: 'Buenas prácticas destacadas' },
  { nombre: 'Oro', rango: '90 – 100', detalle: 'Excelencia en formación' },
]

const claridades = [
  {
    titulo: 'El club es de la institución',
    texto:
      'SoPeD acompaña el diseño y la formación. No sustituye al docente asesor ni dirige las sesiones ordinarias del club.',
  },
  {
    titulo: 'Supervisión adulta',
    texto:
      'Las actividades contemplan un adulto responsable, reglas de convivencia y canales de reporte, conforme a la protección de menores.',
  },
  {
    titulo: 'Datos con cuidado',
    texto:
      'Solicitamos solo la información necesaria y, preferentemente, trabajamos con datos agregados o seudonimizados.',
  },
  {
    titulo: 'Sin requisitos artificiales',
    texto:
      'No se exige haber ganado premios, organizar una conferencia MUN ni una antigüedad mínima para comenzar.',
  },
]

const faqs = [
  {
    pregunta: '¿Aplica a colegios, institutos y universidades?',
    respuesta:
      'Sí. El modelo se adapta a colegios, institutos y universidades según su estructura, horarios y público. La conversación inicial define el alcance.',
  },
  {
    pregunta: '¿Necesitamos experiencia previa en debate?',
    respuesta:
      'No. La ruta parte de un diagnóstico formativo no eliminatorio. El punto de partida puede ser un grupo pequeño de estudiantes y un docente asesor interesado.',
  },
  {
    pregunta: '¿SoPeD dirige las sesiones del club?',
    respuesta:
      'No. El club es conducido por un docente asesor designado por la institución. SoPeD aporta formación, materiales, orientación y acompañamiento en el alcance que se acuerde.',
  },
  {
    pregunta: '¿El Sello de Excelencia ya está vigente?',
    respuesta:
      'El Reglamento y la Rúbrica del Sello se encuentran en propuesta para aprobación del Consejo Directivo. Sin efectos normativos hasta su aprobación. Las condiciones definitivas se informarán cuando el marco esté vigente.',
  },
  {
    pregunta: '¿Cómo se definen las condiciones?',
    respuesta:
      'Según el alcance del acompañamiento, la modalidad y las necesidades de la institución. Las condiciones se acuerdan por escrito antes de iniciar.',
  },
]

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.pregunta,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.respuesta,
    },
  })),
}

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.39a9.86 9.86 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.13-2.9-7A9.83 9.83 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.03-.2-.31a8.2 8.2 0 0 1-1.26-4.4c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.26.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.02 2.56.13.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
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
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10 4v12" />
      <path d="m5 11 5 5 5-5" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  )
}

function PlanIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M8.5 12h7" />
      <path d="M8.5 16h4.5" />
    </svg>
  )
}

function CurriculumIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  )
}

function MentorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="m16 13 2 2 4-4" />
    </svg>
  )
}

function AwardIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="9" r="5" />
      <path d="m8.5 13.5-1 7 4.5-2.5 4.5 2.5-1-7" />
      <path d="m10.2 9 1.3 1.3 2.3-2.4" />
    </svg>
  )
}

const featureIcons: Record<FeatureIcon, ReactNode> = {
  plan: <PlanIcon />,
  malla: <CurriculumIcon />,
  docente: <MentorIcon />,
  sello: <AwardIcon />,
}

function Kicker({
  num,
  children,
  tone = 'light',
}: {
  num?: string
  children: ReactNode
  tone?: 'light' | 'dark'
}) {
  return (
    <div className={`cl-kicker${tone === 'dark' ? ' cl-kicker--dark' : ''}`}>
      {num && <span className="cl-kicker__num">{num}</span>}
      <span className="cl-kicker__line" aria-hidden="true" />
      <span className="cl-kicker__label">{children}</span>
    </div>
  )
}

export default function ClubesPage() {
  return (
    <>
      <div className="cl-page">
        {/* ═══ APERTURA ═══ */}
        <section className="cl-hero" id="presentacion" aria-labelledby="clubes-title">
          <div className="soped-container">
            <div className="cl-hero__grid">
              <div className="cl-hero__copy">
                <Kicker>Acompañamiento institucional</Kicker>

                <h1 id="clubes-title">
                  Fundamos tu club de debate
                  <em>en tu colegio, instituto o universidad</em>
                </h1>

                <p className="cl-hero__sub">
                  Acompañamos a instituciones educativas en la creación y el
                  fortalecimiento de clubes de debate y Modelos de Naciones
                  Unidas, con una ruta académica clara y un docente preparado
                  para sostenerla.
                </p>

                <div className="cl-hero__actions">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soped-btn soped-btn--primary cl-wa"
                    aria-label="Escribir por WhatsApp sobre la fundación de un club de debate (se abre en una pestaña nueva)"
                  >
                    <span className="cl-wa__badge" aria-hidden="true">
                      <WhatsAppIcon />
                    </span>
                    Escribir por WhatsApp
                  </a>
                  <a href="#ruta" className="soped-btn soped-btn--ghost cl-hero__route">
                    Ver la ruta
                    <ArrowDownIcon />
                  </a>
                </div>

                <p className="cl-hero__note">
                  Se abrirá WhatsApp con un mensaje listo; puedes revisarlo
                  antes de enviarlo. Sin formularios ni compromisos
                  automáticos.
                </p>
              </div>

              <figure className="cl-hero__figure">
                <div className="cl-hero__frame">
                  <img
                    src="/nosotros.png"
                    alt="Miembros de la Sociedad Peruana de Debate reunidos"
                    width={1080}
                    height={1080}
                    fetchPriority="high"
                  />
                </div>
                <figcaption>
                  <span>Miembros de SoPeD</span>
                  <span>Cusco, Perú</span>
                </figcaption>
              </figure>
            </div>

            <dl className="cl-stats" aria-label="El programa en cifras">
              <div className="cl-stat">
                <dt>Formación</dt>
                <dd>
                  <strong>36</strong>
                  <span>sesiones de 90 minutos</span>
                </dd>
              </div>
              <div className="cl-stat">
                <dt>Malla curricular</dt>
                <dd>
                  <strong>6</strong>
                  <span>etapas referenciales</span>
                </dd>
              </div>
              <div className="cl-stat">
                <dt>Implementación</dt>
                <dd>
                  <strong>5</strong>
                  <span>hitos de acompañamiento</span>
                </dd>
              </div>
              <div className="cl-stat">
                <dt>Punto de partida</dt>
                <dd>
                  <strong>2</strong>
                  <span>rutas: crear o fortalecer</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <nav className="cl-anchors" aria-label="Contenido de la página">
          <div className="soped-container cl-anchors__inner">
            <span className="cl-anchors__label">En esta página</span>
            <div className="cl-anchors__links">
              <a href="#incluye">Qué incluye</a>
              <a href="#ruta">Ruta</a>
              <a href="#caminos">Puntos de partida</a>
              <a href="#sello">Sello</a>
              <a href="#principios">Claridades</a>
              <a href="#preguntas">Preguntas</a>
            </div>
          </div>
        </nav>

        {/* ═══ QUÉ INCLUYE ═══ */}
        <section className="cl-section" id="incluye" aria-labelledby="incluye-title">
          <div className="soped-container">
            <header className="cl-head">
              <div>
                <Kicker num="01">Qué incluye</Kicker>
                <h2 id="incluye-title" className="cl-h2">
                  Un club con estructura,
                  <br />
                  <em>no solo con entusiasmo</em>
                </h2>
              </div>
              <p className="cl-head__intro">
                Una propuesta ordenada para que el club funcione durante todo el
                año académico: diagnóstico, plan, formación y evaluación.
              </p>
            </header>

            <div className="cl-features">
              {incluye.map((item) => (
                <article className="cl-feature" key={item.num}>
                  <div className="cl-feature__top">
                    <span className="cl-feature__num" aria-hidden="true">
                      {item.num}
                    </span>
                    <span className="cl-feature__icon" aria-hidden="true">
                      {featureIcons[item.icon]}
                    </span>
                  </div>
                  <h3>{item.titulo}</h3>
                  <p>{item.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ RUTA ═══ */}
        <section
          className="cl-section cl-section--surface"
          id="ruta"
          aria-labelledby="ruta-title"
        >
          <div className="soped-container">
            <header className="cl-head">
              <div>
                <Kicker num="02">Ruta de implementación</Kicker>
                <h2 id="ruta-title" className="cl-h2">
                  Cómo se construye
                </h2>
              </div>
              <p className="cl-head__intro">
                Cinco hitos, de la primera conversación al seguimiento. Sin
                saltos que dejen al club sin acompañamiento.
              </p>
            </header>

            <ol className="cl-route">
              {pasos.map((paso, i) => (
                <li className="cl-step" key={paso.titulo}>
                  <span className="cl-step__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3>{paso.titulo}</h3>
                  <p>{paso.texto}</p>
                </li>
              ))}
            </ol>

            <p className="cl-route__note">
              La ruta se ajusta al diagnóstico de cada institución: el alcance,
              los tiempos y las evidencias se acuerdan por escrito antes de
              iniciar.
            </p>
          </div>
        </section>

        {/* ═══ DOS PUNTOS DE PARTIDA ═══ */}
        <section className="cl-section" id="caminos" aria-labelledby="caminos-title">
          <div className="soped-container">
            <header className="cl-head">
              <div>
                <Kicker num="03">Dos puntos de partida</Kicker>
                <h2 id="caminos-title" className="cl-h2">
                  Dos formas de empezar
                </h2>
              </div>
              <p className="cl-head__intro">
                No todas las instituciones parten del mismo lugar. La ruta se
                ajusta a lo que ya existe y a lo que falta construir.
              </p>
            </header>

            <div className="cl-paths">
              {caminos.map((camino) => (
                <article
                  className={`cl-path${camino.suave ? ' cl-path--soft' : ''}`}
                  key={camino.num}
                >
                  <div className="cl-path__top">
                    <span className="cl-path__num" aria-hidden="true">
                      {camino.num}
                    </span>
                    <span className="cl-path__tag">{camino.tag}</span>
                  </div>

                  <h3>{camino.titulo}</h3>
                  <p className="cl-path__text">{camino.texto}</p>

                  <ul className="cl-path__list">
                    {camino.items.map((item) => (
                      <li key={item}>
                        <span className="cl-path__check" aria-hidden="true">
                          <CheckIcon />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={camino.wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cl-path__link"
                    aria-label={`${camino.cta} por WhatsApp (se abre en una pestaña nueva)`}
                  >
                    <span className="cl-wa-mini" aria-hidden="true">
                      <WhatsAppIcon />
                    </span>
                    {camino.cta}
                    <span className="cl-path__arrow" aria-hidden="true">
                      <ArrowRightIcon />
                    </span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ SELLO ═══ */}
        <section className="cl-section" id="sello" aria-labelledby="sello-title">
          <div className="soped-container">
            <div className="cl-sello">
              <div className="cl-sello__grid">
                <div>
                  <Kicker num="04" tone="dark">
                    Sello de Excelencia Institucional
                  </Kicker>
                  <h2 id="sello-title" className="cl-h2">
                    Un marco para reconocer
                    <br />
                    <em>buenas prácticas</em>
                  </h2>
                  <p className="cl-sello__intro">
                    El Sello propone evaluar el funcionamiento real del club, no
                    solo sus resultados competitivos. Su rúbrica se organiza en
                    cinco dimensiones y 100 puntos, con evidencias verificables.
                  </p>
                  <p className="cl-status">
                    Propuesta en revisión · sin efectos normativos hasta su
                    aprobación
                  </p>
                </div>

                <div
                  className="cl-score"
                  role="group"
                  aria-label="Rúbrica de evaluación: 100 puntos en cinco dimensiones"
                >
                  <div className="cl-score__head">
                    <strong>100</strong>
                    <span>
                      puntos
                      <br />5 dimensiones
                    </span>
                  </div>
                  <ul className="cl-dims">
                    {dimensiones.map((d) => (
                      <li className="cl-dim" key={d.nombre}>
                        <div className="cl-dim__line">
                          <span>{d.nombre}</span>
                          <strong>{d.puntos}</strong>
                        </div>
                        <div className="cl-dim__track" aria-hidden="true">
                          <span
                            className="cl-dim__bar"
                            style={{ width: `${d.puntos}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="cl-cats-wrap">
                <h3 className="cl-cats__label">Categorías propuestas</h3>
                <div className="cl-cats" role="list">
                  {categorias.map((cat) => (
                    <div className="cl-cat" role="listitem" key={cat.nombre}>
                      <span className="cl-cat__level">{cat.nombre}</span>
                      <strong>{cat.rango}</strong>
                      <span className="cl-cat__detail">{cat.detalle}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="cl-sello__note">
                Categorías y umbrales según la propuesta de Reglamento y
                Rúbrica. Podrán ajustarse durante la aprobación institucional.
              </p>
            </div>
          </div>
        </section>

        {/* ═══ CLARIDADES ═══ */}
        <section
          className="cl-section cl-section--surface"
          id="principios"
          aria-labelledby="claridad-title"
        >
          <div className="soped-container cl-split">
            <div className="cl-split__intro">
              <Kicker num="05">Claridad desde el inicio</Kicker>
              <h2 id="claridad-title" className="cl-h2">
                Lo que la institución conserva
              </h2>
              <p className="cl-lead">
                El acompañamiento no reemplaza la autonomía de la institución.
                Estos principios ordenan la relación desde la primera
                conversación.
              </p>
              <p className="cl-quote">
                SoPeD acompaña el proceso; <em>la institución conduce su club.</em>
              </p>
            </div>

            <div className="cl-principles">
              {claridades.map((c) => (
                <article className="cl-principle" key={c.titulo}>
                  <span className="cl-principle__check" aria-hidden="true">
                    <CheckIcon />
                  </span>
                  <div>
                    <h3>{c.titulo}</h3>
                    <p>{c.texto}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ FAQ ═══ */}
        <section className="cl-section" id="preguntas" aria-labelledby="faq-title">
          <div className="soped-container cl-split">
            <div className="cl-split__intro">
              <Kicker num="06">Preguntas frecuentes</Kicker>
              <h2 id="faq-title" className="cl-h2">
                Antes de empezar
              </h2>
              <p className="cl-lead">
                Lo que más nos consultan las instituciones antes de abrir su
                propio club.
              </p>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="cl-faq__contact"
                aria-label="Escribir por WhatsApp si tienes otra pregunta (se abre en una pestaña nueva)"
              >
                <span className="cl-wa-mini" aria-hidden="true">
                  <WhatsAppIcon />
                </span>
                ¿Otra pregunta? Hablemos
                <span className="cl-path__arrow" aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </a>
            </div>

            <div className="cl-faq">
              {faqs.map((faq) => (
                <details key={faq.pregunta}>
                  <summary>{faq.pregunta}</summary>
                  <p>{faq.respuesta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ CIERRE ═══ */}
        <section
          className="cl-section cl-section--cta"
          id="contacto"
          aria-labelledby="contacto-title"
        >
          <div className="soped-container">
            <div className="cl-cta">
              <div className="cl-cta__copy">
                <Kicker tone="dark">Siguiente paso</Kicker>
                <h2 id="contacto-title">Hablemos de tu institución</h2>
                <p className="cl-cta__sub">
                  Cuéntanos qué institución representas y qué te gustaría
                  construir. Revisaremos el punto de partida y te diremos con
                  claridad qué podemos acompañar.
                </p>
              </div>

              <div className="cl-cta__actions">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="soped-btn cl-btn-white cl-wa"
                  aria-label="Escribir por WhatsApp sobre tu institución (se abre en una pestaña nueva)"
                >
                  <span className="cl-wa__badge" aria-hidden="true">
                    <WhatsAppIcon />
                  </span>
                  Escribir por WhatsApp
                </a>
                <a
                  href="mailto:presidencia@soped.pe"
                  className="soped-btn cl-btn-outline"
                >
                  <MailIcon />
                  Escribir por correo
                </a>
              </div>

              <dl className="cl-cta__meta">
                <div>
                  <dt>WhatsApp institucional</dt>
                  <dd>+51 926 553 131</dd>
                </div>
                <div>
                  <dt>Correo institucional</dt>
                  <dd>
                    <a href="mailto:presidencia@soped.pe">presidencia@soped.pe</a>
                  </dd>
                </div>
                <div>
                  <dt>Modalidad</dt>
                  <dd>Conversación inicial sin compromiso</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  )
}
