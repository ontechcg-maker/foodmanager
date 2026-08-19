-- ==============================================================================
-- FOODMANAGER AI — TABELAS COMPLEMENTARES SUPABASE
-- Execute este script no SQL Editor do Supabase se ainda não executou
-- ==============================================================================

-- 10. TABELA DE MOVIMENTAÇÕES DE ESTOQUE
CREATE TABLE IF NOT EXISTS inventory_movements (
  id TEXT PRIMARY KEY,
  date TIMESTAMPTZ DEFAULT NOW(),
  ingredient_id TEXT NOT NULL,
  movement_type TEXT NOT NULL,
  quantity NUMERIC(10, 3) NOT NULL,
  unit_price NUMERIC(10, 2),
  total_value NUMERIC(10, 2),
  notes TEXT,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 11. TABELA DE REGISTROS DE DESPERDÍCIO & PERDAS
CREATE TABLE IF NOT EXISTS waste_records (
  id TEXT PRIMARY KEY,
  date DATE NOT NULL,
  meal_plan_id TEXT,
  total_cost_loss NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TABELA DE LOGS DE AUDITORIA
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  user_id TEXT,
  user_name TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  entity_name TEXT,
  previous_value TEXT,
  new_value TEXT,
  details TEXT,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Habilitar RLS e Políticas
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Acesso Publico InventoryMovements" ON inventory_movements;
DROP POLICY IF EXISTS "Acesso Publico WasteRecords" ON waste_records;
DROP POLICY IF EXISTS "Acesso Publico AuditLogs" ON audit_logs;

CREATE POLICY "Acesso Publico InventoryMovements" ON inventory_movements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico WasteRecords" ON waste_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico AuditLogs" ON audit_logs FOR ALL USING (true) WITH CHECK (true);
