'use client'

import Link from 'next/link'
import { motion, useReducedMotion, type Variants } from 'framer-motion'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const steps = [
  {
    num: '01',
    title: 'Conversación inicial',
    desc: 'Conocemos a tu institución y sus intereses.',
  },
  {
    num: '02',
    title: 'Plan de colaboración',
    desc: 'Definimos juntos el alcance del acompañamiento.',
  },
  {
    num: '03',
    title: 'Puesta en marcha',
    desc: 'Acompañamos el inicio del club y su plan inicial.',
  },
]

const shellVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE },
  },
}

const contentVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.06 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
}

const lineGrow: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.7, ease: EASE } },
}

const lineReveal: Variants = {
  hidden: { y: '112%' },
  visible: { y: '0%', transition: { duration: 0.85, ease: EASE } },
}

const panelVariants: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.75, ease: EASE, staggerChildren: 0.09, delayChildren: 0.16 },
  },
}

const stepVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}

function ArrowIcon() {
  return (
    <svg
      className="pub-clubes__cta-arrow"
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

export default function ClubsSupport() {
  const reduceMotion = useReducedMotion()
  const initial = reduceMotion ? false : 'hidden'

  return (
    <section className="soped-section pub-clubes" aria-labelledby="clubes-home-title">
      <div className="soped-container">
        <motion.div
          className="pub-clubes__shell"
          variants={shellVariants}
          initial={initial}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.div className="pub-clubes__content" variants={contentVariants}>
            <motion.div className="soped-eyebrow pub-clubes__eyebrow" variants={fadeUp}>
              <motion.span
                className="soped-eyebrow__line"
                variants={lineGrow}
                style={{ transformOrigin: 'left center' }}
                aria-hidden="true"
              />
              <span>Apoyo institucional</span>
            </motion.div>

            <h2 id="clubes-home-title" className="pub-clubes__title">
              <span className="pub-clubes__line">
                <motion.span variants={lineReveal}>Fundamos tu club de debate</motion.span>
              </span>
              <span className="pub-clubes__line">
                <motion.span variants={lineReveal}>
                  <em>en tu colegio, instituto o universidad.</em>
                </motion.span>
              </span>
            </h2>

            <motion.p className="pub-clubes__body" variants={fadeUp}>
              Acompañamos a instituciones educativas en la creación y
              fortalecimiento de clubes de debate y Modelos de Naciones Unidas,
              con una ruta académica clara y un docente preparado para
              sostenerla.
            </motion.p>

            <motion.div className="pub-clubes__actions" variants={fadeUp}>
              <Link href="/funda-tu-club" className="soped-btn soped-btn--primary pub-clubes__cta">
                Quiero fundar mi club
                <ArrowIcon />
              </Link>
              <span className="pub-clubes__audience">
                <span className="pub-clubes__audience-line" aria-hidden="true" />
                Colegios · Institutos · Universidades
              </span>
            </motion.div>
          </motion.div>

          <motion.aside
            className="pub-clubes__panel"
            aria-label="Ruta de acompañamiento"
            variants={panelVariants}
          >
            <p className="pub-clubes__panel-label">Ruta de acompañamiento</p>
            <ol className="pub-clubes__steps">
              {steps.map((step) => (
                <motion.li key={step.num} className="pub-clubes__step" variants={stepVariants}>
                  <span className="pub-clubes__step-num">{step.num}</span>
                  <div className="pub-clubes__step-copy">
                    <strong>{step.title}</strong>
                    <span>{step.desc}</span>
                  </div>
                </motion.li>
              ))}
            </ol>
          </motion.aside>
        </motion.div>
      </div>
    </section>
  )
}
