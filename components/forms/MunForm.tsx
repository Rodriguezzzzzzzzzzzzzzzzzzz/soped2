'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function MunForm() {
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    institucion: '',
    experiencia: '',
    motivacion: '',
    comite: '',
    disponibilidad: '',
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    console.log('ENVIANDO A SUPABASE...')

    if (!supabase) {
      alert('El formulario no está disponible en este entorno.')
      return
    }

    const res = await supabase
      .from('mun_applications')
      .insert([
        {
          type: 'individual',
          full_name: formData.nombre,
          email: formData.email,
          phone: '',
          institution: formData.institucion,
          committee_preferences: formData.comite ? [formData.comite] : [],
          country_preferences: [],
          motivation: formData.motivacion,
        }
      ])

    console.log('RESPUESTA SUPABASE:', res)

    if (res.error) {
      console.error('SUPABASE ERROR:', res.error)
      alert('Error al enviar: ' + res.error.message)
      return
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div
        className="glass"
        style={{
          padding: '3rem',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✦</div>
        <h3 style={{ fontFamily: 'var(--font-cormorant)', fontSize: '1.8rem', color: '#ECE5D6' }}>
          Solicitud enviada
        </h3>
        <p style={{ fontFamily: 'var(--font-outfit)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', maxWidth: '400px', lineHeight: 1.7 }}>
          Tu solicitud de participación en SoPeD MUN ha sido recibida. Nos comunicaremos contigo a la brevedad.
        </p>
      </div>
    )
  }

  return (
    <div className="glass" style={{ padding: '2.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span
          style={{
            fontFamily: 'var(--font-outfit)',
            fontSize: '0.65rem',
            fontWeight: 500,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(236,229,214,0.7)',
          }}
        >
          Formulario de inscripción
        </span>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '2rem',
            fontWeight: 500,
            color: '#fff',
            marginTop: '0.5rem',
          }}
        >
          SoPeD MUN
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label className="label-glass">Nombre completo *</label>
          <input
            type="text"
            className="input-glass"
            placeholder="Tu nombre completo"
            value={formData.nombre}
            onChange={(e) => handleChange('nombre', e.target.value)}
          />
        </div>

        <div>
          <label className="label-glass">Correo electrónico *</label>
          <input
            type="email"
            className="input-glass"
            placeholder="tuemail@ejemplo.com"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
          />
        </div>

        <div>
          <label className="label-glass">Institución educativa *</label>
          <input
            type="text"
            className="input-glass"
            placeholder="Nombre de tu colegio o universidad"
            value={formData.institucion}
            onChange={(e) => handleChange('institucion', e.target.value)}
          />
        </div>

        <div>
          <label className="label-glass">Experiencia en debate</label>
          <select
            className="input-glass"
            value={formData.experiencia}
            onChange={(e) => handleChange('experiencia', e.target.value)}
            style={{ appearance: 'none', cursor: 'pointer' }}
          >
            <option value="" style={{ background: '#A01028' }}>Selecciona tu nivel</option>
            <option value="ninguna" style={{ background: '#A01028' }}>Sin experiencia previa</option>
            <option value="basica" style={{ background: '#A01028' }}>Básica (1–2 torneos)</option>
            <option value="intermedia" style={{ background: '#A01028' }}>Intermedia (3–6 torneos)</option>
            <option value="avanzada" style={{ background: '#A01028' }}>Avanzada (7+ torneos)</option>
          </select>
        </div>

        <div>
          <label className="label-glass">Selección de comité *</label>
          <select
            className="input-glass"
            value={formData.comite}
            onChange={(e) => handleChange('comite', e.target.value)}
            style={{ appearance: 'none', cursor: 'pointer' }}
          >
            <option value="" style={{ background: '#A01028' }}>Selecciona un comité</option>
            <option value="csnu" style={{ background: '#A01028' }}>Consejo de Seguridad de la ONU</option>
            <option value="agonu" style={{ background: '#A01028' }}>Asamblea General de la ONU</option>
            <option value="ecosoc" style={{ background: '#A01028' }}>ECOSOC</option>
            <option value="unhrc" style={{ background: '#A01028' }}>Consejo de DDHH (UNHRC)</option>
            <option value="crisis" style={{ background: '#A01028' }}>Comité de Crisis</option>
          </select>
        </div>

        <div>
          <label className="label-glass">Carta de motivación *</label>
          <textarea
            className="input-glass"
            placeholder="Explica por qué deseas participar en SoPeD MUN y qué esperas lograr..."
            value={formData.motivacion}
            onChange={(e) => handleChange('motivacion', e.target.value)}
            style={{ minHeight: '120px', resize: 'vertical' }}
          />
        </div>

        <div>
          <label className="label-glass">Disponibilidad</label>
          <input
            type="text"
            className="input-glass"
            placeholder="Ej: Fines de semana, julio 2025"
            value={formData.disponibilidad}
            onChange={(e) => handleChange('disponibilidad', e.target.value)}
          />
        </div>

        <button className="btn-primary" onClick={handleSubmit} style={{ marginTop: '0.5rem' }}>
          Enviar solicitud MUN
          <span>→</span>
        </button>
      </div>
    </div>
  )
}
