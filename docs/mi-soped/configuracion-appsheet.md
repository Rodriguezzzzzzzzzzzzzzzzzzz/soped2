# Configuración de AppSheet — pasos exactos

Este documento es el paquete de configuración listo para ejecutar en el
entorno de Google. **Su creación en el repo no crea la aplicación**: la
app se construye siguiendo estos pasos con una cuenta administradora
autorizada. Hasta completar el paso 8, el estado es *pendiente*.

## 0. Verificación previa (Admin Console)

1. Confirmar dominio (`soped.pe`), edición de Workspace for Nonprofits y
   licencias disponibles.
2. Confirmar si **AppSheet Core** está incluido en el plan (Aplicaciones →
   AppSheet). Si no lo está, **no** contratar sin decisión expresa: el
   prototipo admite hasta 10 usuarios de prueba gratuitos.
3. Confirmar Classroom habilitado para el dominio.
4. Crear (o designar) una carpeta institucional restringida en Drive
   —idealmente un equipo compartido— donde vivirán las tablas maestras.
   Sin compartirla con participantes.

## 1. Crear la fuente de datos

1. En la carpeta institucional, crear un Google Sheet por tabla usando
   las plantillas de `tablas/*.csv` (importar cada CSV como hoja nueva;
   la primera fila es el encabezado).
2. Para el piloto, importar además `ejemplos-sinteticos/*.csv` (datos
   ficticios `@ejemplo.com`) en una **copia** del archivo o en hojas de
   prueba separadas, nunca mezcladas con datos reales.
3. Marcar las columnas clave (`*_id`) como **Key** en AppSheet y los
   `*_id` referenciados como `Ref` a su tabla padre:
   `persona_id → PER_personas`, `proyecto_id → PRO_proyectos`,
   `grupo_id → ACA_grupos`, `edicion_id → ACA_ediciones`,
   `programa_id → ACA_programas`.

## 2. Crear las dos aplicaciones

1. **Mi SoPeD** (uso cotidiano): origen en las mismas tablas.
2. **Mi SoPeD Admin**: mismo origen, acceso solo para
   `administrador_accesos` (y vistas de aprobación para directivos).
   Las tablas de autoridad (`PER_*`, `AFI_*`, `RES_*`, `AUD_*`) **no**
   deben ser editables desde la app de uso.

## 3. Seguridad (antes de invitar a nadie)

1. Autenticación: proveedor Google, inicio de sesión obligatorio;
   compartida solo con el grupo/dominio institucional del piloto.
2. Aplicar los **filtros de seguridad por tabla** de
   `matriz-permisos.md` y los candados de escritura indicados.
3. Definir las expresiones de ayuda (`_ACTOR`, `_ES_ADMIN_ACCESOS`, …)
   como columnas virtuales o en los propios filtros.
4. Validaciones de guardado: `autorizado_por <> persona_id`; alumno y
   docente del mismo grupo (ver matriz).
5. Revisar caché sin conexión: mantenerla desactivada para tablas con
   datos personales hasta evaluar el piloto.

## 4. Vistas de la app de uso

- **Inicio** (dashboard): próximas actividades (matrículas activas),
  mis tareas pendientes, accesos a cursos activos (enlaces de Classroom
  desde `ACA_grupos`) y avisos de mi ámbito. Sin estadísticas decorativas.
- **Mi aula**: mis matrículas y enlaces a sus clases de Classroom
  (enlazar, no copiar notas ni entregas).
- **Mis proyectos**: proyectos donde participo/dirijo + mis tareas.
- **Mi afiliación**: mis afiliaciones y vigencia.
- **Mi trayectoria**: matrículas completadas y responsabilidades
  históricas (solo lectura).
- **Avisos** y **Mi perfil** (mis datos; el correo institucional se
  cambia solo vía Admin).
Mostrar cada vista únicamente si el usuario tiene registros en ella
(ocultar vistas vacías con `Show_If` es UX; la seguridad real es el
filtro de la tabla).

## 5. Classroom (manual en esta etapa)

1. Crear las clases del piloto en Classroom (programa → edición → grupo).
2. Cargar `classroom_url`/`classroom_id` en `ACA_grupos`.
3. Agregar a los alumnos **a mano** en Classroom: dar de alta una
   matrícula en AppSheet **no** inscribe en Classroom (dejarlo escrito
   en la vista de Mi aula).
4. Verificar que cada persona tenga acceso real en ambos lados (enlace
   visible ≠ permiso concedido).

## 6. Piloto con datos sintéticos

1. Crear los usuarios de prueba del piloto (máx. 10 en prototipo) y
   vincular sus identidades (`PER_identidades_vinculadas`).
2. Ejecutar la matriz de `piloto.md` y registrar resultados.
3. Recién entonces sustituir las hojas de prueba por las reales.

## 7. Publicar el acceso web

1. Obtener la URL de la app de uso (formato AppSheet) y verificar que
   pide inicio de sesión con Google.
2. En el hosting de la web, definir la variable pública
   `NEXT_PUBLIC_APPSHEET_URL` con esa URL (sin secretos; la página
   `/mi-soped/` la leerá y activará el botón “Abrir Mi SoPeD”).
3. Ninguna clave de servicio ni credencial va en el repositorio.

## 8. Criterio de “configurado”

Solo se declara operativo cuando: filtros activos en ambas apps,
piloto aprobado (ver `piloto.md`), carpeta fuente sin compartir, y la
URL real responde pidiendo identidad de Google. Hasta entonces, el
estado correcto es **pendiente de configuración en Google**.


## Administración SoPeD (app separada)

1. Crear la segunda aplicación sobre la **misma fuente**,visible solo
   para administradores de accesos y responsables de ámbito.
2. Vistas: **Panel** (dashboard con tres vistas inline), **Personas**
   (búsqueda + filtros por estado/afiliación/función; detalle compuesto
   con afiliaciones, responsabilidades, matrículas e historial),
   **Formación** (drill-down programa→edición→grupo), **Proyectos**,
   **Membresías** (`AFI_afiliaciones`) y **Solicitudes** (`SOL_solicitudes`).
3. Formularios guiados: selector de persona → función predefinida →
   ámbito (proyecto/grupo) → fechas → **resumen calculado** («podrá… en
   …; no podrá…») antes de guardar. Validaciones: sin auto-asignación,
   sin solape alumno/docente en el mismo grupo.
4. Acciones con confirmación y efecto explicado: *Finalizar
   responsabilidad*, *Retirar matrícula* (marca
   `acceso_classroom_estado = retirada_pendiente`), *Suspender cuenta*.
   Al aprobar una solicitud, acción encadenada que crea la fila destino
   con acceso externo `pendiente`, marca la solicitud y escribe en
   `AUD_registro_cambios`.
5. En la app de uso, `RES_*`/`AFI_*`/`SOL_*` quedan sin escritura
   (solo lectura filtrada); las solicitudes se crean desde Admin o
   desde “Mis proyectos” como propuesta, nunca como aprobación.
   Detalle completo en `administracion-accesos.md`.
