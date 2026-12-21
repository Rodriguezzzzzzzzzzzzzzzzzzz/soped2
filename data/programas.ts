/**
 * Datos centrales de los tres talleres de formación de SoPeD.
 *
 * Catálogo (/programas), páginas de detalle e inscripción/consulta
 * consumen esta misma fuente para evitar contradicciones.
 *
 * Los campos comerciales (`pendientes`) son null hasta que la institución
 * confirme modalidad, duración, fechas, sede y precio: la interfaz los
 * muestra como "por confirmar" y ofrece consulta por WhatsApp.
 */

export interface ModuloContenido {
  nombre: string
  resumen: string
  temas: string[]
  actividad: string
}

export interface Programa {
  id: string
  slug: string
  nombre: string
  area: string
  descripcion: string
  descripcionLarga: string
  destacados: string[]
  interes: string
  comoSeTrabaja: string
  publico: string
  imagen: { src: string; alt: string; width: number; height: number }
  contenidos: ModuloContenido[]
  desarrollo: {
    parrafo: string
    pasos: { titulo: string; desc: string }[]
  }
  estado: 'inscripcion-abierta' | 'proxima-edicion' | 'cerrada'
  pendientes: {
    modalidad: string | null
    duracion: string | null
    proximaEdicion: string | null
    sede: string | null
    precio: string | null
  }
}

export const programas: Programa[] = [
  {
    id: 'mun-workshop',
    slug: 'mun-workshop',
    nombre: 'MUN Workshop',
    area: 'Diplomacia y negociación',
    descripcion:
      'Prepárate para participar en Modelos de Naciones Unidas mediante formación en procedimiento, redacción diplomática y negociación en comité.',
    descripcionLarga:
      'Un programa intensivo para formar delegados completos: reglas de procedimiento, redacción diplomática, negociación multilateral y estrategia en comité. Es un taller de formación, distinto de la conferencia SoPeD MUN.',
    destacados: ['Reglas de procedimiento y documentos diplomáticos.', 'Negociación y construcción de consensos.', 'Simulación y estrategia en comité.'],
    interes: 'Para quienes quieren iniciarse o prepararse como delegados MUN.',
    comoSeTrabaja: 'Aprende mediante ejercicios guiados y simulaciones de comité: negocia, redacta documentos diplomáticos y practica la respuesta a crisis, con retroalimentación sobre tu desempeño.',

    publico:
      'Estudiantes escolares y universitarios que quieren iniciarse o prepararse como delegados MUN.',
    imagen: {
      src: '/img/team/lucero.jpg',
      alt: 'Delegada de SoPeD frente a un panel con emblemas de Naciones Unidas',
      width: 626,
      height: 628,
    },
    contenidos: [
      {
        nombre: 'Fundamentos y procedimiento',
        resumen: 'El sistema de comités, los roles y las reglas de una sesión.',
        temas: [
          'Estructura de comités y roles del delegado.',
          'Reglas de procedimiento: mociones, puntos y votaciones.',
          'Protocolo diplomático en sesión.',
        ],
        actividad: 'Ejercicios guiados de procedimiento con retroalimentación inmediata.',
      },
      {
        nombre: 'Redacción diplomática',
        resumen: 'Documentos oficiales con lenguaje diplomático.',
        temas: [
          'Notas de posición.',
          'Resoluciones y enmiendas.',
          'Notas diplomáticas y documentos de trabajo.',
        ],
        actividad: 'Redacción y revisión de documentos propios de un comité.',
      },
      {
        nombre: 'Negociación y consensos',
        resumen: 'Estrategias para construir acuerdos entre delegaciones.',
        temas: [
          'Negociación bilateral y multilateral.',
          'Construcción de consensos y bloques.',
          'Manejo de crisis y bloqueos en comité.',
        ],
        actividad: 'Negociación en comité con delegaciones y tópicos asignados.',
      },
      {
        nombre: 'Simulación y estrategia en comité',
        resumen: 'Un comité simulado completo, con evaluación final.',
        temas: [
          'Posicionamiento y estrategia de intervención.',
          'Liderazgo dentro del comité.',
          'Evaluación individual del desempeño.',
        ],
        actividad: 'Simulación final con crisis controlada y retroalimentación individualizada.',
      },
    ],
    desarrollo: {
      parrafo:
        'Cada sesión está diseñada para simular las condiciones reales de un comité, con delegaciones, resoluciones, crisis y negociaciones multilaterales. Al finalizar, los participantes han negociado, redactado documentos diplomáticos, enfrentado crisis y recibido retroalimentación individualizada de instructores con experiencia competitiva nacional.',
      pasos: [
        { titulo: 'Fundamentos', desc: 'Introducción al sistema MUN: estructura de comités, roles, reglamento y documentación básica.' },
        { titulo: 'Práctica guiada', desc: 'Sesiones dirigidas donde aplicas los conceptos en ejercicios controlados con retroalimentación inmediata.' },
        { titulo: 'Simulación', desc: 'Comité simulado completo con delegaciones asignadas, tópico real y crisis controlada.' },
        { titulo: 'Retroalimentación', desc: 'Análisis detallado de desempeño por parte de instructores con experiencia competitiva nacional.' },
        { titulo: 'Evaluación', desc: 'Cierre con evaluación individualizada y certificación académica que acredita tu formación.' },
      ],
    },
    estado: 'proxima-edicion',
    pendientes: { modalidad: null, duracion: null, proximaEdicion: null, sede: null, precio: null },
  },
  {
    id: 'argumentacion-y-persuasion',
    slug: 'argumentacion-y-persuasion',
    nombre: 'Argumentación & Persuasión',
    area: 'Argumentación y pensamiento crítico',
    descripcion:
      'Aprende a construir, analizar y defender argumentos mediante ejercicios de razonamiento, retórica y debate.',
    descripcionLarga:
      'Un programa para desarrollar pensamiento crítico, dominio de la retórica y capacidad de persuadir con argumentos sólidos en cualquier contexto.',
    destacados: ['Estructura argumentativa y uso de evidencia.', 'Identificación de falacias y refutación.', 'Retórica y persuasión ética.'],
    interes: 'Para quienes quieren dar mayor solidez a sus ideas y defenderlas con claridad.',
    comoSeTrabaja: 'Aprende construyendo argumentos paso a paso, analizando falacias y debatiendo con retroalimentación sobre tu desempeño.',

    publico:
      'Estudiantes escolares y universitarios, además de profesionales y líderes que necesitan argumentar con solidez en su ámbito académico, laboral o público.',
    imagen: {
      src: '/img/team/pedro.jpg',
      alt: 'Estudiante de SoPeD en un campus universitario',
      width: 1000,
      height: 1333,
    },
    contenidos: [
      {
        nombre: 'Construcción argumentativa',
        resumen: 'Premisas, evidencia y conclusión: la base de todo argumento.',
        temas: [
          'Estructura lógica del argumento.',
          'Tipos de razonamiento y uso de evidencia.',
          'Construcción de contraargumentos.',
        ],
        actividad: 'Ejercicios guiados de construcción de argumentos.',
      },
      {
        nombre: 'Falacias y refutación',
        resumen: 'Identificar errores lógicos y responderlos con precisión.',
        temas: [
          'Falacias más comunes en el debate.',
          'Refutación estructurada.',
          'Evaluación de argumentos ajenos con rigor y objetividad.',
        ],
        actividad: 'Análisis de casos y refutación en ejercicios controlados.',
      },
      {
        nombre: 'Retórica y persuasión ética',
        resumen: 'Ethos, pathos y logos aplicados a contextos formales.',
        temas: [
          'Figuras retóricas y lenguaje figurado.',
          'Persuasión ética en contextos competitivos y públicos.',
          'Elegancia verbal y precisión expresiva.',
        ],
        actividad: 'Prácticas persuasivas supervisadas con retroalimentación.',
      },
      {
        nombre: 'Pensamiento crítico y debate',
        resumen: 'Análisis, cuestionamiento y síntesis en enfrentamientos reales.',
        temas: [
          'Análisis y síntesis de posiciones.',
          'Debates controlados en un entorno competitivo supervisado.',
          'Retroalimentación personalizada del desempeño argumentativo.',
        ],
        actividad: 'Debates estructurados con evaluación integral al cierre.',
      },
    ],
    desarrollo: {
      parrafo:
        'El aprendizaje es activo: cada sesión combina teoría de la argumentación con práctica dirigida. Los participantes construyen argumentos, identifican falacias ajenas y enfrentan debates controlados con retroalimentación específica de instructores especializados.',
      pasos: [
        { titulo: 'Fundamentos teóricos', desc: 'Introducción a la teoría de la argumentación: estructura lógica, tipos de razonamiento y principios de la retórica clásica.' },
        { titulo: 'Ejercicios guiados', desc: 'Práctica dirigida de construcción de argumentos, identificación de falacias y aplicación de técnicas persuasivas en ejercicios controlados.' },
        { titulo: 'Debates controlados', desc: 'Enfrentamientos argumentativos estructurados donde aplicas lo aprendido en un entorno competitivo supervisado.' },
        { titulo: 'Feedback estructurado', desc: 'Análisis detallado de tu desempeño argumentativo con retroalimentación personalizada de instructores especializados.' },
        { titulo: 'Evaluación y certificación', desc: 'Cierre con evaluación integral de habilidades argumentativas y certificación oficial de SoPeD.' },
      ],
    },
    estado: 'proxima-edicion',
    pendientes: { modalidad: null, duracion: null, proximaEdicion: null, sede: null, precio: null },
  },
  {
    id: 'oratoria-workshop',
    slug: 'oratoria-workshop',
    nombre: 'Oratoria Workshop',
    area: 'Comunicación oral',
    descripcion:
      'Desarrolla tu voz, presencia y capacidad de organizar un discurso mediante práctica de exposición ante público.',
    descripcionLarga:
      'Un taller centrado en cómo se comunica: voz, presencia escénica, estructura del discurso y relación con el público, mediante práctica constante frente a audiencia real.',
    destacados: ['Técnica vocal y comunicación no verbal.', 'Estructura del discurso.', 'Presencia escénica y manejo del público.'],
    interes: 'Para quienes quieren desenvolverse con mayor seguridad en exposiciones y presentaciones.',
    comoSeTrabaja: 'Aprende con ejercicios vocales, práctica de exposición frente a público y retroalimentación sobre tu presentación.',

    publico:
      'Escolares que quieren perder el miedo escénico, universitarios que exponen en sustentaciones y presentaciones, y profesionales o líderes que comunican ante equipos y públicos.',
    imagen: {
      src: '/img/team/andre.jpg',
      alt: 'Integrante de SoPeD en traje formal durante una actividad académica',
      width: 800,
      height: 800,
    },
    contenidos: [
      {
        nombre: 'Voz y técnica vocal',
        resumen: 'Proyección, modulación, ritmo y pausa.',
        temas: [
          'Respiración, proyección y modulación.',
          'Ritmo, pausas y énfasis.',
          'La voz como instrumento de persuasión.',
        ],
        actividad: 'Ejercicios vocales guiados en cada sesión.',
      },
      {
        nombre: 'Presencia y comunicación no verbal',
        resumen: 'Postura, gestualidad, mirada y movimiento.',
        temas: [
          'Postura y lenguaje corporal.',
          'Gestualidad, expresiones faciales y mirada.',
          'Construcción de autoridad desde la presencia física.',
        ],
        actividad: 'Práctica escénica frente al grupo con observación guiada.',
      },
      {
        nombre: 'Estructura del discurso',
        resumen: 'Organizar ideas: apertura, desarrollo y cierre.',
        temas: [
          'Apertura, desarrollo y cierre del discurso.',
          'Organización de ideas con claridad y fluidez.',
          'Aperturas y cierres con intención.',
        ],
        actividad: 'Preparación y ensayo de un discurso propio.',
      },
      {
        nombre: 'Exposición y manejo del público',
        resumen: 'Conectar con la audiencia y sostener la presentación.',
        temas: [
          'Lectura del ambiente y control del espacio.',
          'Manejo de preguntas e improvisación.',
          'Presentación final evaluada por instructores.',
        ],
        actividad: 'Presentaciones frente a audiencia real con retroalimentación detallada.',
      },
    ],
    desarrollo: {
      parrafo:
        'El taller parte de un diagnóstico de tu punto de partida y combina técnica con práctica escénica constante: presentaciones frente al grupo, retroalimentación inmediata y un estilo oratorio propio que se construye sesión a sesión.',
      pasos: [
        { titulo: 'Diagnóstico', desc: 'Evaluación inicial de habilidades oratorias para identificar fortalezas, áreas de mejora y establecer una línea de base personal.' },
        { titulo: 'Técnicas', desc: 'Sesiones enfocadas en técnica vocal, lenguaje corporal, estructura del discurso y manejo escénico con ejercicios especializados.' },
        { titulo: 'Práctica escénica', desc: 'Presentaciones frente al grupo con retroalimentación inmediata. Cada participante desarrolla su propio estilo oratorio.' },
        { titulo: 'Feedback', desc: 'Retroalimentación detallada y personalizada sobre cada aspecto de la presentación, con métricas concretas de mejora.' },
        { titulo: 'Evaluación', desc: 'Presentación final evaluada por instructores, con certificación oficial SoPeD que acredita tu nivel de competencia oratoria.' },
      ],
    },
    estado: 'proxima-edicion',
    pendientes: { modalidad: null, duracion: null, proximaEdicion: null, sede: null, precio: null },
  },
]


/** Número institucional de WhatsApp (confirmado) y enlace de consulta por programa. */
export const WHATSAPP_NUMERO = '51926553131'

export function whatsappConsulta(programa: Programa): string {
  const texto = `Hola, me interesa el programa ${programa.nombre} de SoPeD. ¿Podrían indicarme la próxima fecha, los horarios, la modalidad y la inversión? Gracias.`
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`
}

/** Consultas de membresía por WhatsApp (destino real y honesto, sin formularios cerrados). */
export type TipoMembresia = 'individual' | 'institucional' | 'staff'

export function whatsappMembresia(tipo: TipoMembresia): string {
  const textos: Record<TipoMembresia, string> = {
    individual:
      'Hola, me interesa la membresía individual de SoPeD. Quisiera conocer los requisitos, beneficios, vigencia e inversión.',
    institucional:
      'Hola, represento a una institución y me interesa la membresía institucional de SoPeD. Quisiera conocer los requisitos, condiciones y proceso de afiliación.',
    staff:
      'Hola, me interesa colaborar con SoPeD como staff o voluntario. Quisiera conocer las convocatorias y cómo postular.',
  }
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textos[tipo])}`
}
