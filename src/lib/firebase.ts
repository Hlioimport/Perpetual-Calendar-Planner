import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  Auth
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';

// Sanitize configuration to standard Firebase Options
const rawConfig = firebaseConfigJson as Record<string, any>;
const firebaseOptions = {
  apiKey: rawConfig.apiKey,
  authDomain: rawConfig.authDomain,
  projectId: rawConfig.projectId,
  storageBucket: rawConfig.storageBucket,
  messagingSenderId: rawConfig.messagingSenderId,
  appId: rawConfig.appId,
  ...(rawConfig.measurementId ? { measurementId: rawConfig.measurementId } : {})
};

// Initialize Firebase App instance singleton
export const app = !getApps().length ? initializeApp(firebaseOptions) : getApp();

// Initialize Auth with multi-tier persistence fallback AND browserPopupRedirectResolver.
// Providing browserPopupRedirectResolver prevents "auth/argument-error" when Google sign-in
// or redirect flows are invoked.
let authInstance: Auth;
try {
  if (typeof window !== 'undefined') {
    authInstance = initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence,
        inMemoryPersistence
      ],
      popupRedirectResolver: browserPopupRedirectResolver
    });
  } else {
    authInstance = getAuth(app);
  }
} catch {
  try {
    authInstance = getAuth(app);
  } catch (e) {
    console.warn('[Firebase Auth fallback]', e);
    authInstance = {
      currentUser: null,
      onAuthStateChanged: () => () => {},
      signOut: async () => {}
    } as unknown as Auth;
  }
}

export const auth = authInstance;

// Initialize Firestore safely with specific database ID if specified
let dbInstance: any;
try {
  dbInstance = rawConfig.firestoreDatabaseId && rawConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, rawConfig.firestoreDatabaseId)
    : getFirestore(app);
} catch (e) {
  console.warn('[Firestore fallback]', e);
  dbInstance = {} as any;
}
export const db = dbInstance;

// Non-blocking connection check to test Firestore connectivity
export async function testConnection(): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline. Operating in local offline cache mode.');
    }
    return false;
  }
}

if (typeof window !== 'undefined') {
  // Run non-blocking connectivity check in background
  testConnection().catch(() => {});
}

// Standard Google Auth Provider for fast, unblocked login
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Specialized Google Calendar Provider with extra permissions requested only when syncing calendars
export const googleCalendarProvider = new GoogleAuthProvider();
googleCalendarProvider.addScope('https://www.googleapis.com/auth/calendar.events');
googleCalendarProvider.addScope('https://www.googleapis.com/auth/calendar.readonly');
googleCalendarProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
