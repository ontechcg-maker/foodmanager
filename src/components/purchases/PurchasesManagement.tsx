import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Truck, 
  DollarSign, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Phone, 
  Mail, 
  Search, 
  ArrowRight,
  Printer,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PurchaseOrder, Supplier } from '../../types';
import { PrintableReportModal } from '../reports/PrintableReportModal';

export const PurchasesManagement: React.FC = () => {
  const { 
    purchaseOrders, 
    suppliers, 
    supplierPrices, 
    ingredients, 
    createPurchaseOrder, 
    updatePurchaseOrderStatus,
    addSupplier,
    addSupplierPrice,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'ordens' | 'comparador' | 'fornecedores'>('ordens');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);

  const [supplierForm, setSupplierForm] = useState({
    name: '',
    tradingName: '',
    phone: '',
    email: '',
    deliveryLeadTimeDays: 2,
    minOrderValue: 300,
    paymentTerms: '28 dias faturado',
    rating: 4.8
  });

  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
  const [selectedWhatsAppPO, setSelectedWhatsAppPO] = useState<PurchaseOrder | null>(null);
  const [whatsAppText, setWhatsAppText] = useState('');
  const [targetPhone, setTargetPhone] = useState('19998761122');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [selectedPrintPO, setSelectedPrintPO] = useState<PurchaseOrder | null>(null);

  const handleOpenWhatsApp = (po: PurchaseOrder) => {
    setSelectedWhatsAppPO(po);
    const itemsList = po.items.map(i => `• ${i.quantityToOrder} ${i.unit} — *${i.ingredientName}* (R$ ${i.unitPrice.toFixed(2)}/${i.unit})`).join('\n');
    const msg = `*PEDIDO DE COMPRA — FOODMANAGER AI*\n*${useApp().settings.hotelName}*\nOrdem: *#${po.code}* | Data: ${po.date}\n\nPrezado Fornecedor,\nFavor confirmar disponibilidade e entrega dos seguintes itens:\n\n${itemsList}\n\n*Valor Total Estimado: R$ ${po.totalAmount.toFixed(2)}*\n\nEndereço de Entrega: Restaurante Sabor da Terra (Hotel Fazenda Vale dos Eucaliptos)\nCondição de Pagamento: Conforme cadastro homologado.\n\nAguardamos confirmação.`;
    setWhatsAppText(msg);
    setWhatsAppModalOpen(true);
  };

  const handleSendWhatsApp = () => {
    const cleanPhone = targetPhone.replace(/\D/g, '');
    const url = `https://api.whatsapp.com/send?phone=55${cleanPhone}&text=${encodeURIComponent(whatsAppText)}`;
    window.open(url, '_blank');
    if (selectedWhatsAppPO) {
      updatePurchaseOrderStatus(selectedWhatsAppPO.id, 'enviado');
    }
    setWhatsAppModalOpen(false);
    showToast('Pedido enviado via WhatsApp e status alterado para ENVIADO!');
  };

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierForm.name.trim()) return;

    addSupplier({
      ...supplierForm,
      categories: ['carnes_aves', 'hortifruti']
    });
    setIsSupplierModalOpen(false);
  };

  // Comparador de Preços (ex: Contra-filé Serra Alimentos vs Boi Gordo)
  const priceComparisons = [
    {
      product: 'Carne Bovina (Contra-filé / Carne de Sol)',
      unit: 'kg',
      prices: [
        { supplier: 'Distribuidora Alimentos da Serra', price: 38.50, isBest: false },
        { supplier: 'Frigorífico Boi Gordo', price: 36.90, isBest: true },
        { supplier: 'Atacadão Regional', price: 39.00, isBest: false }
      ],
      aiNote: 'Frigorífico Boi Gordo oferece a menor cotação (R$ 36,90/kg), economizando R$ 1,60 por quilo com prazo de entrega de 1 dia.'
    },
    {
      product: 'Peito de Frango Resfriado (Filé)',
      unit: 'kg',
      prices: [
        { supplier: 'Distribuidora Alimentos da Serra', price: 17.80, isBest: true },
        { supplier: 'Frigorífico Boi Gordo', price: 18.90, isBest: false },
        { supplier: 'Atacadão Regional', price: 19.20, isBest: false }
      ],
      aiNote: 'Distribuidora Alimentos da Serra apresenta o menor preço histórico registrado (R$ 17,80/kg).'
    },
    {
      product: 'Queijo Coalho Artesanal',
      unit: 'kg',
      prices: [
        { supplier: 'Laticínios Fazenda Velha', price: 42.00, isBest: true },
        { supplier: 'Atacadão Regional', price: 44.50, isBest: false }
      ],
      aiNote: 'Laticínios Fazenda Velha possui entrega direta na fazenda sem custo de frete.'
    }
  ];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              COMPRAS INTELIGENTES & COTAÇÕES
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Gestão de Compras & Comparador de Preços
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            A IA busca automaticamente o menor preço entre fornecedores para gerar a ordem de compra otimizada
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSupplierModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/10 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Fornecedor</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('ordens')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'ordens' 
              ? 'border-amber-400 text-amber-300' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Ordens de Compra ({purchaseOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('comparador')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'comparador' 
              ? 'border-amber-400 text-amber-300' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Comparador de Fornecedores & IA
        </button>
        <button
          onClick={() => setActiveTab('fornecedores')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'fornecedores' 
              ? 'border-amber-400 text-amber-300' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Cadastro de Fornecedores ({suppliers.length})
        </button>
      </div>

      {/* TAB 1: ORDENS DE COMPRA */}
      {activeTab === 'ordens' && (
        <div className="space-y-4">
          {purchaseOrders.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl border-white/10 text-center space-y-3">
              <ShoppingCart className="w-10 h-10 text-gray-500 mx-auto" />
              <h3 className="font-bold text-white text-base">Nenhuma Ordem de Compra Aberta</h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                As ordens de compra são geradas automaticamente através do módulo <strong>Planejamento Inteligente</strong> ao identificar ingredientes insuficientes no estoque.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {purchaseOrders.map((po) => (
                <div key={po.id} className="glass-panel p-5 rounded-2xl border-white/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-amber-300">{po.code}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          po.status === 'recebido' ? 'bg-emerald-500/20 text-emerald-300' :
                          po.status === 'enviado' ? 'bg-blue-500/20 text-blue-300' :
                          po.status === 'aprovado' ? 'bg-amber-500/20 text-amber-300' : 'bg-gray-700 text-gray-300'
                        }`}>
                          {po.status}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400">Emissão: {po.date}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={po.status}
                        onChange={(e) => updatePurchaseOrderStatus(po.id, e.target.value as any)}
                        className="bg-black/40 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                      >
                        <option value="rascunho">Rascunho</option>
                        <option value="aprovado">Aprovado pelo Gestor</option>
                        <option value="enviado">Enviado ao Fornecedor</option>
                        <option value="recebido">Recebido no Estoque</option>
                        <option value="cancelado">Cancelado</option>
                      </select>

                      <button
                        onClick={() => handleOpenWhatsApp(po)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
                        title="Enviar Pedido via WhatsApp"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedPrintPO(po);
                          setIsPrintModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                        title="Imprimir Pedido Comercial A4"
                      >
                        <Printer className="w-4 h-4 text-amber-400" />
                      </button>
                    </div>
                  </div>

                  {/* Tabela de Itens da Ordem */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-gray-400 border-b border-white/5">
                          <th className="py-2 px-3">Ingrediente</th>
                          <th className="py-2 px-3">Qtd. Solicitada</th>
                          <th className="py-2 px-3">Fornecedor</th>
                          <th className="py-2 px-3">Preço Unit.</th>
                          <th className="py-2 px-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {po.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 px-3 font-semibold text-white">{item.ingredientName}</td>
                            <td className="py-2.5 px-3 text-amber-300 font-bold">{item.quantityToOrder} {item.unit}</td>
                            <td className="py-2.5 px-3 text-gray-300">{item.suggestedSupplierName}</td>
                            <td className="py-2.5 px-3 text-gray-400">R$ {item.unitPrice.toFixed(2)}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-white">R$ {item.totalPrice.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex justify-between items-center text-xs">
                    <span className="text-gray-400 italic">{po.notes}</span>
                    <div className="text-right">
                      <span className="text-gray-400 mr-2">Valor Total da Ordem:</span>
                      <span className="text-base font-extrabold text-emerald-400">
                        R$ {po.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: COMPARADOR DE FORNECEDORES & IA (Módulo #23) */}
      {activeTab === 'comparador' && (
        <div className="space-y-4">
          <div className="glass-panel-warm p-5 rounded-2xl border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Inteligência de Cotações FoodManager AI</span>
            </div>
            <p className="text-xs text-amber-100/90 leading-relaxed">
              O sistema compara automaticamente as tabelas de preços de todos os fornecedores homologados para cada insumo, calculando o impacto no Food Cost e no prazo de entrega da fazenda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {priceComparisons.map((comp, idx) => (
              <div key={idx} className="glass-panel p-5 rounded-2xl border-white/10 space-y-3 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Produto Cotado</span>
                  <h4 className="font-bold text-sm text-white mt-0.5">{comp.product}</h4>

                  <div className="space-y-2 mt-3 pt-3 border-t border-white/10 text-xs">
                    {comp.prices.map((p, pIdx) => (
                      <div 
                        key={pIdx} 
                        className={`p-2.5 rounded-xl border flex items-center justify-between ${
                          p.isBest 
                            ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300' 
                            : 'bg-black/30 border-white/5 text-gray-300'
                        }`}
                      >
                        <div>
                          <span className="font-medium block text-[11px] truncate max-w-[150px]">{p.supplier}</span>
                          {p.isBest && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                              🏆 Menor Preço
                            </span>
                          )}
                        </div>
                        <span className="font-extrabold text-white text-xs">
                          R$ {p.price.toFixed(2)}/{comp.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-[11px] text-amber-200/90 leading-tight mt-2">
                  <strong>Recomendação IA:</strong> {comp.aiNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FORNECEDORES */}
      {activeTab === 'fornecedores' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((sup) => (
            <div key={sup.id} className="glass-panel p-5 rounded-2xl border-white/10 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm text-white">{sup.name}</h4>
                  <span className="text-xs text-amber-400/90 font-medium">{sup.tradingName}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                  ★ {sup.rating}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-gray-300 pt-2 border-t border-white/5">
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  <span>{sup.phone}</span>
                </p>
                {sup.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span>{sup.email}</span>
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-gray-400" />
                  <span>Prazo: {sup.deliveryLeadTimeDays} dia(s) útil(eis)</span>
                </p>
                <p className="flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                  <span>Pedido Mínimo: R$ {sup.minOrderValue.toFixed(2)}</span>
                </p>
              </div>

              {sup.notes && (
                <p className="text-[11px] text-gray-400 italic pt-1">
                  "{sup.notes}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Cadastro de Fornecedor */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              Novo Fornecedor
            </h3>

            <form onSubmit={handleCreateSupplier} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Razão Social / Nome</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Frigorífico Central da Região Ltda"
                  value={supplierForm.name}
                  onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Nome Fantasia</label>
                  <input
                    type="text"
                    value={supplierForm.tradingName}
                    onChange={(e) => setSupplierForm({ ...supplierForm, tradingName: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={supplierForm.phone}
                    onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Prazo de Entrega (dias)</label>
                  <input
                    type="number"
                    min="1"
                    value={supplierForm.deliveryLeadTimeDays}
                    onChange={(e) => setSupplierForm({ ...supplierForm, deliveryLeadTimeDays: parseInt(e.target.value) || 1 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Pedido Mínimo (R$)</label>
                  <input
                    type="number"
                    value={supplierForm.minOrderValue}
                    onChange={(e) => setSupplierForm({ ...supplierForm, minOrderValue: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsSupplierModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs"
                >
                  Salvar Fornecedor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Disparo WhatsApp */}
      {whatsAppModalOpen && selectedWhatsAppPO && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-emerald-500/40 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-2.5 border-b border-emerald-500/20 pb-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-emerald-300">
                  Enviar Pedido via WhatsApp
                </h3>
                <span className="text-xs text-gray-400">Ordem #{selectedWhatsAppPO.code}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">WhatsApp do Fornecedor (com DDD):</label>
                <input
                  type="text"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  placeholder="Ex: 19998761122"
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Prévia da Mensagem Formatada:</label>
                <textarea
                  rows={8}
                  value={whatsAppText}
                  onChange={(e) => setWhatsAppText(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-3 text-white font-mono text-[11px] leading-relaxed focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setWhatsAppModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/40"
              >
                <Phone className="w-4 h-4" />
                <span>Abrir no WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Purchase Order Modal */}
      {selectedPrintPO && (
        <PrintableReportModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          reportType="purchase_order"
          settings={useApp().settings}
          data={{ purchaseOrder: selectedPrintPO }}
        />
      )}

    </div>
  );
};
