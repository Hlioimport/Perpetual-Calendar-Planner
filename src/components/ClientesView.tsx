import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  MessageCircle,
  FileText,
  X,
  AlertCircle
} from 'lucide-react';
import { ClientItem, Appointment } from '../types';
import {
  getStoredClientes,
  upsertClient,
  deleteClient
} from '../lib/clientesStorage';

interface ClientesViewProps {
  appointments?: Appointment[];
  onOpenNewAppointment?: (initialTitle?: string) => void;
  onOpenTeamContactsModal?: () => void;
  onShowToast?: (msg: string, type: 'success' | 'info' | 'error') => void;
  onNavigateToCobrança?: () => void;
}

export const ClientesView: React.FC<ClientesViewProps> = ({
  onOpenNewAppointment,
  onOpenTeamContactsModal,
  onShowToast,
  onNavigateToCobrança
}) => {
  const [clientes, setClientes] = useState<ClientItem[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('todos');

  // Modal / Form state for Add/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [clientType, setClientType] = useState<ClientItem['type']>('cliente');
  const [dueDay, setDueDay] = useState<number>(10);
  const [defaultPrice, setDefaultPrice] = useState<string>('0');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<ClientItem['status']>('ativo');

  useEffect(() => {
    setClientes(getStoredClientes());
  }, []);

  const refreshList = () => {
    setClientes(getStoredClientes());
  };

  const getTypeLabel = (type: ClientItem['type']) => {
    if (type === 'contato') return 'Contato';
    if (type === 'familia') return 'Família';
    return 'Cliente';
  };

  const filteredClientes = useMemo(() => {
    return clientes.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search) ||
        (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
        (c.notes && c.notes.toLowerCase().includes(search.toLowerCase()));
      const matchType = typeFilter === 'todos' || c.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [clientes, search, typeFilter]);

  const metrics = useMemo(() => {
    const total = clientes.length;
    const ativos = clientes.filter((c) => c.status === 'ativo').length;
    const faturamentoPrevisto = clientes.reduce((acc, c) => acc + (c.defaultPrice || 0), 0);
    return { total, ativos, faturamentoPrevisto };
  }, [clientes]);

  const handleOpenNew = () => {
    setEditingClientId(null);
    setName('');
    setPhone('');
    setEmail('');
    setClientType('cliente');
    setDueDay(10);
    setDefaultPrice('0');
    setAddress('');
    setNotes('');
    setStatus('ativo');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: ClientItem) => {
    setEditingClientId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email || '');
    setClientType(c.type);
    setDueDay(c.dueDay || 10);
    setDefaultPrice(String(c.defaultPrice || 0));
    setAddress(c.address || '');
    setNotes(c.notes || '');
    setStatus(c.status);
    setIsModalOpen(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedPrice = parseFloat(defaultPrice.replace(/[^0-9,.]/g, '').replace(',', '.')) || 0;

    upsertClient({
      id: editingClientId || undefined,
      name: name.trim(),
      phone: phone.trim() || 'Não informado',
      email: email.trim(),
      type: clientType,
      dueDay: Number(dueDay) || 10,
      defaultPrice: parsedPrice,
      address: address.trim(),
      notes: notes.trim(),
      status
    });

    refreshList();
    setIsModalOpen(false);
    if (onShowToast) {
      onShowToast(
        editingClientId
          ? 'Cadastro atualizado com sucesso!'
          : 'Novo cadastro realizado com sucesso!',
        'success'
      );
    }
  };

  const handleDeleteClient = (id: string, clientName: string) => {
    if (window.confirm(`Tem certeza que deseja remover "${clientName}"?`)) {
      deleteClient(id);
      refreshList();
      if (onShowToast) {
        onShowToast('Cadastro removido com sucesso.', 'info');
      }
    }
  };

  const handleOpenWhatsApp = (clientPhone: string, clientName: string) => {
    const cleanDigits = clientPhone.replace(/\D/g, '');
    const fullPhone = cleanDigits.length <= 11 ? `55${cleanDigits}` : cleanDigits;
    const msg = encodeURIComponent(`Olá ${clientName}, tudo bem? Entramos em contato a respeito da Agenda HP.`);
    window.open(`https://wa.me/${fullPhone}?text=${msg}`, '_blank');
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                Cadastro & Relacionamento
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Gestão de Clientes
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Cadastre e gerencie contatos organizados por Cliente, Contato e Família. Realize edições corretivas, adicione observações e consulte valores.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Cadastro</span>
          </button>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Total de Cadastros</span>
            <span className="text-xl font-extrabold text-white">{metrics.total}</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Cadastros Ativos</span>
            <span className="text-xl font-extrabold text-indigo-300">{metrics.ativos}</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-slate-400 block">Faturamento Previsto</span>
            <span className="text-xl font-extrabold text-emerald-400">
              R$ {metrics.faturamentoPrevisto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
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
            placeholder="Buscar por nome, telefone, email..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {(['todos', 'cliente', 'contato', 'familia'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
                typeFilter === t
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {t === 'todos' ? 'Todos os Tipos' : getTypeLabel(t)}
            </button>
          ))}
        </div>
      </div>

      {/* Client List Cards */}
      <div className="space-y-3">
        {filteredClientes.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            Nenhum cadastro encontrado com os critérios pesquisados.
          </div>
        ) : (
          filteredClientes.map((cli) => (
            <div
              key={cli.id}
              className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    {cli.name}
                  </h3>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      cli.type === 'cliente'
                        ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                        : cli.type === 'contato'
                        ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                        : 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300'
                    }`}
                  >
                    {getTypeLabel(cli.type)}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      cli.status === 'ativo'
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {cli.status}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  {cli.phone && (
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{cli.phone}</span>
                    </span>
                  )}
                  {cli.email && (
                    <span className="flex items-center gap-1 truncate max-w-xs">
                      <Mail className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{cli.email}</span>
                    </span>
                  )}
                  {cli.dueDay && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>Vencimento: Dia {cli.dueDay}</span>
                    </span>
                  )}
                  {cli.defaultPrice ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>R$ {cli.defaultPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </span>
                  ) : null}
                </div>

                {cli.address && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                    <span>{cli.address}</span>
                  </p>
                )}

                {cli.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                    {cli.notes}
                  </p>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {cli.phone && cli.phone !== 'Não informado' && (
                  <button
                    type="button"
                    onClick={() => handleOpenWhatsApp(cli.phone, cli.name)}
                    className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                    title="Enviar WhatsApp para este cliente"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </button>
                )}

                {onOpenNewAppointment && (
                  <button
                    type="button"
                    onClick={() => onOpenNewAppointment(`Atendimento: ${cli.name}`)}
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                    title="Agendar compromisso para este cliente"
                  >
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span className="hidden sm:inline">Agendar</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleOpenEdit(cli)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                  title="Editar dados e observações corretivas"
                >
                  <Edit2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Editar</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteClient(cli.id, cli.name)}
                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition cursor-pointer"
                  title="Excluir cliente"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingClientId ? 'Editar Informações do Cadastro' : 'Novo Cadastro'}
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

            <form onSubmit={handleSaveClient} className="p-5 space-y-3.5 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nome Completo / Razão Social: *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João da Silva / Empresa X"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Telefone / WhatsApp:
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ex: (21) 98765-4321"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    E-mail:
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ex: contato@cliente.com"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tipo de Relacionamento:
                  </label>
                  <select
                    value={clientType}
                    onChange={(e) => setClientType(e.target.value as ClientItem['type'])}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="cliente">Cliente</option>
                    <option value="contato">Contato</option>
                    <option value="familia">Família</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dia Vencimento:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={dueDay}
                    onChange={(e) => setDueDay(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Valor Padrão (R$):
                  </label>
                  <input
                    type="text"
                    value={defaultPrice}
                    onChange={(e) => setDefaultPrice(e.target.value)}
                    placeholder="Ex: 1500,00"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Endereço / Localização:
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Rua, Bairro, Cidade - UF"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Anotações Corretivas & Histórico:
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observações importantes, detalhes do contrato ou acordos com o cliente..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <span>Status do Cadastro:</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                    <option value="pendente">Pendente</option>
                  </select>
                </label>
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
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-xs transition"
                >
                  {editingClientId ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
