import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Database, 
  Users, 
  RotateCcw, 
  Trash2, 
  Download, 
  Upload, 
  Save,
  Cpu,
  Key,
  ExternalLink,
  Sparkles,
  Phone,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LLMProvider, PMSProvider } from '../../types';

export const SettingsModule: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    auditLogs, 
    resetDemoData, 
    clearDemoData, 
    exportData, 
    importData, 
    showToast,
    isSupabaseConnected,
    supabaseSyncStatus,
    syncToSupabase,
    fetchFromSupabase,
    testSupabase
  } = useApp();

  const [activeTab, setActiveTab] = useState<'parametros' | 'supabase' | 'integracoes' | 'auditoria' | 'dados' | 'perfis'>('parametros');

  const [formData, setFormData] = useState({
    hotelName: settings.hotelName,
    restaurantName: settings.restaurantName,
    breakfastTransferPerGuest: settings.breakfastTransferPerGuest,
    lunchFixedPricePerGuest: settings.lunchFixedPricePerGuest || 68.00,
    dinnerFixedPricePerGuest: settings.dinnerFixedPricePerGuest || 55.00,
    appetizerOrderRatePercent: settings.appetizerOrderRatePercent || 35,
    targetMinMarginPercent: settings.targetMinMarginPercent,
    targetIdealMarginPercent: settings.targetIdealMarginPercent,
    targetPremiumMarginPercent: settings.targetPremiumMarginPercent,
    defaultLunchAdherencePercent: settings.defaultLunchAdherencePercent,
    defaultDinnerAdherencePercent: settings.defaultDinnerAdherencePercent,
    safetyStockMultiplier: settings.safetyStockMultiplier,
    fixedCostsMonthly: settings.fixedCostsMonthly,
    laborCostRatePerHour: settings.laborCostRatePerHour
  });

  // Supabase Config State
  const [supabaseUrl, setSupabaseUrl] = useState(settings.supabaseConfig?.supabaseUrl || '');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(settings.supabaseConfig?.supabaseAnonKey || '');
  const [supabaseAutoSync, setSupabaseAutoSync] = useState(settings.supabaseConfig?.autoSync ?? true);
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  // LLM Config State
  const [llmProvider, setLlmProvider] = useState<LLMProvider>(settings.llmConfig?.provider || 'local');
  const [geminiKey, setGeminiKey] = useState(settings.llmConfig?.geminiApiKey || '');
  const [geminiModel, setGeminiModel] = useState(settings.llmConfig?.geminiModel || 'gemini-2.5-flash');
  const [openRouterKey, setOpenRouterKey] = useState(settings.llmConfig?.openRouterApiKey || '');
  const [openRouterModel, setOpenRouterModel] = useState(settings.llmConfig?.openRouterModel || 'anthropic/claude-3.7-sonnet');

  // PMS Config State
  const [pmsProvider, setPmsProvider] = useState<PMSProvider>(settings.pmsConfig?.provider || 'totvs');
  const [pmsEndpoint, setPmsEndpoint] = useState(settings.pmsConfig?.apiEndpoint || 'https://api.totvs.com.br/hotal/v2');
  const [pmsToken, setPmsToken] = useState(settings.pmsConfig?.apiToken || 'live_token_hotel_fazenda_***');

  const handleSaveParams = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
  };

  const handleSaveSupabaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      supabaseConfig: {
        supabaseUrl,
        supabaseAnonKey,
        autoSync: supabaseAutoSync,
        lastSyncTimestamp: new Date().toISOString(),
        syncStatus: isSupabaseConnected ? 'connected' : 'disconnected'
      }
    });
    showToast('Configurações do Supabase salvas com sucesso!');
  };

  const handleTestSupabaseConnection = async () => {
    setIsTestingSupabase(true);
    setTestResult(null);
    try {
      // Salva temporariamente para testar
      updateSettings({
        supabaseConfig: {
          supabaseUrl,
          supabaseAnonKey,
          autoSync: supabaseAutoSync
        }
      });
      const res = await testSupabase();
      setTestResult(res);
      if (res.success) {
        showToast('Supabase conectado com sucesso!');
      }
    } finally {
      setIsTestingSupabase(false);
    }
  };

  const handleCopySqlSchema = () => {
    const sqlContent = `-- FOODMANAGER AI SUPABASE SCHEMA
-- Execute este script no SQL Editor do Supabase (https://app.supabase.com)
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

CREATE TABLE IF NOT EXISTS supplier_prices (
  id TEXT PRIMARY KEY,
  supplier_id TEXT NOT NULL,
  ingredient_id TEXT NOT NULL,
  quoted_price NUMERIC(10, 2) NOT NULL,
  is_best_quote BOOLEAN DEFAULT false,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

ALTER TABLE hotel_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Settings" ON hotel_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Guests" ON guests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Ingredients" ON ingredients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Recipes" ON recipes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Menus" ON menus FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public MealPlans" ON meal_plans FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Suppliers" ON suppliers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public SupplierPrices" ON supplier_prices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public PurchaseOrders" ON purchase_orders FOR ALL USING (true) WITH CHECK (true);`;

    navigator.clipboard.writeText(sqlContent);
    setCopiedSql(true);
    showToast('Script SQL copiado para a área de transferência!');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleSaveIntegrations = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      llmConfig: {
        provider: llmProvider,
        geminiApiKey: geminiKey,
        geminiModel,
        openRouterApiKey: openRouterKey,
        openRouterModel
      },
      pmsConfig: {
        provider: pmsProvider,
        apiEndpoint: pmsEndpoint,
        apiToken: pmsToken,
        autoSyncEnabled: true
      }
    });
    showToast('Configurações de IA e PMS salvas com sucesso!');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        importData(content);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              SISTEMA & CONFIGURAÇÕES
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Configurações, Supabase Cloud, IA & Auditoria
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Conecte seu banco PostgreSQL no Supabase, configure o Gemini/OpenRouter e gerencie o hotel fazenda
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-4 text-xs font-bold overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('parametros')}
          className={`pb-3 border-b-2 transition-colors shrink-0 ${
            activeTab === 'parametros' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Parâmetros Operacionais
        </button>

        <button
          onClick={() => setActiveTab('supabase')}
          className={`pb-3 border-b-2 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === 'supabase' ? 'border-emerald-400 text-emerald-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Supabase (PostgreSQL Cloud)</span>
          <span className={`w-2 h-2 rounded-full ${isSupabaseConnected ? 'bg-emerald-400' : 'bg-gray-500'}`}></span>
        </button>

        <button
          onClick={() => setActiveTab('integracoes')}
          className={`pb-3 border-b-2 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === 'integracoes' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>IA (Gemini/OpenRouter) & PMS</span>
        </button>

        <button
          onClick={() => setActiveTab('auditoria')}
          className={`pb-3 border-b-2 transition-colors shrink-0 ${
            activeTab === 'auditoria' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Trilha de Auditoria ({auditLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('perfis')}
          className={`pb-3 border-b-2 transition-colors shrink-0 ${
            activeTab === 'perfis' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Perfis de Acesso
        </button>

        <button
          onClick={() => setActiveTab('dados')}
          className={`pb-3 border-b-2 transition-colors shrink-0 ${
            activeTab === 'dados' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Backup & Demonstração
        </button>
      </div>

      {/* TAB 1: PARÂMETROS OPERACIONAIS */}
      {activeTab === 'parametros' && (
        <form onSubmit={handleSaveParams} className="glass-panel p-6 rounded-3xl border-white/10 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 font-medium mb-1">Nome do Hotel Fazenda</label>
              <input
                type="text"
                value={formData.hotelName}
                onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-medium mb-1">Nome do Restaurante</label>
              <input
                type="text"
                value={formData.restaurantName}
                onChange={(e) => setFormData({ ...formData, restaurantName: e.target.value })}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-3">
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              ☕ Repasse do Café & Preços Únicos do Buffet Livre
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Repasse do Café / Hóspede (R$)</label>
                <input
                  type="number"
                  step="0.50"
                  value={formData.breakfastTransferPerGuest}
                  onChange={(e) => setFormData({ ...formData, breakfastTransferPerGuest: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-amber-300 font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Preço Único Buffet Almoço (R$)</label>
                <input
                  type="number"
                  step="1.00"
                  value={formData.lunchFixedPricePerGuest}
                  onChange={(e) => setFormData({ ...formData, lunchFixedPricePerGuest: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-emerald-400 font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Preço Único Buffet Jantar (R$)</label>
                <input
                  type="number"
                  step="1.00"
                  value={formData.dinnerFixedPricePerGuest}
                  onChange={(e) => setFormData({ ...formData, dinnerFixedPricePerGuest: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-blue-400 font-bold focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 font-medium mb-1">Margem Ideal Alvo (%)</label>
              <input
                type="number"
                value={formData.targetIdealMarginPercent}
                onChange={(e) => setFormData({ ...formData, targetIdealMarginPercent: parseInt(e.target.value) || 0 })}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-medium mb-1">Adesão Padrão Almoço (%)</label>
              <input
                type="number"
                value={formData.defaultLunchAdherencePercent}
                onChange={(e) => setFormData({ ...formData, defaultLunchAdherencePercent: parseInt(e.target.value) || 0 })}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-medium mb-1">Adesão Padrão Jantar (%)</label>
              <input
                type="number"
                value={formData.defaultDinnerAdherencePercent}
                onChange={(e) => setFormData({ ...formData, defaultDinnerAdherencePercent: parseInt(e.target.value) || 0 })}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-white/10">
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/40"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Parâmetros</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SUPABASE POSTGRESQL CLOUD */}
      {activeTab === 'supabase' && (
        <div className="space-y-6">
          
          {/* Status Card */}
          <div className="glass-panel p-6 rounded-3xl border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${isSupabaseConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}>
                  <Cloud className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
                    <span>Banco de Dados Cloud (Supabase PostgreSQL)</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isSupabaseConnected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                      supabaseSyncStatus === 'syncing' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                      'bg-gray-800 text-gray-400 border border-white/10'
                    }`}>
                      {isSupabaseConnected ? '🟢 Conectado ao Supabase' :
                       supabaseSyncStatus === 'syncing' ? '🟡 Sincronizando...' :
                       '⚪ Modo Local (Offline)'}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Permite que múltiplos usuários (garçons, cozinha, gerência) acessem e atualizem dados simultaneamente na nuvem
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySqlSchema}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10 transition-all"
                >
                  {copiedSql ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
                  <span>{copiedSql ? 'Copiado!' : 'Copiar Script SQL'}</span>
                </button>

                <a
                  href="https://app.supabase.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all"
                >
                  <span>Abrir Supabase</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Form de Conexão */}
            <form onSubmit={handleSaveSupabaseConfig} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">
                    Supabase Project URL:
                  </label>
                  <input
                    type="url"
                    placeholder="https://seu-projeto-id.supabase.co"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Encontre em: Supabase Dashboard → Settings → API → Project URL
                  </span>
                </div>

                <div>
                  <label className="block text-gray-300 font-medium mb-1">
                    Supabase Anon / Public API Key:
                  </label>
                  <input
                    type="password"
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    value={supabaseAnonKey}
                    onChange={(e) => setSupabaseAnonKey(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Encontre em: Supabase Dashboard → Settings → API → Project API Keys (anon / public)
                  </span>
                </div>
              </div>

              {testResult && (
                <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                  testResult.success ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-red-950/40 border-red-500/40 text-red-200'
                }`}>
                  {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />}
                  <span>{testResult.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleTestSupabaseConnection}
                  disabled={isTestingSupabase || !supabaseUrl || !supabaseAnonKey}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white font-bold text-xs border border-white/10 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingSupabase ? 'animate-spin' : ''}`} />
                  <span>{isTestingSupabase ? 'Testando Conexão...' : 'Testar Conexão Supabase'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-bold text-xs shadow-lg shadow-emerald-950/40 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Credenciais Cloud</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Ações de Sincronização */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-5 rounded-3xl glass-panel border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>Upload Completo para o Supabase</span>
              </div>
              <p className="text-xs text-gray-400">
                Grava todos os dados locais atuais (cardápios, fichas técnicas, hóspedes, compras e estoque) no banco PostgreSQL do Supabase.
              </p>
              <button
                onClick={syncToSupabase}
                disabled={!isSupabaseConnected}
                className="w-full py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 disabled:opacity-40 text-emerald-300 font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Cloud className="w-4 h-4" />
                <span>Sincronizar Banco Local ➔ Supabase</span>
              </button>
            </div>

            <div className="p-5 rounded-3xl glass-panel border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Download className="w-4 h-4 text-cyan-400" />
                <span>Download Completo do Supabase</span>
              </div>
              <p className="text-xs text-gray-400">
                Baixa todas as tabelas mais recentes da nuvem e atualiza a interface instantaneamente.
              </p>
              <button
                onClick={() => fetchFromSupabase()}
                disabled={!isSupabaseConnected}
                className="w-full py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 disabled:opacity-40 text-cyan-300 font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Puxar Dados da Nuvem ➔ App</span>
              </button>
            </div>

          </div>

          {/* Guia Rápido de Configuração */}
          <div className="p-5 rounded-3xl bg-black/40 border border-white/5 space-y-3 text-xs">
            <h4 className="font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Como Criar Seu Banco Supabase Gratuito em 3 Minutos:</span>
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-gray-300 leading-relaxed">
              <li>Acesse <strong>supabase.com</strong> e crie uma conta gratuita.</li>
              <li>Clique em <strong>New Project</strong> e defina um nome (ex: <em>FoodManager Fazenda</em>).</li>
              <li>Vá no menu lateral esquerdo em <strong>SQL Editor</strong>, cole o script copiado no botão <strong>"Copiar Script SQL"</strong> acima e clique em <strong>RUN</strong>.</li>
              <li>Vá em <strong>Project Settings → API</strong>, copie a <strong>Project URL</strong> e a <strong>anon / public key</strong> e cole nos campos acima.</li>
            </ol>
          </div>

        </div>
      )}

      {/* TAB 3: IA & PMS */}
      {activeTab === 'integracoes' && (
        <form onSubmit={handleSaveIntegrations} className="glass-panel p-6 rounded-3xl border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>Provedores de Inteligência Artificial</span>
            </h3>
            <p className="text-xs text-gray-400">
              Escolha entre o Google Gemini ou OpenRouter com seleção livre de qualquer modelo LLM do catálogo
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'local', name: 'Motor Local (Offline)', desc: 'Regras estatísticas e heurísticas sem custo de API' },
              { id: 'gemini', name: 'Google Gemini', desc: 'Conexão direta com a API do Google (Gemini 2.5 Flash / Pro)' },
              { id: 'openrouter', name: 'OpenRouter (Livre)', desc: 'Acesso a Claude 3.7, GPT-4o, DeepSeek R1, Llama 3.3 e +400 modelos' }
            ].map(prov => (
              <div
                key={prov.id}
                onClick={() => setLlmProvider(prov.id as LLMProvider)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  llmProvider === prov.id 
                    ? 'bg-amber-500/15 border-amber-500 text-white font-bold' 
                    : 'bg-black/30 border-white/10 hover:border-white/20 text-gray-400'
                }`}
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-white">{prov.name}</span>
                  {llmProvider === prov.id && <span className="text-[10px] bg-amber-500 text-gray-950 px-1.5 py-0.5 rounded font-bold">ATIVO</span>}
                </div>
                <p className="text-[11px] text-gray-400 mt-1">{prov.desc}</p>
              </div>
            ))}
          </div>

          {llmProvider === 'gemini' && (
            <div className="p-4 rounded-2xl bg-black/40 border border-amber-500/30 space-y-3 text-xs">
              <span className="font-bold text-amber-300 uppercase block">Configurações do Google Gemini</span>
              <div>
                <label className="block text-gray-300 mb-1">Chave de API do Gemini (Google AI Studio):</label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Modelo do Gemini:</label>
                <select
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultrarrápido & Econômico - Recomendado)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Raciocínio Complexo e Análise Profunda)</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                </select>
              </div>
            </div>
          )}

          {llmProvider === 'openrouter' && (
            <div className="p-4 rounded-2xl bg-black/40 border border-amber-500/30 space-y-3 text-xs">
              <span className="font-bold text-amber-300 uppercase block">Configurações do OpenRouter</span>
              <div>
                <label className="block text-gray-300 mb-1">Chave de API do OpenRouter:</label>
                <input
                  type="password"
                  placeholder="sk-or-v1-..."
                  value={openRouterKey}
                  onChange={(e) => setOpenRouterKey(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Nome do Modelo no OpenRouter (Digite Livremente):</label>
                <input
                  type="text"
                  placeholder="Ex: anthropic/claude-3.7-sonnet ou deepseek/deepseek-r1 ou openai/gpt-4o"
                  value={openRouterModel}
                  onChange={(e) => setOpenRouterModel(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white font-mono"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">
                  Você pode digitar livremente qualquer modelo disponível no catálogo do OpenRouter.
                </span>
              </div>
            </div>
          )}

          {/* Configurações PMS Hotel */}
          <div className="p-4 rounded-2xl bg-gray-900 border border-white/10 space-y-3 text-xs">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Integração com PMS do Hotel (Property Management System)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-gray-300 mb-1">Sistema PMS:</label>
                <select
                  value={pmsProvider}
                  onChange={(e) => setPmsProvider(e.target.value as any)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  <option value="totvs">TOTVS Hotal</option>
                  <option value="desbravador">Desbravador Software</option>
                  <option value="cloudbeds">Cloudbeds PMS</option>
                  <option value="omnibees">Omnibees CRS/PMS</option>
                  <option value="manual_json">Importação JSON/CSV Manual</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Endpoint de Integração API:</label>
                <input
                  type="text"
                  value={pmsEndpoint}
                  onChange={(e) => setPmsEndpoint(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Token de Acesso / API Key:</label>
                <input
                  type="password"
                  value={pmsToken}
                  onChange={(e) => setPmsToken(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-white/10">
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/40"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Integrações & Chaves de API</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: TRILHA DE AUDITORIA */}
      {activeTab === 'auditoria' && (
        <div className="glass-panel p-6 rounded-3xl border-white/10 space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h3 className="font-serif font-bold text-white text-base">
              Trilha de Auditoria & Modificações do Sistema
            </h3>
            <p className="text-xs text-gray-400">
              Todas as alterações de preços, criação de receitas, ajustes de estoque e configurações são registradas com data, hora e usuário
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th className="py-2.5 px-3">Data / Hora</th>
                  <th className="py-2.5 px-3">Usuário</th>
                  <th className="py-2.5 px-3">Ação</th>
                  <th className="py-2.5 px-3">Entidade</th>
                  <th className="py-2.5 px-3">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5">
                    <td className="py-2.5 px-3 font-mono text-gray-400 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-2.5 px-3 font-bold text-white">{log.userName}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        log.action === 'price_change' ? 'bg-amber-500/20 text-amber-300' :
                        log.action === 'stock_adjustment' ? 'bg-blue-500/20 text-blue-300' :
                        log.action === 'delete' ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">{log.entityName}</td>
                    <td className="py-2.5 px-3 text-gray-300">
                      {log.details || `${log.previousValue ? `De ${log.previousValue} para ` : ''}${log.newValue || ''}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: PERFIS DE ACESSO */}
      {activeTab === 'perfis' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { role: 'Administrador', desc: 'Acesso total a todas as configurações, auditoria, precificação, fichas técnicas e banco de dados.', badge: 'Controle Total', color: 'border-amber-500/40 text-amber-300' },
            { role: 'Gerente Geral', desc: 'Aprova compras, define cardápios, ajusta margens, visualiza DRE e relatórios de lucratividade.', badge: 'Gestão & Compras', color: 'border-blue-500/40 text-blue-300' },
            { role: 'Chef / Cozinha', desc: 'Acesso a checklists de produção, fichas técnicas, registro de desperdício e demandas do dia.', badge: 'Operação Cozinha', color: 'border-emerald-500/40 text-emerald-300' },
            { role: 'Estoque / Compras', desc: 'Movimentações de entrada/saída, inventário, cotações de fornecedores e recebimento de mercadorias.', badge: 'Almoxarifado', color: 'border-purple-500/40 text-purple-300' },
            { role: 'Financeiro', desc: 'DRE do restaurante, custos de alimentos, rateio do café da manhã e conferência de faturas.', badge: 'Financeiro & DRE', color: 'border-cyan-500/40 text-cyan-300' },
            { role: 'Consulta', desc: 'Visualização somente-leitura dos cardápios e relatórios gerais sem permissão de alteração.', badge: 'Somente Leitura', color: 'border-gray-500/40 text-gray-300' }
          ].map((p, i) => (
            <div key={i} className="glass-panel p-5 rounded-2xl border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">{p.role}</h4>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${p.color}`}>
                  {p.badge}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 6: GERENCIAMENTO DE DADOS & BACKUP */}
      {activeTab === 'dados' && (
        <div className="glass-panel p-6 rounded-3xl border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="font-serif font-bold text-white text-base">
              Backup, Restauração e Dados de Demonstração
            </h3>
            <p className="text-xs text-gray-400">
              Exporte seus dados em JSON para segurança total ou restaure o dataset de exemplo do Hotel Fazenda modelo
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Exportar JSON */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
              <span className="font-bold text-xs text-white uppercase block">Exportar Backup Completo</span>
              <p className="text-xs text-gray-400">Gera arquivo JSON com todas as entidades, receitas, estoque e histórico.</p>
              <button
                onClick={exportData}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Baixar Backup JSON</span>
              </button>
            </div>

            {/* Importar JSON */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
              <span className="font-bold text-xs text-white uppercase block">Restaurar de Arquivo JSON</span>
              <p className="text-xs text-gray-400">Carrega um backup prévio salvo no seu dispositivo.</p>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10 transition-colors cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Selecionar Arquivo JSON</span>
                <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
              </label>
            </div>

            {/* Restaurar Dados Demo */}
            <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-3">
              <span className="font-bold text-xs text-amber-300 uppercase block">Restaurar Dados Modelo</span>
              <p className="text-xs text-gray-300">Carrega 80 hóspedes, receitas completas, fornecedores e histórico de sábado.</p>
              <button
                onClick={() => {
                  if (confirm('Restaurar os dados de demonstração do Hotel Fazenda modelo?')) {
                    resetDemoData();
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restaurar Demonstração</span>
              </button>
            </div>

            {/* Limpar Dados Demo */}
            <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/30 space-y-3">
              <span className="font-bold text-xs text-red-300 uppercase block">Iniciar Restaurante Vazio</span>
              <p className="text-xs text-gray-300">Exclui todos os dados de teste para você cadastrar seus insumos reais.</p>
              <button
                onClick={() => {
                  if (confirm('Atenção: deseja realmente limpar todos os dados de teste para iniciar do zero?')) {
                    clearDemoData();
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Limpar Banco de Dados</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
