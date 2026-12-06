import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Mail, Lock, User as UserIcon, LogIn, ArrowRight, ShieldCheck, KeyRound, AlertCircle, CheckCircle2, ExternalLink, UserCheck, X } from 'lucide-react';
import {
  loginWithEmail,
  registerWithEmail,
  sendPasswordReset,
  loginWithGoogle,
  loginAnonymously,
  logoutUser,
  extractFirebaseAuthError,
  ParsedAuthError
} from '../lib/auth';
import { BrandLogo } from './BrandLogo';
import { UserProfile } from '../types';
import { OFFICIAL_APP_DOMAIN } from '../lib/appConfig';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  currentUser?: UserProfile | null;
  onSelectGuest?: () => void;
  onLogout?: () => void;
  initialMode?: AuthMode;
}

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  currentUser,
  onSelectGuest,
  onLogout,
  initialMode = 'login'
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);
  const [email, setEmail] = useState(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('agenda_hp_user_email');
      if (cached) return cached;
    }
    return 'helio.pedro.98@gmail.com';
  });
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [parsedError, setParsedError] = useState<ParsedAuthError | null>(null);
  const [showTechDetails, setShowTechDetails] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [loadingSeconds, setLoadingSeconds] = useState(0);

  // Safety watchdog: loading states can NEVER stay true for more than 7s
  useEffect(() => {
    let watchdog: any;
    if (loading || googleLoading) {
      watchdog = setTimeout(() => {
        setLoading(false);
        setGoogleLoading(false);
      }, 7000);
    }
    return () => {
      if (watchdog) clearTimeout(watchdog);
    };
  }, [loading, googleLoading]);

  // Timer to monitor loading duration so UI can alert user if Firebase network is slow
  useEffect(() => {
    let timer: any;
    if (loading || googleLoading) {
      setLoadingSeconds(0);
      timer = setInterval(() => {
        setLoadingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setLoadingSeconds(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [loading, googleLoading]);

  if (!isOpen) return null;

  const handleModeSwitch = (newMode: AuthMode) => {
    setMode(newMode);
    setParsedError(null);
    setShowTechDetails(false);
    setResetSent(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      setParsedError({
        code: 'auth/missing-email',
        userMessage: 'Por favor, informe seu endereço de e-mail no campo acima.',
        isInternalError: false,
        suggestedAction: mode === 'register' ? 'register' : 'login'
      });
      return;
    }

    if (mode !== 'forgot' && !cleanPassword) {
      setParsedError({
        code: 'auth/missing-password',
        userMessage: 'Por favor, digite sua senha de acesso no campo de senha.',
        isInternalError: false,
        suggestedAction: mode === 'register' ? 'register' : 'login'
      });
      return;
    }

    setParsedError(null);
    setShowTechDetails(false);
    setLoading(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(cleanEmail, cleanPassword);
        onSuccess('Login realizado com sucesso! Sua agenda está sincronizada na nuvem.');
        onClose();
      } else if (mode === 'register') {
        if (cleanPassword.length < 6) {
          throw new Error('A senha deve ter pelo menos 6 caracteres.');
        }
        await registerWithEmail(cleanEmail, cleanPassword, name);
        onSuccess('Conta criada com sucesso! Sua agenda privada está pronta.');
        onClose();
      } else if (mode === 'forgot') {
        await sendPasswordReset(cleanEmail);
        setResetSent(true);
        onSuccess(`E-mail de recuperação enviado para ${cleanEmail}. Verifique sua caixa de entrada.`);
      }
    } catch (err: any) {
      console.warn('AuthModal caught error during submit:', err);
      // Ensure error is safely parsed and unwrapped
      const parsed = err.parsedError || extractFirebaseAuthError(err);
      setParsedError(parsed);
    } finally {
      // Guaranteed execution: never freezes loading button
      setLoading(false);
    }
  };

  const isLocalOrApk = typeof window !== 'undefined' && (
    window.location.protocol === 'file:' ||
    window.location.origin === 'null' ||
    window.location.hostname === '' ||
    /wv|WebView/i.test(navigator.userAgent)
  );

  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleInstantPasswordReset = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setParsedError({
        code: 'auth/missing-email',
        userMessage: 'Por favor, informe seu endereço de e-mail no campo acima para receber o link de criação de senha.',
        isInternalError: false,
        suggestedAction: 'reset'
      });
      return;
    }
    setLoading(true);
    setParsedError(null);
    try {
      await sendPasswordReset(cleanEmail);
      setResetSent(true);
      setMode('forgot');
      onSuccess(`E-mail com link enviado para ${cleanEmail}! Abra sua caixa de entrada para criar sua senha de acesso.`);
    } catch (err: any) {
      const parsed = err.parsedError || extractFirebaseAuthError(err);
      setParsedError(parsed);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (loading || googleLoading) return;

    if (isLocalOrApk) {
      setParsedError({
        code: 'auth/webview-not-supported',
        userMessage: 'O Google não permite login com botão pop-up dentro de APKs locais ou WebViews por diretriz de segurança oficial (Error 403 disallowed_useragent). Para entrar neste APK, use seu E-mail e crie uma senha no botão "Definir Senha" abaixo, ou use o Modo Convidado!',
        isInternalError: false,
        suggestedAction: 'reset'
      });
      return;
    }

    if (isIframe) {
      // On mobile Chrome inside AI Studio preview iframe, popup is suppressed silently.
      // Immediately open app in full browser tab where Google popup & redirect succeed 100%!
      try {
        window.open(window.location.href, '_blank');
      } catch {}
      setParsedError({
        code: 'auth/iframe-google-blocked',
        userMessage: 'Abrimos o aplicativo em uma Nova Aba cheia do navegador no seu celular para que você possa conectar com sua Conta Google sem bloqueio de pop-up do iframe!',
        technicalDetails: 'Iframe cross-origin popup blocked by mobile browser',
        isInternalError: false,
        suggestedAction: 'open_tab'
      });
      return;
    }

    setParsedError(null);
    setShowTechDetails(false);
    setGoogleLoading(true);
    try {
      const res = await loginWithGoogle();
      if (res && res.user) {
        onSuccess('Autenticado via Google com sucesso!');
        onClose();
      }
    } catch (err: any) {
      console.warn('Google auth error caught:', err);
      const parsed = err.parsedError || extractFirebaseAuthError(err);
      setParsedError(parsed);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    setParsedError(null);
    setLoading(true);
    try {
      if (onSelectGuest) {
        onSelectGuest();
      }
      const user = await loginAnonymously();
      if (user) {
        onSuccess('Entrou no Modo Convidado via Firebase.');
      } else {
        onSuccess('Modo Convidado ativado! Teste o app diretamente no dispositivo.');
      }
      onClose();
    } catch (err: any) {
      console.warn('Guest login fallback error:', err);
      if (onSelectGuest) {
        onSelectGuest();
      }
      onSuccess('Modo Convidado ativado localmente!');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header Branding */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <BrandLogo size="sm" subtitle="Acesso Individual Protegido" />
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0 cursor-pointer"
            aria-label="Fechar"
            title="Fechar janela (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          {/* Iframe AI Studio Preview Banner */}
          {isIframe && !currentUser && (
            <div className="p-3 bg-gradient-to-r from-indigo-900/90 to-purple-900/90 border border-indigo-400/40 rounded-2xl text-xs text-indigo-100 flex items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base shrink-0">🖥️</span>
                <div className="min-w-0">
                  <p className="font-bold text-[11px] text-white leading-tight">Pré-visualização AI Studio</p>
                  <p className="text-[10px] text-indigo-200 truncate">Você pode entrar com E-mail ou abrir em nova aba para Google.</p>
                </div>
              </div>
              <a
                href={typeof window !== 'undefined' ? window.location.href : '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-black rounded-xl text-[10px] shrink-0 inline-flex items-center gap-1 shadow-xs transition"
              >
                <span>Nova Aba</span>
                <ExternalLink className="w-3 h-3 text-slate-950" />
              </a>
            </div>
          )}

          {/* User Logged In Card if user is already signed in */}
          {currentUser && (
            <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/60 rounded-2xl border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {currentUser.displayName ? currentUser.displayName[0]?.toUpperCase() : 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {currentUser.displayName || 'Usuário Conectado'}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono">
                    {currentUser.email || 'Modo Convidado'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (onLogout) {
                    onLogout();
                  } else {
                    await logoutUser();
                  }
                  onClose();
                }}
                className="px-2.5 py-1.5 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-800 shrink-0 cursor-pointer"
              >
                Sair da conta
              </button>
            </div>
          )}

          {/* Header Tabs */}
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {mode === 'login' && 'Entrar na sua Agenda'}
              {mode === 'register' && 'Criar Conta Individual'}
              {mode === 'forgot' && 'Recuperar Senha'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Sua agenda perpétua protegida por E-mail/Senha, Google ou Convidado
            </p>
          </div>

          {/* Intelligent, Actionable Error Card */}
          {parsedError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 space-y-2.5 animate-fade-in">
              <div className="flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <p className="font-medium leading-relaxed">{parsedError.userMessage}</p>
                  
                    {/* Intelligent 1-Click Action Recovery */}
                  <div className="pt-0.5 flex flex-wrap gap-2">
                    {/* Specialized helper for auth/unauthorized-domain */}
                    {parsedError.code === 'auth/unauthorized-domain' && (
                      <div className="w-full p-3 bg-white/90 dark:bg-slate-900/90 rounded-xl border border-rose-300 dark:border-rose-700/60 space-y-2 text-xs">
                        <div className="font-bold text-rose-900 dark:text-rose-200 flex items-center justify-between">
                          <span>Como Liberar no Firebase (30 segundos):</span>
                          <span className="text-[10px] bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full font-mono font-bold">
                            Projeto jaunty-ripsaw-5zp2g
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          Adicione o domínio abaixo em <strong>Domínios Autorizados</strong> no Firebase Console para liberar o login online no APK e na Web:
                        </p>
                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg font-mono text-[11px] text-slate-800 dark:text-slate-200">
                          <span className="truncate flex-1 px-1 select-all font-semibold">
                            {typeof window !== 'undefined' ? (window.location.hostname || OFFICIAL_APP_DOMAIN) : OFFICIAL_APP_DOMAIN}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const dom = typeof window !== 'undefined' ? (window.location.hostname || OFFICIAL_APP_DOMAIN) : OFFICIAL_APP_DOMAIN;
                              navigator.clipboard.writeText(dom);
                              setResetSent(true);
                              setTimeout(() => setResetSent(false), 2500);
                            }}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold shrink-0 transition cursor-pointer"
                          >
                            {resetSent ? '✓ Copiado!' : 'Copiar Domínio'}
                          </button>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <a
                            href="https://console.firebase.google.com/project/jaunty-ripsaw-5zp2g/authentication/settings"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            <span>Abrir Firebase Console ➔ Domínios</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )}

                    {parsedError.suggestedAction === 'register' && mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => handleModeSwitch('register')}
                        className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700/60 px-2.5 py-1.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                      >
                        <span>Criar nova conta agora</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}

                    {parsedError.suggestedAction === 'login' && mode === 'register' && (
                      <button
                        type="button"
                        onClick={() => handleModeSwitch('login')}
                        className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700/60 px-2.5 py-1.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                      >
                        <span>Fazer login nesta conta</span>
                        <LogIn className="w-3 h-3" />
                      </button>
                    )}

                    {(parsedError.suggestedAction === 'guest' || parsedError.isInternalError || parsedError.code === 'auth/unauthorized-domain') && (
                      <button
                        type="button"
                        onClick={handleGuestSignIn}
                        className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 px-3 py-2 rounded-xl transition inline-flex items-center gap-1.5 shadow-md cursor-pointer transform active:scale-98"
                      >
                        <UserCheck className="w-4 h-4 text-emerald-100" />
                        <span>Entrar via Modo Convidado (Usar App Agora Sem Bloqueio)</span>
                      </button>
                    )}

                    {parsedError.suggestedAction === 'reset' && mode !== 'forgot' && (
                      <div className="flex flex-wrap gap-2">
                        {email.trim() && (
                          <button
                            type="button"
                            onClick={handleInstantPasswordReset}
                            className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-xl transition inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Definir Senha para {email.trim()} (Receber no E-mail)</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleModeSwitch('forgot')}
                          className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700/60 px-2.5 py-1.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>Recuperar / Definir Senha</span>
                        </button>
                      </div>
                    )}

                    {parsedError.suggestedAction === 'open_tab' && (
                      <a
                        href={typeof window !== 'undefined' ? window.location.href : '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700/60 px-2.5 py-1.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition inline-flex items-center gap-1 shadow-2xs"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Abrir em Nova Aba</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Diagnostic code accordion for developers or advanced inspection */}
              {parsedError.technicalDetails && (
                <div className="pt-1.5 border-t border-rose-200/60 dark:border-rose-800/40">
                  <button
                    type="button"
                    onClick={() => setShowTechDetails(!showTechDetails)}
                    className="text-[10px] text-rose-600 dark:text-rose-400 hover:underline font-mono cursor-pointer"
                  >
                    {showTechDetails ? '▲ Ocultar detalhes do erro' : '▼ Detalhes técnicos da resposta'}
                  </button>
                  {showTechDetails && (
                    <div className="mt-1.5 p-2 bg-rose-100/70 dark:bg-rose-950/70 rounded-lg text-[10px] font-mono text-rose-900 dark:text-rose-200 break-all select-all">
                      <div><strong>Código:</strong> {parsedError.code}</div>
                      <div><strong>Diagnóstico:</strong> {parsedError.technicalDetails}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Slow Network Indicator Note */}
          {loading && loadingSeconds >= 4 && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2 animate-fade-in">
              <span>Aguardando resposta do Firebase ({loadingSeconds}s)...</span>
              <button
                type="button"
                onClick={handleGuestSignIn}
                className="text-amber-900 dark:text-amber-100 font-bold underline shrink-0 cursor-pointer"
              >
                Pular para Convidado
              </button>
            </div>
          )}

        {resetSent && mode === 'forgot' ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">E-mail de redefinição enviado!</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enviamos um link para <strong className="text-slate-900 dark:text-slate-200">{email}</strong> para que você possa redefinir sua senha com segurança.
            </p>
            <button
              onClick={() => handleModeSwitch('login')}
              className="mt-2 w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              Voltar para o Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Seu Nome
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: Hélio Pedro"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Senha
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('forgot')}
                      className="text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-medium hover:underline cursor-pointer"
                    >
                      Esqueci minha senha?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  {/* Eye Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Esconder senha' : 'Mostrar senha'}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === 'login' && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1 leading-relaxed">
                    <span>💡</span>
                    <span>
                      Costumava entrar com <strong>Google</strong> no PC? Clique em{' '}
                      <button
                        type="button"
                        onClick={() => handleModeSwitch('forgot')}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer"
                      >
                        Esqueci minha senha
                      </button>{' '}
                      para criar uma senha para seu Gmail e poder acessar direto no APK!
                    </span>
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Conectando com Firebase...</span>
                  </div>
                ) : (
                  <>
                    {mode === 'login' && (
                      <>
                        <span>Entrar na Agenda</span>
                        <LogIn className="w-4 h-4" />
                      </>
                    )}
                    {mode === 'register' && (
                      <>
                        <span>Criar Conta Segura</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                    {mode === 'forgot' && (
                      <>
                        <span>Enviar Link de Recuperação</span>
                        <KeyRound className="w-4 h-4" />
                      </>
                    )}
                  </>
                )}
              </button>

              {/* Modo Convidado: Always clickable, never freezes */}
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handleGuestSignIn}
                  className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition shadow-2xs cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Ignorar Login (Modo Convidado / Testar App)</span>
                </button>
              )}
            </div>
          </form>
        )}

        {/* Google Auth & Switch Mode */}
        {mode !== 'forgot' && (
          <div className="mt-5 space-y-3">
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              <span className="bg-white dark:bg-slate-900 px-3 text-[11px] text-slate-400 uppercase font-medium absolute">
                ou acesse com
              </span>
            </div>

            {isLocalOrApk && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Modo APK / Arquivo Local Detectado</span>
                </div>
                <p className="leading-relaxed">
                  O Google desativa pop-up em WebViews locais (Erro 403). Para acessar no APK ou celular offline, use <strong>E-mail e Senha</strong> (ou o <strong>Modo Convidado</strong>). Se você usava Conta Google no PC, clique em &quot;Esqueci minha senha&quot; acima para criar uma senha para o seu Gmail!
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading || googleLoading}
              className="w-full py-2.5 px-4 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {googleLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <span>Conectando com Google...</span>
                </div>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isIframe ? 'Continuar com Google (Abre em Nova Aba)' : 'Continuar com Google'}</span>
                </>
              )}
            </button>

            <a
              href={typeof window !== 'undefined' ? window.location.href : '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 text-[11px] text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl font-medium flex items-center justify-center gap-1.5 transition text-center"
            >
              <span>Abrir App em Nova Aba (Evita Bloqueador de Pop-ups)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        </div>

        {/* Sticky Footer Switch */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 text-center space-y-2 shrink-0">
          {mode === 'login' ? (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Ainda não tem uma conta?{' '}
              <button
                type="button"
                onClick={() => handleModeSwitch('register')}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
              >
                Cadastre-se grátis
              </button>
            </p>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Já tem uma conta cadastrada?{' '}
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
              >
                Faça login
              </button>
            </p>
          )}

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleGuestSignIn}
              className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
            >
              Ignorar Login (Modo Convidado)
            </button>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <button
              type="button"
              onClick={onClose}
              className="text-[11px] text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
