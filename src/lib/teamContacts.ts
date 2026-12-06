import { TeamContact, Appointment } from '../types';
import { getOfficialShareUrl } from './appConfig';

const CONTACTS_STORAGE_KEY = 'agenda_hp_team_contacts_v1';

const INITIAL_DEFAULT_CONTACTS: TeamContact[] = [
  {
    id: 'ct_helio',
    name: 'Helio Pedro',
    phone: '5581988880000',
    role: 'Organizador / Admin'
  },
  {
    id: 'ct_pedrinho',
    name: 'Pedrinho Recife',
    phone: '5581977771111',
    role: 'Equipe / Trabalho'
  },
  {
    id: 'ct_grupo_familia',
    name: 'Grupo Família / Equipe',
    phone: '',
    role: 'Grupo Geral'
  }
];

export const getTeamContacts = (): TeamContact[] => {
  if (typeof window === 'undefined') return INITIAL_DEFAULT_CONTACTS;
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(INITIAL_DEFAULT_CONTACTS));
      return INITIAL_DEFAULT_CONTACTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DEFAULT_CONTACTS;
  } catch {
    return INITIAL_DEFAULT_CONTACTS;
  }
};

export const saveTeamContact = (contact: Omit<TeamContact, 'id'> & { id?: string }): TeamContact => {
  const contacts = getTeamContacts();
  const id = contact.id || `ct_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const cleanPhone = cleanPhoneNumber(contact.phone);
  const newContact: TeamContact = {
    id,
    name: contact.name.trim(),
    phone: cleanPhone,
    role: contact.role?.trim() || 'Equipe',
    email: contact.email?.trim() || undefined
  };

  const existingIdx = contacts.findIndex((c) => c.id === id);
  let updated: TeamContact[];
  if (existingIdx >= 0) {
    updated = [...contacts];
    updated[existingIdx] = newContact;
  } else {
    updated = [newContact, ...contacts];
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }

  return newContact;
};

export const deleteTeamContact = (id: string): TeamContact[] => {
  const contacts = getTeamContacts();
  const filtered = contacts.filter((c) => c.id !== id);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(filtered));
    } catch {}
  }
  return filtered;
};

/**
 * Normalizes phone numbers for WhatsApp URL (removes spaces, hyphens, brackets; adds Brazil DDI 55 if needed)
 */
export const cleanPhoneNumber = (rawPhone: string): string => {
  if (!rawPhone) return '';
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';

  // If local Brazilian number with DDD (10 or 11 digits), prepend 55
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
};

/**
 * Formats a clean Brazilian display phone (e.g. +55 (81) 98888-0000)
 */
export const formatDisplayPhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return phone;
  if (digits.startsWith('55') && digits.length >= 12) {
    const ddd = digits.substring(2, 4);
    const rest = digits.substring(4);
    if (rest.length === 9) {
      return `+55 (${ddd}) ${rest.substring(0, 5)}-${rest.substring(5)}`;
    }
    return `+55 (${ddd}) ${rest.substring(0, 4)}-${rest.substring(4)}`;
  }
  return phone;
};

/**
 * Generates an executive, beautifully formatted WhatsApp invitation text
 */
export const generateAppointmentShareText = (appt: Partial<Appointment>, customAppUrl?: string): string => {
  const baseUrl = customAppUrl || getOfficialShareUrl();
  
  // Format date display (DD/MM/YYYY)
  let dateDisplay = appt.date || '';
  if (appt.date && appt.date.includes('-')) {
    const [y, m, d] = appt.date.split('-');
    if (y && m && d) dateDisplay = `${d}/${m}/${y}`;
  }

  const categoryNames: Record<string, string> = {
    trabalho: '💼 Trabalho',
    pessoal: '👤 Pessoal',
    reuniao: '🤝 Reunião de Equipe',
    saude: '🩺 Saúde',
    estudos: '📚 Estudos',
    outro: '📌 Geral'
  };

  const statusNames: Record<string, string> = {
    pending: '🟣 Pendente',
    in_progress: '🟡 Em Andamento',
    completed: '🟢 Concluído',
    cancelled: '🔴 Cancelado'
  };

  const lines = [
    `📅 *COMPROMISSO AGENDADO - AGENDA HP*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📌 *Título:* ${appt.title || 'Novo Compromisso'}`,
    `🗓️ *Data:* ${dateDisplay}`,
    `⏰ *Horário:* ${appt.time || 'Dia Todo'}`,
    `🏷️ *Categoria:* ${categoryNames[appt.category || 'trabalho'] || '💼 Trabalho'}`,
    `📊 *Status:* ${statusNames[appt.status || 'pending'] || '🟣 Pendente'}`
  ];

  if (appt.durationMinutes) {
    lines.push(`⏳ *Duração Estimada:* ${appt.durationMinutes} minutos`);
  }

  if (appt.contacts && appt.contacts.length > 0) {
    const contactNames = appt.contacts.map((c) => c.name).join(', ');
    lines.push(`👥 *Participantes / Equipe:* ${contactNames}`);
  }

  if (appt.notes && appt.notes.trim()) {
    lines.push(``);
    lines.push(`📝 *Anotações:*`);
    lines.push(`${appt.notes.trim()}`);
  }

  lines.push(`━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`📲 *Acesse a Agenda Online ou instale no celular:*`);
  lines.push(`${baseUrl}`);

  return lines.join('\n');
};

/**
 * Dispatches the appointment via WhatsApp to a specific phone number or general share
 */
export const shareToWhatsApp = (appt: Partial<Appointment>, phone?: string): boolean => {
  if (typeof window === 'undefined') return false;

  const text = generateAppointmentShareText(appt);
  const encodedText = encodeURIComponent(text);
  const cleanPhone = phone ? cleanPhoneNumber(phone) : '';

  let url: string;
  if (cleanPhone) {
    url = `https://wa.me/${cleanPhone}?text=${encodedText}`;
  } else {
    url = `https://api.whatsapp.com/send?text=${encodedText}`;
  }

  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (!opened) {
    window.location.href = url;
  }
  return true;
};

/**
 * Generates an email subject for the appointment
 */
export const generateEmailSubject = (appt: Partial<Appointment>): string => {
  let dateDisplay = appt.date || '';
  if (appt.date && appt.date.includes('-')) {
    const [y, m, d] = appt.date.split('-');
    if (y && m && d) dateDisplay = `${d}/${m}/${y}`;
  }
  return `[Agenda HP] Compromisso: ${appt.title || 'Agendamento'} (${dateDisplay} às ${appt.time || 'Dia Todo'})`;
};

/**
 * Dispatches the appointment via Email (mailto:) with subject, body, and participants
 */
export const shareToEmail = (appt: Partial<Appointment>, recipientEmails?: string[]): boolean => {
  if (typeof window === 'undefined') return false;

  const subject = encodeURIComponent(generateEmailSubject(appt));
  const bodyText = generateAppointmentShareText(appt);
  const body = encodeURIComponent(bodyText);

  // Collect emails from contacts or recipient list
  const emails = recipientEmails && recipientEmails.length > 0
    ? recipientEmails
    : (appt.contacts?.map((c) => c.email).filter(Boolean) as string[]) || [];

  const to = emails.join(',');
  const mailtoUrl = `mailto:${to}?subject=${subject}&body=${body}`;

  window.location.href = mailtoUrl;
  return true;
};

/**
 * Copies formatted appointment invite to clipboard
 */
export const copyAppointmentInvite = async (appt: Partial<Appointment>): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  const text = generateAppointmentShareText(appt);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch {
    return false;
  }
};

/**
 * Triggers native system share dialog (Android, iPhone, Windows)
 */
export const shareNativeOrWhatsApp = async (appt: Partial<Appointment>, phone?: string): Promise<boolean> => {
  if (typeof window === 'undefined') return false;

  const text = generateAppointmentShareText(appt);
  const title = `Agenda HP: ${appt.title || 'Compromisso'}`;

  // If phone is specifically provided, prioritize WhatsApp direct link
  if (phone) {
    return shareToWhatsApp(appt, phone);
  }

  // Use Web Share API if available (native Android/Windows share drawer)
  if (navigator.share) {
    try {
      await navigator.share({
        title,
        text,
        url: getOfficialShareUrl()
      });
      return true;
    } catch (err: any) {
      // If user cancelled, return false without error
      if (err.name === 'AbortError') return false;
    }
  }

  // Fallback to WhatsApp general share
  return shareToWhatsApp(appt);
};
