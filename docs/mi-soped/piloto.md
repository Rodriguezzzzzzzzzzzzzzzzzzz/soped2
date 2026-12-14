# Piloto y pruebas — Mi SoPeD (primera etapa)

Estado: **pendiente de ejecutar en el entorno de Google**. Este
documento no declara resultados: deja la matriz lista para ejecutarla
con los datos sintéticos de `ejemplos-sinteticos/` (correos
`@ejemplo.com`, sin cuentas reales ni invitaciones reales).

## Alcance del piloto

- 1 proyecto (`PRO-001`), 1 proyecto ajeno de control (`PRO-002`),
  1 programa con 1 edición y 1 grupo (`PRG-001`/`EDI-001`/`GRU-001`).
- Usuarios sintéticos `PER-001…PER-009` (ver CSVs de ejemplo).
- Máximo 10 usuarios de prueba mientras se usa el modo prototipo.

## Casos

| # | Caso | Datos sintéticos | Resultado esperado | Estado |
|---|---|---|---|---|
| 1 | Miembro sin matrícula | PER-005 (`AFI-002` vigente, sin matrícula) | Ve su afiliación y avisos de institución; **no** ve Mi aula con cursos | ☐ Pendiente |
| 2 | Miembro con curso activo | PER-004 (`MAT-001` activa) | Ve su clase enlazada y avisos del grupo | ☐ Pendiente |
| 3 | Curso completado | PER-008 (`MAT-002` completada) | Conserva historial en Mi trayectoria; sin acceso de curso activo | ☐ Pendiente |
| 4 | Profesor de un grupo, alumno de otro | PER-003 docente en `GRU-001`; PER-004 solo alumna (`MAT-001`) | Cada quien ve solo su lado; **ninguno** ve el grupo del otro como docente/alumno | ☐ Pendiente |
| 5 | Director sin acceso a proyecto ajeno | PER-002 (`PRO-001`) vs `PRO-002`/`TAR-003` | No ve tareas ni participantes de `PRO-002` | ☐ Pendiente |
| 6 | Staff con tareas limitadas | PER-006 (`TAR-001`) | Actualiza su tarea; no administra afiliaciones ni permisos | ☐ Pendiente |
| 7 | Afiliación vencida + matrícula vigente | PER-009 (`AFI-003` vencida, `MAT-003` activa) | Conserva acceso a su curso; su afiliación figura vencida | ☐ Pendiente |
| 8 | Cuenta suspendida | PER-00x en estado `suspendida` tras procedimiento | Sin acceso al portal ni a Classroom/Drive (verificado por servicio) | ☐ Pendiente |
| 9 | Usuario no autorizado | Correo institucional sin identidad vinculada | Sin acceso a datos (filtro devuelve cero filas) | ☐ Pendiente |
| 10 | Consulta/edición de registros ajenos | Alumno intenta abrir matrícula de otro por URL directa | Filtro de seguridad lo impide (no solo menú oculto) | ☐ Pendiente |
| 11 | Acceso directo por enlace | URL profunda a una vista filtrada | Mismo resultado que por menú (la seguridad no depende de la vista) | ☐ Pendiente |
| 12 | Administración independiente | PER-001 en app Admin | Gestiona altas/asignaciones; la app de uso no expone esas tablas | ☐ Pendiente |
| 13 | Auto-asignación | Intentar crear/editar `RES` con `autorizado_por = persona_id` | Guardado rechazado por validación | ☐ Pendiente |
| 14 | Alumno = docente del mismo grupo | Solape `MAT` + `DOC` en `GRU-001` | Bloqueado salvo resolución registrada en `AUD` | ☐ Pendiente |

| 15 | Solicitud de incorporación (director) | `SOL-001`: PER-002 solicita incorporar a PER-005 a `PRO-001` | PER-005 **no** accede hasta que PER-001 apruebe; al aprobar, nace su participación | ☐ Pendiente |
| 16 | Acceso externo no comprobado | `MAT-001` con `acceso_classroom_estado = pendiente` | La ficha muestra «pendiente de habilitar o comprobar en Classroom», no «activo» | ☐ Pendiente |
| 17 | Retirada de matrícula | Retirar `MAT-001` | Pasa a `retirada_pendiente`; el historial se conserva y la gestión queda en el panel | ☐ Pendiente |
| 18 | Finalizar una responsabilidad | Cerrar `ASG-004` (staff) | Cesa ese permiso; PER-006 conserva su afiliación y demás vínculos | ☐ Pendiente |
| 19 | Auto-aprobación | PER-002 intenta resolver `SOL-001` | Rechazado: solicitante ≠ resolutor | ☐ Pendiente |

| 20 | Multi-vínculo obligatorio | `PER-010`: afiliada (`AFI-006`), alumna en `GRU-001` (`MAT-004`) y profesora en `GRU-002` (`DOC-002`/`ASG-007`) | Coexisten los tres vínculos; al finalizar su docencia persiste cuenta, afiliación, matrícula e historial | ☐ Pendiente |
| 21 | Representante institucional | `ORG-001` con representante `PER-002` (cuenta individual) | Afiliación institucional visible solo para la organización; sin cuenta compartida | ☐ Pendiente |
| 22 | Materiales tras completar | `PER-008` con `MAT-002` completada | Acceso a recursos solo si la política del programa lo habilita; historial y certificado (si existe) visibles | ☐ Pendiente |

## Límites que el piloto no demuestra

- **Volumen (200–1.000 personas):** no se presupone capacidad. Los
  filtros por usuario mantienen acotada la carga visible, pero deben
  medirse tiempos de sincronización y límites de la fuente (Sheets) con
  datos a escala —en un entorno de prueba— antes del despliegue general.
- **Sincronización Classroom:** en esta etapa el alta en AppSheet no
  inscribe en Classroom; es un alta manual documentada. La automatización
  (API/servicio) es trabajo futuro, no parte de este piloto.
- **Revocación entre servicios:** cada baja se verifica por servicio
  (Workspace, Classroom, Drive, AppSheet); no hay revocación única
  instantánea que afirmar.

## Registro de ejecución

Al ejecutar cada caso, anotar aquí: fecha, ejecutor, resultado
(pasa/falla) y evidencia (captura o registro de auditoría). Hasta
entonces, todo resultado es **pendiente**.
