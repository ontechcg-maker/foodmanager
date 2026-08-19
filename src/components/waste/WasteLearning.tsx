import React, { useState } from 'react';
import { 
  Trash2, 
  Plus, 
  Sparkles, 
  TrendingDown, 
  AlertTriangle, 
  Calendar, 
  CheckCircle2, 
  DollarSign, 
  Scale,
  PieChart
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WasteRecord, WasteReason } from '../../types';

export const WasteLearning: React.FC = () => {
  const { wasteRecords, addWasteRecord, ingredients } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    itemName: '',
    quantity: 1.5,
    unit: 'kg' as any,
    totalCost: 12.00,
    reason: 'sobra_buffet' as WasteReason,
    mealType: 'almoco' as any,
    dayOfWeek: 'Domingo',
    notes: ''
  });

  const totalWasteValue = wasteRecords.reduce((acc, w) => acc + w.totalCost, 0);

  const handleSaveWaste = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemName.trim()) return;

    addWasteRecord({
      date: new Date().toISOString().split('T')[0],
      itemName: formData.itemName,
      quantity: formData.quantity,
      unit: formData.unit,
      totalCost: formData.totalCost,
      reason: formData.reason,
      mealType: formData.mealType,
      dayOfWeek: formData.dayOfWeek,
      notes: formData.notes
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-bold">
              CONTROLE DE DESPERDÍCIO & APRENDIZADO
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Gestão & Diagnóstico de Desperdício
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            A IA rastreia motivos e dias da semana para recomendar cortes inteligentes de excessos de produção
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-950/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Desperdício</span>
        </button>
      </div>

      {/* 3 Cards de Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Impacto Financeiro Registrado</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-red-300">R$</span>
            <span className="text-2xl font-extrabold text-red-400">
              {totalWasteValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {wasteRecords.length} ocorrências mapeadas
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-white/10">
          <span className="text-xs font-semibold text-gray-400 uppercase">Principal Padrão Detectado</span>
          <div className="mt-2">
            <span className="text-lg font-bold text-amber-300">
              Arroz Branco aos Domingos
            </span>
          </div>
          <p className="text-xs text-amber-200/70 mt-1">
            Sobra média de 11% após 14h30
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-emerald-500/30 bg-forest-950/20">
          <span className="text-xs font-bold text-emerald-300 uppercase">Economia Potencial Sugerida</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-emerald-300">R$</span>
            <span className="text-2xl font-extrabold text-emerald-400">
              340,00 <span className="text-xs text-emerald-300/80 font-normal">/ mês</span>
            </span>
          </div>
          <p className="text-xs text-emerald-300/70 mt-1">
            Com reposição fracionada
          </p>
        </div>

      </div>

      {/* DIAGNÓSTICO E SUGESTÃO DA IA (Módulo #30) */}
      <div className="glass-panel-warm p-6 rounded-3xl border border-amber-500/30 shadow-xl shadow-amber-950/20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-amber-500/20 pb-3">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="font-serif font-bold text-amber-200 text-base">
            Diagnóstico Preditivo de Desperdício FoodManager AI
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          
          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
            <span className="font-bold text-red-300 uppercase tracking-wider block">
              ⚠️ Padrões Identificados
            </span>
            <p className="text-gray-300 leading-relaxed">
              • <strong>Arroz Branco (Almoço de Domingo):</strong> Sobra recorrente de 1,8 kg a 2,1 kg devido à saída antecipada de hóspedes em check-out.<br/>
              • <strong>Mix de Folhas (Terça-feira):</strong> Perda por validade de sobras do final de semana que não foram consumidas na segunda.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-emerald-500/30 space-y-2">
            <span className="font-bold text-emerald-300 uppercase tracking-wider block">
              💡 Ações Corretivas Recomendadas
            </span>
            <p className="text-gray-300 leading-relaxed">
              • <strong>Ajuste de Produção aos Domingos:</strong> Reduzir a cocção inicial em 20% e abastecer cubas menores de reposição quente sob demanda.<br/>
              • <strong>Cardápio Circular:</strong> Utilizar sobras limpas de arroz para preparo de bolinhos de arroz colonial no café da tarde.
            </p>
          </div>

        </div>
      </div>

      {/* Tabela de Registros de Desperdício */}
      <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
        <h3 className="font-serif font-bold text-white text-base">
          Histórico de Desperdícios & Sobras de Buffet
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
                <th className="py-2.5 px-3">Data & Dia</th>
                <th className="py-2.5 px-3">Item / Alimento</th>
                <th className="py-2.5 px-3">Quantidade</th>
                <th className="py-2.5 px-3">Motivo</th>
                <th className="py-2.5 px-3">Refeição</th>
                <th className="py-2.5 px-3">Custo da Perda</th>
                <th className="py-2.5 px-3">Observações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {wasteRecords.map((w) => (
                <tr key={w.id} className="hover:bg-white/5">
                  <td className="py-3 px-3">
                    <span className="text-white block font-medium">{w.date}</span>
                    <span className="text-[10px] text-amber-300">{w.dayOfWeek}</span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-white">{w.itemName}</td>
                  <td className="py-3 px-3 text-amber-300 font-bold">{w.quantity} {w.unit}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px] font-bold uppercase">
                      {w.reason.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-gray-300 uppercase">{w.mealType}</td>
                  <td className="py-3 px-3 text-red-400 font-bold">R$ {w.totalCost.toFixed(2)}</td>
                  <td className="py-3 px-3 text-gray-400 italic text-[11px]">{w.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Registrar Desperdício */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              Registrar Desperdício / Sobra
            </h3>

            <form onSubmit={handleSaveWaste} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Item / Receita Desperdiçada</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Arroz Branco Cozido ou Peito de Frango"
                  value={formData.itemName}
                  onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Quantidade</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Custo Estimado (R$)</label>
                  <input
                    type="number"
                    step="0.10"
                    required
                    value={formData.totalCost}
                    onChange={(e) => setFormData({ ...formData, totalCost: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-bold text-red-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Motivo</label>
                  <select
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value as WasteReason })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="sobra_buffet">Sobra de Buffet</option>
                    <option value="pre_preparo">Perda no Pré-Preparo</option>
                    <option value="validade">Vencimento / Validade</option>
                    <option value="rejeicao_cliente">Rejeição de Cliente</option>
                    <option value="queima_erro">Erro de Cocção / Queima</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Dia da Semana</label>
                  <select
                    value={formData.dayOfWeek}
                    onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="Domingo">Domingo</option>
                    <option value="Segunda-feira">Segunda-feira</option>
                    <option value="Terça-feira">Terça-feira</option>
                    <option value="Quarta-feira">Quarta-feira</option>
                    <option value="Quinta-feira">Quinta-feira</option>
                    <option value="Sexta-feira">Sexta-feira</option>
                    <option value="Sábado">Sábado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Observações do Chef / Gestor</label>
                <textarea
                  rows={2}
                  placeholder="Descreva o contexto do desperdício..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
                >
                  Salvar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
