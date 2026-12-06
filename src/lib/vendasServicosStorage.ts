import { SaleServiceItem } from '../types';

const STORAGE_KEY = 'agenda_hp_vendas_servicos_data_v1';

const INITIAL_DATA: SaleServiceItem[] = [
  {
    id: 'vs-1',
    clientId: 'cli-1',
    clientName: 'Helio Pedro (Gestão Central)',
    description: 'Manutenção Preventiva de Sistema & Consultoria',
    category: 'servico',
    date: new Date().toISOString().split('T')[0],
    time: '14:30',
    value: 1850,
    quantity: 1,
    paymentMethod: 'pix',
    status: 'concluido',
    notes: 'Serviço executado com sucesso e relatório entregue.',
    createdAt: Date.now() - 86400000
  },
  {
    id: 'vs-2',
    clientId: 'cli-2',
    clientName: 'Transportes & Logística Rio',
    description: 'Mensalidade Operacional de Frota - Outubro',
    category: 'mensalidade',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    value: 3400,
    quantity: 1,
    paymentMethod: 'boleto',
    status: 'em_andamento',
    notes: 'Aguardando compensação bancária do boleto.',
    createdAt: Date.now() - 48 * 3600000
  },
  {
    id: 'vs-3',
    clientId: 'cli-3',
    clientName: 'Clínica Saúde & Vida',
    description: 'Instalação de Módulos de Atendimento & Treinamento',
    category: 'venda',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    value: 1200,
    quantity: 1,
    paymentMethod: 'pix',
    status: 'pendente',
    notes: 'Agendado para faturamento no dia do vencimento.',
    createdAt: Date.now() - 72 * 3600000
  }
];

export function getStoredVendasServicos(): SaleServiceItem[] {
  if (typeof window === 'undefined') return INITIAL_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DATA;
  } catch (err) {
    console.warn('Erro ao ler vendas/serviços:', err);
    return INITIAL_DATA;
  }
}

export function saveStoredVendasServicos(items: SaleServiceItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Erro ao salvar vendas/serviços:', err);
  }
}

export function upsertSaleService(item: Partial<SaleServiceItem> & { description: string; value: number }): SaleServiceItem {
  const list = getStoredVendasServicos();
  const existingIdx = item.id ? list.findIndex((i) => i.id === item.id) : -1;

  if (existingIdx !== -1) {
    const updated: SaleServiceItem = {
      ...list[existingIdx],
      ...item,
      updatedAt: Date.now()
    };
    list[existingIdx] = updated;
    saveStoredVendasServicos(list);
    return updated;
  }

  const newItem: SaleServiceItem = {
    id: item.id || `vs_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    clientId: item.clientId || '',
    clientName: item.clientName || 'Cliente Geral',
    description: item.description.trim(),
    category: item.category || 'servico',
    date: item.date || new Date().toISOString().split('T')[0],
    time: item.time || '10:00',
    value: item.value,
    quantity: item.quantity || 1,
    paymentMethod: item.paymentMethod || 'pix',
    status: item.status || 'pendente',
    notes: item.notes?.trim() || '',
    createdAt: Date.now()
  };

  const updatedList = [newItem, ...list];
  saveStoredVendasServicos(updatedList);
  return newItem;
}

export function deleteSaleService(id: string): void {
  const list = getStoredVendasServicos();
  const filtered = list.filter((i) => i.id !== id);
  saveStoredVendasServicos(filtered);
}
