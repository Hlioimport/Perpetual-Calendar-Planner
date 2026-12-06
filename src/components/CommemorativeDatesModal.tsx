import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Star,
  Calendar,
  Check,
  Trash2,
  Plus,
  Search,
  BellPlus,
  Info
} from 'lucide-react';
import {
  CommemorativeCatalogItem,
  SavedCommemorativeEntry,
  GOOGLE_TASKS_COMMEMORATIVES_2026,
  getSavedCommemorativeMatch,
  isCommemorativeSaved,
  buildSavedEntryFromCandidate,
  saveCommemoratives,
  normalizeCommemorativeKey,
  splitCommemorativeParts
} from '../lib/commemorativeDates';

const CATALOG_TOTAL_DATES = GOOGLE_TASKS_COMMEMORATIVES_2026.length;
const CATALOG_TOTAL_COMMEMORATIONS = GOOGLE_TASKS_COMMEMORATIVES_2026.reduce(
  (sum, item) => sum + (item.events?.length || 1),
  0
);

interface CommemorativeDatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedCommemoratives: SavedCommemorativeEntry[];
  onChangeSavedCommemoratives: (next: SavedCommemorativeEntry[]) => void;
  onJumpToDate?: (dateStr: string) => void;
  onCreateReminderForDate?: (title: string, dateStr: string, notes: string) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const MONTH_OPTIONS = [
  { value: 'all', label: 'Todos os meses com datas' },
  { value: '01', label: 'Janeiro' },
  { value: '02', label: 'Fevereiro' },
  { value: '03', label: 'Março' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Maio' },
  { value: '06', label: 'Junho' },
  { value: '07', label: 'Julho' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' }
];

export const CommemorativeDatesModal: React.FC<CommemorativeDatesModalProps> = ({
  isOpen,
  onClose,
  savedCommemoratives,
  onChangeSavedCommemoratives,
  onJumpToDate,
  onCreateReminderForDate,
  onShowToast
}) => {
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [customQueue, setCustomQueue] = useState<CommemorativeCatalogItem[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(() => new Set());
  const [annualIndices, setAnnualIndices] = useState<Set<number>>(() => new Set());
  const [actionStatus, setActionStatus] = useState<string>(
    'Toque nas caixas habilitadas ou use os botões. Itens “Salva” já estão incluídos.'
  );

  // Custom entry form state
  const [customDate, setCustomDate] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [customSource, setCustomSource] = useState<string>('');
  const [customRepeatAnnual, setCustomRepeatAnnual] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      setCustomQueue([]);
      setSelectedIndices(new Set());
      setAnnualIndices(new Set());
      setMonthFilter('all');
      setSearchTerm('');
      setActionStatus('Toque nas caixas habilitadas ou use os botões. Itens “Salva” já estão incluídos.');
    }
  }, [isOpen]);

  // Combine catalog + user-saved custom items not in catalog + newly queued items (sem duplicatas)
  const allCandidates = useMemo<(CommemorativeCatalogItem & { idx: number })[]>(() => {
    const base: CommemorativeCatalogItem[] = [
      ...GOOGLE_TASKS_COMMEMORATIVES_2026,
      ...customQueue
    ];

    const knownKeys = new Set(
      base.map((c) => `${c.monthDay}|${normalizeCommemorativeKey(c.name)}`)
    );
    const knownEventsByDay = new Map<string, Set<string>>();
    for (const c of base) {
      if (!knownEventsByDay.has(c.monthDay)) {
        knownEventsByDay.set(c.monthDay, new Set());
      }
      const daySet = knownEventsByDay.get(c.monthDay)!;
      const parts = c.events && c.events.length > 0 ? c.events : splitCommemorativeParts(c.name);
      parts.forEach((p) => {
        const pk = normalizeCommemorativeKey(p);
        if (pk) daySet.add(pk);
      });
    }

    for (const saved of savedCommemoratives) {
      const k = `${saved.monthDay}|${normalizeCommemorativeKey(saved.name)}`;
      const savedParts = splitCommemorativeParts(saved.name);
      const daySet = knownEventsByDay.get(saved.monthDay);
      const alreadyCovered =
        knownKeys.has(k) ||
        (daySet !== undefined &&
          savedParts.length > 0 &&
          savedParts.every((p) => daySet.has(normalizeCommemorativeKey(p))));

      if (!alreadyCovered) {
        knownKeys.add(k);
        if (!knownEventsByDay.has(saved.monthDay)) {
          knownEventsByDay.set(saved.monthDay, new Set());
        }
        const targetDaySet = knownEventsByDay.get(saved.monthDay)!;
        savedParts.forEach((p) => {
          const pk = normalizeCommemorativeKey(p);
          if (pk) targetDaySet.add(pk);
        });
        base.push({
          date: `${saved.startYear || 2026}-${saved.monthDay}`,
          monthDay: saved.monthDay,
          events: savedParts,
          name: saved.name,
          scope: saved.scope,
          source: saved.source,
          repeatAnnual: saved.recurrence === 'yearly'
        });
      }
    }

    return base
      .map((item, idx) => ({ ...item, idx }))
      .sort((a, b) => a.monthDay.localeCompare(b.monthDay));
  }, [customQueue, savedCommemoratives]);

  const filteredCandidates = useMemo(() => {
    const qRaw = searchTerm.trim().toLocaleLowerCase('pt-BR');
    const qNorm = normalizeCommemorativeKey(searchTerm);
    return allCandidates.filter((x) => {
      if (monthFilter !== 'all' && x.monthDay.slice(0, 2) !== monthFilter) {
        return false;
      }
      if (qRaw || qNorm) {
        const displayDate = x.monthDay.split('-').reverse().join('/');
        const hayRaw = `${x.name} ${displayDate} ${x.source}`.toLocaleLowerCase('pt-BR');
        const hayNorm = normalizeCommemorativeKey(`${x.name} ${displayDate} ${x.source}`);
        const matchesRaw = qRaw ? hayRaw.includes(qRaw) : false;
        const matchesNorm = qNorm ? hayNorm.includes(qNorm) : false;
        if (!matchesRaw && !matchesNorm) return false;
      }
      return true;
    });
  }, [allCandidates, monthFilter, searchTerm]);

  const stats = useMemo(() => {
    const visible = filteredCandidates.length;
    let pendingSelected = 0;
    let savedCount = 0;

    for (const cand of allCandidates) {
      const imported = isCommemorativeSaved(cand, savedCommemoratives);
      if (imported) {
        savedCount++;
      } else if (selectedIndices.has(cand.idx)) {
        pendingSelected++;
      }
    }

    const availableNew = Math.max(0, allCandidates.length - savedCount);
    return { visible, pendingSelected, savedCount, availableNew };
  }, [filteredCandidates, allCandidates, savedCommemoratives, selectedIndices]);

  if (!isOpen) return null;

  const handleToggleSelect = (idx: number, checked: boolean) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (checked) next.add(idx);
      else next.delete(idx);
      return next;
    });
    setActionStatus(checked ? 'Data selecionada para inclusão.' : 'Seleção desta data removida.');
  };

  const handleToggleAnnual = (cand: CommemorativeCatalogItem & { idx: number }, repeat: boolean) => {
    const saved = getSavedCommemorativeMatch(cand, savedCommemoratives);
    if (saved) {
      const nextList: SavedCommemorativeEntry[] = savedCommemoratives.map((z) =>
        z.id === saved.id ||
        (z.monthDay === saved.monthDay &&
          normalizeCommemorativeKey(z.name) === normalizeCommemorativeKey(saved.name))
          ? {
              ...z,
              recurrence: repeat ? 'yearly' : 'once',
              endYear: repeat ? null : Number(z.startYear || 2026)
            }
          : z
      );
      const persisted = saveCommemoratives(nextList);
      onChangeSavedCommemoratives(persisted);
      setActionStatus(repeat ? 'Repetição anual ativada e salva.' : 'Repetição anual desativada e salva.');
      return;
    }

    setAnnualIndices((prev) => {
      const next = new Set(prev);
      if (repeat) next.add(cand.idx);
      else next.delete(cand.idx);
      return next;
    });
  };

  const handleSelectAllNew = () => {
    const nextSelected = new Set(selectedIndices);
    const nextAnnual = new Set(annualIndices);
    let addedCount = 0;
    let totalNewInView = 0;
    const targetList = monthFilter === 'all' && !searchTerm.trim() ? allCandidates : filteredCandidates;

    for (const cand of targetList) {
      if (!isCommemorativeSaved(cand, savedCommemoratives)) {
        totalNewInView++;
        if (!nextSelected.has(cand.idx)) {
          addedCount++;
        }
        nextSelected.add(cand.idx);
        nextAnnual.add(cand.idx);
      }
    }
    setSelectedIndices(nextSelected);
    setAnnualIndices(nextAnnual);
    setActionStatus(
      totalNewInView > 0
        ? `${totalNewInView} data(s) nova(s) selecionada(s) (${addedCount} recém-marcada(s)) com repetição anual. Toque em “Gravar agora” para salvar.`
        : 'Todas as datas desta visualização já estão salvas no conjunto.'
    );
  };

  const handleClearSelection = () => {
    const count = selectedIndices.size;
    setSelectedIndices(new Set());
    setAnnualIndices(new Set());
    setActionStatus(
      count > 0
        ? 'Seleção das datas novas desmarcada. As datas já salvas foram mantidas.'
        : 'Não havia datas novas selecionadas; nada foi removido.'
    );
  };

  const handleSetAllAnnual = (repeat: boolean) => {
    let savedCount = 0;
    let pendingCount = 0;
    let changed = false;

    const nextSaved = savedCommemoratives.map((entry) => {
      savedCount++;
      const isAlready = entry.recurrence === 'yearly';
      if (isAlready !== repeat) {
        changed = true;
        return {
          ...entry,
          recurrence: (repeat ? 'yearly' : 'once') as 'yearly' | 'once',
          endYear: repeat ? null : Number(entry.startYear || 2026)
        };
      }
      return entry;
    });

    if (changed) {
      const persisted = saveCommemoratives(nextSaved);
      onChangeSavedCommemoratives(persisted);
    }

    const nextSelected = new Set(selectedIndices);
    const nextAnnual = new Set(annualIndices);

    for (const cand of allCandidates) {
      if (!isCommemorativeSaved(cand, savedCommemoratives)) {
        if (repeat) {
          nextSelected.add(cand.idx);
          nextAnnual.add(cand.idx);
          pendingCount++;
        } else {
          nextAnnual.delete(cand.idx);
        }
      }
    }

    setSelectedIndices(nextSelected);
    setAnnualIndices(nextAnnual);

    if (repeat) {
      let msg = `Repetição anual ativada para ${savedCount} data(s) já salva(s).`;
      if (pendingCount > 0) {
        msg += ` ${pendingCount} nova(s) selecionada(s); toque em “Adicionar selecionadas” para gravar.`;
      }
      setActionStatus(msg);
    } else {
      setActionStatus(
        `Repetição anual desativada para ${savedCount} data(s) já salva(s) e nas novas ainda não importadas.`
      );
    }
  };

  const handleQueueCustom = () => {
    const raw = customDate.trim();
    const name = customName.trim();
    const source = customSource.trim() || 'Adicionada manualmente pelo usuário';

    if (!raw || !name) {
      setActionStatus('Informe a data e o nome da data comemorativa.');
      return;
    }

    const monthDay = raw.slice(5);
    const inputParts = splitCommemorativeParts(name).map(normalizeCommemorativeKey).filter(Boolean);
    const inputNorm = normalizeCommemorativeKey(name);
    const duplicate =
      isCommemorativeSaved({ monthDay, name }, savedCommemoratives) ||
      allCandidates.some((x) => {
        if (x.monthDay !== monthDay) return false;
        if (normalizeCommemorativeKey(x.name) === inputNorm) return true;
        const candParts = new Set(
          (x.events && x.events.length > 0 ? x.events : splitCommemorativeParts(x.name))
            .map(normalizeCommemorativeKey)
            .filter(Boolean)
        );
        return inputParts.length > 0 && inputParts.every((p) => candParts.has(p));
      });

    if (duplicate) {
      setActionStatus('Essa data comemorativa já existe nesta data — duplicata bloqueada.');
      return;
    }

    const newItem: CommemorativeCatalogItem = {
      date: raw,
      monthDay,
      events: splitCommemorativeParts(name),
      name: splitCommemorativeParts(name).join(' · '),
      scope: 'Pessoal/profissional',
      source,
      repeatAnnual: customRepeatAnnual
    };

    const nextIdx =
      GOOGLE_TASKS_COMMEMORATIVES_2026.length + customQueue.length;
    setCustomQueue((prev) => [...prev, newItem]);
    setSelectedIndices((prev) => new Set([...prev, nextIdx]));
    if (customRepeatAnnual) {
      setAnnualIndices((prev) => new Set([...prev, nextIdx]));
    }
    setCustomDate('');
    setCustomName('');
    setCustomSource('');
    setCustomRepeatAnnual(false);
    setActionStatus(`“${name}” incluída na seleção. Toque em “Adicionar selecionadas” para gravar.`);
  };

  const handleRemoveSaved = (cand: CommemorativeCatalogItem) => {
    if (!window.confirm(`Remover “${cand.name}” da lista de datas comemorativas?`)) return;
    const matched = getSavedCommemorativeMatch(cand, savedCommemoratives);
    const nextList = savedCommemoratives.filter((z) => {
      if (matched && z.id === matched.id) return false;
      return !(
        z.monthDay === cand.monthDay &&
        normalizeCommemorativeKey(z.name) === normalizeCommemorativeKey(cand.name)
      );
    });
    const persisted = saveCommemoratives(nextList);
    onChangeSavedCommemoratives(persisted);
    setActionStatus(`“${cand.name}” removida da agenda visual.`);
  };

  const handleConfirmImport = () => {
    const selectedCandidates = allCandidates.filter(
      (c) => selectedIndices.has(c.idx) && !isCommemorativeSaved(c, savedCommemoratives)
    );

    if (selectedCandidates.length === 0) {
      setActionStatus('Nenhuma data nova selecionada. As datas já salvas foram mantidas.');
      return;
    }

    const candidateList = [...savedCommemoratives];
    let added = 0;
    let once = 0;
    let annual = 0;

    for (const x of selectedCandidates) {
      const repeat = x.repeatAnnual === true || annualIndices.has(x.idx);
      const entry = buildSavedEntryFromCandidate(x, repeat);
      if (isCommemorativeSaved(entry, candidateList)) continue;

      candidateList.push(entry);
      added++;
      if (repeat) annual++;
      else once++;
    }

    const persisted = saveCommemoratives(candidateList);
    onChangeSavedCommemoratives(persisted);

    if (added > 0 && onJumpToDate) {
      const sorted = [...selectedCandidates].sort((a, b) => a.date.localeCompare(b.date));
      if (sorted[0]?.date) {
        onJumpToDate(sorted[0].date);
      }
    }

    if (onShowToast) {
      onShowToast(
        added > 0
          ? `★ ${added} data(s) comemorativa(s) adicionada(s) (${annual} anual; ${once} ano único) sem alterar compromissos!`
          : 'Nenhuma data nova adicionada.',
        'success'
      );
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-hidden">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 bg-purple-50/60 dark:bg-purple-950/20 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
              <Star className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Datas comemorativas — Google Tasks 2026
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Catálogo revisado e sem duplicatas com {CATALOG_TOTAL_DATES} datas ({CATALOG_TOTAL_COMMEMORATIONS} comemorações) de jan a dez, pronto para uso offline. Salvo separadamente dos seus alarmes e compromissos.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          
          {/* Filter + Search Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Filtrar por mês
              </label>
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {MONTH_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Buscar data comemorativa
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ex: Mães, Professor, Café, 15/10..."
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Bulk Controls Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAllNew}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Selecionar todas as novas
            </button>
            <button
              type="button"
              onClick={handleClearSelection}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Desmarcar seleção
            </button>
            <button
              type="button"
              onClick={() => handleSetAllAnnual(true)}
              className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/70 dark:hover:bg-purple-900/80 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Repetir todas todo ano
            </button>
            <button
              type="button"
              onClick={() => handleSetAllAnnual(false)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Desativar repetição anual
            </button>
          </div>

          {/* Status Feedback & Counter */}
          <div className="space-y-1.5">
            <div
              role="status"
              aria-live="polite"
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Info className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>{actionStatus}</span>
              </div>
              {stats.pendingSelected > 0 && (
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition shadow-xs cursor-pointer shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Gravar agora ({stats.pendingSelected})</span>
                </button>
              )}
            </div>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              {stats.visible} datas nesta visualização · {stats.pendingSelected} novas selecionadas · {stats.savedCount} já salvas · {stats.availableNew > 0 ? `${stats.availableNew} novas disponíveis` : 'catálogo completo salvo'}
            </p>
          </div>

          {/* Scrollable List */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto bg-white dark:bg-slate-900">
            {filteredCandidates.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhuma data comemorativa encontrada para este filtro.
              </div>
            ) : (
              filteredCandidates.map((cand) => {
                const savedItem = getSavedCommemorativeMatch(cand, savedCommemoratives);
                const imported = Boolean(savedItem);
                const isSelected = selectedIndices.has(cand.idx);
                const isAnnual = imported
                  ? savedItem?.recurrence === 'yearly'
                  : annualIndices.has(cand.idx);
                const displayDate = cand.monthDay.split('-').reverse().join('/');
                const targetYear = new Date().getFullYear();

                return (
                  <div
                    key={`${cand.monthDay}-${cand.idx}`}
                    className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs transition ${
                      imported
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                        : isSelected
                        ? 'bg-purple-50/60 dark:bg-purple-950/25'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className="pt-0.5 shrink-0">
                        {imported ? (
                          <span
                            title="Esta data já está salva; não é uma seleção pendente"
                            className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-extrabold text-[10px]"
                          >
                            Salva
                          </span>
                        ) : (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => handleToggleSelect(cand.idx, e.target.checked)}
                            aria-label={`Selecionar ${cand.name}`}
                            className="w-4 h-4 rounded accent-purple-600 cursor-pointer"
                          />
                        )}
                      </div>

                      <span className="font-mono font-bold text-purple-700 dark:text-purple-300 tabular-nums shrink-0 pt-0.5">
                        {displayDate}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 dark:text-white leading-snug break-words">
                          {cand.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {imported
                            ? `já salva · ${
                                savedItem?.recurrence === 'yearly'
                                  ? 'repetição anual ativa'
                                  : 'somente ano inicial'
                              }`
                            : `${cand.scope || 'Google Tasks 2026 · data fixa'}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-7 sm:pl-0 shrink-0">
                      <label className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isAnnual}
                          onChange={(e) => handleToggleAnnual(cand, e.target.checked)}
                          className="w-3.5 h-3.5 rounded accent-purple-600 cursor-pointer"
                        />
                        <span className="text-[11px]">Repetir todo ano</span>
                      </label>

                      {imported && onCreateReminderForDate && (
                        <button
                          type="button"
                          onClick={() =>
                            onCreateReminderForDate(
                              `★ ${cand.name}`,
                              `${targetYear}-${cand.monthDay}`,
                              `Data comemorativa: ${cand.name}\nFonte: ${cand.source}`
                            )
                          }
                          title="Criar lembrete às 08:00 com alarme para esta data"
                          className="p-1.5 text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-950/60 rounded-lg transition cursor-pointer"
                        >
                          <BellPlus className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {imported && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(cand)}
                          className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Excluir</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Custom Commemorative Entry */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Adicionar outra data comemorativa</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Data no ano
                </label>
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Nome
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Ex: Dia da Equipe / Aniversário"
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Fonte / observação
                </label>
                <input
                  type="text"
                  value={customSource}
                  onChange={(e) => setCustomSource(e.target.value)}
                  placeholder="Ex: Pessoal / calendário interno"
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customRepeatAnnual}
                  onChange={(e) => setCustomRepeatAnnual(e.target.checked)}
                  className="w-4 h-4 rounded accent-purple-600 cursor-pointer"
                />
                <span>Repetir esta data anualmente</span>
              </label>

              <button
                type="button"
                onClick={handleQueueCustom}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Incluir na seleção</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            Exibidas com ★ lilás no calendário sem alterar compromissos nem alarmes.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handleConfirmImport}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Adicionar selecionadas ({stats.pendingSelected})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
