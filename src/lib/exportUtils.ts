/**
 * Utilitários para Download e Exportação da Agenda HP
 * Permite exportar o Projeto Completo como index.html único (100% offline, embutido)
 * compatível com AppMint, htmltoapk, Web2Apk e abertura direta via file:/// ou http://127.0.0.1.
 */
import { CLOUD_RUN_APP_URL } from './appConfig';

function isValidStandaloneHtml(html: string): boolean {
  if (!html || typeof html !== 'string' || html.length < 150000) return false;
  if (html.includes('Please wait while your application starts')) return false;
  if (html.includes('Applet Loading')) return false;
  if (html.includes('issue during the build process')) return false;
  const rootPos = html.indexOf('id="root"');
  if (rootPos === -1) return false;
  const headAndMarkup = html.slice(0, rootPos);
  if (/src="[^"]*\/src\/main\.tsx"/i.test(headAndMarkup)) return false;
  return (
    html.includes('__AGENDA_HP_STANDALONE__') &&
    html.includes('Agenda HP') &&
    html.includes('12-06')
  );
}

function isRunningInsideAndroidAppWebView(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  const isCapacitorNative = Boolean(w.Capacitor?.isNativePlatform?.());
  const isKotlinWebView = Boolean(w.AndroidAlarm);
  const isFileOrCapOrigin =
    window.location.protocol === 'file:' ||
    window.location.protocol === 'capacitor:' ||
    (window.location.hostname === 'localhost' && /Android/i.test(navigator.userAgent || ''));
  return isCapacitorNative || isKotlinWebView || isFileOrCapOrigin;
}

async function triggerHtmlDownloadOrShare(htmlContent: string, filename = 'index.html'): Promise<void> {
  // Em APKs Android (Capacitor/WebView), <a download="blob:..."> não grava na pasta Downloads visível.
  // Usamos Web Share File (para salvar em Arquivos/Drive/WhatsApp) ou abrimos o link direto no Chrome.
  if (isRunningInsideAndroidAppWebView() && typeof navigator !== 'undefined') {
    try {
      const file = new File([htmlContent], filename, { type: 'text/html' });
      const navAny = navigator as any;
      if (typeof navAny.share === 'function' && (!navAny.canShare || navAny.canShare({ files: [file] }))) {
        await navAny.share({
          files: [file],
          title: 'Agenda HP Offline (index.html)',
          text: 'Arquivo único 100% offline da Agenda HP'
        });
        return;
      }
    } catch (shareErr: any) {
      if (shareErr?.name === 'AbortError') return;
    }

    // Fallback dentro do APK: abre a URL direta no navegador externo para o DownloadManager do Android salvar
    try {
      const directUrl = `${CLOUD_RUN_APP_URL.replace(/\/$/, '')}/index-standalone.html`;
      window.open(directUrl, '_blank');
      return;
    } catch {}
  }

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // Aguarda tempo suficiente antes de revogar para não cancelar downloads grandes no Chrome Android
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {}
  }, 15000);
}

export async function downloadCompleteProjectHtml(
  onSuccess?: () => void,
  onError?: (err: Error) => void
): Promise<void> {
  const isStandaloneSelf =
    typeof window !== 'undefined' && (window as any).__AGENDA_HP_STANDALONE__ === true;
  const isFileProtocol =
    typeof window !== 'undefined' && window.location.protocol === 'file:';

  try {
    // Tenta buscar via HTTP primeiro e cai para serialização limpa se já estiver no arquivo único
    if (!isFileProtocol && typeof window !== 'undefined' && window.location.origin !== 'null') {
      const candidates = [
        `${window.location.origin}/index-standalone.html?t=${Date.now()}`,
        `${window.location.origin}/agenda-hp-completo.html?t=${Date.now()}`
      ];

      for (const candidateUrl of candidates) {
        try {
          const res = await fetch(candidateUrl, { cache: 'no-store' });
          if (!res.ok) continue;
          const htmlContent = await res.text();
          if (isValidStandaloneHtml(htmlContent)) {
            await triggerHtmlDownloadOrShare(htmlContent, 'index.html');
            if (onSuccess) onSuccess();
            return;
          }
        } catch {
          // Tenta próximo candidato
        }
      }
    }

    // Fallback se já estivermos dentro da versão standalone offline (Capacitor www/index.html ou file:///)
    if (isStandaloneSelf && typeof document !== 'undefined') {
      const clone = document.documentElement.cloneNode(true) as HTMLElement;
      const rootEl = clone.querySelector('#root');
      if (rootEl) {
        rootEl.innerHTML = '';
      }
      const serialized = '<!doctype html>\n' + clone.outerHTML;
      if (isValidStandaloneHtml(serialized)) {
        await triggerHtmlDownloadOrShare(serialized, 'index.html');
        if (onSuccess) onSuccess();
        return;
      }
    }

    throw new Error('Não foi possível obter o arquivo standalone index.html válido.');
  } catch (err: any) {
    console.warn('[Export HTML] Erro no download via Blob, tentando abertura direta:', err);
    try {
      const fallbackUrl = isRunningInsideAndroidAppWebView()
        ? `${CLOUD_RUN_APP_URL.replace(/\/$/, '')}/index-standalone.html`
        : typeof window !== 'undefined' && window.location.origin !== 'null'
        ? `${window.location.origin}/index-standalone.html`
        : '/index-standalone.html';

      if (isRunningInsideAndroidAppWebView() || (typeof window !== 'undefined' && window.self !== window.top)) {
        window.open(fallbackUrl, '_blank');
      } else {
        const a = document.createElement('a');
        a.href = fallbackUrl;
        a.download = 'index.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      if (onSuccess) onSuccess();
    } catch (fallbackErr: any) {
      if (onError) onError(fallbackErr || err);
    }
  }
}
