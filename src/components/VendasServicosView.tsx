import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  Briefcase,
  Search,
  Plus,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Edit2,
  Trash2,
  X,
  User,
  Filter,
  CreditCard,
  FileText
} from 'lucide-react';
import { SaleServiceItem } from '../types';
import {
  getStoredVendasServicos,
  upsertSaleService,
  deleteSaleService
} from '../lib/vendasServicosStorage';
import { getStoredClientes } from '../lib/clientesStorage';

interface VendasServicosViewProps {
  onShowToast?: (msg: string, type: 'success' | 'info' | 'error') => void;
  onNavigateToCobrancas?: () => void;
  onNavigateToCobrança?: () => void;
}

export const VendasServicosView: React.FC<VendasServicosViewProps> = ({
  onShowToast,
  onNavigateToCobrancas,
  onNavigateToCobrança
}) => {
  const [items, setItems] = useState<SaleServiceItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Form / Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SaleServiceItem['category']>('servico');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00');
  const [value, setValue] = useState('0');
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<SaleServiceItem['paymentMethod']>('pix');
  const [status, setStatus] = useState<SaleServiceItem['status']>('pendente');
  const [notes, setNotes] = useState('');

  const registeredClients = useMemo(() => getStoredClientes(), []);

  useEffect(() => {
    setItems(getStoredVendasServicos());
  }, []);

  const refreshList = () => {
    setItems(getStoredVendasServicos());
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.clientName.toLowerCase().includes(search.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(search.toLowerCase()));
      const matchCat = categoryFilter === 'todos' || item.category === categoryFilter;
      const matchStatus = statusFilter === 'todos' || item.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [items, search, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const totalCount = items.length;
    const totalFaturado = items
      .filter((i) => i.status === 'concluido')
      .reduce((acc, i) => acc + (i.value || 0), 0);
    const totalPendente = items
      .filter((i) => i.status === 'pendente' || i.status === 'em_andamento')
      .reduce((acc, i) => acc + (i.value || 0), 0);
    return { totalCount, totalFaturado, totalPendente };
  }, [items]);

  const handleOpenNew = () => {
    setEditingId(null);
    setSelectedClientId('');
    setClientName('');
    setDescription('');
    setCategory('servico');
    setDate(new Date().toISOString().split('T')[0]);
    setTime('10:00');
    setValue('0');
    setQuantity(1);
    setPaymentMethod('pix');
    setStatus('pendente');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SaleServiceItem) => {
    setEditingId(item.id);
    setSelectedClientId(item.clientId || '');
    setClientName(item.clientName);
    setDescription(item.description);
    setCategory(item.category);
    setDate(item.date);
    setTime(item.time || '10:00');
    setValue(String(item.value));
    setQuantity(item.quantity || 1);
    setPaymentMethod(item.paymentMethod);
    setStatus(item.status);
    setNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleClientSelectChange = (cliId: string) => {
    setSelectedClientId(cliId);
    const found = registeredClients.find((c) => c.id === cliId);
    if (found) {
      setClientName(found.name);
      if (found.defaultPrice && found.defaultPrice > 0) {
        setValue(String(found.defaultPrice));
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const parsedVal = parseFloat(value.replace(/[^0-9,.]/g, '').replace(',', '.')) || 0;

    upsertSaleService({
      id: editingId || undefined,
      clientId: selectedClientId || undefined,
      clientName: clientName.trim() || 'Cliente Avulso',
      description: description.trim(),
      category,
      date,
      time,
      value: parsedVal,
      quantity: Number(quantity) || 1,
      paymentMethod,
      status,
      notes: notes.trim()
    });

    refreshList();
    setIsModalOpen(false);
    if (onShowToast) {
      onShowToast(
        editingId ? 'Registro de venda/serviço atualizado!' : 'Venda/Serviço cadastrado com sucesso!',
        'success'
      );
    }
  };

  const handleDelete = (id: string, desc: string) => {
    if (window.confirm(`Excluir o registro "${desc}"?`)) {
      deleteSaleService(id);
      refreshList();
      if (onShowToast) {
        onShowToast('Registro removido com sucesso.', 'info');
      }
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              Operações Comerciais
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Vendas & Prestação de Serviços
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Registre atendimentos, vendas de produtos e serviços executados. Vincule a clientes cadastrados e acompanhe faturamento.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onNavigateToCobrancas && (
              <button
                type="button"
                onClick={onNavigateToCobrancas}
                className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-xs sm:text-sm border border-white/20 transition cursor-pointer"
              >
                Ver Cobranças
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenNew}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Registro</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Total de Vendas / Serviços</span>
            <span className="text-xl font-extrabold text-white">{stats.totalCount}</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Total Recebido (Concluídos)</span>
            <span className="text-xl font-extrabold text-emerald-400">
              R$ {stats.totalFaturado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">A Receber / Em Aberto</span>
            <span className="text-xl font-extrabold text-amber-400">
              R$ {stats.totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por serviço, produto, cliente..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {['todos', 'servico', 'venda', 'mensalidade', 'consultoria'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategoryFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition shrink-0 cursor-pointer ${
                categoryFilter === c
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {c === 'todos' ? 'Todas Categorias' : c}
            </button>
          ))}
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            Nenhuma venda ou serviço registrado com os filtros aplicados.
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    {item.description}
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {item.category}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      item.status === 'concluido'
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                        : item.status === 'em_andamento'
                        ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'
                        : item.status === 'pendente'
                        ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                        : 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {item.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                    <User className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{item.clientName}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.date}</span>
                  </span>
                  {item.time && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.time}</span>
                    </span>
                  )}
                  <span className="flex items-center gap-1 font-mono uppercase text-[11px] bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                    <CreditCard className="w-3 h-3 text-slate-500" />
                    <span>{item.paymentMethod.replace('_', ' ')}</span>
                  </span>
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                    {item.notes}
                  </p>
                )}
              </div>

              {/* Price & Actions */}
              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Valor Total</span>
                  <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
                    R$ {item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
                    title="Editar informações ou acréscimos"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.description)}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition"
                    title="Excluir registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingId ? 'Editar Venda / Serviço' : 'Cadastrar Venda ou Serviço'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3.5 overflow-y-auto">
              {/* Client Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Cliente Vinculado:
                </label>
                {registeredClients.length > 0 && (
                  <select
                    value={selectedClientId}
                    onChange={(e) => handleClientSelectChange(e.target.value)}
                    className="w-full mb-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="">Selecione um cliente já cadastrado (ou digite abaixo)</option>
                    {registeredClients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.phone ? `(${c.phone})` : ''}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Nome do cliente (caso não esteja cadastrado)"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Descrição do Serviço / Produto: *
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Manutenção Elétrica / Entrega de Produto"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Categoria:
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="servico">Prestação de Serviço</option>
                    <option value="venda">Venda de Produto</option>
                    <option value="mensalidade">Mensalidade / Contrato</option>
                    <option value="consultoria">Consultoria / Assessoria</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Forma de Pagamento:
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="pix">PIX</option>
                    <option value="boleto">Boleto Bancário</option>
                    <option value="cartao_credito">Cartão de Crédito</option>
                    <option value="cartao_debito">Cartão de Débito</option>
                    <option value="dinheiro">Dinheiro</option>
                    <option value="a_prazo">A Prazo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Valor (R$): *
                  </label>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Ex: 500,00"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Data:
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Horário:
                  </label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Status de Execução / Pagamento:
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="pendente">Pendente (A Executar / A Receber)</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="concluido">Concluído & Pago</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Anotações & Detalhes Adicionais:
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informações técnicas, garantia, número de pedido..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition"
                >
                  {editingId ? 'Salvar Alterações' : 'Cadastrar Registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
