import React from 'react';
import { 
  LayoutDashboard, 
  CalendarClock, 
  Sparkles, 
  Users, 
  UtensilsCrossed, 
  BookOpen, 
  Calculator, 
  Coffee, 
  Boxes, 
  ShoppingCart, 
  Trash2, 
  TrendingUp, 
  MessageSquareCode, 
  SlidersHorizontal, 
  FileSpreadsheet, 
  Settings,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useApp, AppView } from '../../context/AppContext';

interface NavItem {
  id: AppView;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
  highlight?: boolean;
}

export const Sidebar: React.FC = () => {
  const { activeView, setActiveView, criticalInventoryCount, pendingPurchasesCount } = useApp();

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: 'VISÃO GERAL',
      items: [
        { id: 'dashboard', label: 'Dashboard Executivo', icon: LayoutDashboard },
        { id: 'today', label: 'Operação de Hoje', icon: CalendarClock, highlight: true }
      ]
    },
    {
      title: 'OPERAÇÃO & CARDÁPIOS',
      items: [
        { id: 'planning', label: 'Planejamento Inteligente', icon: Sparkles, highlight: true },
        { id: 'guests', label: 'Hóspedes & Ocupação', icon: Users },
        { id: 'menus', label: 'Cardápios & Estrutura', icon: UtensilsCrossed },
        { id: 'recipes', label: 'Fichas Técnicas & Rend.', icon: BookOpen },
        { id: 'pricing', label: 'Precificação Inteligente', icon: Calculator },
        { id: 'breakfast', label: 'Café da Manhã (Repasse)', icon: Coffee }
      ]
    },
    {
      title: 'SUPRIMENTOS',
      items: [
        { 
          id: 'inventory', 
          label: 'Estoque & Movimentações', 
          icon: Boxes, 
          badge: criticalInventoryCount > 0 ? `${criticalInventoryCount} críticos` : undefined 
        },
        { 
          id: 'purchases', 
          label: 'Compras & Cotações', 
          icon: ShoppingCart,
          badge: pendingPurchasesCount > 0 ? pendingPurchasesCount : undefined
        }
      ]
    },
    {
      title: 'INTELIGÊNCIA & IA',
      items: [
        { id: 'ai-learning', label: 'Aprendizado da IA & Matriz', icon: TrendingUp },
        { id: 'waste', label: 'Gestão de Desperdício', icon: Trash2 },
        { id: 'ai-chat', label: 'Assistente IA (Chat)', icon: MessageSquareCode, highlight: true },
        { id: 'simulator', label: 'Simulador de Operação', icon: SlidersHorizontal }
      ]
    },
    {
      title: 'GESTÃO & CONTROLE',
      items: [
        { id: 'reports', label: 'Relatórios & KPIs', icon: FileSpreadsheet },
        { id: 'settings', label: 'Configurações & Auditoria', icon: Settings }
      ]
    }
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 glass-panel border-r border-white/10 shrink-0 min-h-[calc(100vh-65px)] py-4 px-3 overflow-y-auto">
      <div className="space-y-6">
        {groups.map((grp, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <h3 className="px-3 text-[11px] font-bold text-amber-200/40 tracking-wider uppercase">
              {grp.title}
            </h3>
            <div className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                      isActive 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-950/50' 
                        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 transition-colors ${
                        isActive 
                          ? 'text-amber-400' 
                          : item.highlight 
                            ? 'text-amber-500/80 group-hover:text-amber-400' 
                            : 'text-gray-400 group-hover:text-gray-200'
                      }`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                        {item.badge}
                      </span>
                    )}

                    {isActive && !item.badge && (
                      <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Safety Notice Footer */}
      <div className="mt-auto pt-6 px-2">
        <div className="p-2.5 rounded-xl bg-forest-950/40 border border-forest-800/40 text-[11px] text-forest-200/80 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-tight">
            <strong>Trava de Segurança IA:</strong> Sugestões e cálculos exigem aprovação humana para compras e preços.
          </p>
        </div>
      </div>
    </aside>
  );
};
