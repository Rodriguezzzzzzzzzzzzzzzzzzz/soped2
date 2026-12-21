# SoPeD — Sociedad Peruana de Debate

Plataforma académica institucional completa construida con Next.js 14, TypeScript y Tailwind CSS.

## Stack

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS + CSS Variables
- **Fuentes**: Cormorant Garamond + Outfit (Google Fonts)

## Rutas disponibles

| Ruta | Descripción |
|------|-------------|
| `/` | Home institucional con IntroLoader Ferrari |
| `/nosotros` | Misión, visión y equipo directivo |
| `/programas` | Catálogo de programas académicos |
| `/funda-tu-club` | Programa “Funda tu club de debate” y solicitud de reunión institucional |
| `/clubes` | Página del programa de clubes de debate |
| `/eventos` | Catálogo de eventos con filtros |
| `/mun` | Página del programa SoPeD MUN |
| `/debate-escolar` | Programa de Debate Escolar |
| `/inscripcion` | Centro de inscripción (4 formularios) |
| `/login` | Autenticación institucional |
| `/dashboard` | Panel de control del usuario |

## Instalación local

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## Deploy en Cloudflare Pages

1. Sube este repositorio a GitHub
2. En Cloudflare Pages → Create project → Connect to Git
3. Selecciona el repositorio
4. Configuración de build:
   - **Framework preset**: Next.js
   - **Build command**: `npm run build`
   - **Build output directory**: `.next`
5. Click "Save and Deploy"

## Variables de entorno

El sitio público puede exportarse sin variables de entorno. Para habilitar la autenticación, el panel de usuario y las inscripciones MUN en producción, configurar en Cloudflare Pages → Settings → Environment variables (ver `.env.example`):

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Sin estas variables, el build estático se completa y las páginas públicas funcionan; las rutas de autenticación y administración quedan inactivas hasta configurarlas.

### Formulario `/funda-tu-club` — configuración pendiente

El formulario de solicitudes de reunión del programa de clubes reutiliza `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` y escribe en la tabla `club_interest_requests` (tipo de solicitud, institución, contacto, WhatsApp opcional, áreas de interés y contexto opcional de hasta 600 caracteres). Antes de habilitarlo en producción:

1. Ejecutar [`docs/migrations/2026-12-17_club_interest_requests.sql`](docs/migrations/2026-12-17_club_interest_requests.sql) en el SQL Editor de Supabase. La tabla tiene RLS de solo inserción para la clave anónima; la revisión se hace desde el panel de Supabase. La estructura vigente usa `whatsapp`, `interest_areas` y `context` (sin cantidad aproximada de interesados); si se ejecutó el borrador anterior en un entorno de pruebas, hay que recrear la tabla antes de habilitar el formulario.
2. Configurar una notificación por correo a `alianzas@soped.pe` (servicio transaccional o proceso externo). El repositorio no incluye un servicio de correo transaccional y el export estático no admite API routes.

Sin Supabase configurado, o si el insert falla (por ejemplo, porque la tabla aún no existe), el formulario **nunca muestra el mensaje de éxito**: avisa que la solicitud no se envió y ofrece un enlace `mailto:alianzas@soped.pe` con los datos ya completados. No se deben exponer claves `service_role` ni credenciales de correo en el cliente.
