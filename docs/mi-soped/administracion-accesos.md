# Administración SoPeD — administración intuitiva de accesos

Aplicación administrativa **separada** de “Mi SoPeD” (uso cotidiano),
sobre la misma fuente. Su único propósito: que las personas responsables
gestionen personas y asignaciones **sin editar código ni hojas de
cálculo**, con reglas de autorización efectivas en AppSheet.

## Navegación

| Vista | Contenido | Quién la ve |
|---|---|---|
| **Panel** | Solicitudes pendientes de mi resolución · accesos externos por completar/retirar · responsabilidades y afiliaciones que vencen en ≤30 días | Cada rol ve solo su cola |
| **Personas** | Buscador + filtros (estado de cuenta, afiliación vigente/vencida, función) y ficha individual | Admin de accesos · directivo (solo lectura de su ámbito) |
| **Formación** | Programas → ediciones → grupos; participantes, docentes y acceso a Classroom | Coordinación académica · profesor (su grupo) |
| **Proyectos** | Mis proyectos, equipo, tareas y recursos | Director y participantes del proyecto |
| **Membresías** | Afiliaciones por persona/tipo/vigencia | Admin de accesos · gestión de membresías |
| **Solicitudes** | Cola de aprobaciones (ver abajo) | Miembros con facultad de resolver |

## Ficha de persona

Una vista de detalle por persona que reúne, son entrar a tablas:

- **Cuenta y estado de acceso**: correo institucional/personal,
  identidad vinculada y verificada, estado (`activa`/`suspendida`).
- **Afiliación y vigencia**: tipo, estado e inicio/fin (con aviso si
  vence pronto o ya venció).
- **Matrículas**: programas/ediciones/grupos con estado y estado del
  acceso en Classroom (ver abajo).
- **Responsabilidades**: función + ámbito + vigencia de cada asignación
  (varias filas; nunca un rol único que sobrescriba a las demás).
- **Historial de cambios**: filas de `AUD_registro_cambios` de esa
  persona (quién cambió qué y cuándo).
- Acciones directas: *Asignar responsabilidad*, *Finalizar
  responsabilidad*, *Retirar matrícula*, *Suspender cuenta* (con el
  efecto explicado antes de confirmar, § Cambios y bajas).

## Asignación guiada de responsabilidades

Formulario único (tipo de dato `RES_responsabilidades`) con campos en
este orden:

1. **Persona** (selector de `PER_personas`).
2. **Función predefinida** (lista cerrada; no texto libre).
3. **Ámbito**: tipo (institución/área/proyecto/grupo) + selector del
   proyecto o grupo concreto.
4. **Inicio** y **fin** (fin opcional según la función).
5. **Resumen previo a la confirmación** (calculado, solo lectura):
   «{Persona} podrá {acciones del perfil} en {ámbito}, desde {inicio}
   {hasta fin si aplica}. No tendrá acceso a {límites del perfil}.»

Perfiles predefinidos (el administrador no configura permisos sueltos):

| Función | Podrá hacer (resumen visible) | Ámbito típico | No podrá |
|---|---|---|---|
| `administrador_accesos` | Altas/bajas y asignaciones autorizadas | Institución | Ver contraseñas, buzones ni evaluaciones privadas ajenas |
| `directivo` | Consultar informes y aprobar en su ámbito | Institución/área | Configuración técnica ni datos fuera de su ámbito |
| `director_proyecto` | Gestionar su proyecto, equipo, tareas, recursos y avisos | Un proyecto | Ver o administrar otros proyectos |
| `coordinacion_academica` | Gestionar programas, ediciones, grupos y asignaciones académicas | Programa/área | Aprobar sus propias asignaciones |
| `profesor` | Trabajar con los grupos asignados (vía Classroom) | Un grupo | Ver otros grupos ni administrar matrículas ajenas a su grupo |
| `staff` | Ver y actualizar sus tareas autorizadas | Un proyecto | Administrar afiliaciones o permisos |
| `alumno` | Acceder a sus cursos y ver **sus** resultados | Un grupo | Docencia ni datos de otros alumnos |
| `miembro` | Consultar su afiliación, vigencia y recursos habilitados | Institución | Cursos o herramientas de trabajo |

Validaciones al guardar (AppSheet): `autorizado_por ≠ persona_id`;
sin solape alumno/docente en el mismo grupo salvo resolución registrada
en `AUD`; fin ≥ inicio cuando hay fin.

## Formación: registro interno ≠ acceso externo

Desde cada grupo se puede: **añadir alumnos** (crear matrícula),
**asignar docentes**, **consultar participantes** y **abrir Classroom**.
Las matrículas y asignaciones llevan un estado de acceso externo
separado del registro interno:

| `acceso_classroom_estado` | Significado (visible tal cual en la ficha) |
|---|---|
| `pendiente` | Asignación registrada en Mi SoPeD; **acceso pendiente de habilitar o comprobar en Classroom** |
| `comprobado` | Se verificó que la persona ya accede en Classroom |
| `retirada_pendiente` | Se retiró el registro interno; falta retirar/comprobar en Classroom |
| `retirado` | Retirada externa verificada |

La app **nunca** presenta una habilitación externa como completada sin
comprobación manual (esta etapa no sincroniza con la API de Classroom).
El panel inicial cuenta los `pendiente` y `retirada_pendiente` como
gestiones abiertas.

## Autoridad y solicitudes

- **Administración de accesos**: cuentas, identidades y
  responsabilidades autorizadas (tablas `PER_*`, `RES_*`).
- **Gestión de membresías**: afiliaciones y vigencias (`AFI_*`).
- **Coordinación académica**: matrículas y docentes de su ámbito
  (`ACA_*`).
- **Dirección de proyecto**: tareas y equipo de su proyecto; **solicita**
  incorporaciones (no las aprueba a sí misma).
- **Profesorado**: actividades de sus grupos (en Classroom).

Flujo de solicitudes (`SOL_solicitudes`): una solicitud **no concede
acceso hasta que la apruebe un responsable autorizado** para ese ámbito.
Tipos: `incorporacion_proyecto`, `asignacion_responsabilidad`,
`matricula`. Al aprobarse, la app Admin crea automáticamente la fila
correspondiente (participante/responsabilidad/matrícula) en estado
`pendiente` de acceso externo cuando aplique, registra `resuelta_por`
en `SOL` y el cambio en `AUD`. El solicitante nunca es el aprobador de
su propia solicitud.

## Cambios y bajas (acciones distintas, con efecto explicado)

| Acción | Qué cambia | Qué **no** cambia |
|---|---|---|
| **Finalizar responsabilidad** | `fecha_fin` + estado `finalizada`; cesan esos permisos | La persona conserva afiliación, otras responsabilidades y matrículas |
| **Retirar matrícula** | Estado `retirada`; acceso externo pasa a `retirada_pendiente` hasta comprobarlo en Classroom | Su historial y demás matrículas |
| **Vencer/afiliar** | Afiliación `vencida` por fecha fin (la vista la muestra vencida aunque la fila no se edite) | Una matrícula vigente **no** se cancela por ello |
| **Suspender cuenta** | `PER.estado = suspendida` + checklist por servicio (`procedimientos.md`) | El historial; la reactivación es también un cambio registrado |

Cada acción pide confirmación con su efecto en texto («Esta acción
finalizará el permiso de…») y escribe en `AUD_registro_cambios` quién la
hizo, cuándo y con qué motivo.

## Panel inicial (solo gestiones útiles)

Tres colas, sin estadísticas decorativas:

1. **Solicitudes pendientes** que debo resolver (según mi facultad).
2. **Accesos externos por completar o retirar** (`pendiente` /
   `retirada_pendiente` en matrículas y docencias).
3. **Próximos vencimientos** (≤30 días) de responsabilidades y afiliaciones.

## Cómo se configura en AppSheet (resumen operativo)

1. Misma fuente y filtros de seguridad de `matriz-permisos.md`; en esta
   app se habilita escritura solo en las tablas de su ámbito.
2. Vistas: Panel (dashboard con 3 vistas inline), Personas (tabla +
   detalle compuesto con referencias), Formación (drill-down
   programa→edición→grupo), Proyectos, Membresías (tabla `AFI_*`),
   Solicitudes (tabla `SOL_*` con acciones Aprobar/Rechazar).
3. Formularios guiados con `Show_If` por tipo de ámbito (sin macros ni
   permisos sueltos), validaciones de la matriz y resumen previo como
   columna de fórmula en el formulario.
4. Acciones (Behavior): *Finalizar responsabilidad*, *Retirar
   matrícula*, *Suspender cuenta* con confirmación; al aprobar una
   solicitud, acción que crea la fila destino y marca la solicitud.

## Limitaciones de la edición incluida (alternativas funcionales)

- **Sincronización automática con Classroom**: fuera de esta etapa; el
  estado `comprobado` se marca a mano tras verificar el acceso. Es la
  alternativa honesta mientras no exista integración (API) aprobada.
- **Resumen previo a la confirmación**: se implementa como texto
  calculado en el formulario (fórmula según función+ámbito); no debe
  presentarse como permiso otorgado hasta guardar.
- **Notificaciones a solicitantes**: si el plan no incluye automatismos
  de correo, la solicitud se resuelve en la app y la persona lo ve en
  su inicio de Mi SoPeD; no prometer correos automáticos.
- **Volumen**: con cientos de personas, las vistas del panel se apoyan
  en los índices/filtros por usuario propio; la prueba de carga es el
  paso posterior al piloto (ver `piloto.md`), no una afirmación previa.


## Incorporación guiada (alta en Mi SoPeD)

1. **Identificar**: buscar a la persona por nombre/correo institucional
   existente; si no existe, crearla (nunca fusionar por parecido).
   El alta en Mi SoPeD **no** crea el buzón de Google: la cuenta
   institucional se crea en Workspace y luego se vincula aquí.
2. **Registrar**: datos mínimos y condición de estudio/origen.
3. **Vínculo inicial**: elegir el primer vínculo (afiliación,
   responsabilidad o matrícula) — son pasos separables, no un paquete.
4. **Resumen**: texto calculado de qué podrá hacer y desde cuándo.
5. **Confirmar**: guarda en `AUD`; las solicitudes creadas por
   directores siguen el flujo de aprobación (nunca auto-aprobación).

## Operaciones múltiples en Formación

*Limitación de AppSheet:* no hay un alta masiva nativa con vista previa
integrada. Alternativa funcional de esta etapa:

1. Seleccionar personas en la vista del grupo (acción en lote de la
   tabla).
2. **Vista previa obligatoria**: lista de personas a incorporar con
   validación de duplicados (`COUNTIFS` persona+grupo activa) mostrada
   antes de confirmar; los duplicados se excluyen y se reportan.
3. Confirmar → se crean las matrículas/asignaciones con
   `acceso_classroom_estado = pendiente` y el resumen del resultado
   (creadas/omitidas por duplicado) queda en el panel y en `AUD`.

Nada de esto marca accesos de Classroom como habilitados: la
comprobación externa sigue siendo paso manual separado.
