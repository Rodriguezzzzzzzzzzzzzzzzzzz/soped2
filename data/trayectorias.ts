/**
 * Trayectorias SoPeD — modelo de contenido.
 *
 * Una historia solo es publicable si cuenta con:
 * - nombre completo
 * - fotografía real identificada (sin genéricas ni rostros generados)
 * - relación con SoPeD
 * - experiencia o logro verificable
 * - relato breve y específico
 * - autorización de publicación (y cita textual solo si es auténtica)
 *
 * Mientras no existan historias documentadas, la lista permanece vacía y
 * la sección no se muestra en el recorrido principal (ver
 * components/institucional/Trayectorias.tsx y docs/trayectorias-soped.md).
 */
export interface Trayectoria {
  nombre: string
  /** Ruta de la fotografía real identificada, o null si aún no existe. */
  fotografia: string | null
  /** Ej.: «Delegada en SoPeD MUN 2025». Debe ser verificable. */
  relacionConSoped: string
  /** Experiencia o logro concreto y comprobable. */
  experienciaVerificable: string
  /** Relato breve y específico (2–4 líneas). */
  relato: string
  /** Cita textual solo si es auténtica y está autorizada. */
  citaAutorizada?: string
}

/**
 * Sin historias documentadas todavía. No poblar con casos ficticios ni
 * convertir automáticamente a integrantes del Directorio en «casos de
 * éxito»: ocupar un cargo no demuestra un resultado.
 */
export const TRAYECTORIAS_PUBLICABLES: Trayectoria[] = []
