import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  Boxes, 
  ShoppingCart, 
  MessageSquareCode,
  Menu as MenuIcon,
  X,
  CalendarClock,
  Users,
  UtensilsCrossed,
  BookOpen,
  Calculator,
  Coffee,
  Trash2,
  TrendingUp,
  SlidersHorizontal,
  FileSpreadsheet,
  Settings
} from 'lucide-react';
import { useApp, AppView } from '../../context/AppContext';

export const BottomNav: React.FC = () => {
  const { activeView, setActiveView, criticalInventoryCount, pendingPurchasesCount } = useApp();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const primaryTabs = [
    { id: 'dashboard' as AppView, label: 'Início', icon: LayoutDashboard },
    { id: 'planning' as AppView, label: 'Demanda', icon: Sparkles },
    { 
      id: 'inventory' as AppView, 
      label: 'Estoque', 
      icon: Boxes, 
      badge: criticalInventoryCount > 0 ? criticalInventoryCount : undefined 
    },
    { 
      id: 'purchases' as AppView, 
      label: 'Compras', 
      icon: ShoppingCart,
      badge: pendingPurchasesCount > 0 ? pendingPurchasesCount : undefined
    },
    { id: 'ai-chat' as AppView, label: 'IA Chat', icon: MessageSquareCode, isAI: true }
  ];

  const drawerItems = [
    { id: 'today' as AppView, label: 'Operação de Hoje', icon: CalendarClock },
    { id: 'guests' as AppView, label: 'Hóspedes & Ocupação', icon: Users },
    { id: 'menus' as AppView, label: 'Cardápios', icon: UtensilsCrossed },
    { id: 'recipes' as AppView, label: 'Fichas Técnicas', icon: BookOpen },
    { id: 'pricing' as AppView, label: 'Precificação Inteligente', icon: Calculator },
    { id: 'breakfast' as AppView, label: 'Café da Manhã', icon: Coffee },
    { id: 'waste' as AppView, label: 'Desperdício', icon: Trash2 },
    { id: 'ai-learning' as AppView, label: 'Aprendizado IA & BCG', icon: TrendingUp },
    { id: 'simulator' as AppView, label: 'Simulador Geral', icon: SlidersHorizontal },
    { id: 'reports' as AppView, label: 'Relatórios & KPIs', icon: FileSpreadsheet },
    { id: 'settings' as AppView, label: 'Configurações', icon: Settings }
  ];

  return (
    <>
      {/* Mobile Drawer Modal */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col justify-end animate-in fade-in duration-200">
          <div className="bg-gray-900 border-t border-white/10 rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif font-bold text-amber-300 text-base">Todos os Módulos</h3>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-gray-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setIsDrawerOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-left text-xs font-semibold transition-all ${
                      isActive 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                        : 'bg-white/5 text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-gray-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Bottom Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-dropdown border-t border-white/15 px-2 py-2 flex items-center justify-around">
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive 
                  ? tab.isAI 
                    ? 'text-amber-300 font-bold' 
                    : 'text-amber-400 font-bold scale-105' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${tab.isAI && isActive ? 'text-amber-400' : ''}`} />
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        {/* More Button */}
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-2.5 text-gray-400 hover:text-gray-200"
        >
          <MenuIcon className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Mais</span>
        </button>
      </nav>
    </>
  );
};
