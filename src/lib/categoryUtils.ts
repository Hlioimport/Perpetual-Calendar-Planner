/**
 * Hierarchical Category Management System for Agenda HP
 * Supports Titles (Groups) with Subtitles (Subcategories) as requested
 */

export interface CategoryDefinition {
  id: string;
  name: string;
  badgeName: string;
  groupTitle: string;
  groupEmoji: string;
  badgeClass: string;
}

export interface CategoryGroup {
  title: string;
  emoji: string;
  items: CategoryDefinition[];
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    title: 'VIDA PESSOAL',
    emoji: '👤',
    items: [
      {
        id: 'pessoal_medico',
        name: 'Médico',
        badgeName: '[MÉDICO]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-200/70'
      },
      {
        id: 'pessoal_dentista',
        name: 'Dentista',
        badgeName: '[DENTISTA]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-200/70'
      },
      {
        id: 'pessoal_familia',
        name: 'Família',
        badgeName: '[FAMÍLIA]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300 border-pink-200/70'
      },
      {
        id: 'pessoal_amigos',
        name: 'Amigos',
        badgeName: '[AMIGOS]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200/70'
      },
      {
        id: 'pessoal_compromisso',
        name: 'Compromisso',
        badgeName: '[COMPROMISSO]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200/70'
      },
      {
        id: 'pessoal_viagem',
        name: 'Viagem',
        badgeName: '[VIAGEM]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border-sky-200/70'
      },
      {
        id: 'pessoal_aniversario',
        name: 'Aniversário',
        badgeName: '[ANIVERSÁRIO]',
        groupTitle: 'VIDA PESSOAL',
        groupEmoji: '👤',
        badgeClass: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-300 border-fuchsia-200/70'
      }
    ]
  },
  {
    title: 'TRABALHO',
    emoji: '💼',
    items: [
      {
        id: 'trabalho_reuniao',
        name: 'Reunião',
        badgeName: '[REUNIÃO]',
        groupTitle: 'TRABALHO',
        groupEmoji: '💼',
        badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200/70'
      },
      {
        id: 'trabalho_cliente',
        name: 'Cliente',
        badgeName: '[CLIENTE]',
        groupTitle: 'TRABALHO',
        groupEmoji: '💼',
        badgeClass: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 border-cyan-200/70'
      },
      {
        id: 'trabalho_projeto',
        name: 'Projeto',
        badgeName: '[PROJETO]',
        groupTitle: 'TRABALHO',
        groupEmoji: '💼',
        badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200/70'
      },
      {
        id: 'trabalho_entrega',
        name: 'Entrega',
        badgeName: '[ENTREGA]',
        groupTitle: 'TRABALHO',
        groupEmoji: '💼',
        badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200/70'
      },
      {
        id: 'trabalho_prazo',
        name: 'Prazo',
        badgeName: '[PRAZO]',
        groupTitle: 'TRABALHO',
        groupEmoji: '💼',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200/70'
      }
    ]
  },
  {
    title: 'DESENVOLVIMENTO',
    emoji: '📚',
    items: [
      {
        id: 'desenvolvimento_estudar',
        name: 'Estudar',
        badgeName: '[ESTUDAR]',
        groupTitle: 'DESENVOLVIMENTO',
        groupEmoji: '📚',
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200/70'
      },
      {
        id: 'desenvolvimento_curso',
        name: 'Curso',
        badgeName: '[CURSO]',
        groupTitle: 'DESENVOLVIMENTO',
        groupEmoji: '📚',
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200/70'
      },
      {
        id: 'desenvolvimento_leitura',
        name: 'Leitura',
        badgeName: '[LEITURA]',
        groupTitle: 'DESENVOLVIMENTO',
        groupEmoji: '📚',
        badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200/70'
      },
      {
        id: 'desenvolvimento_treinamento',
        name: 'Treinamento',
        badgeName: '[TREINAMENTO]',
        groupTitle: 'DESENVOLVIMENTO',
        groupEmoji: '📚',
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200/70'
      }
    ]
  },
  {
    title: 'ORGANIZAÇÃO / ROTINA',
    emoji: '🧠',
    items: [
      {
        id: 'rotina_planejar',
        name: 'Planejar',
        badgeName: '[PLANEJAR]',
        groupTitle: 'ORGANIZAÇÃO / ROTINA',
        groupEmoji: '🧠',
        badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200/70'
      },
      {
        id: 'rotina_revisao',
        name: 'Revisão',
        badgeName: '[REVISÃO]',
        groupTitle: 'ORGANIZAÇÃO / ROTINA',
        groupEmoji: '🧠',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200/70'
      },
      {
        id: 'rotina_semana',
        name: 'Semana',
        badgeName: '[SEMANA]',
        groupTitle: 'ORGANIZAÇÃO / ROTINA',
        groupEmoji: '🧠',
        badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-200/70'
      },
      {
        id: 'rotina_rotina',
        name: 'Rotina',
        badgeName: '[ROTINA]',
        groupTitle: 'ORGANIZAÇÃO / ROTINA',
        groupEmoji: '🧠',
        badgeClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200/70'
      }
    ]
  },
  {
    title: 'SAÚDE & BEM-ESTAR',
    emoji: '🩺',
    items: [
      {
        id: 'saude_exame',
        name: 'Exame',
        badgeName: '[EXAME]',
        groupTitle: 'SAÚDE & BEM-ESTAR',
        groupEmoji: '🩺',
        badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200/70'
      },
      {
        id: 'saude_treino',
        name: 'Treino / Academia',
        badgeName: '[TREINO]',
        groupTitle: 'SAÚDE & BEM-ESTAR',
        groupEmoji: '🩺',
        badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200/70'
      },
      {
        id: 'saude_medicamento',
        name: 'Medicamento',
        badgeName: '[MEDICAMENTO]',
        groupTitle: 'SAÚDE & BEM-ESTAR',
        groupEmoji: '🩺',
        badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200/70'
      },
      {
        id: 'saude_terapia',
        name: 'Terapia / Consulta',
        badgeName: '[TERAPIA]',
        groupTitle: 'SAÚDE & BEM-ESTAR',
        groupEmoji: '🩺',
        badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200/70'
      }
    ]
  },
  {
    title: 'FINANÇAS',
    emoji: '💰',
    items: [
      {
        id: 'financas_pagamento',
        name: 'Pagamento',
        badgeName: '[PAGAMENTO]',
        groupTitle: 'FINANÇAS',
        groupEmoji: '💰',
        badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200/70'
      },
      {
        id: 'financas_cobranca',
        name: 'Cobrança',
        badgeName: '[COBRANÇA]',
        groupTitle: 'FINANÇAS',
        groupEmoji: '💰',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200/70'
      },
      {
        id: 'financas_banco',
        name: 'Banco / Investimento',
        badgeName: '[BANCO]',
        groupTitle: 'FINANÇAS',
        groupEmoji: '💰',
        badgeClass: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 border-green-200/70'
      }
    ]
  },
  {
    title: 'GERAL & OUTROS',
    emoji: '📌',
    items: [
      {
        id: 'geral_urgente',
        name: 'Urgente',
        badgeName: '[URGENTE]',
        groupTitle: 'GERAL',
        groupEmoji: '🚨',
        badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300/80 font-bold'
      },
      {
        id: 'geral_lembrete',
        name: 'Lembrete',
        badgeName: '[LEMBRETE]',
        groupTitle: 'GERAL',
        groupEmoji: '🔔',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200/70'
      },
      {
        id: 'geral_outro',
        name: 'Outro',
        badgeName: '[OUTRO]',
        groupTitle: 'GERAL',
        groupEmoji: '📌',
        badgeClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200/70'
      }
    ]
  }
];

// Flat lookup map by id
const CATEGORY_MAP: Record<string, CategoryDefinition> = {};
CATEGORY_GROUPS.forEach((group) => {
  group.items.forEach((item) => {
    CATEGORY_MAP[item.id] = item;
  });
});

// Backwards compatibility mappings for legacy 6 category values
CATEGORY_MAP['trabalho'] = {
  id: 'trabalho',
  name: 'Trabalho',
  badgeName: '[TRABALHO]',
  groupTitle: 'TRABALHO',
  groupEmoji: '💼',
  badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200/70'
};

CATEGORY_MAP['pessoal'] = {
  id: 'pessoal',
  name: 'Pessoal',
  badgeName: '[PESSOAL]',
  groupTitle: 'VIDA PESSOAL',
  groupEmoji: '👤',
  badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-200/70'
};

CATEGORY_MAP['reuniao'] = {
  id: 'reuniao',
  name: 'Reunião',
  badgeName: '[REUNIÃO]',
  groupTitle: 'TRABALHO',
  groupEmoji: '🤝',
  badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border-orange-200/70'
};

CATEGORY_MAP['saude'] = {
  id: 'saude',
  name: 'Saúde',
  badgeName: '[SAÚDE]',
  groupTitle: 'SAÚDE & BEM-ESTAR',
  groupEmoji: '🩺',
  badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200/70'
};

CATEGORY_MAP['estudos'] = {
  id: 'estudos',
  name: 'Estudos',
  badgeName: '[ESTUDOS]',
  groupTitle: 'DESENVOLVIMENTO',
  groupEmoji: '📚',
  badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200/70'
};

CATEGORY_MAP['outro'] = {
  id: 'outro',
  name: 'Outro',
  badgeName: '[OUTRO]',
  groupTitle: 'GERAL',
  groupEmoji: '📌',
  badgeClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200/70'
};

CATEGORY_MAP['lembrete'] = {
  id: 'lembrete',
  name: 'Lembrete',
  badgeName: '[LEMBRETE]',
  groupTitle: 'LEMBRETES & ALARMES',
  groupEmoji: '🔔',
  badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300/80 font-bold'
};

CATEGORY_MAP['alarme'] = {
  id: 'alarme',
  name: 'Alarme',
  badgeName: '[ALARME]',
  groupTitle: 'LEMBRETES & ALARMES',
  groupEmoji: '⏰',
  badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300/80 font-bold'
};

CATEGORY_MAP['alarm'] = CATEGORY_MAP['alarme'];
CATEGORY_MAP['lembretes'] = CATEGORY_MAP['lembrete'];
CATEGORY_MAP['geral_lembrete'] = CATEGORY_MAP['lembrete'];

/**
 * Returns formatted label with group emoji and subtitle badge for any category ID
 */
export const getFullCategoryDisplay = (categoryId?: string): { emoji: string; title: string; subtitle: string; fullLabel: string } => {
  if (!categoryId) {
    return { emoji: '💼', title: 'TRABALHO', subtitle: '[PROJETO]', fullLabel: '💼 [Projeto]' };
  }

  const def = CATEGORY_MAP[categoryId];
  if (def) {
    return {
      emoji: def.groupEmoji,
      title: def.groupTitle,
      subtitle: def.badgeName,
      fullLabel: `${def.groupEmoji} ${def.badgeName}`
    };
  }

  return { emoji: '📌', title: 'GERAL', subtitle: `[${categoryId.toUpperCase()}]`, fullLabel: `📌 [${categoryId}]` };
};

/**
 * Returns badge styling classes for any category
 */
export const getCategoryBadgeStyle = (categoryId?: string): string => {
  if (!categoryId) return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200/70';
  return CATEGORY_MAP[categoryId]?.badgeClass || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200/70';
};
