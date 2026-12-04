-- ============================================================
-- INVENTARIO HONESTO — seguimiento también para quien entra en
-- «Un mes conociendo tu ikigai» desde el test (04-12-2026).
--
-- Hasta ahora el seguimiento («¿Lo que leíste tenía que ver
-- contigo?») era solo para contactos del Inventario fuera del
-- programa. Desde hoy, quien se apunta al mes a partir de su test lo
-- recibe el día 4 de su programa, un día después del «A mitad de
-- semana», para que no coincidan dos correos con botones.
--
-- Estas filas no tienen lead (la persona dejó su correo en el
-- programa, no en el Inventario): se identifican por la inscripción.
-- Uno por inscripción, igual que uno por contacto.
--
-- Ejecutar en el SQL editor de Supabase ANTES de desplegar el código.
-- Idempotente.
-- ============================================================

ALTER TABLE inventario_seguimientos ALTER COLUMN lead_id DROP NOT NULL;

ALTER TABLE inventario_seguimientos
  ADD COLUMN IF NOT EXISTS inscripcion_id UUID REFERENCES programa_inscripciones ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS inventario_seguimientos_inscripcion_idx
  ON inventario_seguimientos (inscripcion_id);

-- Cada fila pertenece a un contacto del Inventario o a una inscripción.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'inventario_seguimientos_destino_chk') THEN
    ALTER TABLE inventario_seguimientos
      ADD CONSTRAINT inventario_seguimientos_destino_chk CHECK (lead_id IS NOT NULL OR inscripcion_id IS NOT NULL);
  END IF;
END $$;
