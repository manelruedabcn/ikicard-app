-- ============================================================
-- «UN MES CONOCIENDO TU IKIGAI» — origen «plantilla».
-- Quien empieza el mes desde la plantilla ikigai de la web
-- (/programa/empezar?src=plantilla) queda con ese origen.
-- Requiere migrations/programa-confirmacion.sql. Ejecutar en el SQL editor
-- de Supabase ANTES de desplegar el código.
-- Solo amplía los valores admitidos: no cambia ninguna fila. Idempotente.
-- ============================================================

ALTER TABLE programa_inscripciones DROP CONSTRAINT IF EXISTS programa_inscripciones_origen_check;
ALTER TABLE programa_inscripciones ADD CONSTRAINT programa_inscripciones_origen_check
  CHECK (origen IN ('test', 'programa', 'plantilla'));
