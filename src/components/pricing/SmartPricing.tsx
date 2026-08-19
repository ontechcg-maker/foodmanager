import React, { useState } from 'react';
import { 
  Calculator, 
  DollarSign, 
  TrendingUp, 
  Sparkles, 
  Sliders, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2,
  Percent,
  Layers,
  Utensils,
  Beer,
  Coffee
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RecipeCard } from '../../types';

export const SmartPricing: React.FC = () => {
  const { recipes, settings, updateRecipe, updateSettings, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'buffet_fixo' | 'tira_gostos' | 'todos_pratos'>('buffet_fixo');

  // Buffet Fixo State
  const [lunchPrice, setLunchPrice] = useState<number>(settings.lunchFixedPricePerGuest || 68.00);
  const [dinnerPrice, setDinnerPrice] = useState<number>(settings.dinnerFixedPricePerGuest || 55.00);
  const [buffetSimulatedGuests, setBuffetSimulatedGuests] = useState<number>(80);

  // Estimativa de custo médio ponderado do Buffet Livre de Almoço
  const buffetCostBreakdown = {
    saladasEntradas: 2.36,
    proteinasPonderadas: 11.80, // Mix de 48% frango, 32% carne de sol, 20% truta
    arrozFeijaoGuarnicoes: 3.10,
    sobremesaPudim: 2.10,
    mãoDeObraRateada: 5.50,
    gasEnergiaDescartaveis: 2.00
  };

  const buffetFoodCostTotal = buffetCostBreakdown.saladasEntradas + 
                              buffetCostBreakdown.proteinasPonderadas + 
                              buffetCostBreakdown.arrozFeijaoGuarnicoes + 
                              buffetCostBreakdown.sobremesaPudim;

  const buffetIndirectCostTotal = buffetCostBreakdown.mãoDeObraRateada + buffetCostBreakdown.gasEnergiaDescartaveis;
  const buffetTotalCostPerGuest = buffetFoodCostTotal + buffetIndirectCostTotal; // ~ R$ 26,86

  const lunchNetSurplusPerGuest = lunchPrice - buffetTotalCostPerGuest;
  const lunchMarginPercent = lunchPrice > 0 ? ((lunchNetSurplusPerGuest / lunchPrice) * 100).toFixed(1) : '0';

  const dinnerNetSurplusPerGuest = dinnerPrice - (buffetTotalCostPerGuest * 0.85); // Jantar tem custo ~15% menor
  const dinnerMarginPercent = dinnerPrice > 0 ? ((dinnerNetSurplusPerGuest / dinnerPrice) * 100).toFixed(1) : '0';

  // Tira-Gosto & Prato Avulso State
  const tiraGostosList = recipes.filter(r => r.category === 'tira_gosto_porcao' || r.code.startsWith('TG'));
  const otherRecipesList = recipes.filter(r => r.category !== 'tira_gosto_porcao' && !r.code.startsWith('TG'));

  const [selectedRecipe, setSelectedRecipe] = useState<RecipeCard>(tiraGostosList[0] || recipes[0]);
  const [simulatedPrice, setSimulatedPrice] = useState<number>(selectedRecipe?.currentSellingPrice || 65.00);
  const [simulatedVolume, setSimulatedVolume] = useState<number>(30); // 30 porções vendidas no fim de semana

  const cost = selectedRecipe?.totalCostPerPortion || 18.20;
  const unitProfit = simulatedPrice - cost;
  const marginPercent = simulatedPrice > 0 ? ((unitProfit / simulatedPrice) * 100).toFixed(1) : '0';
  const totalSimulatedRevenue = simulatedPrice * simulatedVolume;
  const totalSimulatedCost = cost * simulatedVolume;
  const totalSimulatedProfit = unitProfit * simulatedVolume;

  const handleSelectRecipe = (rec: RecipeCard) => {
    setSelectedRecipe(rec);
    setSimulatedPrice(rec.currentSellingPrice || rec.suggestedIdealPrice || 40);
  };

  const handleApplySimulatedPrice = () => {
    if (!selectedRecipe) return;
    updateRecipe(selectedRecipe.id, { currentSellingPrice: simulatedPrice });
    showToast(`Preço de "${selectedRecipe.name}" atualizado para R$ ${simulatedPrice.toFixed(2)}`);
  };

  const handleSaveBuffetPrices = () => {
    updateSettings({
      lunchFixedPricePerGuest: lunchPrice,
      dinnerFixedPricePerGuest: dinnerPrice
    });
    showToast(`Preços fixos do buffet salvos: Almoço R$ ${lunchPrice.toFixed(2)} | Jantar R$ ${dinnerPrice.toFixed(2)}`);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              MODELO HÍBRIDO DE PRECIFICAÇÃO
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Simulador de Buffet Preço Único & Tira-Gostos Avulsos
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Analise a margem do Buffet Livre por Hóspede (Almoço/Jantar) e simule o preço de venda dos Tira-Gostos de Bar/Piscina
          </p>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex border-b border-white/10 gap-3 text-xs font-bold">
        <button
          onClick={() => setActiveTab('buffet_fixo')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'buffet_fixo' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>Preço Único do Buffet Livre (Almoço R$ {lunchPrice.toFixed(2)} / Jantar R$ {dinnerPrice.toFixed(2)})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('tira_gostos');
            if (tiraGostosList[0]) handleSelectRecipe(tiraGostosList[0]);
          }}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'tira_gostos' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Beer className="w-3.5 h-3.5" />
          <span>Tira-Gostos & Porções de Bar/Piscina ({tiraGostosList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('todos_pratos')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'todos_pratos' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Todas as Fichas Técnicas ({recipes.length})
        </button>
      </div>

      {/* ABA 1: PREÇO ÚNICO DO BUFFET LIVRE */}
      {activeTab === 'buffet_fixo' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Memória de Cálculo do Buffet */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border-white/10 space-y-5">
              <div className="border-b border-white/10 pb-3">
                <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-amber-400" />
                  <span>Composição de Custos do Buffet Livre por Hóspede</span>
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Soma ponderada do consumo médio de um hóspede no buffet do dia (saladas, carnes, guarnições e sobremesas)
                </p>
              </div>

              {/* Tabela de Rateio por Pessoa */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-white/5 text-gray-200">
                  <span>🥗 Saladas & Entradas Tropicais (por hóspede):</span>
                  <strong className="text-white font-mono">R$ {buffetCostBreakdown.saladasEntradas.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-white/5 text-gray-200">
                  <span>🥩 Proteínas do Dia (Mix ponderado Frango, Carne de Sol, Truta):</span>
                  <strong className="text-white font-mono">R$ {buffetCostBreakdown.proteinasPonderadas.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-white/5 text-gray-200">
                  <span>🍚 Arroz da Fazenda, Feijão Tropeiro & Guarnições:</span>
                  <strong className="text-white font-mono">R$ {buffetCostBreakdown.arrozFeijaoGuarnicoes.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-white/5 text-gray-200">
                  <span>🍮 Pudim Colonial & Sobremesas do Buffet:</span>
                  <strong className="text-white font-mono">R$ {buffetCostBreakdown.sobremesaPudim.toFixed(2)}</strong>
                </div>

                <div className="flex justify-between p-3.5 rounded-xl bg-red-950/30 border border-red-500/30 text-red-200 font-bold">
                  <span>CMV DIRETO DE ALIMENTOS (Custo Insumos / Hóspede):</span>
                  <strong className="text-red-300 font-mono text-sm">R$ {buffetFoodCostTotal.toFixed(2)} / pax</strong>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-gray-400">
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                    <span>Mão de Obra Brigada / pax: <strong>R$ {buffetCostBreakdown.mãoDeObraRateada.toFixed(2)}</strong></span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                    <span>Gás, Energia & Limpeza / pax: <strong>R$ {buffetCostBreakdown.gasEnergiaDescartaveis.toFixed(2)}</strong></span>
                  </div>
                </div>

                <div className="flex justify-between p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 font-bold">
                  <span>CUSTO TOTAL DO BUFFET (CMV + Indiretos Rateados):</span>
                  <strong className="text-amber-300 font-mono text-base">R$ {buffetTotalCostPerGuest.toFixed(2)} / pax</strong>
                </div>
              </div>
            </div>

            {/* Simulador Interativo do Preço do Buffet */}
            <div className="glass-panel p-6 rounded-3xl border-white/10 space-y-5">
              <div className="border-b border-white/10 pb-3">
                <h3 className="font-serif font-bold text-white text-base">
                  Simulador de Preço Único
                </h3>
                <span className="text-xs text-gray-400">Ajuste os valores cobrados por pessoa</span>
              </div>

              {/* Slider Almoço */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-amber-300">Preço do Almoço (por pessoa):</label>
                  <span className="text-base font-extrabold text-white font-mono">R$ {lunchPrice.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="45"
                  max="95"
                  step="1"
                  value={lunchPrice}
                  onChange={(e) => setLunchPrice(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-xs flex justify-between items-center">
                  <span className="text-gray-300">Sobra Líquida Almoço:</span>
                  <strong className="text-emerald-400 font-mono text-sm">
                    R$ {lunchNetSurplusPerGuest.toFixed(2)} ({lunchMarginPercent}%)
                  </strong>
                </div>
              </div>

              {/* Slider Jantar */}
              <div className="space-y-2 text-xs pt-2 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-blue-300">Preço do Jantar (por pessoa):</label>
                  <span className="text-base font-extrabold text-white font-mono">R$ {dinnerPrice.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="85"
                  step="1"
                  value={dinnerPrice}
                  onChange={(e) => setDinnerPrice(parseFloat(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/40 text-xs flex justify-between items-center">
                  <span className="text-gray-300">Sobra Líquida Jantar:</span>
                  <strong className="text-blue-300 font-mono text-sm">
                    R$ {dinnerNetSurplusPerGuest.toFixed(2)} ({dinnerMarginPercent}%)
                  </strong>
                </div>
              </div>

              {/* Simulação de Faturamento de Sábado */}
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1.5 text-xs">
                <span className="text-[10px] text-gray-400 uppercase font-bold block">
                  Projeção para {buffetSimulatedGuests} Hóspedes (Almoço + Jantar)
                </span>
                <div className="flex justify-between text-gray-300">
                  <span>Receita Total Buffet:</span>
                  <strong className="text-white font-mono">R$ {((lunchPrice + dinnerPrice) * buffetSimulatedGuests * 0.74).toFixed(2)}</strong>
                </div>
                <div className="flex justify-between text-emerald-400 font-bold border-t border-white/10 pt-1">
                  <span>Lucro Líquido Esperado:</span>
                  <strong className="font-mono">R$ {((lunchNetSurplusPerGuest + dinnerNetSurplusPerGuest) * buffetSimulatedGuests * 0.74).toFixed(2)}</strong>
                </div>
              </div>

              <button
                onClick={handleSaveBuffetPrices}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/40 transition-all active:scale-95"
              >
                Salvar Preços do Buffet
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ABA 2: TIRA-GOSTOS & PORÇÕES AVULSAS */}
      {(activeTab === 'tira_gostos' || activeTab === 'todos_pratos') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Lista de Porções / Pratos */}
          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
                <Beer className="w-4 h-4 text-amber-400" />
                <span>
                  {activeTab === 'tira_gostos' ? 'Tira-Gostos & Porções de Bar/Piscina' : 'Todas as Fichas Técnicas'}
                </span>
              </h3>
              <span className="text-xs text-gray-400">Clique para simular margem</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400">
                    <th className="py-2.5 px-3">Porção / Prato</th>
                    <th className="py-2.5 px-3">Custo Total</th>
                    <th className="py-2.5 px-3">Preço Mínimo</th>
                    <th className="py-2.5 px-3">Recomendado</th>
                    <th className="py-2.5 px-3">Praticado</th>
                    <th className="py-2.5 px-3">Lucro Unit.</th>
                    <th className="py-2.5 px-3 text-right">Margem %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(activeTab === 'tira_gostos' ? tiraGostosList : recipes).map((rec) => {
                    const isSelected = selectedRecipe?.id === rec.id;
                    const profit = rec.currentSellingPrice - rec.totalCostPerPortion;
                    const mg = rec.currentSellingPrice > 0 ? ((profit / rec.currentSellingPrice) * 100).toFixed(0) : '0';
                    return (
                      <tr 
                        key={rec.id} 
                        onClick={() => handleSelectRecipe(rec)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-amber-500/20 font-bold' : 'hover:bg-white/5'
                        }`}
                      >
                        <td className="py-3 px-3">
                          <span className="font-semibold text-white block">{rec.name}</span>
                          <span className="text-[10px] text-amber-300/80 font-mono uppercase">{rec.category}</span>
                        </td>
                        <td className="py-3 px-3 text-red-300 font-mono">
                          R$ {rec.totalCostPerPortion.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-gray-400 font-mono">
                          R$ {rec.suggestedMinPrice.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-amber-300 font-mono font-semibold">
                          R$ {rec.suggestedIdealPrice.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-white font-mono font-extrabold">
                          R$ {rec.currentSellingPrice.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-emerald-400 font-mono font-bold">
                          + R$ {profit.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            Number(mg) >= 70 ? 'bg-emerald-500/20 text-emerald-300' :
                            Number(mg) >= 55 ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'
                          }`}>
                            {mg}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Simulador Individual */}
          {selectedRecipe && (
            <div className="glass-panel p-6 rounded-3xl border-white/10 space-y-5">
              <div className="border-b border-white/10 pb-3">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                  {selectedRecipe.code}
                </span>
                <h3 className="font-serif font-bold text-white text-base mt-1">
                  {selectedRecipe.name}
                </h3>
                <span className="text-xs text-gray-400">Custo Total: R$ {cost.toFixed(2)}</span>
              </div>

              {/* Slider de Preço */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <label className="font-medium text-gray-300">Preço de Venda Simulado:</label>
                  <span className="text-lg font-bold text-amber-300 font-mono">
                    R$ {simulatedPrice.toFixed(2)}
                  </span>
                </div>

                <input
                  type="range"
                  min={Math.max(10, Math.floor(cost * 1.1))}
                  max={Math.ceil(cost * 4.5)}
                  step="1"
                  value={simulatedPrice}
                  onChange={(e) => setSimulatedPrice(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />

                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Mín: R$ {selectedRecipe.suggestedMinPrice.toFixed(2)}</span>
                  <span>Ideal: R$ {selectedRecipe.suggestedIdealPrice.toFixed(2)}</span>
                  <span>Premium: R$ {selectedRecipe.suggestedPremiumPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Volume de Vendas */}
              <div className="space-y-2 text-xs pt-2 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <label className="font-medium text-gray-300">Volume Estimado (Fim de Semana):</label>
                  <span className="font-bold text-white">{simulatedVolume} porções</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="150"
                  step="5"
                  value={simulatedVolume}
                  onChange={(e) => setSimulatedVolume(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Resultados do Simulador */}
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-300">Margem de Lucro (%):</span>
                  <span className="font-bold text-emerald-400 font-mono text-sm">{marginPercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Lucro Líquido por Porção:</span>
                  <span className="font-bold text-white font-mono">+ R$ {unitProfit.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2">
                  <span className="text-amber-200 font-bold">Lucro Total do Lote ({simulatedVolume} un):</span>
                  <span className="font-extrabold text-amber-300 font-mono text-base">+ R$ {totalSimulatedProfit.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleApplySimulatedPrice}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/40 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Aplicar Preço no Cardápio</span>
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
