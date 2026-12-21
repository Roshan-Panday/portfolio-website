import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUp,
  ArrowUpRight,
  Code2,
  FileText,
  Layers,
  Mail,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { spotlightTiltProps, magneticButtonProps } from '../utils/motionEffects';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL || '/';
const buildBaseUrl = (relPath = '') => {
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const cleaned = relPath.replace(/^\.\//, '').replace(/^\/+/, '');
  return `${BASE.endsWith('/') ? BASE : `${BASE}/`}${cleaned}`;
};

export function ContactEditorial({ profile, onSwitchToClassic }) {
  const { data, toggleDocGenModal } = usePortfolioStore();
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const revealEls = el.querySelectorAll('.ed-contact-reveal');
      if (revealEls.length > 0) {
        gsap.fromTo(
          revealEls,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            stagger: 0.1,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const contact = profile?.contact || data?.profile?.contact || {};
  const whatsapp = contact.whatsapp || '918700105930';
  const email = contact.email || 'pandayroshan99@gmail.com';
  const github = contact.github || 'https://github.com/Roshan-Panday';
  const resumeHref = buildBaseUrl(contact.resumePdf || 'assets/roshan-resume.pdf');

  const quoteMessage = encodeURIComponent(
    `Hi Roshan, I'd like to discuss a project quote from your portfolio. Let's build something great!`
  );
  const whatsappDirectUrl = `https://wa.me/${whatsapp}`;
  const whatsappQuoteUrl = `https://wa.me/${whatsapp}?text=${quoteMessage}`;

  const scrollToTop = () => {
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(0, { duration: 1.05 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div id="ed-contact" ref={rootRef} className="ed-contact-root">
      {/* Part A: Warm Off-White Editorial CTA Band */}
      <section className="ed-contact-cta-band" aria-label="Start a project">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div {...spotlightTiltProps(2.5)} className="ed-contact-card ed-contact-reveal ed-spotlight-card">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <div className="lg:col-span-8 space-y-5 min-w-0">
                <span className="ed-mono text-[11px] uppercase tracking-[0.24em] text-[#0B101E]/60 inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#0B101E]" />
                  {profile?.availabilityStatus || 'Available for Projects — 2026'}
                </span>

                <h2 className="ed-serif text-[clamp(2.2rem,5.4vw,4.5rem)] leading-[1.03] tracking-tight text-[#0B101E]">
                  Let&rsquo;s build something{' '}
                  <em className="italic font-normal text-[#1E3A5F]">built to last.</em>
                </h2>

                <p className="text-sm sm:text-base text-[#4A4F5C] max-w-xl leading-relaxed">
                  Custom PHP/MERN systems, interactive 3D &amp; editorial storefronts, or private offline AI pipelines — direct with the architect, zero recurring agency bloat.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 min-w-0">
                <a
                  href={whatsappQuoteUrl}
                  target="_blank"
                  rel="noreferrer"
                  {...magneticButtonProps(5)}
                  className="ed-contact-btn-primary ed-magnetic-btn ed-cta-shimmer min-h-[46px] active:scale-[0.97]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Request a Project Quote</span>
                  <ArrowUpRight className="w-4 h-4 ml-auto shrink-0" />
                </a>

                <a
                  href={`mailto:${email}`}
                  {...magneticButtonProps(4)}
                  className="ed-contact-btn-secondary ed-magnetic-btn ed-cta-shimmer min-h-[46px] min-w-0 active:scale-[0.97]"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">{email}</span>
                </a>
              </div>
            </div>

            {/* Subtle Classic / Pricing Calculator Row */}
            <div className="mt-10 pt-6 border-t border-[#0B101E]/12 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#4A4F5C]">
                <Sparkles className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                <span>Need the interactive Services &amp; Pricing Calculator?</span>
              </div>

              {typeof onSwitchToClassic === 'function' && (
                <button
                  type="button"
                  onClick={onSwitchToClassic}
                  className="ed-contact-mode-btn"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Switch to Classic / Modes</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Part B: Midnight Navy Editorial Footer */}
      <footer className="ed-footer-band" aria-label="Footer">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E3EFFB]/12">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#B9D8F2] shadow-[0_0_12px_rgba(185,216,242,0.85)]" />
                <span className="ed-serif text-2xl font-semibold text-white tracking-tight">
                  {profile?.name || 'Roshan Panday'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E3EFFB]/60 max-w-sm leading-relaxed">
                System Architect &amp; Full-Stack Developer. Building bespoke web platforms, custom CMS engines, offline AI systems, and editorial digital experiences.
              </p>
              <div className="ed-mono text-[11px] uppercase tracking-[0.18em] text-[#B9D8F2]/80">
                Direct · Fast · 100% Client Ownership
              </div>
            </div>

              {/* Explore Routes */}
            <div className="md:col-span-2 space-y-3 min-w-0">
              <div className="ed-mono text-[11px] uppercase tracking-[0.2em] text-[#E3EFFB]/45">
                Explore
              </div>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      const target = document.getElementById('ed-services');
                      if (target) {
                        if (window.lenis?.scrollTo) window.lenis.scrollTo(target, { offset: -20, duration: 1 });
                        else target.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="ed-footer-link cursor-pointer"
                  >
                    <span>Services &amp; Bill</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                </li>
                <li>
                  <Link to="/work" className="ed-footer-link">
                    <span>Showcase</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/playground" className="ed-footer-link">
                    <span>Playground</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/studio" className="ed-footer-link">
                    <span>Studio</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* System Toolkit */}
            <div className="md:col-span-2 space-y-3">
              <div className="ed-mono text-[11px] uppercase tracking-[0.2em] text-[#E3EFFB]/45">
                Toolkit
              </div>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => toggleDocGenModal(true)}
                    className="ed-footer-link cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#B9D8F2]" />
                    <span>Doc Generator</span>
                  </button>
                </li>
                <li>
                  <a
                    href={resumeHref}
                    target="_blank"
                    rel="noreferrer"
                    className="ed-footer-link"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#B9D8F2]" />
                    <span>Resume (PDF)</span>
                  </a>
                </li>
                {typeof onSwitchToClassic === 'function' && (
                  <li>
                    <button
                      type="button"
                      onClick={onSwitchToClassic}
                      className="ed-footer-link cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#B9D8F2]" />
                      <span>Classic / Modes</span>
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {/* Connect Directly */}
            <div className="md:col-span-3 space-y-3">
              <div className="ed-mono text-[11px] uppercase tracking-[0.2em] text-[#E3EFFB]/45">
                Connect
              </div>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href={github}
                    target="_blank"
                    rel="noreferrer"
                    className="ed-footer-link"
                  >
                    <Code2 className="w-4 h-4 text-[#B9D8F2]" />
                    <span>GitHub Profile</span>
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ed-footer-link"
                  >
                    <MessageCircle className="w-4 h-4 text-[#B9D8F2]" />
                    <span>WhatsApp Direct</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${email}`} className="ed-footer-link">
                    <Mail className="w-4 h-4 text-[#B9D8F2]" />
                    <span>Email Inquiry</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar — Safe bottom clearance on mobile so circular ROSA AI never overlaps */}
          <div className="pt-8 pb-16 md:pb-0 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1.5 text-center sm:text-left">
              <p className="ed-mono text-xs text-[#E3EFFB]/45">
                © 2026 {profile?.name || 'Roshan Panday'}. All rights reserved.
              </p>
              <p className="text-[11px] text-[#E3EFFB]/35 max-w-2xl leading-relaxed">
                All third-party game titles, characters, and trademarks belong to their respective owners and are displayed solely to showcase community moderation and GFX design work.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="ed-back-top-btn shrink-0"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ContactEditorial;
