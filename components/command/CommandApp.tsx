'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  createConferenceDoc, buildSessions, uid, ppTotal, ppAporte,
  openingTotal, openingAporte, prTotal, dailySubtotal, consolidate, maxBase,
  quorumInfo, tallyVote, speakerElapsedMs, buildProjectorView, toCsv,
  createBackup, validateBackup, evaluationUnits, hasDoubleDelegation, inRange, isWizardDone,
  startNextSession, finalizeSession, resumeSession, activeSession, nextSessionSeq,
  validateVoteCast, validateVoteConfirmation, canTransitionPR, applyVoteResultToProject,
  canSpeakerStart, migrateDoc, PR_TRANSITIONS, sessionDisplayLabel,
  type CommandDoc, type MajorityKind, type RollStatus, type MomentaryStatus, type VoteChoice, type SpeakerListKind, type PRStatus,
} from '@/lib/command/core'
import {
  listConferences, loadConference, loadActiveConference, saveConferenceLocal,
  syncConference, acquireControl, getDeviceId,
  type StoredConferenceRef,
} from '@/lib/command/store'
import './command.css'

type Profile = 'administracion' | 'mesa' | 'evaluador' | 'delegado' | 'proyeccion'
const PROFILE_LABELS: Record<Profile, string> = {
  administracion: 'Administración de conferencia',
  mesa: 'Dirección / mesa del comité',
  evaluador: 'Evaluador asignado',
  delegado: 'Delegado',
  proyeccion: 'Vista de proyección',
}
type TabId = 'asistencia' | 'debate' | 'documentos' | 'evaluacion' | 'registro'
const COMMITTEE_OPTIONS = [
  ['CSNU', 'Consejo de Seguridad'], ['AGONU', 'Asamblea General'], ['ECOSOC', 'Consejo Económico y Social'],
  ['CRISIS', 'Comité de Crisis'], ['PCC', 'Consejo de Contingencia Planetaria'], ['ONUMUJERES', 'ONU Mujeres'],
  ['OEA', 'Organización de los Estados Americanos'], ['OMS', 'Organización Mundial de la Salud'],
  ['DISEC', 'Comité de Desarme y Seguridad Internacional'], ['TPA', 'Third Party Actors'],
  ['UNHRCENG', 'UNHRC — English Committee'], ['UNHRCESP', 'UNHRC — Español'],
] as const
const CANDIDATE_COUNTRIES = [
  'Alemania', 'Argentina', 'Brasil', 'Canadá', 'Chile', 'China', 'Colombia', 'Corea del Sur', 'Cuba', 'Egipto',
  'España', 'Estados Unidos', 'Francia', 'India', 'Indonesia', 'Italia', 'Japón', 'Kenia', 'México', 'Nigeria',
  'Países Bajos', 'Perú', 'Reino Unido', 'Rusia', 'Sudáfrica', 'Suecia', 'Turquía', 'Ucrania', 'Venezuela',
  'Observador: Unión Europea', 'Observador: Santa Sede', 'Actor no estatal: Cruz Roja',
]

type SaveKind = 'idle' | 'guardando' | 'local' | 'sincronizado' | 'pendiente' | 'error' | 'conflicto'
const SAVE_LABEL: Record<SaveKind, string> = {
  idle: 'Sin cambios', guardando: 'Guardando…', local: 'Guardado local · sin servidor',
  sincronizado: 'Guardado confirmado en servidor', pendiente: 'Pendiente de sincronizar',
  error: 'Error al sincronizar (local conservado)', conflicto: 'Conflicto con otro dispositivo',
}
type Mutate = (label: string, fn: (d: CommandDoc) => void) => void

function fmtMs(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 800)
}
function readFileDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file) })
}
const scoreOrNull = (v: string): number | null => (v.trim() === '' ? null : Number(v))

function NumField({ label, value, max, onChange, hint }: { label: string; value: number | null; max: number; onChange: (v: number | null) => void; hint?: string }) {
  return (
    <label className="cmd-field">
      {label} (0–{max})
      <input type="number" min={0} max={max} step="any" inputMode="decimal" value={value ?? ''} onChange={(e) => onChange(scoreOrNull(e.target.value))} placeholder="Pendiente" />
      {hint && <span className="cmd-modal-note">{hint}</span>}
    </label>
  )
}

function committeeStatus(doc: CommandDoc): string {
  if (doc.closedAt) return 'Finalizado'
  if (doc.sessions.some((s) => s.status === 'en-curso' || s.status === 'suspendida')) return 'En sesión'
  if (doc.sessions.length > 0 && doc.sessions.every((s) => s.status === 'cerrada')) return 'Finalizado'
  if (isWizardDone(doc)) return 'Preparado'
  return 'Sin preparar'
}

export default function CommandApp() {
  const [doc, setDoc] = useState<CommandDoc | null>(null)
  const [conferences, setConferences] = useState<StoredConferenceRef[]>([])
  const [saveKind, setSaveKind] = useState<SaveKind>('idle')
  const [saveDetail, setSaveDetail] = useState('')
  const [profile, setProfile] = useState<Profile>('mesa')
  const [actor, setActor] = useState('Mesa del comité')
  const [tab, setTab] = useState<TabId>('asistencia')
  const [sessionId, setSessionId] = useState('')
  const [nowTick, setNowTick] = useState(Date.now())
  const [showHelp, setShowHelp] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [votePrefill, setVotePrefill] = useState<{ object: string; versionId: string; nonce: number } | null>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    document.body.classList.add('cmd-route')
    return () => { document.body.classList.remove('cmd-route') }
  }, [])
  useEffect(() => {
    setConferences(listConferences())
    const active = loadActiveConference()
    if (active) {
      migrateDoc(active)
      setDoc(active)
      const act = activeSession(active)
      setSessionId(act?.id ?? active.sessions[0]?.id ?? '')
      try {
        const ui = JSON.parse(localStorage.getItem('soped-command:ui:v1') ?? 'null') as { docId?: string; tab?: TabId; sessionId?: string } | null
        if (ui && ui.docId === active.id) {
          if (ui.tab) setTab(ui.tab)
          if (ui.sessionId && active.sessions.some((x) => x.id === ui.sessionId)) setSessionId(ui.sessionId)
          if (ui.tab === 'debate') setAnnounce('Recuperaste tu espacio: Debate y la actividad vigente de la sesión.')
        }
      } catch { /* contexto no disponible */ }
    }
    setHydrated(true)
  }, [])
  useEffect(() => {
    if (!doc) return
    try { localStorage.setItem('soped-command:ui:v1', JSON.stringify({ docId: doc.id, tab, sessionId })) } catch { /* noop */ }
  }, [doc?.id, tab, sessionId]) // eslint-disable-line react-hooks/exhaustive-deps
  const firstTabRef = useRef(true)
  useEffect(() => {
    if (firstTabRef.current) { firstTabRef.current = false; return }
    window.scrollTo({ top: 0 })
  }, [tab])
  useEffect(() => {
    if (saveKind !== 'guardando') return
    const h = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [saveKind])
  useEffect(() => { const t = setInterval(() => setNowTick(Date.now()), 250); return () => clearInterval(t) }, [])

  const persist = useCallback((next: CommandDoc) => {
    setSaveKind('guardando'); setSaveDetail('')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try { saveConferenceLocal(next); setConferences(listConferences()) }
      catch { setSaveKind('error'); setSaveDetail('No se pudo guardar localmente (almacenamiento lleno o bloqueado). Exporta un respaldo.'); return }
      const res = await syncConference(next)
      if (res.status === 'sincronizado') { setSaveKind('sincronizado'); setSaveDetail(res.detail) }
      else if (res.status === 'conflicto') { setSaveKind('conflicto'); setSaveDetail(res.detail) }
      else if (res.status === 'sin-servidor') { setSaveKind('local'); setSaveDetail(res.detail) }
      else { setSaveKind('pendiente'); setSaveDetail(res.detail) }
    }, 450)
  }, [])

  const mutate: Mutate = useCallback((label, fn) => {
    setDoc((prev) => {
      if (!prev) return prev
      const draft = structuredClone(prev) as CommandDoc
      fn(draft)
      draft.updatedAt = new Date().toISOString()
      draft.revision += 1
      draft.audit.push({ id: uid('aud'), at: draft.updatedAt, actor: `${PROFILE_LABELS[profile]} · ${actor}`, action: label, detail: '' })
      persist(draft)
      return draft
    })
  }, [actor, persist, profile])

  const currentSession = useMemo(() => doc?.sessions.find((s) => s.id === sessionId) ?? doc?.sessions[0], [doc, sessionId])
  const quorum = useMemo(() => (doc && currentSession ? quorumInfo(doc, currentSession) : null), [doc, currentSession])
  const units = useMemo(() => (doc ? evaluationUnits(doc) : []), [doc])
  const consolidations = useMemo(() => (doc ? consolidate(doc) : []), [doc])
  const canDirect = profile === 'administracion' || profile === 'mesa'
  const canEvaluate = canDirect || profile === 'evaluador'
  const canCreate = canDirect
  const isDelegate = profile === 'delegado'
  const isProjector = profile === 'proyeccion'
  const wizardDone = doc ? isWizardDone(doc) : true

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return
      const tabs: TabId[] = ['asistencia', 'debate', 'documentos', 'evaluacion', 'registro']
      const n = Number(e.key)
      if (n >= 1 && n <= 5) { e.preventDefault(); setTab(tabs[n - 1]); setAnnounce(`Sección ${tabs[n - 1]}`) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const openDoc = (d: CommandDoc, preferredTab?: TabId) => {
    migrateDoc(d)
    setDoc(d)
    const act = activeSession(d)
    setSessionId(act?.id ?? d.sessions[0]?.id ?? '')
    setTab(preferredTab ?? (isWizardDone(d) ? 'asistencia' : 'asistencia'))
    setAnnounce(isWizardDone(d) ? 'Sesión retomada' : 'Preparación del comité')
  }

  if (!doc && !hydrated) {
    return (
      <div className="cmd-shell" aria-busy="true" aria-label="Cargando tus comités">
        <div className="cmd-loading">
          <p className="cmd-note">Cargando tus comités guardados…</p>
          <div className="cmd-skel" style={{ width: '55%' }} /><div className="cmd-skel" style={{ width: '85%' }} /><div className="cmd-skel" style={{ width: '70%' }} />
        </div>
      </div>
    )
  }

  /* ── Pantalla inicial: elegir comité (Paso 1) ── */
  if (!doc) {
    return (
      <Landing
        conferences={conferences}
        profile={profile} setProfile={setProfile}
        canCreate={canCreate}
        onOpen={(d, preferredTab) => openDoc(d, preferredTab)}
        onCreate={(abbr, name, editionValue, seed) => {
          const created = createConferenceDoc({ name: 'SOPEDMUN', edition: editionValue, committeeAbbr: abbr, committeeName: name })
          if (seed) {
            created.agenda = ['Seguridad colectiva y amenazas transnacionales', 'Reforma de procedimientos del comité']
            created.activeTopic = created.agenda[0]
            created.representations = [
              { id: uid('rep'), name: 'Perú', institution: 'Colegio Sintético', category: 'escolar', delegates: [
                { id: uid('del'), name: 'Ana Torres (sintético)', votingEnabled: true },
                { id: uid('del'), name: 'Bruno Díaz (sintético)', votingEnabled: true }] },
              { id: uid('rep'), name: 'Francia', institution: 'Colegio Sintético', category: 'escolar', delegates: [
                { id: uid('del'), name: 'Claire Martin (sintético)', votingEnabled: true }] },
              { id: uid('rep'), name: 'Japón', institution: 'Universidad Sintética', category: 'universitaria', delegates: [
                { id: uid('del'), name: 'Kenji Sato (sintético)', votingEnabled: false }] },
            ]
            created.evaluationUnit = 'representacion'
            created.sessions = buildSessions(created.calendar, created.representations)
            if (created.setup) created.setup.candidateNames = created.representations.map((r) => r.name)
            created.audit.push({ id: uid('aud'), at: created.updatedAt, actor: 'Sistema', action: 'datos-sinteticos', detail: 'Conferencia de prueba con delegaciones sintéticas.' })
          }
          saveConferenceLocal(created); setConferences(listConferences()); openDoc(created); persist(created)
        }}
        onCreateCustom={({ name, abbr, eventName, edition: edValue, directors }) => {
          const created = createConferenceDoc({ name: eventName || 'SOPEDMUN', edition: edValue || '2027', committeeAbbr: abbr, committeeName: name })
          created.directors = directors
          saveConferenceLocal(created); setConferences(listConferences()); openDoc(created); persist(created)
        }}
        onImportDoc={(imported) => { migrateDoc(imported); saveConferenceLocal(imported); setConferences(listConferences()); openDoc(imported); persist(imported) }}
      />    )
  }

  /* ── Asistente de preparación (pasos 2–4) ── */
  if (!wizardDone && !isProjector) {
    return (
      <div className="cmd-shell">
        <div className="cmd-topbar"><div className="cmd-topbar__in">
          <div className="cmd-brand"><strong>SoPeD Command</strong><span>{doc.name} · {doc.edition} · {doc.committee.abbr} — {doc.committee.name}</span></div>
          <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => { setDoc(null); setConferences(listConferences()) }}>← Comités</button>
          <span className={`cmd-status ${saveKind === 'local' || saveKind === 'sincronizado' ? 'cmd-status--ok' : saveKind === 'guardando' ? 'cmd-status--warn' : ''}`} role="status">{SAVE_LABEL[saveKind]} · Rev. {doc.revision}</span>
        </div></div>
        <div className="cmd-wrap">
          <div aria-live="polite" className="cmd-modal-note" style={{ marginBottom: '0.6rem' }}>{announce}</div>
          <SetupWizard doc={doc} mutate={mutate} canDirect={canDirect}
            onExit={() => { setDoc(null); setConferences(listConferences()) }}
            onDone={(sid) => { setSessionId(sid); setTab('asistencia'); setAnnounce('Pase de lista') }} />
        </div>
      </div>
    )
  }

  const projectorView = currentSession ? buildProjectorView(doc, currentSession.id) : null

  return (
    <div className="cmd-shell">
      <div className="cmd-topbar">
        <div className="cmd-topbar__in">
          <div className="cmd-brand">
            <strong>SoPeD Command</strong>
            <span>{doc.name} · {doc.edition} · {doc.committee.abbr} — {doc.committee.name}</span>
          </div>
          <label className="cmd-field" style={{ flex: '0 1 230px' }}>Día / sesión
            <select aria-label="Sesión activa" value={currentSession?.id ?? ''} onChange={(e) => setSessionId(e.target.value)}>
              {doc.sessions.map((s) => <option key={s.id} value={s.id}>{sessionDisplayLabel(s)} ({s.status})</option>)}
            </select>
          </label>
          <label className="cmd-field" style={{ flex: '0 1 200px' }}>Perfil
            <select aria-label="Perfil" value={profile} onChange={(e) => setProfile(e.target.value as Profile)}>
              {(Object.keys(PROFILE_LABELS) as Profile[]).map((p) => <option key={p} value={p}>{PROFILE_LABELS[p]}</option>)}
            </select>
          </label>
          <label className="cmd-field" style={{ flex: '0 1 180px' }}>Responsable
            <input type="text" value={actor} onChange={(e) => setActor(e.target.value)} aria-label="Nombre del responsable" />
          </label>
          <span className={`cmd-status ${saveKind === 'sincronizado' || saveKind === 'local' ? 'cmd-status--ok' : saveKind === 'error' || saveKind === 'conflicto' ? 'cmd-status--err' : saveKind === 'pendiente' || saveKind === 'guardando' ? 'cmd-status--warn' : ''}`} role="status">
            {SAVE_LABEL[saveKind]} · Rev. {doc.revision}
          </span>
          <span aria-live="polite" className="cmd-modal-note" style={{ position: 'absolute', left: '-9999px' }}>{announce}</span>
          <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => setShowHelp((v) => !v)} aria-expanded={showHelp}>Atajos (?)</button>
          <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => { setDoc(null); setConferences(listConferences()) }}>Comités</button>
        </div>
        {showHelp && (
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.25rem 0.8rem' }}>
            <p className="cmd-modal-note">Atajos: <span className="cmd-kbd">Alt+1…5</span> cambiar de espacio · El cronómetro se reconstruye desde marcas temporales guardadas y continúa al cambiar de pantalla o recargar.</p>
          </div>
        )}
      </div>

      <div className="cmd-wrap">
        {saveDetail && <p className={saveKind === 'error' || saveKind === 'conflicto' ? 'cmd-error' : 'cmd-note'} role="alert" style={{ marginBottom: '1rem' }}>{saveDetail}</p>}

        {isProjector ? (
          <section className="cmd-card" aria-label="Vista de proyección">
            <h2 className="cmd-h2">Proyección</h2>
            <p className="cmd-note">Vista pública de la sesión. Sin calificaciones, contactos ni anotaciones privadas.</p>
            {projectorView && (
              <div style={{ marginTop: '1rem', lineHeight: 1.8 }}>
                <p><strong>{projectorView.conference}</strong> · {projectorView.committee}</p>
                <p>{projectorView.sessionLabel} — {projectorView.sessionStatus}</p>
                <p>Tópico: <strong>{projectorView.activeTopic || '—'}</strong></p>
                {projectorView.currentSpeaker && <p>Orador actual: <strong>{projectorView.currentSpeaker}</strong></p>}
                {projectorView.nextSpeakers.length > 0 && <p>Siguientes: {projectorView.nextSpeakers.join(' · ')}</p>}
                {projectorView.lastMotion && <p>Última moción: {projectorView.lastMotion.type} ({projectorView.lastMotion.rep}) — {projectorView.lastMotion.status}</p>}
                {projectorView.lastVote && <p>Última votación: {projectorView.lastVote.object} — {projectorView.lastVote.result} (a favor {projectorView.lastVote.favor} · en contra {projectorView.lastVote.contra} · abstenciones {projectorView.lastVote.abstencion})</p>}
              </div>
            )}
            <p style={{ marginTop: '1rem' }}><Link className="cmd-btn cmd-btn--ghost" href="/mun/command/projector">Abrir pantalla de proyección</Link></p>
          </section>
        ) : (
          <>
            <div className="cmd-tabs" role="tablist" aria-label="Espacios de SoPeD Command">
              {([['asistencia', 'Asistencia'], ['debate', 'Debate'], ['documentos', 'Documentos'], ['evaluacion', 'Evaluación'], ['registro', 'Registro']] as [TabId, string][]).map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} className="cmd-tab" onClick={() => { setTab(id); setAnnounce(`Espacio ${label}`) }}>{label}</button>
              ))}
            </div>

            {isDelegate && tab !== 'documentos' && (
              <p className="cmd-card cmd-card--soft" role="note">Como delegado solo puedes enviar y seguir tus documentos autorizados. Las notas y evaluaciones privadas no están disponibles en este perfil.</p>
            )}
            {!isDelegate && tab === 'asistencia' && currentSession && (
              <RollCallTab doc={doc} session={currentSession} quorum={quorum} canDirect={canDirect} mutate={mutate} actor={actor}
                onFinish={() => { mutate('fin-roll-call', () => {}); setTab('debate'); setAnnounce('Debate') }} />
            )}
            {!isDelegate && tab === 'debate' && currentSession && (
              <DebateTab doc={doc} session={currentSession} quorum={quorum} canDirect={canDirect} mutate={mutate} now={nowTick} actor={actor}
                saveKind={saveKind} saveDetail={saveDetail}
                votePrefill={votePrefill}
                onSessionChange={(id) => setSessionId(id)}
                onExitLanding={() => { setDoc(null); setConferences(listConferences()) }}
                onOpenEvaluation={() => { setTab('evaluacion'); setAnnounce('Evaluación') }} />
            )}
            {tab === 'documentos' && (
              <DocumentsTab doc={doc} mutate={mutate} profile={profile} actor={actor} canDirect={canDirect} canEvaluate={canEvaluate}
                onVoteProject={(object, versionId) => { setVotePrefill({ object, versionId, nonce: Date.now() }); setTab('debate'); setAnnounce('Debate: votación preparada') }} />
            )}
            {!isDelegate && tab === 'evaluacion' && (
              <EvaluationTab doc={doc} mutate={mutate} units={units} consolidations={consolidations} canEvaluate={canEvaluate} actor={actor} sessionId={currentSession?.id ?? ''} />
            )}
            {!isDelegate && tab === 'registro' && (
              <div className="cmd-grid">
                <DelegatesTab doc={doc} mutate={mutate} canDirect={canDirect} actor={actor} />
                <HistoryTab doc={doc} mutate={mutate} setDoc={setDoc} setSessionId={setSessionId} persist={persist} saveDetail={saveDetail} saveKind={saveKind} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/* ════════════════ PASO 1: ELEGIR COMITÉ ════════════════ */
function Landing({ conferences, profile, setProfile, canCreate, onOpen, onCreate, onCreateCustom, onImportDoc }: {
  conferences: StoredConferenceRef[]; profile: Profile; setProfile: (p: Profile) => void; canCreate: boolean
  onOpen: (d: CommandDoc, preferredTab?: TabId) => void
  onCreate: (abbr: string, name: string, edition: string, seed: boolean) => void
  onCreateCustom: (payload: { name: string; abbr: string; eventName: string; edition: string; directors: string[] }) => void
  onImportDoc: (d: CommandDoc) => void
}) {
  const [edition, setEdition] = useState('2027')
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [customName, setCustomName] = useState('')
  const [customAbbr, setCustomAbbr] = useState('')
  const [customEvent, setCustomEvent] = useState('')
  const [customEdition, setCustomEdition] = useState('2027')
  const [directorDraft, setDirectorDraft] = useState('')
  const [directors, setDirectors] = useState<string[]>([])
  const [importError, setImportError] = useState('')
  const [importPreview, setImportPreview] = useState<{ summary: string; doc: CommandDoc } | null>(null)
  const existingDocs = useMemo(() => conferences.map((c) => loadConference(c.id)).filter((d): d is CommandDoc => !!d), [conferences])
  const sorted = [...existingDocs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const onImportFile = async (file: File) => {
    setImportError(''); setImportPreview(null)
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      const res = validateBackup(parsed)
      if (!res.ok || !res.doc) { setImportError(res.errors.join(' ')); return }
      setImportPreview({ summary: res.summary ?? '', doc: res.doc })
    } catch { setImportError('No se pudo leer el archivo: JSON inválido.') }
  }

  return (
    <div className="cmd-shell">
      <div className="cmd-wrap">
        <h1 className="cmd-h2" style={{ fontSize: '2rem' }}>SoPeD Command</h1>
        <p className="cmd-note" style={{ maxWidth: '72ch' }}>
          Dirige comités MUN sin hojas paralelas: preparación guiada, pase de lista, debate, documentos,
          votaciones y evaluación con las rúbricas de SoPeD. Todo se guarda en este dispositivo y puede
          sincronizarse con el servidor cuando la conferencia esté configurada.
        </p>
        <div className="cmd-row" style={{ marginTop: '1.2rem', maxWidth: 520 }}>
          <label className="cmd-field">Tu perfil
            <select value={profile} onChange={(e) => setProfile(e.target.value as Profile)}>
              {(Object.keys(PROFILE_LABELS) as Profile[]).map((p) => <option key={p} value={p}>{PROFILE_LABELS[p]}</option>)}
            </select>
          </label>
          <span className="cmd-note">Solo administración y mesa pueden crear comités. Escribir nombres de directores no concede permisos.</span>
        </div>

        <a className="cmd-btn cmd-btn--ghost" href="#cmd-templates" style={{ marginTop: '1rem', display: 'inline-flex' }}>Desde Plantilla</a>
        <section className="cmd-card cmd-card--soft" style={{ marginTop: '1.8rem', maxWidth: 760 }} aria-label="Importar respaldo">
          <h3 className="cmd-h3">Cargar Comité</h3>
          <p className="cmd-note">Del Archivo: recupera un comité exportado desde otro dispositivo (primero verás una vista previa validada). Desde Plantilla: crea uno nuevo con reglas editables, sin datos de otros comités.</p>
          <label className="cmd-field" style={{ marginTop: '0.8rem', maxWidth: 420 }}>Archivo de respaldo (.json)
            <input type="file" accept=".json,application/json" aria-label="Archivo de respaldo para importar" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImportFile(f) }} />
          </label>
          {importError && <p className="cmd-error" role="alert" style={{ marginTop: '0.7rem' }}>{importError}</p>}
          {importPreview && (
            <div className="cmd-item" style={{ marginTop: '0.9rem' }} role="group" aria-label="Vista previa del respaldo">
              <strong>Vista previa</strong>
              <p className="cmd-note">{importPreview.summary}</p>
              <button type="button" className="cmd-btn" onClick={() => onImportDoc(importPreview.doc)}>Abrir comité importado</button>
            </div>
          )}
        </section>


        <h2 className="cmd-h3" style={{ marginTop: '1.8rem' }}>Tus comités guardados</h2>
        {sorted.length === 0 ? (
          <p className="cmd-note">Todavía no hay comités en este dispositivo. Crea uno personalizado o usa una plantilla abajo.</p>
        ) : (
          <div className="cmd-list" style={{ maxWidth: 760 }}>
            {sorted.map((d) => {
              const st = committeeStatus(d)
              const done = isWizardDone(d)
              const actionLabel = d.closedAt ? 'Ver historial' : done ? 'Retomar sesión' : 'Continuar preparación'
              return (
                <div key={d.id} className="cmd-item cmd-row" style={{ alignItems: 'center' }}>
                  <span style={{ flex: '1 1 280px' }}>
                    <strong>{d.committee.abbr ? `${d.committee.abbr} — ` : ''}{d.committee.name}</strong>
                    <br /><span className="cmd-note">{d.name}{d.edition ? ` · ${d.edition}` : ''} · Última actividad: {new Date(d.updatedAt).toLocaleString()}</span>
                  </span>
                  <span className="cmd-chip">{st}</span>
                  <button type="button" className="cmd-btn cmd-btn--small" onClick={() => onOpen(d, d.closedAt ? 'registro' : undefined)}>{actionLabel}</button>
                </div>
              )
            })}
          </div>
        )}

        <div className="cmd-grid cmd-grid--2" style={{ marginTop: '1.8rem' }}>
          <section className="cmd-card" aria-label="Crear comité personalizado">
            <h3 className="cmd-h3">Crear un comité personalizado</h3>
            <div className="cmd-grid">
              <label className="cmd-field">Nombre del comité *
                <input type="text" value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Ej.: Asamblea General de las Naciones Unidas" aria-describedby="cmd-custom-err" />
              </label>
              <div className="cmd-row">
                <label className="cmd-field">Sigla (opcional)<input type="text" value={customAbbr} onChange={(e) => setCustomAbbr(e.target.value)} placeholder="Ej.: AGONU" /></label>
                <label className="cmd-field">Evento o edición (opcional)<input type="text" value={customEvent} onChange={(e) => setCustomEvent(e.target.value)} placeholder="Ej.: SOPEDMUN" /></label>
                <label className="cmd-field">Año de la edición<input type="text" value={customEdition} onChange={(e) => setCustomEdition(e.target.value)} /></label>
              </div>
              <div>
                <label className="cmd-field">Directores/as (presentación, opcional)
                  <span className="cmd-row" style={{ flexWrap: 'nowrap' }}>
                    <input type="text" value={directorDraft} onChange={(e) => setDirectorDraft(e.target.value)} placeholder="Nombre de un/a director/a" onKeyDown={(e) => { if (e.key === 'Enter' && directorDraft.trim()) { e.preventDefault(); setDirectors([...directors, directorDraft.trim()]); setDirectorDraft('') } }} />
                    <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!directorDraft.trim()} onClick={() => { setDirectors([...directors, directorDraft.trim()]); setDirectorDraft('') }}>Agregar</button>
                  </span>
                </label>
                {directors.length > 0 && (
                  <p className="cmd-note" style={{ marginTop: '0.5rem' }}>
                    {directors.map((n, i) => (
                      <span key={`${n}-${i}`} className="cmd-chip" style={{ marginRight: '0.4rem' }}>{n} <button type="button" aria-label={`Quitar a ${n}`} onClick={() => setDirectors(directors.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 800, color: 'inherit' }}>×</button></span>
                    ))}
                  </p>
                )}
              </div>
              <p id="cmd-custom-err" className="cmd-note">Este es el Paso A (identidad). Después confirmarás delegaciones, tema y reglas; el avance se guarda solo.</p>
              <button type="button" className="cmd-btn" disabled={!canCreate || !customName.trim()} onClick={() => onCreateCustom({ name: customName.trim(), abbr: customAbbr.trim(), eventName: customEvent.trim(), edition: customEdition.trim(), directors })}>
                Crear comité y continuar la preparación
              </button>
              {!canCreate && <p className="cmd-note" role="note">Tu perfil no puede crear comités; pide acceso a administración o mesa.</p>}
            </div>
          </section>

          <section aria-label="Plantillas de comité" id="cmd-templates" style={{ scrollMarginTop: 120 }}>
            <h3 className="cmd-h3">Plantillas</h3>
            <p className="cmd-note">Las plantillas solo aportan nombre y reglas editables. No son comités guardados ni traen asistencia, votos o evaluaciones.</p>
            <label className="cmd-field" style={{ maxWidth: 220, marginTop: '0.7rem' }}>Edición para la plantilla<input type="text" value={edition} onChange={(e) => setEdition(e.target.value)} /></label>
            <div className="cmd-committee-grid" style={{ marginTop: '0.9rem' }} role="group" aria-label="Plantillas de comités">
              {COMMITTEE_OPTIONS.map(([abbr, name]) => (
                <button key={abbr} type="button" className="cmd-committee cmd-template" aria-pressed={selectedTemplate === abbr} onClick={() => setSelectedTemplate(abbr)}>
                  <strong>{abbr}</strong><span>{name}</span>
                  <span className="cmd-chip cmd-chip--gray">Plantilla</span>
                </button>
              ))}
            </div>
            {selectedTemplate && (
              <div className="cmd-row" style={{ marginTop: '1rem' }}>
                <button type="button" className="cmd-btn" disabled={!canCreate} onClick={() => onCreate(selectedTemplate, COMMITTEE_OPTIONS.find((c) => c[0] === selectedTemplate)?.[1] ?? selectedTemplate, edition, false)}>Crear desde esta plantilla</button>
                <button type="button" className="cmd-btn cmd-btn--ghost" disabled={!canCreate} onClick={() => onCreate(selectedTemplate, COMMITTEE_OPTIONS.find((c) => c[0] === selectedTemplate)?.[1] ?? selectedTemplate, edition, true)}>Crear con datos sintéticos (prueba)</button>
              </div>
            )}
          </section>
        </div>

      </div>
    </div>
  )
}

/* ════════════════ ASISTENTE DE PREPARACIÓN (Pasos 2–4) ════════════════ */
function SetupWizard({ doc, mutate, canDirect, onExit, onDone }: {
  doc: CommandDoc; mutate: Mutate; canDirect: boolean
  onExit: () => void; onDone: (sessionId: string) => void
}) {
  const setup = doc.setup ?? { step: 2, wizardDone: false, candidateNames: [], pendingDay: 1, pendingSessionIndex: 1, pendingTopic: '' }
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const [committeeName, setCommitteeName] = useState(doc.committee.name)
  const [abbr, setAbbr] = useState(doc.committee.abbr)
  const [eventName, setEventName] = useState(doc.name)
  const [edition, setEdition] = useState(doc.edition)
  const [directors, setDirectors] = useState<string[]>(doc.directors ?? [])
  const [directorDraft, setDirectorDraft] = useState('')
  const [topic, setTopic] = useState(setup.pendingTopic || doc.agenda[0] || doc.activeTopic || '')
  const [day, setDay] = useState(setup.pendingDay || 1)
  const [selected, setSelected] = useState<string[]>(setup.candidateNames.length ? setup.candidateNames : doc.representations.map((r) => r.name))
  const [extraCandidates, setExtraCandidates] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [customName, setCustomName] = useState('')
  const [pasteText, setPasteText] = useState('')
  const [pastePreview, setPastePreview] = useState<{ matched: string[]; unmatched: string[] } | null>(null)
  const [includeUnmatched, setIncludeUnmatched] = useState(false)
  const [savedNote, setSavedNote] = useState('')

  useEffect(() => { headingRef.current?.focus() }, [])
  const normalize = (x: string) => x.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const allCandidates = useMemo(() => {
    const all = Array.from(new Set([...CANDIDATE_COUNTRIES, ...extraCandidates, ...doc.representations.map((r) => r.name)]))
    const q = normalize(search)
    return q ? all.filter((c) => normalize(c).includes(q)) : all
  }, [search, extraCandidates, doc.representations])
  const toggle = (name: string) => setSelected((prev) => prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name])
  const addSelected = (names: string[]) => setSelected((prev) => Array.from(new Set([...prev, ...names.map((n) => n.trim()).filter(Boolean)])))

  const missing: string[] = []
  if (!committeeName.trim()) missing.push('el nombre del comité')
  if (!topic.trim()) missing.push('el tema')
  if (selected.length === 0) missing.push('al menos una delegación')

  const applyIdentity = (d: CommandDoc) => {
    d.committee.name = committeeName.trim()
    d.committee.abbr = abbr.trim()
    d.name = eventName.trim() || d.name
    d.edition = edition.trim() || d.edition
    d.directors = directors
    if (topic.trim() && !d.agenda.includes(topic.trim())) d.agenda.unshift(topic.trim())
    if (topic.trim()) d.activeTopic = topic.trim()
  }
  const saveDraft = () => {
    mutate('guardar-borrador-preparacion', (d) => {
      applyIdentity(d)
      d.setup = { ...(d.setup ?? setup), candidateNames: selected, pendingDay: day, pendingTopic: topic.trim(), step: 2, wizardDone: false }
    })
    setSavedNote('Borrador guardado en este dispositivo. Puedes salir y retomarlo cuando quieras.')
  }
  const startSession = () => {
    if (missing.length > 0 || !canDirect) return
    const newId = uid('ses')
    mutate('crear-comite-e-iniciar', (d) => {
      applyIdentity(d)
      const byName = new Map(d.representations.map((r) => [normalize(r.name), r]))
      const nextReps = selected.map((name) => {
        const existing = byName.get(normalize(name))
        if (existing) return existing
        return { id: uid('rep'), name, institution: '', category: 'otra' as const, isObserver: /observador|actor no estatal/i.test(name), delegates: [] }
      })
      d.representations = nextReps
      const prevRoll = new Map<string, CommandDoc['sessions'][number]['rollcall'][number]>()
      for (const sess of d.sessions) for (const e of sess.rollcall) prevRoll.set(`${sess.id}:${e.repId}`, e)
      const rebuilt = buildSessions(d.calendar, d.representations)
      d.sessions = rebuilt.map((ns) => {
        const old = d.sessions.find((o) => o.id === ns.id)
        return old ? { ...old, rollcall: ns.rollcall.map((e) => prevRoll.get(`${ns.id}:${e.repId}`) ?? e) } : ns
      })
      startNextSession(d, { day, topic: topic.trim(), id: newId, idempotencyKey: `wizard-${d.id}` })
      d.setup = { ...(d.setup ?? setup), step: 4, wizardDone: true, candidateNames: selected, pendingDay: day, pendingTopic: topic.trim() }
    })
    onDone(newId)
  }

  return (
    <div className="cmd-setup-grid cmd-enter">
      <div className="cmd-grid">
        <section className="cmd-card" aria-labelledby="cmd-setup-1">
          <h2 id="cmd-setup-1" ref={headingRef} tabIndex={-1} className="cmd-h3" style={{ outline: 'none', fontSize: '1.3rem' }}>
            <span className="cmd-chip" aria-hidden="true">1</span> Comité
          </h2>
          <div style={{ margin: '0.9rem 0 1.1rem' }}>
            <p style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: '2rem', fontWeight: 600, lineHeight: 1.1, color: committeeName.trim() ? 'var(--cmd-ink)' : 'var(--cmd-muted)' }}>
              {committeeName.trim() || 'Comité sin nombre'}
            </p>
            <p className="cmd-note"><strong>Tema:</strong> {topic.trim() || 'Tu tema aparecerá aquí'}</p>
            {directors.length > 0 && <p className="cmd-note">Dirección: {directors.join(' · ')}</p>}
          </div>
          <div className="cmd-row">
            <label className="cmd-field">Nombre del comité *
              <input type="text" value={committeeName} disabled={!canDirect} aria-describedby="cmd-name-hint" onChange={(e) => setCommitteeName(e.target.value)} placeholder="Ej.: Asamblea General o AGONU" />
              <span id="cmd-name-hint" className="cmd-modal-note">Si falta, el botón de inicio lo indicará abajo.</span>
            </label>
            <label className="cmd-field">Tema *
              <input type="text" value={topic} disabled={!canDirect} onChange={(e) => setTopic(e.target.value)} placeholder="Ej.: El derecho a la educación" list="cmd-agenda-list" />
              <datalist id="cmd-agenda-list">{doc.agenda.map((t) => <option key={t} value={t} />)}</datalist>
            </label>
          </div>
          <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
            <label className="cmd-field">Sigla (opcional)<input type="text" value={abbr} disabled={!canDirect} onChange={(e) => setAbbr(e.target.value)} placeholder="Ej.: AGONU" /></label>
            <label className="cmd-field">Evento (opcional)<input type="text" value={eventName} disabled={!canDirect} onChange={(e) => setEventName(e.target.value)} /></label>
            <label className="cmd-field">Edición<input type="text" value={edition} disabled={!canDirect} onChange={(e) => setEdition(e.target.value)} /></label>
          </div>
          <div style={{ marginTop: '0.8rem' }}>
            <label className="cmd-field">Directores/as (opcional, solo presentación)
              <span className="cmd-row" style={{ flexWrap: 'nowrap' }}>
                <input type="text" value={directorDraft} disabled={!canDirect} onChange={(e) => setDirectorDraft(e.target.value)} placeholder="Nombre de un/a director/a" onKeyDown={(e) => { if (e.key === 'Enter' && directorDraft.trim()) { e.preventDefault(); setDirectors([...directors, directorDraft.trim()]); setDirectorDraft('') } }} />
                <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!canDirect || !directorDraft.trim()} onClick={() => { setDirectors([...directors, directorDraft.trim()]); setDirectorDraft('') }}>+ Agregar</button>
              </span>
            </label>
            {directors.length > 0 && (
              <p className="cmd-note" style={{ marginTop: '0.5rem' }}>
                {directors.map((n, i) => (
                  <span key={`${n}-${i}`} className="cmd-chip" style={{ marginRight: '0.4rem' }}>{n} <button type="button" aria-label={`Quitar a ${n}`} onClick={() => setDirectors(directors.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 800, color: 'inherit' }}>×</button></span>
                ))}
              </p>
            )}
          </div>
        </section>

        <section className="cmd-card" aria-labelledby="cmd-setup-2">
          <h3 id="cmd-setup-2" className="cmd-h3" style={{ fontSize: '1.3rem' }}><span className="cmd-chip" aria-hidden="true">2</span> Delegaciones</h3>
          <label className="cmd-field">Agregar un país o representación
            <span className="cmd-row" style={{ flexWrap: 'nowrap' }}>
              <input type="search" value={customName} disabled={!canDirect} onChange={(e) => setCustomName(e.target.value)} placeholder="Escribe un país o cualquier nombre personalizado" aria-label="Agregar un país o representación" />
              <button type="button" className="cmd-btn cmd-btn--small" disabled={!canDirect || !customName.trim()} onClick={() => { const n = customName.trim(); if (!allCandidates.includes(n)) setExtraCandidates([...extraCandidates, n]); addSelected([n]); setCustomName('') }}>+ Agregar</button>
            </span>
          </label>
          <p className="cmd-note" style={{ marginTop: '1rem', fontWeight: 700, color: 'var(--cmd-ink)' }}>Grupos rápidos</p>
          <div className="cmd-row" style={{ marginTop: '0.5rem' }} role="group" aria-label="Grupos rápidos de delegaciones">
            {QUICK_BUNDLES.map((b) => (
              <button key={b.label} type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!canDirect} onClick={() => addSelected(b.countries)} title={b.countries.join(', ')}>
                {b.label} <span className="cmd-note">+{b.countries.length}</span>
              </button>
            ))}
          </div>
          <label className="cmd-field" style={{ marginTop: '1rem' }}>Buscar en la lista de países
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar…" aria-label="Buscar países" />
          </label>
          <div style={{ maxHeight: 300, overflowY: 'auto', border: '1px solid var(--cmd-line)', borderRadius: 12, padding: '0.6rem 1rem', marginTop: '0.6rem' }} role="list" aria-label="Países disponibles">
            {allCandidates.map((name) => {
              const isSel = selected.includes(name)
              const isObs = /observador|actor no estatal/i.test(name)
              return (
                <div key={name} className="cmd-row" style={{ alignItems: 'center', borderBottom: '1px solid var(--cmd-line)', padding: '0.45rem 0', flexWrap: 'nowrap' }}>
                  <span style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                    <span className="td-initials" aria-hidden="true" style={{ width: 36, height: 36, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 999, background: 'var(--cmd-soft)', fontSize: '0.8rem', fontFamily: 'var(--font-outfit)', fontWeight: 700 }}>{name.slice(0, 2).toUpperCase()}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
                    {isObs && <span className="cmd-chip cmd-chip--gray">Observador · sin voto</span>}
                  </span>
                  <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!canDirect} aria-pressed={isSel} onClick={() => toggle(name)} aria-label={isSel ? `Quitar ${name} de la selección` : `Agregar ${name} a la selección`}>{isSel ? '✓ Agregada' : '+ Agregar'}</button>
                </div>
              )
            })}
            {allCandidates.length === 0 && <p className="cmd-note">Sin resultados para «{search}».</p>}
          </div>
          <details style={{ marginTop: '1rem' }}>
            <summary style={{ fontWeight: 700, cursor: 'pointer', minHeight: 44 }}>Pegar una lista</summary>
            <label className="cmd-field" style={{ marginTop: '0.6rem' }}>
              <textarea value={pasteText} disabled={!canDirect} onChange={(e) => setPasteText(e.target.value)} placeholder="Perú, Francia, Brasil…" />
            </label>
            <p className="cmd-note">Uno por línea o separados por comas. Revisa las coincidencias antes de agregar.</p>
            <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" style={{ marginTop: '0.6rem' }} disabled={!canDirect || !pasteText.trim()} onClick={() => {
              const parsed = pasteText.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean)
              const seen = new Set<string>(); const matched: string[] = []; const unmatched: string[] = []
              for (const raw of parsed) {
                const k = normalize(raw); if (seen.has(k)) continue; seen.add(k)
                const hit = allCandidates.find((c) => normalize(c) === k)
                if (hit) matched.push(hit); else unmatched.push(raw)
              }
              setPastePreview({ matched, unmatched })
            }}>Revisar coincidencias</button>
            {pastePreview && (
              <div style={{ marginTop: '0.8rem' }}>
                <p className="cmd-note"><strong>Reconocidas ({pastePreview.matched.length}):</strong> {pastePreview.matched.join(' · ') || '—'}</p>
                {pastePreview.unmatched.length > 0 && (
                  <>
                    <p className="cmd-note"><strong>No reconocidas ({pastePreview.unmatched.length}):</strong> {pastePreview.unmatched.join(' · ')}</p>
                    <label className="cmd-check"><input type="checkbox" checked={includeUnmatched} onChange={(e) => setIncludeUnmatched(e.target.checked)} /> Agregarlas también como representaciones personalizadas</label>
                  </>
                )}
                <div className="cmd-row" style={{ marginTop: '0.6rem' }}>
                  <button type="button" className="cmd-btn cmd-btn--small" onClick={() => { addSelected([...pastePreview.matched, ...(includeUnmatched ? pastePreview.unmatched : [])]); setExtraCandidates((prev) => Array.from(new Set([...prev, ...pastePreview.unmatched]))); setPastePreview(null) }}>Agregar coincidencias a la selección</button>
                  <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => setPastePreview(null)}>Descartar revisión</button>
                </div>
              </div>
            )}
          </details>
        </section>

        <section className="cmd-card" aria-label="Jornada y reglas">
          <h3 className="cmd-h3">Jornada y reglas esenciales</h3>
          <div className="cmd-row">
            <label className="cmd-field">Jornada de la primera sesión
              <select value={day} disabled={!canDirect} onChange={(e) => setDay(Number(e.target.value))}>
                {doc.calendar.map((c) => <option key={c.day} value={c.day}>Día {c.day}</option>)}
              </select>
            </label>
            <span className="cmd-note" style={{ flex: '2 1 260px' }}>Al iniciar se crea automáticamente la Sesión 1 de esta jornada con un pase de lista nuevo. Podrás ajustar quórum, mayorías y tiempos en Registro → Configuración.</span>
          </div>
          <p className="cmd-note" style={{ marginTop: '0.7rem' }}>Perfil actual: quórum {doc.rules.quorumPercent}% ({doc.rules.quorumBase === 'total' ? 'sobre el total' : 'sobre habilitados'}), mayoría por defecto «{doc.rules.majorityDefault}», discurso {doc.rules.speechSeconds}s, abstenciones {doc.rules.abstentionsAllowed ? 'permitidas' : 'no permitidas'} (versión {doc.rules.version}).</p>
        </section>
      </div>

      <aside className="cmd-card cmd-selected-panel" aria-label="Tu comité">
        <h3 className="cmd-h3" style={{ fontSize: '1.3rem' }}>Tu comité</h3>
        <p className="cmd-note">{committeeName.trim() || 'Comité sin nombre'}{abbr.trim() ? ` · ${abbr.trim()}` : ''}<br />{eventName.trim() || doc.name} · {edition.trim() || doc.edition}</p>
        <p style={{ marginTop: '0.7rem' }}><span className="cmd-count" style={{ fontSize: '2rem' }}>{selected.length}</span> <strong>{selected.length === 1 ? 'delegación' : 'delegaciones'}</strong></p>
        {selected.length === 0 ? (
          <p className="cmd-note" style={{ textAlign: 'center', padding: '1.4rem 0.6rem' }}>
            <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>◎</span><br />
            <strong style={{ color: 'var(--cmd-ink)' }}>Sin delegaciones todavía</strong><br />
            Agrega un país, pega una lista o usa un grupo rápido.
          </p>
        ) : (
          <>
            <div className="cmd-list" style={{ maxHeight: 300, overflowY: 'auto' }}>
              {selected.map((name) => (
                <div key={name} className="cmd-item cmd-row" style={{ alignItems: 'center', padding: '0.5rem 0.8rem' }}>
                  <span style={{ flex: '1 1 auto' }}>{name}{/observador|actor no estatal/i.test(name) && <span className="cmd-chip cmd-chip--gray" style={{ marginLeft: '0.4rem' }}>sin voto</span>}</span>
                  <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!canDirect} onClick={() => toggle(name)} aria-label={`Quitar ${name}`}>Quitar</button>
                </div>
              ))}
            </div>
            <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!canDirect} onClick={() => setSelected([])} style={{ marginTop: '0.8rem' }}>Borrar selección</button>
          </>
        )}
        <button type="button" className="cmd-btn" style={{ width: '100%', marginTop: '1rem', minHeight: 54, fontSize: '1rem' }} disabled={missing.length > 0 || !canDirect} onClick={startSession}>
          {missing.length > 0 ? `Iniciar sesión — falta: ${missing.join(', ')}` : 'Iniciar sesión'}
        </button>
        {missing.length > 0 && <p className="cmd-note" role="status" style={{ marginTop: '0.5rem' }}>🔒 Para iniciar falta: {missing.join(', ')}.</p>}
        {!canDirect && <p className="cmd-note" role="note" style={{ marginTop: '0.5rem' }}>Tu perfil no puede crear comités ni iniciar sesiones.</p>}
        <div className="cmd-row" style={{ marginTop: '0.9rem' }}>
          <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={onExit}>← Atrás (comités)</button>
          <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" disabled={!canDirect} onClick={saveDraft}>Guardar borrador</button>
        </div>
        {savedNote && <p className="cmd-success" role="status" style={{ marginTop: '0.6rem' }}>{savedNote}</p>}
        <p className="cmd-note" style={{ marginTop: '0.7rem' }}>Tema: {topic.trim() || '—'} · Jornada: Día {day}</p>
      </aside>
    </div>
  )
}

const QUICK_BUNDLES: { label: string; countries: string[] }[] = [
  { label: 'P5', countries: ['China', 'Estados Unidos', 'Federación Rusa', 'Francia', 'Reino Unido'] },
  { label: 'G7', countries: ['Alemania', 'Canadá', 'Estados Unidos', 'Francia', 'Italia', 'Japón', 'Reino Unido'] },
  { label: 'BRICS+', countries: ['Brasil', 'China', 'Egipto', 'Emiratos Árabes Unidos', 'Etiopía', 'Federación Rusa', 'India', 'Indonesia', 'Irán', 'Sudáfrica'] },
  { label: 'G20', countries: ['Alemania', 'Arabia Saudita', 'Argentina', 'Australia', 'Brasil', 'Canadá', 'China', 'Corea del Sur', 'Estados Unidos', 'Francia', 'India', 'Indonesia', 'Italia', 'Japón', 'México', 'Reino Unido', 'Rusia', 'Sudáfrica', 'Turquía'] },
  { label: 'UE', countries: ['Alemania', 'Austria', 'Bélgica', 'Bulgaria', 'Chipre', 'Croacia', 'Dinamarca', 'Eslovaquia', 'Eslovenia', 'España', 'Estonia', 'Finlandia', 'Francia', 'Grecia', 'Hungría', 'Irlanda', 'Italia', 'Letonia', 'Lituania', 'Luxemburgo', 'Malta', 'Países Bajos', 'Polonia', 'Portugal', 'República Checa', 'Rumanía', 'Suecia'] },
  { label: 'Latinoamérica', countries: ['Argentina', 'Bolivia', 'Brasil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Ecuador', 'El Salvador', 'Guatemala', 'Honduras', 'México', 'Nicaragua', 'Panamá', 'Paraguay', 'Perú', 'República Dominicana', 'Uruguay', 'Venezuela'] },
]

/* ════════════════ ASISTENCIA (pase de lista dedicado) ════════════════ */
function RollCallTab({ doc, session, quorum, canDirect, mutate, actor, onFinish }: {
  doc: CommandDoc; session: CommandDoc['sessions'][number]; quorum: ReturnType<typeof quorumInfo> | null
  canDirect: boolean; mutate: Mutate; actor: string; onFinish: () => void
}) {
  const reps = doc.representations
  const firstPending = reps.findIndex((r) => (session.rollcall.find((e) => e.repId === r.id)?.status ?? 'sin-registrar') === 'sin-registrar')
  const [idx, setIdx] = useState(firstPending >= 0 ? firstPending : 0)
  const [warnFinish, setWarnFinish] = useState(false)
  const [autoAdvance, setAutoAdvance] = useState(true)
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const rep = reps[Math.min(idx, Math.max(0, reps.length - 1))]
  const entry = rep ? session.rollcall.find((e) => e.repId === rep.id) : undefined
  const status: RollStatus = entry?.status ?? 'sin-registrar'
  const registered = session.rollcall.filter((e) => e.status !== 'sin-registrar').length
  const pendingReps = reps.filter((r) => (session.rollcall.find((e) => e.repId === r.id)?.status ?? 'sin-registrar') === 'sin-registrar')

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }) }, [idx, rep?.id])

  if (!rep) return <p className="cmd-card cmd-note">Aún no hay representaciones. Confírmalas en Registro → Configuración o retomando la preparación.</p>

  const setRoll = (s: RollStatus) => { mutate('roll-call', (d) => {
    const sess = d.sessions.find((x) => x.id === session.id); if (!sess) return
    let e = sess.rollcall.find((r) => r.repId === rep.id)
    if (!e) { e = { repId: rep.id, status: 'sin-registrar', momentary: 'en-sala', at: null, by: null, note: '', history: [] }; sess.rollcall.push(e) }
    const prev = e.status; e.status = s; e.at = new Date().toISOString(); e.by = actor
    e.history.push({ at: e.at, by: actor, detail: `${prev} → ${s}` })
  }); if (autoAdvance) setIdx((i) => Math.min(reps.length - 1, i + 1)) }
  const goNext = () => { setIdx((i) => Math.min(reps.length - 1, i + 1)); setWarnFinish(false) }
  const attemptFinish = () => { if (pendingReps.length > 0 || (quorum && !quorum.hasQuorum)) setWarnFinish(true); else onFinish() }

  return (
    <div className="cmd-grid">
      <section className="cmd-card cmd-roll-hero cmd-enter" key={rep.id} aria-label="Pase de lista" tabIndex={0} onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('input,select,textarea')) return
        if (e.key === 'ArrowRight') { e.preventDefault(); goNext() }
        if (e.key === 'ArrowLeft') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); setWarnFinish(false) }
      }}>
        <p className="cmd-note">Pase de lista · {sessionDisplayLabel(session)} — Representación {Math.min(idx + 1, reps.length)} de {reps.length}</p>
        <h2 ref={headingRef} tabIndex={-1} className="cmd-roll-name" style={{ outline: 'none' }}>{rep.name}</h2>
        <p className="cmd-note">{rep.institution || 'Sin institución registrada'} · {rep.category} · {rep.delegates.map((d) => d.name).join(' · ') || 'Sin delegados asignados'}</p>
        <p style={{ marginTop: '0.7rem' }}>
          <span className="cmd-chip">{status === 'sin-registrar' ? 'Sin registrar todavía' : status.replace('-', ' ')}</span>
          {entry?.by && <span className="cmd-note"> · registrado {entry.at ? new Date(entry.at).toLocaleTimeString() : ''} por {entry.by}</span>}
        </p>
        <div className="cmd-roll-actions" role="group" aria-label={`Asistencia de ${rep.name}`}>
          <button type="button" className="cmd-btn" aria-pressed={status === 'presente'} disabled={!canDirect} onClick={() => setRoll('presente')}>Presente</button>
          <button type="button" className="cmd-btn" aria-pressed={status === 'presente-votando'} disabled={!canDirect} onClick={() => setRoll('presente-votando')}>Presente y votando</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" aria-pressed={status === 'ausente'} disabled={!canDirect} onClick={() => setRoll('ausente')}>Ausente</button>
        </div>
        <div className="cmd-row" style={{ marginTop: '1.1rem', justifyContent: 'center' }}>
          <button type="button" className="cmd-btn cmd-btn--ghost" disabled={idx <= 0} onClick={() => { setIdx(idx - 1); setWarnFinish(false) }}>← Anterior</button>
          <button type="button" className="cmd-btn" disabled={idx >= reps.length - 1} onClick={goNext}>Siguiente →</button>
        </div>
        <label className="cmd-check" style={{ marginTop: '0.7rem' }}><input type="checkbox" checked={autoAdvance} onChange={(e) => setAutoAdvance(e.target.checked)} /> Avanzar automáticamente al registrar</label>
        <p className="cmd-note" style={{ marginTop: '0.4rem' }}>Teclas <span className="cmd-kbd">←</span> <span className="cmd-kbd">→</span> para moverte entre representaciones. Quien aún no fue registrado permanece «sin registrar», nunca ausente por defecto. Las salidas a redactar se gestionan en Debate.</p>
      </section>

      <div className="cmd-card">
        <div className="cmd-row" style={{ alignItems: 'center' }}>
          <strong style={{ flex: '1 1 260px' }}>Avance: {registered} de {reps.length} registrados</strong>
          <span className="cmd-note">Quórum: <strong>{quorum?.present ?? 0}</strong> presentes (mínimo {quorum?.needed ?? 0}) — {quorum?.hasQuorum ? 'hay quórum' : 'sin quórum'} · Regla {doc.rules.version}: {doc.rules.quorumPercent}%</span>
        </div>
        <div className="cmd-progress" role="progressbar" aria-valuenow={registered} aria-valuemax={reps.length} aria-label="Avance del pase de lista" style={{ marginTop: '0.7rem' }}>
          <div style={{ width: `${reps.length ? (registered / reps.length) * 100 : 0}%` }} />
        </div>
        <div className="cmd-tablewrap" style={{ marginTop: '1rem' }}>
          <table className="cmd-table" style={{ minWidth: 0 }}>
            <thead><tr><th>Representación</th><th>Estado</th><th>Ir</th></tr></thead>
            <tbody>
              {reps.map((r, i) => {
                const e = session.rollcall.find((x) => x.repId === r.id); const st = e?.status ?? 'sin-registrar'
                return (
                  <tr key={r.id} style={i === idx ? { background: 'rgba(160,16,40,0.06)' } : undefined}>
                    <td><strong>{r.name}</strong></td>
                    <td><span className="cmd-chip">{st === 'sin-registrar' ? 'Sin registrar' : st.replace('-', ' ')}</span>{e?.momentary && e.momentary !== 'en-sala' ? <span className="cmd-note"> · {e.momentary}</span> : null}</td>
                    <td><button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => setIdx(i)} aria-label={`Ir a ${r.name}`}>Ver</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {warnFinish ? (
          <div className="cmd-warn" style={{ marginTop: '1.1rem' }} role="alert">
            {pendingReps.length > 0 && <p><strong>Quedan sin registrar:</strong> {pendingReps.map((r) => r.name).join(' · ')}. Puedes volver a registrarlas o continuar así; el registro se conserva y podrás corregirlas en cualquier momento (con historial).</p>}
            {quorum && !quorum.hasQuorum && <p><strong>Sin quórum.</strong> Según el reglamento ({doc.rules.quorumPercent}%), las votaciones sustantivas requieren {quorum.needed} representaciones presentes; hay {quorum.present}.{doc.rules.specialRules ? ` ${doc.rules.specialRules}` : ' Puedes continuar el debate y registrar incorporaciones tardías.'}</p>}
            <div className="cmd-row" style={{ marginTop: '0.7rem' }}>
              <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => setWarnFinish(false)}>Volver al pase de lista</button>
              <button type="button" className="cmd-btn" onClick={onFinish}>Continuar a Debate conservando el registro</button>
            </div>
          </div>
        ) : (
          <div className="cmd-row" style={{ marginTop: '1.1rem' }}>
            <button type="button" className="cmd-btn" disabled={!canDirect} onClick={attemptFinish}>Terminar pase de lista y pasar a Debate</button>
            <span className="cmd-note">Estado de la sesión: {session.status}. Terminar el pase de lista no cierra la sesión.</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ════════════════ DEBATE ════════════════ */
function DebateTab({ doc, session, canDirect, mutate, now, actor, onOpenEvaluation, onSessionChange, onExitLanding, saveKind, saveDetail, votePrefill }: {
  doc: CommandDoc; session: CommandDoc['sessions'][number]; quorum: ReturnType<typeof quorumInfo> | null
  canDirect: boolean; mutate: Mutate; now: number; actor: string; onOpenEvaluation: () => void
  onSessionChange: (id: string) => void; onExitLanding: () => void; saveKind: SaveKind; saveDetail: string
  votePrefill: { object: string; versionId: string; nonce: number } | null
}) {
  const [showFinalize, setShowFinalize] = useState(false)
  const [spkError, setSpkError] = useState('')
  const [voteError, setVoteError] = useState('')
  const [spkKind, setSpkKind] = useState<SpeakerListKind>('lista-general')
  const finalizeBtnRef = useRef<HTMLButtonElement | null>(null)
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => { if (showFinalize) cancelBtnRef.current?.focus() }, [showFinalize])
  const [spkRep, setSpkRep] = useState('')
  const [spkPerson, setSpkPerson] = useState('')
  const [spkSeconds, setSpkSeconds] = useState('120')
  const [mStage, setMStage] = useState(1)
  const [mType, setMType] = useState('Lista general de oradores')
  const [mRep, setMRep] = useState('')
  const [mTopic, setMTopic] = useState('')
  const [mMinutes, setMMinutes] = useState('10')
  const [mObject, setMObject] = useState('')
  const [mProject, setMProject] = useState('')
  const [mMotive, setMMotive] = useState('')
  const [lastMotionId, setLastMotionId] = useState('')
  const [blockName, setBlockName] = useState('')
  const [draftRep, setDraftRep] = useState('')
  const [voteObject, setVoteObject] = useState('')
  useEffect(() => { if (votePrefill) { setVoteObject(votePrefill.object); setVoteProjectVersion(votePrefill.versionId) } }, [votePrefill])
  const [voteKind, setVoteKind] = useState<'procedimental' | 'sustantiva'>('sustantiva')
  const [voteMajority, setVoteMajority] = useState<MajorityKind>(doc.rules.majorityDefault)
  const [voteProjectVersion, setVoteProjectVersion] = useState('')
  const [annulMotive, setAnnulMotive] = useState<Record<string, string>>({})
  const repName = (id: string) => doc.representations.find((r) => r.id === id)?.name ?? id
  const activeKind: SpeakerListKind = doc.debateMode ? (doc.debateMode.kind === 'caucus-moderado' ? 'caucus-moderado' : 'otros') : 'lista-general'
  const kindOf = (sp: CommandDoc['speakers'][number]): SpeakerListKind => sp.listKind ?? 'lista-general'
  const current = doc.speakers.find((s) => s.status === 'actual' && (kindOf(s) === activeKind || (!doc.debateMode && kindOf(s) !== 'caucus-moderado')))
  const currentElapsed = current ? speakerElapsedMs(current, now) : 0
  const remaining = current ? current.plannedSeconds * 1000 - currentElapsed : 0
  const dm = doc.debateMode ?? null
  const caucusRemaining = dm ? dm.plannedSeconds * 1000 - (now - new Date(dm.startedAt).getTime()) : 0
  const openVote = doc.votes.find((v) => v.status === 'abierta')
  const lastMotion = doc.motions.find((m) => m.id === lastMotionId) ?? doc.motions[doc.motions.length - 1]
  const isCaucusType = mType === 'Caucus moderado' || mType === 'Caucus no moderado'
  const needsDuration = isCaucusType || mType === 'Receso' || mType === 'Suspender sesión'

  const startSpeaker = (id: string) => {
    const sp = doc.speakers.find((x) => x.id === id)
    if (!sp) return
    const gate = canSpeakerStart(doc, session.id, sp.repId)
    if (!gate.ok) { setSpkError(gate.reason ?? 'No puede iniciar la intervención.'); return }
    setSpkError('')
    mutate('iniciar-intervencion', (d) => {
    if (d.debateMode) d.debateMode = null
    const t = Date.now()
    for (const sp of d.speakers) { const op = sp.segments.find((sg) => sg.end === null); if (op && sp.id !== id) { op.end = t; if (sp.status === 'actual') sp.status = 'completada' } }
    const sp = d.speakers.find((x) => x.id === id); if (!sp) return
    sp.status = 'actual'; sp.segments.push({ start: t, end: null })
    d.timer = { speakerId: id, runningSince: t, accumulatedMs: 0 }
    })
  }
  const pauseSpeaker = (id: string) => mutate('pausar-intervencion', (d) => { const sp = d.speakers.find((x) => x.id === id); const open = sp?.segments.find((sg) => sg.end === null); const t = Date.now(); if (open) open.end = t; if (sp) d.timer = { speakerId: id, runningSince: null, accumulatedMs: speakerElapsedMs(sp, t) } })
  const resumeSpeaker = (id: string) => mutate('reanudar-intervencion', (d) => { const sp = d.speakers.find((x) => x.id === id); if (!sp) return; const t = Date.now(); sp.segments.push({ start: t, end: null }); d.timer = { speakerId: id, runningSince: t, accumulatedMs: speakerElapsedMs(sp, t) } })
  const finishSpeaker = (id: string) => mutate('cerrar-intervencion', (d) => { const sp = d.speakers.find((x) => x.id === id); const t = Date.now(); const open = sp?.segments.find((sg) => sg.end === null); if (open) open.end = t; if (sp) sp.status = 'completada'; d.timer = { speakerId: null, runningSince: null, accumulatedMs: 0 } })

  const registerMotion = () => {
    const id = uid('mot')
    const paramsParts: string[] = []
    const topic = mTopic || doc.activeTopic; if (topic) paramsParts.push(`Tema: ${topic}`)
    if (needsDuration) paramsParts.push(`Duración: ${mMinutes} min`)
    if (mType === 'Pasar a votación' && mObject.trim()) paramsParts.push(`Objeto: ${mObject.trim()}`)
    if (mType === 'Enmienda' && mProject) paramsParts.push(`Proyecto: ${doc.projects.find((p) => p.id === mProject)?.title ?? mProject}`)
    mutate('registrar-mocion', (d) => {
      d.motions.push({ id, type: mType, repId: mRep, topic, params: paramsParts.join(' · '), sessionId: session.id, at: new Date().toISOString(), status: 'en-consideracion', statusNote: '' })
    })
    setLastMotionId(id); setMStage(3)
  }
  const decideMotion = (status: 'aprobada' | 'rechazada' | 'retirada' | 'fuera-de-orden' | 'sustituida-anulada') => {
    mutate('tramitar-mocion', (d) => {
      const m = d.motions.find((x) => x.id === lastMotionId); if (!m) return
      m.status = status; m.statusNote = mMotive
      if (status === 'aprobada' && mType === 'Pasar a votación' && mObject.trim()) m.voteId = undefined
    })
    if (status === 'aprobada' && mType === 'Pasar a votación') setVoteObject(mObject.trim())
  }
  const startApprovedActivity = () => {
    const minutes = Math.max(1, Number(mMinutes) || 10)
    const kind = mType === 'Caucus moderado' ? 'caucus-moderado' : mType === 'Caucus no moderado' ? 'caucus-no-moderado' : mType === 'Receso' ? 'receso' : 'lista-general'
    mutate('iniciar-actividad-aprobada', (d) => {
      if (kind !== 'lista-general') {
        // Pausa la intervención vigente: el caucus no se solapa con un discurso corriendo.
        const t = Date.now()
        for (const sp of d.speakers) { const open = sp.segments.find((sg) => sg.end === null); if (open && sp.status === 'actual') open.end = t }
        d.timer = { speakerId: null, runningSince: null, accumulatedMs: 0 }
      }
      d.debateMode = kind === 'lista-general' ? null : { kind, topic: mTopic || d.activeTopic, startedAt: new Date().toISOString(), plannedSeconds: minutes * 60 }
      if (kind === 'lista-general') d.activeTopic = mTopic || d.activeTopic
    })
    setMStage(1)
  }

  const openVoteNow = () => {
    if (!voteObject.trim()) return
    const electors = session.rollcall.filter((e) => (e.status === 'presente' || e.status === 'presente-votando') && !doc.representations.find((r) => r.id === e.repId)?.isObserver).map((e) => e.repId)
    const needed = quorum_needed(doc, session)
    mutate('abrir-votacion', (d) => {
      d.votes.push({ id: uid('vote'), sessionId: session.id, objectLabel: voteObject.trim(), objectVersionId: voteProjectVersion || undefined, kind: voteKind, electorRepIds: electors.length ? electors : d.representations.map((r) => r.id), quorumNeeded: needed, presentCount: session.rollcall.filter((e) => e.status === 'presente' || e.status === 'presente-votando').length, majority: voteMajority, denominator: 'sin-abstenciones', abstentionsAllowed: d.rules.abstentionsAllowed, votes: {}, status: 'abierta', openedAt: new Date().toISOString(), openedBy: actor })
    })
    setVoteObject('')
  }
  function quorum_needed(d: CommandDoc, s: CommandDoc['sessions'][number]) { return quorumInfo(d, s).needed }

  const motionStats = useMemo(() => { const m = new Map<string, number>(); for (const mo of doc.motions) m.set(mo.repId, (m.get(mo.repId) ?? 0) + 1); return m }, [doc.motions])
  const nextSpeakers = doc.speakers.filter((s) => s.status === 'pendiente').slice(0, 3)

  return (
    <div className="cmd-grid">
      <section className="cmd-card" aria-label="Actividad vigente">
        <div className="cmd-row" style={{ alignItems: 'center' }}>
          <span style={{ flex: '1 1 260px' }}>
            <strong>{dm ? (dm.kind === 'receso' ? 'Receso' : dm.kind === 'caucus-moderado' ? 'Caucus moderado' : 'Caucus no moderado') : current ? 'Lista general de oradores' : session.status === 'en-curso' ? 'Sesión abierta — sin actividad iniciada' : 'Sesión sin abrir'}</strong>
            <br /><span className="cmd-note">{dm ? `${dm.topic || doc.activeTopic || 'Sin tópico'} · iniciado ${new Date(dm.startedAt).toLocaleTimeString()}` : `Tópico activo: ${doc.activeTopic || '—'} · Día ${session.day} · ${session.label}`}</span>
          </span>
          {dm && <span className="cmd-timer" aria-label="Tiempo restante del caucus">{fmtMs(Math.max(0, caucusRemaining))}</span>}
          {dm && canDirect && <button type="button" className="cmd-btn" onClick={() => mutate('finalizar-actividad', (d) => { d.debateMode = null })}>Finalizar actividad</button>}
        </div>
        {session.status === 'cerrada' ? (
          <div className="cmd-warn" style={{ marginTop: '1rem' }} role="status">
            <p><strong>Sesión {session.seq ?? session.label} finalizada.</strong> Guardado: {SAVE_LABEL[saveKind]}{saveDetail ? ` — ${saveDetail}` : ''}</p>
            <p className="cmd-note">Resumen: {session.rollcall.filter((e) => e.status !== 'sin-registrar').length} asistencias registradas · {doc.speakers.length} intervenciones · {doc.motions.filter((m) => m.sessionId === session.id).length} mociones en esta sesión · {doc.votes.filter((v) => v.sessionId === session.id).length} votaciones. Los documentos y las evaluaciones se conservan en el comité.</p>
            {canDirect && (
              <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
                <button type="button" className="cmd-btn" onClick={() => {
                  const newId = uid('ses'); const key = `next-after-${session.id}`
                  mutate('iniciar-siguiente-sesion', (d) => { startNextSession(d, { day: session.day, topic: d.activeTopic, idempotencyKey: key, id: newId }) })
                  onSessionChange(newId)
                }}>Iniciar Sesión {nextSessionSeq(doc)} (pase de lista nuevo)</button>
                <button type="button" className="cmd-btn cmd-btn--ghost" onClick={onExitLanding}>Volver a comités</button>
              </div>
            )}
          </div>
        ) : canDirect && (
          <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
            {session.status === 'programada' && <button type="button" className="cmd-btn" onClick={() => mutate('abrir-sesion', (d) => { const s = d.sessions.find((x) => x.id === session.id); if (s) { s.status = 'en-curso'; s.seq = nextSessionSeq(d); s.label = `Sesión ${s.seq}`; s.startedAt = new Date().toISOString() } })}>Abrir esta sesión (será la Sesión {nextSessionSeq(doc)})</button>}
            {session.status === 'en-curso' && <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => mutate('suspender-sesion', (d) => { const s = d.sessions.find((x) => x.id === session.id); if (s) s.status = 'suspendida'; d.debateMode = null })}>Suspender sesión (conservar y salir)</button>}
            {session.status === 'suspendida' && <button type="button" className="cmd-btn" onClick={() => { const check = resumeSession(structuredClone(doc) as CommandDoc, session.id); if (!check.ok) { setSpkError(check.reason ?? 'No se pudo reanudar.'); return } mutate('reanudar-sesion', (d) => { resumeSession(d, session.id) }) }}>Reanudar esta sesión</button>}
            <button type="button" id="cmd-finalize-btn" ref={finalizeBtnRef} className="cmd-btn cmd-btn--ghost" onClick={() => setShowFinalize(true)}>Finalizar sesión del comité</button>
          </div>
        )}
        <p className="cmd-note" style={{ marginTop: '0.6rem' }}>Cambiar de pantalla no altera esta actividad ni reinicia los cronómetros. Suspender y salir conserva el trabajo sin finalizar formalmente la sesión.</p>
        {showFinalize && (
          <div className="cmd-dialog-backdrop" onClick={() => { setShowFinalize(false); finalizeBtnRef.current?.focus() }}>
            <div className="cmd-dialog" role="dialog" aria-modal="true" aria-labelledby="cmd-fin-title" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Escape') { setShowFinalize(false); finalizeBtnRef.current?.focus() } }}>
              <h3 id="cmd-fin-title" className="cmd-h3">¿Finalizar la Sesión {session.seq ?? ''}?</h3>
              <p className="cmd-note">Se guardarán la asistencia, las intervenciones, las mociones y las votaciones. Los documentos y las evaluaciones se conservarán. La siguiente sesión comenzará con un nuevo pase de lista.</p>
              {(() => {
                const openV = doc.votes.find((v) => v.sessionId === session.id && v.status === 'abierta')
                const actSpk = doc.speakers.find((x) => x.status === 'actual')
                return (
                  <div style={{ marginTop: '0.8rem' }}>
                    {openV ? <p className="cmd-error" role="alert">Hay una votación abierta («{openV.objectLabel}»): confírmala o anúlala con motivo en el panel de votaciones antes de finalizar. No se inventará un resultado.</p> : <p className="cmd-success">Sin votaciones abiertas que resolver.</p>}
                    {actSpk && <p className="cmd-note">Intervención vigente de {repName(actSpk.repId)}: se pausará conservando el tiempo transcurrido.</p>}
                    {dm && <p className="cmd-note">Actividad vigente ({dm.kind}): se finalizará conservando su registro.</p>}
                    <div className="cmd-row" style={{ marginTop: '1rem' }}>
                      <button type="button" ref={cancelBtnRef} className="cmd-btn cmd-btn--ghost" onClick={() => { setShowFinalize(false); finalizeBtnRef.current?.focus() }}>Continuar en la sesión</button>
                      <button type="button" className="cmd-btn" disabled={!!openV} onClick={() => {
                        const r = finalizeSession(structuredClone(doc) as CommandDoc, session.id)
                        if (!r.ok) { setSpkError(r.reasons.join(' ')); return }
                        mutate('finalizar-sesion-comite', (d) => { finalizeSession(d, session.id) })
                        setShowFinalize(false)
                      }}>Finalizar y guardar</button>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        )}
      </section>

      <section className="cmd-hero-speaker cmd-enter" key={current?.id ?? 'none'} aria-label="Orador actual">
        {current ? (
          <>
            <p className="cmd-note">Tiene la palabra</p>
            <p className="cmd-roll-name" style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)' }}>{repName(current.repId)}{current.personName ? ` — ${current.personName}` : ''}</p>
            <p className="cmd-note">{current.topic || doc.activeTopic || 'Sin tópico'} · Asignado: {current.plannedSeconds}s</p>
            <p className="cmd-timer" aria-label="Tiempo restante">{remaining >= 0 ? fmtMs(remaining) : `+${fmtMs(-remaining)}`} <span style={{ fontSize: '1rem' }}>{remaining >= 0 ? 'restantes' : 'extra'}</span></p>
            {remaining < 0 && <p className="cmd-warn" role="alert" style={{ padding: '0.7rem 1rem' }}>Tiempo vencido: la mesa decide cómo continuar. Nada se aprobó ni se cerró automáticamente.</p>}
            <p className="cmd-note">Transcurridos: {fmtMs(currentElapsed)}</p>
            {nextSpeakers.length > 0 && <p className="cmd-note">Siguientes: {nextSpeakers.map((s) => repName(s.repId)).join(' · ')}</p>}
            {canDirect && (
              <div className="cmd-row" style={{ marginTop: '0.9rem' }}>
                {current.segments.some((s) => s.end === null)
                  ? <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => pauseSpeaker(current.id)}>Pausar intervención</button>
                  : <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => resumeSpeaker(current.id)}>Reanudar intervención</button>}
                <button type="button" className="cmd-btn" onClick={() => finishSpeaker(current.id)}>Cerrar intervención y dar palabra al siguiente</button>
                <button type="button" className="cmd-btn cmd-btn--ghost" onClick={onOpenEvaluation}>Anotar / evaluar (opcional)</button>
              </div>
            )}
            <label className="cmd-field" style={{ marginTop: '0.8rem' }}>Anotación privada rápida
              <input type="text" defaultValue={current.note} key={current.id} disabled={!canDirect} placeholder="Solo mesa/evaluadores; no bloquea al siguiente orador" onBlur={(e) => mutate('nota-orador', (d) => { const sp = d.speakers.find((x) => x.id === current.id); if (sp) sp.note = e.target.value })} />
            </label>
          </>
        ) : (
          <>
            <p className="cmd-note">Sin orador actual.</p>
            {nextSpeakers.length > 0 && <p>Siguiente: <strong>{repName(nextSpeakers[0].repId)}</strong></p>}
            {nextSpeakers[0] && canDirect && <button type="button" className="cmd-btn" style={{ marginTop: '0.7rem' }} onClick={() => startSpeaker(nextSpeakers[0].id)}>Dar palabra a {repName(nextSpeakers[0].repId)}</button>}
          </>
        )}
        {spkError && <p className="cmd-error" role="alert" style={{ marginTop: '0.7rem' }}>{spkError}</p>}
        {canDirect && (
          <details style={{ marginTop: '1rem' }}>
            <summary style={{ fontWeight: 700, cursor: 'pointer', minHeight: 44 }}>Agregar un orador a la lista</summary>
            <div className="cmd-row" style={{ marginTop: '0.7rem' }}>
              <label className="cmd-field">Representación
                <select value={spkRep} onChange={(e) => { setSpkRep(e.target.value); setSpkPerson('') }}>
                  <option value="">— Elegir —</option>
                  {doc.representations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
              <label className="cmd-field">Persona (si aplica)
                <select value={spkPerson} onChange={(e) => setSpkPerson(e.target.value)}>
                  <option value="">Toda la representación</option>
                  {(doc.representations.find((r) => r.id === spkRep)?.delegates ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </label>
              <label className="cmd-field">Lista
                <select value={spkKind} onChange={(e) => { const k = e.target.value as SpeakerListKind; setSpkKind(k); setSpkSeconds(String(k === 'caucus-moderado' ? doc.rules.moderatedCaucusSeconds : doc.rules.speechSeconds)) }}>
                  <option value="opening">Opening speeches</option><option value="lista-general">Lista general de oradores</option>
                  <option value="caucus-moderado">Caucus moderado</option><option value="otros">Otra actividad</option>
                </select>
              </label>
              <label className="cmd-field">Segundos<input type="number" min={5} value={spkSeconds} onChange={(e) => setSpkSeconds(e.target.value)} /></label>
              <button type="button" className="cmd-btn" disabled={!spkRep} onClick={() => mutate('agregar-orador', (d) => {
                const rep = d.representations.find((r) => r.id === spkRep)
                d.speakers.push({ id: uid('spk'), repId: spkRep, personId: spkPerson || undefined, personName: rep?.delegates.find((x) => x.id === spkPerson)?.name, topic: d.activeTopic, listKind: spkKind, plannedSeconds: Number(spkSeconds) || d.rules.speechSeconds, status: 'pendiente', segments: [], note: '' })
              })}>Agregar a la lista</button>
            </div>
          </details>
        )}
        <div className="cmd-list" style={{ marginTop: '1rem' }}>
          {doc.speakers.map((sp, i) => (
            <div key={sp.id} className={`cmd-item cmd-row ${sp.status === 'actual' ? 'cmd-item--current' : ''}`} style={{ alignItems: 'center' }}>
              <span style={{ flex: '1 1 220px' }}><strong>{i + 1}. {repName(sp.repId)}</strong>{sp.personName ? ` — ${sp.personName}` : ''} <span className="cmd-chip cmd-chip--gray">{sp.status}</span> <span className="cmd-chip cmd-chip--gray">{(sp.listKind ?? 'lista-general').replace('-', ' ')}</span><br /><span className="cmd-note">{fmtMs(speakerElapsedMs(sp, now))} registrados</span></span>
              {canDirect && sp.status === 'pendiente' && (() => { const g = canSpeakerStart(doc, session.id, sp.repId); return <button type="button" className="cmd-btn cmd-btn--small" disabled={!g.ok} title={g.reason ?? ''} onClick={() => startSpeaker(sp.id)}>Iniciar intervención de {repName(sp.repId)}</button> })()}
            </div>
          ))}
        </div>
      </section>

      <section className="cmd-card" aria-label="Mociones">
        <h3 className="cmd-h3">Mociones — guía de tramitación</h3>
        <div className="cmd-steps" aria-label="Etapas de la moción">
          {['1. Proponente y tipo', '2. Parámetros', '3. Tramitar y resultado'].map((l, i) => (
            <span key={l} className={`cmd-step-dot ${mStage === i + 1 ? 'cmd-step-dot--active' : mStage > i + 1 ? 'cmd-step-dot--done' : ''}`}>{l}</span>
          ))}
        </div>
        {mStage === 1 && canDirect && (
          <div className="cmd-row cmd-enter">
            <label className="cmd-field">Tipo de moción
              <select value={mType} onChange={(e) => setMType(e.target.value)}>
                {['Lista general de oradores', 'Caucus moderado', 'Caucus no moderado', 'Pasar a votación', 'Suspender sesión', 'Receso', 'Enmienda', 'Otra'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="cmd-field">Proponente
              <select value={mRep} onChange={(e) => setMRep(e.target.value)}>
                <option value="">— Elegir —</option>
                {doc.representations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            <button type="button" className="cmd-btn" disabled={!mRep} onClick={() => setMStage(2)}>Continuar: parámetros</button>
          </div>
        )}
        {mStage === 2 && canDirect && (
          <div className="cmd-enter">
            <div className="cmd-row">
              <label className="cmd-field">Tema
                <select value={mTopic} onChange={(e) => setMTopic(e.target.value)}>
                  <option value="">— Tópico activo ({doc.activeTopic || 'sin tópico'}) —</option>
                  {doc.agenda.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              {needsDuration && <label className="cmd-field">Duración (minutos)<input type="number" min={1} value={mMinutes} onChange={(e) => setMMinutes(e.target.value)} /></label>}
              {mType === 'Pasar a votación' && <label className="cmd-field">Objeto que se vota<input type="text" value={mObject} onChange={(e) => setMObject(e.target.value)} placeholder="Ej.: aprobar el PR-1 v2" /></label>}
              {mType === 'Enmienda' && (
                <label className="cmd-field">Proyecto afectado
                  <select value={mProject} onChange={(e) => setMProject(e.target.value)}>
                    <option value="">— Elegir proyecto —</option>
                    {doc.projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </label>
              )}
              {mType === 'Lista general de oradores' && <span className="cmd-note">Al aprobarse se mantiene la lista de oradores; no se inicia ningún cronómetro nuevo.</span>}
              {isCaucusType && <span className="cmd-note">Al aprobarse podrás iniciar el caucus con el botón siguiente; guardar la propuesta no lo inicia.</span>}
            </div>
            <div className="cmd-row" style={{ marginTop: '0.9rem' }}>
              <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => setMStage(1)}>Atrás</button>
              <button type="button" className="cmd-btn" onClick={registerMotion}>Registrar moción y pasar a tramitación</button>
            </div>
          </div>
        )}
        {mStage === 3 && (
          <div className="cmd-enter">
            <p><strong>{lastMotion?.type}</strong> de {lastMotion ? repName(lastMotion.repId) : '—'} — <span className="cmd-chip">{lastMotion?.status.replace('-', ' ')}</span></p>
            {canDirect && lastMotion?.status === 'en-consideracion' && (
              <>
                <label className="cmd-field" style={{ marginTop: '0.7rem' }}>Motivo (solo si se declara fuera de orden o se sustituye/anula)<input type="text" value={mMotive} onChange={(e) => setMMotive(e.target.value)} /></label>
                <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
                  <button type="button" className="cmd-btn" onClick={() => decideMotion('aprobada')}>Aprobar moción</button>
                  <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => decideMotion('rechazada')}>Rechazar moción</button>
                  <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => decideMotion('retirada')}>Retirada por el proponente</button>
                  <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => decideMotion('fuera-de-orden')}>Declarar fuera de orden</button>
                </div>
              </>
            )}
            {lastMotion?.status === 'aprobada' && canDirect && (isCaucusType || mType === 'Receso' || mType === 'Suspender sesión' || mType === 'Lista general de oradores') && (
              <button type="button" className="cmd-btn" style={{ marginTop: '0.9rem' }} onClick={startApprovedActivity}>
                {mType === 'Lista general de oradores' ? 'Confirmar lista general (sin iniciar cronómetros)' : `Iniciar ${mType.toLowerCase()} aprobado (${mMinutes} min)`}
              </button>
            )}
            {lastMotion?.status === 'aprobada' && mType === 'Pasar a votación' && (
              <p className="cmd-note" style={{ marginTop: '0.7rem' }}>Moción aprobada: prepara la votación en el panel siguiente. {voteObject ? `Objeto precargado: «${voteObject}».` : ''}</p>
            )}
            <button type="button" className="cmd-btn cmd-btn--ghost" style={{ marginLeft: '0.6rem', marginTop: '0.9rem' }} onClick={() => { setMStage(1); setMMotive(''); setLastMotionId('') }}>Nueva moción</button>
            <div className="cmd-list" style={{ marginTop: '1rem' }}>
              {[...doc.motions].slice().reverse().slice(0, 6).map((mo) => (
                <div key={mo.id} className="cmd-item"><strong>{mo.type}</strong> — {repName(mo.repId)} <span className="cmd-chip">{mo.status.replace('-', ' ')}</span><br /><span className="cmd-note">{mo.params} · {motionStats.get(mo.repId) ?? 0} mociones de esta representación (dato estadístico, no puntaje)</span></div>
              ))}
            </div>
          </div>
        )}
        {!canDirect && <p className="cmd-note">Tu perfil no puede tramitar mociones.</p>}
      </section>

      <section className="cmd-card cmd-card--soft" aria-label="Bloques y salidas a redactar">
        <h3 className="cmd-h3">Bloques y salidas a redactar</h3>
        <p className="cmd-note">La salida a redactar es temporal y autorizada por mesa: cambia la situación momentánea, no la asistencia formal ni el roll call.</p>
        {canDirect && (
          <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
            <label className="cmd-field">Nombre del bloque<input type="text" value={blockName} onChange={(e) => setBlockName(e.target.value)} placeholder="Ej.: Bloque A" /></label>
            <button type="button" className="cmd-btn" disabled={!blockName.trim()} onClick={() => mutate('crear-bloque', (d) => { d.blocks.push({ id: uid('blk'), name: blockName.trim(), repIds: [], contact: '', topic: d.activeTopic, projectIds: [], events: [{ at: new Date().toISOString(), detail: 'Bloque creado' }] }) })}>Crear bloque</button>
          </div>
        )}
        <div className="cmd-list" style={{ marginTop: '0.9rem' }}>
          {doc.blocks.map((b) => (
            <div key={b.id} className="cmd-item">
              <strong>{b.name}</strong> <span className="cmd-note">· {b.repIds.map(repName).join(', ') || 'Sin representaciones'}</span>
              {canDirect && (
                <div className="cmd-row" style={{ marginTop: '0.5rem' }}>
                  <label className="cmd-field">Incorporar representación
                    <select id={`blk-${b.id}`}><option value="">— Elegir —</option>{doc.representations.filter((r) => !b.repIds.includes(r.id)).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
                  </label>
                  <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => { const sel = document.getElementById(`blk-${b.id}`) as HTMLSelectElement | null; if (sel?.value) mutate('incorporar-a-bloque', (d) => { const bl = d.blocks.find((x) => x.id === b.id); if (bl) { bl.repIds.push(sel.value); bl.events.push({ at: new Date().toISOString(), detail: `Se incorporó ${repName(sel.value)}` }) } }) }}>Incorporar representación</button>
                </div>
              )}
            </div>
          ))}
          {doc.blocks.length === 0 && <p className="cmd-note">Sin bloques. Pertenecer a un bloque no equivale a patrocinar todos sus documentos.</p>}
        </div>
        {canDirect && (
          <div className="cmd-row" style={{ marginTop: '1rem' }}>
            <label className="cmd-field">Salida a redactar (representación)
              <select value={draftRep} onChange={(e) => setDraftRep(e.target.value)}>
                <option value="">— Elegir —</option>
                {doc.representations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            <button type="button" className="cmd-btn cmd-btn--ghost" disabled={!draftRep} onClick={() => mutate('salida-drafting', (d) => {
              d.drafting.push({ id: uid('drf'), repId: draftRep, personName: '', authorizedBy: actor, outAt: new Date().toISOString(), backAt: null, note: 'Autorizada por mesa desde Debate' })
              const s = d.sessions.find((x) => x.id === session.id); const e = s?.rollcall.find((r) => r.repId === draftRep); if (e) e.momentary = 'drafting'
            })}>Registrar salida autorizada</button>
          </div>
        )}
        {doc.drafting.filter((x) => !x.backAt).map((x) => (
          <div key={x.id} className="cmd-item cmd-row" style={{ marginTop: '0.5rem', alignItems: 'center' }}>
            <span style={{ flex: '1 1 220px' }}>{repName(x.repId)} en drafting desde {new Date(x.outAt).toLocaleTimeString()} (autorizó: {x.authorizedBy})</span>
            {canDirect && <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => mutate('regreso-drafting', (d) => { const dr = d.drafting.find((y) => y.id === x.id); if (dr) dr.backAt = new Date().toISOString(); const s = d.sessions.find((y) => y.id === session.id); const e = s?.rollcall.find((r) => r.repId === x.repId); if (e) e.momentary = 'regresado' })}>Registrar regreso de {repName(x.repId)}</button>}
          </div>
        ))}
      </section>

      <section className="cmd-card" aria-label="Votaciones">
        <h3 className="cmd-h3">Votación enfocada</h3>
        <div className="cmd-vote-steps" aria-label="Etapas de la votación">
          {['1. Preparar', '2. Registrar votos', '3. Revisar conteo', '4. Confirmar resultado'].map((l, i) => {
            const active = openVote ? (i === 1 || i === 2) : i === 0
            return <span key={l} className={`cmd-step-dot ${active ? 'cmd-step-dot--active' : ''}`}>{l}</span>
          })}
        </div>
        {!openVote && canDirect && (
          <div className="cmd-enter">
            <div className="cmd-row">
              <label className="cmd-field">Qué se vota<input type="text" value={voteObject} onChange={(e) => setVoteObject(e.target.value)} placeholder="Ej.: Aprobar el proyecto PR-1 (v2)" /></label>
              <label className="cmd-field">Versión del documento (si aplica)
                <select value={voteProjectVersion} onChange={(e) => setVoteProjectVersion(e.target.value)}>
                  <option value="">Sin versión vinculada</option>
                  {doc.projects.flatMap((p) => p.versions.map((v) => <option key={v.id} value={v.id}>{p.title} · {v.label}</option>))}
                </select>
              </label>
              <label className="cmd-field">Tipo<select value={voteKind} onChange={(e) => setVoteKind(e.target.value as 'procedimental' | 'sustantiva')}><option value="sustantiva">Sustantiva</option><option value="procedimental">Procedimental</option></select></label>
              <label className="cmd-field">Mayoría (reglamento {doc.rules.version})
                <select value={voteMajority} onChange={(e) => setVoteMajority(e.target.value as MajorityKind)}><option value="simple">Simple</option><option value="dos-tercios">Dos tercios</option><option value="tres-cu">Tres cuartos</option><option value="unanimidad">Unanimidad</option></select>
              </label>
            </div>
            <p className="cmd-note" style={{ marginTop: '0.7rem' }}>Al abrir: electores = presentes de esta sesión, quórum {session.rollcall.filter((e) => e.status === 'presente' || e.status === 'presente-votando').length} presentes, abstenciones {doc.rules.abstentionsAllowed ? 'permitidas' : 'no permitidas'}. Un voto por representación.</p>
            <button type="button" className="cmd-btn" style={{ marginTop: '0.7rem' }} disabled={!voteObject.trim()} onClick={openVoteNow}>Abrir votación con estas reglas</button>
          </div>
        )}
        {openVote && canDirect && (
          <div className="cmd-enter" style={{ marginTop: '0.9rem' }}>
            <p><strong>{openVote.objectLabel}</strong> <span className="cmd-chip">Registrando votos</span></p>
            <p className="cmd-note">Revisar conteo: a favor {tallyVote(openVote).favor} · en contra {tallyVote(openVote).contra} · abstenciones {tallyVote(openVote).abstencion} · pendientes {tallyVote(openVote).pending} · necesarios {tallyVote(openVote).needed} a favor (mayoría {openVote.majority} sobre {openVote.denominator === 'sin-abstenciones' ? 'votos sin abstenciones' : 'presentes votantes'}).</p>
            {voteError && <p className="cmd-error" role="alert">{voteError}</p>}
            {!validateVoteConfirmation(openVote).ok && <p className="cmd-note" role="status">Aún no puede confirmarse: {validateVoteConfirmation(openVote).reasons.join(' ')}</p>}
            {openVote.electorRepIds.map((repId) => (
              <div key={repId} className="cmd-row" style={{ alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ flex: '1 1 140px' }}>{repName(repId)}</span>
                <span className="cmd-seg">
                  {(['favor', 'contra', 'abstencion'] as VoteChoice[]).filter((c) => c !== 'abstencion' || openVote.abstentionsAllowed).map((c) => (
                    <button key={c} type="button" aria-pressed={openVote.votes[repId] === c} disabled={c === 'abstencion' && session.rollcall.find((e) => e.repId === repId)?.status === 'presente-votando'} title={c === 'abstencion' && session.rollcall.find((e) => e.repId === repId)?.status === 'presente-votando' ? 'Presente y votando: no puede abstenerse' : ''} onClick={() => { const check = validateVoteCast(doc, openVote, repId, c); if (!check.ok) { setVoteError(check.reason ?? 'Voto no válido.'); return } setVoteError(''); mutate('registrar-voto', (d) => { const v = d.votes.find((x) => x.id === openVote.id); if (!v || v.status !== 'abierta') return; const prev = v.votes[repId]; v.votes[repId] = c; if (prev && prev !== c) d.audit.push({ id: uid('aud'), at: new Date().toISOString(), actor, action: 'voto-corregido', detail: `${v.objectLabel} · ${repName(repId)} (${prev} → ${c})` }) }) }}>{c === 'favor' ? 'A favor' : c === 'contra' ? 'En contra' : 'Abstención'}</button>
                  ))}
                </span>
              </div>
            ))}
            <button type="button" className="cmd-btn" style={{ marginTop: '0.7rem' }} disabled={!validateVoteConfirmation(openVote).ok} onClick={() => mutate('cerrar-votacion', (d) => { const v = d.votes.find((x) => x.id === openVote.id); if (!v) return; v.status = 'cerrada'; v.closedAt = new Date().toISOString(); v.result = tallyVote(v).result; applyVoteResultToProject(d, v) })}>Confirmar y guardar resultado</button>
          </div>
        )}
        <div className="cmd-list" style={{ marginTop: '0.9rem' }}>
          {[...doc.votes].slice().reverse().filter((v) => v.status !== 'abierta').slice(0, 5).map((v) => {
            const t = tallyVote(v)
            return (
              <div key={v.id} className="cmd-item">
                <strong>{v.objectLabel}</strong> <span className="cmd-chip">{v.status}{v.result ? ` · ${v.result}` : ''}</span>
                <span className="cmd-note"> {v.kind} · {t.favor} a favor · {t.contra} en contra · {t.abstencion} abstenciones</span>
                {v.status === 'cerrada' && canDirect && (
                  <div className="cmd-row" style={{ marginTop: '0.6rem' }}>
                    <label className="cmd-field">Motivo de anulación<input type="text" value={annulMotive[v.id] ?? ''} onChange={(e) => setAnnulMotive({ ...annulMotive, [v.id]: e.target.value })} placeholder="Requerido para anular" /></label>
                    <button type="button" className="cmd-btn cmd-btn--ghost" disabled={!(annulMotive[v.id] ?? '').trim()} onClick={() => mutate('anular-votacion', (d) => { const vot = d.votes.find((x) => x.id === v.id); if (vot) { vot.status = 'anulada'; vot.annulMotive = annulMotive[v.id] } })}>Anular con motivo</button>
                  </div>
                )}
                {v.status === 'anulada' && <p className="cmd-error">Anulada: {v.annulMotive}</p>}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

/* ════════════════ DOCUMENTOS ════════════════ */
function DocumentsTab({ doc, mutate, profile, actor, canDirect, canEvaluate, onVoteProject }: {
  doc: CommandDoc; mutate: Mutate; profile: Profile; actor: string; canDirect: boolean; canEvaluate: boolean
  onVoteProject: (object: string, versionId: string) => void
}) {
  const [docView, setDocView] = useState<'pp' | 'pr' | 'am'>('pp')
  const [showPPForm, setShowPPForm] = useState(false)
  const [showPRForm, setShowPRForm] = useState(false)
  const [showAMForm, setShowAMForm] = useState(false)
  const [actingRep, setActingRep] = useState('')
  const [ppTopic, setPpTopic] = useState('')
  const [ppAuthors, setPpAuthors] = useState<string[]>([])
  const [ppFile, setPpFile] = useState<File | null>(null)
  const [ppText, setPpText] = useState('')
  const [ppError, setPpError] = useState('')
  const [prTitle, setPrTitle] = useState('')
  const [prTopic, setPrTopic] = useState('')
  const [prBlock, setPrBlock] = useState('')
  const [prSponsors, setPrSponsors] = useState<string[]>([])
  const [prSignatories, setPrSignatories] = useState<string[]>([])
  const [prAuthors, setPrAuthors] = useState('')
  const [prText, setPrText] = useState('')
  const [amProject, setAmProject] = useState('')
  const [amClause, setAmClause] = useState('')
  const [amType, setAmType] = useState<'adicionar' | 'modificar' | 'eliminar'>('modificar')
  const [amBefore, setAmBefore] = useState('')
  const [amProposed, setAmProposed] = useState('')
  const [amJust, setAmJust] = useState('')
  const [amAuthorRep, setAmAuthorRep] = useState('')
  void profile
  const repName = (id: string) => doc.representations.find((r) => r.id === id)?.name ?? id
  const actingDelegates = doc.representations.find((r) => r.id === actingRep)?.delegates ?? []

  const submitPP = async () => {
    setPpError('')
    if (!actingRep || !ppTopic.trim()) { setPpError('Elige tu representación y el tópico.'); return }
    let dataUrl: string | null = null
    if (ppFile) {
      if (ppFile.size > 10 * 1024 * 1024) { setPpError('El archivo supera 10 MB.'); return }
      if (!/(pdf|docx)$/i.test(ppFile.name)) { setPpError('Solo se aceptan PDF o DOCX.'); return }
      dataUrl = await readFileDataUrl(ppFile)
    }
    mutate('enviar-position-paper', (d) => {
      let pp = d.positionPapers.find((p) => p.repId === actingRep && p.topic === ppTopic.trim())
      const version = { id: uid('ver'), label: '', fileName: ppFile?.name, mime: ppFile?.type, size: ppFile?.size, dataUrl, text: ppText.trim() || undefined, uploadedAt: new Date().toISOString(), uploadedBy: actor }
      if (!pp) { pp = { id: uid('pp'), repId: actingRep, authorPersonIds: ppAuthors, topic: ppTopic.trim(), versions: [], currentVersionId: '', status: 'entregado' }; d.positionPapers.push(pp) }
      version.label = `v${pp.versions.length + 1}`
      pp.versions.push(version); pp.currentVersionId = version.id; pp.status = 'entregado'; pp.authorPersonIds = ppAuthors
    })
    setPpFile(null); setPpText('')
  }

  const submitPR = () => {
    if (!prTitle.trim()) return
    mutate('crear-proyecto', (d) => {
      d.projects.push({
        id: uid('pr'), title: prTitle.trim(), topic: prTopic.trim() || d.activeTopic, blockId: prBlock || undefined,
        sponsorRepIds: prSponsors, signatoryRepIds: prSignatories, authors: prAuthors,
        versions: [{ id: uid('ver'), label: 'v1', text: prText.trim() || undefined, uploadedAt: new Date().toISOString(), uploadedBy: actor }],
        status: 'borrador', observations: [],
      })
    })
    setPrTitle(''); setPrText(''); setPrSponsors([]); setPrSignatories([])
  }

  return (
    <div className="cmd-grid">
      <div className="cmd-tabs" role="tablist" aria-label="Vistas de documentos" style={{ marginBottom: 0 }}>
        {([['pp', 'Papeles de posición'], ['pr', 'Proyectos de resolución'], ['am', 'Enmiendas']] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={docView === id} className="cmd-tab" onClick={() => setDocView(id)}>{label}</button>
        ))}
      </div>

      {docView === 'pp' && (
      <section className="cmd-card" id="cmd-pp" aria-label="Position papers" style={{ scrollMarginTop: 170 }}>
        <h3 className="cmd-h3">Position Papers</h3>
        <p className="cmd-note">Envío directo desde la aplicación con versiones: una nueva entrega no sobrescribe la anterior ni borra su evaluación. Vista previa de PDF integrada; DOCX con descarga (sin vista previa en esta versión local).</p>
        <button type="button" className="cmd-btn" style={{ marginTop: '0.9rem' }} onClick={() => setShowPPForm((v) => !v)}>{showPPForm ? 'Cerrar formulario de envío' : 'Enviar un PP'}</button>
        {showPPForm && (<>
        <div className="cmd-row" style={{ marginTop: '0.9rem' }}>
          <label className="cmd-field">Representación que envía
            <select value={actingRep} onChange={(e) => { setActingRep(e.target.value); setPpAuthors([]) }}>
              <option value="">— Elegir —</option>
              {doc.representations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label className="cmd-field">Tópico
            <select value={ppTopic} onChange={(e) => setPpTopic(e.target.value)}>
              <option value="">— Elegir —</option>
              {doc.agenda.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="cmd-field">Archivo (PDF/DOCX, máx. 10 MB)<input type="file" accept=".pdf,.docx" aria-label="Archivo del position paper" onChange={(e) => setPpFile(e.target.files?.[0] ?? null)} /></label>
        </div>
        {actingDelegates.length > 0 && (
          <fieldset style={{ border: '1px solid var(--cmd-line)', borderRadius: 10, padding: '0.8rem 1rem', marginTop: '0.8rem' }}>
            <legend style={{ fontWeight: 700, fontSize: '0.85rem' }}>Autores (personas)</legend>
            {actingDelegates.map((dd) => (
              <label key={dd.id} className="cmd-check" style={{ marginRight: '1rem' }}>
                <input type="checkbox" checked={ppAuthors.includes(dd.id)} onChange={(e) => setPpAuthors((prev) => e.target.checked ? [...prev, dd.id] : prev.filter((x) => x !== dd.id))} /> {dd.name}
              </label>
            ))}
          </fieldset>
        )}
        <label className="cmd-field" style={{ marginTop: '0.8rem' }}>O pegar el texto (si no adjuntas archivo)<textarea value={ppText} onChange={(e) => setPpText(e.target.value)} placeholder="Texto del position paper…" /></label>
        {ppError && <p className="cmd-error" role="alert">{ppError}</p>}
        <button type="button" className="cmd-btn" style={{ marginTop: '0.8rem' }} onClick={submitPP}>Enviar PP (nueva versión)</button>
        </>)}

        <div className="cmd-list" style={{ marginTop: '1.2rem' }}>
          {doc.positionPapers.map((pp) => {
            const ev = doc.ppEvaluations.find((e) => e.ppId === pp.id)
            const cur = pp.versions.find((v) => v.id === pp.currentVersionId)
            return (
              <div key={pp.id} className="cmd-item">
                <strong>{repName(pp.repId)}</strong> — {pp.topic} <span className="cmd-chip">{pp.status}</span>
                <span className="cmd-note"> · Versión actual: {cur?.label ?? '—'}{cur?.fileName ? ` (${cur.fileName})` : ''} · {pp.versions.length} versión(es)</span>
                {cur?.dataUrl && cur.mime?.includes('pdf') && <details style={{ marginTop: '0.5rem' }}><summary>Vista previa del PDF</summary><embed src={cur.dataUrl} type="application/pdf" width="100%" height="420" /></details>}
                {cur?.dataUrl && !cur.mime?.includes('pdf') && <p style={{ marginTop: '0.4rem' }}><a href={cur.dataUrl} download={cur.fileName ?? 'position-paper.docx'}>Descargar documento</a></p>}
                {cur?.text && <details style={{ marginTop: '0.4rem' }}><summary>Ver texto</summary><p className="cmd-note" style={{ whiteSpace: 'pre-wrap' }}>{cur.text}</p></details>}
                {canEvaluate && (
                  <div className="cmd-row" style={{ marginTop: '0.6rem' }}>
                    <label className="cmd-field">Estado
                      <select value={pp.status} onChange={(e) => mutate('estado-pp', (d) => { const p = d.positionPapers.find((x) => x.id === pp.id); if (p) p.status = e.target.value as typeof pp.status })}>
                        {(['pendiente', 'entregado', 'en-revision', 'correccion-solicitada', 'evaluado'] as const).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                  </div>
                )}
                {ev && <p className="cmd-note">Evaluación ({ev.versionId === pp.currentVersionId ? 'versión evaluada vigente' : 'versión anterior'}): total {ppTotal(ev) ?? 'pendiente'} / 20 · aporte {ppAporte(ev) !== null ? ppAporte(ev)!.toFixed(2) : '—'} / 10 · por {ev.evaluator}</p>}
                {canEvaluate && <PPEvalForm doc={doc} ppId={pp.id} mutate={mutate} actor={actor} />}
              </div>
            )
          })}
          {doc.positionPapers.length === 0 && <p className="cmd-note">Sin envíos todavía.</p>}
        </div>
      </section>
      )}

      {docView === 'pr' && (
      <section className="cmd-card" id="cmd-pr" aria-label="Proyectos de resolución" style={{ scrollMarginTop: 170 }}>
        <h3 className="cmd-h3">Proyectos de resolución</h3>
        <p className="cmd-note">Estados: borrador → enviado a mesa → en revisión de formato → devuelto / aprobado por formato → introducido → en debate → en votación. «Aprobado por formato» no significa aprobado por el comité.</p>
        <button type="button" className="cmd-btn" style={{ marginTop: '0.9rem' }} onClick={() => setShowPRForm((v) => !v)}>{showPRForm ? 'Cerrar formulario' : 'Crear proyecto'}</button>
        {showPRForm && (<>
        <div className="cmd-row" style={{ marginTop: '0.9rem' }}>
          <label className="cmd-field">Título<input type="text" value={prTitle} onChange={(e) => setPrTitle(e.target.value)} /></label>
          <label className="cmd-field">Tópico
            <select value={prTopic} onChange={(e) => setPrTopic(e.target.value)}><option value="">— Activo por defecto —</option>{doc.agenda.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          </label>
          <label className="cmd-field">Bloque<select value={prBlock} onChange={(e) => setPrBlock(e.target.value)}><option value="">Sin bloque</option>{doc.blocks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <label className="cmd-field">Autores / responsables<input type="text" value={prAuthors} onChange={(e) => setPrAuthors(e.target.value)} /></label>
        </div>
        <fieldset style={{ border: '1px solid var(--cmd-line)', borderRadius: 10, padding: '0.8rem 1rem', marginTop: '0.8rem' }}>
          <legend style={{ fontWeight: 700, fontSize: '0.85rem' }}>Patrocinadores</legend>
          {doc.representations.map((r) => <label key={r.id} className="cmd-check" style={{ marginRight: '1rem' }}><input type="checkbox" checked={prSponsors.includes(r.id)} onChange={(e) => setPrSponsors((p) => e.target.checked ? [...p, r.id] : p.filter((x) => x !== r.id))} /> {r.name}</label>)}
        </fieldset>
        <fieldset style={{ border: '1px solid var(--cmd-line)', borderRadius: 10, padding: '0.8rem 1rem', marginTop: '0.8rem' }}>
          <legend style={{ fontWeight: 700, fontSize: '0.85rem' }}>Firmantes</legend>
          {doc.representations.map((r) => <label key={r.id} className="cmd-check" style={{ marginRight: '1rem' }}><input type="checkbox" checked={prSignatories.includes(r.id)} onChange={(e) => setPrSignatories((p) => e.target.checked ? [...p, r.id] : p.filter((x) => x !== r.id))} /> {r.name}</label>)}
        </fieldset>
        <label className="cmd-field" style={{ marginTop: '0.8rem' }}>Contenido v1 (texto; el archivo se adjunta como versión)<textarea value={prText} onChange={(e) => setPrText(e.target.value)} placeholder="Texto del proyecto…" /></label>
        <button type="button" className="cmd-btn" style={{ marginTop: '0.8rem' }} disabled={!prTitle.trim()} onClick={submitPR}>Registrar proyecto (borrador)</button>
        </>)}

        <div className="cmd-list" style={{ marginTop: '1.2rem' }}>
          {doc.projects.map((pr) => (
            <div key={pr.id} className="cmd-item">
              <strong>{pr.title}</strong> <span className="cmd-chip">{pr.status}</span>
              {pr.officialVersionId && <span className="cmd-chip cmd-chip--gray">Versión oficial fijada</span>}
              <br /><span className="cmd-note">{pr.topic} · Patrocinadores: {pr.sponsorRepIds.map(repName).join(', ') || '—'} · Firmantes: {pr.signatoryRepIds.map(repName).join(', ') || '—'} · {pr.versions.length} versión(es)</span>
              {pr.versions.map((v) => (
                <p key={v.id} className="cmd-note" style={{ whiteSpace: 'pre-wrap' }}>{v.label}{pr.officialVersionId === v.id ? ' (oficial debatida)' : ''}: {v.text?.slice(0, 220) ?? v.fileName ?? 'Sin texto'}{v.text && v.text.length > 220 ? '…' : ''}</p>
              ))}
              {pr.observations.map((o, i) => <p key={i} className="cmd-note">Observación de mesa ({o.at.slice(0, 10)}): {o.text}</p>)}
              {canDirect && (
                <div className="cmd-row" style={{ marginTop: '0.6rem' }}>
                  <div className="cmd-field">Siguiente acción válida
                    <div className="cmd-row">
                      {PR_TRANSITIONS[pr.status].filter((t) => t !== 'aprobado-votacion' && t !== 'rechazado-votacion').map((t) => (
                        <button key={t} type="button" className="cmd-btn cmd-btn--small" onClick={() => mutate('transicion-pr', (d) => {
                          const x = d.projects.find((y) => y.id === pr.id); if (!x || !canTransitionPR(x.status, t)) return
                          const from = x.status; x.status = t
                          if (t === 'introducido' && !x.officialVersionId) x.officialVersionId = x.versions[x.versions.length - 1]?.id
                          x.observations.push({ at: new Date().toISOString(), by: actor, text: `${from} → ${t}` })
                        })}>
                          {({ enviado: 'Enviar a mesa', 'en-revision-formato': 'Iniciar revisión de formato', 'devuelto-correccion': 'Solicitar correcciones', 'aprobado-formato': 'Aprobar formato', introducido: 'Tramitar introducción (fija versión oficial)', 'en-debate': 'Pasar a debate', 'en-votacion': 'Pasar a votación', retirado: 'Retirar proyecto' } as Partial<Record<PRStatus, string>>)[t] ?? t}
                        </button>
                      ))}
                      {pr.status === 'en-votacion' && <span className="cmd-note">La adopción o el rechazo se registran al confirmar la votación vinculada a la versión oficial.</span>}
                      {(pr.status === 'en-debate' || pr.status === 'en-votacion') && pr.officialVersionId && (
                        <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => onVoteProject(`Aprobar «${pr.title}» (${pr.versions.find((v) => v.id === pr.officialVersionId)?.label ?? 'versión oficial'})`, pr.officialVersionId!)}>
                          Preparar votación de esta versión
                        </button>
                      )}
                      {PR_TRANSITIONS[pr.status].length === 0 && <span className="cmd-note">Sin acciones siguientes: este proyecto ya tiene resultado registrado.</span>}
                    </div>
                  </div>
                  <label className="cmd-field">Observación de mesa<input type="text" id={`probs-${pr.id}`} placeholder="Pedir corrección, formato, etc." /></label>
                  <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => { const inp = document.getElementById(`probs-${pr.id}`) as HTMLInputElement | null; if (inp?.value.trim()) mutate('observacion-pr', (d) => { const x = d.projects.find((y) => y.id === pr.id); if (x) x.observations.push({ at: new Date().toISOString(), by: actor, text: inp.value.trim() }) }) }}>Agregar observación</button>
                </div>
              )}
            </div>
          ))}
          {doc.projects.length === 0 && <p className="cmd-note">Sin proyectos registrados.</p>}
        </div>
      </section>
      )}

      {docView === 'am' && (
      <section className="cmd-card" id="cmd-am" aria-label="Enmiendas" style={{ scrollMarginTop: 170 }}>
        <h3 className="cmd-h3">Enmiendas</h3>
        <p className="cmd-note">Una enmienda aprobada genera una nueva versión del proyecto; no se aplica antes de completar su procedimiento.</p>
        <button type="button" className="cmd-btn" style={{ marginTop: '0.9rem' }} onClick={() => setShowAMForm((v) => !v)}>{showAMForm ? 'Cerrar formulario' : 'Nueva enmienda'}</button>
        {showAMForm && (<>
        <div className="cmd-row" style={{ marginTop: '0.9rem' }}>
          <label className="cmd-field">Proyecto<select value={amProject} onChange={(e) => setAmProject(e.target.value)}><option value="">— Elegir —</option>{doc.projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
          <label className="cmd-field">Autor<select value={amAuthorRep} onChange={(e) => setAmAuthorRep(e.target.value)}><option value="">— Elegir —</option>{doc.representations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
          <label className="cmd-field">Tipo<select value={amType} onChange={(e) => setAmType(e.target.value as 'adicionar' | 'modificar' | 'eliminar')}><option value="adicionar">Adicionar</option><option value="modificar">Modificar</option><option value="eliminar">Eliminar</option></select></label>
          <label className="cmd-field">Cláusula<input type="text" value={amClause} onChange={(e) => setAmClause(e.target.value)} placeholder="Ej.: cláusula operativa 2" /></label>
        </div>
        <div className="cmd-row" style={{ marginTop: '0.7rem' }}>
          <label className="cmd-field">Texto anterior<textarea value={amBefore} onChange={(e) => setAmBefore(e.target.value)} /></label>
          <label className="cmd-field">Texto propuesto<textarea value={amProposed} onChange={(e) => setAmProposed(e.target.value)} /></label>
          <label className="cmd-field">Justificación<textarea value={amJust} onChange={(e) => setAmJust(e.target.value)} /></label>
        </div>
        <button type="button" className="cmd-btn" style={{ marginTop: '0.8rem' }} disabled={!amProject || !amAuthorRep} onClick={() => mutate('presentar-enmienda', (d) => {
          const pr = d.projects.find((x) => x.id === amProject); if (!pr) return
          d.amendments.push({ id: uid('amn'), projectId: amProject, baseVersionId: pr.officialVersionId ?? pr.versions[pr.versions.length - 1]?.id ?? '', authorRepId: amAuthorRep, sponsors: '', clause: amClause, type: amType, beforeText: amBefore, proposedText: amProposed, justification: amJust, admissible: null, status: 'presentada' })
        })}>Presentar enmienda</button>
        </>)}
        <div className="cmd-list" style={{ marginTop: '1rem' }}>
          {doc.amendments.map((am) => {
            const pr = doc.projects.find((p) => p.id === am.projectId)
            return (
              <div key={am.id} className="cmd-item">
                <strong>{am.type} · {am.clause || 'Sin cláusula'}</strong> sobre «{pr?.title ?? '—'}» <span className="cmd-chip">{am.status}</span>
                <br /><span className="cmd-note">Autor: {repName(am.authorRepId)} · Admisible: {am.admissible === null ? 'por definir' : am.admissible ? 'sí' : 'no'}</span>
                <p className="cmd-note" style={{ whiteSpace: 'pre-wrap' }}>Propuesto: {am.proposedText}</p>
                {canDirect && am.status === 'presentada' && (
                  <div className="cmd-row">
                    <button type="button" className="cmd-btn cmd-btn--small" onClick={() => mutate('aprobar-enmienda', (d) => {
                      const a = d.amendments.find((x) => x.id === am.id); const p = d.projects.find((x) => x.id === am.projectId); if (!a || !p) return
                      a.admissible = true; a.status = 'aprobada'
                      const v = { id: uid('ver'), label: `v${p.versions.length + 1} (enmienda ${a.clause})`, text: a.proposedText, uploadedAt: new Date().toISOString(), uploadedBy: actor }
                      p.versions.push(v); a.resultVersionId = v.id; p.officialVersionId = v.id
                    })}>Aprobar y generar nueva versión</button>
                    <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => mutate('rechazar-enmienda', (d) => { const a = d.amendments.find((x) => x.id === am.id); if (a) { a.status = 'rechazada'; a.admissible = false } })}>Rechazar</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
      )}
    </div>
  )
}

function PPEvalForm({ doc, ppId, mutate, actor }: { doc: CommandDoc; ppId: string; mutate: Mutate; actor: string }) {
  const pp = doc.positionPapers.find((p) => p.id === ppId)
  const existing = doc.ppEvaluations.find((e) => e.ppId === ppId)
  const [vals, setVals] = useState<[number | null, number | null, number | null, number | null, number | null]>([
    existing?.investigacion ?? null, existing?.redaccion ?? null, existing?.estructura ?? null, existing?.lenguaje ?? null, existing?.soluciones ?? null,
  ])
  const [obs, setObs] = useState(existing?.observations ?? '')
  const [err, setErr] = useState('')
  const maxs = [4, 4, 3, 4, 5]
  const labels = ['Investigación y uso de fuentes', 'Redacción', 'Estructura', 'Lenguaje diplomático', 'Soluciones']
  const previewEv = { ppId, versionId: pp?.currentVersionId ?? '', investigacion: vals[0], redaccion: vals[1], estructura: vals[2], lenguaje: vals[3], soluciones: vals[4], evaluator: actor, observations: obs, at: '' }
  return (
    <fieldset style={{ border: '1px solid var(--cmd-line)', borderRadius: 10, padding: '0.9rem 1rem', marginTop: '0.8rem' }}>
      <legend style={{ fontWeight: 700, fontSize: '0.85rem' }}>Evaluar PP (rúbrica SoPeD, sobre {pp?.versions.find((v) => v.id === pp.currentVersionId)?.label ?? '—'})</legend>
      <div className="cmd-row">
        {labels.map((l, i) => (
          <NumField key={l} label={l} max={maxs[i]} value={vals[i]} onChange={(v) => { const next = [...vals] as typeof vals; next[i] = v; setVals(next) }} />
        ))}
      </div>
      <label className="cmd-field" style={{ marginTop: '0.7rem' }}>Observaciones<input type="text" value={obs} onChange={(e) => setObs(e.target.value)} /></label>
      <p className="cmd-note" style={{ marginTop: '0.5rem' }}>Total: {ppTotal(previewEv) ?? 'pendiente'} / 20 · Aporte final: {ppAporte(previewEv) !== null ? ppAporte(previewEv)!.toFixed(2) : 'pendiente'} / 10</p>
      {err && <p className="cmd-error" role="alert">{err}</p>}
      <button type="button" className="cmd-btn cmd-btn--small" style={{ marginTop: '0.5rem' }} onClick={() => {
        if (vals.some((v, i) => v === null || !inRange(v, 0, maxs[i]))) { setErr('Completa los cinco criterios dentro de rango; vacío = pendiente, no cero.'); return }
        setErr('')
        mutate('evaluar-pp', (d) => {
          const p = d.positionPapers.find((x) => x.id === ppId); if (!p) return
          const ev = { ppId, versionId: p.currentVersionId, investigacion: vals[0], redaccion: vals[1], estructura: vals[2], lenguaje: vals[3], soluciones: vals[4], evaluator: actor, observations: obs, at: new Date().toISOString() }
          const ix = d.ppEvaluations.findIndex((e) => e.ppId === ppId)
          if (ix >= 0) d.ppEvaluations[ix] = ev; else d.ppEvaluations.push(ev)
          p.status = 'evaluado'
        })
      }}>Guardar evaluación del PP</button>
    </fieldset>
  )
}

/* ════════════════ EVALUACIÓN ════════════════ */
function EvaluationTab({ doc, mutate, units, consolidations, canEvaluate, actor, sessionId }: {
  doc: CommandDoc; mutate: Mutate
  units: ReturnType<typeof evaluationUnits>; consolidations: ReturnType<typeof consolidate>
  canEvaluate: boolean; actor: string; sessionId: string
}) {
  const [unitId, setUnitId] = useState('')
  const [opVals, setOpVals] = useState<[number | null, number | null, number | null]>([null, null, null])
  const [opProject, setOpProject] = useState('')
  const [opNotes, setOpNotes] = useState('')
  const [prProjectId, setPrProjectId] = useState('')
  const [prVals, setPrVals] = useState<[number | null, number | null, number | null, number | null]>([null, null, null, null])
  const [prEvidence, setPrEvidence] = useState('')
  const [evalDay, setEvalDay] = useState(doc.calendar[0]?.day ?? 1)
  const [dayVals, setDayVals] = useState<[number | null, number | null, number | null, number | null, number | null, number | null]>([null, null, null, null, null, null])
  const [diplo, setDiplo] = useState<number | null>(null)
  const [diploObs, setDiploObs] = useState('')
  const [err, setErr] = useState('')
  const [evalView, setEvalView] = useState<'rubrica' | 'consolidado'>('rubrica')
  const selUnit = units.find((u) => u.unitId === unitId) ?? units[0]
  const repOfUnit = (id: string) => doc.representations.find((r) => r.id === id)

  useEffect(() => {
    if (!selUnit) return
    const op = doc.openingEvaluations.find((e) => e.unitId === selUnit.unitId && e.sessionId === sessionId)
    setOpVals([op?.solucion ?? null, op?.oratoria ?? null, op?.innovacion ?? null])
    setOpProject(op?.projectName ?? ''); setOpNotes(op?.annotations ?? '')
    const dy = doc.dailyEvaluations.find((e) => e.unitId === selUnit.unitId && e.day === evalDay)
    setDayVals([dy?.caracterizacion ?? null, dy?.oratoria ?? null, dy?.negociacion ?? null, dy?.mociones ?? null, dy?.participacion ?? null, dy?.updates ?? null])
    setDiplo(dy?.diplomacia ?? null); setDiploObs(dy?.diplomaciaObs ?? '')
    const prEv = [...doc.prEvaluations].reverse().find((e) => e.unitId === selUnit.unitId)
    if (prEv) { setPrProjectId(prEv.projectId); setPrVals([prEv.exposicion, prEv.responde, prEv.pregunta, prEv.drafting]); setPrEvidence(prEv.draftingEvidence) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selUnit?.unitId, sessionId, evalDay])

  const saveOpening = () => {
    if (!selUnit) return
    const maxs = [3, 3, 2]
    if (opVals.some((v, i) => v === null || !inRange(v, 0, maxs[i]))) { setErr('Opening speech: completa los tres criterios en rango (vacío = pendiente).'); return }
    setErr('')
    mutate('evaluar-opening', (d) => {
      const ev = { unitId: selUnit.unitId, repId: selUnit.repId, sessionId, category: repOfUnit(selUnit.repId)?.category ?? '', projectName: opProject, solucion: opVals[0], oratoria: opVals[1], innovacion: opVals[2], annotations: opNotes, evaluator: actor, at: new Date().toISOString() }
      const ix = d.openingEvaluations.findIndex((e) => e.unitId === selUnit.unitId && e.sessionId === sessionId)
      if (ix >= 0) d.openingEvaluations[ix] = ev; else d.openingEvaluations.push(ev)
    })
  }
  const savePR = () => {
    if (!selUnit) return
    const maxs = [4, 3, 2, 1]
    if (prVals.some((v, i) => v === null || !inRange(v, 0, maxs[i]))) { setErr('Sobre PR: completa los cuatro criterios en rango.'); return }
    if ((prVals[3] ?? 0) > 0 && !prEvidence.trim()) { setErr('El punto de drafting requiere evidencia escrita validada por la mesa.'); return }
    setErr('')
    mutate('evaluar-pr', (d) => {
      d.prEvaluations.push({ id: uid('pev'), projectId: prProjectId, unitId: selUnit.unitId, repId: selUnit.repId, exposicion: prVals[0], responde: prVals[1], pregunta: prVals[2], drafting: prVals[3], draftingEvidence: prEvidence, evaluator: actor, at: new Date().toISOString() })
    })
  }
  const saveDaily = () => {
    if (!selUnit) return
    if (dayVals.some((v) => v === null || !inRange(v, 0, 5))) { setErr('Desempeño diario: completa los seis criterios del día en rango (0–5).'); return }
    if (diplo !== null && !inRange(diplo, 0, 10)) { setErr('Diplomacia fuera de rango (0–10).'); return }
    setErr('')
    mutate('evaluar-dia', (d) => {
      const ev = { unitId: selUnit.unitId, day: evalDay, caracterizacion: dayVals[0], oratoria: dayVals[1], negociacion: dayVals[2], mociones: dayVals[3], participacion: dayVals[4], updates: dayVals[5], diplomacia: diplo, diplomaciaObs: diploObs, evaluator: actor, at: new Date().toISOString() }
      const ix = d.dailyEvaluations.findIndex((e) => e.unitId === selUnit.unitId && e.day === evalDay)
      if (ix >= 0) d.dailyEvaluations[ix] = ev; else d.dailyEvaluations.push(ev)
    })
  }

  if (!canEvaluate) return <p className="cmd-card cmd-note" role="note">Este perfil no puede calificar. Cambia a «Evaluador asignado» o a la mesa del comité.</p>
  if (units.length === 0) return <p className="cmd-card cmd-note">Primero asigna delegados en Registro → Configuración y delegados.</p>

  return (
    <div className="cmd-grid">
      {hasDoubleDelegation(doc) && (
        <p className="cmd-card cmd-card--soft cmd-note" role="note">
          Hay dobles delegaciones. Unidad de evaluación configurada: <strong>{doc.evaluationUnit === 'persona' ? 'por persona' : 'por representación'}</strong>{doc.evaluationUnit === 'persona' ? ' — las notas no se copian automáticamente entre compañeros de representación.' : ' — cada representación se evalúa como una unidad.'}
        </p>
      )}
      <section className="cmd-card" aria-label="Unidad a evaluar">
        <div className="cmd-row">
          <label className="cmd-field">Delegado / unidad
            <select value={selUnit?.unitId ?? ''} onChange={(e) => setUnitId(e.target.value)}>
              {units.map((u) => <option key={u.unitId} value={u.unitId}>{u.label}</option>)}
            </select>
          </label>
          <span className="cmd-note">Categoría: <strong>{selUnit ? repOfUnit(selUnit.repId)?.category ?? '—' : '—'}</strong> · Rúbrica {doc.rubricVersion} · Máximo base: {maxBase(doc)} (fórmula sobre {doc.calendar.length} día(s))</span>
        </div>
        {err && <p className="cmd-error" role="alert" style={{ marginTop: '0.7rem' }}>{err}</p>}
      </section>

      <div className="cmd-tabs" role="tablist" aria-label="Vistas de evaluación" style={{ marginBottom: 0 }}>
        <button type="button" role="tab" aria-selected={evalView === 'rubrica'} className="cmd-tab" onClick={() => setEvalView('rubrica')}>Rúbrica de la unidad</button>
        <button type="button" role="tab" aria-selected={evalView === 'consolidado'} className="cmd-tab" onClick={() => setEvalView('consolidado')}>Consolidado</button>
      </div>
      {evalView === 'rubrica' && (<>
      <div className="cmd-grid cmd-grid--2">
        <section className="cmd-card" aria-label="Opening speech">
          <h3 className="cmd-h3">Opening speech</h3>
          <div className="cmd-row">
            <NumField label="Explicación de solución" max={3} value={opVals[0]} onChange={(v) => setOpVals([v, opVals[1], opVals[2]])} />
            <NumField label="Oratoria" max={3} value={opVals[1]} onChange={(v) => setOpVals([opVals[0], v, opVals[2]])} />
            <NumField label="Innovación" max={2} value={opVals[2]} onChange={(v) => setOpVals([opVals[0], opVals[1], v])} />
            <label className="cmd-field">Proyecto / propuesta<input type="text" value={opProject} onChange={(e) => setOpProject(e.target.value)} /></label>
          </div>
          <label className="cmd-field" style={{ marginTop: '0.7rem' }}>Anotaciones<input type="text" value={opNotes} onChange={(e) => setOpNotes(e.target.value)} /></label>
          <p className="cmd-note" style={{ marginTop: '0.5rem' }}>Suma: {openingTotal({ solucion: opVals[0], oratoria: opVals[1], innovacion: opVals[2] } as never) ?? 'pendiente'} / 8 · Aporte: {openingAporte({ solucion: opVals[0], oratoria: opVals[1], innovacion: opVals[2] } as never) !== null ? openingAporte({ solucion: opVals[0], oratoria: opVals[1], innovacion: opVals[2] } as never)!.toFixed(2) : 'pendiente'} / 5 (sesión actual)</p>
          <button type="button" className="cmd-btn" style={{ marginTop: '0.6rem' }} onClick={saveOpening}>Guardar opening speech</button>
        </section>

        <section className="cmd-card" aria-label="Evaluación sobre proyecto de resolución">
          <h3 className="cmd-h3">Sobre el proyecto de resolución</h3>
          <div className="cmd-row">
            <label className="cmd-field" style={{ flex: '2 1 220px' }}>Proyecto que expuso
              <select value={prProjectId} onChange={(e) => setPrProjectId(e.target.value)}>
                <option value="">— Elegir proyecto —</option>
                {doc.projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </label>
          </div>
          <div className="cmd-row" style={{ marginTop: '0.7rem' }}>
            <NumField label="Exposición (criterio de mesa)" max={4} value={prVals[0]} onChange={(v) => setPrVals([v, prVals[1], prVals[2], prVals[3]])} />
            <NumField label="Responde preguntas" max={3} value={prVals[1]} onChange={(v) => setPrVals([prVals[0], v, prVals[2], prVals[3]])} />
            <NumField label="Pregunta a otro bloque" max={2} value={prVals[2]} onChange={(v) => setPrVals([prVals[0], prVals[1], v, prVals[3]])} />
            <NumField label="Envía documento / drafting" max={1} value={prVals[3]} onChange={(v) => setPrVals([prVals[0], prVals[1], prVals[2], v])} hint="Requiere evidencia abajo" />
          </div>
          <label className="cmd-field" style={{ marginTop: '0.7rem' }}>Evidencia de drafting (obligatoria si otorga el punto)<input type="text" value={prEvidence} onChange={(e) => setPrEvidence(e.target.value)} placeholder="Ej.: salió a drafting con autorización, 10:15–10:40" /></label>
          <p className="cmd-note" style={{ marginTop: '0.5rem' }}>Total: {prTotal({ exposicion: prVals[0], responde: prVals[1], pregunta: prVals[2], drafting: prVals[3], draftingEvidence: prEvidence } as never) ?? 'pendiente'} / 10</p>
          <button type="button" className="cmd-btn" style={{ marginTop: '0.6rem' }} disabled={!prProjectId} onClick={savePR}>Guardar evaluación sobre PR</button>
        </section>
      </div>

      <section className="cmd-card" aria-label="Desempeño diario y diplomacia">
        <h3 className="cmd-h3">Desempeño diario y diplomacia</h3>
        <label className="cmd-field" style={{ maxWidth: 220, marginBottom: '0.9rem' }}>Día
          <select value={evalDay} onChange={(e) => setEvalDay(Number(e.target.value))}>
            {doc.calendar.map((c) => <option key={c.day} value={c.day}>Día {c.day}</option>)}
          </select>
        </label>
        <div className="cmd-row">
          <NumField label="Caracterización" max={5} value={dayVals[0]} onChange={(v) => setDayVals([v, dayVals[1], dayVals[2], dayVals[3], dayVals[4], dayVals[5]])} />
          <NumField label="Oratoria" max={5} value={dayVals[1]} onChange={(v) => setDayVals([dayVals[0], v, dayVals[2], dayVals[3], dayVals[4], dayVals[5]])} />
          <NumField label="Negociación y liderazgo" max={5} value={dayVals[2]} onChange={(v) => setDayVals([dayVals[0], dayVals[1], v, dayVals[3], dayVals[4], dayVals[5]])} />
          <NumField label="Mociones" max={5} value={dayVals[3]} onChange={(v) => setDayVals([dayVals[0], dayVals[1], dayVals[2], v, dayVals[4], dayVals[5]])} hint="Pertinencia y corrección procedimental, no cantidad ni aprobación." />
          <NumField label="Participación" max={5} value={dayVals[4]} onChange={(v) => setDayVals([dayVals[0], dayVals[1], dayVals[2], dayVals[3], v, dayVals[5]])} hint="Aportes relevantes, escucha y contribución colectiva, no número de discursos." />
          <NumField label="Updates" max={5} value={dayVals[5]} onChange={(v) => setDayVals([dayVals[0], dayVals[1], dayVals[2], dayVals[3], dayVals[4], v])} />
          <NumField label="Diplomacia del día" max={10} value={diplo} onChange={setDiplo} hint="Aporte final: promedio de los días (máx. 10)." />
        </div>
        <label className="cmd-field" style={{ marginTop: '0.7rem' }}>Observaciones de diplomacia (trato, escucha, colaboración, coherencia)<input type="text" value={diploObs} onChange={(e) => setDiploObs(e.target.value)} /></label>
        <p className="cmd-note" style={{ marginTop: '0.5rem' }}>Subtotal del día: {dailySubtotal({ caracterizacion: dayVals[0], oratoria: dayVals[1], negociacion: dayVals[2], mociones: dayVals[3], participacion: dayVals[4], updates: dayVals[5] } as never) ?? 'pendiente'} / 30 · Vacío = pendiente, distinto de cero.</p>
        <button type="button" className="cmd-btn" style={{ marginTop: '0.6rem' }} onClick={saveDaily}>Guardar día {evalDay}</button>
      </section>

      </>)}
      {evalView === 'consolidado' && (
      <section className="cmd-card" aria-label="Consolidado final">
        <h3 className="cmd-h3">Consolidado final</h3>
        <p className="cmd-note">Máximo base {maxBase(doc)} = PP 10 + Opening 5 + PR 10 + Diario {30 * doc.calendar.length} + Diplomacia 10. Sobre 100 = base ÷ {maxBase(doc)} × 100. Sin resultado definitivo mientras falten evaluaciones requeridas. Clasificación provisional por comité/categoría; sin premios automáticos.</p>
        <div className="cmd-tablewrap" style={{ marginTop: '0.9rem' }}>
          <table className="cmd-table">
            <thead><tr><th>Delegado / unidad</th><th>PP /10</th><th>Opening /5</th><th>PR /10</th><th>Diario /{30 * doc.calendar.length}</th><th>Diplomacia /10</th><th>Base /{maxBase(doc)}</th><th>/100</th><th>/20</th><th>Estado</th></tr></thead>
            <tbody>
              {consolidations.map((c) => (
                <tr key={c.unitId}>
                  <td><strong>{c.label}</strong></td>
                  <td>{c.pp !== null ? c.pp.toFixed(2) : '—'}</td><td>{c.opening !== null ? c.opening.toFixed(2) : '—'}</td>
                  <td>{c.pr !== null ? c.pr.toFixed(2) : '—'}</td><td>{c.dailyTotal !== null ? c.dailyTotal : '—'}</td>
                  <td>{c.diplomacia !== null ? c.diplomacia.toFixed(2) : '—'}</td>
                  <td><strong>{c.base !== null ? c.base.toFixed(2) : '—'}</strong></td>
                  <td>{c.sobre100 !== null ? c.sobre100.toFixed(2) : '—'}</td>
                  <td>{c.sobre20 !== null ? c.sobre20.toFixed(2) : '—'}</td>
                  <td>{c.pending ? <span className="cmd-chip">Provisional · falta {c.pendingItems.join(', ')}</span> : <span className="cmd-chip">Completo</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}
    </div>
  )
}

/* ════════════════ REGISTRO: CONFIGURACIÓN Y DELEGADOS ════════════════ */
function DelegatesTab({ doc, mutate, canDirect, actor }: { doc: CommandDoc; mutate: Mutate; canDirect: boolean; actor: string }) {
  const [repNameIn, setRepNameIn] = useState('')
  const [repInst, setRepInst] = useState('')
  const [repCat, setRepCat] = useState<'escolar' | 'universitaria' | 'otra'>('escolar')
  const [perRep, setPerRep] = useState('')
  const [perName, setPerName] = useState('')
  const [perEmail, setPerEmail] = useState('')
  const [perVoting, setPerVoting] = useState(true)
  const [topic, setTopic] = useState('')
  const [confirmCloseCommittee, setConfirmCloseCommittee] = useState(false)
  const repNameOf = (id: string) => doc.representations.find((r) => r.id === id)?.name ?? id

  return (
    <section className="cmd-card" aria-label="Configuración y delegados">
      <h3 className="cmd-h3">Configuración y delegados (administración)</h3>
      <div className="cmd-grid cmd-grid--2" style={{ marginTop: '0.8rem' }}>
        <div>
          <h4 className="cmd-h3">Reglamento del comité (versión {doc.rules.version})</h4>
          <p className="cmd-note">Las reglas se fijan por votación al abrirse: cambiarlas aquí no altera votaciones ya iniciadas.</p>
          {canDirect ? (
            <div className="cmd-grid" style={{ marginTop: '0.8rem' }}>
              <div className="cmd-row">
                <label className="cmd-field">Quórum (%)<input type="number" min={1} max={100} value={doc.rules.quorumPercent} onChange={(e) => mutate('config-quorum', (d) => { d.rules.quorumPercent = Number(e.target.value) || 50 })} /></label>
                <label className="cmd-field">Base del quórum
                  <select value={doc.rules.quorumBase} onChange={(e) => mutate('config-quorum-base', (d) => { d.rules.quorumBase = e.target.value as 'total' | 'habilitados' })}>
                    <option value="total">Total de representaciones</option><option value="habilitados">Solo habilitadas para votar</option>
                  </select>
                </label>
                <label className="cmd-field">Mayoría por defecto
                  <select value={doc.rules.majorityDefault} onChange={(e) => mutate('config-mayoria', (d) => { d.rules.majorityDefault = e.target.value as MajorityKind })}>
                    <option value="simple">Simple</option><option value="dos-tercios">Dos tercios</option><option value="tres-cu">Tres cuartos</option><option value="unanimidad">Unanimidad</option>
                  </select>
                </label>
              </div>
              <div className="cmd-row">
                <label className="cmd-field">Discurso (seg.)<input type="number" min={10} value={doc.rules.speechSeconds} onChange={(e) => mutate('config-tiempos', (d) => { d.rules.speechSeconds = Number(e.target.value) || 120 })} /></label>
                <label className="cmd-field">Caucus moderado (seg.)<input type="number" min={10} value={doc.rules.moderatedCaucusSeconds} onChange={(e) => mutate('config-tiempos', (d) => { d.rules.moderatedCaucusSeconds = Number(e.target.value) || 60 })} /></label>
                <label className="cmd-field">Caucus no moderado (min.)<input type="number" min={1} value={doc.rules.unmoderatedCaucusMinutes} onChange={(e) => mutate('config-tiempos', (d) => { d.rules.unmoderatedCaucusMinutes = Number(e.target.value) || 10 })} /></label>
              </div>
              <label className="cmd-check"><input type="checkbox" checked={doc.rules.abstentionsAllowed} onChange={(e) => mutate('config-abstenciones', (d) => { d.rules.abstentionsAllowed = e.target.checked })} /> Permitir abstenciones</label>
              <label className="cmd-field">Reglas especiales del comité (veto, enmiendas, procedimiento de resoluciones…)
                <textarea defaultValue={doc.rules.specialRules} key={doc.rules.version} onBlur={(e) => mutate('config-especiales', (d) => { d.rules.specialRules = e.target.value })} />
              </label>
              <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => mutate('nueva-version-reglas', (d) => { const n = Number(String(d.rules.version).replace(/\D/g, '')) || 1; d.rules.version = `v${n + 1}` })}>Registrar nueva versión de reglas</button>
            </div>
          ) : <p className="cmd-note">Solo administración o mesa pueden modificar el reglamento.</p>}
        </div>

        <div>
          <h4 className="cmd-h3">Calendario y agenda</h4>
          {canDirect && (
            <div className="cmd-grid" style={{ marginTop: '0.8rem' }}>
              {doc.calendar.map((c) => (
                <label key={c.day} className="cmd-field" style={{ maxWidth: 220 }}>Sesiones del Día {c.day}
                  <input type="number" min={0} max={8} defaultValue={c.sessions} key={`${c.day}-${c.sessions}`} onBlur={(e) => {
                    const n = Math.max(0, Number(e.target.value) || 0)
                    mutate('ajustar-calendario', (d) => {
                      d.calendar = d.calendar.map((x) => x.day === c.day ? { ...x, sessions: n } : x)
                      const rebuilt = buildSessions(d.calendar, d.representations)
                      d.sessions = rebuilt.map((ns) => d.sessions.find((o) => o.id === ns.id) ?? ns)
                    })
                  }} />
                </label>
              ))}
              <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => mutate('agregar-dia', (d) => { const nd = (d.calendar[d.calendar.length - 1]?.day ?? 0) + 1; d.calendar.push({ day: nd, sessions: 2 }); const rebuilt = buildSessions(d.calendar, d.representations); d.sessions = rebuilt.map((ns) => d.sessions.find((o) => o.id === ns.id) ?? ns) })}>Agregar día</button>
            </div>
          )}
          <h4 className="cmd-h3" style={{ marginTop: '1.2rem' }}>Agenda / tópicos</h4>
          <div className="cmd-list">
            {doc.agenda.map((t) => <div key={t} className="cmd-item cmd-row" style={{ alignItems: 'center' }}><span style={{ flex: '1 1 200px' }}>{t}</span>{canDirect && <button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => mutate('quitar-topico', (d) => { d.agenda = d.agenda.filter((x) => x !== t); if (d.activeTopic === t) d.activeTopic = '' })}>Quitar</button>}</div>)}
          </div>
          {canDirect && (
            <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
              <label className="cmd-field">Nuevo tópico<input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
              <button type="button" className="cmd-btn" disabled={!topic.trim()} onClick={() => mutate('agregar-topico', (d) => { if (topic.trim() && !d.agenda.includes(topic.trim())) d.agenda.push(topic.trim()) })}>Agregar tópico</button>
            </div>
          )}
          <label className="cmd-field" style={{ marginTop: '1.2rem' }}>Unidad de evaluación (dobles delegaciones)
            <select value={doc.evaluationUnit} disabled={!canDirect} onChange={(e) => mutate('unidad-evaluacion', (d) => { d.evaluationUnit = e.target.value as 'persona' | 'representacion' })}>
              <option value="persona">Por persona</option><option value="representacion">Por representación</option>
            </select>
          </label>
          {hasDoubleDelegation(doc) && <p className="cmd-note">Hay dobles delegaciones: define qué se califica por persona y qué por representación antes de evaluar.</p>}
        </div>
      </div>

      <h4 className="cmd-h3" style={{ marginTop: '1.6rem' }}>Representaciones y delegados</h4>
      <p className="cmd-note">Persona, institución de origen, representación, comité(asignación aquí), categoría y vigencia se conservan separados. Una representación tiene <strong>un</strong> voto aunque tenga dos delegados.</p>
      <div className="cmd-tablewrap" style={{ marginTop: '1rem' }}>
        <table className="cmd-table">
          <thead><tr><th>Representación</th><th>Institución</th><th>Categoría</th><th>Delegados</th>{canDirect && <th>Acciones</th>}</tr></thead>
          <tbody>
            {doc.representations.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.name}</strong></td><td>{r.institution}</td><td>{r.category}</td>
                <td>{r.delegates.length ? r.delegates.map((d) => `${d.name}${d.votingEnabled ? ' (votando)' : ' (sin voto)'}`).join(' · ') : '—'}</td>
                {canDirect && <td><button type="button" className="cmd-btn cmd-btn--ghost cmd-btn--small" onClick={() => { if (window.confirm(`¿Quitar la representación ${r.name}? Verifica el respaldo antes.`)) mutate('quitar-representacion', (d) => { d.representations = d.representations.filter((x) => x.id !== r.id) }) }}>Quitar</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {canDirect && (
        <div className="cmd-grid cmd-grid--2" style={{ marginTop: '1.2rem' }}>
          <div>
            <h4 className="cmd-h3">Nueva representación</h4>
            <div className="cmd-row">
              <label className="cmd-field">País / actor<input type="text" value={repNameIn} onChange={(e) => setRepNameIn(e.target.value)} /></label>
              <label className="cmd-field">Institución<input type="text" value={repInst} onChange={(e) => setRepInst(e.target.value)} /></label>
              <label className="cmd-field">Categoría<select value={repCat} onChange={(e) => setRepCat(e.target.value as 'escolar' | 'universitaria' | 'otra')}><option value="escolar">Escolar</option><option value="universitaria">Universitaria</option><option value="otra">Otra</option></select></label>
              <button type="button" className="cmd-btn" disabled={!repNameIn.trim()} onClick={() => mutate('agregar-representacion', (d) => {
                const rep = { id: uid('rep'), name: repNameIn.trim(), institution: repInst.trim(), category: repCat, delegates: [] }
                if (d.representations.some((x) => x.name.toLowerCase() === rep.name.toLowerCase())) return
                d.representations.push(rep)
                for (const s of d.sessions) s.rollcall.push({ repId: rep.id, status: 'sin-registrar', momentary: 'en-sala', at: null, by: null, note: '', history: [] })
              })}>Agregar representación</button>
            </div>
          </div>
          <div>
            <h4 className="cmd-h3">Asignar delegado</h4>
            <div className="cmd-row">
              <label className="cmd-field">Representación<select value={perRep} onChange={(e) => setPerRep(e.target.value)}><option value="">— Elegir —</option>{doc.representations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
              <label className="cmd-field">Nombre<input type="text" value={perName} onChange={(e) => setPerName(e.target.value)} /></label>
              <label className="cmd-field">Correo (opcional)<input type="email" value={perEmail} onChange={(e) => setPerEmail(e.target.value)} /></label>
              <label className="cmd-check"><input type="checkbox" checked={perVoting} onChange={(e) => setPerVoting(e.target.checked)} /> Habilitado para votar</label>
              <button type="button" className="cmd-btn" disabled={!perRep || !perName.trim()} onClick={() => mutate('asignar-delegado', (d) => { const r = d.representations.find((x) => x.id === perRep); if (r) r.delegates.push({ id: uid('del'), name: perName.trim(), email: perEmail.trim() || undefined, votingEnabled: perVoting }) })}>Asignar delegado</button>
            </div>
            <p className="cmd-note">Representaciones con dos delegados en {doc.committee.abbr}: {doc.representations.filter((r) => r.delegates.length > 1).map((r) => repNameOf(r.id)).join(', ') || 'ninguna'}.</p>
          </div>
        </div>
      )}
      <div className="cmd-warn" style={{ marginTop: '1.4rem' }}>
        <h4 className="cmd-h3">Finalizar todo el comité</h4>
        <p className="cmd-note">Esto es distinto de finalizar una sesión: marca el comité como finalizado y bloquea nuevas sesiones. El historial, los documentos y las evaluaciones se conservan.</p>
        {confirmCloseCommittee ? (
          <div className="cmd-row" style={{ marginTop: '0.7rem' }}>
            <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => setConfirmCloseCommittee(false)}>Mantener el comité abierto</button>
            <button type="button" className="cmd-btn" onClick={() => mutate('finalizar-comite', (d) => { d.closedAt = new Date().toISOString(); d.debateMode = null; for (const s of d.sessions) if (s.status === 'programada') s.status = 'suspendida' })}>Sí, finalizar el comité</button>
          </div>
        ) : (
          <button type="button" className="cmd-btn cmd-btn--ghost" style={{ marginTop: '0.7rem' }} onClick={() => setConfirmCloseCommittee(true)}>Finalizar comité…</button>
        )}
      </div>
      <div className="cmd-row" style={{ marginTop: '1rem' }}>
        <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => mutate('tomar-control', (d) => { d.controlLease = acquireControl(d, actor) })}>Tomar control de la sesión</button>
        <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => mutate('liberar-control', (d) => { d.controlLease = null })}>Liberar control</button>
        <span className="cmd-note">Control actual: {doc.controlLease ? `${doc.controlLease.holder} (dispositivo ${doc.controlLease.deviceId}, hasta ${new Date(doc.controlLease.expiresAt).toLocaleTimeString()})` : 'ninguno'} · Esta terminal: {getDeviceId()}. Si otro dispositivo tiene el control vigente, se muestra un conflicto en vez de sobreescribir en silencio.</span>
      </div>
    </section>
  )
}

/* ════════════════ REGISTRO: HISTORIAL Y RESPALDO ════════════════ */
function HistoryTab({ doc, mutate, setDoc, setSessionId, persist, saveDetail, saveKind }: {
  doc: CommandDoc; mutate: Mutate
  setDoc: (d: CommandDoc) => void; setSessionId: (id: string) => void
  persist: (d: CommandDoc) => void; saveDetail: string; saveKind: SaveKind
}) {
  const [importPreview, setImportPreview] = useState<{ summary: string; doc: CommandDoc; includesDocuments: boolean } | null>(null)
  const [importError, setImportError] = useState('')
  void mutate
  const repName = (id: string) => doc.representations.find((r) => r.id === id)?.name ?? id
  const stamp = new Date().toISOString().slice(0, 10)

  const exportRoll = () => download(`rollcall-${stamp}.csv`, toCsv(
    ['Día', 'Sesión', 'Representación', 'Estado', 'Momentánea', 'Hora', 'Responsable', 'Observación'],
    doc.sessions.flatMap((s) => s.rollcall.map((e) => [s.day, s.label, repName(e.repId), e.status, e.momentary, e.at ?? '', e.by ?? '', e.note])),
  ), 'text/csv;charset=utf-8')
  const exportMotions = () => download(`mociones-${stamp}.csv`, toCsv(
    ['Fecha', 'Tipo', 'Representación', 'Tópico', 'Parámetros', 'Estado', 'Motivo'],
    doc.motions.map((m) => [m.at, m.type, repName(m.repId), m.topic, m.params, m.status, m.statusNote]),
  ), 'text/csv;charset=utf-8')
  const exportSpeakers = () => download(`intervenciones-${stamp}.csv`, toCsv(
    ['Representación', 'Persona', 'Tópico', 'Segundos asignados', 'Segundos reales', 'Estado'],
    doc.speakers.map((s) => [repName(s.repId), s.personName ?? '', s.topic, s.plannedSeconds, Math.round(speakerElapsedMs(s, Date.now()) / 1000), s.status]),
  ), 'text/csv;charset=utf-8')
  const exportVotes = () => download(`votaciones-${stamp}.csv`, toCsv(
    ['Objeto', 'Tipo', 'Estado', 'Resultado', 'A favor', 'En contra', 'Abstenciones', 'Quórum', 'Apertura', 'Cierre'],
    doc.votes.map((v) => { const t = tallyVote(v); return [v.objectLabel, v.kind, v.status, v.result ?? '', t.favor, t.contra, t.abstencion, v.quorumNeeded, v.openedAt, v.closedAt ?? ''] }),
  ), 'text/csv;charset=utf-8')
  const exportEvals = () => download(`evaluaciones-${stamp}.csv`, toCsv(
    ['Tipo', 'Unidad/Representación', 'Detalle', 'Total', 'Aporte', 'Evaluador', 'Fecha'],
    [
      ...doc.ppEvaluations.map((e) => ['PP', repName(doc.positionPapers.find((p) => p.id === e.ppId)?.repId ?? ''), `Investigación ${e.investigacion} · Redacción ${e.redaccion} · Estructura ${e.estructura} · Lenguaje ${e.lenguaje} · Soluciones ${e.soluciones}`, ppTotal(e) ?? '', ppAporte(e) ?? '', e.evaluator, e.at]),
      ...doc.openingEvaluations.map((e) => ['Opening', e.unitId, `Solución ${e.solucion} · Oratoria ${e.oratoria} · Innovación ${e.innovacion}`, openingTotal(e) ?? '', openingAporte(e) ?? '', e.evaluator, e.at]),
      ...doc.prEvaluations.map((e) => ['Sobre PR', e.unitId, `Proyecto ${e.projectId}`, prTotal(e) ?? '', prTotal(e) ?? '', e.evaluator, e.at]),
      ...doc.dailyEvaluations.map((e) => ['Diario', e.unitId, `Día ${e.day}`, dailySubtotal(e) ?? '', dailySubtotal(e) ?? '', e.evaluator, e.at]),
    ],
  ), 'text/csv;charset=utf-8')
  const exportConsolidated = () => download(`consolidado-${stamp}.csv`, toCsv(
    ['Unidad', 'PP/10', 'Opening/5', 'PR/10', 'Diario', 'Diplomacia/10', `Base/${maxBase(doc)}`, '/100', '/20', 'Pendiente'],
    consolidate(doc).map((c) => [c.label, c.pp ?? '', c.opening ?? '', c.pr ?? '', c.dailyTotal ?? '', c.diplomacia ?? '', c.base ?? '', c.sobre100 ?? '', c.sobre20 ?? '', c.pending ? c.pendingItems.join('; ') : '']),
  ), 'text/csv;charset=utf-8')
  const exportBlocks = () => download(`bloques-drafting-${stamp}.csv`, toCsv(
    ['Tipo', 'Detalle', 'Hora salida', 'Hora regreso'],
    [
      ...doc.blocks.map((b) => ['Bloque', `${b.name}: ${b.repIds.map(repName).join(', ')}`, '', '']),
      ...doc.drafting.map((x) => ['Drafting', `${repName(x.repId)} autorizó ${x.authorizedBy}`, x.outAt, x.backAt ?? '']),
    ],
  ), 'text/csv;charset=utf-8')

  const onImportFile = async (file: File) => {
    setImportError(''); setImportPreview(null)
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      const res = validateBackup(parsed)
      if (!res.ok || !res.doc) { setImportError(res.errors.join(' ')); return }
      setImportPreview({ summary: res.summary ?? '', doc: res.doc, includesDocuments: (parsed as { includesDocuments?: boolean }).includesDocuments ?? false })
    } catch { setImportError('No se pudo leer el archivo: JSON inválido.') }
  }
  const applyImport = (asCopy: boolean) => {
    if (!importPreview) return
    const incoming = structuredClone(importPreview.doc)
    if (asCopy) { incoming.id = uid('conf'); incoming.name = `${incoming.name} (copia importada)`; incoming.controlLease = null }
    incoming.updatedAt = new Date().toISOString(); incoming.revision += 1
    incoming.audit.push({ id: uid('aud'), at: incoming.updatedAt, actor: 'Importación de respaldo', action: asCopy ? 'importar-copia' : 'restaurar-respaldo', detail: importPreview.summary })
    saveConferenceLocal(incoming)
    setDoc(incoming); setSessionId(incoming.sessions[0]?.id ?? ''); persist(incoming); setImportPreview(null)
  }

  return (
    <div className="cmd-grid">
      <section className="cmd-card" aria-label="Sincronización">
        <h3 className="cmd-h3">Sincronización</h3>
        <p className="cmd-note">Estado actual: <strong>{SAVE_LABEL[saveKind]}</strong>{saveDetail ? ` — ${saveDetail}` : ''}. El guardado local no se presenta como confirmado en servidor.</p>
        <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
          <button type="button" className="cmd-btn" onClick={async () => { saveConferenceLocal(doc); const r = await syncConference(doc); window.alert(r.detail) }}>Sincronizar ahora</button>
          <Link className="cmd-btn cmd-btn--ghost" href="/mun/command/projector">Pantalla de proyección</Link>
        </div>
        <p className="cmd-note" style={{ marginTop: '0.7rem' }}>La sincronización usa la sesión de Firebase del navegador y requiere reglas de seguridad para el documento de esta conferencia (ver docs/soped-command.md). Sin sesión, todo permanece local y exportable.</p>
      </section>

      <section className="cmd-card" aria-label="Exportaciones">
        <h3 className="cmd-h3">Exportaciones (CSV protegido contra fórmulas)</h3>
        <div className="cmd-row">
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportRoll}>Roll call por sesión</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportMotions}>Mociones</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportSpeakers}>Intervenciones</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportBlocks}>Bloques y drafting</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportVotes}>Votaciones</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportEvals}>Evaluaciones por criterio</button>
          <button type="button" className="cmd-btn cmd-btn--ghost" onClick={exportConsolidated}>Consolidado final</button>
        </div>
      </section>

      <section className="cmd-card" aria-label="Respaldo e importación">
        <h3 className="cmd-h3">Respaldo restaurable</h3>
        <p className="cmd-note">El respaldo incluye los documentos adjuntos en este dispositivo cuando existen; si solo hubiera referencias, el archivo lo indica.</p>
        <div className="cmd-row" style={{ marginTop: '0.8rem' }}>
          <button type="button" className="cmd-btn" onClick={() => download(`soped-command-${doc.committee.abbr}-${stamp}.json`, JSON.stringify(createBackup(doc), null, 2), 'application/json')}>Exportar respaldo JSON</button>
          <label className="cmd-field">Importar respaldo<input type="file" accept=".json,application/json" aria-label="Archivo de respaldo" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImportFile(f) }} /></label>
        </div>
        {importError && <p className="cmd-error" role="alert" style={{ marginTop: '0.7rem' }}>{importError}</p>}
        {importPreview && (
          <div className="cmd-item" style={{ marginTop: '1rem' }} role="group" aria-label="Vista previa de importación">
            <strong>Vista previa de importación</strong>
            <p className="cmd-note">{importPreview.summary}</p>
            <p className="cmd-note">Documentos incluidos: {importPreview.includesDocuments ? 'sí' : 'no (solo referencias)'}.</p>
            <div className="cmd-row">
              <button type="button" className="cmd-btn" onClick={() => applyImport(false)}>Restaurar reemplazando este ID</button>
              <button type="button" className="cmd-btn cmd-btn--ghost" onClick={() => applyImport(true)}>Guardar como copia nueva</button>
            </div>
          </div>
        )}
      </section>

      <section className="cmd-card" aria-label="Historial de acciones">
        <h3 className="cmd-h3">Historial de acciones</h3>
        <div className="cmd-list">
          {[...doc.audit].slice().reverse().slice(0, 80).map((a) => (
            <div key={a.id} className="cmd-item">
              <strong>{a.action}</strong> <span className="cmd-note">· {new Date(a.at).toLocaleString()} · {a.actor}</span>
              {a.detail && <><br /><span className="cmd-note">{a.detail}</span></>}
            </div>
          ))}
          {doc.audit.length === 0 && <p className="cmd-note">Sin acciones registradas.</p>}
        </div>
      </section>
    </div>
  )
}
