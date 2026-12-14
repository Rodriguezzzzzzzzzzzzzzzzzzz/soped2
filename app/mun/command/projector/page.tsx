'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { buildProjectorView, type CommandDoc, type ProjectorView } from '@/lib/command/core'
import { loadActiveConference } from '@/lib/command/store'
import '@/components/command/command.css'

export default function CommandProjectorPage() {
  const [view, setView] = useState<ProjectorView | null>(null)
  const [doc, setDoc] = useState<CommandDoc | null>(null)

  const refresh = () => {
    const active = loadActiveConference()
    setDoc(active)
    if (active) {
      const session = active.sessions.find((s) => s.status === 'en-curso') ?? active.sessions[0]
      setView(session ? buildProjectorView(active, session.id) : buildProjectorView(active, ''))
    } else setView(null)
  }

  useEffect(() => { refresh(); const t = setInterval(refresh, 3000); return () => clearInterval(t) }, [])

  return (
    <div className="cmd-shell">
      <div className="cmd-wrap">
        <h1 className="cmd-h2" style={{ fontSize: '2.2rem' }}>Proyección — SoPeD Command</h1>
        {!doc || !view ? (
          <p className="cmd-note" role="alert">No hay una conferencia activa en este dispositivo. Abre primero SoPeD Command y selecciona una conferencia.</p>
        ) : (
          <div className="cmd-card cmd-card--soft" style={{ lineHeight: 1.9, fontSize: '1.15rem' }}>
            <p><strong>{view.conference}</strong></p>
            <p>{view.committee}</p>
            <p>{view.sessionLabel} — {view.sessionStatus}</p>
            <p>Tópico: <strong>{view.activeTopic || '—'}</strong></p>
            {view.currentSpeaker && <p>Orador actual: <strong>{view.currentSpeaker}</strong></p>}
            {view.nextSpeakers.length > 0 && <p>Siguientes: {view.nextSpeakers.join(' · ')}</p>}
            {view.lastMotion && <p>Última moción: {view.lastMotion.type} ({view.lastMotion.rep}) — {view.lastMotion.status}</p>}
            {view.lastVote && <p>Última votación: {view.lastVote.object} — {view.lastVote.result} (a favor {view.lastVote.favor} · en contra {view.lastVote.contra} · abstenciones {view.lastVote.abstencion})</p>}
            {view.agenda.length > 0 && <p>Agenda: {view.agenda.join(' · ')}</p>}
          </div>
        )}
        <p style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={refresh}>Actualizar vista</button>
          <Link className="cmd-btn" href="/mun/command">Volver a SoPeD Command</Link>
        </p>
        <p className="cmd-note">Esta vista nunca muestra calificaciones, contactos ni anotaciones privadas.</p>
      </div>
    </div>
  )
}
