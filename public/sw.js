// Agenda HP - Service Worker Oficial para Suporte Offline Total, Resiliência e Notificações no Android/Windows
const CACHE_NAME = 'agenda-hp-v45.0';

const STATIC_PRECACHE = [
  '/',
  '/index.html',
  '/index-standalone.html',
  '/agenda-hp-completo.html',
  '/manifest.json',
  '/favicon.png',
  '/favicon.ico',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/icon.svg'
];

/**
 * Validador estrito para garantir que NUNCA gravamos em cache nem entregamos a tela
 * temporária de aquecimento/start do Google Cloud Run ("Please wait while your application starts...").
 */
function isValidAppShell(text) {
  if (!text || typeof text !== 'string') return false;
  if (text.includes('Please wait while your application starts')) return false;
  if (text.includes('issue during the build process')) return false;
  if (text.includes('Applet Loading')) return false;
  return (
    text.includes('id="root"') ||
    text.includes('Agenda HP') ||
    text.includes('Perpetual Calendar Planner')
  );
}

// Busca o App Shell legítimo da Agenda HP nos caches com preferência total pela versão autônoma completa
async function getCachedAppShell() {
  try {
    const cache = await caches.open(CACHE_NAME);

    // 1. Prioridade máxima: index-standalone.html contém 100% dos componentes, React e estilos inlined
    // Garantindo funcionamento instantâneo em 0ms sem necessidade de nenhum módulo externo pela rede
    const standalone =
      (await cache.match('/index-standalone.html')) ||
      (await cache.match('/agenda-hp-completo.html'));

    if (standalone) {
      const text = await standalone.clone().text();
      if (isValidAppShell(text)) {
        return standalone;
      }
    }

    // 2. Se standalone não estiver pronto, verifica /index.html ou /
    const match =
      (await cache.match('/index.html', { ignoreSearch: true })) ||
      (await cache.match('/', { ignoreSearch: true }));

    if (match) {
      const text = await match.clone().text();
      if (isValidAppShell(text)) {
        return match;
      }
    }

    // 3. Varredura profunda em qualquer versão de cache anterior
    const allKeys = await caches.keys();
    for (const k of allKeys) {
      const c = await caches.open(k);
      const m =
        (await c.match('/index-standalone.html')) ||
        (await c.match('/agenda-hp-completo.html')) ||
        (await c.match('/index.html', { ignoreSearch: true })) ||
        (await c.match('/', { ignoreSearch: true }));
      if (m) {
        const text = await m.clone().text();
        if (isValidAppShell(text)) return m;
      }
    }
  } catch (e) {}

  return null;
}

// IndexedDB Helper para persistência de alarmes mesmo se o Service Worker for reiniciado pelo Android
const DB_NAME = 'agenda_hp_sw_db';
const DB_VERSION = 2;
const STORE_NAME = 'scheduled_alarms';
const FIRED_STORE_NAME = 'fired_keys';

function openAlarmDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(FIRED_STORE_NAME)) {
        db.createObjectStore(FIRED_STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveAlarmsToDB(alarms) {
  try {
    const db = await openAlarmDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    for (const a of alarms) {
      store.put(a);
    }
    return await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('saveAlarmsToDB tx failed'));
      tx.onabort = () => reject(tx.error || new Error('saveAlarmsToDB tx aborted'));
    });
  } catch (err) {
    console.warn('[SW DB save error]', err);
    return false;
  }
}

async function getAlarmsFromDB() {
  try {
    const db = await openAlarmDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    return await new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error || new Error('getAlarmsFromDB failed'));
    });
  } catch (err) {
    console.warn('[SW DB read error]', err);
    return [];
  }
}

async function removeAlarmFromDB(apptId) {
  try {
    const db = await openAlarmDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(apptId);
    return await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('removeAlarmFromDB tx failed'));
      tx.onabort = () => reject(tx.error || new Error('removeAlarmFromDB tx aborted'));
    });
  } catch (err) {
    console.warn('[SW DB remove error]', err);
    return false;
  }
}

async function persistFiredKey(key) {
  if (!key) return;
  firedAlarmIds.add(key);
  try {
    const db = await openAlarmDB();
    const tx = db.transaction(FIRED_STORE_NAME, 'readwrite');
    tx.objectStore(FIRED_STORE_NAME).put({ key, ts: Date.now() });
    await new Promise((resolve) => {
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {}
}

async function loadPersistedFiredKeys() {
  try {
    const db = await openAlarmDB();
    const tx = db.transaction(FIRED_STORE_NAME, 'readonly');
    const items = await new Promise((resolve) => {
      const req = tx.objectStore(FIRED_STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    for (const item of items) {
      if (item && item.key && (!item.ts || item.ts >= cutoff)) {
        firedAlarmIds.add(item.key);
      }
    }
  } catch {}
}

async function clearPersistedFiredKeysForAppointment(apptId) {
  if (!apptId) return;
  try {
    const db = await openAlarmDB();
    const tx = db.transaction(FIRED_STORE_NAME, 'readwrite');
    const store = tx.objectStore(FIRED_STORE_NAME);
    const items = await new Promise((resolve) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    for (const item of items) {
      if (item && item.key && (item.key === apptId || item.key.startsWith(`${apptId}_`))) {
        store.delete(item.key);
      }
    }
    await new Promise((resolve) => {
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {}
}

// Instalação: Pré-cache dos recursos essenciais, bundles JS/CSS e ativação imediata
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // 1. Pré-cache estático básico
      await Promise.allSettled(
        STATIC_PRECACHE.map(async (asset) => {
          try {
            const res = await fetch(asset, { cache: 'reload' });
            if (res.ok) {
              await cache.put(asset, res);
            }
          } catch (e) {}
        })
      );

      // 2. Pré-cache automático dos bundles JS e CSS referenciados no index.html
      try {
        const indexRes = await fetch('/index.html', { cache: 'reload' });
        if (indexRes.ok) {
          const htmlText = await indexRes.text();
          if (isValidAppShell(htmlText)) {
            await cache.put('/index.html', new Response(htmlText, {
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            }));
            await cache.put('/', new Response(htmlText, {
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            }));

            const assetUrls = new Set();
            const scriptMatches = htmlText.matchAll(/src=["'](\/[^"']+\.(?:js|tsx|ts))["']/g);
            for (const m of scriptMatches) {
              assetUrls.add(m[1]);
            }
            const cssMatches = htmlText.matchAll(/href=["'](\/[^"']+\.css)["']/g);
            for (const m of cssMatches) {
              assetUrls.add(m[1]);
            }

            await Promise.allSettled(
              Array.from(assetUrls).map(async (url) => {
                try {
                  const aRes = await fetch(url, { cache: 'reload' });
                  if (aRes.ok) {
                    await cache.put(url, aRes);
                  }
                } catch (e) {}
              })
            );
          }
        }
      } catch (e) {}
    })
  );
});

// Ativação: Limpeza de caches antigos e purga de páginas corrompidas do Cloud Run
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              console.log('[Agenda HP SW] Deletando cache antigo:', key);
              return caches.delete(key);
            }
          })
        );
      })
      .then(() => self.clients.claim())
      .then(async () => {
        // Remove do cache atual qualquer tela residual de aquecimento do Cloud Run
        try {
          const cache = await caches.open(CACHE_NAME);
          const currentMatch = await cache.match('/index.html');
          if (currentMatch) {
            const text = await currentMatch.clone().text();
            if (!isValidAppShell(text)) {
              console.log('[Agenda HP SW] Purgando tela de aquecimento corrompida do cache');
              await cache.delete('/index.html');
              await cache.delete('/');
            }
          }
        } catch (e) {}

        // Inicializa checagem de alarmes do banco e mantém o loop em segundo plano ativo
        if (!alarmCheckTimer) {
          alarmCheckTimer = setInterval(checkScheduledBackgroundAlarms, 8000);
        }
        await checkScheduledBackgroundAlarms();
      })
  );
});

// Interceptação de Rede (FETCH) para Suporte 100% Offline (PWA sem dependência de internet)
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!url.protocol.startsWith('http')) return;

  // Deixa requisições do Firebase, APIs do Google e rotas /api/ passarem diretamente
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('identitytoolkit') ||
    url.hostname.includes('firebaseio.com') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // 1. Navegação de Páginas HTML (request.mode === 'navigate' ou document)
  // Estratégia Offline-First total: se offline entrega em 0ms; se online busca rede e cai suavemente para o cache
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      (async () => {
        const isOffline = typeof self.navigator !== 'undefined' && self.navigator.onLine === false;
        
        // Se o dispositivo estiver offline, entrega o cache local legítimo imediatamente sem esperar
        if (isOffline) {
          const cached = await getCachedAppShell();
          if (cached) return cached;
        }

        // Se online, tenta obter a versão mais recente com timeout seguro de 2500ms
        try {
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Navigation timeout')), 2500)
          );
          const networkRes = await Promise.race([
            fetch(request, { cache: 'no-store' }),
            timeoutPromise
          ]);
          if (networkRes && networkRes.ok) {
            const htmlText = await networkRes.clone().text();
            if (isValidAppShell(htmlText)) {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(request, networkRes.clone()).catch(() => {});
              await cache.put('/index.html', networkRes.clone()).catch(() => {});
              await cache.put('/', networkRes.clone()).catch(() => {});
              return networkRes;
            } else {
              // Resposta transitória de aquecimento do container; serve o cache imediatamente
              console.warn('[Agenda HP SW] Ignorada tela temporária de início; servindo cache do app.');
              const cached = await getCachedAppShell();
              if (cached) return cached;
            }
          }
        } catch (err) {
          // Timeout, erro de conexão ou instabilidade momentânea
        }

        // Fallback garantido: entrega o App Shell em cache
        const cached = await getCachedAppShell();
        if (cached) {
          return cached;
        }

        return new Response('Agenda HP Offline', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      })()
    );
    return;
  }

  // 2. Arquivos de desenvolvimento / código-fonte (Vite dev / Preview AI Studio) e arquivos de exportação standalone -> Network-First
  // Garante que alterações no Preview e downloads de index.html apareçam imediatamente sem ficar presos no cache antigo do SW
  if (
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@vite/') ||
    url.pathname.startsWith('/@react-refresh') ||
    url.pathname.startsWith('/node_modules/') ||
    url.pathname === '/index-standalone.html' ||
    url.pathname === '/agenda-hp-completo.html' ||
    url.pathname === '/agenda-hp-offline.zip'
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const networkResponse = await fetch(request, { cache: 'no-store' });
          if (networkResponse && networkResponse.ok) {
            await cache.put(request, networkResponse.clone()).catch(() => {});
            return networkResponse;
          }
        } catch (err) {}
        const fallback =
          (await cache.match(request)) ||
          (await cache.match(url.pathname, { ignoreSearch: true }));
        if (fallback) return fallback;
        return new Response('', { status: 200, headers: { 'Content-Type': 'application/javascript' } });
      })()
    );
    return;
  }

  // 3. Arquivos Estáticos de Produção (Bundles com hash, Estilos CSS, Imagens, Fontes, Sons)
  // Estratégia Stale-While-Revalidate com múltiplos índices de chave (request, pathname e href)
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      
      // Procura primeiro no cache com correspondência flexível (pathname, href e request)
      const cachedResponse =
        (await cache.match(request, { ignoreSearch: true })) ||
        (await cache.match(url.pathname, { ignoreSearch: true })) ||
        (await cache.match(url.href, { ignoreSearch: true }));

      // Busca na rede e atualiza cache em segundo plano se online
      const fetchPromise = (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
            await cache.put(request, networkResponse.clone()).catch(() => {});
            await cache.put(url.pathname, networkResponse.clone()).catch(() => {});
            await cache.put(url.href, networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch (err) {
          return null;
        }
      })();

      // Se já está no cache, devolve instantaneamente (0ms) e deixa o fetch atualizar no background
      if (cachedResponse) {
        event.waitUntil(fetchPromise);
        return cachedResponse;
      }

      // Se não estava no cache, aguarda a rede
      const netRes = await fetchPromise;
      if (netRes) {
        return netRes;
      }

      // Fallback seguro para offline sem quebrar a execução de módulos
      if (url.pathname.endsWith('.css')) {
        return new Response('/* offline css */', { headers: { 'Content-Type': 'text/css' } });
      }
      if (url.pathname.endsWith('.js') || url.pathname.endsWith('.tsx') || url.pathname.endsWith('.ts')) {
        return new Response('export default {};', { headers: { 'Content-Type': 'application/javascript' } });
      }

      // Último fallback de emergência para outros tipos
      return new Response('', { status: 404, statusText: 'Offline - Arquivo indisponível' });
    })()
  );
});

// Cache local de alarmes programados para disparo mesmo offline
let inMemoryAlarms = [];
let alarmCheckTimer = null;
const firedAlarmIds = new Set();

function clearFiredKeysForAppointment(apptId) {
  if (!apptId) return;
  for (const k of Array.from(firedAlarmIds)) {
    if (k === apptId || k.startsWith(`${apptId}_`)) {
      firedAlarmIds.delete(k);
    }
  }
  clearPersistedFiredKeysForAppointment(apptId).catch(() => {});
}

async function updateSwAppBadge(alarms) {
  try {
    if (!self.navigator) return;
    const activeCount = Array.isArray(alarms)
      ? alarms.filter((a) => a.status !== 'completed' && a.status !== 'cancelled').length
      : 0;
    if (activeCount > 0 && typeof self.navigator.setAppBadge === 'function') {
      await self.navigator.setAppBadge(activeCount);
    } else if (activeCount <= 0 && typeof self.navigator.clearAppBadge === 'function') {
      await self.navigator.clearAppBadge();
    }
  } catch (e) {}
}

async function fireAlarmNotification(appt, alarmType, remMin = 0) {
  // Fecha notificações prévias do mesmo compromisso para renovar o alerta
  try {
    const notifs = await self.registration.getNotifications();
    notifs.forEach((n) => {
      if (n.tag === `appt-${appt.id}`) {
        n.close();
      }
    });
  } catch (e) {}

  const isPersistent = appt.persistentNotification !== false;
  const isReminder = alarmType === 'reminder' && remMin > 0;
  const titlePrefix = isReminder ? `⏰ LEMBRETE (${remMin} min antes)` : `🚨 ALARME AGORA`;
  const title = `${titlePrefix}: ${appt.title}`;
  const modeNote = isPersistent
    ? `📌 Fixado na Barra • Toque em Concluir ao finalizar`
    : `💬 Alerta Flutuante • Ativo até Concluir`;
  const body = `Horário: ${appt.time || 'Agora'} | Data: ${appt.date}${appt.notes ? ' • ' + appt.notes : ''}\n${modeNote}`;

  const actions =
    appt.status === 'in_progress'
      ? [
          { action: 'complete', title: '✅ Concluir' },
          { action: 'open', title: '📅 Abrir Agenda' }
        ]
      : [
          { action: 'in_progress', title: '🟡 Em Andamento' },
          { action: 'complete', title: '✅ Concluir' }
        ];

  try {
    await self.registration.showNotification(title, {
      body: body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: `appt-${appt.id}`,
      renotify: true,
      requireInteraction: isPersistent,
      ongoing: isPersistent,
      silent: false,
      vibrate: [1000, 200, 1000, 200, 1000, 200, 1500],
      data: {
        apptId: appt.id,
        date: appt.date,
        url: `/?date=${appt.date}&apptId=${appt.id}`
      },
      actions: actions
    });
  } catch (err) {
    console.warn('[SW Notification error]', err);
  }

  // Notifica todos os clientes abertos para disparar som contínuo imediatamente (sem duplicar notificação do SO)
  try {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      client.postMessage({
        type: 'TRIGGER_ALARM_NOW',
        appt: appt,
        alarmType: alarmType,
        remMin: remMin
      });
    }
  } catch (err) {
    console.warn('[SW postMessage error]', err);
  }
}

async function checkScheduledBackgroundAlarms() {
  await loadPersistedFiredKeys();

  let alarmsToCheck = inMemoryAlarms;
  if (!alarmsToCheck || alarmsToCheck.length === 0) {
    alarmsToCheck = await getAlarmsFromDB();
    inMemoryAlarms = alarmsToCheck;
  }
  if (!alarmsToCheck || alarmsToCheck.length === 0) return;

  const now = new Date();
  const nowMs = now.getTime();

  for (const appt of alarmsToCheck) {
    if (appt.status === 'completed' || appt.status === 'cancelled') continue;
    if (!appt.date || !appt.time) continue;

    const normApptDate = appt.date.replace(/\//g, '-').trim();
    const dateParts = normApptDate.split('-').map(Number);
    if (dateParts.length < 3 || isNaN(dateParts[0]) || isNaN(dateParts[1]) || isNaN(dateParts[2])) continue;

    const timeParts = appt.time.split(':').map(Number);
    if (timeParts.length < 2 || isNaN(timeParts[0]) || isNaN(timeParts[1])) continue;

    const targetDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1], 0, 0);
    const targetMs = targetDate.getTime();
    const remMin = appt.reminderMinutes || 0;

    // 1. Antecedent (se configurado)
    if (remMin > 0) {
      const remMs = targetMs - remMin * 60 * 1000;
      const remDiff = nowMs - remMs;
      const remKey = `${appt.id}_rem_${normApptDate}_${appt.time}_${remMin}`;
      if (!firedAlarmIds.has(remKey) && remDiff >= 0 && remDiff <= 15 * 60 * 1000) {
        await persistFiredKey(remKey);
        await fireAlarmNotification(appt, 'reminder', remMin);
      }
    }

    // 2. Horário Exato (vale tanto para Pendente Roxo quanto para Em Andamento Amarelo)
    const exactDiff = nowMs - targetMs;
    const exactKey = `${appt.id}_exact_${normApptDate}_${appt.time}`;
    if (!firedAlarmIds.has(exactKey) && exactDiff >= 0 && exactDiff <= 15 * 60 * 1000) {
      await persistFiredKey(exactKey);
      await fireAlarmNotification(appt, 'exact', 0);
      continue;
    }

    // 3. Re-alerta exclusivo para alarmes em status 'in_progress' (Amarelo) até Concluir ou Excluir
    if (
      appt.status === 'in_progress' &&
      exactDiff >= 2 * 60 * 1000 &&
      exactDiff <= 24 * 60 * 60 * 1000
    ) {
      const repeatBucket = Math.floor(exactDiff / (2 * 60 * 1000));
      const repeatKey = `${appt.id}_repeat_${normApptDate}_${appt.time}_${repeatBucket}`;
      if (!firedAlarmIds.has(repeatKey)) {
        await persistFiredKey(repeatKey);
        await fireAlarmNotification(appt, 'exact', 0);
      }
    }
  }
}

// Atualiza o ícone de monitoramento contínuo na barra superior do celular apenas para itens "Fixados"
async function updateStatusBarIcon(alarms) {
  const nowMs = Date.now();
  const activePinned = alarms.filter(
    (a) =>
      a.status !== 'completed' &&
      a.status !== 'cancelled' &&
      a.persistentNotification !== false
  );

  // Prioriza o alarme mais próximo do momento atual (ou ativo hoje nas últimas 24h)
  const sortedPinned = [...activePinned].sort((a, b) => {
    const aMs = new Date(`${a.date.replace(/\//g, '-')}T${a.time || '00:00'}:00`).getTime() || 0;
    const bMs = new Date(`${b.date.replace(/\//g, '-')}T${b.time || '00:00'}:00`).getTime() || 0;
    return Math.abs(aMs - nowMs) - Math.abs(bMs - nowMs);
  });

  const nextAlarm = sortedPinned.find((a) => {
    const tMs = new Date(`${a.date.replace(/\//g, '-')}T${a.time || '00:00'}:00`).getTime();
    return !isNaN(tMs) && tMs >= nowMs - 24 * 60 * 60 * 1000;
  }) || sortedPinned[0];

  if (nextAlarm) {
    try {
      await self.registration.showNotification(`🔔 Agenda HP: ${nextAlarm.title}`, {
        body: `⏰ Alarme ativo às ${nextAlarm.time} • Monitorando em segundo plano`,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'agenda-hp-status-bar',
        silent: true,
        ongoing: true,
        data: {
          apptId: nextAlarm.id,
          date: nextAlarm.date,
          url: `/?date=${nextAlarm.date}&apptId=${nextAlarm.id}`
        },
        actions: [
          {
            action: 'open',
            title: '📅 Ver Agenda'
          }
        ]
      });
    } catch (err) {
      console.warn('[SW Status Bar Notification error]', err);
    }
  } else {
    try {
      const notifs = await self.registration.getNotifications();
      notifs.forEach((n) => {
        if (n.tag === 'agenda-hp-status-bar') {
          n.close();
        }
      });
    } catch (e) {}
  }
}

// Manipulador de Clique na Notificação do Telefone
self.addEventListener('notificationclick', (event) => {
  const { action, notification } = event;
  const data = notification.data || {};
  const apptId = data.apptId;

  // Fecha a notificação clicada
  notification.close();

  event.waitUntil(
    (async () => {
      // 1. Ação "Concluir" -> encerra permanentemente este alarme
      if (action === 'complete' && apptId) {
        await removeAlarmFromDB(apptId);
        inMemoryAlarms = inMemoryAlarms.filter((a) => a.id !== apptId);
        await updateSwAppBadge(inMemoryAlarms);
        await updateStatusBarIcon(inMemoryAlarms);

        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (clients.length > 0) {
          for (const client of clients) {
            client.postMessage({
              type: 'APPOINTMENT_STATUS_UPDATE',
              apptId: apptId,
              status: 'completed'
            });
            client.postMessage({
              type: 'STOP_ALARM_SOUND',
              apptId: apptId
            });
            if ('focus' in client) {
              client.focus().catch(() => {});
            }
          }
          return;
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(
            `/?action=completed&apptId=${encodeURIComponent(apptId)}&date=${encodeURIComponent(data.date || '')}`
          );
        }
        return;
      }

      // 2. Ação "Em Andamento" -> pausa o toque atual mas MANTÉM o alarme ativo até Concluir ou Excluir
      if (action === 'in_progress' && apptId) {
        inMemoryAlarms = inMemoryAlarms.map((a) =>
          a.id === apptId ? { ...a, status: 'in_progress' } : a
        );
        await saveAlarmsToDB(inMemoryAlarms);

        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (clients.length > 0) {
          for (const client of clients) {
            client.postMessage({
              type: 'APPOINTMENT_STATUS_UPDATE',
              apptId: apptId,
              status: 'in_progress'
            });
            client.postMessage({
              type: 'STOP_ALARM_SOUND',
              apptId: apptId
            });
            if ('focus' in client) {
              client.focus().catch(() => {});
            }
          }
          return;
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(
            `/?action=in_progress&apptId=${encodeURIComponent(apptId)}&date=${encodeURIComponent(data.date || '')}`
          );
        }
        return;
      }

      // 3. Abrir o app (NÃO remove o alarme nem adiciona ao firedAlarmIds!)
      const targetUrl = data.url || '/';
      const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of windowClients) {
        if ('focus' in client) {
          client.postMessage({
            type: 'NAVIGATE_TO_APPOINTMENT',
            apptId: apptId,
            date: data.date
          });
          client.postMessage({
            type: 'STOP_ALARM_SOUND',
            apptId: apptId
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })()
  );
});

// Listener de Mensagens da Aplicação para o Service Worker
self.addEventListener('message', async (event) => {
  const msg = event.data;
  if (!msg) return;

  // 0. Reset explícito ao editar um alarme (permite disparar no novo horário imediatamente)
  if (msg.type === 'RESET_ALARM' && msg.apptId) {
    clearFiredKeysForAppointment(msg.apptId);
    return;
  }

  // 1. Sincronizar alarmes para checagem em segundo plano / offline
  if (msg.type === 'SYNC_ALARMS' && Array.isArray(msg.alarms)) {
    const syncPromise = (async () => {
      const prevMap = new Map(inMemoryAlarms.map((p) => [p.id, p]));
      const validAlarms = msg.alarms.filter((a) => a.status !== 'completed' && a.status !== 'cancelled');

      // Se data, horário, antecedência ou updatedAt mudaram, limpa histórico antigo automaticamente
      for (const nextA of validAlarms) {
        const oldA = prevMap.get(nextA.id);
        if (
          oldA &&
          (oldA.date !== nextA.date ||
            oldA.time !== nextA.time ||
            oldA.reminderMinutes !== nextA.reminderMinutes ||
            (nextA.updatedAt && oldA.updatedAt && nextA.updatedAt !== oldA.updatedAt))
        ) {
          clearFiredKeysForAppointment(nextA.id);
        }
      }

      inMemoryAlarms = validAlarms;
      await saveAlarmsToDB(validAlarms);
      await updateSwAppBadge(validAlarms);

      if (!alarmCheckTimer) {
        alarmCheckTimer = setInterval(checkScheduledBackgroundAlarms, 5000);
      }
      await checkScheduledBackgroundAlarms();
      await updateStatusBarIcon(validAlarms);

      // Agendamento de precisão para acordar o Service Worker no próximo alarme
      const nowMs = Date.now();
      for (const a of validAlarms) {
        if (!a.date || !a.time) continue;
        const norm = a.date.replace(/\//g, '-').trim();
        const [y, m, d] = norm.split('-').map(Number);
        const [hh, mm] = a.time.split(':').map(Number);
        if (isNaN(y) || isNaN(m) || isNaN(d) || isNaN(hh) || isNaN(mm)) continue;
        const targetMs = new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
        const remMin = a.reminderMinutes || 0;
        const exactDelay = targetMs - nowMs;
        const remDelay = targetMs - remMin * 60 * 1000 - nowMs;

        if (exactDelay > 0 && exactDelay <= 24 * 60 * 60 * 1000) {
          setTimeout(checkScheduledBackgroundAlarms, exactDelay);
        }
        if (remMin > 0 && remDelay > 0 && remDelay <= 24 * 60 * 60 * 1000) {
          setTimeout(checkScheduledBackgroundAlarms, remDelay);
        }
      }
    })();

    if (event.waitUntil) {
      event.waitUntil(syncPromise);
    }
    return;
  }

  // 2. Disparar notificação imediata
  if (msg.type === 'SHOW_STATUS_BAR_NOTIFICATION') {
    const { title, body, apptId, date } = msg;
    try {
      await self.registration.showNotification(title, {
        body: body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: `appt-${apptId}`,
        renotify: true,
        requireInteraction: true,
        silent: false,
        vibrate: [1000, 200, 1000, 200, 1000, 200, 1500],
        data: {
          apptId: apptId,
          date: date,
          url: `/?date=${date}&apptId=${apptId}`
        },
        actions: [
          { action: 'in_progress', title: '🟡 Em Andamento' },
          { action: 'complete', title: '✅ Concluir' }
        ]
      });
    } catch (e) {
      console.warn('[SW Notification error]', e);
    }
    return;
  }

  // 3. Registrar alarme já disparado pelo foreground para evitar duplicidade/eco
  if (msg.type === 'MARK_ALARM_FIRED') {
    if (msg.key) await persistFiredKey(msg.key);
    return;
  }

  // 4. Dispensar permanentemente (somente Concluído, Cancelado ou Excluído)
  if ((msg.type === 'DISMISS_APPOINTMENT_NOTIFICATION' || msg.type === 'APPOINTMENT_STATUS_UPDATE') && msg.apptId) {
    clearFiredKeysForAppointment(msg.apptId);
    inMemoryAlarms = inMemoryAlarms.filter((a) => a.id !== msg.apptId);
    await removeAlarmFromDB(msg.apptId);
    await updateSwAppBadge(inMemoryAlarms);

    try {
      const activeNotifs = await self.registration.getNotifications();
      activeNotifs.forEach((n) => {
        if (n.tag && (n.tag.includes(msg.apptId) || n.tag === 'agenda-hp-status-bar')) {
          n.close();
        }
      });
    } catch (e) {}

    await updateStatusBarIcon(inMemoryAlarms);
  }
});

// Periodic Sync / Background Sync wakeup support
self.addEventListener('periodicsync', (event) => {
  event.waitUntil(checkScheduledBackgroundAlarms());
});
self.addEventListener('sync', (event) => {
  event.waitUntil(checkScheduledBackgroundAlarms());
});
