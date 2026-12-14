# Modelo de datos — Mi SoPeD

Principio rector: **una persona, varios vínculos**. No existe un campo
único de “rol” que sobrescriba funciones anteriores: cada vínculo
(afiliación, responsabilidad, matrícula, participación) es una fila
independiente con su propio ciclo de vida. Las relaciones usan
identificadores estables (`persona_id`, `proyecto_id`, …), nunca números
de fila.

## Entidades

| Tabla | Clave | Campos esenciales | Relaciones |
|---|---|---|---|
| `PER_personas` | `persona_id` | nombre, correo institucional, correo personal, teléfono, estado (`activa`/`suspendida`), fecha de alta, **condición de estudio** (`escolar`/`universitario`/`profesional`/`otra`) e institución de origen | 1—N identidades, afiliaciones, responsabilidades, matrículas |
| `PER_identidades_vinculadas` | `identidad_id` | `persona_id`, tipo (`google_workspace`/`cuenta_plataforma`), identificador externo (correo del IdP), verificado, quién vinculó | N—1 persona |
| `AFI_afiliaciones` | `afiliacion_id` | `persona_id`, tipo (`individual`/`institucional`/`staff`), estado (`vigente`/`vencida`/`suspendida`), inicio/fin, aprobador, `organizacion_id` (afiliación institucional) |
| `ORG_organizaciones` | `organizacion_id` | nombre, `representante_persona_id` (cuenta **individual**, nunca compartida), estado | 1—N afiliaciones institucionales | N—1 persona |
| `RES_responsabilidades` | `asignacion_id` | `persona_id`, **función**, **ámbito** (tipo+id), inicio, fin, estado, autorizador | N—1 persona; ámbito ∈ institución/área/proyecto/grupo |
| `PRO_proyectos` | `proyecto_id` | nombre, descripción, director (`persona_id`), estado, fechas | 1—N participantes y tareas |
| `PRO_participantes` | `participacion_id` | `proyecto_id`, `persona_id`, rol en el proyecto, inicio/fin, estado | N—N persona↔proyecto |
| `TAR_tareas` | `tarea_id` | `proyecto_id`, título, responsable, estado (`pendiente`/`en_curso`/`completada`), fecha límite | N—1 proyecto, N—1 responsable |
| `ACA_programas` | `programa_id` | nombre, área, descripción | 1—N ediciones |
| `ACA_ediciones` | `edicion_id` | `programa_id`, nombre, fechas, estado | 1—N grupos |
| `ACA_grupos` | `grupo_id` | `edicion_id`, nombre, `classroom_id`/`classroom_url` (carga manual, v1) | 1—N matrículas y docentes |
| `ACA_matriculas` | `matricula_id` | `persona_id`, `grupo_id`, estado (`activa`/`completada`/`retirada`), inicio/fin, `acceso_classroom_estado` | N—N persona↔grupo |
| `ACA_asignaciones_docentes` | `asignacion_docente_id` | `persona_id`, `grupo_id`, rol docente, inicio/fin, estado, autorizador, `acceso_classroom_estado` | N—1 persona/grupo |
| `REC_recursos` | `recurso_id` | título, tipo, URL de Drive, ámbito (proyecto/grupo/institución), `visible_para` | N—1 ámbito |
| `AVI_avisos` | `aviso_id` | título, cuerpo, ámbito, autor, vigencia, estado | N—1 ámbito |
| `AUD_registro_cambios` | `cambio_id` | entidad, registro, campo, valor anterior/nuevo, autor, fecha, motivo | Administración |
| `SOL_solicitudes` | `solicitud_id` | tipo (incorporación/asignación/matrícula), persona objetivo, función y ámbito solicitados, motivo, estado (`pendiente`/`aprobada`/`rechazada`), solicitante y resolutor | N—1 persona/ámbito; al aprobarse crea la fila destino |

## Identidad y vinculación

- `persona_id` se genera una sola vez y nunca cambia; el correo sí puede
  cambiar (actualizando `PER_identidades_vinculadas`) sin perder historial.
- Vincular una identidad de Google exige verificación explícita por un
  administrador de accesos. **Nunca** fusionar personas automáticamente
  por nombre o por coincidencia parcial de correo: ante una posible
  duplicidad se crea una identidad “por verificar” y se resuelve a mano,
  dejando constancia en `AUD_registro_cambios`.

## Reglas de negocio (a implementar como restricciones en AppSheet)

1. Crear una cuenta **no** activa una afiliación (`AFI` es independiente).
2. Ser miembro **no** matricula automáticamente en cursos.
3. Matricularse **no** concede cargos (`RES` es independiente).
4. Terminar un curso (`matricula=completada`) conserva su historial.
5. Una afiliación vencida **no** cancela por sí sola una matrícula vigente.
6. Finalizar una responsabilidad retira solo esos permisos; los demás
   vínculos de la persona permanecen.
7. Nadie se concede permisos a sí mismo: `autorizado_por != persona_id`
   en `RES`/`AFI`/`ACA_asignaciones_docentes` (validación de guardado +
   filtro en la app administrativa).
8. Nadie evalúa oficialmente su propio trabajo: prohibido ser docente
   evaluador de un grupo donde además se está matriculado como alumno,
   salvo resolución administrativa expresa registrada en `AUD`.
9. Las calificaciones **no** se copian a AppSheet: Classroom es la fuente.
10. Suspender una cuenta sigue el procedimiento de retirada por servicio
    (ver `procedimientos.md`); no se promete revocación instantánea entre
    herramientas sin integración que la implemente.

## Las responsabilidades (funciones)

`administrador_accesos`, `directivo`, `director_proyecto`,
`coordinacion_academica`, `profesor`, `staff`, `alumno`, `miembro`,
`gestion_membresias` —
siempre con ámbito explícito (institución, área, proyecto o grupo), con
inicio/fin y autorizador. Una persona puede acumular varias, en ámbitos
distintos y simultáneos.


## Solicitudes y acceso externo (complemento de administración)

- Una **solicitud** (`SOL_solicitudes`) nunca concede acceso por sí sola:
  la aprueba un responsable autorizado del ámbito y recién entonces se
  crea la fila correspondiente (responsabilidad, participación o
  matrícula). El solicitante no puede ser su propio aprobador.
- Toda matrícula/asignación lleva `acceso_classroom_estado`
  (`pendiente` → `comprobado`, y `retirada_pendiente` → `retirado`):
  el registro interno y el acceso real en Classroom son verificaciones
  **separadas**; ninguna se presenta como completada sin comprobarse.
- Detalle operativo completo: `administracion-accesos.md`.


## Ejemplo obligatorio multi-vínculo

Una misma persona (`PER-010` en los ejemplos sintéticos) puede ser a la
vez **miembro afiliado** (`AFI-006`), **alumna** de un grupo
(`MAT-004` en `GRU-001`, MUN Workshop) y **profesora** de otro grupo
(`DOC-002`/`ASG-007` en `GRU-002`, Oratoria Workshop). Al finalizar su
docencia se cierra solo esa responsabilidad: conserva cuenta, afiliación,
matrícula e historial. Ser estudiante de colegio/universidad
(`condicion_estudio`) describe su contexto; **no** determina por sí solo
ningún acceso académico en SoPeD (eso lo define cada matrícula).

## Materiales tras completar un curso

El acceso posterior a materiales/recursos de un curso completado
depende de una **política explícita del programa** (visible para
matrículas en estado `completada` solo si el recurso lo habilita);
por defecto no se asume acceso permanente. Los certificados, cuando
existan, se registran como recursos (`REC_recursos`, tipo
`certificado`) vinculados a la persona/grupo, sin copiar calificaciones.
