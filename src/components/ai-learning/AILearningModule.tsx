import React, { useState } from 'react';
import { 
  TrendingUp, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Star, 
  HelpCircle, 
  Layers, 
  ArrowUpRight, 
  ArrowDownRight,
  BrainCircuit,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AIEngine } from '../../services/aiEngine';

export const AILearningModule: React.FC = () => {
  const { 
    recipes, 
    mealPlans, 
    forecastFeedback, 
    addForecastFeedback,
    showToast 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'bcg' | 'calibracao'>('bcg');
  const [selectedFeedbackPlanId, setSelectedFeedbackPlanId] = useState<string>(mealPlans[0]?.id || '');
  const [actualServedCount, setActualServedCount] = useState<number>(58);
  const [feedbackType, setFeedbackType] = useState<any>('acertou');
  const [managerNotes, setManagerNotes] = useState('');

  // Engenharia de Cardápios
  const menuEngineering = AIEngine.calculateMenuEngineering(recipes);

  const stars = menuEngineering.filter(m => m.classification === 'estrela');
  const plowhorses = menuEngineering.filter(m => m.classification === 'cavalo_de_batalha');
  const puzzles = menuEngineering.filter(m => m.classification === 'quebra_cabeca');
  const dogs = menuEngineering.filter(m => m.classification === 'cao');

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPlan = mealPlans.find(mp => mp.id === selectedFeedbackPlanId) || mealPlans[0];
    if (!targetPlan) return;

    const diff = actualServedCount - targetPlan.estimatedMealsCount;

    addForecastFeedback({
      mealPlanId: targetPlan.id,
      date: targetPlan.date,
      mealType: targetPlan.mealType,
      predictedCount: targetPlan.estimatedMealsCount,
      actualCount: actualServedCount,
      difference: diff,
      feedbackType,
      managerNotes
    });

    setManagerNotes('');
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5">
              <BrainCircuit className="w-3.5 h-3.5 text-amber-400" />
              APRENDIZADO CONTÍNUO & INTELIGÊNCIA DE CARDÁPIO
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Calibração da IA & Engenharia de Cardápio
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            A IA compara previsões com os resultados reais do salão e classifica o portfólio gastronômico na Matriz BCG
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('bcg')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'bcg' 
              ? 'border-amber-400 text-amber-300' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Star className="w-4 h-4" />
          <span>Matriz de Engenharia de Cardápio (BCG)</span>
        </button>
        <button
          onClick={() => setActiveTab('calibracao')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'calibracao' 
              ? 'border-amber-400 text-amber-300' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Calibração Previsão vs Realizado ({forecastFeedback.length})</span>
        </button>
      </div>

      {/* TAB 1: MATRIZ DE ENGENHARIA DE CARDÁPIO (Módulo #31) */}
      {activeTab === 'bcg' && (
        <div className="space-y-6">
          
          {/* 4 Quadrantes BCG */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* 1. Estrelas */}
            <div className="p-5 rounded-3xl bg-emerald-950/20 border border-emerald-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                    <Star className="w-4 h-4 fill-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">🌟 Estrelas (Alta Venda + Alta Margem)</h3>
                    <span className="text-[11px] text-emerald-300">Pilares de faturamento e lucro</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-emerald-400">{stars.length} pratos</span>
              </div>

              <div className="space-y-2">
                {stars.map(item => (
                  <div key={item.recipeId} className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-white">
                      <span>{item.recipeName}</span>
                      <span className="text-emerald-400">{item.marginPercent}% mg</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-400">
                      <span>Vendas: {item.salesCount} porções</span>
                      <span>Lucro Unit: R$ {item.marginContribution.toFixed(2)}</span>
                    </div>
                    <p className="text-[11px] text-emerald-300/80 italic pt-1">
                      "{item.recommendation}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Cavalos de Batalha */}
            <div className="p-5 rounded-3xl bg-amber-950/20 border border-amber-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">🐴 Cavalos de Batalha (Alta Venda + Margem Regular)</h3>
                    <span className="text-[11px] text-amber-300">Alta popularidade dos hóspedes</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-amber-400">{plowhorses.length} pratos</span>
              </div>

              <div className="space-y-2">
                {plowhorses.map(item => (
                  <div key={item.recipeId} className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-white">
                      <span>{item.recipeName}</span>
                      <span className="text-amber-400">{item.marginPercent}% mg</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-400">
                      <span>Vendas: {item.salesCount} porções</span>
                      <span>Custo: R$ {item.costPerPortion.toFixed(2)}</span>
                    </div>
                    <p className="text-[11px] text-amber-300/80 italic pt-1">
                      "{item.recommendation}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Quebra-Cabeças */}
            <div className="p-5 rounded-3xl bg-blue-950/20 border border-blue-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-blue-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">🧩 Quebra-Cabeças (Baixa Venda + Alta Margem)</h3>
                    <span className="text-[11px] text-blue-300">Potencial lucrativo adormecido</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-blue-400">{puzzles.length} pratos</span>
              </div>

              <div className="space-y-2">
                {puzzles.map(item => (
                  <div key={item.recipeId} className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-white">
                      <span>{item.recipeName}</span>
                      <span className="text-blue-400">{item.marginPercent}% mg</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-400">
                      <span>Vendas: {item.salesCount} porções</span>
                      <span>Lucro Unit: R$ {item.marginContribution.toFixed(2)}</span>
                    </div>
                    <p className="text-[11px] text-blue-300/80 italic pt-1">
                      "{item.recommendation}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Cães */}
            <div className="p-5 rounded-3xl bg-red-950/20 border border-red-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-red-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">🐕 Cães (Baixa Venda + Baixa Margem)</h3>
                    <span className="text-[11px] text-red-300">Candidatos à exclusão ou reformulação</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-red-400">{dogs.length} pratos</span>
              </div>

              <div className="space-y-2">
                {dogs.length === 0 ? (
                  <p className="text-xs text-gray-500 italic p-3 text-center">Nenhum prato na categoria de baixo desempenho.</p>
                ) : (
                  dogs.map(item => (
                    <div key={item.recipeId} className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-white">
                        <span>{item.recipeName}</span>
                        <span className="text-red-400">{item.marginPercent}% mg</span>
                      </div>
                      <p className="text-[11px] text-red-300/80 italic pt-1">
                        "{item.recommendation}"
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: CALIBRAÇÃO PREVISÃO X REALIZADO (Módulo #25 & #41) */}
      {activeTab === 'calibracao' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Formulário de Feedback do Gestor */}
          <div className="glass-panel-warm p-5 rounded-2xl border border-amber-500/30 space-y-4">
            <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="font-serif font-bold text-amber-200 text-sm">
                Calibrar Previsão do Almoço / Jantar
              </h3>
            </div>

            <form onSubmit={handleSaveFeedback} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Planejamento a Calibrar</label>
                <select
                  value={selectedFeedbackPlanId}
                  onChange={(e) => setSelectedFeedbackPlanId(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  {mealPlans.map(mp => (
                    <option key={mp.id} value={mp.id}>
                      {mp.date} • {mp.menuName} (Prev: {mp.estimatedMealsCount} pax)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Refeições Efetivamente Servidas (Real)</label>
                <input
                  type="number"
                  required
                  value={actualServedCount}
                  onChange={(e) => setActualServedCount(parseInt(e.target.value) || 0)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-bold text-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Avaliação do Gestor</label>
                <select
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  <option value="acertou">🎯 Acertou (Dentro da margem de segurança)</option>
                  <option value="produziu_mais">⚠️ Produziu demais (Sobras no buffet)</option>
                  <option value="produziu_menos">⚠️ Produziu de menos (Faltou comida)</option>
                  <option value="compra_excessiva">📦 Compra excessiva de insumos</option>
                  <option value="compra_insuficiente">📦 Compra insuficiente de insumos</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Motivo / Decisão Operacional</label>
                <textarea
                  rows={2}
                  placeholder="Ex: Choveu à tarde e muitos hóspedes ficaram no hotel..."
                  value={managerNotes}
                  onChange={(e) => setManagerNotes(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-lg shadow-amber-950/30 transition-all"
              >
                Enviar Feedback para o Modelo de IA
              </button>
            </form>
          </div>

          {/* Histórico de Calibrações */}
          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border-white/10 space-y-4">
            <h3 className="font-serif font-bold text-white text-base">
              Histórico de Acurácia da IA (Previsão vs Realizado)
            </h3>

            <div className="space-y-3">
              {forecastFeedback.map(fb => (
                <div key={fb.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{fb.date} • {fb.mealType.toUpperCase()}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold uppercase text-[10px]">
                      {fb.feedbackType.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-black/30 p-2.5 rounded-xl text-center">
                    <div>
                      <span className="text-gray-500 text-[10px] block">Previsto pela IA</span>
                      <span className="font-bold text-amber-300">{fb.predictedCount} pax</span>
                    </div>
                    <div>
                      <span className="text-gray-500 text-[10px] block">Real Consumido</span>
                      <span className="font-bold text-emerald-400">{fb.actualCount} pax</span>
                    </div>
                    <div>
                      <span className="text-gray-500 text-[10px] block">Diferença</span>
                      <span className={`font-bold ${fb.difference > 0 ? 'text-blue-300' : 'text-purple-300'}`}>
                        {fb.difference > 0 ? `+${fb.difference}` : fb.difference} pax
                      </span>
                    </div>
                  </div>

                  {fb.managerNotes && (
                    <p className="text-[11px] text-gray-400 italic">
                      "{fb.managerNotes}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
