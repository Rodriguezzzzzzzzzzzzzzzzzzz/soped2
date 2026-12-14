'use client'

import { useState } from 'react'
import Link from 'next/link'

/**
 * Directorio Institucional — SoPeD
 *
 * Retratos oficiales del Departamento de Comunicaciones. Cada fotografía
 * se identifica por el nombre de referencia de su archivo; si una imagen
 * no está disponible, la tarjeta muestra las iniciales como respaldo.
 *
 * Al pasar el cursor (o al enfocar con teclado) la foto se oscurece y
 * muestra una frase breve y el correo institucional de la persona. En
 * pantallas táctiles el mismo contenido aparece con un toque.
 *
 * Pendiente: Steven aún no tiene cargo confirmado; Zait, Alonzo, Steven y
 * Sophie todavía no tienen correo asignado en la lista institucional.
 */
type Member = {
  name: string
  role: string
  initials: string
  image?: string
  email?: string
  phrase: string
}

const directoryMembers: Member[] = [
  {
    name: 'Rodrigo Manuel Rodriguez Molleda',
    role: 'Presidencia',
    initials: 'RM',
    image: '/img/team/rodrigo.webp',
    email: 'presidencia@soped.pe',
    phrase: 'Abrió el camino para que otros aprendieran a debatir.',
  },
  {
    name: 'Miroslava Molleda Velasco',
    role: 'Secretaría',
    initials: 'MM',
    image: '/img/team/miroslava.webp',
    email: 'miroslavamolleda@soped.pe',
    phrase: 'Ordena lo que pasa para que nada se pierda.',
  },
  {
    name: 'Zait Contreras Cereceda',
    role: 'Dirección de Operaciones y Estrategia',
    initials: 'ZC',
    image: '/img/team/zait.webp',
    phrase: 'Convierte los planes en semanas que sí se cumplen.',
  },
  {
    // Retrato pendiente: se muestran las iniciales hasta subir la foto.
    name: 'Gabriel André Guzmán Salazar',
    role: 'Dirección de Operaciones y Estrategia',
    initials: 'GG',
    email: 'gabrielguzman@soped.pe',
    phrase: 'Piensa el evento completo antes de que empiece.',
  },
  {
    // Retrato pendiente: la tarjeta muestra las iniciales hasta que
    // se suba la fotografía oficial.
    name: 'Alonzo Ruben Arredondo Velasco',
    role: 'Tesorería',
    initials: 'AA',
    phrase: 'Cuida los números para que las ideas no se detengan.',
  },
  {
    // Retrato pendiente: se muestran las iniciales hasta subir la foto.
    name: 'Rafaela Cuza Escobar',
    role: 'Departamento de Comunicaciones',
    initials: 'RC',
    email: 'rafaela@soped.pe',
    phrase: 'Traduce lo que hacemos a palabras que se entienden.',
  },
  {
    // Retrato pendiente: se muestran las iniciales hasta subir la foto.
    name: 'John Guillermo Pilares Aique',
    role: 'Dirección de Relaciones Interinstitucionales',
    initials: 'JP',
    email: 'guillermopilares@soped.pe',
    phrase: 'Construye puentes que terminan en alianzas.',
  },
  {
    name: 'Nicole Alessandra Breibat Daza',
    role: 'Dirección de Voluntariado',
    initials: 'NB',
    image: '/img/team/nicole.webp',
    email: 'voluntariado@soped.pe',
    phrase: 'Hace que ayudar se sienta como pertenecer.',
  },
  {
    // Retrato pendiente: se muestran las iniciales hasta subir la foto.
    name: 'Sophie Severich Rojas',
    role: 'Dirección del Capítulo Amazónico de Sonrisas',
    initials: 'SS',
    phrase: 'Lleva el capítulo donde antes no había llegado.',
  },
  {
    name: 'Harif Jocsan Quispe Arteaga',
    role: 'Dirección de Parlamento',
    initials: 'HQ',
    image: '/img/team/jocsan.webp',
    email: 'parlamento@soped.pe',
    phrase: 'Prepara a quienes hablan en nombre de otros.',
  },
  {
    name: 'Ariana Mariel Vega Tapia',
    role: 'Debate Presidencial',
    initials: 'AV',
    image: '/img/team/ariana-mariel.webp',
    email: 'arianavega@soped.pe',
    phrase: 'Ensaya cada respuesta hasta que suena propia.',
  },
  {
    name: 'Claudia Daniela Chile Vela',
    role: 'Dirección General de SopeDebate',
    initials: 'CV',
    image: '/img/team/claudia.webp',
    email: 'claudiachile@soped.pe',
    phrase: 'Sostiene el día a día de la escuela de debate.',
  },
  {
    name: 'Dulce Azucena Teves Perez',
    role: 'Dirección de Parlamento',
    initials: 'DP',
    image: '/img/team/dulce.webp',
    email: 'dulceteves@soped.pe',
    phrase: 'Cree que escuchar también es argumentar.',
  },
  {
    name: 'María Ángela Rado Céspedes',
    role: 'Dirección de Parlamento',
    initials: 'MR',
    image: '/img/team/maria.webp',
    email: 'mariarado@soped.pe',
    phrase: 'Hace que cada práctica se sienta como una final.',
  },
  {
    name: 'Jharrison Mendoza Fari',
    role: '',
    initials: 'JM',
    image: '/img/team/jharrison.webp',
    email: 'jharrisonmendoza@soped.pe',
    phrase: 'Se sumó al equipo y ya es parte del engranaje.',
  },
  {
    name: 'Steven Nelson Morales Quico',
    role: '',
    initials: 'SM',
    image: '/img/team/steven.webp',
    phrase: 'Aparece justo cuando hace falta una mano.',
  },
]

const teamStyles = `
  .td-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1.25rem 2rem; margin-bottom: 2.75rem; }
  .td-intro { font-family: var(--font-outfit); font-size: 0.98rem; line-height: 1.7; color: var(--pub-muted); max-width: 48ch; margin-top: 0.9rem; }
  .td-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2.1rem 1.4rem; }
  .td-card { display: flex; flex-direction: column; min-width: 0; }
  .td-photo { position: relative; width: 100%; aspect-ratio: 1 / 1; border-radius: 14px; overflow: hidden; background: var(--pub-surface-2); }
  .td-photo img { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), filter 0.35s ease; }
  .td-card:hover .td-photo img, .td-card:focus-within .td-photo img, .td-card[data-open='true'] .td-photo img { transform: scale(1.035); filter: brightness(0.62); }
  .td-photo::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(39, 33, 29, 0.06); pointer-events: none; }
  .td-photo--fallback { display: grid; place-items: center; }
  .td-initials { font-family: var(--font-cormorant); font-size: 2.2rem; font-weight: 500; color: var(--pub-ink); letter-spacing: 0.04em; text-align: center; }
  .td-initials::after { content: ""; display: block; width: 1.6rem; height: 2px; background: var(--pub-red); margin: 0.4rem auto 0; }
  .td-veil {
    position: absolute; inset: 0;
    display: flex; flex-direction: column; justify-content: flex-end; gap: 0.4rem;
    padding: 1rem 1.05rem 1.05rem;
    background: linear-gradient(180deg, rgba(18, 2, 6, 0) 32%, rgba(18, 2, 6, 0.58) 70%, rgba(18, 2, 6, 0.88) 100%);
    opacity: 0; transition: opacity 0.32s ease;
    color: #f7f1e6; text-align: left;
  }
  .td-card:hover .td-veil, .td-card:focus-within .td-veil, .td-card[data-open='true'] .td-veil { opacity: 1; }
  .td-phrase { font-family: var(--font-cormorant); font-size: 1.02rem; line-height: 1.28; margin: 0; text-wrap: balance; }
  .td-mail {
    align-self: flex-start; max-width: 100%;
    font-family: var(--font-outfit); font-size: 0.7rem; letter-spacing: 0.02em;
    color: #f3c9d0; text-decoration: none;
    border-bottom: 1px solid rgba(243, 201, 208, 0.45);
    overflow-wrap: anywhere;
  }
  .td-mail:hover, .td-mail:focus-visible { color: #ffffff; border-bottom-color: #ffffff; }
  .td-meta { padding-top: 0.9rem; margin-top: 0.95rem; border-top: 1px solid var(--pub-line); }
  .td-name { font-family: var(--font-cormorant); font-size: 1.2rem; font-weight: 500; line-height: 1.18; color: var(--pub-ink); letter-spacing: -0.005em; }
  .td-role { font-family: var(--font-outfit); font-size: 0.64rem; font-weight: 600; letter-spacing: 0.11em; text-transform: uppercase; line-height: 1.5; color: var(--pub-red); margin-top: 0.38rem; }
  @media (max-width: 1060px) { .td-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 780px) {
    .td-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem 1rem; }
    .td-name { font-size: 1.12rem; }
    .td-role { font-size: 0.6rem; letter-spacing: 0.09em; }
    .td-phrase { font-size: 0.95rem; }
    .td-mail { font-size: 0.66rem; }
  }
  @media (max-width: 380px) {
    .td-grid { grid-template-columns: 1fr; }
    .td-photo { aspect-ratio: 1 / 1.06; }
  }
`

function TeamCard({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const showInitials = !member.image || failed

  // En pantallas táctiles no hay hover: el primer toque revela la frase y
  // el correo, y el siguiente los oculta.
  function handleToggle() {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(hover: none)').matches) setOpen(value => !value)
  }

  return (
    <article className="td-card" data-open={open ? 'true' : undefined}>
      <div
        className={`td-photo${showInitials ? ' td-photo--fallback' : ''}`}
        role={showInitials ? 'img' : undefined}
        aria-label={showInitials ? `Retrato pendiente de ${member.name}` : undefined}
        onClick={handleToggle}
      >
        {showInitials ? (
          <span className="td-initials" aria-hidden="true">{member.initials}</span>
        ) : (
          <img
            src={member.image}
            alt={`Retrato de ${member.name}`}
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
        <div className="td-veil">
          <p className="td-phrase">{member.phrase}</p>
          {member.email && (
            <a
              className="td-mail"
              href={`mailto:${member.email}`}
              onClick={event => event.stopPropagation()}
            >
              {member.email}
            </a>
          )}
        </div>
      </div>
      <div className="td-meta">
        <h3 className="td-name">{member.name}</h3>
        {member.role && <p className="td-role">{member.role}</p>}
      </div>
    </article>
  )
}

export default function TeamDirectivo() {
  return (
    <>
      <style jsx global>{teamStyles}</style>
      <div className="td-head">
        <div>
          <div className="soped-eyebrow">
            <span className="soped-eyebrow__line" aria-hidden="true" />
            <span>Directorio Institucional — SoPeD</span>
          </div>
          <h2 className="soped-section__h2">Las personas detrás</h2>
          <p className="td-intro">
            Presidencia, secretaría, direcciones de área y equipos que
            conducen la Sociedad Peruana de Debate.
          </p>
        </div>
        <Link href="/inscripcion" className="soped-btn soped-btn--ghost">
          Únete al equipo
        </Link>
      </div>

      <div className="td-grid">
        {directoryMembers.map((member) => (
          <TeamCard key={member.name} member={member} />
        ))}
      </div>
    </>
  )
}
