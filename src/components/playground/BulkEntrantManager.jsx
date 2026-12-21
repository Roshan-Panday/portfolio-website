import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Users, Hash, ListPlus, Shuffle, Trash2, Download, Upload,
  Copy, Search, X, Check, Plus, RotateCcw, Edit2, ChevronDown, ChevronUp
} from 'lucide-react';
import {
  createEntrant,
  normalizeEntrants,
  parseBulkText,
  parseImportedFileText,
  generateNumberRange,
  shuffleArray,
  dedupeEntrantObjects,
  safeStorageLoad,
  safeStorageSave,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  getEntrantColor,
} from './entrantUtils';

const PAGE_SIZE = 50;

/**
 * Shared state hook for widgets using BulkEntrantManager with safe localStorage persistence.
 */
export function useEntrantStore(storageKey, defaultItems = [], defaultRemoveWinner = false) {
  const [entrants, setEntrants] = useState(() => {
    const saved = safeStorageLoad(storageKey, null);
    if (saved && Array.isArray(saved.entrants) && saved.entrants.length > 0) {
      return normalizeEntrants(saved.entrants);
    }
    return normalizeEntrants(defaultItems);
  });

  const [removeWinnerAfterDraw, setRemoveWinnerAfterDraw] = useState(() => {
    const saved = safeStorageLoad(storageKey, null);
    return typeof saved?.removeWinnerAfterDraw === 'boolean'
      ? saved.removeWinnerAfterDraw
      : defaultRemoveWinner;
  });

  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    if (!storageKey) return;
    // Save compact representation to maximize quota capacity
    const compact = entrants.map((e) => ({
      id: e.id,
      name: e.name,
      color: e.color,
      eliminated: Boolean(e.eliminated),
    }));
    const res = safeStorageSave(storageKey, {
      entrants: compact,
      removeWinnerAfterDraw,
    });
    setStorageWarning(Boolean(!res.ok && res.quotaExceeded));
  }, [entrants, removeWinnerAfterDraw, storageKey]);

  const activeEntrants = useMemo(
    () => entrants.filter((e) => !e.eliminated),
    [entrants]
  );

  const eliminatedCount = entrants.length - activeEntrants.length;

  const eliminateEntrantsByIds = useCallback((ids) => {
    const idSet = new Set(Array.isArray(ids) ? ids : [ids]);
    setEntrants((prev) =>
      prev.map((e) => (idSet.has(e.id) ? { ...e, eliminated: true } : e))
    );
  }, []);

  const restoreAllEntrants = useCallback(() => {
    setEntrants((prev) => prev.map((e) => ({ ...e, eliminated: false })));
  }, []);

  return {
    entrants,
    setEntrants,
    activeEntrants,
    eliminatedCount,
    removeWinnerAfterDraw,
    setRemoveWinnerAfterDraw,
    eliminateEntrantsByIds,
    restoreAllEntrants,
    storageWarning,
  };
}

export default function BulkEntrantManager({
  entrants = [],
  onChange,
  removeWinnerAfterDraw = false,
  onToggleRemoveWinner,
  onRestoreEliminated,
  showEliminationControls = false,
  disabled = false,
  itemLabel = 'Entrant',
  compact = false,
  storageWarning = false,
  defaultMode = 'names',
  className = '',
}) {
  const [mode, setMode] = useState(defaultMode); // 'names' | 'numbers' | 'mixed'
  const [singleInput, setSingleInput] = useState('');
  const [showBulkPanel, setShowBulkPanel] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Number range generator state
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('50');
  const [rangePrefix, setRangePrefix] = useState('#');
  const [rangePadZero, setRangePadZero] = useState(false);
  const [rangeError, setRangeError] = useState('');

  // List management state
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [showListSection, setShowListSection] = useState(!compact);

  const fileInputRef = useRef(null);
  const confirmTimerRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const flashFeedback = (msg) => {
    setFeedbackMsg(msg);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedbackMsg(''), 2500);
  };

  const activeCount = useMemo(
    () => entrants.filter((e) => !e.eliminated).length,
    [entrants]
  );
  const eliminatedCount = entrants.length - activeCount;

  const bulkParsedPreview = useMemo(() => parseBulkText(bulkText), [bulkText]);

  const rangePreview = useMemo(
    () =>
      generateNumberRange({
        start: rangeStart,
        end: rangeEnd,
        prefix: rangePrefix,
        padZero: rangePadZero,
      }),
    [rangeStart, rangeEnd, rangePrefix, rangePadZero]
  );

  const filteredEntrants = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return entrants;
    return entrants.filter((e) => e.name.toLowerCase().includes(q));
  }, [entrants, searchTerm]);

  const visibleEntrants = useMemo(
    () => filteredEntrants.slice(0, visibleLimit),
    [filteredEntrants, visibleLimit]
  );

  // Reset pagination when search changes
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [searchTerm]);

  const commitChange = (nextList) => {
    if (typeof onChange === 'function') {
      onChange(nextList);
    }
  };

  const handleAddSingle = () => {
    if (disabled) return;
    const raw = singleInput.trim();
    if (!raw) return;
    // If user pasted comma/newline list into single input, handle gracefully!
    const tokens = parseBulkText(raw);
    if (tokens.length > 1) {
      const baseIdx = entrants.length;
      const added = tokens.map((tok, idx) => createEntrant(tok, baseIdx + idx));
      commitChange([...entrants, ...added]);
      setSingleInput('');
      flashFeedback(`Added ${added.length.toLocaleString()} entries`);
      return;
    }
    const next = [...entrants, createEntrant(raw, entrants.length)];
    commitChange(next);
    setSingleInput('');
  };

  const handleApplyBulk = (replace = false) => {
    if (disabled || bulkParsedPreview.length === 0) return;
    const baseIdx = replace ? 0 : entrants.length;
    const newItems = bulkParsedPreview.map((tok, idx) =>
      createEntrant(tok, baseIdx + idx)
    );
    commitChange(replace ? newItems : [...entrants, ...newItems]);
    setBulkText('');
    setShowBulkPanel(false);
    flashFeedback(
      `${replace ? 'Loaded' : 'Added'} ${newItems.length.toLocaleString()} entries`
    );
  };

  const handleGenerateRange = (replace = true, overrideStart, overrideEnd) => {
    if (disabled) return;
    const s = overrideStart !== undefined ? overrideStart : rangeStart;
    const e = overrideEnd !== undefined ? overrideEnd : rangeEnd;
    if (overrideStart !== undefined) setRangeStart(String(overrideStart));
    if (overrideEnd !== undefined) setRangeEnd(String(overrideEnd));

    const res = generateNumberRange({
      start: s,
      end: e,
      prefix: rangePrefix,
      padZero: rangePadZero,
    });
    if (res.error) {
      setRangeError(res.error);
      return;
    }
    setRangeError('');
    const baseIdx = replace ? 0 : entrants.length;
    const generated = res.items.map((label, idx) =>
      createEntrant(label, baseIdx + idx)
    );
    commitChange(replace ? generated : [...entrants, ...generated]);
    flashFeedback(
      `${replace ? 'Generated' : 'Appended'} ${generated.length.toLocaleString()} numbers`
    );
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const tokens = parseImportedFileText(text);
      if (tokens.length === 0) {
        flashFeedback('No entries found in file');
        return;
      }
      const baseIdx = entrants.length;
      const imported = tokens.map((tok, idx) => createEntrant(tok, baseIdx + idx));
      commitChange([...entrants, ...imported]);
      flashFeedback(`Imported ${imported.length.toLocaleString()} entries`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleShuffle = () => {
    if (disabled || entrants.length < 2) return;
    commitChange(shuffleArray(entrants));
    flashFeedback('Shuffled order');
  };

  const handleDedupe = () => {
    if (disabled || entrants.length < 2) return;
    const deduped = dedupeEntrantObjects(entrants);
    const removed = entrants.length - deduped.length;
    commitChange(deduped);
    flashFeedback(removed > 0 ? `Removed ${removed} duplicate(s)` : 'No duplicates found');
  };

  const handleClearClick = () => {
    if (disabled) return;
    if (!confirmClear) {
      setConfirmClear(true);
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setConfirmClear(false);
    commitChange([]);
    setSearchTerm('');
    flashFeedback('Cleared all entries');
  };

  const handleCopyList = async () => {
    if (entrants.length === 0) return;
    const ok = await copyTextToClipboard(entrants.map((e) => e.name).join('\n'));
    flashFeedback(ok ? `Copied ${entrants.length.toLocaleString()} entries` : 'Copy failed');
  };

  const handleExport = (format = 'csv') => {
    if (entrants.length === 0) return;
    if (format === 'txt') {
      downloadTextFile(
        'entrants-list.txt',
        entrants.map((e) => e.name).join('\n'),
        'text/plain;charset=utf-8'
      );
      flashFeedback('Exported .TXT');
      return;
    }
    const header = 'Index,Name,Status';
    const rows = entrants.map(
      (e, idx) =>
        `${idx + 1},${toCsvCell(e.name)},${e.eliminated ? 'Eliminated' : 'Active'}`
    );
    downloadTextFile(
      'entrants-list.csv',
      [header, ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
    flashFeedback('Exported .CSV');
  };

  const startInlineEdit = (entry) => {
    if (disabled) return;
    setEditingId(entry.id);
    setEditingValue(entry.name);
  };

  const commitInlineEdit = (id) => {
    const clean = editingValue.trim();
    if (!clean) {
      setEditingId(null);
      return;
    }
    commitChange(
      entrants.map((e) => (e.id === id ? { ...e, name: clean } : e))
    );
    setEditingId(null);
  };

  const handleDeleteOne = (id) => {
    if (disabled) return;
    commitChange(entrants.filter((e) => e.id !== id));
  };

  const handleToggleEliminatedOne = (id) => {
    if (disabled) return;
    commitChange(
      entrants.map((e) =>
        e.id === id ? { ...e, eliminated: !e.eliminated } : e
      )
    );
  };

  return (
    <div
      className={`w-full min-w-0 rounded-2xl border border-white/15 bg-slate-950/75 p-3 sm:p-4 space-y-3 text-white touch-pan-y ${className}`}
    >
      {/* Top Bar: Counter + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border"
            style={{
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              borderColor: 'var(--ed-border-glow, rgba(56, 189, 248, 0.35))',
              color: 'var(--ed-ice-soft, #E3EFFB)',
            }}
          >
            <Users className="w-3.5 h-3.5" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            <span>{activeCount.toLocaleString()} Active</span>
            {eliminatedCount > 0 && (
              <span className="text-amber-300/90">
                ({eliminatedCount.toLocaleString()} out)
              </span>
            )}
          </span>

          {feedbackMsg && (
            <span className="text-[11px] font-mono text-emerald-400 animate-pulse">
              {feedbackMsg}
            </span>
          )}
          {storageWarning && (
            <span className="text-[10px] font-mono text-amber-300/80">
              Large list active (browser storage quota skipped)
            </span>
          )}
        </div>

        {/* Mode Switch */}
        <div
          className="inline-flex rounded-xl bg-slate-900/90 p-1 border border-white/10"
          role="group"
          aria-label="Entrant input mode"
        >
          {[
            { id: 'names', label: 'Names', icon: Users },
            { id: 'numbers', label: 'Numbers', icon: Hash },
            { id: 'mixed', label: 'Mixed', icon: ListPlus },
          ].map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
                style={
                  active
                    ? { backgroundColor: 'var(--ed-accent, #38BDF8)' }
                    : undefined
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Single Add Row (shown in Names & Mixed modes) */}
      {(mode === 'names' || mode === 'mixed') && (
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex flex-1 gap-2 min-w-0">
            <input
              type="text"
              value={singleInput}
              disabled={disabled}
              onChange={(e) => setSingleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSingle();
                }
              }}
              placeholder={`Add ${itemLabel.toLowerCase()} name or number (Enter)...`}
              className="flex-1 min-w-0 min-h-[44px] bg-slate-900 border border-white/15 focus:border-[var(--ed-accent,#38BDF8)] rounded-xl px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition-colors"
            />
            <button
              type="button"
              disabled={disabled || !singleInput.trim()}
              onClick={handleAddSingle}
              className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl font-bold text-xs text-slate-950 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0 active:scale-95 transition-transform"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowBulkPanel((v) => !v)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0"
          >
            <ListPlus className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            <span>{showBulkPanel ? 'Hide Bulk' : 'Bulk Paste / CSV'}</span>
          </button>
        </div>
      )}

      {/* Bulk Paste & File Import Panel */}
      {showBulkPanel && (mode === 'names' || mode === 'mixed') && (
        <div className="rounded-xl border border-white/15 bg-slate-900/90 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-300">
              Paste newlines, commas, semicolons, tabs, Excel/Sheets or Discord lists:
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.csv,text/plain,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-mono flex items-center gap-1.5 text-slate-200 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import .CSV / .TXT</span>
              </button>
            </div>
          </div>

          <textarea
            rows={4}
            value={bulkText}
            disabled={disabled}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Alice\nBob\nCharlie, Dana; Evan\n101\t102\t103'}
            className="w-full min-h-[96px] bg-slate-950 border border-white/15 focus:border-[var(--ed-accent,#38BDF8)] rounded-xl p-3 text-xs font-mono text-white placeholder-slate-600 outline-none resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-400">
              Preview: <strong className="text-white">{bulkParsedPreview.length.toLocaleString()}</strong> detected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={disabled || bulkParsedPreview.length === 0}
                onClick={() => handleApplyBulk(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold text-slate-950 cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
              >
                + Append ({bulkParsedPreview.length.toLocaleString()})
              </button>
              <button
                type="button"
                disabled={disabled || bulkParsedPreview.length === 0}
                onClick={() => handleApplyBulk(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer disabled:opacity-40"
              >
                Replace List
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Numbers Range Generator (shown in Numbers & Mixed modes) */}
      {(mode === 'numbers' || mode === 'mixed') && (
        <div className="rounded-xl border border-white/15 bg-slate-900/90 p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
              Instant Number Range Generator
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '1–50', s: 1, e: 50 },
                { label: '1–200', s: 1, e: 200 },
                { label: '1–1000', s: 1, e: 1000 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleGenerateRange(mode === 'numbers', preset.s, preset.e)}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[11px] font-mono font-bold text-slate-200 cursor-pointer disabled:opacity-40"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="flex flex-col gap-1 text-[10px] font-mono text-slate-400">
              Start
              <input
                type="number"
                value={rangeStart}
                disabled={disabled}
                onChange={(e) => setRangeStart(e.target.value)}
                className="min-h-[44px] w-full bg-slate-950 border border-white/15 rounded-xl px-3 text-xs font-mono text-white outline-none focus:border-[var(--ed-accent,#38BDF8)]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-mono text-slate-400">
              End
              <input
                type="number"
                value={rangeEnd}
                disabled={disabled}
                onChange={(e) => setRangeEnd(e.target.value)}
                className="min-h-[44px] w-full bg-slate-950 border border-white/15 rounded-xl px-3 text-xs font-mono text-white outline-none focus:border-[var(--ed-accent,#38BDF8)]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-mono text-slate-400">
              Prefix (optional)
              <input
                type="text"
                value={rangePrefix}
                disabled={disabled}
                onChange={(e) => setRangePrefix(e.target.value)}
                placeholder="Player "
                className="min-h-[44px] w-full bg-slate-950 border border-white/15 rounded-xl px-3 text-xs font-mono text-white outline-none focus:border-[var(--ed-accent,#38BDF8)]"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={rangePadZero}
                disabled={disabled}
                onChange={(e) => setRangePadZero(e.target.checked)}
                className="w-4 h-4 accent-sky-400 cursor-pointer"
              />
              <span>Zero-pad</span>
            </label>
          </div>

          {rangeError && (
            <p className="text-[11px] font-mono text-rose-400">{rangeError}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-400">
              Preview: <strong className="text-white">{rangePreview.items.length.toLocaleString()}</strong> numbers
              {rangePreview.items.length > 0 && (
                <span className="text-slate-500">
                  {' '}({rangePreview.items[0]} … {rangePreview.items[rangePreview.items.length - 1]})
                </span>
              )}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={disabled || rangePreview.items.length === 0}
                onClick={() => handleGenerateRange(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold text-slate-950 cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
              >
                Generate &amp; Replace
              </button>
              <button
                type="button"
                disabled={disabled || rangePreview.items.length === 0}
                onClick={() => handleGenerateRange(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 border border-white/15 text-white cursor-pointer disabled:opacity-40"
              >
                + Append Range
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Elimination Controls (optional for Draw / Wheel / Race widgets) */}
      {showEliminationControls && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2">
          <label className="flex items-center gap-2 text-xs font-mono text-slate-200 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={removeWinnerAfterDraw}
              disabled={disabled}
              onChange={(e) => onToggleRemoveWinner?.(e.target.checked)}
              className="w-4 h-4 accent-sky-400 cursor-pointer"
            />
            <span>Remove winner after each draw</span>
          </label>

          {eliminatedCount > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={onRestoreEliminated}
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Eliminated ({eliminatedCount.toLocaleString()})</span>
            </button>
          )}
        </div>
      )}

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={disabled || entrants.length < 2}
          onClick={handleShuffle}
          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>

        <button
          type="button"
          disabled={disabled || entrants.length < 2}
          onClick={handleDedupe}
          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Dedupe</span>
        </button>

        <button
          type="button"
          disabled={entrants.length === 0}
          onClick={handleCopyList}
          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Copy</span>
        </button>

        <button
          type="button"
          disabled={entrants.length === 0}
          onClick={() => handleExport('csv')}
          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Download className="w-3.5 h-3.5" />
          <span>.CSV</span>
        </button>

        <button
          type="button"
          disabled={entrants.length === 0}
          onClick={() => handleExport('txt')}
          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Download className="w-3.5 h-3.5" />
          <span>.TXT</span>
        </button>

        <button
          type="button"
          disabled={disabled || entrants.length === 0}
          onClick={handleClearClick}
          className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ml-auto ${
            confirmClear
              ? 'bg-rose-500 text-white border-rose-400 font-bold'
              : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-300'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{confirmClear ? 'Confirm Clear?' : 'Clear All'}</span>
        </button>
      </div>

      {/* Collapsible / Paginated Entrants List */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowListSection((v) => !v)}
            className="min-h-[40px] flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-white cursor-pointer"
          >
            {showListSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>
              Roster List ({entrants.length.toLocaleString()})
            </span>
          </button>

          {showListSection && entrants.length > 6 && (
            <div className="relative flex-1 min-w-[160px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search roster..."
                className="w-full min-h-[40px] bg-slate-900 border border-white/15 rounded-xl pl-8 pr-8 text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-[var(--ed-accent,#38BDF8)]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {showListSection && (
          <div className="rounded-xl border border-white/10 bg-slate-900/50 p-2 max-h-[260px] overflow-y-auto space-y-1.5 touch-pan-y">
            {filteredEntrants.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 text-center py-6">
                {entrants.length === 0
                  ? `No ${itemLabel.toLowerCase()}s yet. Add one above, paste a list, or generate numbers.`
                  : 'No matches found.'}
              </p>
            ) : (
              <>
                {visibleEntrants.map((entry, idx) => {
                  const isEditing = editingId === entry.id;
                  const dotColor = entry.color || getEntrantColor(idx);
                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                        entry.eliminated
                          ? 'bg-slate-950/40 border-white/5 opacity-55'
                          : 'bg-slate-950/90 border-white/10'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span className="text-[10px] font-mono text-slate-500 w-7 shrink-0">
                        #{idx + 1}
                      </span>

                      {isEditing ? (
                        <input
                          type="text"
                          value={editingValue}
                          autoFocus
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitInlineEdit(entry.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          onBlur={() => commitInlineEdit(entry.id)}
                          className="flex-1 min-w-0 min-h-[36px] bg-slate-900 border border-sky-400 rounded-lg px-2 text-xs text-white outline-none"
                        />
                      ) : (
                        <span
                          className={`flex-1 min-w-0 truncate font-medium ${
                            entry.eliminated ? 'line-through text-slate-500' : 'text-white'
                          }`}
                        >
                          {entry.name}
                        </span>
                      )}

                      {showEliminationControls && (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => handleToggleEliminatedOne(entry.id)}
                          title={entry.eliminated ? 'Restore' : 'Eliminate'}
                          className="min-h-[36px] px-2 rounded-lg text-[10px] font-mono bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
                        >
                          {entry.eliminated ? 'Restore' : 'Out'}
                        </button>
                      )}

                      {!isEditing && (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => startInlineEdit(entry)}
                          aria-label={`Edit ${entry.name}`}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/5 cursor-pointer disabled:opacity-40 shrink-0"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => handleDeleteOne(entry.id)}
                        aria-label={`Remove ${entry.name}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer disabled:opacity-40 shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}

                {filteredEntrants.length > visibleLimit && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-1">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((l) => l + PAGE_SIZE)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold text-white cursor-pointer"
                    >
                      Show +50 more ({(filteredEntrants.length - visibleLimit).toLocaleString()} left)
                    </button>
                    {filteredEntrants.length - visibleLimit <= 300 && (
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(filteredEntrants.length)}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-300 cursor-pointer"
                      >
                        Show All
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
