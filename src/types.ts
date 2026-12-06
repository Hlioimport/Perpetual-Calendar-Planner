export type AppointmentStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export type CategoryType =
  | 'trabalho'
  | 'pessoal'
  | 'reuniao'
  | 'saude'
  | 'estudos'
  | 'outro'
  | string;

export type AlarmSoundType =
  | 'digital'
  | 'chime'
  | 'bip'
  | 'bell'
  | 'marimba'
  | 'native'
  | string;

export interface TeamContact {
  id: string;
  name: string;
  phone: string; // Ex: "+55 81 99999-9999" ou "81999999999"
  role?: string; // Ex: "Equipe", "Cliente", "Família", "Gerência"
  email?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  userEmail: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  durationMinutes?: number;
  notes?: string;
  status: AppointmentStatus;
  category: CategoryType;
  color?: string; // Optional custom hex/tailwind color
  alarmEnabled?: boolean; // If alarm bip should fire at appointment time
  soundType?: AlarmSoundType; // Type of sound tone for the alarm
  customSoundUrl?: string; // Base64 or Blob URL for user's uploaded phone ringtone/download
  customSoundName?: string; // File name of the custom sound
  persistentNotification?: boolean; // If true, stays pinned in Android/Windows notification tray until "Em Andamento"
  notifyEmail?: boolean; // If true, triggers email alert / forwarding options
  reminderMinutes?: number; // 0 for on-time, 5 for 5 min before, 15 for 15 min before, etc.
  contacts?: TeamContact[]; // Contacts / Team members linked to this appointment for WhatsApp / sharing
  sharedWithEmails?: string[]; // Array of emails that have access to this item
  agendaId?: string; // If part of a specific shared agenda ID
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface AgendaShare {
  id: string;
  ownerUid: string;
  ownerEmail: string;
  sharedWithEmail: string;
  sharedWithUid?: string;
  status: 'pending' | 'accepted';
  createdAt: number;
}

export interface CSVRowAppointment {
  date: string;
  time?: string;
  title: string;
  notes?: string;
  category?: string;
  status?: string;
}

export type CalendarViewType = 'month' | 'agenda' | 'reminders' | 'week' | 'widget';

export interface FilterOptions {
  searchTerm: string;
  category: string;
  status: string;
  onlyWithNotes: boolean;
}

export interface ClientItem {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: 'cliente' | 'contato' | 'familia';
  dueDay?: number; // 1-31
  defaultPrice?: number;
  address?: string;
  notes?: string;
  status: 'ativo' | 'inativo' | 'pendente';
  createdAt: number;
  updatedAt?: number;
}

export interface SaleServiceItem {
  id: string;
  clientId?: string;
  clientName: string;
  description: string;
  category: 'venda' | 'servico' | 'mensalidade' | 'consultoria' | 'outro';
  date: string; // YYYY-MM-DD
  time?: string;
  value: number;
  quantity?: number;
  paymentMethod: 'pix' | 'boleto' | 'cartao_credito' | 'cartao_debito' | 'dinheiro' | 'a_prazo';
  status: 'concluido' | 'em_andamento' | 'pendente' | 'cancelado';
  notes?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface BillingItem {
  id: string;
  saleServiceId?: string;
  clientId?: string;
  clientName: string;
  clientPhone?: string;
  description: string;
  value: number;
  dueDate: string; // YYYY-MM-DD
  paymentMethod?: string;
  status: 'pendente' | 'pago' | 'atrasado';
  alarmSynced?: boolean;
  notes?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface ExpedienteTurn {
  id: string;
  start: string; // HH:mm
  end: string;   // HH:mm
}

export interface ExpedienteDay {
  dayIndex: number; // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  dayName: string;
  enabled: boolean;
  turns: ExpedienteTurn[];
}
