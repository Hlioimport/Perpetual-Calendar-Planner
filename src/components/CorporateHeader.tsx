import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  User,
  Key,
  RefreshCw,
  LogOut,
  LogIn,
  Calendar,
  Check,
  Palette,
  Clock,
  VolumeX,
  Edit2,
  X,
  Pin
} from 'lucide-react';
import { UserProfile, Appointment } from '../types';
import { BrandLogo } from './BrandLogo';

interface CorporateHeaderProps {
  breadcrumb: string;
  title: string;
  onOpenDrawer: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  currentUser: UserProfile | null;
  onOpenProfile: () => void;
  onOpenChangePassword: () => void;
  onClearCache: () => void;
  onLogout: () => void;
  notificationCount?: number;
  alertItems?: Appointment[];
  onOpenNotifications?: () => void;
  onSilenceSound?: () => void;
  onMarkInProgress?: (id: string) => void;
  onMarkCompleted?: (id: string) => void;
  onEditAlert?: (appt: Appointment) => void;
  onOpenReminders?: () => void;
  onLogoClick?: () => void;
  isOnline?: boolean;
  onOpenThemeModal?: () => void;
}

export const CorporateHeader: React.FC<CorporateHeaderProps> = ({
  breadcrumb,
  title,
  onOpenDrawer,
  isDarkMode,
  onToggleTheme,
  currentUser,
  onOpenProfile,
  onOpenChangePassword,
  onClearCache,
  onLogout,
  notificationCount = 0,
  alertItems = [],
  onOpenNotifications,
  onSilenceSound,
  onMarkInProgress,
  onMarkCompleted,
  onEditAlert,
  onOpenReminders,
  onLogoClick,
  isOnline = true,
  onOpenThemeModal
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Display user info when logged in, or Modo Convidado when logged out
  const isLoggedIn = Boolean(
    currentUser && currentUser.uid && !currentUser.displayName?.toLowerCase().includes('convidado')
  );
  const displayName = isLoggedIn
    ? (currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Usuário')
    : 'Modo Convidado';
  const displayEmail = isLoggedIn
    ? (currentUser?.email || 'Conectado')
    : 'Armazenamento Local Offline';
  const roleName = isLoggedIn ? 'SUPERVISOR • AGENDA HP' : 'CONVIDADO • MODO LOCAL';
  const userInitials = isLoggedIn
    ? ((currentUser?.displayName || currentUser?.email || 'HP').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase())
    : '👤';

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Left Side: Brand Logo + Breadcrumb & Title */}
        <div className="flex items-center gap-3 min-w-0 pr-2">
          {/* Official Agenda HP Logo */}
          <button
            type="button"
            onClick={onLogoClick}
            className="cursor-pointer transition transform active:scale-95 shrink-0"
            title="Ir para o Calendário Perpétuo"
          >
            <BrandLogo size="sm" showText={false} />
          </button>

          <div className="flex flex-col justify-center min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500 truncate">
                {breadcrumb}
              </span>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[9px] font-extrabold border border-amber-500/30 uppercase tracking-wider shrink-0">
                  Modo Offline
                </span>
              )}
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate tracking-tight">
              {title}
            </h1>
          </div>
        </div>

        {/* Right Side: Action Icons + Profile Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Hamburger Menu Button */}
          <button
            type="button"
            onClick={onOpenDrawer}
            title="Abrir Menu de Navegação"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center transition shadow-2xs hover:shadow-xs cursor-pointer"
            aria-label="Abrir Menu"
          >
            <Menu className="w-5 h-5 text-slate-700 dark:text-slate-200" />
          </button>

          {/* Theme Switcher Toggle (Light / Dark) */}
          <button
            type="button"
            onClick={() => onToggleTheme()}
            title={isDarkMode ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center transition shadow-2xs hover:shadow-xs cursor-pointer active:scale-95"
            aria-label="Alternar Tema"
          >
            {isDarkMode ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </button>

          {/* Personalização de Cores e Fundo do Projeto */}
          {onOpenThemeModal && (
            <button
              type="button"
              onClick={onOpenThemeModal}
              title="Personalizar Cores dos Tópicos e Cor de Fundo do Projeto"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center transition shadow-2xs hover:shadow-xs cursor-pointer active:scale-95"
              aria-label="Personalizar Cores e Fundo"
            >
              <Palette className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </button>
          )}

          {/* Notifications Bell with Floating Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifDropdownOpen((prev) => !prev);
                onOpenNotifications?.();
              }}
              title="Avisos, Lembretes e Alertas Flutuantes"
              className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition shadow-2xs hover:shadow-xs cursor-pointer ${
                notificationCount > 0
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200'
              }`}
              aria-label="Notificações"
            >
              <Bell className={`w-4 h-4 ${notificationCount > 0 ? 'text-amber-600 dark:text-amber-400 animate-pulse' : 'text-slate-600 dark:text-slate-300'}`} />
              {notificationCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm ring-2 ring-white dark:ring-slate-900">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>

            {notifDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[92vw] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2.5 px-2.5 z-50 animate-scale-in text-left">
                <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Central de Notificações ({alertItems.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {onSilenceSound && alertItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onSilenceSound()}
                        className="px-2 py-1 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg flex items-center gap-1 cursor-pointer"
                        title="Silenciar toque atual"
                      >
                        <VolumeX className="w-3 h-3" />
                        <span>Silenciar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setNotifDropdownOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {alertItems.length === 0 ? (
                  <div className="py-6 px-3 text-center space-y-1.5">
                    <Bell className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Nenhum alerta ativo no ícone no momento.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Alarmes no modo &quot;Simples / Flutuante&quot; ou disparando agora aparecem aqui até você concluir ou excluir.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto py-1.5 space-y-2">
                    {alertItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border text-xs space-y-2 ${
                          item.status === 'in_progress'
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                            : 'bg-purple-50/60 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5 text-indigo-500" />
                                {item.date} • {item.time || 'Agora'}
                              </span>
                              <span className="text-[10px] font-bold">
                                {item.status === 'in_progress' ? '🟡 Em Andamento' : '🟣 Pendente'}
                              </span>
                              <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                                {item.persistentNotification !== false ? (
                                  <>
                                    <Pin className="w-2.5 h-2.5" /> Fixado
                                  </>
                                ) : (
                                  '💬 Flutuante'
                                )}
                              </span>
                            </div>
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {item.title}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.status !== 'in_progress' && onMarkInProgress && (
                            <button
                              type="button"
                              onClick={() => onMarkInProgress(item.id)}
                              className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              🟡 Em Andamento
                            </button>
                          )}
                          {onMarkCompleted && (
                            <button
                              type="button"
                              onClick={() => onMarkCompleted(item.id)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Concluir</span>
                            </button>
                          )}
                          {onEditAlert && (
                            <button
                              type="button"
                              onClick={() => {
                                setNotifDropdownOpen(false);
                                onEditAlert(item);
                              }}
                              className="px-2 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer ml-auto"
                            >
                              <Edit2 className="w-2.5 h-2.5" />
                              <span>Editar</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {onOpenReminders && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        onOpenReminders();
                      }}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Abrir Central de Lembretes
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Badge Pill with Dropdown (Exactly matching Image 1) */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1.5 p-1 pl-1 pr-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition shadow-2xs cursor-pointer group"
              title="Menu do Usuário"
            >
              {/* User Avatar Badge */}
              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-bold text-xs shadow-xs border ${
                isLoggedIn
                  ? 'bg-gradient-to-br from-rose-900 via-rose-950 to-stone-900 text-white border-rose-700/50'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}>
                {userInitials}
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Floating Dropdown Menu (Image 1 replica) */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2.5 px-2 z-50 animate-scale-in text-left">
                
                {/* User Identity Header */}
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                    {displayName}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {displayEmail}
                  </p>
                  <div className="mt-1.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      isLoggedIn
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}>
                      {roleName}
                    </span>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      onOpenProfile();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition cursor-pointer"
                  >
                    <User className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span>{isLoggedIn ? 'Meu Perfil' : 'Entrar / Conectar Conta'}</span>
                  </button>

                  {isLoggedIn && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onOpenChangePassword();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition cursor-pointer"
                    >
                      <Key className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <span>Alterar Senha</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      onClearCache();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span>Limpar Cache</span>
                  </button>
                </div>

                {/* Divider & Action (Login or Logout) */}
                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  {isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Sair da Conta</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl transition cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 text-indigo-500" />
                      <span>Fazer Login / Conectar</span>
                    </button>
                  )}
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
