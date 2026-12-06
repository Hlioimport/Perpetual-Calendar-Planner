import React, { useState } from 'react';
import {
  Share2,
  Mail,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Users,
  ShieldCheck,
  Copy,
  MessageCircle,
  ExternalLink,
  Sparkles,
  Smartphone,
  Check
} from 'lucide-react';
import { AgendaShare, UserProfile } from '../types';
import { createShareInvitation, removeShare } from '../lib/db';
import { BrandLogo } from './BrandLogo';
import { getOfficialShareUrl } from '../lib/appConfig';

interface ShareAgendaModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  sharedAgendas: AgendaShare[];
  onSuccess: (msg: string) => void;
}

export const ShareAgendaModal: React.FC<ShareAgendaModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  sharedAgendas,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'email'>('whatsapp');
  
  // WhatsApp Share State
  const [senderName, setSenderName] = useState(currentUser?.displayName || 'HLIOIMPORT');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  // Email Share State
  const [inviteEmail, setInviteEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const appOrigin = getOfficialShareUrl().replace(/\/+$/, '');
  const cleanInviter = encodeURIComponent(senderName.trim() || 'HLIOIMPORT');
  const inviteUrl = `${appOrigin}/?convite=1&por=${cleanInviter}`;

  // WhatsApp Formatted Message (Apenas 1 link no início para visualização imediata no WhatsApp)
  const whatsappText = `🚀 *AGENDA HP • Calendário Perpétuo & Produtividade Individual*
👉 *Acesse agora pelo link:* ${inviteUrl}

Olá! Gostaria de convidar você para conhecer a *Agenda HP*, uma solução moderna de produtividade pessoal desenvolvida para você organizar seu tempo e seus compromissos com máxima eficiência, segurança e total autonomia.

✨ *Potencial e Recursos Principais:*
📅 *Calendário Perpétuo Interativo (1970 a 2055+):* Navegação fluida por mês, ano e dia com sincronização automática em tempo real.
🎨 *4 Cores Inteligentes de Status:* Acompanhe visualmente cada tarefa (Pendente, Em Andamento, Concluído e Cancelado).
🧹 *Central de Limpeza e Unificação de Duplicatas:* Tecnologia inteligente que mescla compromissos repetidos preservando 100% de todas as suas anotações e horários.
🔔 *Alarmes com Bip Sonoro & Google Agenda:* Notificações pontuais no horário e integração direta com o Google Calendar.
📊 *Modo Widget Compacto & Agenda Clean:* Alterne entre visualização mensal completa ou painel widget rápido.
💾 *100% Offline & Portátil (Download Direto):* Baixe o projeto completo como arquivo único (*index.html*) e use mesmo sem internet em qualquer computador ou smartphone.

📲 *Multiplataforma — Disponível para todos os seus dispositivos:*
• *Android:* Abra pelo Chrome e selecione "Instalar Aplicativo" ou "Adicionar à Tela Inicial" (com suporte offline PWA e notificações).
• *iPhone / iPad (iOS):* Abra no Safari, toque no ícone Compartilhar e selecione "Adicionar à Tela de Início".
• *Computadores (Windows / Mac / Linux):* Acesse pelo navegador ou baixe o arquivo *index.html* para abrir offline com 2 cliques sem instalar nada.

⚡ *Maneiras de acessar (em poucos segundos):*
1️⃣ *Modo Convidado:* Acesso instantâneo sem necessidade de cadastro.
2️⃣ *Conta Google:* Conecte e sincronize na nuvem com apenas 1 clique.
3️⃣ *E-mail e Senha:* Crie sua conta privada e segura.

---
Atenciosamente,
*HLIOIMPORT*`;

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappText);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(whatsappUrl, '_blank');
    onSuccess('Abrindo WhatsApp para enviar seu convite!');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      onSuccess('Link do convite copiado para a área de transferência!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
      onSuccess('Mensagem completa do WhatsApp copiada!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendEmailInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setError('Faça login com sua conta para compartilhar a agenda por e-mail.');
      return;
    }
    if (!inviteEmail.trim()) {
      setError('Por favor, digite o e-mail da pessoa que você deseja convidar.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createShareInvitation(currentUser.uid, currentUser.email || '', inviteEmail.trim());
      onSuccess(`Agenda compartilhada com ${inviteEmail.trim()} com sucesso!`);
      setInviteEmail('');
    } catch (err: any) {
      console.error('Error sharing agenda:', err);
      setError(err.message || 'Erro ao compartilhar agenda.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveShare = async (shareId: string, email: string) => {
    if (window.confirm(`Deseja remover o acesso compartilhado de ${email}?`)) {
      try {
        await removeShare(shareId);
        onSuccess('Compartilhamento removido com sucesso.');
      } catch (err) {
        console.error(err);
        setError('Erro ao remover compartilhamento.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                Compartilhar & Convidar
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Envie o convite da Agenda HP para seus amigos e contatos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Sticky Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 flex items-center justify-center gap-2 transition ${
              activeTab === 'whatsapp'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Convite WhatsApp & Redes</span>
          </button>

          <button
            onClick={() => setActiveTab('email')}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 flex items-center justify-center gap-2 transition ${
              activeTab === 'email'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Compartilhar Agenda Privada</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">

        {/* Tab 1: WhatsApp Sharing & Invitation */}
        {activeTab === 'whatsapp' && (
          <div className="space-y-4">
            
            {/* Sender Name Customization */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Seu Nome no Convite (opcional):
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Ex: Hélio Pedro"
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* WhatsApp Direct Action Button */}
            <button
              onClick={handleOpenWhatsApp}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/25 transition"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Enviar Convite pelo WhatsApp</span>
            </button>

            {/* Copy Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={handleCopyLink}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition border border-slate-200 dark:border-slate-700"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link do App'}</span>
              </button>

              <button
                onClick={handleCopyMessage}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition border border-slate-200 dark:border-slate-700"
              >
                {copiedMessage ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copiedMessage ? 'Mensagem Copiada!' : 'Copiar Texto Formatado'}</span>
              </button>
            </div>

            {/* WhatsApp Message Live Preview */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Pré-visualização do Convite que o contato receberá:
              </span>
              <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 rounded-2xl text-xs text-slate-800 dark:text-slate-200 space-y-2 whitespace-pre-line font-sans">
                {whatsappText}
              </div>
            </div>

            {/* Recipient Experience Guarantee */}
            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>O que acontece quando o contato abre o link:</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Ao clicar, abrirá uma tela de boas-vindas da <strong>Agenda HP</strong> permitindo escolher entre:
                <strong> Entrar como Convidado</strong>, <strong>Conta Google</strong>, <strong>E-mail/Senha</strong> ou <strong>Instalar o App no Smartphone</strong>!
              </p>
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-[11px] text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50">
                💡 <strong>Dica de Instalação:</strong> O contato pode tocar em <em>&quot;Instalar Aplicativo&quot;</em> direto no Chrome do celular, sem precisar de geradores de APK. Se preferir passar o arquivo APK, veja as instruções de compatibilidade no menu de Aplicativo Android.
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Email Multi-User Collaborative Sharing */}
        {activeTab === 'email' && (
          <div className="space-y-4">
            
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {!currentUser ? (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl text-xs text-amber-800 dark:text-amber-300 space-y-2">
                <p className="font-bold">Acesso Individual Necessário</p>
                <p>
                  Para sincronizar compromissos em tempo real com outros e-mails, faça login ou crie sua conta individual primeiro.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendEmailInvite} className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Convidar por E-mail para visualizar sua Agenda
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="emaildocontato@exemplo.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center gap-1.5 transition shrink-0"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Convidar</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Shared List */}
            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Pessoas com quem compartilho minha agenda
              </h4>

              {sharedAgendas.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  Sua agenda ainda não está compartilhada diretamente com outros e-mails.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {sharedAgendas.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold rounded-full flex items-center justify-center">
                          {s.sharedWithEmail[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{s.sharedWithEmail}</p>
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                            Acesso Ativo
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveShare(s.id, s.sharedWithEmail)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition"
                        title="Remover acesso"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
