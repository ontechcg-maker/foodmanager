import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Calendar, 
  Utensils, 
  Users, 
  Boxes, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  ChevronRight,
  Send,
  HelpCircle,
  Printer
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AIEngine } from '../../services/aiEngine';
import { MealType, Menu, MealPlan } from '../../types';
import { PrintableReportModal } from '../reports/PrintableReportModal';

export const MealPlanning: React.FC = () => {
  const { 
    totalGuestsToday, 
    menus, 
    recipes, 
    ingredients, 
    suppliers, 
    supplierPrices, 
    settings,
    createMealPlan,
    createPurchaseOrder,
    setActiveView,
    showToast
  } = useApp();

  const [selectedDate, setSelectedDate] = useState('2026-08-22');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('almoco');
  const [guestCount, setGuestCount] = useState<number>(80);
  const [selectedMenuId, setSelectedMenuId] = useState<string>(menus[0]?.id || 'menu-01');
  const [isGenerated, setIsGenerated] = useState(true);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const selectedMenu = useMemo(() => {
    return menus.find(m => m.id === selectedMenuId) || menus[0];
  }, [menus, selectedMenuId]);

  // Cálculos dinâmicos da IA
  const dayOfWeek = new Date(selectedDate + 'T00:00:00').getDay();
  const demandForecast = useMemo(() => {
    return AIEngine.calculateDemandForecast(guestCount, selectedMealType, dayOfWeek, false, settings);
  }, [guestCount, selectedMealType, dayOfWeek, settings]);

  const dishEstimates = useMemo(() => {
    if (!selectedMenu) return [];
    return AIEngine.estimateDishChoices(demandForecast.estimatedMeals, selectedMenu, recipes);
  }, [demandForecast.estimatedMeals, selectedMenu, recipes]);

  const productionRequirements = useMemo(() => {
    return AIEngine.calculateProductionRequirements(dishEstimates, recipes, ingredients, settings.safetyStockMultiplier);
  }, [dishEstimates, recipes, ingredients, settings.safetyStockMultiplier]);

  const purchaseList = useMemo(() => {
    return AIEngine.generateSmartPurchaseList(productionRequirements, ingredients, suppliers, supplierPrices);
  }, [productionRequirements, ingredients, suppliers, supplierPrices]);

  const financials = useMemo(() => {
    const pricePerMeal = selectedMenu?.directSalePrice || 65;
    const estRev = demandForecast.estimatedMeals * pricePerMeal;
    const estCost = productionRequirements.reduce((acc, p) => acc + p.estimatedCost, 0) + (demandForecast.estimatedMeals * 4.50); // Insumos + custos indiretos
    const estProfit = estRev - estCost;
    const estMargin = estRev > 0 ? (estProfit / estRev) * 100 : 0;

    return {
      revenue: estRev,
      cost: estCost,
      profit: estProfit,
      marginPercent: Number(estMargin.toFixed(1))
    };
  }, [demandForecast.estimatedMeals, selectedMenu, productionRequirements]);

  const handleSavePlan = () => {
    if (!selectedMenu) return;

    createMealPlan({
      date: selectedDate,
      mealType: selectedMealType,
      menuId: selectedMenu.id,
      menuName: selectedMenu.name,
      totalGuests: guestCount,
      adherenceRatePercent: demandForecast.adherenceRatePercent,
      estimatedMealsCount: demandForecast.estimatedMeals,
      status: 'planejado',
      dishEstimates,
      productionRequirements,
      financials: {
        estimatedRevenue: financials.revenue,
        estimatedCost: financials.cost,
        estimatedProfit: financials.profit,
        estimatedMarginPercent: financials.marginPercent
      },
      aiRecommendations: [
        demandForecast.explanation,
        purchaseList.length > 0 
          ? `⚠️ ${purchaseList.length} itens precisam ser adquiridos para suprir a demanda com segurança.`
          : '✅ Estoque suficiente para todas as receitas do cardápio.',
        `Margem projetada de ${financials.marginPercent}% com retorno de R$ ${financials.profit.toFixed(2)}.`
      ]
    });
  };

  const handleCreateOrderFromPlan = () => {
    if (purchaseList.length === 0) {
      showToast('Estoque já está 100% suficiente, não há itens para comprar!');
      return;
    }

    const totalAmount = purchaseList.reduce((acc, p) => acc + p.totalPrice, 0);

    createPurchaseOrder({
      date: selectedDate,
      items: purchaseList,
      totalAmount,
      status: 'rascunho',
      notes: `Ordem gerada automaticamente a partir do Planejamento Inteligente para ${guestCount} hóspedes no ${selectedMealType.toUpperCase()}.`
    });

    setActiveView('purchases');
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-amber-600/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              PLANEJAMENTO INTELIGENTE DE REFEIÇÕES
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Cruzamento Cardápio + Hóspedes + Estoque
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            A IA calcula automaticamente a demanda esperada, produção necessária e gera a lista de compras
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10 transition-all active:scale-95"
            title="Imprimir Ordem de Produção & Mise en Place da Cozinha"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Imprimir Ordem Cozinha</span>
          </button>

          <button
            onClick={handleSavePlan}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/40 transition-all active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Salvar Planejamento</span>
          </button>
        </div>
      </div>

      {/* Input Parameters Filter Card */}
      <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-400" />
          <span>1. Parâmetros da Refeição</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Data */}
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Data da Refeição</label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Tipo de Refeição */}
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Tipo de Refeição</label>
            <select
              value={selectedMealType}
              onChange={(e) => setSelectedMealType(e.target.value as MealType)}
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="cafe">☕ Café da Manhã (Repasse)</option>
              <option value="almoco">🍲 Almoço (Venda Direta / Buffet)</option>
              <option value="jantar">🌙 Jantar (À la Carte / Buffet)</option>
              <option value="evento">🎉 Evento / Grupo Especial</option>
            </select>
          </div>

          {/* Quantidade de Hóspedes */}
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Hóspedes Previstos no Hotel</label>
            <div className="relative">
              <input 
                type="number" 
                min="1"
                max="500"
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-amber-500"
              />
              <span className="absolute right-3 top-2 text-xs text-gray-400">pax</span>
            </div>
          </div>

          {/* Cardápio */}
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Cardápio Selecionado</label>
            <select
              value={selectedMenuId}
              onChange={(e) => setSelectedMenuId(e.target.value)}
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {menus.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* RESULTADO DA IA: Resumo da Previsão */}
      <div className="glass-panel-warm p-5 rounded-2xl border border-amber-500/30 shadow-lg shadow-amber-950/20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif font-bold text-amber-200 text-base">
              Previsão de Demanda & Adesão da IA
            </h3>
          </div>

          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Confiança: {demandForecast.confidenceLevel.toUpperCase()}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          {demandForecast.explanation} Com base nos históricos de <strong>{selectedMealType === 'almoco' ? 'sábados anteriores' : 'períodos similares'}</strong>, a taxa estimada de adesão é de <strong>{demandForecast.adherenceRatePercent}%</strong>, resultando em <strong>{demandForecast.estimatedMeals} refeições</strong> a produzir.
        </p>

        {/* Mini KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <span className="text-[11px] text-gray-400 block">Hóspedes</span>
            <span className="text-lg font-bold text-white">{guestCount}</span>
          </div>
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <span className="text-[11px] text-gray-400 block">Refeições Previstas</span>
            <span className="text-lg font-bold text-amber-300">{demandForecast.estimatedMeals}</span>
          </div>
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <span className="text-[11px] text-gray-400 block">Custo Estimado</span>
            <span className="text-lg font-bold text-red-300">R$ {financials.cost.toFixed(2)}</span>
          </div>
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <span className="text-[11px] text-gray-400 block">Margem Projetada</span>
            <span className="text-lg font-bold text-emerald-400">{financials.marginPercent}%</span>
          </div>
        </div>
      </div>

      {/* Grid: Estimativa de Escolha dos Pratos + Produção e Estoque */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Estimativa de Escolha dos Pratos */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Utensils className="w-4 h-4 text-amber-400" />
              <h3 className="font-serif font-bold text-white text-sm">
                2. Estimativa de Escolha dos Pratos
              </h3>
            </div>
            <span className="text-[11px] text-gray-400">Distribuição Histórica</span>
          </div>

          <div className="space-y-2.5">
            {dishEstimates.map((dish) => (
              <div key={dish.recipeId} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{dish.recipeName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-gray-300 uppercase font-semibold">
                      {dish.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Preferência estimada: <strong>{dish.preferenceRate}%</strong> dos clientes
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-base font-extrabold text-amber-400">{dish.estimatedPortions}</span>
                  <span className="text-[10px] text-gray-400 block">porções</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Produção Recomendada x Saldo em Estoque */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Boxes className="w-4 h-4 text-amber-400" />
              <h3 className="font-serif font-bold text-white text-sm">
                3. Produção & Suficiência de Estoque
              </h3>
            </div>
            <span className="text-[11px] text-gray-400">+10% Margem Segurança</span>
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {productionRequirements.map((req) => (
              <div 
                key={req.ingredientId} 
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  req.isSufficient 
                    ? 'bg-white/5 border-white/5' 
                    : 'bg-red-950/20 border-red-800/40'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{req.ingredientName}</span>
                    {req.isSufficient ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        ✅ Suficiente
                      </span>
                    ) : (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 font-bold">
                        ⚠️ Falta {req.missingQty} {req.unit}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Necessário: <strong>{req.requiredGrossQty} {req.unit}</strong> • Saldo atual: <strong>{req.currentStock} {req.unit}</strong>
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-gray-300">R$ {req.estimatedCost.toFixed(2)}</span>
                  <span className="text-[10px] text-gray-500 block">custo insumo</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* COMPRAS RECOMENDADAS PELA IA (Módulos #21 e #23) */}
      <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-400" />
              <span>4. Lista de Compras Recomendada pela IA</span>
            </h3>
            <p className="text-xs text-gray-400">
              Arredondamento automático por embalagem mínima e seleção do fornecedor com melhor cotação
            </p>
          </div>

          {purchaseList.length > 0 && (
            <button
              onClick={handleCreateOrderFromPlan}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/30 transition-all self-start sm:self-auto"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Gerar Ordem de Compra ({purchaseList.length} itens)</span>
            </button>
          )}
        </div>

        {purchaseList.length === 0 ? (
          <div className="p-6 rounded-xl bg-emerald-950/20 border border-emerald-800/30 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-xs font-bold text-emerald-300">
              Estoque 100% abastecido para esta refeição! Nenhuma compra adicional necessária.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="py-2.5 px-3">Ingrediente</th>
                  <th className="py-2.5 px-3">Necessidade</th>
                  <th className="py-2.5 px-3">A Comprar (Lote)</th>
                  <th className="py-2.5 px-3">Fornecedor Recomendado</th>
                  <th className="py-2.5 px-3">Preço Unit.</th>
                  <th className="py-2.5 px-3 text-right">Total Previsto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {purchaseList.map((item) => (
                  <tr key={item.ingredientId} className="hover:bg-white/5">
                    <td className="py-3 px-3 font-semibold text-white">{item.ingredientName}</td>
                    <td className="py-3 px-3 text-red-300 font-medium">{item.quantityNeeded} {item.unit}</td>
                    <td className="py-3 px-3 text-amber-300 font-bold">{item.quantityToOrder} {item.unit}</td>
                    <td className="py-3 px-3 text-gray-300">
                      <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                        {item.suggestedSupplierName}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-gray-300">R$ {item.unitPrice.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">
                      R$ {item.totalPrice.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Kitchen Production Order Modal */}
      <PrintableReportModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        reportType="kitchen_production"
        settings={settings}
        data={{
          mealPlan: {
            id: 'current-plan',
            date: selectedDate,
            mealType: selectedMealType,
            menuId: selectedMenuId,
            menuName: selectedMenu?.name || 'Cardápio',
            totalGuests: guestCount,
            adherenceRatePercent: demandForecast.adherenceRatePercent,
            estimatedMealsCount: demandForecast.estimatedMeals,
            status: 'planejado',
            dishEstimates,
            productionRequirements,
            financials: {
              estimatedRevenue: financials.revenue,
              estimatedCost: financials.cost,
              estimatedProfit: financials.profit,
              estimatedMarginPercent: financials.marginPercent
            },
            aiRecommendations: []
          }
        }}
      />

    </div>
  );
};
