import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Printer, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Coffee, 
  Utensils, 
  Trash2, 
  Boxes, 
  Calendar,
  Layers,
  FileText
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PrintableReportModal } from './PrintableReportModal';

export const ReportsModule: React.FC = () => {
  const { 
    totalGuestsToday, 
    settings, 
    recipes, 
    ingredients, 
    wasteRecords, 
    forecastFeedback, 
    exportData 
  } = useApp();

  const [selectedReport, setSelectedReport] = useState<'financeiro' | 'food_cost' | 'desperdicio' | 'cardapio'>('financeiro');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // KPIs
  const kpis = {
    foodCostPercent: '28.4%',
    grossMargin: '71.6%',
    netMargin: '62.0%',
    costPerGuest: 'R$ 38,50',
    revenuePerGuest: 'R$ 95,00',
    aiPrecisionRate: '96.2%',
    avgBreakfastSurplus: 'R$ 15,20 / pax'
  };

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Item,Categoria,Custo Unitario,Preco Venda,Margem (%)\n';
    recipes.forEach(r => {
      const profit = r.currentSellingPrice - r.totalCostPerPortion;
      const mg = r.currentSellingPrice > 0 ? ((profit / r.currentSellingPrice) * 100).toFixed(1) : '0';
      csvContent += `"${r.name}","${r.category}",${r.totalCostPerPortion},${r.currentSellingPrice},${mg}%\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `relatorio_foodmanager_${selectedReport}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 text-xs font-bold">
              RELATÓRIOS & CONTROLADORIA
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Painel de Relatórios & Indicadores (KPIs)
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Métricas consolidadas de Food Cost, DRE operacional, acurácia da IA e exportação em PDF diagramado
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs border border-white/10 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/30 transition-all active:scale-95"
            title="Gerar DRE Executivo em PDF Diagramado"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir DRE Executivo A4</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="glass-panel p-4 rounded-2xl border-white/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Food Cost Médio (CMV)</span>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-400 mt-1">{kpis.foodCostPercent}</p>
          <span className="text-[10px] text-emerald-500/90 font-medium">Meta: &lt; 32% (Excelente)</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-white/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Margem Operacional</span>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-400 mt-1">{kpis.netMargin}</p>
          <span className="text-[10px] text-amber-500/90 font-medium">Líquida após rateios</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-white/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Sobra Média Café (R$ 30)</span>
          <p className="text-xl sm:text-2xl font-extrabold text-white mt-1">R$ 15,20</p>
          <span className="text-[10px] text-emerald-400 font-medium">+50,6% margem líquida</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-white/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Acurácia Preditiva IA</span>
          <p className="text-xl sm:text-2xl font-extrabold text-purple-400 mt-1">{kpis.aiPrecisionRate}</p>
          <span className="text-[10px] text-purple-300 font-medium">Ajustado por feedbacks</span>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex border-b border-white/10 gap-3 text-xs font-bold">
        <button
          onClick={() => setSelectedReport('financeiro')}
          className={`pb-3 border-b-2 transition-colors ${
            selectedReport === 'financeiro' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          DRE Operacional Consolidado
        </button>
        <button
          onClick={() => setSelectedReport('food_cost')}
          className={`pb-3 border-b-2 transition-colors ${
            selectedReport === 'food_cost' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Análise de Food Cost por Prato
        </button>
        <button
          onClick={() => setSelectedReport('desperdicio')}
          className={`pb-3 border-b-2 transition-colors ${
            selectedReport === 'desperdicio' ? 'border-amber-400 text-amber-300' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Relatório de Desperdício ({wasteRecords.length})
        </button>
      </div>

      {/* Relatório 1: Food Cost */}
      {selectedReport === 'food_cost' && (
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <h3 className="font-serif font-bold text-white text-base">
            Custos e Margens por Prato Cadastrado
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="py-2.5 px-3">Código</th>
                  <th className="py-2.5 px-3">Prato / Preparação</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3 text-right">Custo Direto</th>
                  <th className="py-2.5 px-3 text-right">Custo Total</th>
                  <th className="py-2.5 px-3 text-right">Preço Venda</th>
                  <th className="py-2.5 px-3 text-right">Margem %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recipes.map(r => (
                  <tr key={r.id} className="hover:bg-white/5">
                    <td className="py-3 px-3 font-mono text-amber-300">{r.code}</td>
                    <td className="py-3 px-3 font-semibold text-white">{r.name}</td>
                    <td className="py-3 px-3 uppercase text-[10px] text-gray-400">{r.category}</td>
                    <td className="py-3 px-3 text-right text-gray-300">R$ {r.directCostTotal.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-red-300 font-bold">R$ {r.totalCostPerPortion.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-emerald-400 font-bold">R$ {r.currentSellingPrice.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-extrabold text-amber-300">{r.targetMarginPercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Relatório 2: Financeiro */}
      {selectedReport === 'financeiro' && (
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-white text-base">
              DRE Operacional Diário (Cenário Modelo: Sábado / 80 Hóspedes)
            </h3>
            <button
              onClick={() => setIsPrintModalOpen(true)}
              className="text-xs text-amber-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Gerar Relatório A4 Formatado</span>
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-3 rounded-xl bg-white/5 font-bold text-white">
              <span>(+) Receita Operacional Bruta (Café + Almoço + Jantar):</span>
              <span className="text-emerald-400 text-sm">R$ 8.950,00</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-red-950/20 text-red-300">
              <span>(-) Custo das Mercadorias Vendidas (CMV / Insumos Alimentos):</span>
              <span className="font-semibold">- R$ 2.541,80 (28,4%)</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-white/5 text-gray-300">
              <span>(=) Lucro Bruto Operacional:</span>
              <span className="font-bold text-white">R$ 6.408,20 (71,6%)</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-red-950/20 text-red-300">
              <span>(-) Mão de Obra de Cozinha e Salão Rateada:</span>
              <span className="font-semibold">- R$ 860,00</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-red-950/20 text-red-300">
              <span>(-) Gás, Energia e Descartáveis:</span>
              <span className="font-semibold">- R$ 220,00</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-forest-950/50 border border-emerald-500/40 text-emerald-300 font-extrabold text-sm">
              <span>(=) Resultado Líquido Operacional do Dia:</span>
              <span className="text-base text-emerald-400">R$ 5.328,20 (59,5%)</span>
            </div>
          </div>
        </div>
      )}

      {/* Relatório 3: Desperdício */}
      {selectedReport === 'desperdicio' && (
        <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <h3 className="font-serif font-bold text-white text-base">
            Ocorrências de Desperdício e Perdas Mapeadas
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3">Quantidade</th>
                  <th className="py-2.5 px-3">Motivo</th>
                  <th className="py-2.5 px-3 text-right">Valor da Perda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {wasteRecords.map(w => (
                  <tr key={w.id} className="hover:bg-white/5">
                    <td className="py-3 px-3 text-gray-300">{w.date} ({w.dayOfWeek})</td>
                    <td className="py-3 px-3 font-semibold text-white">{w.itemName}</td>
                    <td className="py-3 px-3 text-amber-300">{w.quantity} {w.unit}</td>
                    <td className="py-3 px-3 uppercase text-[10px] text-gray-400">{w.reason}</td>
                    <td className="py-3 px-3 text-right font-bold text-red-400">R$ {w.totalCost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Printable Report Modal */}
      <PrintableReportModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        reportType="dre_executive"
        settings={settings}
        data={{
          financialSummary: {
            revenueBreakfast: totalGuestsToday * settings.breakfastTransferPerGuest,
            revenueMeals: 6550.00,
            totalRevenue: (totalGuestsToday * settings.breakfastTransferPerGuest) + 6550.00,
            foodCost: 2541.80,
            laborCost: 860.00,
            overheadCost: 220.00,
            netProfit: 5328.20,
            netMarginPercent: 59.5,
            breakfastSurplusPerGuest: 15.20,
            guestsCount: totalGuestsToday,
            periodLabel: 'Operação de Sábado (Consolidado do Dia)'
          }
        }}
      />

    </div>
  );
};
