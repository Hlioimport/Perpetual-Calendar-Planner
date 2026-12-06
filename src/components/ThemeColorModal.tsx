import React, { useState, useEffect } from 'react';
import { X, Palette, Check, ShieldCheck, PaintBucket, RotateCcw } from 'lucide-react';
import {
  THEME_COLOR_PALETTES,
  BACKGROUND_COLOR_PALETTES,
  getActiveThemePaletteId,
  setActiveThemePaletteId,
  getActiveBackgroundSelection,
  setBackgroundPreset,
  setCustomBackgroundColor,
  isValidHexColor,
  ThemeColorOption,
  BackgroundColorOption
} from '../lib/themePalette';

interface ThemeColorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onThemeChanged?: (paletteId: string) => void;
  onBackgroundChanged?: (bgHex: string) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const ThemeColorModal: React.FC<ThemeColorModalProps> = ({
  isOpen,
  onClose,
  onThemeChanged,
  onBackgroundChanged,
  onShowToast
}) => {
  const [selectedId, setSelectedId] = useState<string>('indigo');
  const [selectedBgId, setSelectedBgId] = useState<string>('default');
  const [customHex, setCustomHex] = useState<string>('#eff6ff');
  const [hexInput, setHexInput] = useState<string>('#eff6ff');

  useEffect(() => {
    if (isOpen) {
      setSelectedId(getActiveThemePaletteId());
      const bg = getActiveBackgroundSelection();
      setSelectedBgId(bg.id);
      const initialHex = bg.hex || '#eff6ff';
      setCustomHex(initialHex);
      setHexInput(initialHex);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectPalette = (palette: ThemeColorOption) => {
    setSelectedId(palette.id);
    setActiveThemePaletteId(palette.id);
    if (onThemeChanged) {
      onThemeChanged(palette.id);
    }
    if (onShowToast) {
      onShowToast(`Cor dos tópicos alterada para: ${palette.name}`, 'success');
    }
  };

  const handleSelectBgPreset = (preset: BackgroundColorOption) => {
    setSelectedBgId(preset.id);
    const applied = setBackgroundPreset(preset.id);
    if (preset.colorHex) {
      setCustomHex(preset.colorHex);
      setHexInput(preset.colorHex);
    }
    if (onBackgroundChanged) {
      onBackgroundChanged(applied);
    }
    if (onShowToast) {
      onShowToast(
        preset.id === 'default'
          ? 'Cor de fundo restaurada para o padrão do sistema.'
          : `Cor de fundo alterada para: ${preset.name}`,
        'success'
      );
    }
  };

  const handleCustomColorPick = (nextHex: string) => {
    setCustomHex(nextHex);
    setHexInput(nextHex);
    if (isValidHexColor(nextHex)) {
      setSelectedBgId('custom');
      const applied = setCustomBackgroundColor(nextHex);
      if (onBackgroundChanged) {
        onBackgroundChanged(applied);
      }
    }
  };

  const handleApplyHexText = () => {
    const formatted = hexInput.trim().startsWith('#') ? hexInput.trim() : `#${hexInput.trim()}`;
    if (!isValidHexColor(formatted)) {
      if (onShowToast) {
        onShowToast('Informe um código hexadecimal válido (ex: #f1f5f9).', 'error');
      }
      return;
    }
    setCustomHex(formatted);
    setHexInput(formatted);
    setSelectedBgId('custom');
    const applied = setCustomBackgroundColor(formatted);
    if (onBackgroundChanged) {
      onBackgroundChanged(applied);
    }
    if (onShowToast) {
      onShowToast(`Cor de fundo personalizada (${formatted}) aplicada!`, 'success');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Personalizar Cores & Fundo do Projeto
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Escolha a cor dos tópicos e personalize a cor de fundo da agenda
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

        {/* Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Note about Status Colors preservation */}
          <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Cores dos Status Preservadas:</strong> As cores de <em>Pendente</em>, <em>Em Andamento</em>, <em>Concluído</em> e <em>Cancelado</em> permanecem intocadas para máxima clareza visual.
            </p>
          </div>

          {/* Section 1: Background Color Palette + Custom Picker */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <PaintBucket className="w-4 h-4 text-indigo-500" />
                <span>Paleta de Cores de Fundo do Projeto:</span>
              </label>
              {selectedBgId !== 'default' && (
                <button
                  type="button"
                  onClick={() => handleSelectBgPreset(BACKGROUND_COLOR_PALETTES[0])}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar Padrão</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {BACKGROUND_COLOR_PALETTES.map((bg) => {
                const isSelected = selectedBgId === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => handleSelectBgPreset(bg)}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800 shadow-xs ring-2 ring-indigo-500/40'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-slate-300 dark:border-slate-600 shadow-xs"
                        style={{ backgroundColor: bg.previewHex }}
                      />
                      <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {bg.name}
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 ml-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Background Color Picker */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Personalizar Cor de Fundo (Livre):
                </span>
                {selectedBgId === 'custom' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                    Personalizada Ativa
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-indigo-400 transition"
                  title="Abrir seletor visual de cores"
                >
                  <input
                    type="color"
                    value={isValidHexColor(customHex) ? customHex : '#eff6ff'}
                    onChange={(e) => handleCustomColorPick(e.target.value)}
                    className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer p-0"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Escolher na Paleta
                  </span>
                </label>

                <div className="flex items-center gap-1.5 flex-1 min-w-[160px]">
                  <input
                    type="text"
                    value={hexInput}
                    onChange={(e) => setHexInput(e.target.value)}
                    placeholder="#eff6ff"
                    maxLength={7}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyHexText}
                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shrink-0 cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Topic Accent Palette */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Cor Principal dos Tópicos:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {THEME_COLOR_PALETTES.map((palette) => {
                const isSelected = selectedId === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => handleSelectPalette(palette)}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800 shadow-xs ring-2 ring-indigo-500/40'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-full shrink-0 shadow-xs ring-2 ring-white dark:ring-slate-900"
                        style={{ backgroundColor: palette.colorHex }}
                      />
                      <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {palette.name}
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-slate-900 dark:text-white shrink-0 ml-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
