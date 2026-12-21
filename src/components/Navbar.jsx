import React, { useState, useEffect, useRef } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useThemeStore } from '../store/useThemeStore';
import { ShieldCheck, UserCheck, Menu, X, Terminal, FileText, Sparkles, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function Navbar() {
  const { recruiterMode, toggleRecruiterMode, toggleDocGenModal } = usePortfolioStore();
  const { resetOnboarding } = useThemeStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const update = (y) => {
      setIsScrolled(y > 20);
      if (mobileMenuOpen) {
        setIsHidden(false);
        lastScrollY.current = y;
        ticking.current = false;
        return;
      }

      if (y < 80) {
        setIsHidden(false);
      } else if (y > lastScrollY.current + 4) {
        setIsHidden(true);
      } else if (y < lastScrollY.current - 4) {
        setIsHidden(false);
      }
      lastScrollY.current = y;
      ticking.current = false;
    };

    const onNativeScroll = () => {
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(() => update(window.scrollY));
      }
    };

    const onLenisScroll = (e) => {
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(() => update(e.scroll ?? window.scrollY));
      }
    };

    // Always attach native scroll (reliable fallback)
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    // Also attach Lenis when available
    let lenisAttached = false;
    const tryLenis = () => {
      if (window.lenis && !lenisAttached) {
        window.lenis.on('scroll', onLenisScroll);
        lenisAttached = true;
      }
    };
    tryLenis();
    const poll = setInterval(tryLenis, 300);

    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      clearInterval(poll);
      if (window.lenis && lenisAttached) window.lenis.off('scroll', onLenisScroll);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Story', href: '#story' },
    { name: 'About', href: '#about' },
    { name: 'Work', href: '#collection' },
    { name: 'Showcase', href: '#/work' },
    { name: 'Services', href: '#atelier' },
    { name: 'Gallery', href: '#archive' },
    { name: 'Playground', href: '#/playground' },
  ];

  return (
    <header
      id="hdr"
      className={`fixed top-0 left-0 right-0 z-[9990] transition-transform duration-300 ease-in-out ${
        isHidden ? '-translate-y-full' : 'translate-y-0'
      } ${
        isScrolled
          ? 'backdrop-blur-2xl border-b shadow-[0_4px_32px_rgba(0,0,0,0.5)] py-2'
          : 'bg-transparent py-4'
      }`}
      style={isScrolled ? {
        background: 'linear-gradient(135deg, rgba(2,2,9,0.85) 0%, rgba(10,10,30,0.75) 100%)',
        backdropFilter: 'blur(24px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
        borderBottomColor: 'var(--border, rgba(255,255,255,0.07))',
      } : {}}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[var(--accent,#00d4ff)] via-[#7b00ff] to-[var(--secondary,#ff006e)] p-0.5 shadow-[0_0_15px_var(--accent,#00d4ff)] group-hover:shadow-[0_0_25px_var(--accent,#00d4ff)] transition-all">
            <div className="w-full h-full bg-[#020209] rounded-[10px] flex items-center justify-center font-mono font-extrabold text-[var(--accent,#00d4ff)] text-lg">
              RP
            </div>
          </div>
          <div>
            <div className="font-bold text-white tracking-wider flex items-center gap-2 text-base md:text-lg">
              Roshan Panday
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-ping" />
            </div>
            <div className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">
              System Architect
            </div>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-gray-300 hover:text-[var(--accent,#00d4ff)] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[var(--accent,#00d4ff)] hover:after:w-full after:transition-all"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Action Controls & Mode Switcher */}
        <div className="hidden md:flex items-center gap-4">
          {/* Showcase Link Button */}
          <a
            href="#/work"
            title="Open Interactive Work Showcase & Mini-Sites (/work)"
            className="px-3 py-2 rounded-lg bg-gradient-to-r from-[var(--accent,#00d4ff)]/20 to-[var(--secondary,#7b00ff)]/20 hover:from-[var(--accent,#00d4ff)]/35 hover:to-[var(--secondary,#7b00ff)]/35 text-white border border-[var(--accent,#00d4ff)]/40 hover:border-[var(--accent,#00d4ff)]/80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold shadow-md"
          >
            <Sparkles className="w-4 h-4 text-[var(--accent,#00d4ff)]" />
            <span>Showcase</span>
          </a>

          {/* Customize Experience Button */}
          <button
            onClick={() => { resetOnboarding(); }}
            title="Customize your experience / pick a theme"
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-[var(--accent,#00d4ff)]/15 text-gray-300 hover:text-[var(--accent,#00d4ff)] border border-white/10 hover:border-[var(--accent,#00d4ff)]/40 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold"
          >
            <Settings2 className="w-4 h-4" />
            <span className="hidden lg:inline">Customize</span>
          </button>

          {/* Doc Gen Trigger */}
          <button
            onClick={() => toggleDocGenModal(true)}
            title="Open Document Generator (Invoices & Receipts)"
            className="p-2 rounded-lg bg-white/5 hover:bg-[var(--accent,#00d4ff)]/20 text-gray-300 hover:text-[var(--accent,#00d4ff)] border border-white/10 hover:border-[var(--accent,#00d4ff)]/40 transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
          </button>

          {/* Client / Recruiter Mode Toggle Switch */}
          <div className="flex items-center gap-2 bg-[#0a0a16] border border-white/10 rounded-full p-1 shadow-inner">
            <span className={`text-xs font-semibold px-2 py-1 transition-colors ${!recruiterMode ? 'text-[var(--accent,#00d4ff)]' : 'text-gray-500'}`}>
              Client
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                id="mode-chk"
                checked={recruiterMode}
                onChange={(e) => toggleRecruiterMode(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-[var(--secondary,#7b00ff)] peer-checked:to-[#ff006e]" />
            </label>
            <span className={`text-xs font-semibold px-2 py-1 flex items-center gap-1 transition-colors ${recruiterMode ? 'text-[#ff006e]' : 'text-gray-500'}`}>
              <UserCheck className="w-3 h-3" />
              Recruiter
            </span>
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              id="mode-chk-mobile"
              checked={recruiterMode}
              onChange={(e) => toggleRecruiterMode(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-8 h-4 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#ff006e]" />
          </label>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-300 hover:text-white bg-white/5 rounded-lg border border-white/10"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu — Framer Motion animated */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mnav"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="md:hidden border-b px-6 py-6 space-y-4"
            style={{
              background: 'rgba(4,4,16,0.97)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              borderBottomColor: 'var(--border, rgba(255,255,255,0.1))',
            }}
          >
            <div className="flex flex-col space-y-1 font-medium text-base">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-gray-200 hover:text-white transition-colors py-3 px-3 rounded-xl hover:bg-white/5 border-b border-white/5 last:border-0 flex items-center justify-between"
                  style={{ color: 'var(--text, #f0f0ff)' }}
                >
                  <span>{link.name}</span>
                  <span className="text-xs text-gray-600">›</span>
                </a>
              ))}
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <a
                href="#/work"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-mono font-bold"
                style={{
                  background: 'linear-gradient(135deg, var(--accent, #00d4ff)20, var(--secondary, #7b00ff)20)',
                  borderColor: 'var(--accent, #00d4ff)50',
                  color: 'var(--text, #fff)',
                }}
              >
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent, #00d4ff)' }} />
                Work Showcase
              </a>

              <button
                onClick={() => { setMobileMenuOpen(false); resetOnboarding(); }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-mono font-bold"
                style={{ background: 'var(--accent, #00d4ff)10', borderColor: 'var(--accent, #00d4ff)30', color: 'var(--accent, #00d4ff)' }}
              >
                <Settings2 className="w-4 h-4" />
                Customize Experience
              </button>

              <button
                onClick={() => { setMobileMenuOpen(false); toggleDocGenModal(true); }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-300"
              >
                <FileText className="w-4 h-4" style={{ color: 'var(--accent, #00d4ff)' }} />
                Document Generator
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
