# Trayectorias SoPeD — datos necesarios para activarla

Estado: **preparada, no publicada**. El componente
`components/institucional/Trayectorias.tsx` y el modelo
`data/trayectorias.ts` están listos; con `TRAYECTORIAS_PUBLICABLES`
vacía la sección no se renderiza en `/nosotros` (sin huecos vacíos ni
historias ficticias). Para previsualizarla localmente, montar
`<Trayectorias preview />` en una ruta temporal de revisión.

Para activar la sección se necesita, por cada historia:

1. Nombre completo de la persona.
2. Fotografía real identificada (archivo en `public/`, correspondencia
   verificada; nunca una imagen genérica ni un rostro generado).
3. Relación con SoPeD (programa, rol y edición verificables).
4. Experiencia o logro concreto y comprobable (concurso, conferencia,
   cargo ejercido en una edición concreta, etc.).
5. Relato breve y específico (2–4 líneas), sin frases vacías.
6. Autorización de publicación de la persona; la cita textual solo si
   es auténtica y está autorizada.

Notas:

- No convertir automáticamente a integrantes del Directorio
  Institucional en «casos de éxito»: ocupar un cargo no demuestra un
  resultado académico o profesional.
- No atribuir logros a SoPeD sin evidencia; no inventar premios,
  universidades, becas ni testimonios.
- Prioridad editorial cuando exista material: una historia destacada
  y otras breves, sin carrusel automático ni tarjetas idénticas.
