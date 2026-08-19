import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  Plus, 
  Trash2, 
  Edit3, 
  BookOpen, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  Calendar,
  ChefHat
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Menu, MealType } from '../../types';

export const MenuManagement: React.FC = () => {
  const { menus, recipes, addMenu, updateMenu, deleteMenu, setActiveView } = useApp();

  const [selectedMenu, setSelectedMenu] = useState<Menu>(menus[0] || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    mealType: 'almoco' as MealType,
    seasonOrPeriod: 'geral' as Menu['seasonOrPeriod'],
    status: 'ativo' as Menu['status'],
    directSalePrice: 65.00
  });

  const handleOpenCreate = () => {
    setEditingMenu(null);
    setFormData({
      name: '',
      description: '',
      mealType: 'almoco',
      seasonOrPeriod: 'geral',
      status: 'ativo',
      directSalePrice: 65.00
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (menu: Menu) => {
    setEditingMenu(menu);
    setFormData({
      name: menu.name,
      description: menu.description,
      mealType: menu.mealType,
      seasonOrPeriod: menu.seasonOrPeriod,
      status: menu.status,
      directSalePrice: menu.directSalePrice || 65.00
    });
    setIsModalOpen(true);
  };

  const handleSaveMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingMenu) {
      updateMenu(editingMenu.id, {
        name: formData.name,
        description: formData.description,
        mealType: formData.mealType,
        seasonOrPeriod: formData.seasonOrPeriod,
        status: formData.status,
        directSalePrice: formData.directSalePrice
      });
      if (selectedMenu?.id === editingMenu.id) {
        setSelectedMenu({ ...selectedMenu, ...formData });
      }
    } else {
      addMenu({
        name: formData.name,
        description: formData.description,
        mealType: formData.mealType,
        seasonOrPeriod: formData.seasonOrPeriod,
        status: formData.status,
        directSalePrice: formData.directSalePrice,
        items: {
          entradas: [],
          proteinas: recipes.filter(r => r.category === 'proteina').slice(0, 2).map(r => ({ recipeId: r.id, isHighlight: true, historicalPreferenceWeight: 0.5 })),
          acompanhamentos: recipes.filter(r => r.category === 'acompanhamento').slice(0, 2).map(r => ({ recipeId: r.id, isHighlight: false, historicalPreferenceWeight: 0.9 })),
          sobremesas: recipes.filter(r => r.category === 'sobremesa').slice(0, 1).map(r => ({ recipeId: r.id, isHighlight: true, historicalPreferenceWeight: 0.6 })),
          bebidas: []
        }
      });
    }
    setIsModalOpen(false);
  };

  const recipeMap = new Map(recipes.map(r => [r.id, r]));

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              CARDÁPIOS & ESTRUTURA
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Gestão Estrutural de Cardápios
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Composição modular de pratos, entradas, acompanhamentos e sobremesas com pesos de preferência
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-bold text-xs shadow-lg shadow-amber-900/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Criar Novo Cardápio</span>
        </button>
      </div>

      {/* Grid: Lista de Cardápios + Detalhes do Cardápio Selecionado */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Lista Lateral de Cardápios */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
            Cardápios Disponíveis ({menus.length})
          </h3>

          <div className="space-y-2.5">
            {menus.map((menu) => {
              const isSelected = selectedMenu?.id === menu.id;
              return (
                <div
                  key={menu.id}
                  onClick={() => setSelectedMenu(menu)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-amber-500/20 border-amber-500/50 shadow-md shadow-amber-950/40' 
                      : 'glass-panel border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white/10 text-amber-300">
                        {menu.mealType.toUpperCase()}
                      </span>
                      <h4 className="font-bold text-sm text-white mt-1">{menu.name}</h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{menu.description}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(menu);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                        title="Editar"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Excluir cardápio ${menu.name}?`)) deleteMenu(menu.id);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 text-gray-300 hover:text-red-400"
                        title="Excluir"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-gray-400">Preço Base:</span>
                    <span className="font-bold text-emerald-400">
                      R$ {(menu.directSalePrice || 65).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detalhes do Cardápio Selecionado & Estrutura de Componentes */}
        {selectedMenu && (
          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                  Estrutura Gastronômica
                </span>
                <h2 className="text-xl font-bold font-serif text-white mt-0.5">
                  {selectedMenu.name}
                </h2>
                <p className="text-xs text-gray-400">{selectedMenu.description}</p>
              </div>

              <button
                onClick={() => setActiveView('planning')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs transition-colors self-start sm:self-auto"
              >
                <Sparkles className="w-4 h-4" />
                <span>Simular neste Cardápio</span>
              </button>
            </div>

            {/* Seções por Componentes */}
            <div className="space-y-4">
              
              {/* Entradas */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>1. Entradas & Saladas ({selectedMenu.items.entradas?.length || 0})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {(selectedMenu.items.entradas || []).map((ref) => {
                    const rec = recipeMap.get(ref.recipeId);
                    if (!rec) return null;
                    return (
                      <div key={rec.id} className="p-3 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">{rec.name}</span>
                          <span className="text-[11px] text-gray-400">Custo porção: R$ {rec.totalCostPerPortion.toFixed(2)}</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-400">
                          {((ref.historicalPreferenceWeight || 0.7) * 100).toFixed(0)}% pref.
                        </span>
                      </div>
                    );
                  })}
                  {(!selectedMenu.items.entradas || selectedMenu.items.entradas.length === 0) && (
                    <p className="text-xs text-gray-500 italic py-2">Nenhuma entrada vinculada.</p>
                  )}
                </div>
              </div>

              {/* Proteínas */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>2. Proteínas Principais ({selectedMenu.items.proteinas?.length || 0})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {(selectedMenu.items.proteinas || []).map((ref) => {
                    const rec = recipeMap.get(ref.recipeId);
                    if (!rec) return null;
                    return (
                      <div key={rec.id} className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1">
                        <span className="text-xs font-bold text-white block truncate">{rec.name}</span>
                        <div className="flex justify-between text-[11px] text-gray-400">
                          <span>Custo: R$ {rec.totalCostPerPortion.toFixed(2)}</span>
                          <span className="text-amber-400 font-bold">{((ref.historicalPreferenceWeight || 0.33) * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Acompanhamentos */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>3. Acompanhamentos ({selectedMenu.items.acompanhamentos?.length || 0})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {(selectedMenu.items.acompanhamentos || []).map((ref) => {
                    const rec = recipeMap.get(ref.recipeId);
                    if (!rec) return null;
                    return (
                      <div key={rec.id} className="p-3 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">{rec.name}</span>
                          <span className="text-[11px] text-gray-400">Custo porção: R$ {rec.totalCostPerPortion.toFixed(2)}</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-400">
                          {((ref.historicalPreferenceWeight || 0.9) * 100).toFixed(0)}% adesão
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sobremesas */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>4. Sobremesas & Doces Coloniais ({selectedMenu.items.sobremesas?.length || 0})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {(selectedMenu.items.sobremesas || []).map((ref) => {
                    const rec = recipeMap.get(ref.recipeId);
                    if (!rec) return null;
                    return (
                      <div key={rec.id} className="p-3 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">{rec.name}</span>
                          <span className="text-[11px] text-gray-400">Custo porção: R$ {rec.totalCostPerPortion.toFixed(2)}</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-400">
                          {((ref.historicalPreferenceWeight || 0.65) * 100).toFixed(0)}% adesão
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* Modal Criar / Editar Cardápio */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              {editingMenu ? 'Editar Cardápio' : 'Novo Cardápio'}
            </h3>

            <form onSubmit={handleSaveMenu} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Nome do Cardápio</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Almoço Especial de Domingo na Fazenda"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Descrição</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Tipo de Refeição</label>
                  <select
                    value={formData.mealType}
                    onChange={(e) => setFormData({ ...formData, mealType: e.target.value as MealType })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="cafe">Café da Manhã</option>
                    <option value="almoco">Almoço</option>
                    <option value="jantar">Jantar</option>
                    <option value="evento">Evento</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 font-medium mb-1">Preço Venda Direta / Buffet (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.directSalePrice}
                    onChange={(e) => setFormData({ ...formData, directSalePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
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
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs"
                >
                  Salvar Cardápio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
