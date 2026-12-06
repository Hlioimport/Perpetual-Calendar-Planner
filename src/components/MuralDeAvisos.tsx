import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  Search,
  ChevronDown,
  Bell,
  Sparkles,
  Smartphone,
  Download,
  CheckCircle2,
  Bug,
  Share2,
  ArrowRight,
  ShieldCheck,
  Calendar,
  X
} from 'lucide-react';

interface NoticeItem {
  id: string;
  category: 'comunicado' | 'novidade' | 'instrucao' | 'atualizacao';
  sector: 'todos' | 'operacional' | 'administrativo' | 'tecnologia' | 'financeiro';
  title: string;
  badgeLabel: string;
  date: string;
  content: string[];
  actionLabel?: string;
  onAction?: () => void;
  featured?: boolean;
}

interface MuralDeAvisosProps {
  onOpenAndroidModal?: () => void;
  onNavigateToCalendar?: () => void;
  onOpenShareModal?: () => void;
  onNavigateToShareLinks?: () => void;
  onOpenThemeModal?: () => void;
}

export const MuralDeAvisos: React.FC<MuralDeAvisosProps> = ({
  onOpenAndroidModal,
  onNavigateToCalendar,
  onOpenShareModal,
  onNavigateToShareLinks,
  onOpenThemeModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  // Comunicados atualizados conforme o estado atual da Agenda HP
  const notices: NoticeItem[] = useMemo(() => [
    {
      id: 'notice-1',
      category: 'atualizacao',
      sector: 'todos',
      badgeLabel: 'ATUALIZAÇÃO • 06/12',
      date: '06 de Dezembro de 2026',
      title: 'Alarmes Contínuos v3, Notificações & Despertador Android (Xiaomi e Samsung)',
      content: [
        'O motor de notificações e alarmes foi atualizado para o canal prioritário v3: tanto compromissos em Pendente (Roxo) quanto Em Andamento (Amarelo) continuam disparando alertas repetidos na barra até você tocar em "✅ Concluir" ou excluir.',
        'Os botões rápidos da notificação agora incluem "🟡 Em Andamento", "✅ Concluir" e "📅 Abrir Agenda", além do suporte distinto entre "Fixado na Barra Superior" e "Simples / Flutuante".',
        'Para garantir o disparo sonoro alto em celulares Xiaomi e Samsung Galaxy mesmo com a tela apagada, celular bloqueado ou fone Bluetooth conectado, ative a nova caixa "⏰ Programar automaticamente no Despertador do Celular ao salvar" dentro do cadastro de compromissos e lembretes, e lembre de baixar o novo index.html para atualizar o seu APK.'
      ],
      actionLabel: onOpenAndroidModal ? 'Configurar Alarme e Baixar index.html' : 'Abrir Calendário',
      onAction: onOpenAndroidModal || onNavigateToCalendar,
      featured: true
    },
    {
      id: 'notice-2',
      category: 'comunicado',
      sector: 'todos',
      badgeLabel: 'CATÁLOGO REVISADO',
      date: '06 de Dezembro de 2026',
      title: '316 Datas Comemorativas (928 Comemorações Sem Duplicatas) & Feriados Perpétuos',
      content: [
        'Todo o catálogo offline de Datas Comemorativas de Janeiro a Dezembro foi revisado e unificado para 316 datas e 928 comemorações oficiais, mantendo as duplicatas fora e com importação simplificada no botão "Selecionar todas as novas".',
        'O módulo de Feriados Perpétuos (Nacionais fixos e móveis como Carnaval, Páscoa e Corpus Christi, Estaduais das 27 UFs e Municipais) agora também conta com a opção "Repetir todos os anos", acompanhando o Calendário Perpétuo sem limite de ano.'
      ],
      actionLabel: 'Abrir Calendário Perpétuo',
      onAction: onNavigateToCalendar
    },
    {
      id: 'notice-3',
      category: 'novidade',
      sector: 'operacional',
      badgeLabel: 'NOVIDADE',
      date: '06 de Dezembro de 2026',
      title: 'Gestão Organizada & Paleta com Código #HEX para Barras e Fundo',
      content: [
        'O menu lateral conta com o Gestor de Tarefas logo abaixo do Mural de Avisos, e a Gestão Comercial mantém Clientes (Cliente, Contato e Família), Vendas / Serviços (com todas as categorias, incluindo Mensalidade), Central de Cobranças e Expediente.',
        'Pelo botão de Paleta no cabeçalho superior, você pode personalizar livremente com seletor visual ou código hexadecimal (# + 6 dígitos) tanto a cor das barras superior/inferior quanto a cor de fundo do projeto, preservando as cores oficiais dos status.'
      ],
      actionLabel: onOpenThemeModal ? 'Personalizar Cores e Fundo' : 'Abrir Calendário',
      onAction: onOpenThemeModal || onNavigateToCalendar
    },
    {
      id: 'notice-4',
      category: 'instrucao',
      sector: 'tecnologia',
      badgeLabel: 'INSTRUÇÃO',
      date: '06 de Dezembro de 2026',
      title: 'Link Oficial, Atualização do index.html Único Offline & APK',
      content: [
        'O endereço oficial de acesso e compartilhamento da Agenda HP é: https://agenda-perp-tua-calend-rio.ai.studio/ (disponível com QR Code e atalhos na aba Compartilhar Links).',
        'Sempre que houver atualização de comunicados, datas ou notificações, toque no botão dourado "Baixar index.html" no topo do calendário (ou na Central de Solicitações) para gerar a versão mais recente do arquivo único offline e atualizar seu APK no construtor.'
      ],
      actionLabel: onNavigateToShareLinks ? 'Ver Link Oficial e Compartilhar' : 'Baixar Arquivos para APK',
      onAction: onNavigateToShareLinks || onOpenAndroidModal || onOpenShareModal
    }
  ], [onOpenAndroidModal, onNavigateToCalendar, onOpenShareModal, onNavigateToShareLinks, onOpenThemeModal]);

  // Filtered notices
  const filteredNotices = useMemo(() => {
    return notices.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.content.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat =
        selectedCategory === 'todas' || item.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [notices, searchQuery, selectedCategory]);

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackSent(false);
      setShowFeedbackModal(false);
      setFeedbackText('');
    }, 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 animate-fade-in relative pb-16">
      
      {/* Title & Subtitle Header (Image 1 replica) */}
      <div className="space-y-1">
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Comunicações Internas
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Mural de Avisos
        </h2>
      </div>

      {/* Filter and Search Bar (Image 1 replica) */}
      <div className="space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título ou conteúdo..."
            className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Row: Categorias */}
        <div>
          {/* Dropdown 1: Categorias */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10 cursor-pointer"
            >
              <option value="todas">Todas as categorias</option>
              <option value="comunicado">Comunicados</option>
              <option value="novidade">Novidades</option>
              <option value="instrucao">Instruções</option>
              <option value="atualizacao">Atualizações</option>
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Notices Feed Cards */}
      <div className="space-y-4 pt-1">
        {filteredNotices.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            Nenhum aviso encontrado para esta busca ou filtro.
          </div>
        ) : (
          filteredNotices.map((notice) => (
            <article
              key={notice.id}
              className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 transition hover:shadow-md"
            >
              {/* Badge & Date Header */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/60 text-blue-600 dark:text-blue-400 text-[10px] font-bold tracking-wider uppercase">
                  <Bell className="w-3 h-3 text-blue-500" />
                  <span>{notice.badgeLabel}</span>
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                  {notice.date}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {notice.title}
              </h3>

              {/* Content Paragraphs */}
              <div className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {notice.content.map((paragraph, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Action Button */}
              {notice.actionLabel && notice.onAction && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={notice.onAction}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition cursor-pointer"
                  >
                    <span>{notice.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                    Plataforma Oficial
                  </span>
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {/* Floating Bug / Feedback Button (Image 1 replica on bottom right) */}
      <button
        type="button"
        onClick={() => setShowFeedbackModal(true)}
        title="Informar Problema ou Sugestão"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 w-11 h-11 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center justify-center transition transform hover:scale-105 active:scale-95 z-20 cursor-pointer"
        aria-label="Informar Problema"
      >
        <Bug className="w-5 h-5 text-slate-600 dark:text-slate-300" />
      </button>

      {/* Feedback / Bug Report Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bug className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Canal de Feedback & Suporte
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowFeedbackModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {feedbackSent ? (
              <div className="p-6 text-center space-y-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-8 h-8 mx-auto" />
                <p className="font-bold text-sm">Obrigado pelo seu feedback!</p>
                <p className="text-xs text-slate-500">Sua mensagem foi registrada com sucesso.</p>
              </div>
            ) : (
              <form onSubmit={handleSendFeedback} className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Encontrou algum comportamento inesperado na plataforma ou tem uma sugestão de melhoria? Descreva abaixo:
                </p>
                <textarea
                  rows={4}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Escreva sua mensagem aqui..."
                  required
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFeedbackModal(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition shadow-xs cursor-pointer"
                  >
                    Enviar Mensagem
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
