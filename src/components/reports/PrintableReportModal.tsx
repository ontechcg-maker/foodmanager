import React from 'react';
import { Printer, Download, X, CheckSquare, Sparkles, ChefHat, FileText, Calendar, Clock, DollarSign, Building2 } from 'lucide-react';
import { RecipeCard, MealPlan, PurchaseOrder, SystemSettings } from '../../types';

export type ReportType = 'kitchen_production' | 'recipe_card' | 'dre_executive' | 'purchase_order';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportType: ReportType;
  settings: SystemSettings;
  data: {
    mealPlan?: MealPlan;
    recipe?: RecipeCard;
    purchaseOrder?: PurchaseOrder;
    financialSummary?: {
      revenueBreakfast: number;
      revenueMeals: number;
      totalRevenue: number;
      foodCost: number;
      laborCost: number;
      overheadCost: number;
      netProfit: number;
      netMarginPercent: number;
      breakfastSurplusPerGuest: number;
      guestsCount: number;
      periodLabel: string;
    };
  };
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  reportType,
  settings,
  data
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto no-print">
      
      {/* Modal Container */}
      <div className="bg-gray-900 border border-white/15 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95">
        
        {/* Modal Action Bar (Screen Only) */}
        <div className="p-4 bg-gray-950/80 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-white">
                Visualização de Impressão & Relatório PDF
              </h3>
              <p className="text-[11px] text-gray-400">
                Layout formatado profissionalmente para papel A4 (fácil leitura e diagramação executiva)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/40 transition-all active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Paper Sheet Preview Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-zinc-950/50 flex justify-center">
          
          {/* THE PRINTABLE SHEET (Pure Clean High-End Print Layout) */}
          <div className="printable-report-sheet w-full max-w-3xl bg-white text-zinc-900 p-8 sm:p-10 rounded-xl shadow-2xl font-sans text-xs leading-relaxed border border-zinc-200">
            
            {/* 1. REPORT HEADER (Shared) */}
            <div className="border-b-2 border-zinc-900 pb-4 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-amber-800 uppercase block">
                  {settings.hotelName.toUpperCase()} • DEPARTAMENTO DE A&B
                </span>
                <h1 className="text-xl sm:text-2xl font-serif font-bold text-zinc-900 mt-0.5">
                  {reportType === 'kitchen_production' && 'Ordem de Produção & Mise en Place da Cozinha'}
                  {reportType === 'recipe_card' && `Ficha Técnica Operacional: ${data.recipe?.name || 'Receita'}`}
                  {reportType === 'dre_executive' && 'Demonstrativo de Resultado Operacional (DRE de A&B)'}
                  {reportType === 'purchase_order' && `Ordem de Compra Comercial #${data.purchaseOrder?.code || '001'}`}
                </h1>
                <span className="text-zinc-600 text-[11px] block mt-0.5">
                  {settings.restaurantName} • Sistema FoodManager AI
                </span>
              </div>

              <div className="text-left sm:text-right text-[11px] text-zinc-600 shrink-0">
                <p><strong>Emissão:</strong> {currentDate}</p>
                <p><strong>Responsável:</strong> Gestor de Gastronomia</p>
                <span className="inline-block mt-1 px-2 py-0.5 bg-zinc-100 border border-zinc-300 rounded text-[10px] font-mono font-semibold text-zinc-800">
                  DOC-ID: {Date.now().toString().slice(-6)}
                </span>
              </div>
            </div>

            {/* 2. BODY CONTENT BASED ON REPORT TYPE */}

            {/* === TIPO 1: ORDEM DE PRODUÇÃO DA COZINHA === */}
            {reportType === 'kitchen_production' && data.mealPlan && (
              <div className="space-y-6">
                
                {/* Meta Boxes */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800">
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Data da Operação</span>
                    <strong className="text-sm text-zinc-900">{data.mealPlan.date}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Refeição</span>
                    <strong className="text-sm text-amber-900 uppercase font-serif">{data.mealPlan.mealType}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Hóspedes Ativos</span>
                    <strong className="text-sm text-zinc-900">{data.mealPlan.totalGuests} hóspedes</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Meta Produção</span>
                    <strong className="text-sm text-zinc-900">{data.mealPlan.estimatedMealsCount} refeições ({data.mealPlan.adherenceRatePercent}% adesão)</strong>
                  </div>
                </div>

                {/* Pratos a Produzir */}
                <div>
                  <h3 className="font-serif font-bold text-sm text-zinc-900 mb-2 border-b border-zinc-200 pb-1">
                    1. Dimensionamento do Cardápio & Projeção de Porções
                  </h3>
                  <table className="w-full text-left border border-zinc-200 divide-y divide-zinc-200 text-[11px]">
                    <thead className="bg-zinc-100 text-zinc-700 font-bold">
                      <tr>
                        <th className="py-2 px-3">Prato / Preparação</th>
                        <th className="py-2 px-3">Categoria</th>
                        <th className="py-2 px-3 text-center">Preferência Estimada</th>
                        <th className="py-2 px-3 text-right">Qtd. a Produzir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {data.mealPlan.dishEstimates.map((d, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-zinc-50/50'}>
                          <td className="py-2 px-3 font-semibold text-zinc-900">{d.recipeName}</td>
                          <td className="py-2 px-3 text-zinc-600 uppercase text-[10px]">{d.category}</td>
                          <td className="py-2 px-3 text-center text-zinc-700 font-medium">{d.preferenceRate}%</td>
                          <td className="py-2 px-3 text-right font-bold text-zinc-900">{d.estimatedPortions} porções</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Checklist de Insumos e Mise en Place */}
                <div>
                  <h3 className="font-serif font-bold text-sm text-zinc-900 mb-2 border-b border-zinc-200 pb-1">
                    2. Insumos Necessários & Checklist de Mise en Place
                  </h3>
                  <table className="w-full text-left border border-zinc-200 divide-y divide-zinc-200 text-[11px]">
                    <thead className="bg-zinc-100 text-zinc-700 font-bold">
                      <tr>
                        <th className="py-2 px-3 w-10 text-center">OK</th>
                        <th className="py-2 px-3">Insumo / Ingrediente</th>
                        <th className="py-2 px-3 text-right">Qtd. Líquida (Receita)</th>
                        <th className="py-2 px-3 text-right">Qtd. Bruta (Limpeza)</th>
                        <th className="py-2 px-3 text-center">Status Estoque</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {data.mealPlan.productionRequirements.map((req, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-zinc-50/50'}>
                          <td className="py-2 px-3 text-center">
                            <span className="inline-block w-3.5 h-3.5 border border-zinc-400 rounded-sm"></span>
                          </td>
                          <td className="py-2 px-3 font-semibold text-zinc-900">{req.ingredientName}</td>
                          <td className="py-2 px-3 text-right text-zinc-700">{req.requiredNetQty} {req.unit}</td>
                          <td className="py-2 px-3 text-right font-bold text-zinc-900">{req.requiredGrossQty} {req.unit}</td>
                          <td className="py-2 px-3 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              req.isSufficient ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-900 border border-amber-300 font-bold'
                            }`}>
                              {req.isSufficient ? 'Suficiente' : `Faltam ${req.missingQty} ${req.unit}`}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Diretrizes da Cozinha */}
                <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg text-[11px] text-zinc-800 space-y-1.5">
                  <span className="font-bold text-amber-950 uppercase text-[10px] tracking-wide block">
                    ⚠️ Diretrizes de Cocção & Reposição de Buffet:
                  </span>
                  <p>• Iniciar cocção de 60% do volume às 11h15. Manter 40% pré-porcionado para reposição a partir das 13h00 conforme fluxo de hóspedes.</p>
                  <p>• Controle de temperatura no buffet: Travessas quentes mantidas a no mínimo 65°C e saladas/frios a no máximo 8°C.</p>
                </div>

                {/* Assinaturas */}
                <div className="pt-8 grid grid-cols-2 gap-8 text-center text-[10px] text-zinc-600">
                  <div className="border-t border-zinc-400 pt-1.5">
                    <strong>Chef Executivo / Cozinheiro Líder</strong>
                    <p>Conferência de Mise en Place & Cocção</p>
                  </div>
                  <div className="border-t border-zinc-400 pt-1.5">
                    <strong>Gerente de Alimentos & Bebidas</strong>
                    <p>Aprovação de Qualidade e Saída</p>
                  </div>
                </div>

              </div>
            )}

            {/* === TIPO 2: FICHA TÉCNICA A&B === */}
            {reportType === 'recipe_card' && data.recipe && (
              <div className="space-y-6">
                
                {/* Meta Box */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800">
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Código</span>
                    <strong className="text-sm font-mono text-zinc-900">{data.recipe.code}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Categoria</span>
                    <strong className="text-sm uppercase text-amber-900 font-serif">{data.recipe.category}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Rendimento Base</span>
                    <strong className="text-sm text-zinc-900">{data.recipe.portions} porções</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Tempo de Preparo</span>
                    <strong className="text-sm text-zinc-900">{data.recipe.prepTimeMinutes} min</strong>
                  </div>
                </div>

                {/* Tabela de Insumos e Custos */}
                <div>
                  <h3 className="font-serif font-bold text-sm text-zinc-900 mb-2 border-b border-zinc-200 pb-1">
                    Composição de Insumos & Custos Diretos
                  </h3>
                  <table className="w-full text-left border border-zinc-200 divide-y divide-zinc-200 text-[11px]">
                    <thead className="bg-zinc-100 text-zinc-700 font-bold">
                      <tr>
                        <th className="py-2 px-3">Ingrediente</th>
                        <th className="py-2 px-3 text-right">Qtd. Bruta</th>
                        <th className="py-2 px-3 text-right">Qtd. Líquida</th>
                        <th className="py-2 px-3 text-right">Custo Unit.</th>
                        <th className="py-2 px-3 text-right">Custo Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {data.recipe.ingredients.map((ing, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-zinc-50/50'}>
                          <td className="py-2 px-3 font-semibold text-zinc-900">{ing.ingredientId}</td>
                          <td className="py-2 px-3 text-right">{ing.grossQuantity} {ing.unit}</td>
                          <td className="py-2 px-3 text-right text-zinc-600">{ing.netQuantity} {ing.unit}</td>
                          <td className="py-2 px-3 text-right text-zinc-600">R$ {ing.unitCost.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right font-bold text-zinc-900">R$ {ing.calculatedCost.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-zinc-100 font-bold text-zinc-900 border-t-2 border-zinc-300">
                      <tr>
                        <td colSpan={4} className="py-2 px-3 text-right">Custo Direto Total do Lote ({data.recipe.portions} porções):</td>
                        <td className="py-2 px-3 text-right">R$ {data.recipe.directCostTotal.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Estrutura de Precificação e Margens */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Custos Indiretos Rateados */}
                  <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg space-y-2">
                    <span className="font-bold text-zinc-900 uppercase text-[10px] tracking-wide block border-b border-zinc-200 pb-1">
                      Custos Indiretos Rateados / Porção
                    </span>
                    <div className="flex justify-between text-[11px] text-zinc-700">
                      <span>Mão de Obra Operacional:</span>
                      <strong>R$ {data.recipe.indirectCosts.laborCostPerPortion.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-700">
                      <span>Gás & Energia Elétrica:</span>
                      <strong>R$ {data.recipe.indirectCosts.gasEnergyPerPortion.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-700">
                      <span>Descartáveis & Utensílios:</span>
                      <strong>R$ {data.recipe.indirectCosts.packagingPerPortion.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-zinc-900 border-t border-zinc-200 pt-1.5">
                      <span>Custo Total Unitário (CMV + Indiretos):</span>
                      <strong className="text-amber-900">R$ {data.recipe.totalCostPerPortion.toFixed(2)} / porção</strong>
                    </div>
                  </div>

                  {/* Sugestões de Preço de Venda */}
                  <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-lg space-y-2">
                    <span className="font-bold text-amber-950 uppercase text-[10px] tracking-wide block border-b border-amber-200 pb-1">
                      Matriz de Precificação & Margem
                    </span>
                    <div className="flex justify-between text-[11px] text-zinc-700">
                      <span>Preço Mínimo (45% mg):</span>
                      <strong>R$ {data.recipe.suggestedMinPrice.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-700">
                      <span>Preço Recomendado (62% mg):</span>
                      <strong className="text-amber-900">R$ {data.recipe.suggestedIdealPrice.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-700">
                      <span>Preço Premium (75% mg):</span>
                      <strong>R$ {data.recipe.suggestedPremiumPrice.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-zinc-900 border-t border-amber-300 pt-1.5">
                      <span>Preço Praticado no Cardápio:</span>
                      <strong className="text-base text-zinc-900">R$ {data.recipe.currentSellingPrice.toFixed(2)} ({data.recipe.targetMarginPercent}%)</strong>
                    </div>
                  </div>

                </div>

                {/* Instruções de Preparo */}
                {data.recipe.instructions && (
                  <div>
                    <h3 className="font-serif font-bold text-sm text-zinc-900 mb-2 border-b border-zinc-200 pb-1">
                      Modo de Preparo & Procedimentos Padrão
                    </h3>
                    <p className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg text-[11px] text-zinc-800 whitespace-pre-line leading-relaxed">
                      {data.recipe.instructions}
                    </p>
                  </div>
                )}

              </div>
            )}

            {/* === TIPO 3: DRE EXECUTIVO & CAFÉ DA MANHÃ === */}
            {reportType === 'dre_executive' && data.financialSummary && (
              <div className="space-y-6">
                
                {/* Meta Box */}
                <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg flex flex-wrap justify-between items-center text-zinc-800 gap-2">
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Período de Análise</span>
                    <strong className="text-sm text-zinc-900">{data.financialSummary.periodLabel}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Hóspedes Atendidos</span>
                    <strong className="text-sm text-zinc-900">{data.financialSummary.guestsCount} hóspedes</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Sobra Líquida / Hóspede (Café)</span>
                    <strong className="text-sm text-emerald-800 font-bold">R$ {data.financialSummary.breakfastSurplusPerGuest.toFixed(2)} / pax</strong>
                  </div>
                </div>

                {/* DRE Detalhado */}
                <div>
                  <h3 className="font-serif font-bold text-sm text-zinc-900 mb-2 border-b border-zinc-200 pb-1">
                    Demonstrativo Financeiro Consolidado
                  </h3>
                  <table className="w-full text-left border border-zinc-200 divide-y divide-zinc-200 text-xs">
                    <tbody className="divide-y divide-zinc-200">
                      
                      {/* RECEITAS */}
                      <tr className="bg-zinc-100 font-bold text-zinc-900">
                        <td className="py-2.5 px-3">1. RECEITA BRUTA OPERACIONAL</td>
                        <td className="py-2.5 px-3 text-right">R$ {data.financialSummary.totalRevenue.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-right w-24">100.0%</td>
                      </tr>
                      <tr className="text-zinc-700">
                        <td className="py-2 px-5 text-[11px]">• Repasse Hotelaria (Café da Manhã - R$ {settings.breakfastTransferPerGuest.toFixed(2)}/hóspede)</td>
                        <td className="py-2 px-3 text-right text-[11px]">R$ {data.financialSummary.revenueBreakfast.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-[11px] text-zinc-500">
                          {((data.financialSummary.revenueBreakfast / (data.financialSummary.totalRevenue || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>
                      <tr className="text-zinc-700">
                        <td className="py-2 px-5 text-[11px]">• Almoço, Jantar & Vendas Diretas do Restaurante</td>
                        <td className="py-2 px-3 text-right text-[11px]">R$ {data.financialSummary.revenueMeals.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-[11px] text-zinc-500">
                          {((data.financialSummary.revenueMeals / (data.financialSummary.totalRevenue || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>

                      {/* CMV */}
                      <tr className="bg-zinc-50 font-semibold text-zinc-800">
                        <td className="py-2.5 px-3">2. CMV - CUSTO DE ALIMENTOS & INSUMOS</td>
                        <td className="py-2.5 px-3 text-right text-red-900">- R$ {data.financialSummary.foodCost.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-right text-zinc-600">
                          {((data.financialSummary.foodCost / (data.financialSummary.totalRevenue || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>

                      {/* MARGEM BRUTA */}
                      <tr className="bg-zinc-100 font-bold text-zinc-900">
                        <td className="py-2.5 px-3">3. MARGEM BRUTA (LUCRO BRUTO)</td>
                        <td className="py-2.5 px-3 text-right text-zinc-900">
                          R$ {(data.financialSummary.totalRevenue - data.financialSummary.foodCost).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-zinc-900">
                          {(100 - (data.financialSummary.foodCost / (data.financialSummary.totalRevenue || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>

                      {/* CUSTOS INDIRETOS */}
                      <tr className="text-zinc-700">
                        <td className="py-2 px-5 text-[11px]">4. Custos com Brigada de Cozinha & Mão de Obra</td>
                        <td className="py-2 px-3 text-right text-[11px] text-red-900">- R$ {data.financialSummary.laborCost.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-[11px] text-zinc-500">
                          {((data.financialSummary.laborCost / (data.financialSummary.totalRevenue || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>
                      <tr className="text-zinc-700">
                        <td className="py-2 px-5 text-[11px]">5. Gás, Energia Elétrica, Embalagens & Utilidades</td>
                        <td className="py-2 px-3 text-right text-[11px] text-red-900">- R$ {data.financialSummary.overheadCost.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-[11px] text-zinc-500">
                          {((data.financialSummary.overheadCost / (data.financialSummary.totalRevenue || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>

                      {/* RESULTADO LÍQUIDO */}
                      <tr className="bg-emerald-50 font-bold text-emerald-950 text-sm border-t-2 border-emerald-600">
                        <td className="py-3 px-3">LUCRO OPERACIONAL LÍQUIDO (EBITDA DE A&B)</td>
                        <td className="py-3 px-3 text-right text-emerald-900 font-mono">
                          R$ {data.financialSummary.netProfit.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-right text-emerald-900">
                          {data.financialSummary.netMarginPercent}%
                        </td>
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* Nota de Desempenho Executivo */}
                <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg text-[11px] text-zinc-800 space-y-1">
                  <span className="font-bold text-zinc-900 uppercase text-[10px] block">
                    Parecer do Sistema FoodManager AI:
                  </span>
                  <p>
                    A operação atingiu a margem líquida de <strong>{data.financialSummary.netMarginPercent}%</strong>, superando a meta mínima de <strong>{settings.targetMinMarginPercent}%</strong>. O café da manhã gerou sobra líquida média de <strong>R$ {data.financialSummary.breakfastSurplusPerGuest.toFixed(2)} por hóspede</strong> após a dedução de todos os custos diretos e rateados.
                  </p>
                </div>

              </div>
            )}

            {/* === TIPO 4: ORDEM DE COMPRA COMERCIAL === */}
            {reportType === 'purchase_order' && data.purchaseOrder && (
              <div className="space-y-6">
                
                {/* Meta Box */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800">
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Ordem Nº</span>
                    <strong className="text-sm font-mono text-zinc-900">{data.purchaseOrder.code}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Data de Emissão</span>
                    <strong className="text-sm text-zinc-900">{data.purchaseOrder.date}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Status</span>
                    <strong className="text-sm uppercase text-amber-900">{data.purchaseOrder.status}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-zinc-500 font-bold block">Total do Pedido</span>
                    <strong className="text-sm text-zinc-900">R$ {data.purchaseOrder.totalAmount.toFixed(2)}</strong>
                  </div>
                </div>

                {/* Itens */}
                <div>
                  <h3 className="font-serif font-bold text-sm text-zinc-900 mb-2 border-b border-zinc-200 pb-1">
                    Itens Solicitados & Cotações Homologadas
                  </h3>
                  <table className="w-full text-left border border-zinc-200 divide-y divide-zinc-200 text-[11px]">
                    <thead className="bg-zinc-100 text-zinc-700 font-bold">
                      <tr>
                        <th className="py-2 px-3">Item / Descrição</th>
                        <th className="py-2 px-3 text-right">Qtd. Solicitada</th>
                        <th className="py-2 px-3">Fornecedor Selecionado</th>
                        <th className="py-2 px-3 text-right">Preço Unit.</th>
                        <th className="py-2 px-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {data.purchaseOrder.items.map((item, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-zinc-50/50'}>
                          <td className="py-2 px-3 font-semibold text-zinc-900">{item.ingredientName}</td>
                          <td className="py-2 px-3 text-right font-bold text-zinc-900">{item.quantityToOrder} {item.unit}</td>
                          <td className="py-2 px-3 text-zinc-700">{item.suggestedSupplierName}</td>
                          <td className="py-2 px-3 text-right text-zinc-600">R$ {item.unitPrice.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right font-bold text-zinc-900">R$ {item.totalPrice.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-zinc-100 font-bold text-zinc-900 border-t-2 border-zinc-300">
                      <tr>
                        <td colSpan={4} className="py-2 px-3 text-right">VALOR TOTAL DA ORDEM:</td>
                        <td className="py-2 px-3 text-right text-sm">R$ {data.purchaseOrder.totalAmount.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Termos de Entrega e Recebimento */}
                <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg text-[10px] text-zinc-700 space-y-1">
                  <p>• <strong>Local de Entrega:</strong> Almoxarifado Central — Hotel Fazenda Vale dos Eucaliptos (Acesso Serviços).</p>
                  <p>• <strong>Horário de Recebimento:</strong> Segunda a Sexta, das 07h30 às 11h30.</p>
                  <p>• <strong>Condições:</strong> Mercadoria sujeita à conferência qualitativa de temperatura, peso e validade no momento do desembarque.</p>
                </div>

                {/* Assinatura Recebimento */}
                <div className="pt-8 grid grid-cols-2 gap-8 text-center text-[10px] text-zinc-600">
                  <div className="border-t border-zinc-400 pt-1.5">
                    <strong>Setor de Compras / A&B</strong>
                    <p>Autorização de Fornecimento</p>
                  </div>
                  <div className="border-t border-zinc-400 pt-1.5">
                    <strong>Almoxarife / Recebimento</strong>
                    <p>Data & Carimbo de Entrada</p>
                  </div>
                </div>

              </div>
            )}

            {/* Footer */}
            <div className="mt-10 pt-4 border-t border-zinc-200 flex justify-between items-center text-[9px] text-zinc-500">
              <span>FoodManager AI — Gestão Inteligente para Hotel Fazenda</span>
              <span>Página 1 de 1</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
