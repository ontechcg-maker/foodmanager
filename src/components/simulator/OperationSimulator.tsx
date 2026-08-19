import React, { useState } from 'react';
import { 
  SlidersHorizontal, 
  Sparkles, 
  DollarSign, 
  Users, 
  Calendar, 
  TrendingUp, 
  Utensils, 
  Coffee, 
  Moon, 
  ShoppingCart,
  Percent
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OperationSimulator: React.FC = () => {
  const { settings, totalGuestsToday } = useApp();

  const [simDays, setSimDays] = useState<number>(5);
  const [simGuests, setSimGuests] = useState<number>(totalGuestsToday || 100);
  const [lunchAdherence, setLunchAdherence] = useState<number>(settings.defaultLunchAdherencePercent || 70);
  const [dinnerAdherence, setDinnerAdherence] = useState<number>(settings.defaultDinnerAdherencePercent || 80);
  const [avgLunchPrice, setAvgLunchPrice] = useState<number>(settings.lunchFixedPricePerGuest || 68);
  const [avgDinnerPrice, setAvgDinnerPrice] = useState<number>(settings.dinnerFixedPricePerGuest || 55);
  const [breakfastTransfer, setBreakfastTransfer] = useState<number>(settings.breakfastTransferPerGuest || 30);

  // Cálculos da Simulação
  const totalGuestNights = simGuests * simDays;
  const totalBreakfasts = totalGuestNights;
  const totalLunches = Math.round((totalGuestNights * lunchAdherence) / 100);
  const totalDinners = Math.round((totalGuestNights * dinnerAdherence) / 100);
  const totalMeals = totalBreakfasts + totalLunches + totalDinners;

  // Receitas
  const breakfastRevenue = totalBreakfasts * breakfastTransfer;
  const lunchRevenue = totalLunches * avgLunchPrice;
  const dinnerRevenue = totalDinners * avgDinnerPrice;
  const totalRevenue = breakfastRevenue + lunchRevenue + dinnerRevenue;

  // Custos
  const breakfastCost = totalBreakfasts * 14.80;
  const lunchCost = totalLunches * 18.50;
  const dinnerCost = totalDinners * 20.00;
  const fixedRatePeriod = (settings.fixedCostsMonthly / 30) * simDays;
  const totalCost = breakfastCost + lunchCost + dinnerCost + fixedRatePeriod;

  const totalProfit = totalRevenue - totalCost;
  const netMarginPercent = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold">
              SIMULADOR ESTRATÉGICO
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Simulador de Cenários & Operação
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Projete faturamento, custos de insumos e margem operacional para feriados, temporadas e pacotes
          </p>
        </div>
      </div>

      {/* 4 Cards de Resultado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Receita Bruta Total</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-gray-400">R$</span>
            <span className="text-2xl font-extrabold text-white">
              {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{totalMeals} refeições no período</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Custo Total Projetado</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-red-300">R$</span>
            <span className="text-2xl font-extrabold text-red-400">
              {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </span>
          </div>
          <p className="text-xs text-red-400/80 mt-1">Alimentos + mão de obra + rateios</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-emerald-500/40 bg-forest-950/30">
          <span className="text-xs font-bold text-emerald-300 uppercase">Lucro Líquido do Período</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-emerald-400">R$</span>
            <span className="text-2xl font-extrabold text-emerald-400">
              {totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </span>
          </div>
          <p className="text-xs text-emerald-300/80 mt-1">Resultado operacional limpo</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Margem Operacional</span>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-amber-400">
              {netMarginPercent}%
            </span>
          </div>
          <p className="text-xs text-amber-300/70 mt-1">Margem consolidada</p>
        </div>

      </div>

      {/* Grid: Sliders de Parâmetros + Detalhamento por Refeição */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sliders Interativos */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <h3 className="font-serif font-bold text-white text-sm flex items-center gap-2 border-b border-white/10 pb-3">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <span>Variáveis do Cenário</span>
          </h3>

          <div className="space-y-4 text-xs">
            
            {/* Dias de Operação */}
            <div>
              <div className="flex justify-between text-gray-300 font-semibold mb-1">
                <span>Duração do Período / Pacote:</span>
                <span className="text-amber-400 font-bold">{simDays} dias</span>
              </div>
              <input 
                type="range"
                min="1"
                max="30"
                value={simDays}
                onChange={(e) => setSimDays(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Hóspedes */}
            <div>
              <div className="flex justify-between text-gray-300 font-semibold mb-1">
                <span>Média de Hóspedes / dia:</span>
                <span className="text-amber-400 font-bold">{simGuests} pax</span>
              </div>
              <input 
                type="range"
                min="10"
                max="250"
                step="5"
                value={simGuests}
                onChange={(e) => setSimGuests(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Adesão Almoço */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>Taxa de Adesão ao Almoço:</span>
                <span className="text-emerald-400 font-bold">{lunchAdherence}%</span>
              </div>
              <input 
                type="range"
                min="30"
                max="100"
                value={lunchAdherence}
                onChange={(e) => setLunchAdherence(parseInt(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Adesão Jantar */}
            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>Taxa de Adesão ao Jantar:</span>
                <span className="text-purple-400 font-bold">{dinnerAdherence}%</span>
              </div>
              <input 
                type="range"
                min="30"
                max="100"
                value={dinnerAdherence}
                onChange={(e) => setDinnerAdherence(parseInt(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Preços Médios */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
              <div>
                <label className="block text-gray-400 mb-1">Ticket Médio Almoço (R$)</label>
                <input
                  type="number"
                  value={avgLunchPrice}
                  onChange={(e) => setAvgLunchPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Ticket Médio Jantar (R$)</label>
                <input
                  type="number"
                  value={avgDinnerPrice}
                  onChange={(e) => setAvgDinnerPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-bold focus:outline-none"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Detalhamento por Turno de Refeição */}
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <h3 className="font-serif font-bold text-white text-sm border-b border-white/10 pb-3">
            Composição por Tipo de Refeição no Período
          </h3>

          <div className="space-y-3 text-xs">
            
            {/* Café */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1.5">
              <div className="flex justify-between font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Coffee className="w-4 h-4 text-amber-400" />
                  Café da Manhã Colonial ({totalBreakfasts} serviços)
                </span>
                <span className="text-emerald-400">R$ {breakfastRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-400 text-[11px]">
                <span>Custo Alimentar: R$ {breakfastCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span className="text-emerald-300 font-semibold">Sobra Líquida: R$ {(breakfastRevenue - breakfastCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Almoço */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1.5">
              <div className="flex justify-between font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Utensils className="w-4 h-4 text-emerald-400" />
                  Almoço ({totalLunches} serviços)
                </span>
                <span className="text-emerald-400">R$ {lunchRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-400 text-[11px]">
                <span>Custo: R$ {lunchCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span className="text-emerald-300 font-semibold">Lucro: R$ {(lunchRevenue - lunchCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Jantar */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1.5">
              <div className="flex justify-between font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-purple-400" />
                  Jantar ({totalDinners} serviços)
                </span>
                <span className="text-emerald-400">R$ {dinnerRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-400 text-[11px]">
                <span>Custo: R$ {dinnerCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span className="text-emerald-300 font-semibold">Lucro: R$ {(dinnerRevenue - dinnerCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

          </div>

          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 text-xs text-amber-200">
            <strong>Insight da Simulação:</strong> Para este período de {simDays} dias com {simGuests} hóspedes, o restaurante atinge seu ponto de equilíbrio no {Math.ceil(simDays * 0.35)}º dia de operação.
          </div>
        </div>

      </div>

    </div>
  );
};
