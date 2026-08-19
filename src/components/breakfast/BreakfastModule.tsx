import React, { useState } from 'react';
import { 
  Coffee, 
  DollarSign, 
  Sparkles, 
  TrendingUp, 
  Users, 
  PieChart, 
  Layers, 
  CheckCircle2, 
  Sliders, 
  AlertTriangle,
  Egg,
  Croissant,
  Milk,
  Apple
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AIEngine } from '../../services/aiEngine';

export const BreakfastModule: React.FC = () => {
  const { totalGuestsToday, settings, updateSettings, showToast } = useApp();

  const [guestCount, setGuestCount] = useState<number>(totalGuestsToday);
  const [transferPerGuest, setTransferPerGuest] = useState<number>(settings.breakfastTransferPerGuest || 30.00);

  // Sincroniza se o número de hóspedes mudar no banco
  React.useEffect(() => {
    setGuestCount(totalGuestsToday);
  }, [totalGuestsToday]);

  // Parâmetros de custos por hóspede
  const [foodCostPerGuest, setFoodCostPerGuest] = useState<number>(9.80);
  const [laborCostPerGuest, setLaborCostPerGuest] = useState<number>(3.50);
  const [utilitiesCostPerGuest, setUtilitiesCostPerGuest] = useState<number>(1.20);
  const [wasteCostPerGuest, setWasteCostPerGuest] = useState<number>(0.75);

  const economics = AIEngine.calculateBreakfastEconomics(
    guestCount,
    transferPerGuest,
    foodCostPerGuest,
    laborCostPerGuest,
    utilitiesCostPerGuest,
    wasteCostPerGuest
  );

  const handleSaveTransferRate = () => {
    updateSettings({ breakfastTransferPerGuest: transferPerGuest });
    showToast(`Repasse do café atualizado para R$ ${transferPerGuest.toFixed(2)} por hóspede`);
  };

  // Cálculo de quantidades para buffet colonial
  const itemsCalculation = [
    { name: 'Ovos Caipiras Mexidos / Cozidos', icon: Egg, perGuest: '1.8 unidades', total: `${Math.round(guestCount * 1.8)} ovos (${(guestCount * 1.8 / 12).toFixed(1)} dz)` },
    { name: 'Pães Artesanais & Franceses', icon: Croissant, perGuest: '2.5 unidades', total: `${Math.round(guestCount * 2.5)} pães` },
    { name: 'Frutas da Estação Fatiadas', icon: Apple, perGuest: '180 g', total: `${(guestCount * 0.18).toFixed(1)} kg` },
    { name: 'Leite Integral da Fazenda', icon: Milk, perGuest: '200 ml', total: `${(guestCount * 0.20).toFixed(1)} litros` },
    { name: 'Queijo Minas & Coalho Colonial', icon: Layers, perGuest: '60 g', total: `${(guestCount * 0.06).toFixed(1)} kg` },
    { name: 'Café Torrado Especial', icon: Coffee, perGuest: '25 g', total: `${(guestCount * 0.025).toFixed(2)} kg em grão` }
  ];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              MÓDULO ESPECIAL
            </span>
            <span className="text-xs text-gray-400">Hotel Fazenda Vale dos Eucaliptos</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Café da Manhã Inteligente & Repasse do Hotel
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Descubra o custo real exato por hóspede e quanto efetivamente sobra do repasse da hotelaria
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveTransferRate}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-900/30 transition-all active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Salvar Parâmetros</span>
          </button>
        </div>
      </div>

      {/* 4 Cards de Resultado Principal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Receita do Repasse */}
        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Receita Total Repasse</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-gray-400">R$</span>
            <span className="text-2xl font-extrabold text-white">
              {economics.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {guestCount} hóspedes × R$ {transferPerGuest.toFixed(2)}
          </p>
        </div>

        {/* Custo Total */}
        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Custo Real Total</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-red-300 font-medium">R$</span>
            <span className="text-2xl font-extrabold text-red-300">
              {economics.totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <p className="text-xs text-red-400/80 mt-1">
            R$ {economics.costPerGuest.toFixed(2)} por hóspede
          </p>
        </div>

        {/* Sobra Líquida Real */}
        <div className="glass-panel p-5 rounded-2xl border-emerald-500/40 bg-forest-950/30">
          <span className="text-xs font-bold text-emerald-300 uppercase">Sobra Líquida Real</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-emerald-400 font-bold">R$</span>
            <span className="text-2xl font-extrabold text-emerald-400">
              {economics.netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <p className="text-xs text-emerald-300/80 mt-1">
            R$ {economics.profitPerGuest.toFixed(2)} sobra por hóspede
          </p>
        </div>

        {/* Margem Líquida */}
        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Margem Operacional</span>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-amber-400">
              {economics.netMarginPercent}%
            </span>
          </div>
          <p className="text-xs text-amber-300/70 mt-1">
            Excelente rentabilidade
          </p>
        </div>

      </div>

      {/* Grid: Rateio de Custos & Configurações + Lista de Produção do Buffet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Rateio e Ajuste de Custos */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-serif font-bold text-white text-sm flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Detalhamento dos Custos por Hóspede</span>
            </h3>
            <span className="text-xs text-gray-400">Valores Configuráveis</span>
          </div>

          <div className="space-y-3.5 text-xs">
            
            {/* Repasse por Hóspede */}
            <div>
              <div className="flex justify-between text-gray-300 font-semibold mb-1">
                <span>Repasse do Café da Manhã pelo Hotel:</span>
                <span className="text-amber-400 font-bold">R$ {transferPerGuest.toFixed(2)}</span>
              </div>
              <input 
                type="range"
                min="15.00"
                max="60.00"
                step="0.50"
                value={transferPerGuest}
                onChange={(e) => setTransferPerGuest(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Custo Alimentos */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>Custo Direto de Alimentos:</span>
                <span className="font-bold text-white">R$ {foodCostPerGuest.toFixed(2)}</span>
              </div>
              <input 
                type="range"
                min="4.00"
                max="20.00"
                step="0.10"
                value={foodCostPerGuest}
                onChange={(e) => setFoodCostPerGuest(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Mão de Obra */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>Mão de Obra Rateada:</span>
                <span className="font-bold text-white">R$ {laborCostPerGuest.toFixed(2)}</span>
              </div>
              <input 
                type="range"
                min="1.00"
                max="8.00"
                step="0.10"
                value={laborCostPerGuest}
                onChange={(e) => setLaborCostPerGuest(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Gás / Energia / Insumos */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>Gás, Energia & Descartáveis:</span>
                <span className="font-bold text-white">R$ {utilitiesCostPerGuest.toFixed(2)}</span>
              </div>
              <input 
                type="range"
                min="0.50"
                max="4.00"
                step="0.10"
                value={utilitiesCostPerGuest}
                onChange={(e) => setUtilitiesCostPerGuest(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Desperdício Estimado */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>Desperdício Médio Rateado:</span>
                <span className="font-bold text-red-300">R$ {wasteCostPerGuest.toFixed(2)}</span>
              </div>
              <input 
                type="range"
                min="0.00"
                max="3.00"
                step="0.05"
                value={wasteCostPerGuest}
                onChange={(e) => setWasteCostPerGuest(parseFloat(e.target.value))}
                className="w-full accent-red-500 cursor-pointer"
              />
            </div>

          </div>
        </div>

        {/* Quantidades Necessárias para o Buffet */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-serif font-bold text-white text-sm flex items-center gap-2">
              <Coffee className="w-4 h-4 text-amber-400" />
              <span>Dimensionamento de Buffet ({guestCount} Hóspedes)</span>
            </h3>
            <span className="text-xs text-amber-400 font-semibold">Consumo Médio</span>
          </div>

          <div className="space-y-2.5">
            {itemsCalculation.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{item.name}</span>
                      <span className="text-[10px] text-gray-400">Padrão: {item.perGuest}/hóspede</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-amber-300 block">{item.total}</span>
                    <span className="text-[10px] text-gray-500">preparar</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bloco de Recomendação da IA para o Café da Manhã */}
      <div className="glass-panel-warm p-5 rounded-2xl border border-amber-500/30 space-y-2">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Inteligência do Café Colonial</span>
        </div>
        <p className="text-xs text-amber-100/90 leading-relaxed">
          Com <strong>{guestCount} hóspedes</strong> e repasse de <strong>R$ {transferPerGuest.toFixed(2)}</strong>, o café da manhã gera receita de <strong>R$ {economics.totalRevenue.toFixed(2)}</strong> e custo de <strong>R$ {economics.totalCost.toFixed(2)}</strong>, resultando em uma sobra líquida de <strong>R$ {economics.netProfit.toFixed(2)} ({economics.netMarginPercent}% de margem)</strong>. A reposição em lotes fracionados de ovos mexidos e frutas frescas reduz o custo de desperdício em cerca de 40%.
        </p>
      </div>

    </div>
  );
};
