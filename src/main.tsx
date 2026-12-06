import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Always mount React app safely and reliably in any environment (Web, Windows, Android, file://)
function mountApp() {
  try {
    let rootElement = document.getElementById('root');
    if (!rootElement) {
      rootElement = document.createElement('div');
      rootElement.id = 'root';
      document.body.appendChild(rootElement);
    }
    createRoot(rootElement).render(
      <StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </StrictMode>,
    );
    if (typeof window !== 'undefined') {
      (window as any).__AGENDA_HP_MOUNTED__ = true;
    }
  } catch (err) {
    console.error('[Agenda HP] Erro crítico ao montar aplicação:', err);
    const rootElement = document.getElementById('root');
    if (rootElement) {
      rootElement.innerHTML = `
        <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;padding:20px;text-align:center;">
          <div style="max-width:440px;width:100%;background:#1e293b;padding:32px 24px;border-radius:24px;border:1px solid #334155;box-shadow:0 20px 40px rgba(0,0,0,0.5);">
            <div style="width:56px;height:56px;margin:0 auto 16px;background:rgba(99,102,241,0.2);color:#818cf8;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:28px;">📅</div>
            <h2 style="margin:0 0 8px;font-size:22px;font-weight:800;letter-spacing:-0.02em;">Agenda HP</h2>
            <p style="margin:0 0 20px;font-size:14px;color:#94a3b8;line-height:1.5;">Clique no botão abaixo para reiniciar e abrir seus compromissos:</p>
            <button onclick="window.location.reload()" style="width:100%;padding:14px;background:#4f46e5;color:white;border:none;border-radius:14px;font-weight:700;cursor:pointer;font-size:15px;">Recarregar Agenda Agora</button>
          </div>
        </div>
      `;
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountApp);
} else {
  mountApp();
}

// Service Worker registration: keeps the entire application cached for 100% offline access (disabled in standalone/file:// builds)
const isStandaloneOrFile =
  typeof window !== 'undefined' &&
  ((window as any).__AGENDA_HP_STANDALONE__ === true || window.location.protocol === 'file:');

if (!isStandaloneOrFile && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const registerSW = () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch((err) => {
        console.warn('[SW Register]', err);
      });
  };

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    registerSW();
  } else {
    window.addEventListener('load', registerSW);
  }
}



