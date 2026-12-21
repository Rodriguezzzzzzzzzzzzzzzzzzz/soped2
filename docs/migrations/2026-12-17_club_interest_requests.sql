-- SoPeD — Solicitudes de reunión para fundar o fortalecer un club de debate
-- Ruta: /funda-tu-club
--
-- Ejecutar en el SQL Editor del proyecto de Supabase antes de habilitar el
-- envío en línea del formulario. El formulario público solo inserta filas;
-- la revisión se realiza desde el panel de Supabase o con la service role.
--
-- Nota: no se incluyen DNI, dirección particular ni documentos escolares.

CREATE TABLE IF NOT EXISTS public.club_interest_requests (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_type            TEXT NOT NULL
                            CHECK (request_type IN ('fundar', 'fortalecer')),
  institution_name        TEXT NOT NULL
                            CHECK (char_length(btrim(institution_name)) BETWEEN 1 AND 200),
  institution_type        TEXT NOT NULL
                            CHECK (institution_type IN ('colegio', 'instituto', 'universidad')),
  city_region             TEXT NOT NULL
                            CHECK (char_length(btrim(city_region)) BETWEEN 1 AND 160),
  contact_name            TEXT NOT NULL
                            CHECK (char_length(btrim(contact_name)) BETWEEN 1 AND 160),
  contact_role            TEXT NOT NULL
                            CHECK (contact_role IN ('estudiante', 'docente', 'autoridad', 'otro')),
  email                   TEXT NOT NULL
                            CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  whatsapp                TEXT
                            CHECK (whatsapp IS NULL OR char_length(btrim(whatsapp)) BETWEEN 1 AND 40),
  interest_areas          TEXT[] NOT NULL DEFAULT '{}'::TEXT[]
                            CHECK (
                              interest_areas <@ ARRAY[
                                'Debate',
                                'Oratoria',
                                'Modelos de Naciones Unidas',
                                'Por definir'
                              ]::TEXT[]
                            ),
  context                 TEXT
                            CHECK (context IS NULL OR char_length(context) <= 600),
  consent                 BOOLEAN NOT NULL
                            CHECK (consent = TRUE),
  status                  TEXT NOT NULL DEFAULT 'nuevo'
                            CHECK (status IN ('nuevo', 'en_revision', 'contactado', 'cerrado')),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_club_interest_created
  ON public.club_interest_requests (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_club_interest_status
  ON public.club_interest_requests (status);

-- Seguridad a nivel de fila: el público solo puede insertar.
-- No se permite lectura, actualización ni eliminación con la clave anónima.
ALTER TABLE public.club_interest_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "club_interest_public_insert"
  ON public.club_interest_requests;

CREATE POLICY "club_interest_public_insert"
  ON public.club_interest_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

REVOKE SELECT, UPDATE, DELETE, TRUNCATE
  ON public.club_interest_requests
  FROM anon, authenticated;

GRANT INSERT ON public.club_interest_requests TO anon, authenticated;

COMMENT ON TABLE public.club_interest_requests IS
  'Solicitudes de reunión del formulario público /funda-tu-club (fundar o fortalecer un club de debate).';
