import React from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { Code2, Mail, Phone, FileText, ArrowUp, Terminal, ShieldCheck, Heart } from 'lucide-react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function Footer() {
  const { toggleDocGenModal, data } = usePortfolioStore();

  const github = data?.profile?.contact?.github || 'https://github.com/Roshan-Panday';
  const email = data?.profile?.contact?.email || 'pandayroshan99@gmail.com';
  const whatsapp = data?.profile?.contact?.whatsapp || '918700105930';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#020209] text-gray-400 py-16 border-t border-[var(--accent,#00d4ff)]/15 overflow-hidden text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand Info */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[var(--accent,#00d4ff)] to-[var(--secondary,#ff006e)] p-0.5 font-mono font-extrabold text-white text-base flex items-center justify-center">
                RP
              </div>
              <span className="text-xl font-bold text-white tracking-wider">Roshan Panday</span>
            </div>
            <p className="text-xs text-gray-400 max-w-md leading-relaxed font-sans">
              System Architect & Full-Stack Developer. Building cinematic web architectures, custom CMS platforms, offline AI systems, and award-grade digital storefronts.
            </p>
            <div className="text-[11px] font-mono text-[var(--accent,#00d4ff)]">
              AVAILABLE FOR HIGH-IMPACT FREELANCE PROJECTS — 2026
            </div>
          </div>

          {/* Quick Links & Utilities */}
          <div className="md:col-span-3 space-y-3 font-mono text-xs">
            <div className="font-bold text-white uppercase tracking-wider">System Toolkit</div>
            <div className="space-y-2">
              <a
                href="#/work"
                className="block text-[var(--accent,#00d4ff)] hover:text-white font-bold transition-colors cursor-pointer text-left"
              >
                &gt; Work Showcase (/work)
              </a>
              <button
                onClick={() => toggleDocGenModal(true)}
                className="block text-gray-400 hover:text-[var(--accent,#00d4ff)] transition-colors cursor-pointer text-left"
              >
                &gt; Document Generator Utility
              </button>
              <a
                href={resolveAssetUrl(data?.profile?.contact?.resumePdf || './assets/roshan-resume.pdf')}
                target="_blank"
                rel="noreferrer"
                className="block text-gray-400 hover:text-[#ff006e] transition-colors"
              >
                &gt; Download Resume (PDF)
              </a>
            </div>
          </div>

          {/* Connect Column */}
          <div className="md:col-span-3 space-y-3 font-mono text-xs">
            <div className="font-bold text-white uppercase tracking-wider">Connect Directly</div>
            <div className="flex flex-col space-y-2">
              <a
                href={github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <Code2 className="w-4 h-4 text-[var(--accent,#00d4ff)]" />
                <span>GitHub Profile</span>
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-gray-400 hover:text-[#00ff88] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#00ff88]" />
                <span>WhatsApp Direct</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 text-gray-400 hover:text-[#ff006e] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#ff006e]" />
                <span>Email Inquiry</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-gray-500">
            <span>© 2026 Roshan Panday. All rights reserved.</span>
          </div>

          <button
            onClick={scrollToTop}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-[var(--accent,#00d4ff)]/20 text-gray-300 hover:text-[var(--accent,#00d4ff)] border border-white/10 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

      </div>
    </footer>
  );
}
