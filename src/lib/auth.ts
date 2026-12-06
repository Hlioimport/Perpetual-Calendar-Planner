import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  updateProfile,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  User
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { UserProfile } from '../types';
import firebaseConfigJson from '../../firebase-applet-config.json';

const FIREBASE_API_KEY = (firebaseConfigJson as any).apiKey;

// Persistent OAuth access token across page reloads and redirect flows
const STORAGE_KEY_TOKEN = 'agenda_hp_google_token';
const STORAGE_KEY_USER_PROFILE = 'agenda_hp_user_profile';

const authSubscribers = new Set<(user: UserProfile | null) => void>();

export const notifyAuthSubscribers = (user: UserProfile | null) => {
  authSubscribers.forEach((cb) => {
    try { cb(user); } catch (e) { console.warn('Auth subscriber error:', e); }
  });
};

const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(STORAGE_KEY_TOKEN) || localStorage.getItem(STORAGE_KEY_TOKEN);
  } catch {
    return null;
  }
};

let cachedGoogleAccessToken: string | null = getStoredToken();

export const getGoogleAccessToken = (): string | null => {
  if (!cachedGoogleAccessToken && typeof window !== 'undefined') {
    cachedGoogleAccessToken = getStoredToken();
  }
  return cachedGoogleAccessToken;
};

export const setGoogleAccessToken = (token: string | null) => {
  cachedGoogleAccessToken = token;
  if (typeof window !== 'undefined') {
    try {
      if (token) {
        sessionStorage.setItem(STORAGE_KEY_TOKEN, token);
        localStorage.setItem(STORAGE_KEY_TOKEN, token);
      } else {
        sessionStorage.removeItem(STORAGE_KEY_TOKEN);
        localStorage.removeItem(STORAGE_KEY_TOKEN);
      }
    } catch {}
  }
};

export const getCachedUserProfile = (): UserProfile | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER_PROFILE) || sessionStorage.getItem(STORAGE_KEY_USER_PROFILE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.uid) return parsed;
    }
  } catch {}
  return null;
};

export const setCachedUserProfile = (profile: UserProfile | null) => {
  if (typeof window === 'undefined') return;
  try {
    if (profile && profile.uid) {
      const json = JSON.stringify(profile);
      localStorage.setItem(STORAGE_KEY_USER_PROFILE, json);
      sessionStorage.setItem(STORAGE_KEY_USER_PROFILE, json);
    } else {
      localStorage.removeItem(STORAGE_KEY_USER_PROFILE);
      sessionStorage.removeItem(STORAGE_KEY_USER_PROFILE);
    }
  } catch {}
};

export const subscribeToAuthChanges = (callback: (user: UserProfile | null) => void) => {
  authSubscribers.add(callback);

  // Deliver cached user immediately if available
  const cached = getCachedUserProfile();
  if (cached) {
    callback(cached);
  }

  // Listen for redirect results if the user returned from a redirect sign-in flow
  if (typeof window !== 'undefined') {
    getRedirectResult(auth)
      .then((res) => {
        if (res) {
          const credential = GoogleAuthProvider.credentialFromResult(res);
          if (credential?.accessToken) {
            setGoogleAccessToken(credential.accessToken);
          }
        }
      })
      .catch((err) => {
        console.warn('Redirect sign-in check failed:', err);
      });
  }

  const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.isAnonymous ? 'Modo Convidado' : (user.displayName || user.email?.split('@')[0] || 'Usuário'),
        photoURL: user.photoURL
      };
      setCachedUserProfile(profile);
      callback(profile);
    } else {
      // Only clear if not logged in via valid REST fallback profile
      const stored = getCachedUserProfile();
      if (!stored || stored.uid.startsWith('rest_')) {
        // keep REST cached profile active
      } else {
        cachedGoogleAccessToken = null;
        setCachedUserProfile(null);
        callback(null);
      }
    }
  });

  return () => {
    authSubscribers.delete(callback);
    unsubscribe();
  };
};

export interface ParsedAuthError {
  code: string;
  userMessage: string;
  technicalDetails?: string;
  isInternalError: boolean;
  suggestedAction?: 'register' | 'login' | 'guest' | 'reset' | 'open_tab';
}

/**
 * Extracts and humanizes Firebase Auth errors, specifically resolving
 * "auth/internal-error" by inspecting nested customData, _tokenResponse,
 * and originalError so the user gets actionable feedback rather than a generic crash.
 */
export const extractFirebaseAuthError = (err: any): ParsedAuthError => {
  if (!err) {
    return {
      code: 'unknown',
      userMessage: 'Ocorreu um erro inesperado ao autenticar. Tente novamente.',
      isInternalError: false
    };
  }

  const rawCode = typeof err.code === 'string' ? err.code : '';
  const rawMessage = typeof err.message === 'string' ? err.message : '';

  // Extract nested Identity Toolkit API error message from _tokenResponse or serverResponse
  let serverMessage = '';
  if (err.customData) {
    const tokenResp = err.customData._tokenResponse;
    if (tokenResp?.error) {
      if (typeof tokenResp.error === 'string') {
        serverMessage = tokenResp.error;
      } else if (tokenResp.error.message) {
        serverMessage = tokenResp.error.message;
      }
    } else if (typeof err.customData.serverResponse === 'string') {
      serverMessage = err.customData.serverResponse;
    }
  }

  // Extract browser storage / DOMException / network errors wrapped inside customData
  const originalError = err.customData?.originalError || err.cause;
  const originalMessage = originalError?.message ? String(originalError.message) : '';

  const serverUpper = (serverMessage || '').toUpperCase();
  const rawMsgLower = (rawMessage || '').toLowerCase();

  // 1. Identity Toolkit specific token response errors
  if (
    serverUpper.includes('INVALID_LOGIN_CREDENTIALS') ||
    serverUpper.includes('INVALID_PASSWORD') ||
    serverUpper.includes('EMAIL_NOT_FOUND')
  ) {
    return {
      code: 'auth/invalid-credential',
      userMessage: 'E-mail ou senha incorretos. Se você costuma entrar pelo Google no computador, seu e-mail ainda não tem uma senha definida no app. Clique em "Definir Senha" abaixo para receber um link no Gmail e cadastrar sua senha para o APK!',
      technicalDetails: serverMessage || 'INVALID_LOGIN_CREDENTIALS',
      isInternalError: false,
      suggestedAction: 'reset'
    };
  }

  if (serverUpper.includes('EMAIL_EXISTS')) {
    return {
      code: 'auth/email-already-in-use',
      userMessage: 'Este e-mail já está cadastrado no sistema (ou foi vinculado via Google). Para criar uma senha de acesso ao APK e manter seus compromissos, clique em "Definir Senha" abaixo.',
      technicalDetails: serverMessage || 'EMAIL_EXISTS',
      isInternalError: false,
      suggestedAction: 'reset'
    };
  }

  if (serverUpper.includes('OPERATION_NOT_ALLOWED')) {
    return {
      code: 'auth/operation-not-allowed',
      userMessage: 'O provedor E-mail/Senha precisa estar ativado no Firebase Console (Authentication > Sign-in method). Você também pode usar a Conta Google ou o Modo Convidado.',
      technicalDetails: serverMessage || 'OPERATION_NOT_ALLOWED',
      isInternalError: false,
      suggestedAction: 'guest'
    };
  }

  if (serverUpper.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) {
    return {
      code: 'auth/too-many-requests',
      userMessage: 'Acesso temporariamente bloqueado por muitas tentativas incorretas. Aguarde alguns minutos ou redefina sua senha.',
      technicalDetails: serverMessage || 'TOO_MANY_ATTEMPTS_TRY_LATER',
      isInternalError: false,
      suggestedAction: 'reset'
    };
  }

  if (serverUpper.includes('USER_DISABLED')) {
    return {
      code: 'auth/user-disabled',
      userMessage: 'Esta conta foi desativada pelo administrador do Firebase.',
      technicalDetails: serverMessage || 'USER_DISABLED',
      isInternalError: false
    };
  }

  if (serverUpper.includes('API_KEY') || serverUpper.includes('PROJECT_NOT_FOUND')) {
    return {
      code: 'auth/api-key-error',
      userMessage: 'A chave de API ou projeto do Firebase precisa de revisão no Google Cloud Console.',
      technicalDetails: serverMessage || 'API_KEY_ERROR',
      isInternalError: true,
      suggestedAction: 'guest'
    };
  }

  // 2. Standard Firebase Auth Code mappings
  switch (rawCode) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code: rawCode,
        userMessage: 'E-mail ou senha incorretos. Se você costuma entrar pelo Google no computador, use o botão "Definir Senha" abaixo para receber um link no seu e-mail e criar a senha do APK!',
        technicalDetails: rawCode,
        isInternalError: false,
        suggestedAction: 'reset'
      };

    case 'auth/email-already-in-use':
      return {
        code: rawCode,
        userMessage: 'Este e-mail já está cadastrado (inclusive se já usou Conta Google). Para cadastrar uma senha para o APK, clique em "Definir Senha" abaixo.',
        technicalDetails: rawCode,
        isInternalError: false,
        suggestedAction: 'reset'
      };

    case 'auth/weak-password':
      return {
        code: rawCode,
        userMessage: 'A senha é muito fraca. Digite pelo menos 6 caracteres.',
        technicalDetails: rawCode,
        isInternalError: false
      };

    case 'auth/invalid-email':
      return {
        code: rawCode,
        userMessage: 'Endereço de e-mail inválido. Por favor, verifique se digitou corretamente (ex: usuario@email.com).',
        technicalDetails: rawCode,
        isInternalError: false
      };

    case 'auth/missing-password':
      return {
        code: rawCode,
        userMessage: 'Por favor, informe sua senha.',
        technicalDetails: rawCode,
        isInternalError: false
      };

    case 'auth/missing-email':
      return {
        code: rawCode,
        userMessage: 'Por favor, informe seu endereço de e-mail.',
        technicalDetails: rawCode,
        isInternalError: false
      };

    case 'auth/operation-not-allowed':
      return {
        code: rawCode,
        userMessage: 'O provedor E-mail/Senha não está ativado no Firebase Console (Authentication > Sign-in method). Você pode acessar pelo Modo Convidado ou Google.',
        technicalDetails: rawCode,
        isInternalError: false,
        suggestedAction: 'guest'
      };

    case 'auth/network-request-failed':
      return {
        code: rawCode,
        userMessage: 'Falha de conexão com os servidores do Firebase. Verifique sua internet ou desative bloqueadores de anúncios que possam bloquear o domínio do Firebase.',
        technicalDetails: rawCode,
        isInternalError: false,
        suggestedAction: 'guest'
      };

    case 'auth/too-many-requests':
      return {
        code: rawCode,
        userMessage: 'Muitas tentativas consecutivas. Aguarde alguns minutos antes de tentar novamente.',
        technicalDetails: rawCode,
        isInternalError: false,
        suggestedAction: 'reset'
      };

    case 'auth/user-disabled':
      return {
        code: rawCode,
        userMessage: 'Esta conta foi desativada.',
        technicalDetails: rawCode,
        isInternalError: false
      };

    case 'auth/popup-blocked':
      return {
        code: rawCode,
        userMessage: 'O pop-up de login do Google foi bloqueado pelo navegador. Permita pop-ups ou abra a aplicação em uma nova aba.',
        technicalDetails: rawCode,
        isInternalError: false,
        suggestedAction: 'open_tab'
      };

    case 'auth/popup-closed-by-user':
      return {
        code: rawCode,
        userMessage: 'A janela do Google foi fechada antes de concluir o login.',
        technicalDetails: rawCode,
        isInternalError: false
      };

    case 'auth/argument-error':
      return {
        code: rawCode,
        userMessage: 'Por favor, informe seu e-mail e senha antes de continuar.',
        technicalDetails: originalMessage || serverMessage || 'auth/argument-error: parâmetros ausentes ou incompletos',
        isInternalError: false,
        suggestedAction: 'register'
      };

    case 'auth/unauthorized-domain':
      return {
        code: rawCode,
        userMessage: 'Este domínio precisa estar na lista de Domínios Autorizados no Firebase Console (Authentication > Configurações > Domínios autorizados).',
        technicalDetails: rawCode,
        isInternalError: true,
        suggestedAction: 'guest'
      };

    case 'auth/timeout':
      return {
        code: rawCode,
        userMessage: 'O servidor do Firebase demorou para responder. Verifique sua conexão ou continue usando o Modo Convidado.',
        technicalDetails: 'Connection timeout after 15s',
        isInternalError: false,
        suggestedAction: 'guest'
      };

    case 'auth/internal-error': {
      // Check if originalError had storage / IndexedDB / Quota issue
      if (
        originalMessage.toLowerCase().includes('indexeddb') ||
        originalMessage.toLowerCase().includes('quota') ||
        originalMessage.toLowerCase().includes('storage') ||
        rawMsgLower.includes('indexeddb')
      ) {
        return {
          code: rawCode,
          userMessage: 'O navegador restringiu o armazenamento de sessão local. Experimente abrir o app em uma nova aba fora do iframe.',
          technicalDetails: originalMessage || 'IndexedDB/Storage restricted in current environment',
          isInternalError: true,
          suggestedAction: 'open_tab'
        };
      }

      return {
        code: rawCode,
        userMessage: 'O Firebase retornou um erro interno (auth/internal-error). Isso pode ocorrer por credenciais não reconhecidas, atraso de propagação no Google Cloud ou bloqueador de requisições. Você pode continuar usando a agenda no Modo Convidado.',
        technicalDetails: serverMessage || originalMessage || rawMessage || 'auth/internal-error',
        isInternalError: true,
        suggestedAction: 'guest'
      };
    }

    default:
      return {
        code: rawCode || 'auth/unknown',
        userMessage: rawMessage ? `Erro ao autenticar: ${rawMessage}` : 'Ocorreu um erro ao processar a autenticação. Você pode tentar novamente ou acessar no Modo Convidado.',
        technicalDetails: serverMessage || rawMessage || rawCode,
        isInternalError: false,
        suggestedAction: 'guest'
      };
  }
};

// Helper for timeout safeguard so async Firebase calls never hang the UI indefinitely
const withAuthTimeout = <T>(promise: Promise<T>, timeoutMs = 15000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => {
        const timeoutErr = new Error('Tempo limite excedido ao comunicar com o Firebase.');
        (timeoutErr as any).code = 'auth/timeout';
        reject(timeoutErr);
      }, timeoutMs);
    })
  ]);
};

// Direct REST API Fallbacks using Firebase Identity Toolkit (bypasses browser domain restrictions)
async function restSignInWithPassword(email: string, pass: string): Promise<any> {
  const resp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass, returnSecureToken: true })
    }
  );
  const data = await resp.json();
  if (!resp.ok || data.error) {
    const errMsg = data.error?.message || 'Falha ao autenticar via REST';
    const fakeErr: any = new Error(errMsg);
    fakeErr.code = `auth/${errMsg.toLowerCase().replace(/_/g, '-')}`;
    fakeErr.customData = { _tokenResponse: { error: errMsg } };
    throw fakeErr;
  }
  const profile: UserProfile = {
    uid: data.localId,
    email: data.email,
    displayName: data.displayName || data.email?.split('@')[0] || 'Usuário',
    photoURL: null
  };
  setCachedUserProfile(profile);
  notifyAuthSubscribers(profile);
  return { ...profile, isRestUser: true };
}

async function restSignUpWithPassword(email: string, pass: string, name?: string): Promise<any> {
  const resp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass, returnSecureToken: true })
    }
  );
  const data = await resp.json();
  if (!resp.ok || data.error) {
    const errMsg = data.error?.message || 'Falha ao cadastrar via REST';
    const fakeErr: any = new Error(errMsg);
    fakeErr.code = `auth/${errMsg.toLowerCase().replace(/_/g, '-')}`;
    fakeErr.customData = { _tokenResponse: { error: errMsg } };
    throw fakeErr;
  }
  const profile: UserProfile = {
    uid: data.localId,
    email: data.email,
    displayName: name || data.displayName || data.email?.split('@')[0] || 'Usuário',
    photoURL: null
  };
  setCachedUserProfile(profile);
  notifyAuthSubscribers(profile);
  return { ...profile, isRestUser: true };
}

async function restSendPasswordReset(email: string): Promise<void> {
  const resp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email })
    }
  );
  const data = await resp.json();
  if (!resp.ok || data.error) {
    const errMsg = data.error?.message || 'Falha ao enviar e-mail de redefinição';
    const fakeErr: any = new Error(errMsg);
    fakeErr.code = `auth/${errMsg.toLowerCase().replace(/_/g, '-')}`;
    fakeErr.customData = { _tokenResponse: { error: errMsg } };
    throw fakeErr;
  }
}

export const loginWithEmail = async (email: string, pass: string) => {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = pass || '';

  if (!cleanEmail) {
    const err = new Error('Por favor, informe seu endereço de e-mail.');
    (err as any).code = 'auth/missing-email';
    throw err;
  }
  if (!cleanPass) {
    const err = new Error('Por favor, informe sua senha.');
    (err as any).code = 'auth/missing-password';
    throw err;
  }

  try {
    const result = await withAuthTimeout(signInWithEmailAndPassword(auth, cleanEmail, cleanPass));
    return result.user;
  } catch (err: any) {
    console.warn('Firebase loginWithEmail error raw:', err);
    // If Web SDK is blocked by domain authorization, storage, or iframe, fallback to direct REST API
    if (
      err.code === 'auth/unauthorized-domain' ||
      err.code === 'auth/internal-error' ||
      err.code === 'auth/network-request-failed' ||
      (typeof window !== 'undefined' && window.self !== window.top)
    ) {
      try {
        console.info('[Auth] Trying REST Identity Toolkit fallback for email login...');
        return await restSignInWithPassword(cleanEmail, cleanPass);
      } catch (restErr: any) {
        err = restErr;
      }
    }
    const parsed = extractFirebaseAuthError(err);
    const enriched = new Error(parsed.userMessage);
    (enriched as any).code = err.code || parsed.code;
    (enriched as any).customData = err.customData;
    (enriched as any).technicalDetails = parsed.technicalDetails;
    (enriched as any).parsedError = parsed;
    throw enriched;
  }
};

export const registerWithEmail = async (email: string, pass: string, name?: string) => {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = pass || '';
  const cleanName = (name || '').trim();

  if (!cleanEmail) {
    const err = new Error('Por favor, informe seu endereço de e-mail.');
    (err as any).code = 'auth/missing-email';
    throw err;
  }
  if (!cleanPass || cleanPass.length < 6) {
    const err = new Error('A senha deve conter no mínimo 6 caracteres.');
    (err as any).code = 'auth/weak-password';
    throw err;
  }

  try {
    const result = await withAuthTimeout(createUserWithEmailAndPassword(auth, cleanEmail, cleanPass));
    if (cleanName && result.user) {
      try {
        await updateProfile(result.user, { displayName: cleanName });
      } catch (profileErr) {
        console.warn('Could not update profile displayName, but account was created:', profileErr);
      }
    }
    return result.user;
  } catch (err: any) {
    console.warn('Firebase registerWithEmail error raw:', err);
    if (
      err.code === 'auth/unauthorized-domain' ||
      err.code === 'auth/internal-error' ||
      err.code === 'auth/network-request-failed' ||
      (typeof window !== 'undefined' && window.self !== window.top)
    ) {
      try {
        console.info('[Auth] Trying REST Identity Toolkit fallback for email registration...');
        return await restSignUpWithPassword(cleanEmail, cleanPass, cleanName);
      } catch (restErr: any) {
        err = restErr;
      }
    }
    const parsed = extractFirebaseAuthError(err);
    const enriched = new Error(parsed.userMessage);
    (enriched as any).code = err.code || parsed.code;
    (enriched as any).customData = err.customData;
    (enriched as any).technicalDetails = parsed.technicalDetails;
    (enriched as any).parsedError = parsed;
    throw enriched;
  }
};

export const sendPasswordReset = async (email: string) => {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail) {
    const err = new Error('Por favor, informe seu endereço de e-mail.');
    (err as any).code = 'auth/missing-email';
    throw err;
  }

  try {
    await withAuthTimeout(sendPasswordResetEmail(auth, cleanEmail));
  } catch (err: any) {
    console.warn('Firebase sendPasswordReset error raw:', err);
    if (
      err.code === 'auth/unauthorized-domain' ||
      err.code === 'auth/internal-error' ||
      err.code === 'auth/network-request-failed' ||
      (typeof window !== 'undefined' && window.self !== window.top)
    ) {
      try {
        console.info('[Auth] Trying REST Identity Toolkit fallback for password reset...');
        await restSendPasswordReset(cleanEmail);
        return;
      } catch (restErr: any) {
        err = restErr;
      }
    }
    const parsed = extractFirebaseAuthError(err);
    const enriched = new Error(parsed.userMessage);
    (enriched as any).code = err.code || parsed.code;
    (enriched as any).customData = err.customData;
    (enriched as any).technicalDetails = parsed.technicalDetails;
    (enriched as any).parsedError = parsed;
    throw enriched;
  }
};

export const loginWithGoogle = async () => {
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  // In iframes (like AI Studio preview on mobile and desktop), signInWithPopup hangs forever
  // because browsers silently suppress popup windows inside cross-origin iframes.
  // We MUST check isIframe first to prevent entering an infinite loading loop!
  if (isIframe) {
    const parsed: ParsedAuthError = {
      code: 'auth/iframe-google-blocked',
      userMessage: 'O Google não permite login com pop-up dentro do quadro embutido da prévia no celular. Toque em "Abrir Prévia em Nova Aba" abaixo para conectar sua Conta Google em tela cheia com 1 toque, ou acesse com E-mail e Senha aqui mesmo!',
      technicalDetails: 'Iframe cross-origin popup blocked by mobile browser',
      isInternalError: false,
      suggestedAction: 'open_tab'
    };
    const enriched = new Error(parsed.userMessage);
    (enriched as any).code = 'auth/iframe-google-blocked';
    (enriched as any).parsedError = parsed;
    throw enriched;
  }

  // Outside iframes: try signInWithPopup with an 8s timeout to avoid freezing
  try {
    const result = await withAuthTimeout(
      signInWithPopup(auth, googleProvider, browserPopupRedirectResolver),
      8000
    );
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedGoogleAccessToken = credential.accessToken;
      setGoogleAccessToken(credential.accessToken);
    }
    return { user: result.user, accessToken: cachedGoogleAccessToken };
  } catch (err: any) {
    console.warn('Google signInWithPopup error raw:', err);
    // NEVER call signInWithRedirect here! Calling redirect causes a full-page reload and an infinite loop
    // if the domain is not authorized in Firebase or if third-party cookies are blocked!
    const parsed = extractFirebaseAuthError(err);
    if (err.code === 'auth/popup-blocked' || err.code === 'auth/timeout' || err.code === 'auth/cancelled-popup-request') {
      parsed.userMessage = 'A janela do Google foi fechada ou o pop-up foi bloqueado pelo navegador. Toque em "Entrar como Convidado" ou use seu E-mail e Senha abaixo.';
      parsed.suggestedAction = 'guest';
    } else if (err.code === 'auth/unauthorized-domain') {
      parsed.userMessage = 'O Google exige que este link esteja em Domínios Autorizados no Firebase. Para usar a agenda imediatamente sem pop-up, use o Modo Convidado ou acesse com E-mail e Senha!';
      parsed.suggestedAction = 'guest';
    }
    const enriched = new Error(parsed.userMessage);
    (enriched as any).code = err.code || parsed.code;
    (enriched as any).customData = err.customData;
    (enriched as any).technicalDetails = parsed.technicalDetails;
    (enriched as any).parsedError = parsed;
    throw enriched;
  }
};

export const loginAnonymously = async () => {
  try {
    const result = await signInAnonymously(auth);
    return result.user;
  } catch (err) {
    console.warn('Firebase anonymous auth not enabled or failed, falling back to local guest mode:', err);
    return null;
  }
};

export const logoutUser = async () => {
  setGoogleAccessToken(null);
  setCachedUserProfile(null);

  // Clear persistent tokens & Firebase storage keys from sessionStorage and localStorage
  if (typeof window !== 'undefined') {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('firebase:authUser') || k.includes('google_token') || k.includes('agenda_hp_user'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => {
        try { localStorage.removeItem(k); } catch {}
      });

      const sessionKeysToRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && (k.startsWith('firebase:authUser') || k.includes('google_token') || k.includes('agenda_hp_user'))) {
          sessionKeysToRemove.push(k);
        }
      }
      sessionKeysToRemove.forEach((k) => {
        try { sessionStorage.removeItem(k); } catch {}
      });
    } catch {}
  }

  // Force signOut with quick 2s timeout so it NEVER hangs or blocks UI
  try {
    await Promise.race([
      signOut(auth),
      new Promise((_, reject) => setTimeout(() => reject(new Error('SignOut timeout')), 2000))
    ]);
  } catch (err) {
    console.warn('[Agenda HP Auth] SignOut non-critical fallback:', err);
  }
};
