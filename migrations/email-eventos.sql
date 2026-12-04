-- ============================================================
-- EVENTOS DE CORREO (04-12-2026) — saber si los correos llegan,
-- se abren y se pulsan.
--
-- Resend avisa de cada evento (enviado, entregado, abierto, clic,
-- rebotado…) a /api/resend/webhook, que guarda una fila por evento.
-- Los correos del programa y del seguimiento llevan etiquetas
-- (tipo, mensaje, inscripcion, ref) para saber cuál es cada uno.
--
-- Aperturas y clics solo se registran si están activados en Resend
-- (Domains → ikigaier.com → Open tracking / Click tracking). La
-- apertura es orientativa: algunos gestores la marcan solos (Apple
-- Mail) y otros la ocultan si no cargan imágenes.
--
-- RLS activada y sin políticas: solo el servidor lee y escribe.
-- Ejecutar en el SQL editor de Supabase ANTES de desplegar. Idempotente.
-- ============================================================

CREATE TABLE IF NOT EXISTS email_eventos (
  id BIGSERIAL PRIMARY KEY,
  email_id TEXT NOT NULL,            -- id del correo en Resend
  tipo TEXT NOT NULL,                -- 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained' | 'delivery_delayed'…
  destinatario TEXT,
  asunto TEXT,
  etiquetas JSONB,                   -- { tipo, mensaje, inscripcion, ref }
  enlace TEXT,                       -- en los clics, el enlace pulsado
  ocurrido_at TIMESTAMPTZ NOT NULL,
  recibido_at TIMESTAMPTZ DEFAULT now()
);

-- Resend reintenta si no respondemos a tiempo: el mismo evento no se guarda dos veces.
CREATE UNIQUE INDEX IF NOT EXISTS email_eventos_unico_idx ON email_eventos (email_id, tipo, ocurrido_at);
CREATE INDEX IF NOT EXISTS email_eventos_destinatario_idx ON email_eventos (destinatario);

ALTER TABLE email_eventos ENABLE ROW LEVEL SECURITY;

-- Una fila por correo: cuándo salió, si llegó, cuándo se abrió por
-- primera vez, cuántas veces y si se pulsó algo.
CREATE OR REPLACE VIEW email_resumen WITH (security_invoker = on) AS
SELECT
  email_id,
  max(destinatario) AS destinatario,
  max(asunto) AS asunto,
  max(etiquetas ->> 'tipo') AS tipo,
  max(etiquetas ->> 'mensaje') AS mensaje,
  max(etiquetas ->> 'inscripcion') AS inscripcion_id,
  min(ocurrido_at) FILTER (WHERE tipo = 'sent') AS enviado_at,
  min(ocurrido_at) FILTER (WHERE tipo = 'delivered') AS entregado_at,
  min(ocurrido_at) FILTER (WHERE tipo = 'opened') AS primera_apertura_at,
  count(*) FILTER (WHERE tipo = 'opened') AS aperturas,
  count(*) FILTER (WHERE tipo = 'clicked') AS clics,
  bool_or(tipo IN ('bounced', 'complained')) AS problema
FROM email_eventos
GROUP BY email_id;
