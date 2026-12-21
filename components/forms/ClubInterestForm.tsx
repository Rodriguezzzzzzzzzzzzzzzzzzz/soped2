'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

type RequestType = 'fundar' | 'fortalecer'
type InstitutionType = '' | 'colegio' | 'instituto' | 'universidad'
type ContactRole = '' | 'estudiante' | 'docente' | 'autoridad' | 'otro'

interface FormState {
  requestType: RequestType
  institutionName: string
  institutionType: InstitutionType
  cityRegion: string
  contactName: string
  role: ContactRole
  email: string
  whatsapp: string
  interestAreas: string[]
  context: string
  consent: boolean
}

type FormErrors = Partial<Record<
  | 'institutionName'
  | 'institutionType'
  | 'cityRegion'
  | 'contactName'
  | 'role'
  | 'email'
  | 'context'
  | 'consent',
  string
>>

type SubmitState = 'idle' | 'submitting' | 'success'
type FallbackReason = 'unavailable' | 'error' | null

const CONTACT_EMAIL = 'alianzas@soped.pe'
const CONTEXT_MAX = 600

const INTEREST_AREAS = [
  'Debate',
  'Oratoria',
  'Modelos de Naciones Unidas',
  'Por definir',
]

const INSTITUTION_LABELS: Record<Exclude<InstitutionType, ''>, string> = {
  colegio: 'Colegio',
  instituto: 'Instituto',
  universidad: 'Universidad',
}

const ROLE_LABELS: Record<Exclude<ContactRole, ''>, string> = {
  estudiante: 'Estudiante',
  docente: 'Docente',
  autoridad: 'Autoridad',
  otro: 'Otro',
}

const INITIAL_FORM: FormState = {
  requestType: 'fundar',
  institutionName: '',
  institutionType: '',
  cityRegion: '',
  contactName: '',
  role: '',
  email: '',
  whatsapp: '',
  interestAreas: [],
  context: '',
  consent: false,
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FIELD_IDS: Record<keyof FormErrors, string> = {
  institutionName: 'fc-institucion',
  institutionType: 'fc-tipo-institucion',
  cityRegion: 'fc-ciudad',
  contactName: 'fc-contacto',
  role: 'fc-rol',
  email: 'fc-email',
  context: 'fc-contexto',
  consent: 'fc-consent',
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10h12" />
      <path d="m11 5 5 5-5 5" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 10.5 3.2 3.2L15 7" />
    </svg>
  )
}

function buildMailto(data: FormState): string {
  const requestLabel =
    data.requestType === 'fortalecer' ? 'Fortalecer un club existente' : 'Fundar un club'
  const institutionLabel = data.institutionType
    ? INSTITUTION_LABELS[data.institutionType]
    : 'Por indicar'
  const roleLabel = data.role ? ROLE_LABELS[data.role] : 'Por indicar'
  const lines = [
    'Hola, equipo de SoPeD:',
    '',
    'Quisiera coordinar una primera conversación sobre el programa de clubes.',
    '',
    `¿Qué buscan?: ${requestLabel}`,
    `Institución: ${data.institutionName.trim() || 'Por indicar'}`,
    `Tipo de institución: ${institutionLabel}`,
    `Ciudad y región: ${data.cityRegion.trim() || 'Por indicar'}`,
    `Nombre de contacto: ${data.contactName.trim() || 'Por indicar'}`,
    `Rol: ${roleLabel}`,
    `Correo electrónico: ${data.email.trim() || 'Por indicar'}`,
    `WhatsApp: ${data.whatsapp.trim() || 'No indicado'}`,
    `Áreas de interés: ${data.interestAreas.length ? data.interestAreas.join(', ') : 'Por definir'}`,
    '',
    '¿Qué les gustaría lograr?',
    data.context.trim() || 'No indicado',
    '',
    'Autorizo a SoPeD a utilizar estos datos para atender mi solicitud y coordinar el contacto.',
  ]

  const subject = `Solicitud de reunión — ${data.institutionName.trim() || 'Institución'}`
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
}

export default function ClubInterestForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitState, setSubmitState] = useState<SubmitState>('idle')
  const [fallbackReason, setFallbackReason] = useState<FallbackReason>(null)
  const successRef = useRef<HTMLDivElement>(null)

  const mailtoHref = useMemo(() => buildMailto(form), [form])

  useEffect(() => {
    if (submitState === 'success') {
      successRef.current?.focus()
    }
  }, [submitState])

  const clearError = (field: keyof FormErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (field in FIELD_IDS) {
      clearError(field as keyof FormErrors)
    }
  }

  const toggleInterestArea = (area: string) => {
    setForm((prev) => ({
      ...prev,
      interestAreas: prev.interestAreas.includes(area)
        ? prev.interestAreas.filter((item) => item !== area)
        : [...prev.interestAreas, area],
    }))
  }

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {}

    if (!form.institutionName.trim()) {
      nextErrors.institutionName = 'Indica el nombre de la institución.'
    }
    if (!form.institutionType) {
      nextErrors.institutionType = 'Selecciona el tipo de institución.'
    }
    if (!form.cityRegion.trim()) {
      nextErrors.cityRegion = 'Indica la ciudad y región.'
    }
    if (!form.contactName.trim()) {
      nextErrors.contactName = 'Indica el nombre de contacto.'
    }
    if (!form.role) {
      nextErrors.role = 'Selecciona el rol.'
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Ingresa un correo electrónico.'
    } else if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = 'Ingresa un correo electrónico válido.'
    }
    if (form.context.length > CONTEXT_MAX) {
      nextErrors.context = `El contexto no puede superar los ${CONTEXT_MAX} caracteres.`
    }
    if (!form.consent) {
      nextErrors.consent = 'Necesitamos tu autorización para atender la solicitud.'
    }

    return nextErrors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitState === 'submitting') return

    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstField = Object.keys(nextErrors)[0] as keyof FormErrors
      document.getElementById(FIELD_IDS[firstField])?.focus()
      return
    }

    setFallbackReason(null)

    if (!isSupabaseConfigured || !supabase) {
      setFallbackReason('unavailable')
      return
    }

    setSubmitState('submitting')

    try {
      const { error } = await supabase.from('club_interest_requests').insert([
        {
          request_type: form.requestType,
          institution_name: form.institutionName.trim(),
          institution_type: form.institutionType,
          city_region: form.cityRegion.trim(),
          contact_name: form.contactName.trim(),
          contact_role: form.role,
          email: form.email.trim(),
          whatsapp: form.whatsapp.trim() || null,
          interest_areas: form.interestAreas,
          context: form.context.trim() || null,
          consent: form.consent,
        },
      ])

      if (error) {
        setFallbackReason('error')
        setSubmitState('idle')
        return
      }

      setSubmitState('success')
    } catch {
      setFallbackReason('error')
      setSubmitState('idle')
    }
  }

  const handleReset = () => {
    setForm(INITIAL_FORM)
    setErrors({})
    setFallbackReason(null)
    setSubmitState('idle')
  }

  if (submitState === 'success') {
    return (
      <div
        ref={successRef}
        className="fc-form-card fc-success"
        role="status"
        aria-live="polite"
        tabIndex={-1}
      >
        <span className="fc-success__icon" aria-hidden="true">
          <CheckIcon />
        </span>
        <p className="fc-success__message">
          Recibimos tu solicitud. Te contactaremos para coordinar una primera conversación.
        </p>
        <button type="button" className="fc-success__reset" onClick={handleReset}>
          Enviar otra solicitud
        </button>
      </div>
    )
  }

  const isSubmitting = submitState === 'submitting'

  return (
    <form className="fc-form-card" onSubmit={handleSubmit} noValidate aria-labelledby="fc-form-title">
      <div className="fc-form-body">
        <fieldset className="fc-fieldset">
          <legend className="fc-label">
            ¿Qué buscan? <span className="fc-required" aria-hidden="true">*</span>
          </legend>
          <div className="fc-choice-grid">
            <label className="fc-choice">
              <input
                className="fc-choice__input"
                type="radio"
                name="fc-request-type"
                value="fundar"
                checked={form.requestType === 'fundar'}
                onChange={() => updateField('requestType', 'fundar')}
                required
              />
              <span className="fc-choice__body">
                <span className="fc-choice__mark" aria-hidden="true" />
                <span className="fc-choice__text">Fundar un club</span>
              </span>
            </label>
            <label className="fc-choice">
              <input
                className="fc-choice__input"
                type="radio"
                name="fc-request-type"
                value="fortalecer"
                checked={form.requestType === 'fortalecer'}
                onChange={() => updateField('requestType', 'fortalecer')}
                required
              />
              <span className="fc-choice__body">
                <span className="fc-choice__mark" aria-hidden="true" />
                <span className="fc-choice__text">Fortalecer un club existente</span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="fc-field">
          <label className="fc-label" htmlFor="fc-institucion">
            Institución <span className="fc-required" aria-hidden="true">*</span>
          </label>
          <input
            id="fc-institucion"
            className={`fc-input${errors.institutionName ? ' fc-input--error' : ''}`}
            type="text"
            value={form.institutionName}
            onChange={(event) => updateField('institutionName', event.target.value)}
            autoComplete="organization"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.institutionName)}
            aria-describedby={errors.institutionName ? 'fc-institucion-error' : undefined}
            placeholder="Nombre oficial de tu institución"
          />
          {errors.institutionName && (
            <p id="fc-institucion-error" className="fc-error" role="alert">{errors.institutionName}</p>
          )}
        </div>

        <div className="fc-field-row">
          <div className="fc-field">
            <label className="fc-label" htmlFor="fc-tipo-institucion">
              Tipo de institución <span className="fc-required" aria-hidden="true">*</span>
            </label>
            <div className="fc-select-wrap">
              <select
                id="fc-tipo-institucion"
                className={`fc-select${errors.institutionType ? ' fc-input--error' : ''}`}
                value={form.institutionType}
                onChange={(event) => updateField('institutionType', event.target.value as InstitutionType)}
                required
                aria-required="true"
                aria-invalid={Boolean(errors.institutionType)}
                aria-describedby={errors.institutionType ? 'fc-tipo-institucion-error' : undefined}
              >
                <option value="">Selecciona una opción</option>
                <option value="colegio">Colegio</option>
                <option value="instituto">Instituto</option>
                <option value="universidad">Universidad</option>
              </select>
            </div>
            {errors.institutionType && (
              <p id="fc-tipo-institucion-error" className="fc-error" role="alert">{errors.institutionType}</p>
            )}
          </div>

          <div className="fc-field">
            <label className="fc-label" htmlFor="fc-ciudad">
              Ciudad y región <span className="fc-required" aria-hidden="true">*</span>
            </label>
            <input
              id="fc-ciudad"
              className={`fc-input${errors.cityRegion ? ' fc-input--error' : ''}`}
              type="text"
              value={form.cityRegion}
              onChange={(event) => updateField('cityRegion', event.target.value)}
              autoComplete="address-level2"
              required
              aria-required="true"
              aria-invalid={Boolean(errors.cityRegion)}
              aria-describedby={errors.cityRegion ? 'fc-ciudad-error' : undefined}
              placeholder="Ej. Cusco, Cusco"
            />
            {errors.cityRegion && (
              <p id="fc-ciudad-error" className="fc-error" role="alert">{errors.cityRegion}</p>
            )}
          </div>
        </div>

        <div className="fc-field-row">
          <div className="fc-field">
            <label className="fc-label" htmlFor="fc-contacto">
              Nombre de contacto <span className="fc-required" aria-hidden="true">*</span>
            </label>
            <input
              id="fc-contacto"
              className={`fc-input${errors.contactName ? ' fc-input--error' : ''}`}
              type="text"
              value={form.contactName}
              onChange={(event) => updateField('contactName', event.target.value)}
              autoComplete="name"
              required
              aria-required="true"
              aria-invalid={Boolean(errors.contactName)}
              aria-describedby={errors.contactName ? 'fc-contacto-error' : undefined}
              placeholder="Nombres y apellidos"
            />
            {errors.contactName && (
              <p id="fc-contacto-error" className="fc-error" role="alert">{errors.contactName}</p>
            )}
          </div>

          <div className="fc-field">
            <label className="fc-label" htmlFor="fc-rol">
              Rol <span className="fc-required" aria-hidden="true">*</span>
            </label>
            <div className="fc-select-wrap">
              <select
                id="fc-rol"
                className={`fc-select${errors.role ? ' fc-input--error' : ''}`}
                value={form.role}
                onChange={(event) => updateField('role', event.target.value as ContactRole)}
                required
                aria-required="true"
                aria-invalid={Boolean(errors.role)}
                aria-describedby={errors.role ? 'fc-rol-error' : undefined}
              >
                <option value="">Selecciona una opción</option>
                <option value="estudiante">Estudiante</option>
                <option value="docente">Docente</option>
                <option value="autoridad">Autoridad</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            {errors.role && (
              <p id="fc-rol-error" className="fc-error" role="alert">{errors.role}</p>
            )}
          </div>
        </div>

        <div className="fc-field-row">
          <div className="fc-field">
            <label className="fc-label" htmlFor="fc-email">
              Correo electrónico <span className="fc-required" aria-hidden="true">*</span>
            </label>
            <input
              id="fc-email"
              className={`fc-input${errors.email ? ' fc-input--error' : ''}`}
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              autoComplete="email"
              inputMode="email"
              required
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'fc-email-error' : undefined}
              placeholder="nombre@institucion.edu"
            />
            {errors.email && (
              <p id="fc-email-error" className="fc-error" role="alert">{errors.email}</p>
            )}
          </div>

          <div className="fc-field">
            <label className="fc-label" htmlFor="fc-whatsapp">
              WhatsApp <span className="fc-optional">(opcional)</span>
            </label>
            <input
              id="fc-whatsapp"
              className="fc-input"
              type="tel"
              value={form.whatsapp}
              onChange={(event) => updateField('whatsapp', event.target.value)}
              autoComplete="tel"
              inputMode="tel"
              placeholder="Ej. +51 9XX XXX XXX"
            />
          </div>
        </div>

        <fieldset className="fc-fieldset">
          <legend className="fc-label">
            Áreas de interés <span className="fc-optional">(selección múltiple)</span>
          </legend>
          <div className="fc-check-grid">
            {INTEREST_AREAS.map((area, index) => (
              <label className="fc-check" key={area}>
                <input
                  id={`fc-area-${index}`}
                  className="fc-check__input"
                  type="checkbox"
                  checked={form.interestAreas.includes(area)}
                  onChange={() => toggleInterestArea(area)}
                />
                <span className="fc-check__box" aria-hidden="true">
                  <CheckIcon />
                </span>
                <span className="fc-check__text">{area}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="fc-field">
          <label className="fc-label" htmlFor="fc-contexto">
            ¿Qué les gustaría lograr? <span className="fc-optional">(opcional)</span>
          </label>
          <textarea
            id="fc-contexto"
            className={`fc-textarea${errors.context ? ' fc-input--error' : ''}`}
            rows={3}
            maxLength={CONTEXT_MAX}
            value={form.context}
            onChange={(event) => updateField('context', event.target.value)}
            aria-invalid={Boolean(errors.context)}
            aria-describedby={errors.context ? 'fc-contexto-error' : 'fc-contexto-hint'}
            placeholder="Cuéntanos brevemente sus objetivos o la situación actual del club."
          />
          {errors.context ? (
            <p id="fc-contexto-error" className="fc-error" role="alert">{errors.context}</p>
          ) : (
            <p id="fc-contexto-hint" className="fc-hint">
              {form.context.length}/{CONTEXT_MAX} caracteres
            </p>
          )}
        </div>

        <div className="fc-consent-wrap">
          <label className="fc-consent">
            <input
              id="fc-consent"
              className="fc-check__input"
              type="checkbox"
              checked={form.consent}
              onChange={(event) => updateField('consent', event.target.checked)}
              required
              aria-required="true"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'fc-consent-error' : undefined}
            />
            <span className="fc-check__box" aria-hidden="true">
              <CheckIcon />
            </span>
            <span className="fc-consent__text">
              Autorizo a SoPeD a utilizar estos datos para atender mi solicitud y coordinar el contacto.{' '}
              <span className="fc-required" aria-hidden="true">*</span>
            </span>
          </label>
          {errors.consent && (
            <p id="fc-consent-error" className="fc-error" role="alert">{errors.consent}</p>
          )}
        </div>
      </div>

      {fallbackReason && (
        <div className="fc-fallback" role="alert">
          <strong className="fc-fallback__title">
            {fallbackReason === 'unavailable'
              ? 'El envío en línea no está disponible.'
              : 'No pudimos registrar tu solicitud.'}
          </strong>
          <p>
            Tus datos se conservan en el formulario para que puedas reintentar. También puedes
            escribirnos a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> con la
            información ya completada.
          </p>
          <a className="soped-btn soped-btn--ghost fc-fallback__btn" href={mailtoHref}>
            Escribir con mis datos
            <ArrowIcon />
          </a>
        </div>
      )}

      <div className="fc-form-actions">
        <button
          type="submit"
          className="soped-btn soped-btn--primary fc-submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Enviando…' : 'Solicitar una reunión'}
          {!isSubmitting && <ArrowIcon />}
        </button>
      </div>

      <p className="fc-form-alt">
        También puedes escribirnos a{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </form>
  )
}
