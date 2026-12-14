# Mi SoPeD — Primera etapa

Portal privado para participantes, equipo y gestión institucional, sobre
los servicios que SoPeD ya tiene en Google Workspace for Nonprofits.
**No** forma parte de esta etapa MUN Command ni la operación de comités.

## Arquitectura

| Pieza | Rol |
|---|---|
| Google Workspace (`soped.pe`) | Identidad: cuentas institucionales y acceso con Google |
| AppSheet (plan incluido en Workspace) | Portal privado "Mi SoPeD" + aplicación administrativa separada |
| Google Sheets (carpeta institucional restringida) | Fuente de datos de AppSheet (tablas maestras, no compartidas con participantes) |
| Google Classroom | Aula: actividades, entregas, comentarios y calificaciones (fuente única de notas) |
| Google Drive / Calendar | Documentos por proyecto/curso y calendarios, con permisos independientes |
| Web existente (este repo) | Solo la página pública de entrada `/mi-soped/` |

## Auditoría inicial (estado al comenzar esta verificación)

- **Funcional hoy (web existente):** sitio público con autenticación
  Firebase propia (cuentas de plataforma/dashboard) —sistema distinto
  de la identidad de Google que usará Mi SoPeD— y entrada `/mi-soped/`
  con estado honesto de configuración pendiente.
- **Demostraciones/placeholders detectados:** formulario de Inscripción
  con `REEMPLAZAR_FORM_ID` y descargas de datos de ejemplo solo en CSV
  sintéticos de esta carpeta.
- **Alojamiento web:** exportación estática de Next.js (`output: 'export'`);
  la URL de AppSheet deberá fijarse como `NEXT_PUBLIC_APPSHEET_URL` en el
  entorno de build (no en el repo).
- **Sin resultados inventados:** dominio, aplicación, licencias e
  identificadores se marcan verificados solo cuando constan en el repo o
  se confirman en la consola de Google.

## Estado: verificado en el repo vs. pendiente en Google

**Verificado en el proyecto**
- Dominio institucional `soped.pe` en uso (correos `@soped.pe` en pie, transparencia y equipo).
- La web ya tiene autenticación propia (Firebase) para la plataforma actual; Mi SoPeD **no** reutiliza esas contraseñas: AppSheet pedirá la identidad de Google.
- No existe ninguna URL de AppSheet ni identificador de aplicación en el repo (sin secretos).

**Pendiente de verificar en la consola de Google** (requiere acceso de administrador; no se inspeccionó)
- Edición exacta de Workspace for Nonprofits y número de licencias disponibles.
- Si el plan incluye **AppSheet Core** (la página oficial de precios indica Core "incluido en la mayoría de planes Workspace de pago" y que incluye filtros de seguridad; el plan gratuito para ONGs debe confirmarse en Admin Console → Aplicaciones). Si no estuviera incluido, AppSheet Core se factura por usuario (prototipo gratuito hasta 10 usuarios de prueba) y **no** debe activarse ningún pago sin decisión expresa.
- Habilitación de Classroom para el dominio y licencias del piloto.
- Carpeta institucional (Shared Drive o carpeta restringida) para las tablas maestras.

## Alcance de esta primera versión

- Portal AppSheet de uso cotidiano (inicio personalizado, Mi aula, Mis proyectos, Mi afiliación, Mi trayectoria, Avisos, Mi perfil) + **aplicación administrativa separada** para permisos/afiliaciones.
- Matrículas y asignaciones verificadas; Classroom enlazado manualmente (esta etapa **no** automatiza altas en Classroom).
- Sin panel falso en la web: la página `/mi-soped/` solo explica el acceso y enlaza a la aplicación real cuando exista URL configurada.

## Costes

**Cero en esta etapa** si AppSheet Core viene incluido en el plan actual y se trabaja con el piloto (≤10 usuarios de prueba gratuitos mientras se configura). Cualquier función de pago (licencias AppSheet adicionales, dominios externos con invitados, automatizaciones avanzadas) requiere decisión previa y no se activa aquí.

## Archivos de esta entrega

- `modelo-de-datos.md` — entidades, claves y relaciones.
- `matriz-permisos.md` — quién ve/edita qué, con filtros de seguridad expresados.
- `configuracion-appsheet.md` — pasos exactos de construcción.
- `procedimientos.md` — altas, cambios, bajas/suspensión y conflictos.
- `administracion-accesos.md` — **Administración SoPeD**: navegación, ficha de persona, asignación guiada, formación, solicitudes y bajas (complemento obligatorio de esta etapa).
- `piloto.md` — casos de prueba con datos sintéticos y su estado.
- `tablas/*.csv` — plantillas importables (solo encabezados).
- `ejemplos-sinteticos/*.csv` — filas ficticias coherentes para el piloto (dominio `@ejemplo.com`; ningún dato real).

## Propuesta futura de enlace (no aplicada)

Cuando el portal exista, se propone —sin tocar cabeceras en esta etapa—
añadir en el pie de la página pública un enlace discreto **«Mi SoPeD»**
hacia `/mi-soped/`, manteniendo «Ingresar» como acceso a la plataforma
actual (Firebase) para no romper sesiones ni flujos existentes. La
decisión y el momento de enlazarlo quedan fuera de esta entrega.
