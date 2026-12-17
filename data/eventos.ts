/**
 * Datos centrales de los eventos públicos de SoPeD.
 *
 * SoPeD MUN (/mun/) y SoPeDebate (/debate-escolar/) ya tienen páginas
 * propias y no se modifican: este catálogo solo enlaza a ellas.
 * SoPeD Talks es el único evento documentado sin página dedicada.
 *
 * Los campos comerciales (fechas, modalidad, sede, ponentes) permanecen
 * en null hasta confirmarlos; la interfaz los muestra como
 * "por confirmar" y ofrece consulta por WhatsApp.
 */
import { WHATSAPP_NUMERO } from './programas'

export interface Evento {
  id: string
  nombre: string
  tipo: string
  descripcion: string
  publico: string
  estadoTexto: string
  href: string
  imagen?: { src: string; alt: string; width: number; height: number }
  /** Portada diseñada cuando aún no hay fotografía propia del evento. */
  portada?: { titulo: string; subtitulo: string }
}

export const eventos: Evento[] = [
  {
    id: 'mun',
    nombre: 'SoPeD MUN',
    tipo: 'Modelo de Naciones Unidas',
    descripcion:
      'Modelo de Naciones Unidas de nivel internacional. Debate diplomático, resoluciones y formación en política global.',
    publico: 'Estudiantes escolares y universitarios, y asesores de instituciones educativas.',
    estadoTexto: 'Edición 2027 · Presencial',
    href: '/mun/',
    imagen: {
      src: '/img/mun-event.jpg',
      alt: 'Bandera del Perú flameando sobre cerros',
      width: 1280,
      height: 720,
    },
  },
  {
    id: 'debate',
    nombre: 'SoPeDebate',
    tipo: 'Concurso de Debate Académico',
    descripcion:
      'El evento competitivo central de la Sociedad Peruana de Debate: rondas de argumentación formal, oratoria y análisis crítico ante un panel de jueces especializados.',
    publico: 'Instituciones educativas y sus equipos de debatientes.',
    estadoTexto: 'Ciclo 2027 activo · Categorías A, B y C',
    href: '/debate-escolar/',
    imagen: {
      src: '/img/debate-event.jpg',
      alt: 'Bandera institucional sobre un paisaje nublado',
      width: 1920,
      height: 1080,
    },
  },
  {
    id: 'talks',
    nombre: 'SoPeD Talks',
    tipo: 'Ciclo de conferencias',
    descripcion:
      'El ciclo de conferencias de SoPeD: un espacio para seguir aprendiendo sobre debate, diplomacia y pensamiento crítico.',
    publico: 'Abierto a la comunidad de SoPeD y al público interesado.',
    estadoTexto: 'Próxima edición por confirmar',
    href: '/eventos/soped-talks/',
    portada: { titulo: 'SoPeD Talks', subtitulo: 'Ciclo de conferencias' },
  },
]

export function whatsappEvento(evento: Evento): string {
  const texto = `Hola, me interesa ${evento.nombre} de SoPeD. ¿Podrían brindarme información sobre la próxima edición y cómo participar?`
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`
}

export const talks = eventos.find((e) => e.id === 'talks')!
