-- ============================================================
-- ¿DE QUIÉN ES TU MIEDO?  (Test del miedo)
-- Herramienta autónoma, misma estructura que heridas/máscaras:
-- 15 frases (5 figuras × 3), escala 1-5 → suma por figura →
-- banda → copy fijo (determinista, cero IA). Después, dos pasos
-- breves: de dónde crees que viene (origen) y si hoy te protege
-- o te gobierna (vigencia). Puede cruzar con mask_results.
--
-- Contenido y lógica: lib/miedo-content.ts (BORRADOR de copy,
-- pendiente de reescritura por Manel).
--
-- Ejecutar en el editor SQL de Supabase ANTES de desplegar el
-- código. Idempotente.
-- ============================================================

-- ----
-- Registrar la herramienta en el catálogo. Ruta: /miedo
-- Fase "comprende", junto a heridas y máscaras.
-- ----
INSERT INTO tools (code, name, description, route, phase, sort_order)
VALUES
  ('miedo', '¿De quién es tu miedo?', 'Mira qué miedo te mueve y de dónde viene', '/miedo', 'comprende', 29)
ON CONFLICT (code) DO NOTHING;

-- ----
-- Resultado. UNA fila por usuario (se sobreescribe al repetir).
--
--   scores    = las 15 puntuaciones 1-5 por id de frase:
--               {"prot_1":4,...,"dem_3":2}.
--   sums      = suma por figura (3-15 cada una):
--               {"protector":11,"adaptador":8,...}.
--   dominant  = figura con la suma más alta. Códigos:
--               protector | adaptador | buscador | controlador | demostrador.
--   origin    = respuestas del paso de origen por código:
--               {"familia":"si","vivido":"ns","entorno":"no","serie":"si"}.
--   vigencia  = puntuaciones 1-5 del paso de vigencia:
--               {"vig_protege":4,"vig_renuncia":2,"vig_distinto":3}.
--   verdict   = protege | ambos | gobierna (calculado en cliente).
--   reflection= ejercicio de cierre: {"miedo_aprendi":"...",...}.
-- ----
CREATE TABLE IF NOT EXISTS miedo_results (
  user_id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  sums JSONB NOT NULL DEFAULT '{}'::jsonb,
  dominant TEXT,
  origin JSONB NOT NULL DEFAULT '{}'::jsonb,
  vigencia JSONB NOT NULL DEFAULT '{}'::jsonb,
  verdict TEXT,
  reflection JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- El resultado es privado: cada usuario solo ve y edita el suyo.
ALTER TABLE miedo_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own miedo result" ON miedo_results;
CREATE POLICY "own miedo result" ON miedo_results FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
