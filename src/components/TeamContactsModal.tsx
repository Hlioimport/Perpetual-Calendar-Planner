import React, { useState, useEffect } from 'react';
import { TeamContact } from '../types';
import {
  Users,
  UserPlus,
  Trash2,
  Edit2,
  X,
  Phone,
  Mail,
  Send,
  CheckCircle2,
  Copy,
  Briefcase,
  Share2,
  Smartphone
} from 'lucide-react';
import {
  getTeamContacts,
  saveTeamContact,
  deleteTeamContact,
  formatDisplayPhone,
  cleanPhoneNumber
} from '../lib/teamContacts';
import { getOfficialShareUrl } from '../lib/appConfig';

interface TeamContactsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string | null;
}

export const TeamContactsModal: React.FC<TeamContactsModalProps> = ({
  isOpen,
  onClose,
  userEmail
}) => {
  const [contacts, setContacts] = useState<TeamContact[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Equipe');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setContacts(getTeamContacts());
      setIsAddingNew(false);
      setEditingId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStartEdit = (contact: TeamContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setEmail(contact.email || '');
    setRole(contact.role || 'Equipe');
    setIsAddingNew(true);
  };

  const handleCancelForm = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setEmail('');
    setRole('Equipe');
    setIsAddingNew(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    saveTeamContact({
      id: editingId || undefined,
      name,
      phone,
      email,
      role
    });

    setContacts(getTeamContacts());
    handleCancelForm();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Deseja remover este contato da equipe?')) {
      const updated = deleteTeamContact(id);
      setContacts(updated);
      if (editingId === id) handleCancelForm();
    }
  };

  const handleShareAgendaViaWhatsApp = (contact?: TeamContact) => {
    const origin = getOfficialShareUrl();
    const message = [
      `📅 *AGENDA DE TRABALHO & CALENDÁRIO PERPÉTUO*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Olá ${contact?.name ? contact.name : 'Equipe'}!`,
      `Você tem acesso aos agendamentos, compromissos e tarefas da nossa Agenda de Trabalho sincronizada.`,
      ``,
      `📲 *Acesse pelo celular ou computador em 1 clique:*`,
      `${origin}`,
      ``,
      `🔔 Alarmes sonoros nativos e notificações automáticas ativadas.`
    ].join('\n');

    const encoded = encodeURIComponent(message);
    const cleanNum = contact?.phone ? cleanPhoneNumber(contact.phone) : '';
    const url = cleanNum ? `https://wa.me/${cleanNum}?text=${encoded}` : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyProjectLink = async () => {
    const origin = getOfficialShareUrl();
    try {
      await navigator.clipboard.writeText(origin);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch {}
  };

  const handlePickFromNativePhonebook = async () => {
    if (typeof navigator !== 'undefined' && 'contacts' in navigator && (navigator as any).contacts?.select) {
      try {
        const props = ['name', 'tel', 'email'];
        const opts = { multiple: false };
        const results = await (navigator as any).contacts.select(props, opts);
        if (results && results.length > 0) {
          const chosen = results[0];
          const rawName = Array.isArray(chosen.name) && chosen.name[0] ? chosen.name[0] : '';
          const rawPhone = Array.isArray(chosen.tel) && chosen.tel[0] ? chosen.tel[0] : '';
          const rawEmail = Array.isArray(chosen.email) && chosen.email[0] ? chosen.email[0] : '';

          setEditingId(null);
          setName(rawName);
          setPhone(rawPhone);
          setEmail(rawEmail);
          setRole('Equipe');
          setIsAddingNew(true);
        }
      } catch (err) {
        console.log('Cancelado ou erro ao acessar agenda:', err);
      }
    } else {
      setEditingId(null);
      setName('');
      setPhone('');
      setEmail('');
      setRole('Equipe');
      setIsAddingNew(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Equipe & Contatos (Agenda de Trabalho)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Gerencie múltiplos números e e-mails para envio e sincronização
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          
          {/* Card explicativo */}
          <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/90 dark:border-emerald-800/90 rounded-2xl flex items-start gap-3">
            <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <strong className="block text-emerald-950 dark:text-emerald-200 font-bold">
                Agenda Corporativa & Multiusuários
              </strong>
              <p className="text-[11px] text-emerald-900/90 dark:text-emerald-300 leading-relaxed">
                Cadastre os números de WhatsApp e e-mails de quem participa dos seus projetos ou compromissos. Ao criar qualquer evento, você pode encaminhar no WhatsApp ou por e-mail com 1 clique!
              </p>
            </div>
          </div>

          {/* Botão de Adicionar Integrante */}
          {!isAddingNew ? (
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Membros Cadastrados ({contacts.length}):
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePickFromNativePhonebook}
                  className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/80 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 transition cursor-pointer"
                  title="Puxar contato da agenda do seu smartphone"
                >
                  <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Agenda do Celular</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddingNew(true)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Novo Número</span>
                </button>
              </div>
            </div>
          ) : (
            /* Formulário de Cadastro / Edição */
            <form onSubmit={handleSubmit} className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-emerald-300 dark:border-emerald-700 space-y-3 animate-fade-in">
              <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-emerald-600" />
                <span>{editingId ? 'Editar Contato da Equipe' : 'Cadastrar Novo Contato / Número'}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Pedrinho Recife"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp com DDD
                  </label>
                  <input
                    type="tel"
                    placeholder="Ex: 81 99999-9999"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    E-mail (opcional)
                  </label>
                  <input
                    type="email"
                    placeholder="colaborador@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cargo / Função
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Equipe">💼 Equipe / Colaborador</option>
                    <option value="Gerência">👔 Gerência / Admin</option>
                    <option value="Cliente">🤝 Cliente / Externo</option>
                    <option value="Família">🏡 Família / Pessoal</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={handleCancelForm}
                  className="px-3 py-1.5 text-slate-600 hover:text-slate-800 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                >
                  {editingId ? 'Salvar Alterações' : 'Salvar Contato'}
                </button>
              </div>
            </form>
          )}

          {/* Lista de Contatos */}
          <div className="space-y-2">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="p-3 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs shadow-2xs hover:border-emerald-300 transition"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {contact.name}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-md text-[10px] font-semibold">
                      {contact.role || 'Equipe'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {contact.phone && (
                      <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <Phone className="w-3 h-3" />
                        {formatDisplayPhone(contact.phone)}
                      </span>
                    )}
                    {contact.email && (
                      <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                        <Mail className="w-3 h-3" />
                        {contact.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {contact.phone && (
                    <button
                      type="button"
                      onClick={() => handleShareAgendaViaWhatsApp(contact)}
                      title={`Enviar link de acesso via WhatsApp para ${contact.name}`}
                      className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleStartEdit(contact)}
                    title="Editar dados"
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 rounded-xl transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(contact.id)}
                    title="Excluir da equipe"
                    className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-500 rounded-xl transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Compartilhar Link Geral */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-indigo-500" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">
                Link de Acesso Direto para a Equipe:
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyProjectLink}
                className="px-3 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                {copyFeedback ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-600">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-slate-500" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleShareAgendaViaWhatsApp()}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
              >
                <Send className="w-3 h-3" />
                <span>Enviar no Grupo</span>
              </button>
            </div>
          </div>

        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            Concluir
          </button>
        </div>

      </div>
    </div>
  );
};
