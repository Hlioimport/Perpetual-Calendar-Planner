import React from 'react';
import {
  LayoutDashboard,
  Megaphone,
  ClipboardList,
  Calendar,
  Users,
  CheckSquare,
  X,
  Sun,
  Moon,
  LogOut,
  Briefcase,
  Receipt,
  Clock,
  Share2
} from 'lucide-react';
import { UserProfile } from '../types';
import { BrandLogo } from './BrandLogo';

export type CorporateNavSection =
  | 'dashboard'
  | 'mural'
  | 'solicitacoes'
  | 'calendario'
  | 'clientes'
  | 'vendas'
  | 'cobrancas'
  | 'expediente'
  | 'tarefas'
  | 'compartilhar';

interface CorporateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: CorporateNavSection;
  onSelectSection: (section: CorporateNavSection) => void;
  currentUser: UserProfile | null;
  isDarkMode: boolean;
  onToggleTheme: (forceDark?: boolean) => void;
  onLogout: () => void;
  unreadNoticesCount?: number;
  remindersCount?: number;
}

export const CorporateDrawer: React.FC<CorporateDrawerProps> = ({
  isOpen,
  onClose,
  activeSection,
  onSelectSection,
  currentUser,
  isDarkMode,
  onToggleTheme,
  onLogout,
  unreadNoticesCount = 0,
  remindersCount = 0
}) => {
  if (!isOpen) return null;

  const isLoggedIn = Boolean(
    currentUser && currentUser.uid && !currentUser.displayName?.toLowerCase().includes('convidado')
  );
  const displayName = isLoggedIn
    ? (currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Usuário')
    : 'Modo Convidado';
  const roleName = isLoggedIn ? 'SUPERVISOR' : 'CONVIDADO';
  const userInitials = isLoggedIn
    ? ((currentUser?.displayName || currentUser?.email || 'HP').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase())
    : '👤';

  const handleNavClick = (section: CorporateNavSection) => {
    onSelectSection(section);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-[320px] sm:max-w-[340px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full flex flex-col justify-between shadow-2xl z-10 overflow-hidden animate-slide-right">
        
        {/* Top Drawer Header with Brand Logo */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          
          {/* Official Agenda HP Brand Logo & Subtitle */}
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <BrandLogo
              size="md"
              subtitle="ERP Corporativo • Plataforma Institucional"
            />
          </div>

          {/* Close Button [✕] */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer shrink-0"
            aria-label="Fechar Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          
          {/* SECTION: PRINCIPAL */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Principal
            </div>

            {/* 1. Calendário (Top Priority) */}
            <button
              type="button"
              onClick={() => handleNavClick('calendario')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'calendario'
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar className={`w-4 h-4 ${activeSection === 'calendario' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Calendário Perpétuo</span>
              </div>
            </button>

            {/* 2. Dashboard */}
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'dashboard'
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutDashboard className={`w-4 h-4 ${activeSection === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Dashboard</span>
              </div>
            </button>

            {/* 3. Mural de Avisos */}
            <button
              type="button"
              onClick={() => handleNavClick('mural')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'mural'
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Megaphone className={`w-4 h-4 ${activeSection === 'mural' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Mural de Avisos</span>
              </div>
              {unreadNoticesCount > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                  {unreadNoticesCount}
                </span>
              )}
            </button>

            {/* 4. Gestor de Tarefas (logo abaixo do Mural de Avisos) */}
            <button
              type="button"
              onClick={() => handleNavClick('tarefas')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'tarefas'
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckSquare className={`w-4 h-4 ${activeSection === 'tarefas' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Gestor de Tarefas</span>
              </div>
              {remindersCount > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                  {remindersCount}
                </span>
              )}
            </button>

            {/* 5. Central de Solicitações */}
            <button
              type="button"
              onClick={() => handleNavClick('solicitacoes')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'solicitacoes'
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <ClipboardList className={`w-4 h-4 ${activeSection === 'solicitacoes' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Central de Solicitações</span>
              </div>
            </button>

            {/* 6. Compartilhar Links */}
            <button
              type="button"
              onClick={() => handleNavClick('compartilhar')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'compartilhar'
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Share2 className={`w-4 h-4 ${activeSection === 'compartilhar' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Compartilhar Links</span>
              </div>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                Link Oficial
              </span>
            </button>
          </div>

          {/* SECTION: GESTÃO COMERCIAL & CLIENTES */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Gestão Comercial
            </div>

            {/* Clientes */}
            <button
              type="button"
              onClick={() => handleNavClick('clientes')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'clientes'
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className={`w-4 h-4 ${activeSection === 'clientes' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Clientes</span>
              </div>
            </button>

            {/* Vendas / Serviços */}
            <button
              type="button"
              onClick={() => handleNavClick('vendas')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'vendas'
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Briefcase className={`w-4 h-4 ${activeSection === 'vendas' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Vendas / Serviços</span>
              </div>
            </button>

            {/* Cobranças */}
            <button
              type="button"
              onClick={() => handleNavClick('cobrancas')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'cobrancas'
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Receipt className={`w-4 h-4 ${activeSection === 'cobrancas' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Cobranças</span>
              </div>
            </button>
          </div>

          {/* SECTION: OPERACIONAL & HORÁRIOS */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Operacional
            </div>

            {/* Expediente (Horários de Trabalho) */}
            <button
              type="button"
              onClick={() => handleNavClick('expediente')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeSection === 'expediente'
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Clock className={`w-4 h-4 ${activeSection === 'expediente' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>Expediente</span>
              </div>
            </button>
          </div>

        </div>

        {/* Bottom Sticky Card (Image 2 Replica) */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between gap-2 p-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/90 dark:border-slate-700 shadow-sm">
            
            {/* User Identity Avatar & Role */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-xs border shrink-0 ${
                isLoggedIn
                  ? 'bg-gradient-to-br from-rose-900 via-rose-950 to-stone-900 text-white border-rose-700/50'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}>
                {userInitials}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {displayName.length > 10 ? `${displayName.slice(0, 8)}...` : displayName}
                </div>
                <div className="text-[10px] font-extrabold uppercase text-slate-400 dark:text-slate-400 tracking-wider">
                  {roleName}
                </div>
              </div>
            </div>

            {/* Segmented Light/Dark Toggle Pill [ ☼ | ☾ ] (Image 2 Replica) */}
            <div className="flex items-center gap-1">
              <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => onToggleTheme(false)}
                  className={`p-1.5 rounded-full transition cursor-pointer ${!isDarkMode ? 'bg-white text-amber-500 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
                  title="Ativar Modo Claro"
                  aria-label="Modo Claro"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleTheme(true)}
                  className={`p-1.5 rounded-full transition cursor-pointer ${isDarkMode ? 'bg-slate-800 text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
                  title="Ativar Modo Escuro"
                  aria-label="Modo Escuro"
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Logout Button [➔] */}
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                title="Sair da Plataforma"
                className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition cursor-pointer"
                aria-label="Sair"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

      </aside>
    </div>
  );
};
