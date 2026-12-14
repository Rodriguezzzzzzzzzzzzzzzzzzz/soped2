// Pruebas del núcleo de SoPeD Command (datos sintéticos).
// Ejecutar: node --experimental-strip-types scripts/test-command.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require2 = createRequire(import.meta.url)
const ts = require2('typescript')
const src = readFileSync(new URL('../lib/command/core.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
writeFileSync('/tmp/soped-command-core.mjs', js)
const {
  createConferenceDoc, buildSessions, ppTotal, ppAporte, openingTotal, openingAporte,
  prTotal, dailySubtotal, consolidate, maxBase, quorumInfo, tallyVote, majorityNeeded,
  buildProjectorView, toCsv, createBackup, validateBackup, speakerElapsedMs,
} = await import('/tmp/soped-command-core.mjs')

let passed = 0, failed = 0
const eq = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (ok) passed++; else { failed++; console.log(`FAIL ${name}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`) }
}
const ok = (name, cond) => { if (cond) passed++; else { failed++; console.log(`FAIL ${name}`) } }

// ── Conferencia base: 3 días, 7 sesiones por defecto ──
const doc = createConferenceDoc({ name: 'SOPEDMUN Sintético', edition: '2027', committeeAbbr: 'CSNU', committeeName: 'Consejo de Seguridad' })
eq('sesiones por defecto', buildSessions(doc.calendar, []).length, 7)
eq('maxBase 3 días', maxBase(doc), 125)

doc.representations = [
  { id: 'r1', name: 'Perú', institution: 'Colegio Sintético', category: 'escolar', delegates: [
    { id: 'd1', name: 'Ana', votingEnabled: true }, { id: 'd2', name: 'Bruno', votingEnabled: true }] },
  { id: 'r2', name: 'Francia', institution: 'Colegio Sintético', category: 'escolar', delegates: [
    { id: 'd3', name: 'Claire', votingEnabled: true }] },
  { id: 'r3', name: 'Japón', institution: 'Universidad Sintética', category: 'universitaria', delegates: [
    { id: 'd4', name: 'Kenji', votingEnabled: false }] },
]
doc.sessions = buildSessions(doc.calendar, doc.representations)

// PP: 4+4+3+4+5 = 20 -> aporte 10 (máximos)
const ppEv = { ppId: 'pp1', versionId: 'v1', investigacion: 4, redaccion: 4, estructura: 3, lenguaje: 4, soluciones: 5, evaluator: 'Mesa', observations: '', at: '' }
eq('PP total máx', ppTotal(ppEv), 20); eq('PP aporte máx', ppAporte(ppEv), 10)
eq('PP pendiente (null) ≠ 0', ppTotal({ ...ppEv, lenguaje: null }), null)
eq('PP fuera de rango', ppTotal({ ...ppEv, soluciones: 6 }), null)

// Opening: 3+3+2 = 8 -> aporte 5
const opEv = { unitId: 'x', repId: 'r2', sessionId: 'd1-s1', category: 'escolar', projectName: '', solucion: 3, oratoria: 3, innovacion: 2, annotations: '', evaluator: '', at: '' }
eq('Opening total máx', openingTotal(opEv), 8); eq('Opening aporte máx', openingAporte(opEv), 5)

// PR: 4+3+2+1 = 10; drafting >0 sin evidencia -> inválido
const prEv = { id: 'e1', projectId: 'pr1', unitId: 'x', repId: 'r1', exposicion: 4, responde: 3, pregunta: 2, drafting: 1, draftingEvidence: 'Salió a drafting 10:15–10:40 con autorización', evaluator: '', at: '' }
eq('PR total máx', prTotal(prEv), 10)
eq('PR drafting sin evidencia', prTotal({ ...prEv, draftingEvidence: '  ' }), null)

// Diario: 6×5 = 30
const dayEv = { unitId: 'x', day: 1, caracterizacion: 5, oratoria: 5, negociacion: 5, mociones: 5, participacion: 5, updates: 5, diplomacia: 8, diplomaciaObs: '', evaluator: '', at: '' }
eq('Diario subtotal máx', dailySubtotal(dayEv), 30)

// Mayorías
eq('simple de 10', majorityNeeded('simple', 10), 6)
eq('simple de 9', majorityNeeded('simple', 9), 5)
eq('dos tercios de 10', majorityNeeded('dos-tercios', 10), 7)

// Quórum: 3 reps, 50% -> 2 presentes
const s1 = doc.sessions[0]
s1.rollcall[0].status = 'presente-votando'; s1.rollcall[1].status = 'presente'
eq('quórum ok', quorumInfo(doc, s1), { present: 2, needed: 2, hasQuorum: true, total: 3 })

// Votación: electores r1,r2,r3; favor 2 contra 1 abst 0; sin abstenciones -> necesita 2
const vote = { id: 'v1', sessionId: 'd1-s1', objectLabel: 'PR-1', kind: 'sustantiva', electorRepIds: ['r1', 'r2', 'r3'], quorumNeeded: 2, presentCount: 3, majority: 'simple', denominator: 'sin-abstenciones', abstentionsAllowed: true, votes: { r1: 'favor', r2: 'contra', r3: 'favor' }, status: 'cerrada', openedAt: '', openedBy: 'Mesa' }
eq('voto aprobado', tallyVote(vote).result, 'aprobada')
eq('voto sin quórum', tallyVote({ ...vote, quorumNeeded: 4 }).result, 'sin-quorum')

// Consolidación completa (unidad por representación para la doble de Perú)
doc.evaluationUnit = 'representacion'
doc.positionPapers = [{ id: 'pp1', repId: 'r2', authorPersonIds: [], topic: 'T1', versions: [], currentVersionId: 'v1', status: 'evaluado' }]
doc.ppEvaluations = [ppEv]
doc.openingEvaluations = [{ ...opEv, unitId: 'rep:r2' }]
doc.prEvaluations = [{ ...prEv, unitId: 'rep:r2', repId: 'r2' }]
doc.dailyEvaluations = [1, 2, 3].map((day) => ({ ...dayEv, unitId: 'rep:r2', day, diplomacia: 9 }))
const fr = consolidate(doc).find((c) => c.unitId === 'rep:r2')
eq('consolidado base', fr.base, 10 + 5 + 10 + 90 + 9)
eq('consolidado /100', fr.sobre100, 99.2)
eq('consolidado /20', fr.sobre20, 19.84)
eq('sin pendientes', fr.pending, false)
const pe = consolidate(doc).find((c) => c.unitId === 'rep:r1')
eq('Perú pendiente', pe.pending, true); eq('Perú base null', pe.base, null)

// Proyección saneada: sin claves privadas
const proj = buildProjectorView(doc, 'd1-s1')
const projJson = JSON.stringify(proj)
ok('proyección sin notas ni puntajes', !/diplomaciaObs|evaluator|annotations|punt/.test(projJson) && !('pp' in proj))

// CSV: neutraliza fórmulas
const csv = toCsv(['A', 'B'], [['=2+2', 'x,y'], ['ok', null]])
ok('CSV neutraliza fórmula', csv.includes(`"'=2+2"`))
ok('CSV comillas', csv.includes('"x,y"'))

// Cronómetro por segmentos
eq('speaker elapsed', speakerElapsedMs({ segments: [{ start: 0, end: 60000 }, { start: 100000, end: null }] }, 160000), 120000)

// Respaldo: integridad y validación
const backup = createBackup(doc)
eq('backup válido', validateBackup(backup).ok, true)
const tampered = JSON.parse(JSON.stringify(backup)); tampered.doc.name = 'Alterado'
eq('backup alterado rechazado', validateBackup(tampered).ok, false)
eq('backup esquema incorrecto', validateBackup({ ...backup, schemaVersion: 99 }).ok, false)

// ── Regresión §2: sesiones, votaciones y proyectos ──
const {
  startNextSession, finalizeSession, resumeSession, activeSession, nextSessionSeq,
  validateVoteCast, validateVoteConfirmation, canTransitionPR, applyVoteResultToProject,
  canSpeakerStart, migrateDoc,
} = await import('/tmp/soped-command-core.mjs')

const d2 = createConferenceDoc({ name: 'Regresión', edition: '2027', committeeAbbr: 'AGONU', committeeName: 'Asamblea General' })
d2.representations = [
  { id: 'r1', name: 'Perú', institution: '', category: 'escolar', delegates: [{ id: 'd1', name: 'Ana', votingEnabled: true }] },
  { id: 'r2', name: 'Francia', institution: '', category: 'escolar', delegates: [{ id: 'd2', name: 'Claire', votingEnabled: true }] },
  { id: 'r3', name: 'Observador X', institution: '', category: 'otra', isObserver: true, delegates: [] },
]
d2.sessions = []
const sFirst = startNextSession(d2, { day: 1 })
eq('primera sesión automática seq=1', sFirst.session?.seq, 1)
eq('primera sesión en-curso', sFirst.session?.status, 'en-curso')
sFirst.session.rollcall[0].status = 'presente-votando'
sFirst.session.rollcall[1].status = 'presente'
eq('hay una activa', activeSession(d2)?.id, sFirst.session.id)
eq('segunda activa bloqueada', startNextSession(d2, { day: 1 }).ok, false)
// Orador sin asistencia registrada: r3 sin registrar
eq('orador sin asistencia bloqueado', canSpeakerStart(d2, sFirst.session.id, 'r3').ok, false)
sFirst.session.rollcall[1].status = 'ausente'
eq('orador ausente bloqueado', canSpeakerStart(d2, sFirst.session.id, 'r2').ok, false)
sFirst.session.rollcall[1].status = 'presente'
eq('orador presente ok', canSpeakerStart(d2, sFirst.session.id, 'r2').ok, true)

// Votación: presente-y-votando no puede abstenerse; observador excluido por validación
const vReg = { id: 'vx', sessionId: sFirst.session.id, objectLabel: 'PR-X', kind: 'sustantiva', electorRepIds: ['r1', 'r2'], quorumNeeded: 1, presentCount: 2, majority: 'simple', denominator: 'sin-abstenciones', abstentionsAllowed: true, votes: {}, status: 'abierta', openedAt: '', openedBy: 'Mesa' }
eq('PYV no se abstiene', validateVoteCast(d2, vReg, 'r1', 'abstencion').ok, false)
eq('presente sí puede abstenerse', validateVoteCast(d2, vReg, 'r2', 'abstencion').ok, true)
eq('confirmación incompleta bloqueada', validateVoteConfirmation(vReg).ok, false)
const vDone = { ...vReg, votes: { r1: 'favor', r2: 'favor' } }
eq('confirmación completa ok', validateVoteConfirmation(vDone).ok, true)
eq('empate explícito rechazada', tallyVote({ ...vDone, votes: { r1: 'favor', r2: 'contra' } }).result, 'rechazada')
eq('denominador cero no engaña', tallyVote({ ...vDone, votes: { r1: 'abstencion', r2: 'abstencion' } }).result, 'sin-votos-validos')

// Proyecto: no saltar de borrador a aprobado por votación
eq('borrador→aprobado-votación prohibido', canTransitionPR('borrador', 'aprobado-votacion'), false)
eq('aprobado-formato→introducido ok', canTransitionPR('aprobado-formato', 'introducido'), true)
const prX = { id: 'prx', title: 'PR regresión', topic: '', sponsorRepIds: [], signatoryRepIds: [], authors: '', versions: [{ id: 'pv1', label: 'v1', uploadedAt: '', uploadedBy: '' }], officialVersionId: 'pv1', status: 'en-votacion', observations: [] }
d2.projects = [prX]
const vPr = { ...vDone, id: 'vpr', objectLabel: 'Aprobar PR-X', objectVersionId: 'pv1', status: 'cerrada' }
eq('resultado aplicado solo con votación cerrada y versión oficial', applyVoteResultToProject(d2, vPr), true)
eq('proyecto adoptado por votación', prX.status, 'aprobado-votacion')
eq('votación abierta no adopta', applyVoteResultToProject(d2, { ...vPr, status: 'abierta' }), false)

// Cierre de sesión: bloqueado con votación abierta; idempotente al repetir
d2.votes = [vReg]
eq('cierre bloqueado con votación abierta', finalizeSession(d2, sFirst.session.id).ok, false)
d2.votes = []
eq('cierre ok sin votación abierta', finalizeSession(d2, sFirst.session.id).ok, true)
eq('cierre idempotente', finalizeSession(d2, sFirst.session.id).ok, true)
eq('did not duplicate sessions', d2.sessions.length, 1)
const sNext = startNextSession(d2, { day: 1, idempotencyKey: 'k-next-1' })
eq('siguiente automática seq=2', sNext.session?.seq, 2)
eq('siguiente con asistencia nueva sin registrar', sNext.session.rollcall.every((e) => e.status === 'sin-registrar'), true)
const sDup = startNextSession(d2, { day: 1, idempotencyKey: 'k-next-1' })
eq('reintento idempotente misma sesión', sDup.session?.id, sNext.session.id)
eq('siguiente seq helper', nextSessionSeq(d2), 3)

// Migración hereda seq a documentos antiguos
const legacy = createConferenceDoc({ name: 'Legacy', edition: '2026', committeeAbbr: 'CSNU', committeeName: 'CS' })
legacy.sessions[0].status = 'cerrada'; legacy.sessions[1].status = 'en-curso'
delete legacy.sessions[0].seq; delete legacy.sessions[1].seq; delete legacy.sessions[2].seq
migrateDoc(legacy)
eq('migración asigna seq solo a iniciadas', [legacy.sessions[0].seq, legacy.sessions[1].seq, legacy.sessions[2].seq], [1, 2, undefined])

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
