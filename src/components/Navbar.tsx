import React from 'react';
import { UserProfile, AgendaShare } from '../types';
import { BrandLogo } from './BrandLogo';
import {
  Cloud,
  CloudOff,
  User as UserIcon,
  LogOut,
  Share2,
  FileSpreadsheet,
  LogIn,
  ChevronDown,
  Sparkles,
  Users,
  Smartphone,
  Calendar,
  LayoutGrid,
  ShieldCheck
} from 'lucide-react';

interface NavbarProps {
  currentUser: UserProfile | null;
  isOnline?: boolean;
  onOpenAuthModal: () => void;
  onOpenShareModal: () => void;
  onOpenCSVModal: () => void;
  onOpenGoogleCalendarModal: () => void;
  onOpenAndroidModal: () => void;
  onOpenAlarmModal?: () => void;
  onOpenReminders?: () => void;
  remindersCount?: number;
  onOpenTeamContactsModal?: () => void;
  onOpenWidget?: () => void;
  onOpenDeduplicationModal?: () => void;
  duplicateCount?: number;
  onLogout: () => void;
  sharedAgendas: AgendaShare[];
  activeAgendaUid: string | null;
  onSelectAgenda: (uid: string | null) => void;
  onReplaySplash?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  isOnline = true,
  onOpenAuthModal,
  onOpenShareModal,
  onOpenCSVModal,
  onOpenGoogleCalendarModal,
  onOpenAndroidModal,
  onOpenAlarmModal,
  onOpenReminders,
  remindersCount = 0,
  onOpenTeamContactsModal,
  onOpenWidget,
  onOpenDeduplicationModal,
  duplicateCount = 0,
  onLogout,
  sharedAgendas,
  activeAgendaUid,
  onSelectAgenda,
  onReplaySplash
}) => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors w-full">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 h-16 flex items-center justify-between gap-1.5 sm:gap-2">
        
        {/* Modern Brand Logo & Status Badges */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink">
          <button
            onClick={onReplaySplash}
            className="text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-2xl transition transform active:scale-95 min-w-0"
            title="Ver Apresentação e Logo de Abertura"
          >
            <BrandLogo
              size="md"
              subtitle="Calendário Perpétuo & Acesso Individual Protegido"
            />
          </button>

          <div className="hidden lg:flex items-center gap-2">
            {/* Cloud / Local Storage Mode Badge */}
            <button
              type="button"
              onClick={!currentUser ? onOpenAuthModal : undefined}
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition cursor-pointer ${
                currentUser
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
              }`}
              title={currentUser ? `Conectado como ${currentUser.displayName || currentUser.email}` : 'Clique para Fazer Login ou Conectar com o Google'}
            >
              {currentUser ? (
                <>
                  <Cloud className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Sincronizado na Nuvem</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                  <span>Modo Convidado (Offline Ativo)</span>
                </>
              )}
            </button>

            {/* Offline / Online Status Badge */}
            {!isOnline ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-700">
                <CloudOff className="w-3 h-3" />
                <span>Salvo no Dispositivo</span>
              </span>
            ) : (
              <span className="hidden xl:inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Online
              </span>
            )}
          </div>
        </div>

        {/* Agenda Switcher & Action Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 overflow-x-auto no-scrollbar py-0.5">
          
          {/* Shared Agendas Dropdown Selector */}
          {currentUser && sharedAgendas.length > 0 && (
            <div className="relative shrink-0">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="px-2 sm:px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition border border-slate-200 dark:border-slate-700"
              >
                <Users className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden md:inline">
                  {activeAgendaUid ? 'Agenda Compartilhada' : 'Minha Agenda'}
                </span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50 text-xs">
                  <button
                    onClick={() => { onSelectAgenda(null); setDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between ${
                      !activeAgendaUid ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>Minha Agenda Privada</span>
                    {!activeAgendaUid && <span>✓</span>}
                  </button>

                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                  <div className="px-4 py-1 text-[10px] uppercase font-bold text-slate-400">
                    Compartilhadas com você:
                  </div>

                  {sharedAgendas.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => { onSelectAgenda(s.ownerUid); setDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between truncate ${
                        activeAgendaUid === s.ownerUid ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="truncate">{s.ownerEmail}</span>
                      {activeAgendaUid === s.ownerUid && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Share & WhatsApp Invite Button */}
          <button
            onClick={onOpenShareModal}
            title="Convidar e compartilhar via WhatsApp"
            className="p-1.5 sm:px-3 sm:py-1.5 bg-emerald-50 dark:bg-emerald-950/80 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-emerald-200/80 dark:border-emerald-800 shadow-2xs shrink-0"
          >
            <Share2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="hidden lg:inline">Convidar no WhatsApp</span>
            <span className="hidden sm:inline lg:hidden">Convidar</span>
          </button>

          {/* Android App Button */}
          <button
            onClick={onOpenAndroidModal}
            title="Instalar App Android ou copiar link"
            className="p-1.5 sm:px-3 sm:py-1.5 bg-emerald-50 dark:bg-emerald-950/80 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-emerald-200/80 dark:border-emerald-800 shadow-2xs shrink-0"
          >
            <Smartphone className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="hidden sm:inline">App</span>
          </button>

          {/* Team / Agenda de Trabalho Button */}
          {onOpenTeamContactsModal && (
            <button
              onClick={onOpenTeamContactsModal}
              title="Equipe & Contatos (Agenda de Trabalho compartilhada)"
              className="p-1.5 sm:px-3 sm:py-1.5 bg-emerald-50 dark:bg-emerald-950/80 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-emerald-200/80 dark:border-emerald-800 shadow-2xs shrink-0"
            >
              <Users className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="hidden lg:inline">Equipe</span>
            </button>
          )}

          {/* Google Calendar Sync */}
          <button
            onClick={onOpenGoogleCalendarModal}
            title="Sincronizar e exportar para Google Agenda"
            className="p-1.5 sm:px-3 sm:py-1.5 bg-indigo-50 dark:bg-indigo-950/80 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-indigo-200/80 dark:border-indigo-800 shadow-2xs cursor-pointer shrink-0"
          >
            <Calendar className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="hidden md:inline">Google</span>
          </button>

          {/* User Profile / Auth Action */}
          {currentUser ? (
            <div className="flex items-center gap-1 sm:gap-2 pl-1 sm:pl-2 border-l border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={onOpenAuthModal}
                title={`Perfil: ${currentUser.displayName || currentUser.email || 'Usuário'} (clique para gerenciar)`}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-200 dark:border-indigo-800 hover:ring-2 hover:ring-indigo-400 transition cursor-pointer"
              >
                {currentUser.displayName ? currentUser.displayName[0]?.toUpperCase() : 'U'}
              </button>

              <button
                onClick={onLogout}
                title="Sair da conta"
                className="p-1.5 sm:p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              title="Entrar com Conta Google, E-mail ou Convidado"
              className="px-2.5 sm:px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Entrar / Conectar</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
};
