/**
 * SoPeD Command — núcleo puro (sin React, sin almacenamiento).
 * Motor de procedimiento, evaluación y exportaciones.
 * La rúbrica y fórmulas provienen del Excel oficial de SoPeD
 * (RUBRICA DE EVALUACION - SOPED.xlsx) y del encargo de producto.
 */

export const RUBRIC_VERSION = 'soped-rubric-v1'
export const SCHEMA_VERSION = 1

export interface Rules {
  quorumPercent: number
  quorumBase: 'total' | 'habilitados'
  abstentionsAllowed: boolean
  speechSeconds: number
  moderatedCaucusSeconds: number
  unmoderatedCaucusMinutes: number
  majorityDefault: MajorityKind
  /** Reglas especiales por comité (texto libre, versión registrada). */
  specialRules: string
  version: string
}

export type MajorityKind = 'simple' | 'dos-tercios' | 'tres-cu' | 'unanimidad'

export interface DelegatePerson {
  id: string
  name: string
  email?: string
  /** Habilitada/o para votar presente y votando. */
  votingEnabled: boolean
}

export interface Representation {
  id: string
  name: string
  institution: string
  category: 'escolar' | 'universitaria' | 'otra'
  delegates: DelegatePerson[]
  /** Observadores: participan según reglas pero no votan (excluidos del electorado). */
  isObserver?: boolean
}

export type RollStatus = 'sin-registrar' | 'presente' | 'presente-votando' | 'ausente'
export type MomentaryStatus = 'en-sala' | 'drafting' | 'salida-temporal' | 'regresado'

export interface RollHistoryEntry {
  at: string
  by: string
  detail: string
}

export interface RollCallEntry {
  repId: string
  status: RollStatus
  momentary: MomentaryStatus
  at: string | null
  by: string | null
  note: string
  history: RollHistoryEntry[]
}

export interface SessionRecord {
  id: string
  day: number
  index: number
  label: string
  status: 'programada' | 'en-curso' | 'suspendida' | 'cerrada'
  rollcall: RollCallEntry[]
  /** Numeración automática y persistente de la sesión del comité (1, 2, 3…). */
  seq?: number
  startedAt?: string | null
  endedAt?: string | null
}

export type SpeakerListKind = 'opening' | 'lista-general' | 'caucus-moderado' | 'otros'

export interface SpeakerEntry {
  id: string
  repId: string
  personId?: string
  personName?: string
  topic: string
  /** Lista a la que pertenece (opening, general, caucus moderado…). */
  listKind?: SpeakerListKind
  plannedSeconds: number
  status: 'pendiente' | 'actual' | 'completada' | 'cedida'
  /** Segmentos reales {start,end} en epoch ms; la duración nace de aquí. */
  segments: { start: number; end: number | null }[]
  note: string
}

export type MotionStatus =
  | 'propuesta' | 'en-consideracion' | 'aprobada' | 'rechazada'
  | 'retirada' | 'fuera-de-orden' | 'sustituida-anulada'

export interface Motion {
  id: string
  type: string
  repId: string
  personName?: string
  topic: string
  params: string
  sessionId: string
  at: string
  status: MotionStatus
  statusNote: string
  voteId?: string
}

export interface Block {
  id: string
  name: string
  repIds: string[]
  contact: string
  topic: string
  projectIds: string[]
  events: { at: string; detail: string }[]
}

export interface DraftingExit {
  id: string
  repId: string
  personName: string
  blockId?: string
  projectId?: string
  authorizedBy: string
  outAt: string
  backAt: string | null
  note: string
}

export interface DocVersion {
  id: string
  label: string
  fileName?: string
  mime?: string
  size?: number
  /** data URL local (entorno local); en despliegue real, referencia protegida. */
  dataUrl?: string | null
  text?: string
  uploadedAt: string
  uploadedBy: string
}

export type PPStatus = 'pendiente' | 'entregado' | 'en-revision' | 'correccion-solicitada' | 'evaluado'

export interface PositionPaper {
  id: string
  repId: string
  /** Ids de personas autoras (cuando la unidad de evaluación es por persona). */
  authorPersonIds: string[]
  topic: string
  versions: DocVersion[]
  currentVersionId: string
  status: PPStatus
}

export type PRStatus =
  | 'borrador' | 'enviado' | 'en-revision-formato' | 'devuelto-correccion'
  | 'aprobado-formato' | 'introducido' | 'en-debate' | 'en-votacion'
  | 'aprobado-votacion' | 'rechazado-votacion' | 'retirado'

export interface ResolutionProject {
  id: string
  code?: string
  title: string
  topic: string
  blockId?: string
  sponsorRepIds: string[]
  signatoryRepIds: string[]
  authors: string
  versions: DocVersion[]
  officialVersionId?: string
  status: PRStatus
  observations: { at: string; by: string; text: string }[]
}

export interface Amendment {
  id: string
  projectId: string
  baseVersionId: string
  authorRepId: string
  sponsors: string
  clause: string
  type: 'adicionar' | 'modificar' | 'eliminar'
  beforeText: string
  proposedText: string
  justification: string
  admissible: boolean | null
  status: 'presentada' | 'aprobada' | 'rechazada' | 'retirada'
  resultVersionId?: string
}

export type VoteChoice = 'favor' | 'contra' | 'abstencion'

export interface Vote {
  id: string
  sessionId: string
  objectLabel: string
  objectVersionId?: string
  kind: 'procedimental' | 'sustantiva'
  electorRepIds: string[]
  quorumNeeded: number
  presentCount: number
  majority: MajorityKind
  denominator: 'sin-abstenciones' | 'presentes-votantes'
  abstentionsAllowed: boolean
  votes: Record<string, VoteChoice>
  status: 'abierta' | 'cerrada' | 'anulada'
  openedAt: string
  closedAt?: string
  openedBy: string
  annulMotive?: string
  result?: VoteResult
}

export interface PPEvaluation {
  ppId: string
  versionId: string
  investigacion: number | null
  redaccion: number | null
  estructura: number | null
  lenguaje: number | null
  soluciones: number | null
  evaluator: string
  observations: string
  at: string
}

export interface OpeningEvaluation {
  unitId: string
  repId: string
  sessionId: string
  category: string
  projectName: string
  solucion: number | null
  oratoria: number | null
  innovacion: number | null
  annotations: string
  evaluator: string
  at: string
}

export interface PREvaluation {
  id: string
  projectId: string
  unitId: string
  repId: string
  exposicion: number | null
  responde: number | null
  pregunta: number | null
  drafting: number | null
  draftingEvidence: string
  evaluator: string
  at: string
}

export interface DailyEvaluation {
  unitId: string
  day: number
  caracterizacion: number | null
  oratoria: number | null
  negociacion: number | null
  mociones: number | null
  participacion: number | null
  updates: number | null
  diplomacia: number | null
  diplomaciaObs: string
  evaluator: string
  at: string
}

/** Progreso del asistente de preparación (persistido; pasos 2–4). */
export interface SetupState {
  step: number
  wizardDone: boolean
  /** Nombres de representaciones candidatas elegidas en el Paso 2. */
  candidateNames: string[]
  pendingDay: number
  pendingSessionIndex: number
  pendingTopic: string
}

/** Actividad vigente aprobada por la mesa (caucus/receso), con inicio temporal. */
export interface DebateModeState {
  kind: 'lista-general' | 'caucus-moderado' | 'caucus-no-moderado' | 'receso'
  topic: string
  startedAt: string
  plannedSeconds: number
}

export interface CommandDoc {
  schemaVersion: number
  id: string
  name: string
  edition: string
  committee: { abbr: string; name: string }
  createdAt: string
  updatedAt: string
  revision: number
  rubricVersion: string
  rules: Rules
  /** Días con su número de sesiones. Por defecto: 3 días [2,3,2] = 7 sesiones. */
  calendar: { day: number; sessions: number }[]
  agenda: string[]
  activeTopic: string
  evaluationUnit: 'persona' | 'representacion'
  representations: Representation[]
  sessions: SessionRecord[]
  speakers: SpeakerEntry[]
  timer: { speakerId: string | null; runningSince: number | null; accumulatedMs: number }
  motions: Motion[]
  blocks: Block[]
  drafting: DraftingExit[]
  positionPapers: PositionPaper[]
  projects: ResolutionProject[]
  amendments: Amendment[]
  votes: Vote[]
  ppEvaluations: PPEvaluation[]
  openingEvaluations: OpeningEvaluation[]
  prEvaluations: PREvaluation[]
  dailyEvaluations: DailyEvaluation[]
  audit: { id: string; at: string; actor: string; action: string; detail: string }[]
  controlLease?: { holder: string; deviceId: string; acquiredAt: string; expiresAt: string } | null
  /** Asistente de preparación guiada (ausente en documentos legacy). */
  setup?: SetupState
  /** Actividad de debate vigente (caucus/receso aprobado), si existe. */
  debateMode?: DebateModeState | null
  /** Nombres de directores/as del comité (información de presentación, no permisos). */
  directors?: string[]
  /** Cierre formal de todo el comité (conserva el historial). */
  closedAt?: string | null
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function defaultRules(): Rules {
  return {
    quorumPercent: 50,
    quorumBase: 'total',
    abstentionsAllowed: true,
    speechSeconds: 120,
    moderatedCaucusSeconds: 60,
    unmoderatedCaucusMinutes: 10,
    majorityDefault: 'simple',
    specialRules: '',
    version: 'v1',
  }
}

export function defaultCalendar(): { day: number; sessions: number }[] {
  return [
    { day: 1, sessions: 2 },
    { day: 2, sessions: 3 },
    { day: 3, sessions: 2 },
  ]
}

export function buildSessions(calendar: { day: number; sessions: number }[], reps: Representation[]): SessionRecord[] {
  const out: SessionRecord[] = []
  for (const d of calendar) {
    for (let i = 1; i <= d.sessions; i++) {
      out.push({
        id: `d${d.day}-s${i}`,
        day: d.day,
        index: i,
        label: `Sesión ${i}`,
        status: 'programada',
        seq: undefined,
        startedAt: null,
        endedAt: null,
        rollcall: reps.map((r) => ({
          repId: r.id, status: 'sin-registrar', momentary: 'en-sala' as MomentaryStatus,
          at: null, by: null, note: '', history: [],
        })),
      })
    }
  }
  return out
}

/** Migración idempotente: asigna numeración/fechas a documentos anteriores. */
export function migrateDoc(doc: CommandDoc): CommandDoc {
  let counter = 0
  doc.sessions.forEach((s) => {
    if (s.status !== 'programada') {
      if (typeof s.seq !== 'number' || s.seq <= 0) s.seq = ++counter
      else counter = Math.max(counter, s.seq)
      s.label = `Sesión ${s.seq}`
    } else if (typeof s.seq === 'number' && s.seq > 0 && s.startedAt == null) {
      // Programada heredada con seq provisional: vuelve a sin número hasta iniciarse.
      s.seq = undefined
      s.label = `Sesión ${s.index}`
    }
    if (s.startedAt === undefined) s.startedAt = s.status === 'programada' ? null : doc.createdAt
    if (s.endedAt === undefined) s.endedAt = s.status === 'cerrada' ? doc.updatedAt : null
  })
  for (const sp of doc.speakers) if (!sp.listKind) sp.listKind = 'lista-general'
  if (doc.directors === undefined) doc.directors = []
  return doc
}

export function createConferenceDoc(input: {
  name: string; edition: string; committeeAbbr: string; committeeName: string
}): CommandDoc {
  const now = new Date().toISOString()
  return {
    schemaVersion: SCHEMA_VERSION,
    id: uid('conf'),
    name: input.name,
    edition: input.edition,
    committee: { abbr: input.committeeAbbr, name: input.committeeName },
    createdAt: now,
    updatedAt: now,
    revision: 1,
    rubricVersion: RUBRIC_VERSION,
    rules: defaultRules(),
    calendar: defaultCalendar(),
    agenda: [],
    activeTopic: '',
    evaluationUnit: 'persona',
    representations: [],
    sessions: buildSessions(defaultCalendar(), []),
    speakers: [],
    timer: { speakerId: null, runningSince: null, accumulatedMs: 0 },
    motions: [],
    blocks: [],
    drafting: [],
    positionPapers: [],
    projects: [],
    amendments: [],
    votes: [],
    ppEvaluations: [],
    openingEvaluations: [],
    prEvaluations: [],
    dailyEvaluations: [],
    audit: [{ id: uid('aud'), at: now, actor: 'Sistema', action: 'conferencia-creada', detail: `${input.name} · ${input.committeeAbbr}` }],
    controlLease: null,
    setup: { step: 2, wizardDone: false, candidateNames: [], pendingDay: 1, pendingSessionIndex: 1, pendingTopic: '' },
    debateMode: null,
  }
}

/** ¿Debe omitirse el asistente? Documentos legacy con trabajo iniciado no lo repiten. */
export function isWizardDone(doc: CommandDoc): boolean {
  if (doc.setup) return doc.setup.wizardDone
  return doc.sessions.some((s) => s.status !== 'programada')
    || doc.sessions.some((s) => s.rollcall.some((r) => r.status !== 'sin-registrar'))
}

/* ─── Rúbricas: validación y totales (pendiente ≠ cero) ─── */

export function inRange(v: number | null, min: number, max: number): boolean {
  return v === null || (Number.isFinite(v) && v >= min && v <= max)
}

/** PP: criterios 4/4/3/4/5 → total 0–20; aporte = total/2 (máx 10). */
export function ppTotal(ev: PPEvaluation): number | null {
  const vals = [ev.investigacion, ev.redaccion, ev.estructura, ev.lenguaje, ev.soluciones]
  const maxs = [4, 4, 3, 4, 5]
  if (vals.some((v, i) => v === null || !inRange(v, 0, maxs[i]))) return null
  return vals.reduce<number>((a, v) => a + (v as number), 0)
}
export function ppAporte(ev: PPEvaluation): number | null {
  const t = ppTotal(ev); return t === null ? null : t / 2
}

/** Opening speech: 3/3/2 → 0–8; aporte = total×5/8 (máx 5). */
export function openingTotal(ev: OpeningEvaluation): number | null {
  const vals = [ev.solucion, ev.oratoria, ev.innovacion]
  const maxs = [3, 3, 2]
  if (vals.some((v, i) => v === null || !inRange(v, 0, maxs[i]))) return null
  return vals.reduce<number>((a, v) => a + (v as number), 0)
}
export function openingAporte(ev: OpeningEvaluation): number | null {
  const t = openingTotal(ev); return t === null ? null : (t * 5) / 8
}

/** PR: 4/3/2/1 → 0–10. El punto de drafting exige evidencia escrita. */
export function prTotal(ev: PREvaluation): number | null {
  const vals = [ev.exposicion, ev.responde, ev.pregunta, ev.drafting]
  const maxs = [4, 3, 2, 1]
  if (vals.some((v, i) => v === null || !inRange(v, 0, maxs[i]))) return null
  if ((ev.drafting as number) > 0 && !ev.draftingEvidence.trim()) return null
  return vals.reduce<number>((a, v) => a + (v as number), 0)
}

/** Desempeño diario: 6 criterios × 0–5 → subtotal 0–30 por día. */
export function dailySubtotal(ev: DailyEvaluation): number | null {
  const vals = [ev.caracterizacion, ev.oratoria, ev.negociacion, ev.mociones, ev.participacion, ev.updates]
  if (vals.some((v) => v === null || !inRange(v, 0, 5))) return null
  return vals.reduce<number>((a, v) => a + (v as number), 0)
}

export interface EvaluationUnitRef { unitId: string; repId: string; label: string }

export function evaluationUnits(doc: CommandDoc): EvaluationUnitRef[] {
  const out: EvaluationUnitRef[] = []
  for (const rep of doc.representations) {
    if (doc.evaluationUnit === 'representacion' || rep.delegates.length !== 1) {
      // Doble delegación (o unidad por representación): una sola unidad.
      if (doc.evaluationUnit === 'representacion' || rep.delegates.length > 1) {
        out.push({ unitId: `rep:${rep.id}`, repId: rep.id, label: rep.name })
        continue
      }
    }
    for (const d of rep.delegates) out.push({ unitId: `per:${d.id}`, repId: rep.id, label: `${rep.name} — ${d.name}` })
  }
  return out
}

export function hasDoubleDelegation(doc: CommandDoc): boolean {
  return doc.representations.some((r) => r.delegates.length > 1)
}

export interface Consolidation {
  unitId: string
  label: string
  pp: number | null
  opening: number | null
  pr: number | null
  dailyTotal: number | null
  diplomacia: number | null
  base: number | null
  /** true si falta alguna evaluación requerida: solo resultado provisional. */
  pending: boolean
  pendingItems: string[]
  sobre100: number | null
  sobre20: number | null
}

export function maxBase(doc: CommandDoc): number {
  const days = doc.calendar.length
  return 10 + 5 + 10 + 30 * days + 10
}

export function consolidate(doc: CommandDoc): Consolidation[] {
  const max = maxBase(doc)
  return evaluationUnits(doc).map((u) => {
    const pendingItems: string[] = []

    // PP: evaluación del PP de la representación (versión evaluada vigente).
    const ppDoc = doc.positionPapers.find((p) => p.repId === u.repId)
    const ppEv = ppDoc ? doc.ppEvaluations.find((e) => e.ppId === ppDoc.id) : undefined
    const pp = ppEv ? ppAporte(ppEv) : null
    if (pp === null) pendingItems.push('PP')

    const op = doc.openingEvaluations.find((e) => e.unitId === u.unitId)
    const opening = op ? openingAporte(op) : null
    if (opening === null) pendingItems.push('Opening speech')

    const prEvs = doc.prEvaluations.filter((e) => e.unitId === u.unitId)
    let pr: number | null = null
    if (prEvs.length === 0) pendingItems.push('Sobre PR')
    else {
      // Se conserva la mejor evidencia registrada por proyecto (suma de proyectos evaluados, tope 10).
      const totals = prEvs.map(prTotal).filter((t): t is number => t !== null)
      if (totals.length === 0) pendingItems.push('Sobre PR')
      else pr = Math.min(10, totals.reduce((a, b) => a + b, 0))
    }

    let dailyTotal: number | null = 0
    const dipDias: number[] = []
    for (const d of doc.calendar) {
      const ev = doc.dailyEvaluations.find((e) => e.unitId === u.unitId && e.day === d.day)
      const sub = ev ? dailySubtotal(ev) : null
      if (sub === null) { pendingItems.push(`Desempeño día ${d.day}`); dailyTotal = null; }
      else if (dailyTotal !== null) dailyTotal += sub
      if (!ev || ev.diplomacia === null || !inRange(ev.diplomacia, 0, 10)) pendingItems.push(`Diplomacia día ${d.day}`)
      else dipDias.push(ev.diplomacia)
    }
    const diplomacia = dipDias.length === doc.calendar.length && doc.calendar.length > 0
      ? dipDias.reduce((a, b) => a + b, 0) / dipDias.length
      : null

    const comps = [pp, opening, pr, dailyTotal, diplomacia]
    const base = comps.every((c) => c !== null) ? comps.reduce<number>((a, c) => a + (c as number), 0) : null

    return {
      unitId: u.unitId, label: u.label, pp, opening, pr, dailyTotal, diplomacia,
      base, pending: pendingItems.length > 0, pendingItems,
      sobre100: base === null ? null : (base / max) * 100,
      sobre20: base === null ? null : (base / max) * 20,
    }
  })
}

/* ─── Quórum y votaciones ─── */

export function quorumInfo(doc: CommandDoc, session: SessionRecord): { present: number; needed: number; hasQuorum: boolean; total: number } {
  const total = doc.rules.quorumBase === 'habilitados'
    ? doc.representations.filter((r) => r.delegates.some((d) => d.votingEnabled)).length
    : doc.representations.length
  const present = session.rollcall.filter((e) => e.status === 'presente' || e.status === 'presente-votando').length
  const needed = total === 0 ? 0 : Math.ceil((total * doc.rules.quorumPercent) / 100)
  return { present, needed, hasQuorum: total > 0 && present >= needed, total }
}

export function majorityNeeded(kind: MajorityKind, denominatorCount: number): number {
  if (denominatorCount <= 0) return 0
  switch (kind) {
    case 'simple': return Math.floor(denominatorCount / 2) + 1
    case 'dos-tercios': return Math.ceil((denominatorCount * 2) / 3)
    case 'tres-cu': return Math.ceil((denominatorCount * 3) / 4)
    case 'unanimidad': return denominatorCount
  }
}

export type VoteResult = 'aprobada' | 'rechazada' | 'sin-quorum' | 'incompleta' | 'sin-votos-validos'

export function tallyVote(vote: Vote): { favor: number; contra: number; abstencion: number; cast: number; pending: number; needed: number; hasQuorum: boolean; result: VoteResult } {
  let favor = 0, contra = 0, abstencion = 0
  for (const repId of vote.electorRepIds) {
    const c = vote.votes[repId]
    if (c === 'favor') favor++
    else if (c === 'contra') contra++
    else if (c === 'abstencion') abstencion++
  }
  const cast = favor + contra + abstencion
  const pending = vote.electorRepIds.length - cast
  const hasQuorum = cast >= vote.quorumNeeded && vote.presentCount > 0
  const denom = vote.denominator === 'sin-abstenciones' ? favor + contra : cast
  const needed = denom === 0 ? 0 : majorityNeeded(vote.majority, denom)
  const result: VoteResult = !hasQuorum ? 'sin-quorum'
    : pending > 0 ? 'incompleta'
    : denom === 0 ? 'sin-votos-validos'
    : favor >= needed ? 'aprobada' : 'rechazada'
  return { favor, contra, abstencion, cast, pending, needed, hasQuorum, result }
}

/** ¿Puede registrarse este voto? Valida electorado, duplicados y presente-y-votando. */
export function validateVoteCast(doc: CommandDoc, vote: Vote, repId: string, choice: VoteChoice): { ok: boolean; reason?: string } {
  if (vote.status !== 'abierta') return { ok: false, reason: 'La votación no está abierta.' }
  if (!vote.electorRepIds.includes(repId)) return { ok: false, reason: 'La representación no forma parte del electorado fijado.' }
  const rep = doc.representations.find((r) => r.id === repId)
  if (rep?.isObserver) return { ok: false, reason: 'Los observadores no votan en este comité.' }
  const session = doc.sessions.find((s) => s.id === vote.sessionId)
  const entry = session?.rollcall.find((e) => e.repId === repId)
  if (entry?.status === 'presente-votando' && choice === 'abstencion') {
    return { ok: false, reason: 'Una representación presente y votando no puede abstenerse.' }
  }
  if (choice === 'abstencion' && !vote.abstentionsAllowed) return { ok: false, reason: 'Las abstenciones no están permitidas en esta votación.' }
  return { ok: true }
}

/** Confirmar el cierre exige electorado completo y quórum; sin resultado inventado. */
export function validateVoteConfirmation(vote: Vote): { ok: boolean; reasons: string[] } {
  const reasons: string[] = []
  const t = tallyVote(vote)
  if (t.pending > 0) reasons.push(`Quedan ${t.pending} elector(es) sin registrar voto.`)
  if (!t.hasQuorum) reasons.push(`No hay quórum de votación (emitidos ${t.cast}, requeridos ${vote.quorumNeeded}).`)
  if (t.cast > 0 && vote.denominator === 'sin-abstenciones' && t.favor + t.contra === 0) reasons.push('No hay votos válidos a favor/en contra (denominador cero).')
  if (t.cast === 0) reasons.push('No se emitió ningún voto.')
  return { ok: reasons.length === 0, reasons }
}

/* ─── Sesiones: automatización con guardas ─── */

export function activeSession(doc: CommandDoc): SessionRecord | null {
  return doc.sessions.find((s) => s.status === 'en-curso' || s.status === 'suspendida') ?? null
}

export function nextSessionSeq(doc: CommandDoc): number {
  return doc.sessions.filter((s) => s.status !== 'programada').reduce((m, s) => Math.max(m, s.seq ?? 0), 0) + 1
}

/** Etiqueta visible: la numeración automática solo existe tras iniciar. */
export function sessionDisplayLabel(s: SessionRecord): string {
  return typeof s.seq === 'number' && s.seq > 0 ? `Sesión ${s.seq}` : `Día ${s.day} · Sesión ${s.index} (programada)`
}

/**
 * Inicia la siguiente sesión (creación automática). Falla si ya hay una
 * activa (máximo una por comité) o si el comité está cerrado.
 * Idempotente por clave: repetir con la misma clave devuelve la creada.
 */
const startedByKey = new Map<string, string>()
export function startNextSession(doc: CommandDoc, input: { day: number; topic?: string; idempotencyKey?: string; id?: string }): { ok: boolean; reason?: string; session?: SessionRecord } {
  if (doc.closedAt) return { ok: false, reason: 'El comité está finalizado; no pueden iniciarse sesiones.' }
  const idemKey = input.idempotencyKey
  if (idemKey && startedByKey.has(idemKey)) {
    const existing = doc.sessions.find((s) => s.id === startedByKey.get(idemKey))
    if (existing) return { ok: true, session: existing }
  }
  const active = activeSession(doc)
  if (active) return { ok: false, reason: `Ya existe una sesión activa (${active.label}); finalízala o reanúdala antes de iniciar otra.` }
  const seq = nextSessionSeq(doc)
  const daySessions = doc.sessions.filter((s) => s.day === input.day).length
  const session: SessionRecord = {
    id: input.id ?? `seq-${seq}-${uid('ses')}`,
    day: input.day,
    index: daySessions + 1,
    label: `Sesión ${seq}`,
    status: 'en-curso',
    seq,
    startedAt: new Date().toISOString(),
    endedAt: null,
    rollcall: doc.representations.map((r) => ({
      repId: r.id, status: 'sin-registrar' as RollStatus, momentary: 'en-sala' as MomentaryStatus,
      at: null, by: null, note: '', history: [],
    })),
  }
  doc.sessions.push(session)
  if (input.topic) doc.activeTopic = input.topic
  if (input.idempotencyKey) startedByKey.set(input.idempotencyKey, session.id)
  return { ok: true, session }
}

/**
 * Finaliza una sesión. Bloquea si hay votación abierta sin resolver.
 * Pausa la intervención y la actividad vigentes conservando tiempos.
 * Idempotente: finalizar una sesión ya cerrada no la duplica ni falla.
 */
export function finalizeSession(doc: CommandDoc, sessionId: string): { ok: boolean; reasons: string[]; session?: SessionRecord } {
  const session = doc.sessions.find((s) => s.id === sessionId)
  if (!session) return { ok: false, reasons: ['Sesión no encontrada.'] }
  if (session.status === 'cerrada') return { ok: true, reasons: [], session }
  const reasons: string[] = []
  const openVote = doc.votes.find((v) => v.sessionId === sessionId && v.status === 'abierta')
  if (openVote) reasons.push(`Hay una votación abierta («${openVote.objectLabel}»): confírmala o anúlala con motivo antes de finalizar.`)
  if (reasons.length) return { ok: false, reasons }
  const now = Date.now()
  for (const sp of doc.speakers) {
    const open = sp.segments.find((sg) => sg.end === null)
    if (open && sp.status === 'actual') {
      open.end = now
      sp.segments.push({ start: now, end: now }) // segmento nulo explícito: pausa registrada
      sp.segments.pop()
    }
  }
  if (doc.timer.speakerId) doc.timer = { speakerId: doc.timer.speakerId, runningSince: null, accumulatedMs: doc.timer.accumulatedMs }
  doc.debateMode = null
  session.status = 'cerrada'
  session.endedAt = new Date(now).toISOString()
  return { ok: true, reasons: [], session }
}

/** Reanudar una sesión suspendida conserva su identidad (misma sesión). */
export function resumeSession(doc: CommandDoc, sessionId: string): { ok: boolean; reason?: string } {
  const session = doc.sessions.find((s) => s.id === sessionId)
  if (!session) return { ok: false, reason: 'Sesión no encontrada.' }
  if (session.status === 'cerrada') return { ok: false, reason: 'Una sesión cerrada no puede reanudarse; inicia la siguiente.' }
  const active = activeSession(doc)
  if (active && active.id !== sessionId) return { ok: false, reason: `Ya hay una sesión activa (${active.label}).` }
  session.status = 'en-curso'
  if (!session.startedAt) session.startedAt = new Date().toISOString()
  return { ok: true }
}

/** Una intervención solo puede iniciarse con asistencia registrada (presente o presente y votando). */
export function canSpeakerStart(doc: CommandDoc, sessionId: string, repId: string): { ok: boolean; reason?: string } {
  const session = doc.sessions.find((s) => s.id === sessionId)
  if (!session) return { ok: false, reason: 'Sesión no encontrada.' }
  const entry = session.rollcall.find((e) => e.repId === repId)
  if (!entry || entry.status === 'sin-registrar') return { ok: false, reason: 'La representación aún no tiene asistencia registrada en esta sesión.' }
  if (entry.status === 'ausente') return { ok: false, reason: 'La representación está ausente en esta sesión.' }
  return { ok: true }
}

/* ─── Proyectos: transiciones válidas (no saltos libres) ─── */

/** Siguiente acción válida desde cada estado. La adopción exige votación vinculada. */
export const PR_TRANSITIONS: Record<PRStatus, PRStatus[]> = {
  borrador: ['enviado', 'retirado'],
  enviado: ['en-revision-formato', 'devuelto-correccion', 'retirado'],
  'en-revision-formato': ['aprobado-formato', 'devuelto-correccion'],
  'devuelto-correccion': ['enviado', 'retirado'],
  'aprobado-formato': ['introducido', 'devuelto-correccion'],
  introducido: ['en-debate', 'retirado'],
  'en-debate': ['en-votacion', 'retirado'],
  'en-votacion': ['aprobado-votacion', 'rechazado-votacion'],
  'aprobado-votacion': [],
  'rechazado-votacion': [],
  retirado: [],
}

export function canTransitionPR(from: PRStatus, to: PRStatus): boolean {
  return (PR_TRANSITIONS[from] ?? []).includes(to)
}

/**
 * Aplica el resultado de una votación cerrada al proyecto vinculado.
 * Solo una votación sobre la versión oficial puede adoptar/rechazar.
 */
export function applyVoteResultToProject(doc: CommandDoc, vote: Vote): boolean {
  if (vote.status !== 'cerrada' || !vote.objectVersionId) return false
  const t = tallyVote(vote)
  if (t.result !== 'aprobada' && t.result !== 'rechazada') return false
  const project = doc.projects.find((p) => p.versions.some((v) => v.id === vote.objectVersionId))
  if (!project || project.officialVersionId !== vote.objectVersionId) return false
  project.status = t.result === 'aprobada' ? 'aprobado-votacion' : 'rechazado-votacion'
  project.observations.push({ at: new Date().toISOString(), by: vote.openedBy, text: `Resultado de votación (${vote.objectLabel}): ${t.result} — ${t.favor} a favor, ${t.contra} en contra, ${t.abstencion} abstenciones.` })
  return true
}

/** Duración real de una intervención desde sus segmentos (ms). Incluye el tramo abierto si corre. */
export function speakerElapsedMs(sp: SpeakerEntry, now: number): number {
  let total = 0
  for (const seg of sp.segments) total += (seg.end ?? now) - seg.start
  return total
}

/* ─── Proyección: vista saneada (sin notas, contactos ni calificaciones) ─── */

export interface ProjectorView {
  conference: string
  committee: string
  agenda: string[]
  activeTopic: string
  sessionLabel: string
  sessionStatus: string
  currentSpeaker?: string
  nextSpeakers: string[]
  lastMotion?: { type: string; rep: string; status: string }
  lastVote?: { object: string; result: string; favor: number; contra: number; abstencion: number }
}

export function buildProjectorView(doc: CommandDoc, sessionId: string): ProjectorView {
  const repName = (id: string) => doc.representations.find((r) => r.id === id)?.name ?? '—'
  const session = doc.sessions.find((s) => s.id === sessionId)
  const activeKind = doc.debateMode ? (doc.debateMode.kind === 'caucus-moderado' ? 'caucus-moderado' : 'otros') : 'lista-general'
  const current = doc.speakers.find((s) => s.status === 'actual' && (s.listKind ?? 'lista-general') === activeKind)
    ?? doc.speakers.find((s) => s.status === 'actual' && !doc.debateMode)
  const next = doc.speakers.filter((s) => s.status === 'pendiente').slice(0, 5).map((s) => repName(s.repId))
  const lastMotion = doc.motions[doc.motions.length - 1]
  const closedVotes = doc.votes.filter((v) => v.status === 'cerrada')
  const lastVote = closedVotes[closedVotes.length - 1]
  return {
    conference: `${doc.name} · ${doc.edition}`,
    committee: `${doc.committee.abbr} — ${doc.committee.name}`,
    agenda: doc.agenda,
    activeTopic: doc.activeTopic,
    sessionLabel: session ? `Día ${session.day} · ${session.label}` : 'Sin sesión',
    sessionStatus: session?.status ?? '—',
    currentSpeaker: current ? repName(current.repId) : undefined,
    nextSpeakers: next,
    lastMotion: lastMotion ? { type: lastMotion.type, rep: repName(lastMotion.repId), status: lastMotion.status } : undefined,
    lastVote: lastVote ? { object: lastVote.objectLabel, result: tallyVote(lastVote).result, favor: tallyVote(lastVote).favor, contra: tallyVote(lastVote).contra, abstencion: tallyVote(lastVote).abstencion } : undefined,
  }
}

/* ─── CSV seguro para hojas de cálculo ─── */

export function csvCell(v: string | number | null | undefined): string {
  let s = v === null || v === undefined ? '' : String(v)
  // Neutraliza fórmulas: =, +, -, @, |, % al inicio (tras espacios opcionales).
  if (/^\s*[=+\-@|%]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export function toCsv(headers: string[], rows: (string | number | null)[][]): string {
  const lines = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))]
  return '\uFEFF' + lines.join('\r\n')
}

/* ─── Respaldo: exportar / validar / importar ─── */

function fnvHash(str: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export interface BackupFile {
  app: 'soped-command'
  schemaVersion: number
  exportedAt: string
  includesDocuments: boolean
  checksum: string
  doc: CommandDoc
}

export function createBackup(doc: CommandDoc): BackupFile {
  const includesDocuments = [...doc.positionPapers, ...doc.projects].some((d: any) =>
    (d.versions ?? []).some((v: DocVersion) => !!v.dataUrl))
  const payload = JSON.stringify(doc)
  return { app: 'soped-command', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), includesDocuments, checksum: fnvHash(payload), doc }
}

export function validateBackup(raw: unknown): { ok: boolean; errors: string[]; summary?: string; doc?: CommandDoc } {
  const errors: string[] = []
  if (!raw || typeof raw !== 'object') return { ok: false, errors: ['El archivo no es un objeto válido.'] }
  const b = raw as BackupFile
  if (b.app !== 'soped-command') errors.push('Marca de aplicación no reconocida.')
  if (b.schemaVersion !== SCHEMA_VERSION) errors.push(`Versión de esquema no soportada: ${String(b.schemaVersion)} (esperada ${SCHEMA_VERSION}).`)
  if (!b.doc || typeof b.doc !== 'object') errors.push('Falta el documento de la conferencia.')
  if (errors.length) return { ok: false, errors }
  const doc = b.doc
  const expected = fnvHash(JSON.stringify(doc))
  if (b.checksum !== expected) errors.push('La suma de integridad no coincide: el respaldo pudo modificarse o está incompleto.')
  if (!doc.id || !doc.name) errors.push('El documento no identifica la conferencia.')
  if (!Array.isArray(doc.representations) || !Array.isArray(doc.sessions)) errors.push('Estructura interna incompleta.')
  const ids = new Set<string>()
  for (const r of doc.representations ?? []) {
    if (ids.has(r.id)) errors.push(`Representación duplicada: ${r.id}`)
    ids.add(r.id)
  }
  if (errors.length) return { ok: false, errors }
  const summary = `Conferencia «${doc.name}» (${doc.edition}) · Comité ${doc.committee.abbr} · ${doc.representations.length} representaciones · ${doc.sessions.length} sesiones · Rev. ${doc.revision} · Documentos incluidos: ${b.includesDocuments ? 'sí' : 'no (solo referencias)'}`
  return { ok: true, errors: [], summary, doc }
}
