import React from 'react';
import { 
  Bot, 
  Sparkles, 
  Database, 
  ShieldAlert, 
  RotateCcw, 
  Download, 
  UserCheck, 
  Search,
  Bell
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const Navbar: React.FC = () => {
  const { 
    settings, 
    activeRole, 
    setActiveRole, 
    isDemoDataActive, 
    resetDemoData, 
    clearDemoData,
    exportData,
    setActiveView,
    criticalInventoryCount
  } = useApp();

  const roleLabels: Record<UserRole, { label: string; color: string }> = {
    admin: { label: 'Administrador (Total)', color: 'text-amber-400 bg-amber-950/40 border-amber-800/60' },
    gerente: { label: 'Gerente Geral', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/60' },
    cozinha: { label: 'Chef / Cozinha', color: 'text-orange-400 bg-orange-950/40 border-orange-800/60' },
    estoque: { label: 'Gestor de Estoque', color: 'text-blue-400 bg-blue-950/40 border-blue-800/60' },
    financeiro: { label: 'Controladoria & Finanças', color: 'text-purple-400 bg-purple-950/40 border-purple-800/60' },
    consulta: { label: 'Consulta (Somente Leitura)', color: 'text-gray-400 bg-gray-800/40 border-gray-700' }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 px-4 lg:px-8 py-3 transition-all">
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
        
        {/* Logo & Hotel Name */}
        <div className="flex items-center gap-3">
          <div 
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl gradient-gold flex items-center justify-center shadow-lg shadow-amber-900/30 group-hover:scale-105 transition-transform">
              <Bot className="w-5 h-5 text-gray-950 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                  FOODMANAGER <span className="text-amber-400 font-sans font-extrabold text-sm px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30">AI</span>
                </span>
              </div>
              <p className="text-xs text-amber-200/60 font-medium hidden sm:block">
                {settings.hotelName} • {settings.restaurantName}
              </p>
            </div>
          </div>

          {/* Demo Data Pill */}
          {isDemoDataActive && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium animate-pulse-subtle">
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>DADOS DE DEMONSTRAÇÃO</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Deseja excluir os dados de demonstração e iniciar com banco vazio?')) {
                    clearDemoData();
                  }
                }}
                className="ml-1 text-[10px] text-amber-400/70 hover:text-amber-200 underline"
                title="Remover dados de exemplo"
              >
                Limpar
              </button>
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* AI Assistant Quick Trigger */}
          <button
            onClick={() => setActiveView('ai-chat')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-semibold text-xs shadow-md shadow-amber-900/40 active:scale-95 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Assistente IA</span>
          </button>

          {/* Critical Inventory Notification */}
          {criticalInventoryCount > 0 && (
            <button
              onClick={() => setActiveView('inventory')}
              className="relative p-2 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 hover:bg-red-900/50 transition-colors"
              title={`${criticalInventoryCount} itens abaixo do estoque de segurança`}
            >
              <Bell className="w-4 h-4 text-red-400" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center">
                {criticalInventoryCount}
              </span>
            </button>
          )}

          {/* Role Switcher */}
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-gray-400 hidden lg:block" />
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as UserRole)}
              className={`text-xs font-semibold rounded-lg px-2.5 py-1.5 border appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500 ${roleLabels[activeRole].color}`}
            >
              <option value="admin" className="bg-gray-900 text-amber-300">👑 Administrador</option>
              <option value="gerente" className="bg-gray-900 text-emerald-300">👔 Gerente Geral</option>
              <option value="cozinha" className="bg-gray-900 text-orange-300">🍳 Chef / Cozinha</option>
              <option value="estoque" className="bg-gray-900 text-blue-300">📦 Estoque & Compras</option>
              <option value="financeiro" className="bg-gray-900 text-purple-300">📊 Controladoria</option>
              <option value="consulta" className="bg-gray-900 text-gray-300">👁️ Consulta</option>
            </select>
          </div>

          {/* Export / Reset Dropdown Button */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              onClick={exportData}
              className="p-2 rounded-lg bg-gray-800/60 hover:bg-gray-700/80 border border-white/10 text-gray-300 hover:text-white transition-colors"
              title="Exportar backup completo em JSON"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (confirm('Restaurar os dados de demonstração do Hotel Fazenda modelo?')) {
                  resetDemoData();
                }
              }}
              className="p-2 rounded-lg bg-gray-800/60 hover:bg-gray-700/80 border border-white/10 text-gray-300 hover:text-amber-300 transition-colors"
              title="Restaurar dados modelo de demonstração"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
