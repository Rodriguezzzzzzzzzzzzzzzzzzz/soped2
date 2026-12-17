import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app"
import { getAuth, type Auth } from "firebase/auth"
import { getFirestore, type Firestore, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

/**
 * La configuración se valida antes de inicializar Firebase. En el build
 * estático de Cloudflare las variables NEXT_PUBLIC_* pueden no estar
 * disponibles; en ese caso la exportación debe completarse igual y las
 * páginas públicas deben seguir funcionando. Las funciones de autenticación
 * quedan inactivas hasta que se configuren las variables en el entorno.
 */
const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
)

function getFirebaseApp(): FirebaseApp | null {
  if (!hasFirebaseConfig) return null
  return getApps().length ? getApp() : initializeApp(firebaseConfig)
}

const app = getFirebaseApp()

export const isFirebaseConfigured = Boolean(app)
export const auth = app ? getAuth(app) : (null as unknown as Auth)
export const db = app ? getFirestore(app) : (null as unknown as Firestore)

// Obtener perfil de usuario
export async function getUserProfile(uid: string) {
  if (!db) return null

  const ref = doc(db, "users", uid)
  const snap = await getDoc(ref)

  if (!snap.exists()) return null

  return snap.data()
}

// Crear perfil de usuario si no existe
export async function createUserProfile(uid: string, email: string) {
  if (!db) return

  const ref = doc(db, "users", uid)

  await setDoc(ref, {
    uid,
    email,
    name: "Usuario",
    role: "delegate",
    organization: "SoPeD",
    createdAt: serverTimestamp()
  })
}

// Asegurar que el usuario exista en Firestore
export async function ensureUserProfile(user: { uid: string; email: string | null }) {
  if (!user?.uid || !db) return

  const ref = doc(db, "users", user.uid)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    await createUserProfile(user.uid, user.email || "")
  }

  return getUserProfile(user.uid)
}
