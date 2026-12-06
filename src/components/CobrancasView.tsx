import React, { useState, useMemo, useEffect } from 'react';
import {
  CreditCard,
  DollarSign,
  Search,
  Plus,
  Calendar,
  Clock,
  Bell,
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  Edit2,
  Trash2,
  X,
  User,
  ArrowUpRight,
  Filter,
  Sparkles
} from 'lucide-react';
import { BillingItem, Appointment } from '../types';
import {
  getStoredCobrancas,
  upsertBilling,
  deleteBilling,
  saveStoredCobrancas
} from '../lib/cobrancasStorage';
import { getStoredClientes } from '../lib/clientesStorage';

interface CobrancasViewProps {
  onAddAppointmentAsAlarm?: (appt: Partial<Appointment>) => void;
  onSyncAlarmWithCalendar?: (appt: any) => void;
  onShowToast?: (msg: string, type: 'success' | 'info' | 'error') => void;
}

export const CobrancasView: React.FC<CobrancasViewProps> = ({
  onAddAppointmentAsAlarm,
  onSyncAlarmWithCalendar,
  onShowToast
}) => {
  const [cobrancas, setCobrancas] = useState<BillingItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'pendente' | 'pago' | 'atrasado'>('todos');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('0');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [status, setStatus] = useState<BillingItem['status']>('pendente');
  const [notes, setNotes] = useState('');

  const registeredClients = useMemo(() => getStoredClientes(), []);

  useEffect(() => {
    setCobrancas(getStoredCobrancas());
  }, []);

  const refreshList = () => {
    setCobrancas(getStoredCobrancas());
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const processedList = useMemo(() => {
    return cobrancas.map((item) => {
      // Auto-detect overdue if dueDate is before today and status is pendente
      if (item.status === 'pendente' && item.dueDate < todayStr) {
        return { ...item, status: 'atrasado' as const };
      }
      return item;
    });
  }, [cobrancas, todayStr]);

  const filteredCobrancas = useMemo(() => {
    return processedList.filter((item) => {
      const matchSearch =
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.clientName.toLowerCase().includes(search.toLowerCase()) ||
        (item.clientPhone && item.clientPhone.includes(search));
      const matchStatus = statusFilter === 'todos' || item.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [processedList, search, statusFilter]);

  const stats = useMemo(() => {
    const totalPendente = processedList
      .filter((c) => c.status === 'pendente')
      .reduce((acc, c) => acc + (c.value || 0), 0);
    const totalPago = processedList
      .filter((c) => c.status === 'pago')
      .reduce((acc, c) => acc + (c.value || 0), 0);
    const totalAtrasado = processedList
      .filter((c) => c.status === 'atrasado')
      .reduce((acc, c) => acc + (c.value || 0), 0);
    return { totalPendente, totalPago, totalAtrasado };
  }, [processedList]);

  const handleOpenNew = () => {
    setEditingId(null);
    setClientName('');
    setClientPhone('');
    setDescription('');
    setValue('0');
    setDueDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('pix');
    setStatus('pendente');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: BillingItem) => {
    setEditingId(item.id);
    setClientName(item.clientName);
    setClientPhone(item.clientPhone || '');
    setDescription(item.description);
    setValue(String(item.value));
    setDueDate(item.dueDate);
    setPaymentMethod(item.paymentMethod || 'pix');
    setStatus(item.status);
    setNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleClientSelect = (clientId: string) => {
    const found = registeredClients.find((c) => c.id === clientId);
    if (found) {
      setClientName(found.name);
      setClientPhone(found.phone || '');
      if (found.defaultPrice && found.defaultPrice > 0) {
        setValue(String(found.defaultPrice));
      }
      if (found.dueDay) {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(found.dueDay).padStart(2, '0');
        setDueDate(`${year}-${month}-${day}`);
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const parsedVal = parseFloat(value.replace(/[^0-9,.]/g, '').replace(',', '.')) || 0;

    upsertBilling({
      id: editingId || undefined,
      clientName: clientName.trim() || 'Cliente Geral',
      clientPhone: clientPhone.trim(),
      description: description.trim(),
      value: parsedVal,
      dueDate,
      paymentMethod,
      status,
      notes: notes.trim()
    });

    refreshList();
    setIsModalOpen(false);
    if (onShowToast) {
      onShowToast(editingId ? 'Cobrança atualizada com sucesso!' : 'Cobrança cadastrada com sucesso!', 'success');
    }
  };

  const handleToggleStatus = (item: BillingItem) => {
    const newStatus = item.status === 'pago' ? 'pendente' : 'pago';
    upsertBilling({ ...item, status: newStatus });
    refreshList();
    if (onShowToast) {
      onShowToast(newStatus === 'pago' ? 'Cobrança marcada como PAGA!' : 'Cobrança marcada como pendente.', 'info');
    }
  };

  const handleSyncWithAgendaAlarm = (item: BillingItem) => {
    const syncFn = onAddAppointmentAsAlarm || onSyncAlarmWithCalendar;
    if (!syncFn) return;

    const formattedVal = `R$ ${item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    const title = `💰 Cobrança: ${item.clientName} (${formattedVal})`;
    const notesContent = `Cobrança referente a: ${item.description}\nValor: ${formattedVal}\nVencimento: ${item.dueDate}\nForma: ${item.paymentMethod || 'PIX'}\n[Sincronizado automaticamente da aba Cobranças - Agenda HP]`;

    syncFn({
      title,
      date: item.dueDate,
      time: '08:00', // Automatic 08:00 alarm notification
      notes: notesContent,
      category: 'trabalho',
      status: 'pending',
      alarmEnabled: true,
      persistentNotification: true
    });

    // Mark billing as alarmSynced
    const updatedList = cobrancas.map((c) => (c.id === item.id ? { ...c, alarmSynced: true } : c));
    setCobrancas(updatedList);
    saveStoredCobrancas(updatedList);

    if (onShowToast) {
      onShowToast(`⏰ Lembrete com alarme sonoro às 08:00 programado para ${item.dueDate}!`, 'success');
    }
  };

  const handleSendWhatsApp = (item: BillingItem) => {
    const phone = item.clientPhone?.replace(/\D/g, '') || '';
    if (!phone) {
      alert('Por favor, informe o telefone/WhatsApp do cliente nesta cobrança.');
      return;
    }
    const fullPhone = phone.length <= 11 ? `55${phone}` : phone;
    const formattedVal = `R$ ${item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    const msg = encodeURIComponent(
      `Olá ${item.clientName}, tudo bem? Segue o lembrete de cobrança referente a *${item.description}* no valor de *${formattedVal}*, com vencimento em *${item.dueDate}*. Qualquer dúvida estamos à disposição!`
    );
    window.open(`https://wa.me/${fullPhone}?text=${msg}`, '_blank');
  };

  const handleDelete = (id: string, desc: string) => {
    if (window.confirm(`Excluir a cobrança "${desc}"?`)) {
      deleteBilling(id);
      refreshList();
      if (onShowToast) {
        onShowToast('Cobrança excluída.', 'info');
      }
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30">
              Gestão Financeira & Vencimentos
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Central de Cobranças
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Acompanhe recebíveis de vendas e serviços, dispare mensagens de cobrança no WhatsApp e <strong>sincronize alertas com alarme sonoro na sua agenda</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Cobrança</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Total a Receber (Em Aberto)</span>
            <span className="text-xl font-extrabold text-amber-300">
              R$ {stats.totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Total Recebido (Pago)</span>
            <span className="text-xl font-extrabold text-emerald-400">
              R$ {stats.totalPago.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Vencidos / Atrasados</span>
            <span className="text-xl font-extrabold text-rose-400">
              R$ {stats.totalAtrasado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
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
            placeholder="Buscar cobrança por cliente ou serviço..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'todos', label: 'Todas' },
            { id: 'pendente', label: 'A Vencer' },
            { id: 'atrasado', label: 'Atrasadas' },
            { id: 'pago', label: 'Pagas' }
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
                statusFilter === st.id
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cobranças List */}
      <div className="space-y-3">
        {filteredCobrancas.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            Nenhuma cobrança encontrada com os filtros selecionados.
          </div>
        ) : (
          filteredCobrancas.map((item) => (
            <div
              key={item.id}
              className={`bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                item.status === 'atrasado'
                  ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20'
                  : item.status === 'pago'
                  ? 'border-emerald-200 dark:border-emerald-900/40 opacity-80'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    {item.clientName}
                  </h3>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      item.status === 'pago'
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                        : item.status === 'atrasado'
                        ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 animate-pulse'
                        : 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {item.status === 'pago' ? 'Pago' : item.status === 'atrasado' ? 'Vencida' : 'A Vencer'}
                  </span>

                  {item.alarmSynced && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                      <Bell className="w-3 h-3" />
                      <span>Alarme Sincronizado</span>
                    </span>
                  )}
                </div>

                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {item.description}
                </p>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    <span>Vencimento: <strong className="text-slate-900 dark:text-white">{item.dueDate}</strong></span>
                  </span>
                  {item.paymentMethod && (
                    <span className="font-mono uppercase text-[11px] bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                      {item.paymentMethod.replace('_', ' ')}
                    </span>
                  )}
                  {item.clientPhone && (
                    <span className="text-slate-500 font-mono text-[11px]">
                      {item.clientPhone}
                    </span>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.notes}
                  </p>
                )}
              </div>

              {/* Price & Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0 self-end md:self-center">
                <div className="text-left sm:text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Valor</span>
                  <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    R$ {item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Sync with Agenda Alarm */}
                  <button
                    type="button"
                    onClick={() => handleSyncWithAgendaAlarm(item)}
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                    title="Criar lembrete com alarme às 08:00 na Agenda HP"
                  >
                    <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="hidden lg:inline">Alarme na Agenda</span>
                  </button>

                  {/* WhatsApp collection button */}
                  {item.clientPhone && (
                    <button
                      type="button"
                      onClick={() => handleSendWhatsApp(item)}
                      className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Enviar mensagem amigável de cobrança via WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span className="hidden lg:inline">Cobrar</span>
                    </button>
                  )}

                  {/* Toggle Paid */}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className={`p-2 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                      item.status === 'pago'
                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                    title={item.status === 'pago' ? 'Reabrir cobrança' : 'Marcar como PAGO'}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="hidden sm:inline">{item.status === 'pago' ? 'Pago' : 'Receber'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs transition"
                    title="Editar"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.description)}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition"
                    title="Excluir"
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
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingId ? 'Editar Cobrança' : 'Nova Cobrança'}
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
              {/* Quick Select from Registered Clients */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Selecionar Cliente Cadastrado:
                </label>
                {registeredClients.length > 0 && (
                  <select
                    onChange={(e) => handleClientSelect(e.target.value)}
                    className="w-full mb-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="">Selecione um cliente (preenche nome e WhatsApp)</option>
                    {registeredClients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.phone ? `(${c.phone})` : ''}
                      </option>
                    ))}
                  </select>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Nome do cliente"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    required
                  />
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="WhatsApp do cliente"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Descrição da Cobrança: *
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Mensalidade Outubro / Serviço Elétrico"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                  required
                />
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
                    placeholder="Ex: 1500,00"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Data Vencimento:
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Forma:
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                  >
                    <option value="pix">PIX</option>
                    <option value="boleto">Boleto</option>
                    <option value="cartao_credito">Cartão</option>
                    <option value="dinheiro">Dinheiro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Status:
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="pendente">Pendente / A Vencer</option>
                  <option value="pago">Pago</option>
                  <option value="atrasado">Atrasado / Vencido</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Observações:
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Chave PIX, detalhes da negociação..."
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
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-xs transition"
                >
                  {editingId ? 'Salvar Alterações' : 'Cadastrar Cobrança'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
