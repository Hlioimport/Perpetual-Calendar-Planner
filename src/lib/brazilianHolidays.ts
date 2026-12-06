import { Appointment } from '../types';

export interface HolidayDefinition {
  id: string;
  type: 'national' | 'state' | 'municipal' | 'commemorative';
  title: string;
  date: string; // YYYY-MM-DD
  month: number;
  day: number;
  description: string;
  state?: string;
  city?: string;
}

/**
 * Calculates Easter Sunday for a given year using Meeus/Jones/Butcher algorithm
 */
export function getEasterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/**
 * Generates mobile holidays based on Easter date:
 * - Carnaval: 47 days before Easter
 * - Quarta-feira de Cinzas: 46 days before Easter
 * - Sexta-feira Santa (Paixão de Cristo): 2 days before Easter
 * - Páscoa: Easter Sunday
 * - Corpus Christi: 60 days after Easter
 */
export function getMovableHolidays(year: number): HolidayDefinition[] {
  const easter = getEasterSunday(year);
  const easterDate = new Date(year, easter.month - 1, easter.day);

  const addDays = (d: Date, days: number): Date => {
    const res = new Date(d);
    res.setDate(res.getDate() + days);
    return res;
  };

  const toIso = (d: Date): string => {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  };

  const carnavalDate = addDays(easterDate, -47);
  const quartaCinzasDate = addDays(easterDate, -46);
  const sextaSantaDate = addDays(easterDate, -2);
  const corpusChristiDate = addDays(easterDate, 60);

  return [
    {
      id: `carnaval-${year}`,
      type: 'national',
      title: 'Carnaval',
      date: toIso(carnavalDate),
      month: carnavalDate.getMonth() + 1,
      day: carnavalDate.getDate(),
      description: 'Ponto facultativo nacional / Terça-feira de Carnaval.'
    },
    {
      id: `quarta-cinzas-${year}`,
      type: 'national',
      title: 'Quarta-feira de Cinzas',
      date: toIso(quartaCinzasDate),
      month: quartaCinzasDate.getMonth() + 1,
      day: quartaCinzasDate.getDate(),
      description: 'Início da Quaresma / Ponto facultativo até 14h.'
    },
    {
      id: `sexta-santa-${year}`,
      type: 'national',
      title: 'Sexta-feira Santa (Paixão de Cristo)',
      date: toIso(sextaSantaDate),
      month: sextaSantaDate.getMonth() + 1,
      day: sextaSantaDate.getDate(),
      description: 'Feriado Nacional religioso (Crucificação de Jesus Cristo).'
    },
    {
      id: `pascoa-${year}`,
      type: 'commemorative',
      title: 'Domingo de Páscoa',
      date: toIso(easterDate),
      month: easterDate.getMonth() + 1,
      day: easterDate.getDate(),
      description: 'Celebração da Ressurreição de Jesus Cristo.'
    },
    {
      id: `corpus-christi-${year}`,
      type: 'national',
      title: 'Corpus Christi',
      date: toIso(corpusChristiDate),
      month: corpusChristiDate.getMonth() + 1,
      day: corpusChristiDate.getDate(),
      description: 'Celebração do Corpo de Cristo (Ponto facultativo / Feriado em muitas cidades).'
    }
  ];
}

/**
 * Official Fixed Brazilian National Holidays (Lei nº 662/1949, Lei nº 10.607/2002 e Lei nº 14.759/2023)
 */
export const FIXED_NATIONAL_HOLIDAYS = [
  { month: 1, day: 1, title: 'Confraternização Universal (Ano Novo)', description: 'Feriado Nacional civil.' },
  { month: 4, day: 21, title: 'Tiradentes', description: 'Feriado Nacional em memória de Joaquim José da Silva Xavier.' },
  { month: 5, day: 1, title: 'Dia Mundial do Trabalho', description: 'Feriado Nacional dos trabalhadores.' },
  { month: 9, day: 7, title: 'Independência do Brasil', description: 'Feriado Nacional em comemoração ao Grito do Ipiranga de 1822.' },
  { month: 10, day: 12, title: 'Nossa Senhora Aparecida', description: 'Feriado Nacional religioso: Padroeira do Brasil.' },
  { month: 11, day: 2, title: 'Finados', description: 'Feriado Nacional em memória aos entes queridos.' },
  { month: 11, day: 15, title: 'Proclamação da República', description: 'Feriado Nacional civil de 1889.' },
  { month: 11, day: 20, title: 'Dia Nacional de Zumbi e da Consciência Negra', description: 'Feriado Nacional oficial em todo o território brasileiro.' },
  { month: 12, day: 25, title: 'Natal', description: 'Feriado Nacional comemoração do nascimento de Jesus Cristo.' }
];

/**
 * Official State Holidays in Brazil (por Estado / UF)
 */
export const BRAZILIAN_STATE_HOLIDAYS: Record<string, { month: number; day: number; title: string; description: string }[]> = {
  SP: [{ month: 7, day: 9, title: 'Revolução Constitucionalista de 1932', description: 'Feriado Estadual no Estado de São Paulo.' }],
  RJ: [
    { month: 4, day: 23, title: 'Dia de São Jorge', description: 'Feriado Estadual no Rio de Janeiro.' },
    { month: 11, day: 20, title: 'Dia da Consciência Negra', description: 'Feriado Estadual no Rio de Janeiro.' }
  ],
  MG: [{ month: 4, day: 21, title: 'Data Magna de Minas Gerais', description: 'Feriado Estadual em homenagem a Tiradentes.' }],
  RS: [{ month: 9, day: 20, title: 'Revolução Farroupilha (Dia do Gaúcho)', description: 'Feriado Estadual no Rio Grande do Sul.' }],
  BA: [{ month: 7, day: 2, title: 'Independência da Bahia', description: 'Feriado Estadual em comemoração à vitória de 1823.' }],
  PE: [
    { month: 3, day: 6, title: 'Data Magna de Pernambuco (Revolução de 1817)', description: 'Feriado Estadual em Pernambuco.' },
    { month: 6, day: 24, title: 'Dia de São João', description: 'Feriado tradicional junino estadual em Pernambuco.' }
  ],
  CE: [{ month: 3, day: 25, title: 'Data Magna do Ceará (Abolição da Escravidão)', description: 'Feriado Estadual no Ceará.' }],
  PR: [{ month: 12, day: 19, title: 'Emancipação Política do Paraná', description: 'Feriado Estadual no Paraná.' }],
  SC: [{ month: 8, day: 11, title: 'Criação da Capitania de Santa Catarina', description: 'Data Magna de Santa Catarina.' }],
  GO: [{ month: 10, day: 24, title: 'Pedra Fundamental de Goiânia', description: 'Feriado Estadual em Goiás.' }],
  DF: [
    { month: 4, day: 21, title: 'Fundação de Brasília', description: 'Feriado comemorativo no Distrito Federal.' },
    { month: 11, day: 30, title: 'Dia do Evangélico', description: 'Feriado no Distrito Federal.' }
  ],
  AM: [
    { month: 9, day: 5, title: 'Elevação do Amazonas à categoria de Província', description: 'Feriado Estadual no Amazonas.' },
    { month: 12, day: 8, title: 'Nossa Senhora da Conceição', description: 'Feriado religioso estadual no Amazonas.' }
  ],
  PA: [{ month: 8, day: 15, title: 'Adesão do Grão-Pará à Independência', description: 'Feriado Estadual no Pará.' }],
  MA: [{ month: 7, day: 28, title: 'Adesão do Maranhão à Independência', description: 'Feriado Estadual no Maranhão.' }],
  PI: [{ month: 10, day: 19, title: 'Dia do Piauí', description: 'Feriado Estadual comemorativo da independência no Piauí.' }],
  RN: [{ month: 10, day: 3, title: 'Mártires de Cunhaú e Uruuaçu', description: 'Feriado Estadual no Rio Grande do Norte.' }],
  PB: [{ month: 8, day: 5, title: 'Fundação do Estado da Paraíba', description: 'Feriado Estadual na Paraíba.' }],
  AL: [{ month: 9, day: 16, title: 'Emancipação Política de Alagoas', description: 'Feriado Estadual em Alagoas.' }],
  SE: [{ month: 7, day: 8, title: 'Emancipação Política de Sergipe', description: 'Feriado Estadual em Sergipe.' }],
  MT: [{ month: 11, day: 20, title: 'Consciência Negra', description: 'Feriado Estadual em Mato Grosso.' }],
  MS: [{ month: 10, day: 11, title: 'Criação do Estado de Mato Grosso do Sul', description: 'Feriado Estadual no Mato Grosso do Sul.' }],
  ES: [{ month: 10, day: 28, title: 'Dia do Servidor Público', description: 'Ponto facultativo estadual no Espírito Santo.' }],
  RO: [
    { month: 1, day: 4, title: 'Criação do Estado de Rondônia', description: 'Feriado Estadual em Rondônia.' },
    { month: 6, day: 18, title: 'Dia do Evangélico', description: 'Feriado Estadual em Rondônia.' }
  ],
  AC: [
    { month: 1, day: 23, title: 'Dia do Evangélico', description: 'Feriado Estadual no Acre.' },
    { month: 6, day: 15, title: 'Aniversário do Estado do Acre', description: 'Feriado Estadual no Acre.' },
    { month: 11, day: 17, title: 'Assinatura do Tratado de Petrópolis', description: 'Feriado Estadual no Acre.' }
  ],
  AP: [
    { month: 3, day: 19, title: 'Dia de São José (Padroeiro do Amapá)', description: 'Feriado Estadual no Amapá.' },
    { month: 9, day: 13, title: 'Criação do Território Federal do Amapá', description: 'Feriado Estadual no Amapá.' }
  ],
  RR: [{ month: 10, day: 5, title: 'Criação do Estado de Roraima', description: 'Feriado Estadual em Roraima.' }],
  TO: [
    { month: 9, day: 8, title: 'Padroeira do Tocantins (N. Sra. da Natividade)', description: 'Feriado Estadual no Tocantins.' },
    { month: 10, day: 5, title: 'Criação do Estado do Tocantins', description: 'Feriado Estadual no Tocantins.' }
  ]
};

/**
 * Common Municipal Holidays in Brazil
 */
export const COMMON_MUNICIPAL_HOLIDAYS = [
  { city: 'São Paulo (SP)', month: 1, day: 25, title: 'Aniversário da Cidade de São Paulo', description: 'Feriado municipal em São Paulo (capital).' },
  { city: 'Rio de Janeiro (RJ)', month: 1, day: 20, title: 'Dia de São Sebastião (Padroeiro do RJ)', description: 'Feriado municipal no Rio de Janeiro (capital).' },
  { city: 'Belo Horizonte (MG)', month: 12, day: 8, title: 'Nossa Senhora da Conceição', description: 'Feriado municipal em Belo Horizonte.' },
  { city: 'Belo Horizonte (MG)', month: 8, day: 15, title: 'Assunção de Nossa Senhora', description: 'Feriado municipal em Belo Horizonte.' },
  { city: 'Salvador (BA)', month: 12, day: 8, title: 'Nossa Senhora da Conceição da Praia', description: 'Feriado municipal em Salvador (Padroeira da Bahia).' },
  { city: 'Curitiba (PR)', month: 9, day: 8, title: 'Nossa Senhora da Luz dos Pinhais (Padroeira)', description: 'Feriado municipal em Curitiba.' },
  { city: 'Porto Alegre (RS)', month: 2, day: 2, title: 'Nossa Senhora dos Navegantes', description: 'Feriado municipal em Porto Alegre.' },
  { city: 'Recife (PE)', month: 7, day: 16, title: 'Nossa Senhora do Carmo (Padroeira do Recife)', description: 'Feriado municipal em Recife.' },
  { city: 'Recife (PE)', month: 12, day: 8, title: 'Nossa Senhora da Conceição', description: 'Feriado municipal em Recife.' },
  { city: 'Fortaleza (CE)', month: 8, day: 15, title: 'Nossa Senhora da Assunção (Padroeira de Fortaleza)', description: 'Feriado municipal em Fortaleza.' },
  { city: 'Goiânia (GO)', month: 10, day: 24, title: 'Aniversário de Goiânia', description: 'Feriado municipal em Goiânia.' },
  { city: 'Manaus (AM)', month: 10, day: 24, title: 'Aniversário de Manaus', description: 'Feriado municipal em Manaus.' }
];

export const BRAZILIAN_STATES = [
  { uf: 'AC', name: 'Acre' },
  { uf: 'AL', name: 'Alagoas' },
  { uf: 'AP', name: 'Amapá' },
  { uf: 'AM', name: 'Amazonas' },
  { uf: 'BA', name: 'Bahia' },
  { uf: 'CE', name: 'Ceará' },
  { uf: 'DF', name: 'Distrito Federal' },
  { uf: 'ES', name: 'Espírito Santo' },
  { uf: 'GO', name: 'Goiás' },
  { uf: 'MA', name: 'Maranhão' },
  { uf: 'MT', name: 'Mato Grosso' },
  { uf: 'MS', name: 'Mato Grosso do Sul' },
  { uf: 'MG', name: 'Minas Gerais' },
  { uf: 'PA', name: 'Pará' },
  { uf: 'PB', name: 'Paraíba' },
  { uf: 'PR', name: 'Paraná' },
  { uf: 'PE', name: 'Pernambuco' },
  { uf: 'PI', name: 'Piauí' },
  { uf: 'RJ', name: 'Rio de Janeiro' },
  { uf: 'RN', name: 'Rio Grande do Norte' },
  { uf: 'RS', name: 'Rio Grande do Sul' },
  { uf: 'RO', name: 'Rondônia' },
  { uf: 'RR', name: 'Roraima' },
  { uf: 'SC', name: 'Santa Catarina' },
  { uf: 'SP', name: 'São Paulo' },
  { uf: 'SE', name: 'Sergipe' },
  { uf: 'TO', name: 'Tocantins' }
];

/**
 * Returns all holidays for a given year, optionally filtering or including state and municipal holidays.
 */
export function getHolidaysForYear(
  year: number,
  options: {
    includeNational?: boolean;
    stateUf?: string;
    includeMunicipal?: boolean;
    customMunicipal?: { title: string; month: number; day: number; description?: string }[];
  } = {}
): HolidayDefinition[] {
  const { includeNational = true, stateUf, includeMunicipal = false, customMunicipal = [] } = options;
  const holidays: HolidayDefinition[] = [];

  const pad = (n: number) => String(n).padStart(2, '0');

  // 1. National Fixed Holidays
  if (includeNational) {
    for (const h of FIXED_NATIONAL_HOLIDAYS) {
      holidays.push({
        id: `nat-${year}-${h.month}-${h.day}`,
        type: 'national',
        title: h.title,
        date: `${year}-${pad(h.month)}-${pad(h.day)}`,
        month: h.month,
        day: h.day,
        description: h.description
      });
    }

    // 2. Movable Holidays (Carnaval, Sexta-feira Santa, etc.)
    const movable = getMovableHolidays(year);
    holidays.push(...movable);
  }

  // 3. State Holidays
  if (stateUf && BRAZILIAN_STATE_HOLIDAYS[stateUf]) {
    for (const sh of BRAZILIAN_STATE_HOLIDAYS[stateUf]) {
      holidays.push({
        id: `state-${stateUf}-${year}-${sh.month}-${sh.day}`,
        type: 'state',
        title: `${sh.title} (${stateUf})`,
        date: `${year}-${pad(sh.month)}-${pad(sh.day)}`,
        month: sh.month,
        day: sh.day,
        description: sh.description,
        state: stateUf
      });
    }
  }

  // 4. Common Municipal Holidays
  if (includeMunicipal) {
    for (const mh of COMMON_MUNICIPAL_HOLIDAYS) {
      holidays.push({
        id: `mun-${year}-${mh.month}-${mh.day}-${mh.city.replace(/[^a-zA-Z]/g, '')}`,
        type: 'municipal',
        title: `${mh.title} - ${mh.city}`,
        date: `${year}-${pad(mh.month)}-${pad(mh.day)}`,
        month: mh.month,
        day: mh.day,
        description: mh.description,
        city: mh.city
      });
    }
  }

  // 5. Custom Municipal Holidays
  if (customMunicipal && customMunicipal.length > 0) {
    for (const cm of customMunicipal) {
      holidays.push({
        id: `custom-mun-${year}-${cm.month}-${cm.day}-${cm.title.replace(/[^a-zA-Z]/g, '')}`,
        type: 'municipal',
        title: cm.title,
        date: `${year}-${pad(cm.month)}-${pad(cm.day)}`,
        month: cm.month,
        day: cm.day,
        description: cm.description || 'Feriado Municipal cadastrado pelo usuário.'
      });
    }
  }

  // Sort chronologically
  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Converts holiday definitions directly to Appointment objects for Agenda HP
 */
export function convertHolidaysToAppointments(
  holidays: HolidayDefinition[],
  options: { setAlarmAt0800?: boolean } = {}
): Partial<Appointment>[] {
  return holidays.map((h) => ({
    title: `🇧🇷 ${h.title}`,
    date: h.date,
    time: options.setAlarmAt0800 ? '08:00' : '',
    notes: `${h.description}\n[Feriado Importado Oficial - Agenda HP]`,
    category: 'outro',
    status: 'pending',
    alarmEnabled: Boolean(options.setAlarmAt0800),
    persistentNotification: Boolean(options.setAlarmAt0800)
  }));
}

/**
 * Backward compatibility helper for GoogleCalendarModal and bulk holiday imports
 */
export function generateBrazilianCommemorativeAppointments(
  years: number[] = [2025, 2026, 2027]
): Partial<Appointment>[] {
  const result: Partial<Appointment>[] = [];
  for (const yr of years) {
    const holidays = getHolidaysForYear(yr, { includeNational: true });
    const appts = convertHolidaysToAppointments(holidays, { setAlarmAt0800: true });
    result.push(...appts);
  }
  return result;
}

export const PERPETUAL_HOLIDAYS_STORAGE_KEY = 'agenda_hp_perpetual_holidays_v1';

export interface CustomHolidayRule {
  id: string;
  title: string;
  month: number;
  day: number;
  description?: string;
  repeatYearly: boolean;
  year?: number;
}

export interface PerpetualHolidayConfig {
  enabled: boolean;
  repeatYearly: boolean;
  referenceYear: number;
  includeNational: boolean;
  stateUf: string;
  includeMunicipal: boolean;
  customMunicipal: CustomHolidayRule[];
  updatedAt: number;
}

export function getDefaultPerpetualHolidayConfig(): PerpetualHolidayConfig {
  return {
    enabled: false,
    repeatYearly: true,
    referenceYear: new Date().getFullYear(),
    includeNational: true,
    stateUf: 'SP',
    includeMunicipal: false,
    customMunicipal: [],
    updatedAt: Date.now()
  };
}

export function getSavedPerpetualHolidayConfig(): PerpetualHolidayConfig {
  const fallback = getDefaultPerpetualHolidayConfig();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(PERPETUAL_HOLIDAYS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      enabled: Boolean(parsed.enabled),
      repeatYearly: parsed.repeatYearly !== false,
      referenceYear: Number(parsed.referenceYear) || fallback.referenceYear,
      includeNational: parsed.includeNational !== false,
      stateUf: typeof parsed.stateUf === 'string' ? parsed.stateUf : 'SP',
      includeMunicipal: Boolean(parsed.includeMunicipal),
      customMunicipal: Array.isArray(parsed.customMunicipal)
        ? parsed.customMunicipal
            .filter((c: any) => c && c.title && Number(c.month) >= 1 && Number(c.day) >= 1)
            .map((c: any, idx: number) => ({
              id: String(c.id || `custom-hol-${idx}-${c.month}-${c.day}`),
              title: String(c.title).trim(),
              month: Number(c.month),
              day: Number(c.day),
              description: c.description ? String(c.description) : 'Feriado Municipal Personalizado',
              repeatYearly: c.repeatYearly !== false,
              year: c.year ? Number(c.year) : undefined
            }))
        : [],
      updatedAt: Number(parsed.updatedAt) || Date.now()
    };
  } catch {
    return fallback;
  }
}

export function savePerpetualHolidayConfig(
  config: PerpetualHolidayConfig
): PerpetualHolidayConfig {
  const normalized: PerpetualHolidayConfig = {
    ...config,
    updatedAt: Date.now()
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PERPETUAL_HOLIDAYS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {}
  }
  return normalized;
}

/**
 * Resolves holidays for any YYYY-MM-DD date in the Perpetual Calendar when perpetual holiday display is enabled.
 * Automatically recalculates movable holidays (Carnaval, Sexta-feira Santa, Páscoa, Corpus Christi) for each year.
 */
export function getHolidaysForDateWithConfig(
  dateStr: string,
  config?: PerpetualHolidayConfig | null
): HolidayDefinition[] {
  if (!config || !config.enabled || !dateStr) return [];
  const norm = dateStr.trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(norm)) return [];
  const year = Number(norm.slice(0, 4));
  if (!config.repeatYearly && year !== config.referenceYear) {
    return [];
  }

  const activeCustom = (config.customMunicipal || [])
    .filter((c) => c.repeatYearly !== false || c.year === year)
    .map((c) => ({
      title: c.title,
      month: c.month,
      day: c.day,
      description: c.description
    }));

  const yearHolidays = getHolidaysForYear(year, {
    includeNational: config.includeNational,
    stateUf: config.stateUf || undefined,
    includeMunicipal: config.includeMunicipal,
    customMunicipal: activeCustom
  });

  return yearHolidays.filter((h) => h.date === norm);
}
