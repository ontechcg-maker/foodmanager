import React, { useState } from 'react';
import { 
  Calendar, 
  Users, 
  Coffee, 
  Utensils, 
  Moon, 
  ChefHat, 
  Boxes, 
  ShoppingCart, 
  DollarSign, 
  Sparkles, 
  CheckSquare, 
  Square,
  AlertTriangle,
  Clock,
  Printer
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const TodayOperation: React.FC = () => {
  const { 
    totalGuestsToday, 
    todayBreakfastCount, 
    todayLunchCount, 
    todayDinnerCount,
    settings,
    ingredients,
    mealPlans,
    setActiveView
  } = useApp();

  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({
    'task-1': true,
    'task-2': true,
    'task-3': false,
    'task-4': false,
    'task-5': false
  });

  const toggleTask = (id: string) => {
    setCheckedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const estRevenue = (todayBreakfastCount * settings.breakfastTransferPerGuest) + (todayLunchCount * 65) + (todayDinnerCount * 70);
  const estCost = (todayBreakfastCount * 14.80) + (todayLunchCount * 19.50) + (todayDinnerCount * 21.00);
  const estProfit = estRevenue - estCost;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              OPERAÇÃO DO DIA
            </span>
            <span className="text-xs text-gray-400">22 de Agosto de 2026 (Sábado)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Planejamento Operacional de Hoje
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Escala integrada de atendimento, produção da cozinha, compras e metas financeiras
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold border border-white/10 transition-colors self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir Escala do Dia</span>
        </button>
      </div>

      {/* 4 Cards de Demanda */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        
        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 space-y-1">
          <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase">
            <Users className="w-4 h-4 text-amber-400" />
            <span>Hóspedes</span>
          </div>
          <p className="text-2xl font-extrabold text-white">{totalGuestsToday}</p>
          <p className="text-[11px] text-gray-400">88% de ocupação</p>
        </div>

        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 space-y-1">
          <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase">
            <Coffee className="w-4 h-4 text-amber-400" />
            <span>Cafés</span>
          </div>
          <p className="text-2xl font-extrabold text-white">{todayBreakfastCount}</p>
          <p className="text-[11px] text-emerald-400">100% incluso diária</p>
        </div>

        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 space-y-1">
          <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase">
            <Utensils className="w-4 h-4 text-emerald-400" />
            <span>Almoços</span>
          </div>
          <p className="text-2xl font-extrabold text-white">{todayLunchCount}</p>
          <p className="text-[11px] text-gray-400">74% adesão histórica</p>
        </div>

        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 space-y-1">
          <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase">
            <Moon className="w-4 h-4 text-purple-400" />
            <span>Jantares</span>
          </div>
          <p className="text-2xl font-extrabold text-white">{todayDinnerCount}</p>
          <p className="text-[11px] text-gray-400">78% adesão histórica</p>
        </div>

      </div>

      {/* Grid: Linha do Tempo de Produção da Cozinha + Bloco Financeiro & Compras */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Checklist da Cozinha */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-amber-400" />
              <h3 className="font-serif font-bold text-white text-base">
                Checklist Operacional da Cozinha
              </h3>
            </div>
            <span className="text-xs text-amber-300/80 font-medium">Turno: Sábado</span>
          </div>

          <div className="space-y-2.5">
            {totalGuestsToday > 0 || mealPlans.length > 0 ? (
              [
                {
                  id: 'task-1',
                  time: '06:30 - 10:00',
                  meal: 'Café da Manhã Colonial',
                  desc: `Montagem do buffet colonial para ${todayBreakfastCount} hóspedes. Pães artesanais, ovos mexidos, bolos e café da fazenda.`
                },
                {
                  id: 'task-2',
                  time: '10:00 - 11:30',
                  meal: 'Pré-preparo e Mise en Place do Almoço',
                  desc: mealPlans[0] 
                    ? `Limpeza e porcionamento das proteínas para o cardápio "${mealPlans[0].menuName}".`
                    : 'Separação e higienização dos insumos do cardápio do almoço.'
                },
                {
                  id: 'task-3',
                  time: '12:00 - 15:30',
                  meal: 'Serviço do Almoço (Buffet Livre)',
                  desc: `Atendimento estimado de ${todayLunchCount} refeições. Monitorar reposição da bancada de proteínas e saladas.`
                },
                {
                  id: 'task-4',
                  time: '16:00 - 17:30',
                  meal: 'Recepção de Compras & Gestão do Estoque',
                  desc: 'Conferência de notas fiscais, pesagem de carnes/peixes e armazenamento em câmaras frias.'
                },
                {
                  id: 'task-5',
                  time: '19:00 - 22:30',
                  meal: 'Serviço do Jantar',
                  desc: `Atendimento projetado de ${todayDinnerCount} refeições no buffet/à la carte noturno.`
                }
              ].map(task => {
                const isDone = checkedTasks[task.id];
                return (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isDone 
                        ? 'bg-white/5 border-white/5 opacity-60' 
                        : 'bg-black/30 border-white/10 hover:border-amber-500/40'
                    }`}
                  >
                    <button className="mt-0.5 text-amber-400">
                      {isDone ? <CheckSquare className="w-5 h-5 text-emerald-400" /> : <Square className="w-5 h-5 text-gray-500" />}
                    </button>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <h4 className={`text-xs sm:text-sm font-bold ${isDone ? 'line-through text-gray-400' : 'text-white'}`}>
                          {task.meal}
                        </h4>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-amber-300/90 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {task.time}
                        </span>
                      </div>
                      <p className={`text-xs mt-1 ${isDone ? 'text-gray-500' : 'text-gray-300'}`}>
                        {task.desc}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 rounded-2xl bg-black/30 border border-white/5 text-center space-y-2">
                <p className="text-xs text-gray-300">
                  Nenhum hóspede hospedado ou cardápio ativo para hoje.
                </p>
                <button
                  onClick={() => setActiveView('guests')}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs transition-colors"
                >
                  Cadastrar Reservas de Hóspedes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Painel Financeiro e Compras do Dia */}
        <div className="space-y-4">
          
          {/* Financeiro */}
          <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-3">
            <h3 className="font-serif font-bold text-white text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Projeção Financeira de Hoje</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-white/5">
                <span className="text-gray-400">Receita Prevista Total:</span>
                <span className="text-emerald-400 font-bold">R$ {estRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-white/5">
                <span className="text-gray-400">Custo Total Projetado:</span>
                <span className="text-red-300 font-medium">R$ {estCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-emerald-950/30 border border-emerald-800/40">
                <span className="text-emerald-200 font-semibold">Lucro Operacional:</span>
                <span className="text-emerald-300 font-extrabold text-sm">R$ {estProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Recomendações da IA */}
          <div className="glass-panel-warm p-5 rounded-2xl border border-amber-500/30 space-y-3">
            <h3 className="font-serif font-bold text-amber-200 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Recomendações da IA</span>
            </h3>

            <ul className="text-xs text-amber-100/90 space-y-2 list-disc list-inside">
              <li>Aprovar compra de 3,5 kg de carne bovina para suprir o almoço.</li>
              <li>Acompanhar consumo de queijo coalho (alta preferência neste sábado).</li>
              <li>Reduzir reposição de arroz a partir das 14h30 para diminuir desperdício.</li>
            </ul>

            <button
              onClick={() => setActiveView('purchases')}
              className="w-full mt-2 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs transition-colors"
            >
              Ir para Módulo de Compras
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
