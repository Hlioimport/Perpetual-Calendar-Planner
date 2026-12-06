import React from 'react';
import { BrandLogo } from './BrandLogo';
import {
  UserCheck,
  LogIn,
  Mail,
  Smartphone,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Calendar,
  Bell,
  Palette
} from 'lucide-react';

interface InviteAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  inviterName?: string | null;
  onSelectGuest: () => void;
  onSelectGoogle: () => void;
  onSelectEmailAuth: (mode?: 'login' | 'register') => void;
  onSelectInstallApp: () => void;
}

export const InviteAccessModal: React.FC<InviteAccessModalProps> = ({
  isOpen,
  onClose,
  inviterName,
  onSelectGuest,
  onSelectGoogle,
  onSelectEmailAuth,
  onSelectInstallApp
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in text-slate-900 dark:text-white">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <BrandLogo size="sm" subtitle="Convite de Acesso" />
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          {/* Header Branding */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin" style={{ animationDuration: '4s' }} />
              <span>Convite Especial de Acesso</span>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white tracking-tight">
              {inviterName ? (
                <span>Convite enviado por <span className="text-indigo-600 dark:text-indigo-400">{inviterName}</span></span>
              ) : (
                <span>Bem-vindo à Agenda HP!</span>
              )}
            </h2>

            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              Escolha abaixo como você deseja explorar e utilizar a sua nova agenda perpétua inteligente:
            </p>
          </div>

          {/* 4 Accessible Options Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
          
          {/* Option 1: Guest Mode (Instant exploration) */}
          <button
            onClick={() => {
              onSelectGuest();
              onClose();
            }}
            className="group relative flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/50 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-600/60 rounded-2xl transition text-left shadow-2xs hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    1. Entrar como Convidado
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Acesso Rápido
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Explore todas as funções agora sem cadastro. Seus dados ficam salvos no seu aparelho.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>

          {/* Option 2: Google Sign In */}
          <button
            onClick={() => {
              onSelectGoogle();
              onClose();
            }}
            className="group relative flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50/80 dark:hover:bg-blue-950/50 border border-slate-200 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-600/60 rounded-2xl transition text-left shadow-2xs hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    2. Entrar com Conta Google
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                    1 Clique
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Sincronização imediata na nuvem protegida em todos os seus computadores e celulares.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>

          {/* Option 3: Create Account or Login with Email */}
          <button
            onClick={() => {
              onSelectEmailAuth('register');
              onClose();
            }}
            className="group relative flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/70 hover:bg-purple-50/80 dark:hover:bg-purple-950/50 border border-slate-200 dark:border-slate-700/80 hover:border-purple-300 dark:hover:border-purple-600/60 rounded-2xl transition text-left shadow-2xs hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    3. Criar Conta com E-mail e Senha
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                    Privado
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Crie sua conta individual com seu próprio e-mail e senha pessoal.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>

          {/* Option 4: Install App on Smartphone */}
          <button
            onClick={() => {
              onSelectInstallApp();
              onClose();
            }}
            className="group relative flex items-center justify-between p-4 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100/90 dark:hover:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl transition text-left shadow-2xs hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-md shadow-emerald-500/20">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-emerald-950 dark:text-emerald-200">
                    4. Baixar e Instalar no Celular
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-xs">
                    App Android / iOS
                  </span>
                </div>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                  Adicione o ícone oficial da Agenda HP na tela inicial do seu smartphone para abrir em tela cheia.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>

        </div>

        {/* Feature Highlights Pills */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            <Palette className="w-3 h-3 text-indigo-500" />
            4 Cores de Status
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            <Bell className="w-3 h-3 text-amber-500" />
            Alarmes com Bip Sonoro
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            <Calendar className="w-3 h-3 text-emerald-500" />
            Calendário Perpétuo
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3 h-3 text-purple-500" />
            100% Grátis & Seguro
          </span>
        </div>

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
