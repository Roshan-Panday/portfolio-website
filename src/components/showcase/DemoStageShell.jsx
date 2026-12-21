import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { showcaseDemos } from '../../data/showcaseData';
import { resolveAssetUrl } from '../../utils/resolveAssetUrl';
import { TemplateRegistry } from './templates/TemplateRegistry';
import { usePortfolioStore } from '../../store/usePortfolioStore';

const STORAGE_PREFIX = 'showcase_v2_';
const RESET_EVENT = 'showcase-demo-reset';

/**
 * Persistent state hook for Showcase mini-sites.
 * Namespaces keys under `showcase_v2_` with quota/parse guards and responds to DemoStageShell resets.
 */
export function useDemoStorage(key, fallback) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  const readStored = useCallback(() => {
    try {
      const raw = localStorage.getItem(fullKey);
      if (raw === null) {
        return typeof fallbackRef.current === 'function'
          ? fallbackRef.current()
          : fallbackRef.current;
      }
      return JSON.parse(raw);
    } catch {
      return typeof fallbackRef.current === 'function'
        ? fallbackRef.current()
        : fallbackRef.current;
    }
  }, [fullKey]);

  const [value, setValue] = useState(readStored);

  useEffect(() => {
    setValue(readStored());
  }, [readStored]);

  useEffect(() => {
    const onReset = (e) => {
      const prefix = e?.detail?.prefix;
      if (!prefix || fullKey.startsWith(prefix)) {
        try {
          localStorage.removeItem(fullKey);
        } catch {
          // ignore storage errors
        }
        setValue(
          typeof fallbackRef.current === 'function'
            ? fallbackRef.current()
            : fallbackRef.current
        );
      }
    };
    window.addEventListener(RESET_EVENT, onReset);
    return () => window.removeEventListener(RESET_EVENT, onReset);
  }, [fullKey]);

  const setStoredValue = useCallback(
    (updater) => {
      setValue((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        try {
          localStorage.setItem(fullKey, JSON.stringify(next));
        } catch {
          // ignore quota exceeded or private mode storage failures
        }
        return next;
      });
    },
    [fullKey]
  );

  return [value, setStoredValue];
}

/**
 * Copies text safely with Clipboard API and textarea fallback.
 */
export async function copyText(text) {
  if (!text && text !== '') return false;
  const str = String(text);
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(str);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch {
    return false;
  }
}

export function DemoStageShell({ activeDemo, onClose, onSelectDemo }) {
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [confirmReset, setConfirmReset] = useState(false);
  const [justReset, setJustReset] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);
  const iframeRef = useRef(null);
  const confirmTimerRef = useRef(null);
  const resetBadgeTimerRef = useRef(null);

  const pushHideRosaTrigger = usePortfolioStore((s) => s.pushHideRosaTrigger);
  const popHideRosaTrigger = usePortfolioStore((s) => s.popHideRosaTrigger);

  // Lock body scroll, pause Lenis, and hide floating ROSA AI pill while open
  useEffect(() => {
    if (!activeDemo) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }
    pushHideRosaTrigger();
    return () => {
      document.body.style.overflow = prevOverflow;
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
      popHideRosaTrigger();
    };
  }, [activeDemo, pushHideRosaTrigger, popHideRosaTrigger]);

  // Escape key closes modal
  useEffect(() => {
    if (!activeDemo) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDemo, onClose]);

  useEffect(() => {
    setConfirmReset(false);
    setJustReset(false);
  }, [activeDemo?.id]);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      if (resetBadgeTimerRef.current) clearTimeout(resetBadgeTimerRef.current);
    };
  }, []);

  if (!activeDemo) return null;

  const fullIframeUrl = activeDemo.iframeUrl ? resolveAssetUrl(activeDemo.iframeUrl) : null;
  const isComponent = activeDemo.previewType === 'component';
  const TemplateComponent = isComponent ? TemplateRegistry[activeDemo.component || activeDemo.id] : null;

  const handleRequestReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = setTimeout(() => setConfirmReset(false), 4500);
      return;
    }

    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    setConfirmReset(false);

    const demoPrefix = activeDemo.storagePrefix
      ? `${STORAGE_PREFIX}${activeDemo.storagePrefix}`
      : STORAGE_PREFIX;

    try {
      const keysToClear = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith(demoPrefix)) keysToClear.push(k);
      }
      keysToClear.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }

    window.dispatchEvent(
      new CustomEvent(RESET_EVENT, { detail: { prefix: demoPrefix } })
    );
    setResetNonce((n) => n + 1);

    if (!isComponent && iframeRef.current && fullIframeUrl) {
      iframeRef.current.src = fullIframeUrl;
    }

    setJustReset(true);
    if (resetBadgeTimerRef.current) clearTimeout(resetBadgeTimerRef.current);
    resetBadgeTimerRef.current = setTimeout(() => setJustReset(false), 2400);
  };

  return (
    <div
      className="fixed inset-0 z-[9965] bg-[#040710]/96 backdrop-blur-2xl flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`${activeDemo.title} Interactive Runner`}
    >
      {/* Slim Dark Browser-Style Top Bar */}
      <header
        className="px-3 sm:px-4 py-2 bg-[#080C17] border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0 font-mono text-xs z-10"
        style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
      >
        {/* Left: Brand Title, Quick Switcher & Vibe Badge */}
        <div className="flex items-center gap-2 min-w-0 max-w-full sm:max-w-[42%]">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/10 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeDemo.themeColor || '#38BDF8' }}
              aria-hidden="true"
            />
            {typeof onSelectDemo === 'function' ? (
              <div className="relative min-w-0">
                <select
                  value={activeDemo.id}
                  onChange={(e) => {
                    const found = showcaseDemos.find((d) => d.id === e.target.value);
                    if (found) onSelectDemo(found);
                  }}
                  aria-label="Switch active demo"
                  className="bg-transparent text-white font-bold appearance-none pr-5 text-[11px] sm:text-xs cursor-pointer focus:outline-none truncate max-w-[165px] sm:max-w-[230px]"
                >
                  {showcaseDemos.map((d) => (
                    <option key={d.id} value={d.id} className="bg-[#080C17] text-white">
                      {d.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-white/55 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            ) : (
              <span className="text-white font-bold text-xs truncate">{activeDemo.title}</span>
            )}
          </div>

          {activeDemo.vibe && (
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[10px] uppercase tracking-wider text-slate-200 shrink-0">
              {activeDemo.vibe}
            </span>
          )}
        </div>

        {/* Center: Viewport Switcher (Desktop / Tablet 768px / Mobile 390px) */}
        <div
          className="hidden sm:flex items-center gap-1 bg-[#040710] p-1 rounded-xl border border-white/10"
          role="group"
          aria-label="Preview viewport size"
        >
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
              viewport === 'desktop'
                ? 'bg-[#E3EFFB] text-[#070B16] shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>

          <button
            type="button"
            onClick={() => setViewport('tablet')}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
              viewport === 'tablet'
                ? 'bg-[#E3EFFB] text-[#070B16] shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablet 768px</span>
          </button>

          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
              viewport === 'mobile'
                ? 'bg-[#E3EFFB] text-[#070B16] shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile 390px</span>
          </button>
        </div>

        {/* Right: Reset Demo Data (2-step safe confirm) & Close */}
        <div className="flex items-center gap-2 shrink-0">
          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRequestReset}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#070B16] font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Confirm Reset?</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleRequestReset}
              title="Reset Demo Data"
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {justReset ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Reset Done</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Reset Demo Data</span>
                  <span className="md:hidden">Reset</span>
                </>
              )}
            </button>
          )}

          {!isComponent && fullIframeUrl && (
            <a
              href={fullIframeUrl}
              target="_blank"
              rel="noreferrer"
              title="Open standalone HTML in new tab"
              className="hidden sm:inline-flex min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white items-center gap-1 text-[11px] no-underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">New Tab</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo preview"
            title="Close (Esc)"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-rose-500 text-white border border-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Centered Preview Workspace */}
      <div
        className={`flex-1 bg-[#03050C] overflow-hidden flex items-center justify-center relative ${
          viewport === 'desktop' ? 'p-0' : 'p-3 sm:p-6'
        }`}
      >
        <div
          className={`transition-all duration-300 h-full flex flex-col items-stretch overflow-hidden ${
            viewport === 'desktop'
              ? 'w-full max-w-full rounded-none border-0'
              : viewport === 'tablet'
              ? 'w-[768px] max-w-full h-full max-h-[92vh] bg-[#0B101D] p-2.5 rounded-[28px] border-[3px] border-white/15 shadow-2xl'
              : 'w-[390px] max-w-full h-full max-h-[844px] bg-[#0B101D] p-2.5 rounded-[36px] border-[3px] border-white/20 shadow-2xl'
          }`}
        >
          {isComponent && TemplateComponent ? (
            <div
              key={`${activeDemo.id}-${resetNonce}`}
              className={`w-full h-full overflow-y-auto overflow-x-hidden no-lenis touch-pan-y ${
                viewport === 'desktop' ? 'rounded-none' : 'rounded-[20px]'
              }`}
            >
              <TemplateComponent
                isPreview={false}
                device={viewport}
                onClose={onClose}
              />
            </div>
          ) : (
            <iframe
              key={`${activeDemo.id}-${resetNonce}`}
              ref={iframeRef}
              src={fullIframeUrl}
              title={activeDemo.title}
              className={`w-full h-full border-0 bg-[#0a0e1a] ${
                viewport === 'desktop' ? 'rounded-none' : 'rounded-[20px]'
              }`}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default DemoStageShell;
