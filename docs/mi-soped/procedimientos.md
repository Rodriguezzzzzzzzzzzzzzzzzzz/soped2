# Procedimientos — altas, cambios y bajas

## Alta de una persona

1. El administrador de accesos crea la fila en `PER_personas` con un
   `persona_id` nuevo y estable. Nunca reutilizar ids de personas
   eliminadas.
2. Se crea la cuenta institucional en Google Workspace (si corresponde)
   y la identidad se vincula en `PER_identidades_vinculadas` con
   `verificado = si`, `vinculado_por` y fecha. Sin verificación expresa
   no hay acceso al portal.
3. Si la persona será miembro, se crea su fila en `AFI_afiliaciones`
   (tipo, vigencia y aprobador). La afiliación **no** crea matrículas
   ni responsabilidades.
4. Cada función se asigna fila a fila en `RES_responsabilidades`
   (función + ámbito + inicio/fin + autorizador ≠ la propia persona).
5. Todo alta queda en `AUD_registro_cambios`.

## Vincular otra identidad (otro correo)

- Agregar una fila nueva en `PER_identidades_vinculadas` (una persona
  puede tener identidad de Workspace y, si aplica, de la plataforma web).
- **Nunca fusionar** personas por nombre ni por correo parecido: ante una
  posible duplicidad, se revisa a mano y se deja constancia en `AUD`.
- Si cambia el correo institucional, se actualiza la identidad y el
  correo de `PER_personas`; el historial se conserva porque la clave es
  `persona_id`.

## Asignaciones académicas

1. Coordinación crea programa/edición/grupo (`ACA_*`).
2. Se asignan docentes (`ACA_asignaciones_docentes`, con autorizador) y
   se crea la clase en Classroom; su enlace va a `ACA_grupos`.
3. Se matriculan alumnos (`ACA_matriculas`) **y** se les agrega a mano a
   la clase de Classroom. Son dos altas distintas: la app muestra el
   enlace, pero el permiso real lo otorga Classroom.
4. Al terminar: matrícula `completada` (el historial permanece),
   asignaciones con `fecha_fin`, y la clase puede archivarse en
   Classroom según el criterio del programa.

## Cambios de responsabilidad

- Agregar una responsabilidad nueva (no editar el `funcion` de una fila):
  cada función/ámbito tiene su propia vigencia.
- Finalizar = `fecha_fin` + `estado = finalizada`. Sus permisos cesan;
  los demás vínculos de la persona continúan.
- Prohibido auto-concederse o auto-ampliar responsabilidades: el
  autorizador debe ser otra persona con facultad para ese ámbito.
- Alumno y docente evaluador del mismo grupo a la vez: no permitido
  salvo resolución administrativa expresa registrada en `AUD`.

## Suspensión y bajas (retirada de accesos por servicio)

Al suspender a una persona, ejecutar en orden y marcar cada paso en
`AUD_registro_cambios`:

1. **AppSheet/Admin:** finalizar sus responsabilidades activas
   (`fecha_fin` + estado) y, si aplica, suspender sus afiliaciones.
2. **Google Workspace:** suspender la cuenta institucional (sin borrarla
   de inmediato si debe conservarse historial) y revocar sesiones.
3. **Classroom:** retirar a la persona de sus clases o archivarlas
   según el caso; verificar que ya no accede.
4. **Drive:** revocar accesos directos a carpetas sensibles y transferir
   la propiedad de archivos institucionales al equipo responsable.
5. **Correo:** redirigir o cerrar el buzón según política interna;
   nunca dejar reenviando a cuentas personales sin registro.

> No se promete revocación instantánea entre herramientas: cada servicio
> se retira por su propio procedimiento y se verifica el resultado.

## Avisos y recursos

- Avisos con ámbito explícito (institución, mi proyecto, mi grupo) y
  vigencia; los crea el director/coordinador de ese ámbito.
- Recursos en Drive institucional (sin depender de cuentas personales),
  con permiso por carpeta/recurso independiente de la visibilidad en
  AppSheet: ver un enlace en el portal **no** concede acceso al archivo.
