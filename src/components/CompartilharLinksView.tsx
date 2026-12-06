import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  QrCode,
  Download,
  Smartphone,
  Globe,
  FileCode,
  Sparkles,
  Link as LinkIcon,
  Layers,
  ArrowRight
} from 'lucide-react';
import { downloadCompleteProjectHtml } from '../lib/exportUtils';
import { OFFICIAL_APP_URL } from '../lib/appConfig';

interface CompartilharLinksViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenAndroidModal?: () => void;
  onExportIndexHtml?: () => void;
}

export const CompartilharLinksView: React.FC<CompartilharLinksViewProps> = ({
  onShowToast,
  onOpenAndroidModal,
  onExportIndexHtml
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedModeLink, setCopiedModeLink] = useState<string | null>(null);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  const OFFICIAL_SHARED_URL = OFFICIAL_APP_URL;

  const handleCopyLink = async (url: string = OFFICIAL_SHARED_URL) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      onShowToast('Link oficial da Agenda HP copiado para a área de transferência!', 'success');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      onShowToast('Não foi possível copiar automaticamente.', 'error');
    }
  };

  const handleCopyVariantLink = async (suffix: string, key: string) => {
    const fullUrl = `${OFFICIAL_SHARED_URL}${suffix}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
      setCopiedModeLink(key);
      onShowToast(`Link direto copiado: ${fullUrl}`, 'success');
      setTimeout(() => setCopiedModeLink(null), 2500);
    } catch {
      onShowToast('Não foi possível copiar.', 'error');
    }
  };

  const handleWhatsAppShare = () => {
    const message = encodeURIComponent(
      `📌 *Agenda HP • Plataforma Corporativa & Calendário Perpétuo*\n\n` +
      `Acesse a nossa agenda oficial com alarme, lembretes, gestão de clientes e modo offline:\n` +
      `🔗 ${OFFICIAL_SHARED_URL}\n\n` +
      `_Você pode usar no navegador ou instalar como aplicativo no seu Android!_`
    );
    window.open(`https://api.whatsapp.com/send?text=${message}`, '_blank');
  };

  const handleDownloadDirectHtml = async () => {
    if (onExportIndexHtml) {
      onExportIndexHtml();
      return;
    }
    setDownloadingHtml(true);
    await downloadCompleteProjectHtml(
      () => {
        setDownloadingHtml(false);
        onShowToast('Download do index.html standalone concluído!', 'success');
      },
      () => {
        setDownloadingHtml(false);
        onShowToast('Erro ao exportar index.html.', 'error');
      }
    );
  };

  // QR Code URL via Google Chart API rápida e limpa
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(OFFICIAL_SHARED_URL)}`;

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 animate-fade-in pb-16">
      
      {/* Title Header */}
      <div className="space-y-1">
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Distribuição & Acesso Remoto
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
          <Share2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          <span>Compartilhar Agenda HP</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Envie o link oficial para colegas, colaboradores e clientes acessarem a Agenda HP com total comodidade.
        </p>
      </div>

      {/* Hero Card: Link Oficial de Alta Visibilidade */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-700/50">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-5">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-indigo-300" />
              Link Oficial de Produção
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Online 24/7
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Acesso Direto à Agenda HP
            </h3>
            <p className="text-xs sm:text-sm text-indigo-200 max-w-2xl leading-relaxed">
              Este é o endereço principal da sua Agenda HP. Compartilhe no WhatsApp ou envie por e-mail para utilizar tanto no celular quanto no computador.
            </p>
          </div>

          {/* URL Bar Box */}
          <div className="bg-slate-900/90 border border-indigo-500/40 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0 w-full sm:w-auto">
              <LinkIcon className="w-5 h-5 text-indigo-400 shrink-0" />
              <code className="text-xs sm:text-sm font-mono text-indigo-100 break-all select-all font-semibold">
                {OFFICIAL_SHARED_URL}
              </code>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
              <button
                type="button"
                onClick={() => handleCopyLink(OFFICIAL_SHARED_URL)}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 cursor-pointer bg-white text-slate-950 hover:bg-slate-100 active:scale-95 shadow-md"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span>Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              <a
                href={OFFICIAL_SHARED_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer bg-indigo-600/60 hover:bg-indigo-600 text-white border border-indigo-400/40"
                title="Abrir link em nova aba"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">Abrir</span>
              </a>
            </div>
          </div>

          {/* Actions Row: WhatsApp + QR Code preview */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="px-5 py-3 rounded-2xl text-xs sm:text-sm font-black transition flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-slate-950 shadow-lg shadow-emerald-950/40 cursor-pointer active:scale-95"
            >
              <MessageCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Compartilhar no WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadDirectHtml}
              disabled={downloadingHtml}
              className="px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer disabled:opacity-50"
            >
              <FileCode className="w-4 h-4 text-amber-400" />
              <span>{downloadingHtml ? 'Baixando...' : 'Baixar index.html Offline'}</span>
            </button>

            {onOpenAndroidModal && (
              <button
                type="button"
                onClick={onOpenAndroidModal}
                className="px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>Instalar no Celular / APK</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid: QR Code + Variantes de Acesso */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* QR Code Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center justify-between text-center space-y-4">
          <div className="space-y-1">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto">
              <QrCode className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-slate-900 dark:text-white">
              QR Code de Acesso Rápido
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aponte a câmera do celular para abrir instantaneamente
            </p>
          </div>

          <div className="p-3 bg-white rounded-2xl shadow-inner border border-slate-200 inline-block">
            <img
              src={qrCodeUrl}
              alt="QR Code Agenda HP"
              className="w-44 h-44 object-contain"
              loading="lazy"
            />
          </div>

          <button
            type="button"
            onClick={() => handleCopyLink(OFFICIAL_SHARED_URL)}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            Copiar Link Direto
          </button>
        </div>

        {/* Variantes de Visualização Direta */}
        <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Atalhos & Links Diretos por Modo</span>
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compartilhe a Agenda HP já configurada para abrir diretamente no modo desejado:
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Modo Agenda Clean */}
            <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/40 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    Modo Agenda Clean
                  </span>
                  <span className="text-[10px] px-2 py-0.2 rounded-md font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    ?mode=clean
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Lista minimalista focada apenas nos compromissos do dia a dia
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyVariantLink('?mode=clean', 'clean')}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
              >
                {copiedModeLink === 'clean' ? 'Copiado!' : 'Copiar'}
              </button>
            </div>

            {/* Modo Widget */}
            <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/40 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    Modo Widget Compacto
                  </span>
                  <span className="text-[10px] px-2 py-0.2 rounded-md font-mono bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    ?mode=widget
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Visualização compacta para tela inicial de celulares e monitores secundários
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyVariantLink('?mode=widget', 'widget')}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
              >
                {copiedModeLink === 'widget' ? 'Copiado!' : 'Copiar'}
              </button>
            </div>

            {/* Modo Lembretes */}
            <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/40 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    Modo Lembretes Rápidos
                  </span>
                  <span className="text-[10px] px-2 py-0.2 rounded-md font-mono bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                    ?mode=reminders
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Focado em lembretes pendentes, alarmes imediatos e anotações urgentes
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyVariantLink('?mode=reminders', 'reminders')}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
              >
                {copiedModeLink === 'reminders' ? 'Copiado!' : 'Copiar'}
              </button>
            </div>

            {/* Standalone index.html */}
            <div className="p-3.5 rounded-2xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/60 dark:bg-amber-950/30 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-amber-950 dark:text-amber-200">
                    Arquivo index.html Standalone
                  </span>
                  <span className="text-[10px] px-2 py-0.2 rounded-md font-bold bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                    100% Offline
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 truncate">
                  Pode ser gravado em pendrive ou aberto diretamente no Chrome de qualquer dispositivo
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadDirectHtml}
                className="px-3 py-1.5 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 shrink-0 cursor-pointer active:scale-95 shadow-sm"
              >
                Baixar index.html
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
