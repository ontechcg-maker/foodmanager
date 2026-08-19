-- ==============================================================================
-- FOODMANAGER AI — SCHEMA COMPLETO PARA SUPABASE (POSTGRESQL)
-- ==============================================================================
-- Execute este script no SQL Editor do seu projeto Supabase (https://app.supabase.com)

-- 1. TABELA DE CONFIGURAÇÕES DO SISTEMA E HOTEL
CREATE TABLE IF NOT EXISTS hotel_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  hotel_name TEXT NOT NULL DEFAULT 'Hotel Fazenda Vale dos Eucaliptos',
  restaurant_name TEXT NOT NULL DEFAULT 'Restaurante Sabor da Terra',
  breakfast_transfer NUMERIC(10, 2) NOT NULL DEFAULT 30.00,
  lunch_fixed_price NUMERIC(10, 2) NOT NULL DEFAULT 68.00,
  dinner_fixed_price NUMERIC(10, 2) NOT NULL DEFAULT 55.00,
  appetizer_rate NUMERIC(5, 2) NOT NULL DEFAULT 35.00,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TABELA DE HÓSPEDES & RESERVAS (INTEGRAÇÃO PMS)
CREATE TABLE IF NOT EXISTS guests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  adults_count INTEGER NOT NULL DEFAULT 1,
  children_count INTEGER NOT NULL DEFAULT 0,
  check_in DATE,
  check_out DATE,
  room_number TEXT,
  guest_type TEXT DEFAULT 'familia',
  dietary_restrictions JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  status TEXT DEFAULT 'hospedado',
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABELA DE INSUMOS & ESTOQUE
CREATE TABLE IF NOT EXISTS ingredients (
  id TEXT PRIMARY KEY,
  code TEXT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  current_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  min_stock NUMERIC(10, 3) NOT NULL DEFAULT 0.000,
  current_stock NUMERIC(10, 3) NOT NULL DEFAULT 0.000,
  primary_supplier_id TEXT,
  yield_factor NUMERIC(5, 2) DEFAULT 1.00,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABELA DE FICHAS TÉCNICAS (RECEITAS & PORÇÕES)
CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  code TEXT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  portions NUMERIC(8, 2) DEFAULT 1.00,
  prep_time_minutes INTEGER DEFAULT 20,
  direct_cost NUMERIC(10, 2) DEFAULT 0.00,
  indirect_cost NUMERIC(10, 2) DEFAULT 0.00,
  total_cost_per_portion NUMERIC(10, 2) DEFAULT 0.00,
  current_selling_price NUMERIC(10, 2) DEFAULT 0.00,
  target_margin_percent NUMERIC(5, 2) DEFAULT 65.00,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABELA DE CARDÁPIOS
CREATE TABLE IF NOT EXISTS menus (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  meal_type TEXT NOT NULL,
  season_or_period TEXT DEFAULT 'geral',
  status TEXT DEFAULT 'ativo',
  direct_sale_price NUMERIC(10, 2),
  items JSONB NOT NULL DEFAULT '{}'::jsonb,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABELA DE PLANEJAMENTO DE REFEIÇÕES (PRODUÇÃO & MISE EN PLACE)
CREATE TABLE IF NOT EXISTS meal_plans (
  id TEXT PRIMARY KEY,
  date DATE NOT NULL,
  meal_type TEXT NOT NULL,
  menu_id TEXT,
  menu_name TEXT,
  total_guests INTEGER NOT NULL DEFAULT 0,
  adherence_rate_percent NUMERIC(5, 2) DEFAULT 74.00,
  estimated_meals_count INTEGER NOT NULL DEFAULT 0,
  status TEXT DEFAULT 'planejado',
  dish_estimates JSONB DEFAULT '[]'::jsonb,
  production_requirements JSONB DEFAULT '[]'::jsonb,
  financials JSONB DEFAULT '{}'::jsonb,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABELA DE FORNECEDORES
CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  code TEXT,
  trade_name TEXT NOT NULL,
  legal_name TEXT,
  cnpj TEXT,
  phone TEXT,
  whatsapp TEXT,
  contact_person TEXT,
  category TEXT,
  status TEXT DEFAULT 'ativo',
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABELA DE COTAÇÕES E PREÇOS DE FORNECEDORES
CREATE TABLE IF NOT EXISTS supplier_prices (
  id TEXT PRIMARY KEY,
  supplier_id TEXT NOT NULL,
  ingredient_id TEXT NOT NULL,
  quoted_price NUMERIC(10, 2) NOT NULL,
  is_best_quote BOOLEAN DEFAULT false,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABELA DE ORDENS DE COMPRA (DISPARO WHATSAPP)
CREATE TABLE IF NOT EXISTS purchase_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  supplier_name TEXT NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  status TEXT DEFAULT 'pendente',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- ==============================================================================
-- POLÍTICAS DE ACESSO (ROW LEVEL SECURITY - RLS)
-- Permite leitura e escrita públicas via chave anônima para a aplicação web
-- ==============================================================================
ALTER TABLE hotel_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso Publico Settings" ON hotel_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico Guests" ON guests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico Ingredients" ON ingredients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico Recipes" ON recipes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico Menus" ON menus FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico MealPlans" ON meal_plans FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico Suppliers" ON suppliers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico SupplierPrices" ON supplier_prices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico PurchaseOrders" ON purchase_orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico InventoryMovements" ON inventory_movements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico WasteRecords" ON waste_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso Publico AuditLogs" ON audit_logs FOR ALL USING (true) WITH CHECK (true);

-- Inserir Configuração Inicial Padrão
INSERT INTO hotel_settings (id, hotel_name, restaurant_name, breakfast_transfer, lunch_fixed_price, dinner_fixed_price, appetizer_rate)
VALUES ('global', 'Hotel Fazenda Vale dos Eucaliptos', 'Restaurante Sabor da Terra', 30.00, 68.00, 55.00, 35.00)
ON CONFLICT (id) DO NOTHING;
