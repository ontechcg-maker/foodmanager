import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Calendar, 
  Bed, 
  UserCheck, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Guest, GuestType } from '../../types';

export const GuestsReservations: React.FC = () => {
  const { guests, addGuest, updateGuest, deleteGuest, totalGuestsToday, syncPMSData } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    adultsCount: 2,
    childrenCount: 0,
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    roomNumber: 'Chalé 01',
    guestType: 'familia' as GuestType,
    notes: '',
    dietaryRestrictions: ''
  });

  const filteredGuests = guests.filter(g => {
    const matchesSearch = g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          g.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'todos' || g.guestType === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleOpenCreate = () => {
    setEditingGuest(null);
    setFormData({
      name: '',
      adultsCount: 2,
      childrenCount: 0,
      checkIn: new Date().toISOString().split('T')[0],
      checkOut: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      roomNumber: 'Chalé ' + (guests.length + 1),
      guestType: 'familia',
      notes: '',
      dietaryRestrictions: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (guest: Guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name,
      adultsCount: guest.adultsCount,
      childrenCount: guest.childrenCount,
      checkIn: guest.checkIn,
      checkOut: guest.checkOut,
      roomNumber: guest.roomNumber,
      guestType: guest.guestType,
      notes: guest.notes || '',
      dietaryRestrictions: (guest.dietaryRestrictions || []).join(', ')
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const dietaryArr = formData.dietaryRestrictions
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    if (editingGuest) {
      updateGuest(editingGuest.id, {
        name: formData.name,
        adultsCount: formData.adultsCount,
        childrenCount: formData.childrenCount,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        roomNumber: formData.roomNumber,
        guestType: formData.guestType,
        notes: formData.notes,
        dietaryRestrictions: dietaryArr
      });
    } else {
      addGuest({
        name: formData.name,
        adultsCount: formData.adultsCount,
        childrenCount: formData.childrenCount,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        roomNumber: formData.roomNumber,
        guestType: formData.guestType,
        notes: formData.notes,
        dietaryRestrictions: dietaryArr,
        status: 'hospedado'
      });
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
              MÓDULO DE HÓSPEDES & RESERVAS
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
            Gestão de Ocupação e Hóspedes
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            A base primária para todas as previsões automáticas de café, almoço, compras e estoque
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={syncPMSData}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 font-bold text-xs transition-all active:scale-95"
            title="Importar reservas diretamente do PMS"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Sincronizar PMS</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-gray-950 font-bold text-xs shadow-lg shadow-amber-900/30 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Hóspede</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 uppercase font-semibold">Total de Hóspedes Ativos</span>
            <p className="text-2xl font-extrabold text-white mt-1">{totalGuestsToday} pax</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 uppercase font-semibold">Grupos & Famílias</span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">{guests.length} cadastros</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Bed className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-gray-900/80 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 uppercase font-semibold">Integração PMS</span>
            <p className="text-xs font-medium text-amber-300 mt-1">Sincronização Ativa</p>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 glass-panel p-3.5 rounded-2xl border-white/10">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input 
            type="text"
            placeholder="Buscar por nome ou acomodação..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="todos">Todos os Tipos</option>
            <option value="individual">Individual / Casal</option>
            <option value="familia">Família</option>
            <option value="grupo">Grupo / Excursão</option>
            <option value="evento">Evento Corporativo</option>
          </select>
        </div>
      </div>

      {/* Guests Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGuests.map((guest) => (
          <div key={guest.id} className="glass-panel p-5 rounded-2xl border-white/10 hover:border-amber-500/30 transition-all space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white/10 text-amber-300">
                  {guest.guestType}
                </span>
                <h3 className="font-bold text-sm text-white mt-1">{guest.name}</h3>
                <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                  <Bed className="w-3.5 h-3.5 text-amber-400" />
                  <span>{guest.roomNumber}</span>
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(guest)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
                  title="Editar"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Remover ${guest.name}?`)) deleteGuest(guest.id);
                  }}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 text-gray-300 hover:text-red-400 transition-colors"
                  title="Excluir"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-black/30 p-2.5 rounded-xl border border-white/5">
              <div>
                <span className="text-gray-500 block text-[10px]">Pessoas:</span>
                <span className="font-bold text-white">
                  {guest.adultsCount} Adultos {guest.childrenCount > 0 && `• ${guest.childrenCount} Crianças`}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block text-[10px]">Total Pax:</span>
                <span className="font-extrabold text-amber-400 text-sm">
                  {guest.adultsCount + guest.childrenCount}
                </span>
              </div>
              <div className="col-span-2 pt-1 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400">
                <span>Entrada: {guest.checkIn}</span>
                <span>Saída: {guest.checkOut}</span>
              </div>
            </div>

            {guest.dietaryRestrictions && guest.dietaryRestrictions.length > 0 && (
              <div className="p-2 rounded-lg bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-200">
                <strong>Restrição Alimentar:</strong> {guest.dietaryRestrictions.join(', ')}
              </div>
            )}

            {guest.notes && (
              <p className="text-[11px] text-gray-400 italic">
                "{guest.notes}"
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Modal Cadastro / Edição */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif font-bold text-lg text-amber-200">
              {editingGuest ? 'Editar Hóspede / Reserva' : 'Novo Hóspede / Reserva'}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Nome do Responsável / Grupo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Família Souza ou Grupo Empresa X"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Adultos</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.adultsCount}
                    onChange={(e) => setFormData({ ...formData, adultsCount: parseInt(e.target.value) || 1 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Crianças</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.childrenCount}
                    onChange={(e) => setFormData({ ...formData, childrenCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Check-in</label>
                  <input
                    type="date"
                    value={formData.checkIn}
                    onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Check-out</label>
                  <input
                    type="date"
                    value={formData.checkOut}
                    onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Acomodação / Quarto</label>
                  <input
                    type="text"
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Perfil</label>
                  <select
                    value={formData.guestType}
                    onChange={(e) => setFormData({ ...formData, guestType: e.target.value as GuestType })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="familia">Família</option>
                    <option value="individual">Individual / Casal</option>
                    <option value="grupo">Grupo / Excursão</option>
                    <option value="evento">Evento Corporativo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Restrições Alimentares (separadas por vírgula)</label>
                <input
                  type="text"
                  placeholder="Ex: sem glúten, intolerância a lactose"
                  value={formData.dietaryRestrictions}
                  onChange={(e) => setFormData({ ...formData, dietaryRestrictions: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Observações</label>
                <textarea
                  rows={2}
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
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs"
                >
                  Salvar Hóspede
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
