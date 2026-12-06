import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  Plus,
  Trash2,
  Copy,
  Check,
  Save,
  Sparkles,
  Info,
  CalendarCheck,
  X
} from 'lucide-react';
import { ExpedienteDay, ExpedienteTurn } from '../types';

interface ExpedienteViewProps {
  onBackToCalendar?: () => void;
  onShowToast?: (msg: string, type: 'success' | 'info' | 'error') => void;
}

const STORAGE_KEY = 'agenda_hp_expediente_config_v1';

const DEFAULT_EXPEDIENTE: ExpedienteDay[] = [
  {
    dayIndex: 1,
    dayName: 'Segunda',
    enabled: true,
    turns: [
      { id: 'seg_1', start: '06:00', end: '11:00' },
      { id: 'seg_2', start: '12:00', end: '14:20' }
    ]
  },
  {
    dayIndex: 2,
    dayName: 'Terça',
    enabled: true,
    turns: [
      { id: 'ter_1', start: '06:00', end: '11:00' },
      { id: 'ter_2', start: '12:00', end: '14:20' }
    ]
  },
  {
    dayIndex: 3,
    dayName: 'Quarta',
    enabled: true,
    turns: [
      { id: 'qua_1', start: '06:00', end: '11:00' },
      { id: 'qua_2', start: '12:00', end: '14:20' }
    ]
  },
  {
    dayIndex: 4,
    dayName: 'Quinta',
    enabled: true,
    turns: [
      { id: 'qui_1', start: '06:00', end: '11:00' },
      { id: 'qui_2', start: '12:00', end: '14:20' }
    ]
  },
  {
    dayIndex: 5,
    dayName: 'Sexta',
    enabled: true,
    turns: [
      { id: 'sex_1', start: '06:00', end: '11:00' },
      { id: 'sex_2', start: '12:00', end: '14:20' }
    ]
  },
  {
    dayIndex: 6,
    dayName: 'Sábado',
    enabled: false,
    turns: [{ id: 'sab_1', start: '08:00', end: '12:00' }]
  },
  {
    dayIndex: 0,
    dayName: 'Domingo',
    enabled: false,
    turns: [{ id: 'dom_1', start: '08:00', end: '12:00' }]
  }
];

export const ExpedienteView: React.FC<ExpedienteViewProps> = ({
  onBackToCalendar,
  onShowToast
}) => {
  const [days, setDays] = useState<ExpedienteDay[]>(DEFAULT_EXPEDIENTE);
  const [isSavedFeedback, setIsSavedFeedback] = useState(false);
  const [copiedDayIdx, setCopiedDayIdx] = useState<number | null>(null);

  // Shortcut modal state
  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false);
  const [shortcutStart1, setShortcutStart1] = useState('06:00');
  const [shortcutEnd1, setShortcutEnd1] = useState('11:00');
  const [shortcutHasTurn2, setShortcutHasTurn2] = useState(true);
  const [shortcutStart2, setShortcutStart2] = useState('12:00');
  const [shortcutEnd2, setShortcutEnd2] = useState('14:20');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDays(parsed);
        }
      }
    } catch {}
  }, []);

  const handleToggleDay = (idx: number) => {
    setDays((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const handleUpdateTurn = (
    dayIdx: number,
    turnIdx: number,
    field: 'start' | 'end',
    val: string
  ) => {
    setDays((prev) =>
      prev.map((d, dI) => {
        if (dI !== dayIdx) return d;
        const newTurns = d.turns.map((t, tI) => {
          if (tI !== turnIdx) return t;
          return { ...t, [field]: val };
        });
        return { ...d, turns: newTurns };
      })
    );
  };

  const handleAddTurn = (dayIdx: number) => {
    setDays((prev) =>
      prev.map((d, dI) => {
        if (dI !== dayIdx) return d;
        const lastTurn = d.turns[d.turns.length - 1];
        const newTurn: ExpedienteTurn = {
          id: `turn_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
          start: lastTurn ? lastTurn.end : '12:00',
          end: '18:00'
        };
        return { ...d, turns: [...d.turns, newTurn] };
      })
    );
  };

  const handleRemoveTurn = (dayIdx: number, turnIdx: number) => {
    setDays((prev) =>
      prev.map((d, dI) => {
        if (dI !== dayIdx) return d;
        if (d.turns.length <= 1) return d; // Keep at least 1 turn
        return { ...d, turns: d.turns.filter((_, tI) => tI !== turnIdx) };
      })
    );
  };

  // Copy one day's turns to all other enabled days
  const handleCopyDayToAll = (sourceDayIdx: number) => {
    const source = days[sourceDayIdx];
    if (!source) return;

    setDays((prev) =>
      prev.map((d, i) => {
        if (i === sourceDayIdx || !d.enabled) return d;
        return {
          ...d,
          turns: source.turns.map((t, tI) => ({
            id: `${d.dayName.toLowerCase()}_${tI + 1}`,
            start: t.start,
            end: t.end
          }))
        };
      })
    );

    setCopiedDayIdx(sourceDayIdx);
    setTimeout(() => setCopiedDayIdx(null), 2500);

    if (onShowToast) {
      onShowToast(`Horários de ${source.dayName} copiados para todos os dias ativos!`, 'info');
    }
  };

  // Apply bulk shortcut to all active days
  const handleApplyShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    setDays((prev) =>
      prev.map((d) => {
        if (!d.enabled) return d;
        const turns: ExpedienteTurn[] = [
          { id: `${d.dayName.toLowerCase()}_1`, start: shortcutStart1, end: shortcutEnd1 }
        ];
        if (shortcutHasTurn2) {
          turns.push({
            id: `${d.dayName.toLowerCase()}_2`,
            start: shortcutStart2,
            end: shortcutEnd2
          });
        }
        return { ...d, turns };
      })
    );
    setIsShortcutModalOpen(false);
    if (onShowToast) {
      onShowToast('Atalho de início e fim aplicado a todos os dias ativos!', 'success');
    }
  };

  const handleSaveExpediente = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(days));
      setIsSavedFeedback(true);
      setTimeout(() => setIsSavedFeedback(false), 2500);
      if (onShowToast) {
        onShowToast('Configurações de Expediente salvas com sucesso!', 'success');
      }
    } catch {}
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 animate-fade-in pb-20">
      {/* Top Header matching Screenshot */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          {onBackToCalendar && (
            <button
              type="button"
              onClick={onBackToCalendar}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="Voltar ao Calendário"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Expediente
          </h2>
        </div>

        <button
          type="button"
          onClick={handleSaveExpediente}
          className="px-4 py-2 text-purple-700 dark:text-purple-300 font-bold text-sm sm:text-base hover:bg-purple-50 dark:hover:bg-purple-950/60 rounded-xl transition cursor-pointer flex items-center gap-1.5"
        >
          {isSavedFeedback ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-600 font-black">Salvo!</span>
            </>
          ) : (
            <span>Salvar</span>
          )}
        </button>
      </div>

      {/* Big Shortcut Button matching Screenshot */}
      <div>
        <button
          type="button"
          onClick={() => setIsShortcutModalOpen(true)}
          className="w-full py-3.5 px-4 rounded-xl border-2 border-purple-600 dark:border-purple-500 bg-purple-50/40 dark:bg-purple-950/20 hover:bg-purple-100/50 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs sm:text-sm font-bold transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span>Atalho para definir Inicio e Fim</span>
        </button>
      </div>

      {/* Days List matching Screenshot */}
      <div className="space-y-4">
        {days.map((day, dayIdx) => (
          <div
            key={day.dayName}
            className={`p-4 rounded-2xl border transition ${
              day.enabled
                ? 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 shadow-xs'
                : 'bg-slate-50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800 opacity-60'
            }`}
          >
            {/* Day Title Row */}
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={day.enabled}
                  onChange={() => handleToggleDay(dayIdx)}
                  className="w-5 h-5 rounded-md text-purple-600 focus:ring-purple-500 accent-purple-600 cursor-pointer"
                />
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  {day.dayName}
                </span>
              </label>

              {day.enabled && (
                <button
                  type="button"
                  onClick={() => handleCopyDayToAll(dayIdx)}
                  title="Copiar horários deste dia para todos os outros dias ativos"
                  className="p-1.5 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/60 rounded-lg transition flex items-center gap-1 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  {copiedDayIdx === dayIdx && (
                    <span className="text-[10px] text-emerald-600 font-bold">Copiado!</span>
                  )}
                </button>
              )}
            </div>

            {/* Turns Inputs Row */}
            {day.enabled && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  {day.turns.map((turn, turnIdx) => (
                    <div key={turn.id} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/60 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                          Inicio {turnIdx + 1}
                        </span>
                        <input
                          type="time"
                          value={turn.start}
                          onChange={(e) => handleUpdateTurn(dayIdx, turnIdx, 'start', e.target.value)}
                          className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs sm:text-sm font-semibold text-slate-900 dark:text-white shadow-2xs"
                        />
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                          Fim {turnIdx + 1}
                        </span>
                        <input
                          type="time"
                          value={turn.end}
                          onChange={(e) => handleUpdateTurn(dayIdx, turnIdx, 'end', e.target.value)}
                          className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs sm:text-sm font-semibold text-slate-900 dark:text-white shadow-2xs"
                        />
                      </div>

                      {turnIdx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTurn(dayIdx, turnIdx)}
                          className="self-end mb-1 p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg text-[10px] font-bold"
                          title={`Remover Turno ${turnIdx + 1}`}
                        >
                          Remover Turno {turnIdx + 1}
                        </button>
                      )}
                    </div>
                  ))}

                  {/* Add Turn (+) Button */}
                  <button
                    type="button"
                    onClick={() => handleAddTurn(dayIdx)}
                    className="p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 rounded-xl transition flex items-center gap-1 text-xs font-bold cursor-pointer"
                    title="Adicionar mais um turno a este dia"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Save bar at bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between max-w-3xl mx-auto">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Suas jornadas de trabalho ficam gravadas no aparelho
        </span>
        <button
          type="button"
          onClick={handleSaveExpediente}
          className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Salvar Expediente</span>
        </button>
      </div>

      {/* Shortcut Modal */}
      {isShortcutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-purple-50/50 dark:bg-purple-950/20">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Atalho de Início e Fim
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsShortcutModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyShortcut} className="p-5 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Defina o padrão que será aplicado instantaneamente a todos os dias marcados como ativos:
              </p>

              {/* Turno 1 */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Turno 1:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 block">Início 1</label>
                    <input
                      type="time"
                      value={shortcutStart1}
                      onChange={(e) => setShortcutStart1(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Fim 1</label>
                    <input
                      type="time"
                      value={shortcutEnd1}
                      onChange={(e) => setShortcutEnd1(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Turno 2 */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={shortcutHasTurn2}
                    onChange={(e) => setShortcutHasTurn2(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded accent-purple-600"
                  />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Incluir Turno 2 (Tarde / Retorno)
                  </span>
                </label>

                {shortcutHasTurn2 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[10px] text-slate-500 block">Início 2</label>
                      <input
                        type="time"
                        value={shortcutStart2}
                        onChange={(e) => setShortcutStart2(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Fim 2</label>
                      <input
                        type="time"
                        value={shortcutEnd2}
                        onChange={(e) => setShortcutEnd2(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsShortcutModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-xs"
                >
                  Aplicar a Todos os Dias Ativos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
