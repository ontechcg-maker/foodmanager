import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  DollarSign, 
  Clock, 
  Scale, 
  Flame, 
  Percent, 
  CheckCircle2, 
  Sparkles,
  Layers,
  ChevronRight,
  Printer
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RecipeCard, RecipeIngredient } from '../../types';
import { PrintableReportModal } from '../reports/PrintableReportModal';

export const RecipeTechnicalCards: React.FC = () => {
  const { recipes, ingredients, addRecipe, updateRecipe, deleteRecipe, setActiveView } = useApp();

  const [selectedRecipe, setSelectedRecipe] = useState<RecipeCard>(recipes[0] || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<RecipeCard | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'proteina' as RecipeCard['category'],
    portions: 1,
    prepTimeMinutes: 25,
    instructions: '',
    currentSellingPrice: 49.90,
    targetMarginPercent: 65,
    laborCost: 3.50,
    gasEnergy: 1.50,
    packaging: 0.50,
    selectedIngredients: [] as RecipeIngredient[]
  });

  const ingMap = new Map(ingredients.map(i => [i.id, i]));

  const handleOpenCreate = () => {
    setEditingRecipe(null);
    const defaultIng = ingredients[0];
    setFormData({
      name: '',
      category: 'proteina',
      portions: 1,
      prepTimeMinutes: 20,
      instructions: '',
      currentSellingPrice: 35.00,
      targetMarginPercent: 65,
      laborCost: 3.00,
      gasEnergy: 1.20,
      packaging: 0.50,
      selectedIngredients: defaultIng ? [
        {
          ingredientId: defaultIng.id,
          grossQuantity: 0.22,
          netQuantity: 0.20,
          unit: defaultIng.unit,
          unitCost: defaultIng.currentPrice,
          calculatedCost: Number((0.22 * defaultIng.currentPrice).toFixed(2))
        }
      ] : []
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (recipe: RecipeCard) => {
    setEditingRecipe(recipe);
    setFormData({
      name: recipe.name,
      category: recipe.category,
      portions: recipe.portions || 1,
      prepTimeMinutes: recipe.prepTimeMinutes || 20,
      instructions: recipe.instructions || '',
      currentSellingPrice: recipe.currentSellingPrice || 35.00,
      targetMarginPercent: recipe.targetMarginPercent || 65,
      laborCost: recipe.indirectCosts.laborCostPerPortion,
      gasEnergy: recipe.indirectCosts.gasEnergyPerPortion,
      packaging: recipe.indirectCosts.packagingPerPortion,
      selectedIngredients: [...recipe.ingredients]
    });
    setIsModalOpen(true);
  };

  const handleAddIngredientRow = () => {
    const defaultIng = ingredients[0];
    if (!defaultIng) return;
    setFormData({
      ...formData,
      selectedIngredients: [
        ...formData.selectedIngredients,
        {
          ingredientId: defaultIng.id,
          grossQuantity: 0.1,
          netQuantity: 0.1,
          unit: defaultIng.unit,
          unitCost: defaultIng.currentPrice,
          calculatedCost: Number((0.1 * defaultIng.currentPrice).toFixed(2))
        }
      ]
    });
  };

  const handleUpdateIngRow = (index: number, patch: Partial<RecipeIngredient>) => {
    const updated = [...formData.selectedIngredients];
    const current = { ...updated[index], ...patch };
    const ing = ingMap.get(current.ingredientId);
    if (ing) {
      current.unit = ing.unit;
      current.unitCost = ing.currentPrice;
      const yieldF = ing.yieldFactor || 1.0;
      if (patch.netQuantity && !patch.grossQuantity) {
        current.grossQuantity = Number((patch.netQuantity / yieldF).toFixed(3));
      }
      current.calculatedCost = Number((current.grossQuantity * current.unitCost).toFixed(2));
    }
    updated[index] = current;
    setFormData({ ...formData, selectedIngredients: updated });
  };

  const handleRemoveIngRow = (index: number) => {
    const updated = formData.selectedIngredients.filter((_, i) => i !== index);
    setFormData({ ...formData, selectedIngredients: updated });
  };

  const handleSaveRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const directCost = formData.selectedIngredients.reduce((acc, i) => acc + i.calculatedCost, 0);
    const indirectCost = formData.laborCost + formData.gasEnergy + formData.packaging + (directCost * 0.10);
    const totalCost = Number(((directCost + indirectCost) / formData.portions).toFixed(2));

    const minPrice = Number((totalCost * 1.8).toFixed(2));
    const idealPrice = Number((totalCost * 2.6).toFixed(2));
    const premiumPrice = Number((totalCost * 3.4).toFixed(2));

    const recipePayload = {
      name: formData.name,
      category: formData.category,
      portions: formData.portions,
      prepTimeMinutes: formData.prepTimeMinutes,
      instructions: formData.instructions,
      ingredients: formData.selectedIngredients,
      indirectCosts: {
        laborCostPerPortion: formData.laborCost,
        gasEnergyPerPortion: formData.gasEnergy,
        packagingPerPortion: formData.packaging,
        indirectExpensesRate: 0.10
      },
      directCostTotal: directCost,
      indirectCostTotal: indirectCost,
      totalCostPerPortion: totalCost,
      suggestedMinPrice: minPrice,
      suggestedIdealPrice: idealPrice,
      suggestedPremiumPrice: premiumPrice,
      currentSellingPrice: formData.currentSellingPrice,
      targetMarginPercent: formData.targetMarginPercent
    };

    if (editingRecipe) {
      updateRecipe(editingRecipe.id, recipePayload);
      if (selectedRecipe?.id === editingRecipe.id) {
        setSelectedRecipe({ ...selectedRecipe, ...recipePayload });
      }
    } else {
      addRecipe(recipePayload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              FICHAS TÉCNICAS & ENGENHARIA DE RECEITAS
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Fichas Técnicas, Rendimento & Custos Reais
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Cálculo de fatores de correção/limpeza, perdas de cocção, custos diretos e rateio indireto (mão de obra, gás e energia)
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-bold text-xs shadow-lg shadow-amber-900/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Ficha Técnica</span>
        </button>
      </div>

      {/* Grid: Lista de Receitas + Ficha Técnica Expandida */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Lista Lateral de Fichas */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
            Fichas Cadastradas ({recipes.length})
          </h3>

          <div className="space-y-2.5">
            {recipes.map((rec) => {
              const isSelected = selectedRecipe?.id === rec.id;
              return (
                <div
                  key={rec.id}
                  onClick={() => setSelectedRecipe(rec)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-amber-500/20 border-amber-500/50 shadow-md shadow-amber-950/40' 
                      : 'glass-panel border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-amber-300 font-bold">
                          {rec.code}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-gray-400">
                          {rec.category}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white mt-1">{rec.name}</h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(rec);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                        title="Editar"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Excluir ${rec.name}?`)) deleteRecipe(rec.id);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 text-gray-300 hover:text-red-400"
                        title="Excluir"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-gray-500 block text-[10px]">Custo Real Porção:</span>
                      <span className="font-bold text-red-300">R$ {rec.totalCostPerPortion.toFixed(2)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-500 block text-[10px]">Preço Venda:</span>
                      <span className="font-extrabold text-emerald-400">R$ {rec.currentSellingPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ficha Técnica Detalhada */}
        {selectedRecipe && (
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border-white/10 space-y-6">
            
            {/* Top Details */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-xs font-bold">
                    {selectedRecipe.code}
                  </span>
                  <span className="text-xs text-gray-400 uppercase font-semibold">
                    {selectedRecipe.category}
                  </span>
                </div>
                <h2 className="text-xl font-bold font-serif text-white mt-1">
                  {selectedRecipe.name}
                </h2>
                <div className="flex items-center gap-4 text-xs text-gray-400 mt-1">
                  <span className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    Rendimento: {selectedRecipe.portions} porção(ões)
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    Preparo: {selectedRecipe.prepTimeMinutes} min
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPrintModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10 transition-colors"
                  title="Gerar Ficha Técnica para Impressão A4"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span>Imprimir Ficha A4</span>
                </button>

                <button
                  onClick={() => setActiveView('pricing')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs transition-colors"
                >
                  Simular Preço
                </button>
              </div>
            </div>

            {/* Tabela de Ingredientes & Rendimento */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Ingredientes & Fator de Rendimento
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400">
                      <th className="py-2.5 px-3">Ingrediente</th>
                      <th className="py-2.5 px-3">Qtd. Bruta (com perda)</th>
                      <th className="py-2.5 px-3">Qtd. Líquida</th>
                      <th className="py-2.5 px-3">Custo Unit.</th>
                      <th className="py-2.5 px-3 text-right">Custo Insumo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {selectedRecipe.ingredients.map((item, idx) => {
                      const ing = ingMap.get(item.ingredientId);
                      return (
                        <tr key={idx} className="hover:bg-white/5">
                          <td className="py-3 px-3 font-semibold text-white">
                            {ing?.name || 'Ingrediente'}
                          </td>
                          <td className="py-3 px-3 text-amber-300 font-medium">
                            {item.grossQuantity} {item.unit}
                          </td>
                          <td className="py-3 px-3 text-gray-300">
                            {item.netQuantity} {item.unit}
                          </td>
                          <td className="py-3 px-3 text-gray-400">
                            R$ {item.unitCost.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-white">
                            R$ {item.calculatedCost.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Custos Diretos vs Indiretos Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Direto */}
              <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2 text-xs">
                <span className="font-bold text-amber-300 uppercase tracking-wider block">Custos Diretos</span>
                <div className="flex justify-between text-gray-300">
                  <span>Soma de Insumos:</span>
                  <span className="font-semibold text-white">R$ {selectedRecipe.directCostTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Perda/Limpeza inclusa:</span>
                  <span className="text-amber-400">~15% a 20%</span>
                </div>
              </div>

              {/* Indireto */}
              <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2 text-xs">
                <span className="font-bold text-purple-300 uppercase tracking-wider block">Custos Indiretos Rateados</span>
                <div className="flex justify-between text-gray-300">
                  <span>Mão de Obra de Cocção:</span>
                  <span className="font-semibold text-white">R$ {selectedRecipe.indirectCosts.laborCostPerPortion.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Gás & Energia:</span>
                  <span className="font-semibold text-white">R$ {selectedRecipe.indirectCosts.gasEnergyPerPortion.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Embalagem / Despesas:</span>
                  <span className="font-semibold text-white">R$ {selectedRecipe.indirectCosts.packagingPerPortion.toFixed(2)}</span>
                </div>
              </div>

            </div>

            {/* Totalizador & Sugestão de Preços */}
            <div className="p-5 rounded-2xl bg-forest-950/40 border border-emerald-500/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-800/60 pb-3">
                <div>
                  <span className="text-[11px] text-emerald-300 font-bold uppercase tracking-wider">Custo Real Total (Direto + Indireto)</span>
                  <p className="text-2xl font-extrabold text-white">
                    R$ {selectedRecipe.totalCostPerPortion.toFixed(2)} <span className="text-xs text-gray-400 font-normal">/ porção</span>
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-gray-400 block">Preço de Venda Praticado</span>
                  <p className="text-2xl font-extrabold text-emerald-400">
                    R$ {selectedRecipe.currentSellingPrice.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-[10px] text-gray-400 block">Preço Mínimo (45% mg)</span>
                  <span className="font-bold text-amber-300">R$ {selectedRecipe.suggestedMinPrice.toFixed(2)}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-emerald-500/30">
                  <span className="text-[10px] text-emerald-300 block">Preço Recomendado (62% mg)</span>
                  <span className="font-extrabold text-emerald-400">R$ {selectedRecipe.suggestedIdealPrice.toFixed(2)}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-purple-500/30">
                  <span className="text-[10px] text-purple-300 block">Preço Premium (75% mg)</span>
                  <span className="font-bold text-purple-400">R$ {selectedRecipe.suggestedPremiumPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {selectedRecipe.instructions && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-300 space-y-1">
                <span className="font-bold text-white block">Instruções de Pré-Preparo e Cocção:</span>
                <p className="leading-relaxed">{selectedRecipe.instructions}</p>
              </div>
            )}

          </div>
        )}

      </div>

      {/* Modal Criar / Editar Ficha Técnica */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              {editingRecipe ? 'Editar Ficha Técnica' : 'Nova Ficha Técnica'}
            </h3>

            <form onSubmit={handleSaveRecipe} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-gray-300 font-medium mb-1">Nome do Prato / Receita</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Frango Grelhado com Ervas da Fazenda"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 font-medium mb-1">Categoria</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as RecipeCard['category'] })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="tira_gosto_porcao">Tira-Gosto / Porção de Bar</option>
                    <option value="proteina">Proteína</option>
                    <option value="acompanhamento">Acompanhamento</option>
                    <option value="entrada">Entrada / Salada</option>
                    <option value="sobremesa">Sobremesa</option>
                    <option value="bebida">Bebida</option>
                    <option value="cafe_item">Item Café</option>
                  </select>
                </div>
              </div>

              {/* Sub-Ingredientes */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300 uppercase tracking-wider">Ingredientes da Receita</span>
                  <button
                    type="button"
                    onClick={handleAddIngredientRow}
                    className="flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-200"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Ingrediente
                  </button>
                </div>

                {formData.selectedIngredients.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center pt-1 border-t border-white/5">
                    <div className="col-span-5">
                      <select
                        value={row.ingredientId}
                        onChange={(e) => handleUpdateIngRow(idx, { ingredientId: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs"
                      >
                        {ingredients.map(i => (
                          <option key={i.id} value={i.id}>{i.name} (R$ {i.currentPrice}/{i.unit})</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-3">
                      <input
                        type="number"
                        step="0.001"
                        placeholder="Qtd Líquida"
                        value={row.netQuantity}
                        onChange={(e) => handleUpdateIngRow(idx, { netQuantity: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs"
                      />
                    </div>

                    <div className="col-span-3 text-right">
                      <span className="text-gray-300 font-bold">R$ {row.calculatedCost.toFixed(2)}</span>
                    </div>

                    <div className="col-span-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveIngRow(idx)}
                        className="text-red-400 hover:text-red-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Custos Indiretos */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Mão de Obra / porção (R$)</label>
                  <input
                    type="number"
                    step="0.10"
                    value={formData.laborCost}
                    onChange={(e) => setFormData({ ...formData, laborCost: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Gás / Energia (R$)</label>
                  <input
                    type="number"
                    step="0.10"
                    value={formData.gasEnergy}
                    onChange={(e) => setFormData({ ...formData, gasEnergy: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Preço Venda Praticado (R$)</label>
                  <input
                    type="number"
                    step="0.10"
                    value={formData.currentSellingPrice}
                    onChange={(e) => setFormData({ ...formData, currentSellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-bold text-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Instruções de Preparo</label>
                <textarea
                  rows={2}
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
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
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs"
                >
                  Salvar Ficha Técnica
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Report Modal */}
      {selectedRecipe && (
        <PrintableReportModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          reportType="recipe_card"
          settings={useApp().settings}
          data={{ recipe: selectedRecipe }}
        />
      )}

    </div>
  );
};
