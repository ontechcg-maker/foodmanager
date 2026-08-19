import React from 'react';
import { 
  Users, 
  Utensils, 
  DollarSign, 
  Boxes, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ExecutiveDashboard: React.FC = () => {
  const { 
    totalGuestsToday, 
    totalGuestsTomorrow, 
    todayBreakfastCount, 
    todayLunchCount, 
    todayDinnerCount,
    criticalInventoryCount,
    ingredients,
    mealPlans,
    settings,
    setActiveView
  } = useApp();

  const activePlan = mealPlans[0];
  const estRevenue = (todayBreakfastCount * settings.breakfastTransferPerGuest) + (todayLunchCount * 65) + (todayDinnerCount * 70);
  const estCost = (todayBreakfastCount * 14.80) + (todayLunchCount * 19.50) + (todayDinnerCount * 21.00);
  const estProfit = estRevenue - estCost;
  const estMargin = estRevenue > 0 ? ((estProfit / estRevenue) * 100).toFixed(1) : '0';

  const lowStockItems = ingredients.filter(i => (i.currentStock || 0) <= (i.minStock || 0));

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Top Banner: Hotel Status & Date */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest-950/60 border border-emerald-500/40 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Operação em Tempo Real
            </span>
            <span className="text-xs text-gray-400">Sábado, 22 de Agosto de 2026</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Painel Executivo do Restaurante
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Hotel Fazenda Vale dos Eucaliptos • Monitoramento inteligente de demanda e custos
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView('planning')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-bold text-xs shadow-lg shadow-amber-900/30 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Novo Planejamento</span>
          </button>
          <button
            onClick={() => setActiveView('today')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/10 transition-colors"
          >
            <span>Ver Hoje</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Hóspedes */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 hover:border-amber-500/30 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Hóspedes</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{totalGuestsToday}</span>
              <span className="text-xs text-emerald-400 font-medium">hoje</span>
            </div>
            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <div className="flex justify-between">
                <span>Amanhã (previsto):</span>
                <span className="text-gray-200 font-medium">{totalGuestsTomorrow}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxa de Ocupação:</span>
                <span className="text-emerald-400 font-semibold">88%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Refeições Previstas */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 hover:border-amber-500/30 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Refeições Hoje</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">
                {todayBreakfastCount + todayLunchCount + todayDinnerCount}
              </span>
              <span className="text-xs text-gray-400">total</span>
            </div>
            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <div className="flex justify-between">
                <span>☕ Café da Manhã:</span>
                <span className="text-gray-200 font-medium">{todayBreakfastCount} (100%)</span>
              </div>
              <div className="flex justify-between">
                <span>🍲 Almoço Especial:</span>
                <span className="text-gray-200 font-medium">{todayLunchCount} ({settings.defaultLunchAdherencePercent}%)</span>
              </div>
              <div className="flex justify-between">
                <span>🌙 Jantar Rústico:</span>
                <span className="text-gray-200 font-medium">{todayDinnerCount} ({settings.defaultDinnerAdherencePercent}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Financeiro Previsto */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 hover:border-amber-500/30 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Financeiro Previsto</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs text-gray-400 font-medium">R$</span>
              <span className="text-2xl font-extrabold text-white">
                {estRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
              <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold ml-auto">
                {estMargin}% mg
              </span>
            </div>
            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <div className="flex justify-between">
                <span>Custo Operacional:</span>
                <span className="text-red-300 font-medium">R$ {estCost.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between">
                <span>Lucro Bruto Estimado:</span>
                <span className="text-emerald-400 font-bold">R$ {estProfit.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Estoque & Compras */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 hover:border-amber-500/30 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Estoque & Compras</span>
            <div className={`p-2 rounded-xl group-hover:scale-110 transition-transform ${
              criticalInventoryCount > 0 ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'
            }`}>
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">
                {criticalInventoryCount}
              </span>
              <span className={`text-xs font-medium ${criticalInventoryCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {criticalInventoryCount > 0 ? 'itens críticos' : 'estoque seguro'}
              </span>
            </div>
            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <div className="flex justify-between">
                <span>Carne Bovina:</span>
                <span className="text-red-400 font-semibold">1,5 kg (mín 3kg)</span>
              </div>
              <div className="flex justify-between">
                <span>Compras Recomendadas:</span>
                <span className="text-amber-400 font-semibold">2 ordens pendentes</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* BLOCO CENTRAL: INTELIGÊNCIA DO DIA (IA Heuristics & Recomendações) */}
      <div className="glass-panel-warm p-6 rounded-3xl border border-amber-500/30 shadow-xl shadow-amber-950/20 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>

        <div className="flex items-center justify-between gap-3 border-b border-amber-500/20 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-amber-200">
                INTELIGÊNCIA DO DIA
              </h2>
              <span className="text-xs text-amber-300/70">
                Diagnóstico gerado automaticamente com base nos dados do hotel e restaurante
              </span>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            🟢 Confiança Alta (Histórico Sólido)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          
          <div className="space-y-2.5 bg-black/30 p-4 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 text-amber-100 font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Hoje teremos <strong>{totalGuestsToday} hóspedes</strong> no hotel fazenda.</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Previsão de <strong>{todayBreakfastCount} cafés da manhã</strong> (Repasse de R$ {settings.breakfastTransferPerGuest.toFixed(2)}/hóspede = R$ {(todayBreakfastCount * settings.breakfastTransferPerGuest).toFixed(2)}).</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Previsão de <strong>{todayLunchCount} almoços</strong> e <strong>{todayDinnerCount} jantares</strong>.</span>
            </div>
            <div className="flex items-center gap-2 text-red-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-red-400"></span>
              <span>
                {lowStockItems.length > 0 ? (
                  <strong>{lowStockItems.length} ingredientes precisam ser comprados para garantir a produção.</strong>
                ) : (
                  <span>Nenhum ingrediente em nível crítico no estoque no momento.</span>
                )}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 bg-black/30 p-4 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 text-gray-300">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>O custo estimado das refeições de hoje é <strong>R$ {estCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>.</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-300 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Margem operacional projetada de <strong>{estMargin}%</strong> (Lucro Bruto estimado: R$ {estProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}).</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              <span>
                {ingredients.length > 0 ? (
                  <span>Estoque monitorado: <strong>{ingredients.length} insumos</strong> ativos no catálogo.</span>
                ) : (
                  <span>Nenhum insumo cadastrado no estoque ainda. Cadastre seus ingredientes.</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2 text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>
                {mealPlans.length > 0 ? (
                  <span>Planejamento ativo para <strong>{mealPlans[0].date}</strong> ({mealPlans[0].estimatedMealsCount} refeições).</span>
                ) : (
                  <span>Nenhum planejamento ativo. Crie seu cardápio do dia para gerar a lista de compras.</span>
                )}
              </span>
            </div>
          </div>

        </div>

        <div className="mt-4 pt-3 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-amber-200/80">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Nenhuma compra ou alteração de preço é feita sem aprovação do gestor.</span>
          </div>

          <button
            onClick={() => setActiveView('ai-chat')}
            className="flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-100 underline decoration-amber-500/50"
          >
            <span>Fazer uma pergunta ao FoodManager AI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Two Column Section: Almoço Especial de Sábado & Itens Críticos de Estoque */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cardápio do Almoço & Produção Calculada */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-400" />
                <span>
                  {activePlan ? activePlan.menuName : 'Planejamento de Produção da Cozinha'}
                </span>
              </h3>
              <p className="text-xs text-gray-400">
                {activePlan ? (
                  `${activePlan.estimatedMealsCount} refeições projetadas para ${activePlan.totalGuests} hóspedes`
                ) : (
                  'Aguardando criação do primeiro planejamento de refeição'
                )}
              </p>
            </div>

            <button
              onClick={() => setActiveView('planning')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              {activePlan ? 'Editar Planejamento' : '+ Criar Planejamento'}
            </button>
          </div>

          {activePlan && activePlan.dishEstimates && activePlan.dishEstimates.length > 0 ? (
            <>
              {/* Distribuição de Pratos Dinâmica */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activePlan.dishEstimates.map((dish, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-300 font-medium truncate">{dish.recipeName}</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                        {dish.preferenceRate}%
                      </span>
                    </div>
                    <p className="text-lg font-bold text-white">{dish.estimatedPortions} porções</p>
                    <p className="text-[11px] text-gray-400">
                      Categoria: <span className="text-amber-300/80 uppercase">{dish.category}</span>
                    </p>
                  </div>
                ))}
              </div>

              {lowStockItems.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>A IA identificou {lowStockItems.length} ingredientes faltantes para este cardápio.</span>
                  </div>
                  <button
                    onClick={() => setActiveView('purchases')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold shrink-0 transition-colors"
                  >
                    Ver Cotação & Comprar
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-6 rounded-2xl bg-black/30 border border-white/5 text-center space-y-2">
              <p className="text-xs text-gray-300">
                Nenhum cardápio ativo no momento. Cadastre seus hóspedes e crie o cardápio do almoço ou jantar.
              </p>
              <button
                onClick={() => setActiveView('planning')}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs transition-colors"
              >
                Planejar Refeição
              </button>
            </div>
          )}
        </div>

        {/* Quick Links & Safety Panel */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Módulos Estratégicos</span>
          </h3>

          <div className="space-y-2">
            <button
              onClick={() => setActiveView('breakfast')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left transition-colors group"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-amber-300">Café da Manhã (Repasse)</p>
                <p className="text-[11px] text-gray-400">R$ 30,00 repasse • R$ 15,20 sobra líquida</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-amber-400" />
            </button>

            <button
              onClick={() => setActiveView('pricing')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left transition-colors group"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-amber-300">Precificação Inteligente</p>
                <p className="text-[11px] text-gray-400">Custo real, markups e simulador de preços</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-amber-400" />
            </button>

            <button
              onClick={() => setActiveView('ai-learning')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left transition-colors group"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-amber-300">Matriz de Engenharia (BCG)</p>
                <p className="text-[11px] text-gray-400">Classificação de pratos: Estrelas e Cães</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-amber-400" />
            </button>

            <button
              onClick={() => setActiveView('waste')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left transition-colors group"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-amber-300">Gestão de Desperdício</p>
                <p className="text-[11px] text-gray-400">Padrões de sobras e economia sugerida</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-amber-400" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
