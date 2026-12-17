/**
 * Persistencia de SoPeD Command.
 *
 * - Local (siempre): documento completo en localStorage por conferencia,
 *   con autoguardado y recuperación tras recarga/cierre.
 * - Servidor (opcional): sincronización a Firestore
 *   `munCommand/{conferenceId}` cuando hay una sesión de Firebase activa.
 *   Sin sesión o ante un error de red/reglas, el estado se reporta como
 *   «pendiente de sincronizar» — nunca como confirmado.
 *
 * Las reglas de seguridad del servidor deben limitar el documento a
 * perfiles autorizados (ver docs/soped-command.md); este cliente filtra
 * además la vista por perfil, pero la garantía multiusuario real exige
 * esas reglas en el despliegue.
 */
import type { CommandDoc } from './core'

const INDEX_KEY = 'soped-command:index:v1'
const docKey = (id: string) => `soped-command:doc:v1:${id}`
export const ACTIVE_KEY = 'soped-command:active:v1'

export interface StoredConferenceRef { id: string; name: string; edition: string; committee: string; updatedAt: string }

export function listConferences(): StoredConferenceRef[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY)
    return raw ? (JSON.parse(raw) as StoredConferenceRef[]) : []
  } catch { return [] }
}

export function loadConference(id: string): CommandDoc | null {
  try {
    const raw = localStorage.getItem(docKey(id))
    return raw ? (JSON.parse(raw) as CommandDoc) : null
  } catch { return null }
}

export function loadActiveConference(): CommandDoc | null {
  try {
    const id = localStorage.getItem(ACTIVE_KEY)
    return id ? loadConference(id) : null
  } catch { return null }
}

export function saveConferenceLocal(doc: CommandDoc): void {
  localStorage.setItem(docKey(doc.id), JSON.stringify(doc))
  const refs = listConferences().filter((r) => r.id !== doc.id)
  refs.unshift({ id: doc.id, name: doc.name, edition: doc.edition, committee: doc.committee.abbr, updatedAt: doc.updatedAt })
  localStorage.setItem(INDEX_KEY, JSON.stringify(refs.slice(0, 50)))
  try { localStorage.setItem(ACTIVE_KEY, doc.id) } catch { /* noop */ }
}

export type SyncStatus = 'sin-servidor' | 'sincronizado' | 'pendiente' | 'error' | 'conflicto'

const deviceId = (): string => {
  try {
    let d = localStorage.getItem('soped-command:device')
    if (!d) { d = `dev-${Math.random().toString(36).slice(2, 10)}`; localStorage.setItem('soped-command:device', d) }
    return d
  } catch { return 'dev-unknown' }
}
export const getDeviceId = deviceId

/**
 * Intenta confirmar el documento en Firestore.
 * Devuelve 'sin-servidor' si no hay sesión iniciada (estado local válido),
 * 'conflicto' si el servidor tiene una revisión mayor de otro dispositivo.
 */
export async function syncConference(doc: CommandDoc): Promise<{ status: SyncStatus; detail: string }> {
  try {
    const [{ auth, db, isFirebaseConfigured }, firestore] = await Promise.all([
      import('@/lib/firebase'),
      import('firebase/firestore'),
    ])
    if (!isFirebaseConfigured || !auth || !db) {
      return { status: 'sin-servidor', detail: 'Servidor no configurado: guardado solo local.' }
    }
    const user = auth.currentUser
    if (!user) return { status: 'sin-servidor', detail: 'Sin sesión de servidor: guardado solo local.' }
    const ref = firestore.doc(db, 'munCommand', doc.id)
    const snap = await firestore.getDoc(ref)
    if (snap.exists()) {
      const server = snap.data() as { revision?: number; updatedByDevice?: string }
      if ((server.revision ?? 0) > doc.revision && server.updatedByDevice !== deviceId()) {
        return { status: 'conflicto', detail: `El servidor tiene la revisión ${server.revision} (otro dispositivo). Exporta un respaldo antes de continuar.` }
      }
    }
    await firestore.setDoc(ref, {
      doc,
      revision: doc.revision,
      updatedAt: firestore.serverTimestamp(),
      updatedBy: user.uid,
      updatedByDevice: deviceId(),
    })
    return { status: 'sincronizado', detail: 'Confirmado en servidor.' }
  } catch (e) {
    return { status: 'error', detail: `No se pudo sincronizar: ${e instanceof Error ? e.message : 'error de red o permisos'}. El guardado local se conserva.` }
  }
}

export function acquireControl(doc: CommandDoc, holder: string, ttlMs = 90_000): CommandDoc['controlLease'] {
  const now = Date.now()
  const existing = doc.controlLease
  if (existing && existing.deviceId !== deviceId() && new Date(existing.expiresAt).getTime() > now) {
    return existing // ocupado por otro dispositivo
  }
  return {
    holder,
    deviceId: deviceId(),
    acquiredAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlMs).toISOString(),
  }
}
