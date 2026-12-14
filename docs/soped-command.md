# SoPeD Command — arquitectura, ejecución y límites

Aplicación operativa para dirigir comités MUN SoPeD, en rutas aisladas
`/mun/command` y `/mun/command/projector`. No modifica las páginas
públicas ni `app/mun/[id]`, `admin`, `chair`, `session`, `comite` o
`inscripcion` (solo se reutiliza la identidad institucional ya aprobada).

## Evaluación de referencias externas

- **MUN Command (mymun.com)**: producto propietario y pago
  (1 €/usuario/día). Se estudiaron sus funciones como referencia de
  necesidades (dirección de debate, votación en vivo, documentos con
  aprobación de mesa, editor de resoluciones), sin copiar código,
  marca ni recursos.
- **MUNify CHASE**: licencia **AGPL-3.0** (copyleft fuerte para trabajo
  combinado y uso en red). Adoptarlo obligaría a publicar el código
  derivado; además su modelo (consola de chase de un solo comité con
  persistencia propia) no cubre la rúbrica SoPeD ni la evaluación
  consolidada. **Decisión: no se adopta**; se construye un módulo propio.

## Arquitectura

| Capa | Implementación |
|---|---|
| Motor de procedimiento | `lib/command/core.ts`: quórum, mayorías, cronómetro por segmentos con marcas temporales, roll call por sesión, mociones, bloques/drafting, votaciones con reglas fijadas al abrir. |
| Persistencia y recuperación | `lib/command/store.ts`: documento completo por conferencia en `localStorage` (`soped-command:doc:v1:<id>`) con índice y autoguardado (estados Guardando → Guardado local/sincronizado/pendiente/error/conflicto). Sobrevive a recargas y cierres del navegador. |
| Documentos y versiones | Position Papers y proyectos de resolución con versiones inmutables; la versión oficial se fija al introducir el proyecto; las enmiendas aprobadas generan nueva versión. Archivos (PDF/DOCX ≤ 10 MB) como data URL en el entorno local; vista previa PDF integrada, DOCX por descarga. |
| Evaluación | Rúbricas SoPeD del Excel oficial (PP /20→/10, Opening /8→/5, PR /10, diario 6×5×días, diplomacia 0–10 por día) con validación de rangos, pendiente ≠ 0 y consolidación con fórmula registrada (`soped-rubric-v1`, base 125 con 3 días, recalculable). |
| Interfaz | `components/command/CommandApp.tsx` + `command.css`: preparación guiada en 4 pasos (comité → delegaciones → sesión → revisar/iniciar, con progreso persistido y reanudación tras recarga), pase de lista dedicado y espacios separados: Asistencia · Debate (orador actual, moción guiada en 3 etapas, caucus aprobado con cronómetro persistido, votación por etapas) · Documentos (PP/PR/enmiendas) · Evaluación (rúbricas) · Registro (configuración/historial/respaldo). Transiciones de 180–280 ms, foco al cambiar de paso, anuncios `aria-live`, respeto a `prefers-reduced-motion` y proyección saneada. |
| Autorización | Perfiles locales (administración, mesa, evaluador, delegado, proyección) con filtrado de vistas y proyección sin datos privados. **La garantía multiusuario real exige reglas de servidor** (ver abajo): el filtrado local no es un control de seguridad. |

## Sincronización (opcional, honesta)

Si hay sesión de Firebase iniciada, `syncConference()` guarda el
documento en Firestore `munCommand/{conferenceId}` con `revision` y
`updatedByDevice`; si el servidor tiene una revisión mayor de otro
dispositivo, reporta **conflicto** en vez de sobreescribir. Sin sesión
o ante error, el estado es «pendiente de sincronizar» y el trabajo
local se conserva. Para producción se necesita desplegar reglas como:

```
match /munCommand/{id} {
  allow read: if request.auth != null
    && exists(/databases/$(database)/documents/munCommandMembers/$(id)/members/$(request.auth.uid));
  allow write: if request.auth != null
    && exists(/databases/$(database)/documents/munCommandMembers/$(id)/members/$(request.auth.uid));
}
```

y migrar los archivos a Firebase Storage con rutas por conferencia
(incluyendo el respaldo JSON solo cuando contengan los documentos;
si no, el propio respaldo lo indica).

## Ejecutar y recuperar

```bash
npm run dev   # http://localhost:3000/mun/command
node scripts/test-command.mjs   # pruebas del núcleo (rúbricas, quórum, votos, respaldo)
```

En la pantalla inicial: «Cargar datos sintéticos de prueba» crea una
conferencia sintética completa (CSNU 2027, 3 representaciones —una
doble—, 3 días / 7 sesiones). El recorrido de aceptación §22 (crear →
roll call → oradores/cronómetro → moción → bloque/drafting → PP →
evaluación PP → opening → PR → enmienda → votación → 3 días →
consolidado → recarga) se ejecutó en navegador contra estos datos.

Recuperación: el documento se restaura automáticamente al abrir
`/mun/command`. Respaldo: Historial → Exportar respaldo JSON;
Importar valida versión, integridad (checksum), identificadores
duplicados y muestra vista previa antes de reemplazar o guardar copia.

## Límites reales actuales

- Autorización por perfil es **local** (filtrado de interfaz); la
  protección multiusuario depende de las reglas de Firestore indicadas.
- Sin cuenta de Firebase autorizada en este entorno, la sincronización
  no pudo probarse de extremo a extremo: nunca se muestra como confirmada.
- Editor colaborativo de resoluciones: fuera de alcance (versiones por
  archivo/texto; la edición colaborativa en vivo puede añadirse después).
- DOCX sin vista previa (descarga); PDF sí tiene vista previa integrada.
- El control de sesión es una reserva con expiración + detección de
  conflicto por revisión; no es un bloqueo distribuido fuerte.
- Exportaciones CSV con neutralización de fórmulas (comillas y prefijo
  `'` ante `= + - @ | %`); no hay XLSX nativo en esta versión.

## Modelo de sesiones y recorrido (actualizado)

- **Comité** = espacio permanente (documento con identidad interna
  estable). **Sesión del comité** = periodo con numeración automática
  persistente (`Sesión 1`, `2`, … asignada solo al iniciar; las
  programadas del calendario no consumen números). **Actividad** =
  intervención/caucus/votación dentro de una sesión. La **sesión de
  acceso** es la autenticación del usuario; no se mezclan.
- `startNextSession()` crea la siguiente sesión con asistencia nueva
  (máximo una activa por comité, idempotente por clave).
  `finalizeSession()` bloquea el cierre con votación abierta, pausa la
  intervención conservando tiempos y es idempotente.
  `resumeSession()` reactiva la misma sesión suspendida.
- Entrada: comités guardados (con estado y última actividad) →
  plantillas diferenciadas (solo nombre/reglas) → comité personalizado
  («Crear comité y comenzar pase de lista» crea la Sesión 1),
  importación de respaldo secundaria y estado de carga estable.
- Preparación guiada persistente (comité → delegaciones → sesión →
  revisión) con recuperación de la pestaña/sesión al recargar.
- Validaciones de dominio: orador solo con asistencia registrada;
  «presente y votando» no puede abstenerse; observadores fuera del
  electorado; confirmación de votación bloqueada si falta electorado,
  quórum o votos válidos; proyectos solo por transiciones válidas y
  adopción/rechazo únicamente desde una votación cerrada sobre la
  versión oficial (`applyVoteResultToProject`).

## Configuración recreada desde referencias funcionales

La pantalla de configuración se recreó a partir de los patrones de
uso de Gavelling (`/create/sessions`) y MUN Command Session
(`/es/setup`), sin copiar código, marca, logos ni assets:

- Entrada con tarjeta «Cargar Comité» (Del Archivo = importar respaldo
  con vista previa; Desde Plantilla) sobre la lista de comités guardados.
- Página de configuración con secciones numeradas: 1 Comité (vista
  previa viva del nombre/tema, directores opcionales), 2 Delegaciones
  (agregar país/personalizada, grupos rápidos P5/G7/BRICS+/G20/UE/
  Latinoamérica, buscar en lista, pegar lista con revisión de
  coincidencias antes de agregar) y jornada/reglas esenciales.
- Panel fijo «Tu comité» (estilo de ambas referencias): conteo grande,
  lista seleccionada editable, *Borrar selección* y CTA «Iniciar
  sesión» deshabilitado con el motivo exacto («falta: el tema, al
  menos una delegación») que se habilita al completar.
- Al iniciar se crea automáticamente la Sesión 1 y se abre el pase de
  lista dedicado. Las plantillas de SoPeD (12 comités) son visualmente
  distintas de los comités guardados y no traen datos de otros.
