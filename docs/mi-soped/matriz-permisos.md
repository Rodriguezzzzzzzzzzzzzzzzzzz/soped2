# Matriz de permisos y filtros de seguridad

Dos aplicaciones sobre la misma fuente (Google Sheets en carpeta
institucional restringida, **nunca** compartida con participantes):

- **“Mi SoPeD” (uso cotidiano):** solo lectura para casi todo; escritura
  acotada a tareas propias y respuestas de avisos (según tabla).
- **“Mi SoPeD Admin”:** gestión de personas, identidades, afiliaciones,
  responsabilidades, matrículas, asignaciones y auditoría. Acceso solo a
  administradores de accesos y, por ámbito, a coordinación/directores.

> `Show_If`, `Editable_If` y las slices **no** son seguridad: solo ocultan
> interfaz. La autorización efectiva se aplica con **filtros de seguridad
> por tabla** (evaluados en el servidor de AppSheet), autenticación de
> Google obligatoria y carpeta fuente sin compartir. Si una operación no
> puede protegerse con filtro + permisos de escritura, se deja solo en
> la app administrativa.

## Persona actual (base de todos los filtros)

Expresiones de ayuda (columnas virtuales o constantes en cada filtro):

```text
_ACTOR = IFERROR(
  LOOKUP(USEREMAIL(), PER_identidades_vinculadas, correo_vinculado, persona_id), "")
_ES_ADMIN_ACCESOS = COUNT(FILTER(RES_responsabilidades,
  AND([persona_id]=[_ACTOR], [funcion]="administrador_accesos",
      [ambito_tipo]="institucion", [estado]="activa"))) > 0
_ES_DIRECTIVO = COUNT(FILTER(RES_responsabilidades,
  AND([persona_id]=[_ACTOR], [funcion]="directivo", [estado]="activa"))) > 0
_MIS_PROYECTOS = SELECT(RES_responsabilidades[ambito_id],
  AND([persona_id]=[_ACTOR], [funcion]="director_proyecto",
      [ambito_tipo]="proyecto", [estado]="activa"))
_MIS_GRUPOS_DOCENTE = SELECT(ACA_asignaciones_docentes[grupo_id],
  AND([persona_id]=[_ACTOR], [estado]="activa", [fecha_fin]=BLANK()))
```

## Matriz por tabla (app de uso cotidiano)

| Tabla | Guardar (filtro de filas visibles) | Escribir |
|---|---|---|
| `PER_personas` | Propia fila o rol administrador/directivo con ámbito | Solo Admin |
| `PER_identidades_vinculadas` | Propia identidad (solo verificar correo) o Admin | Solo Admin |
| `AFI_afiliaciones` | Propias afiliaciones; director/coordinación las de su ámbito | Solo Admin |
| `RES_responsabilidades` | Propias; director las de su proyecto; coordinación las de su programa | Solo Admin |
| `PRO_proyectos` | Proyectos donde participa o dirige; directivo/admin todos | Director del proyecto (crear/editar el suyo) |
| `PRO_participantes` | Participantes de mis proyectos | Director del proyecto |
| `TAR_tareas` | Tareas de mis proyectos o asignadas a mí | Crear: director; actualizar estado: responsable y director |
| `ACA_programas` | Catálogo legible para miembros/alumnos con matrícula | Coordinación académica |
| `ACA_ediciones` / `ACA_grupos` | Grupos con matrícula o docencia activa | Coordinación académica |
| `ACA_matriculas` | Mis matrículas; docente las de sus grupos | Coordinación académica (Admin) |
| `ACA_asignaciones_docentes` | Mis asignaciones | Coordinación/Admin (nunca autoasignarse) |
| `REC_recursos` | Según `ambito` + mi vínculo (matrícula, docencia o participación) | Director/coordinación de su ámbito |
| `AVI_avisos` | Por ámbito: institución (todos los activos), mi proyecto, mi grupo | Autor de su ámbito |
| `AUD_registro_cambios` | Solo Admin (directivo: lectura de su ámbito si se habilita) | Automático del sistema; sin borrado |
| `SOL_solicitudes` | Solicitante: las suyas; resolutor: las de su ámbito pendientes | Crear: director/coordinación de su ámbito; resolver: responsable autorizado (nunca el solicitante) |
| `ORG_organizaciones` | Representante: la suya; admin/membresías: todas | Solo Admin/membresías; representantes con cuenta individual (prohibidas cuentas compartidas) |

## Filtros de seguridad de referencia (por tabla)

```text
PER_personas:
  OR([_ES_ADMIN_ACCESOS], [_ES_DIRECTIVO],
     [persona_id] = [_ACTOR])

AFI_afiliaciones:
  OR([_ES_ADMIN_ACCESOS], [_ES_DIRECTIVO],
     [persona_id] = [_ACTOR],
     [persona_id] IN SELECT(RES_responsabilidades[persona_id],
       AND([estado]="activa", [funcion]="coordinacion_academica")))

ACA_matriculas:
  OR([_ES_ADMIN_ACCESOS],
     [persona_id] = [_ACTOR],
     [grupo_id] IN [_MIS_GRUPOS_DOCENTE],
     [_ES_COORDINACION])

PRO_proyectos:
  OR([_ES_ADMIN_ACCESOS], [_ES_DIRECTIVO],
     [proyecto_id] IN SELECT(PRO_participantes[proyecto_id],
       AND([persona_id]=[_ACTOR], [estado]="activa")))

TAR_tareas:
  OR([_ES_ADMIN_ACCESOS],
     [responsable_persona_id] = [_ACTOR],
     [proyecto_id] IN [_MIS_PROYECTOS],
     [proyecto_id] IN SELECT(PRO_participantes[proyecto_id],
       AND([persona_id]=[_ACTOR], [estado]="activa")))

REC_recursos / AVI_avisos: mismo patrón por ámbito
  (institucion → cualquier persona activa; proyecto → mis proyectos;
   grupo → mis grupos como alumno o docente) usando [_ACTOR].
```

## Reglas transversales

- **Sin auto-concesión:** en la app Admin, `autorizado_por` se precarga
  con `[_ACTOR]` y una validación de guardado impide `autorizado_por =
  persona_id` (salvo la primera cuenta administradora, creada a mano).
- **Alumno ≠ docente del mismo grupo:** validación cruzada matrícula vs.
  asignación docente por `grupo_id`; la excepción exige registro en
  `AUD_registro_cambios` con motivo (resolución administrativa).
- **Escritura por tabla** en AppSheet: desactivar Add/Update/Delete en la
  app de uso salvo `TAR_tareas` (estado) y `AVI_avisos` (confirmación de
  lectura si se implementa). Los filtros no sustituyen estos candados.
- **Caché/sincronización:** no habilitar modo sin conexión para tablas
  con datos personales en producción; en el piloto (datos sintéticos)
  puede usarse el comportamiento por defecto y se revisa antes de datos
  reales.
- **Fuente protegida:** las Sheets maestras viven en una carpeta de
  Drive/grupo institucional sin compartir con participantes; AppSheet
  accede con la cuenta del propietario de la app. Compartir una hoja
  “para que se vea” anularía los filtros.
- **Límites a verificar en el plan (pendiente en consola):** si el plan
  incluido no ofreciera filtros de seguridad efectivos para una tabla
  sensible, esa tabla queda **solo en la app administrativa** en esta
  primera versión.


## App administrativa (“Administración SoPeD”)

Mismos filtros de seguridad por tabla; además, candados de escritura por
vista según la autoridad: administración de accesos (`PER_*`/`RES_*`),
gestión de membresías (`AFI_*`), coordinación académica
(`ACA_matriculas`/`ACA_asignaciones_docentes` de su ámbito) y dirección
de proyecto (solo `SOL_solicitudes` de su proyecto y tareas propias).
Ninguna acción de la app de uso concede permisos: aprobar una solicitud
escribiendo la fila destino ocurre únicamente desde Admin, por un
resolutor distinto del solicitante. Navegación, ficha de persona,
asignación guiada con resumen, estados de acceso externo y acciones de
baja: ver `administracion-accesos.md`.

- **Dispositivos ya sincronizados:** revocar en el servidor no borra
  datos ya descargados en un equipo sin conexión; por eso el modo sin
  conexión no se habilita en tablas sensibles y toda suspensión se
  verifica por servicio (ver `procedimientos.md`).
- **Gestión de membresías** como responsabilidad propia
  (`gestion_membresias`, ámbito institución): administra afiliaciones y
  vigencias sin recibir facultades generales de administración ni acceso
  a evaluaciones.
