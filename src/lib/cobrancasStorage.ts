import { BillingItem, Appointment } from '../types';
import { getStoredVendasServicos } from './vendasServicosStorage';
import { getStoredClientes } from './clientesStorage';

const COBRANCAS_STORAGE_KEY = 'agenda_hp_cobrancas_data_v1';

export function getStoredCobrancas(): BillingItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(COBRANCAS_STORAGE_KEY);
    let list: BillingItem[] = raw ? JSON.parse(raw) : [];

    // Auto-recognize from Vendas / Serviços that are pending or active!
    const vendas = getStoredVendasServicos();
    const clientes = getStoredClientes();

    // Reconcile vendas into cobrancas if not already present
    let hasNew = false;
    for (const v of vendas) {
      const alreadyInList = list.some((c) => c.saleServiceId === v.id);
      if (!alreadyInList) {
        const clientObj = clientes.find((cli) => cli.id === v.clientId || cli.name === v.clientName);
        list.push({
          id: `cob_${v.id}`,
          saleServiceId: v.id,
          clientId: v.clientId,
          clientName: v.clientName,
          clientPhone: clientObj?.phone || '',
          description: v.description,
          value: v.value,
          dueDate: v.date,
          paymentMethod: v.paymentMethod,
          status: v.status === 'concluido' ? 'pago' : 'pendente',
          alarmSynced: false,
          notes: v.notes,
          createdAt: v.createdAt
        });
        hasNew = true;
      }
    }

    if (hasNew || !raw) {
      localStorage.setItem(COBRANCAS_STORAGE_KEY, JSON.stringify(list));
    }

    return list;
  } catch (err) {
    console.warn('Erro ao carregar cobranças:', err);
    return [];
  }
}

export function saveStoredCobrancas(items: BillingItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(COBRANCAS_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Erro ao salvar cobranças:', err);
  }
}

export function upsertBilling(item: Partial<BillingItem> & { description: string; value: number; dueDate: string }): BillingItem {
  const list = getStoredCobrancas();
  const existingIdx = item.id ? list.findIndex((c) => c.id === item.id) : -1;

  if (existingIdx !== -1) {
    const updated: BillingItem = {
      ...list[existingIdx],
      ...item,
      updatedAt: Date.now()
    };
    list[existingIdx] = updated;
    saveStoredCobrancas(list);
    return updated;
  }

  const newItem: BillingItem = {
    id: item.id || `cob_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    saleServiceId: item.saleServiceId,
    clientId: item.clientId,
    clientName: item.clientName || 'Cliente Geral',
    clientPhone: item.clientPhone,
    description: item.description.trim(),
    value: item.value,
    dueDate: item.dueDate,
    paymentMethod: item.paymentMethod || 'pix',
    status: item.status || 'pendente',
    alarmSynced: Boolean(item.alarmSynced),
    notes: item.notes?.trim() || '',
    createdAt: Date.now()
  };

  const updatedList = [newItem, ...list];
  saveStoredCobrancas(updatedList);
  return newItem;
}

export function deleteBilling(id: string): void {
  const list = getStoredCobrancas();
  const filtered = list.filter((c) => c.id !== id);
  saveStoredCobrancas(filtered);
}
