import { ClientItem } from '../types';

const CLIENTES_STORAGE_KEY = 'agenda_hp_clientes_data_v1';

export function normalizeClientType(rawType?: string): ClientItem['type'] {
  if (rawType === 'contato') return 'contato';
  if (rawType === 'familia') return 'familia';
  return 'cliente';
}

const INITIAL_CLIENTS: ClientItem[] = [
  {
    id: 'cli-1',
    name: 'Helio Pedro (Gestão Central)',
    phone: '+55 21 98765-4321',
    email: 'helio.pedro@leve.info',
    type: 'cliente',
    dueDay: 10,
    defaultPrice: 1850,
    address: 'Av. Rio Branco, Centro, Rio de Janeiro - RJ',
    notes: 'Supervisor Operacional • Atendimento prioritário',
    status: 'ativo',
    createdAt: Date.now() - 30 * 86400000
  },
  {
    id: 'cli-2',
    name: 'Transportes & Logística Rio',
    phone: '+55 21 99123-4567',
    email: 'operacao@logrio.com.br',
    type: 'cliente',
    dueDay: 15,
    defaultPrice: 3400,
    address: 'Rodovia Washington Luís, km 12, Duque de Caxias - RJ',
    notes: 'Operações e Logística • Contato comercial principal',
    status: 'ativo',
    createdAt: Date.now() - 20 * 86400000
  },
  {
    id: 'cli-3',
    name: 'Clínica Saúde & Vida',
    phone: '+55 21 98877-6655',
    email: 'contato@saudevida.med.br',
    type: 'contato',
    dueDay: 5,
    defaultPrice: 1200,
    address: 'Rua das Laranjeiras, 140, Rio de Janeiro - RJ',
    notes: 'Consultório Integrado • Parceria de atendimento',
    status: 'ativo',
    createdAt: Date.now() - 10 * 86400000
  }
];

function migrateClientList(list: ClientItem[]): ClientItem[] {
  return list.map((item) => ({
    ...item,
    type: normalizeClientType(item.type)
  }));
}

export function getStoredClientes(): ClientItem[] {
  if (typeof window === 'undefined') return INITIAL_CLIENTS;
  try {
    const raw = localStorage.getItem(CLIENTES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CLIENTES_STORAGE_KEY, JSON.stringify(INITIAL_CLIENTS));
      return INITIAL_CLIENTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return migrateClientList(parsed);
    }
    return INITIAL_CLIENTS;
  } catch (err) {
    console.warn('Erro ao carregar clientes do localStorage:', err);
    return INITIAL_CLIENTS;
  }
}

export function saveStoredClientes(clientes: ClientItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CLIENTES_STORAGE_KEY, JSON.stringify(migrateClientList(clientes)));
  } catch (err) {
    console.warn('Erro ao salvar clientes no localStorage:', err);
  }
}

export function upsertClient(client: Partial<ClientItem> & { name: string; phone: string }): ClientItem {
  const list = getStoredClientes();
  const existingIdx = client.id ? list.findIndex((c) => c.id === client.id) : -1;

  if (existingIdx !== -1) {
    const updated: ClientItem = {
      ...list[existingIdx],
      ...client,
      type: normalizeClientType(client.type || list[existingIdx].type),
      updatedAt: Date.now()
    };
    list[existingIdx] = updated;
    saveStoredClientes(list);
    return updated;
  }

  const newClient: ClientItem = {
    id: client.id || `cli_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: client.name.trim(),
    phone: client.phone.trim(),
    email: client.email?.trim() || '',
    type: normalizeClientType(client.type),
    dueDay: client.dueDay || 10,
    defaultPrice: client.defaultPrice || 0,
    address: client.address?.trim() || '',
    notes: client.notes?.trim() || '',
    status: client.status || 'ativo',
    createdAt: Date.now()
  };

  const updatedList = [newClient, ...list];
  saveStoredClientes(updatedList);
  return newClient;
}

export function deleteClient(id: string): void {
  const list = getStoredClientes();
  const filtered = list.filter((c) => c.id !== id);
  saveStoredClientes(filtered);
}
