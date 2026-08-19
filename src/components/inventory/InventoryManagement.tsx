import React, { useState } from 'react';
import { 
  Boxes, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  TrendingDown, 
  SlidersHorizontal,
  Edit3,
  Trash2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Ingredient, IngredientCategory, UnitOfMeasure } from '../../types';

export const InventoryManagement: React.FC = () => {
  const { 
    ingredients, 
    inventoryMovements, 
    addIngredient, 
    updateIngredient, 
    deleteIngredient, 
    adjustStock,
    suppliers 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedIng, setSelectedIng] = useState<Ingredient | null>(null);

  // Form State Novo Ingrediente
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: 'carnes_aves' as IngredientCategory,
    unit: 'kg' as UnitOfMeasure,
    currentStock: 10,
    minStock: 5,
    safetyStock: 3,
    maxStock: 50,
    currentPrice: 20.00,
    yieldFactor: 0.90,
    expirationDate: '2026-09-30',
    defaultSupplierId: suppliers[0]?.id || ''
  });

  // Form State Ajuste
  const [adjustData, setAdjustData] = useState({
    quantity: 1,
    type: 'entrada' as 'entrada' | 'saida_producao' | 'perda' | 'desperdicio' | 'ajuste',
    reason: 'Entrada de mercadoria'
  });

  const filteredIngredients = ingredients.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'todos' || i.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleOpenCreate = () => {
    setSelectedIng(null);
    setFormData({
      code: `ING-${String(ingredients.length + 1).padStart(2, '0')}`,
      name: '',
      category: 'carnes_aves',
      unit: 'kg',
      currentStock: 10,
      minStock: 5,
      safetyStock: 3,
      maxStock: 50,
      currentPrice: 25.00,
      yieldFactor: 0.90,
      expirationDate: '2026-09-30',
      defaultSupplierId: suppliers[0]?.id || ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ing: Ingredient) => {
    setSelectedIng(ing);
    setFormData({
      code: ing.code,
      name: ing.name,
      category: ing.category,
      unit: ing.unit,
      currentStock: ing.currentStock,
      minStock: ing.minStock,
      safetyStock: ing.safetyStock,
      maxStock: ing.maxStock,
      currentPrice: ing.currentPrice,
      yieldFactor: ing.yieldFactor,
      expirationDate: ing.expirationDate || '2026-09-30',
      defaultSupplierId: ing.defaultSupplierId || ''
    });
    setIsModalOpen(true);
  };

  const handleOpenAdjust = (ing: Ingredient) => {
    setSelectedIng(ing);
    setAdjustData({
      quantity: 1,
      type: 'entrada',
      reason: 'Entrada de compra'
    });
    setIsAdjustModalOpen(true);
  };

  const handleSaveIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (selectedIng) {
      updateIngredient(selectedIng.id, formData);
    } else {
      addIngredient({
        ...formData,
        avgPrice: formData.currentPrice
      });
    }
    setIsModalOpen(false);
  };

  const handleSaveAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIng) return;

    adjustStock(selectedIng.id, adjustData.quantity, adjustData.type, adjustData.reason);
    setIsAdjustModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              ESTOQUE & RASTREABILIDADE
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Controle de Estoque & Movimentações
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Saldos em tempo real, ponto de pedido, estoque de segurança e histórico de auditoria
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-bold text-xs shadow-lg shadow-amber-900/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Ingrediente</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 glass-panel p-3.5 rounded-2xl border-white/10">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input 
            type="text"
            placeholder="Buscar por código ou nome do insumo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="todos">Todas as Categorias</option>
            <option value="carnes_aves">Carnes & Aves</option>
            <option value="peixes_frutos_mar">Peixes & Frutos do Mar</option>
            <option value="hortifruti">Hortifruti</option>
            <option value="laticinios_frios">Laticínios & Frios</option>
            <option value="graos_cereais">Grãos & Cereais</option>
            <option value="padaria_confeitaria">Padaria</option>
            <option value="bebidas">Bebidas</option>
          </select>
        </div>
      </div>

      {/* Tabela de Estoque */}
      <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
                <th className="py-2.5 px-3">Código</th>
                <th className="py-2.5 px-3">Ingrediente</th>
                <th className="py-2.5 px-3">Categoria</th>
                <th className="py-2.5 px-3">Estoque Atual</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Preço Atual</th>
                <th className="py-2.5 px-3">Rendimento</th>
                <th className="py-2.5 px-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredIngredients.map((ing) => {
                const isCritical = ing.currentStock <= ing.minStock;
                const isWarning = ing.currentStock <= ing.safetyStock;

                return (
                  <tr key={ing.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 font-mono text-amber-300/90 font-bold">{ing.code}</td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-white block">{ing.name}</span>
                      <span className="text-[10px] text-gray-400">Mín: {ing.minStock} {ing.unit} • Seg: {ing.safetyStock} {ing.unit}</span>
                    </td>
                    <td className="py-3 px-3 text-gray-300 capitalize">
                      {ing.category.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-sm text-white">
                      {ing.currentStock} <span className="text-xs font-normal text-gray-400">{ing.unit}</span>
                    </td>
                    <td className="py-3 px-3">
                      {isCritical ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-bold text-[10px] border border-red-500/40">
                          🔴 Crítico
                        </span>
                      ) : isWarning ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/40">
                          🟡 Atenção
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] border border-emerald-500/40">
                          🟢 Seguro
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-semibold text-gray-200">
                      R$ {ing.currentPrice.toFixed(2)} <span className="text-[10px] text-gray-500">/{ing.unit}</span>
                    </td>
                    <td className="py-3 px-3 text-gray-300">
                      {(ing.yieldFactor * 100).toFixed(0)}%
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenAdjust(ing)}
                          className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-bold border border-amber-500/40 transition-colors"
                        >
                          Ajustar
                        </button>
                        <button
                          onClick={() => handleOpenEdit(ing)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                          title="Editar"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Excluir ${ing.name}?`)) deleteIngredient(ing.id);
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 text-gray-300 hover:text-red-400"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Histórico Recente de Movimentações */}
      <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-3">
        <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Últimas Movimentações de Estoque & Produção</span>
        </h3>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {inventoryMovements.slice(0, 8).map((mov) => {
            const isEntry = mov.type === 'entrada';
            return (
              <div key={mov.id} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded-lg ${isEntry ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                    {isEntry ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <span className="font-bold text-white block">{mov.ingredientName}</span>
                    <span className="text-[11px] text-gray-400">
                      {mov.date} • {mov.reason} • por {mov.userName}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`font-bold block ${isEntry ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {isEntry ? '+' : '-'}{mov.quantity} {mov.unit}
                  </span>
                  <span className="text-[10px] text-gray-500">R$ {mov.totalValue.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Cadastro / Edição de Ingrediente */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              {selectedIng ? 'Editar Ingrediente' : 'Novo Ingrediente'}
            </h3>

            <form onSubmit={handleSaveIngredient} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Código</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-300 font-medium mb-1">Nome do Ingrediente</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Queijo Minas Padrão"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Categoria</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as IngredientCategory })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="carnes_aves">Carnes & Aves</option>
                    <option value="peixes_frutos_mar">Peixes & Frutos do Mar</option>
                    <option value="hortifruti">Hortifruti</option>
                    <option value="laticinios_frios">Laticínios & Frios</option>
                    <option value="graos_cereais">Grãos & Cereais</option>
                    <option value="padaria_confeitaria">Padaria</option>
                    <option value="bebidas">Bebidas</option>
                    <option value="temperos_molhos">Temperos & Molhos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 font-medium mb-1">Unidade</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value as UnitOfMeasure })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="kg">Quilograma (kg)</option>
                    <option value="g">Grama (g)</option>
                    <option value="l">Litro (l)</option>
                    <option value="ml">Mililitro (ml)</option>
                    <option value="un">Unidade (un)</option>
                    <option value="dz">Dúzia (dz)</option>
                    <option value="cx">Caixa (cx)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Estoque Atual</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.currentStock}
                    onChange={(e) => setFormData({ ...formData, currentStock: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Estoque Mínimo</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Preço Unit. (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.currentPrice}
                    onChange={(e) => setFormData({ ...formData, currentPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Fator de Rendimento (ex: 0.85 = 85%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    max="1.0"
                    value={formData.yieldFactor}
                    onChange={(e) => setFormData({ ...formData, yieldFactor: parseFloat(e.target.value) || 1.0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Validade</label>
                  <input
                    type="date"
                    value={formData.expirationDate}
                    onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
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
                  Salvar Ingrediente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajuste Rápido */}
      {isAdjustModalOpen && selectedIng && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              Ajuste de Estoque: {selectedIng.name}
            </h3>

            <form onSubmit={handleSaveAdjust} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Tipo de Movimentação</label>
                <select
                  value={adjustData.type}
                  onChange={(e) => setAdjustData({ ...adjustData, type: e.target.value as any })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  <option value="entrada">➕ Entrada de Compra</option>
                  <option value="saida_producao">➖ Saída para Cozinha / Produção</option>
                  <option value="perda">⚠️ Perda / Avaria</option>
                  <option value="desperdicio">🗑️ Desperdício / Vencimento</option>
                  <option value="ajuste">🔄 Ajuste de Inventário Físico</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Quantidade ({selectedIng.unit})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={adjustData.quantity}
                  onChange={(e) => setAdjustData({ ...adjustData, quantity: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Motivo / Nota Fiscal / Observação</label>
                <input
                  type="text"
                  required
                  value={adjustData.reason}
                  onChange={(e) => setAdjustData({ ...adjustData, reason: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs"
                >
                  Confirmar Movimentação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
