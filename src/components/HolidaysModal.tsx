import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Flag,
  MapPin,
  CheckCircle2,
  Plus,
  Trash2,
  Bell,
  Sparkles,
  Info,
  Star,
  Repeat
} from 'lucide-react';
import { Appointment } from '../types';
import {
  BRAZILIAN_STATES,
  getHolidaysForYear,
  convertHolidaysToAppointments,
  HolidayDefinition,
  PerpetualHolidayConfig,
  CustomHolidayRule,
  getDefaultPerpetualHolidayConfig,
  savePerpetualHolidayConfig
} from '../lib/brazilianHolidays';

interface HolidaysModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAppointments?: Appointment[];
  onImportHolidays: (appointments: any[]) => void;
  perpetualConfig?: PerpetualHolidayConfig;
  onSavePerpetualConfig?: (config: PerpetualHolidayConfig) => void;
  onShowToast?: (msg: string, type: 'success' | 'info' | 'error') => void;
  onOpenCommemorativesModal?: () => void;
}

export const HolidaysModal: React.FC<HolidaysModalProps> = ({
  isOpen,
  onClose,
  onImportHolidays,
  perpetualConfig,
  onSavePerpetualConfig,
  onShowToast,
  onOpenCommemorativesModal
}) => {
  const currentYear = new Date().getFullYear();
  const baseYears = useMemo(() => {
    const list = Array.from({ length: 31 }, (_, i) => 2025 + i); // 2025 a 2055
    if (!list.includes(currentYear)) {
      list.push(currentYear);
      list.sort((a, b) => a - b);
    }
    return list;
  }, [currentYear]);

  const [selectedYear, setSelectedYear] = useState<number>(perpetualConfig?.referenceYear || currentYear);
  const [repeatYearly, setRepeatYearly] = useState<boolean>(perpetualConfig?.repeatYearly ?? true);
  const [includeNational, setIncludeNational] = useState<boolean>(perpetualConfig?.includeNational ?? true);
  const [selectedStateUf, setSelectedStateUf] = useState<string>(perpetualConfig?.stateUf ?? 'SP');
  const [includeCommonMunicipal, setIncludeCommonMunicipal] = useState<boolean>(
    perpetualConfig?.includeMunicipal ?? false
  );
  const [enableAlarm0800, setEnableAlarm0800] = useState(true);

  // Custom Municipal Holidays
  const [customHolidays, setCustomHolidays] = useState<CustomHolidayRule[]>(
    perpetualConfig?.customMunicipal || []
  );
  const [newTitle, setNewTitle] = useState('');
  const [newDateStr, setNewDateStr] = useState('');
  const [newRepeatYearly, setNewRepeatYearly] = useState(true);
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && perpetualConfig) {
      setSelectedYear(perpetualConfig.referenceYear || currentYear);
      setRepeatYearly(perpetualConfig.repeatYearly !== false);
      setIncludeNational(perpetualConfig.includeNational !== false);
      setSelectedStateUf(perpetualConfig.stateUf ?? 'SP');
      setIncludeCommonMunicipal(Boolean(perpetualConfig.includeMunicipal));
      setCustomHolidays(perpetualConfig.customMunicipal || []);
      setImportSuccess(null);
    }
  }, [isOpen, perpetualConfig, currentYear]);

  const holidaysList: HolidayDefinition[] = useMemo(() => {
    const activeCustom = customHolidays
      .filter((c) => c.repeatYearly !== false || c.year === selectedYear)
      .map((c) => ({
        title: c.title,
        month: c.month,
        day: c.day,
        description: c.description
      }));

    return getHolidaysForYear(selectedYear, {
      includeNational,
      stateUf: selectedStateUf || undefined,
      includeMunicipal: includeCommonMunicipal,
      customMunicipal: activeCustom
    });
  }, [selectedYear, includeNational, selectedStateUf, includeCommonMunicipal, customHolidays]);

  if (!isOpen) return null;

  const handleAddCustomHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDateStr) return;
    const parts = newDateStr.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      setCustomHolidays((prev) => [
        ...prev,
        {
          id: `custom-hol-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: newTitle.trim(),
          month: m,
          day: d,
          description: 'Feriado Municipal Personalizado',
          repeatYearly: newRepeatYearly,
          year: y
        }
      ]);
      setNewTitle('');
      setNewDateStr('');
      setNewRepeatYearly(true);
      setShowAddCustom(false);
    }
  };

  const handleRemoveCustom = (idx: number) => {
    setCustomHolidays((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleToggleCustomRepeat = (idx: number) => {
    setCustomHolidays((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              repeatYearly: !item.repeatYearly,
              year: item.year || selectedYear
            }
          : item
      )
    );
  };

  const handleExecuteImport = () => {
    if (holidaysList.length === 0) return;

    const nextConfig: PerpetualHolidayConfig = {
      enabled: true,
      repeatYearly,
      referenceYear: selectedYear,
      includeNational,
      stateUf: selectedStateUf,
      includeMunicipal: includeCommonMunicipal,
      customMunicipal: customHolidays,
      updatedAt: Date.now()
    };

    const persisted = savePerpetualHolidayConfig(nextConfig);
    if (onSavePerpetualConfig) {
      onSavePerpetualConfig(persisted);
    }

    if (enableAlarm0800) {
      const appts = convertHolidaysToAppointments(holidaysList, {
        setAlarmAt0800: true
      });
      onImportHolidays(appts);
    }

    const summaryMsg = repeatYearly
      ? `Feriados ativados na Agenda Perpétua para todos os anos (2025–2055+)${
          enableAlarm0800 ? ` + ${holidaysList.length} lembretes às 08:00 para ${selectedYear}` : ''
        }!`
      : `${holidaysList.length} feriados salvos para o ano ${selectedYear}!`;

    setImportSuccess(summaryMsg);
    if (onShowToast) {
      onShowToast(`🎉 ${summaryMsg}`, 'success');
    }
    setTimeout(() => {
      setImportSuccess(null);
      onClose();
    }, 1700);
  };

  const handleDisablePerpetual = () => {
    const resetConfig: PerpetualHolidayConfig = {
      ...(perpetualConfig || getDefaultPerpetualHolidayConfig()),
      enabled: false,
      updatedAt: Date.now()
    };
    const persisted = savePerpetualHolidayConfig(resetConfig);
    if (onSavePerpetualConfig) {
      onSavePerpetualConfig(persisted);
    }
    if (onShowToast) {
      onShowToast('Exibição automática de feriados no calendário desativada.', 'info');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Feriados Perpétuos da Agenda HP
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nacionais, Estaduais e Municipais • Fixos e Móveis (Carnaval, Páscoa, Corpus Christi) de 2025 a 2055+
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {importSuccess && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2 font-bold animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{importSuccess}</span>
            </div>
          )}

          {onOpenCommemorativesModal && (
            <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/70 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-purple-950 dark:text-purple-200 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Quer incluir também Datas Comemorativas offline (316 datas)?</span>
                </p>
                <p className="text-[11px] text-purple-800/80 dark:text-purple-300/80 mt-0.5">
                  Catálogo separado dos feriados e dos alarmes, com opção de repetição anual.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCommemorativesModal();
                }}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5" />
                <span>Abrir Datas Comemorativas</span>
              </button>
            </div>
          )}

          {/* Perpetual Mode Toggle Card */}
          <label className="p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={repeatYearly}
              onChange={(e) => setRepeatYearly(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded accent-emerald-600 cursor-pointer shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Repeat className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                <span className="text-xs font-extrabold text-emerald-950 dark:text-emerald-200">
                  Repetir todos os anos (Agenda Perpétua)
                </span>
                {repeatYearly && (
                  <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-600 text-white">
                    Ativo • 2025–2055+
                  </span>
                )}
              </div>
              <p className="text-[11px] text-emerald-900/80 dark:text-emerald-300/80 mt-0.5 leading-relaxed">
                Quando ativado, todos os feriados fixos e móveis (Carnaval, Sexta-feira Santa, Páscoa e Corpus Christi) são recalculados automaticamente em qualquer ano que você navegar no calendário.
              </p>
            </div>
          </label>

          {/* Config Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
            {/* Year Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {repeatYearly ? 'Ano de Pré-visualização / Alarmes:' : 'Ano de Referência:'}
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              >
                {baseYears.map((y) => (
                  <option key={y} value={y}>
                    Ano {y}
                  </option>
                ))}
              </select>
            </div>

            {/* State (UF) Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Feriados Estaduais (Seu Estado):
              </label>
              <select
                value={selectedStateUf}
                onChange={(e) => setSelectedStateUf(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Nenhum estado selecionado</option>
                {BRAZILIAN_STATES.map((st) => (
                  <option key={st.uf} value={st.uf}>
                    {st.uf} - {st.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Checkbox: Feriados Nacionais */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="check-national"
                checked={includeNational}
                onChange={(e) => setIncludeNational(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
              />
              <label htmlFor="check-national" className="text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                Incluir Feriados Nacionais (Fixos + Móveis como Carnaval e Páscoa)
              </label>
            </div>

            {/* Checkbox: Alarme automático às 08:00 */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="check-alarm"
                checked={enableAlarm0800}
                onChange={(e) => setEnableAlarm0800(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
              />
              <label htmlFor="check-alarm" className="text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer flex items-center gap-1">
                <Bell className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Criar lembretes às 08:00 para {selectedYear}</span>
              </label>
            </div>

            {/* Checkbox: Principais feriados municipais */}
            <div className="sm:col-span-2 flex items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
              <input
                type="checkbox"
                id="check-municipal"
                checked={includeCommonMunicipal}
                onChange={(e) => setIncludeCommonMunicipal(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
              />
              <label htmlFor="check-municipal" className="text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                Incluir principais feriados municipais das capitais brasileiras
              </label>
            </div>
          </div>

          {/* Municipal Section */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Feriados Municipais & Locais
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCustom(!showAddCustom)}
                className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Feriado da Minha Cidade</span>
              </button>
            </div>

            {showAddCustom && (
              <form onSubmit={handleAddCustomHoliday} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Nome do Feriado / Padroeiro:</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Ex: Aniversário de Campinas"
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Data:</label>
                    <input
                      type="date"
                      value={newDateStr}
                      onChange={(e) => setNewDateStr(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newRepeatYearly}
                      onChange={(e) => setNewRepeatYearly(e.target.checked)}
                      className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
                    />
                    <span>Repetir todos os anos</span>
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddCustom(false)}
                      className="px-2.5 py-1 text-slate-500 text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Salvar Feriado Local
                    </button>
                  </div>
                </div>
              </form>
            )}

            {customHolidays.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500">Seus feriados locais adicionados:</p>
                {customHolidays.map((ch, idx) => (
                  <div key={ch.id || idx} className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                    <span className="text-slate-900 dark:text-slate-100">
                      🏛️ <strong>{ch.title}</strong> — {String(ch.day).padStart(2, '0')}/{String(ch.month).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ch.repeatYearly !== false}
                          onChange={() => handleToggleCustomRepeat(idx)}
                          className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
                        />
                        <span>Repetir todos anos</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustom(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                        title="Remover feriado local"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* List Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Feriados Selecionados ({holidaysList.length}):
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {repeatYearly ? `Prévia de ${selectedYear} • Repetição anual ativa` : `Somente ano ${selectedYear}`}
              </span>
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
              {holidaysList.map((h) => {
                const parts = h.date.split('-');
                const displayDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
                return (
                  <div
                    key={h.id}
                    className="flex items-center justify-between p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                        {displayDate}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white truncate">
                        {h.title}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                        h.type === 'national'
                          ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                          : h.type === 'state'
                          ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                          : h.type === 'commemorative'
                          ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300'
                          : 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {h.type === 'national'
                        ? 'Nacional'
                        : h.type === 'state'
                        ? 'Estadual'
                        : h.type === 'commemorative'
                        ? 'Móvel'
                        : 'Municipal'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {repeatYearly
                ? 'Marcados automaticamente no calendário em todos os anos'
                : 'Inseridos no calendário para o ano escolhido'}
            </span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {perpetualConfig?.enabled && (
              <button
                type="button"
                onClick={handleDisablePerpetual}
                className="px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Desativar Exibição
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleExecuteImport}
              disabled={holidaysList.length === 0}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-emerald-200" />
              <span>
                {repeatYearly
                  ? `Ativar Perpétuo (${holidaysList.length})`
                  : `Importar ${holidaysList.length} Feriados`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
