import React, { useState } from 'react';
import {
  Scale,
  ShieldAlert,
  Briefcase,
  Award,
  CheckCircle2,
  ChevronDown,
  Phone,
  Mail,
  User,
  Building2,
  FileCheck,
  X,
  Lock,
  ArrowRight,
  Sparkles,
  Gavel,
  BookOpen
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&q=80&auto=format&fit=crop';
};

const PRACTICE_AREAS = [
  {
    id: 'pa-1',
    title: 'Corporate M&A & Cross-Border Deals',
    icon: Building2,
    shortDesc: 'Structuring multi-billion dollar mergers, joint ventures, and international acquisitions.',
    details:
      'Our M&A practice group represents Fortune 500 corporations, private equity sponsors, and growth ventures across complex multi-jurisdictional transactions, anti-trust filings, and corporate governance compliance.'
  },
  {
    id: 'pa-2',
    title: 'Intellectual Property & Tech Patents',
    icon: BookOpen,
    shortDesc: 'Safeguarding proprietary algorithms, AI patents, trade secrets, and global trademarks.',
    details:
      'We represent pioneer technology firms, biotech innovators, and semiconductor giants in IP portfolio protection, patent prosecution before USPTO/EPO, and high-stakes patent litigation.'
  },
  {
    id: 'pa-3',
    title: 'Global Commercial Litigation & Arbitration',
    icon: Gavel,
    shortDesc: 'Aggressive representation in federal courts, appellate chambers, and international tribunals.',
    details:
      'With over 98% trial success rate in commercial disputes, our litigators defend clients in breach of contract, shareholder derivative suits, white-collar defense, and ICC arbitration.'
  },
  {
    id: 'pa-4',
    title: 'Fintech, Blockchain & Regulatory Compliance',
    icon: ShieldAlert,
    shortDesc: 'Navigating SEC, CFTC, FCA regulations, digital assets, and banking compliance.',
    details:
      'Advising tier-1 financial institutions and Web3 fintech startups on regulatory sandbox entry, tokenized security structures, AML/KYC compliance programs, and agency enforcement defense.'
  }
];

const ATTORNEYS = [
  {
    id: 'attorney-1',
    name: 'Eleanor Vance, Esq.',
    title: 'Managing Senior Partner',
    practice: 'Corporate M&A & Governance',
    education: 'JD - Harvard Law School (magna cum laude)',
    experience: '22+ Years Practice',
    deals: '$4.8B+ Closed',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&q=80&auto=format&fit=crop'
  },
  {
    id: 'attorney-2',
    name: 'Julian Sterling',
    title: 'Head of Global Litigation',
    practice: 'Commercial Disputes & Antitrust',
    education: 'JD - Yale Law School',
    experience: '19+ Years Practice',
    deals: '98.5% Win Rate',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=1200&q=80&auto=format&fit=crop'
  },
  {
    id: 'attorney-3',
    name: 'Dr. Sarah Al-Mansoor',
    title: 'Partner, IP & Biotechnology',
    practice: 'Patent Prosecution & Tech Disputes',
    education: 'JD - Stanford Law, PhD Bio-Engineering',
    experience: '15+ Years Practice',
    deals: '420+ Patents Granted',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=1200&q=80&auto=format&fit=crop'
  }
];

const CASE_STATS = [
  { label: 'Corporate Transactions Closed', value: '$12.4B+' },
  { label: 'Litigation Trial Win Rate', value: '98.2%' },
  { label: 'Global Patents Defended', value: '650+' },
  { label: 'Years of Legal Leadership', value: '28' }
];

export default function LawFirmTemplate({ onClose }) {
  const [openAccordion, setOpenAccordion] = useState(0);
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [selectedAttorney, setSelectedAttorney] = useState(null);

  // Consultation Form State
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    practiceArea: 'Corporate M&A & Cross-Border Deals',
    caseDetails: '',
    attorneyClientPrivilege: false
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consultationSuccess, setConsultationSuccess] = useState(false);
  const [consultationRef, setConsultationRef] = useState('');

  const handleOpenConsultation = (attorneyName = null) => {
    setSelectedAttorney(attorneyName);
    setErrors({});
    setConsultationSuccess(false);
    setConsultModalOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!formState.fullName.trim()) errs.fullName = 'Full Name is required';
    if (!formState.email.trim() || !formState.email.includes('@')) errs.email = 'Valid email required';
    if (!formState.phone.trim()) errs.phone = 'Phone number is required';
    if (!formState.caseDetails.trim() || formState.caseDetails.length < 10)
      errs.caseDetails = 'Brief case description is required (min 10 characters)';
    if (!formState.attorneyClientPrivilege)
      errs.attorneyClientPrivilege = 'Must accept confidentiality terms';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConsultationSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setConsultationRef('VNG-' + Math.floor(100000 + Math.random() * 900000));
      setConsultationSuccess(true);
    }, 600);
  };

  return (
    <div
      className="min-h-screen font-serif text-slate-100 relative overflow-x-hidden selection:bg-amber-500 selection:text-slate-950"
      style={{
        backgroundColor: 'var(--bg, #080b11)',
        color: 'var(--text, #f4f4f7)'
      }}
    >
      {/* Top Gold Accent Bar */}
      <div className="h-1.5 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 w-full"></div>

      {/* Header Navigation */}
      <header className="sticky top-0 z-30 bg-[#080b11]/90 backdrop-blur-md border-b border-amber-500/20 px-4 lg:px-10 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 font-sans font-black">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white font-sans uppercase">
                Vanguard & Partners
              </span>
              <span className="text-[10px] text-amber-400 font-mono block -mt-1 tracking-widest uppercase">
                Attorneys & Legal Counsel
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-sans font-semibold tracking-wider text-slate-300 uppercase">
            <a href="#practice-areas" className="hover:text-amber-400 transition">Practice Areas</a>
            <a href="#attorneys" className="hover:text-amber-400 transition">Partners</a>
            <a href="#victories" className="hover:text-amber-400 transition">Case Victories</a>
            <a href="#about" className="hover:text-amber-400 transition">Firm Ethos</a>
          </nav>

          <div className="flex items-center gap-3 font-sans">
            <button
              onClick={() => handleOpenConsultation()}
              className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition active:scale-95"
            >
              Request Consultation
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 px-4 lg:px-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 font-sans">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
              <Award className="w-3.5 h-3.5" /> Tier 1 Legal Firm • Chambers Global 2026
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight text-white leading-tight">
              Defending Ambition. <br />
              <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent italic font-normal">
                Executing Strategy.
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Vanguard & Partners delivers decisive legal representation for high-stakes corporate transactions, cross-border intellectual property protection, and complex commercial disputes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={() => handleOpenConsultation()}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-7 py-3.5 rounded-lg text-xs uppercase tracking-wider shadow-xl shadow-amber-500/25 transition flex items-center gap-2"
              >
                Confidential Consultation <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#practice-areas"
                className="bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold px-6 py-3.5 rounded-lg text-xs uppercase tracking-wider transition"
              >
                Explore Practice Areas
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-amber-500/30 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&q=80&auto=format&fit=crop"
                alt="Law Library & Legal Gavel"
                onError={handleImageError}
                className="w-full h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080b11] via-transparent to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-slate-950/90 backdrop-blur-md border border-amber-500/30 text-xs font-sans">
                <div className="flex items-center gap-2 text-amber-400 font-mono font-bold uppercase mb-1">
                  <Lock className="w-3.5 h-3.5" /> Attorney-Client Privilege Protected
                </div>
                <p className="text-slate-300 text-[11px]">
                  All consultations strictly bound by professional ethics code & confidentiality agreements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Case Victories Statistics Bar */}
      <section id="victories" className="bg-slate-900/90 border-y border-amber-500/20 py-12 px-4 lg:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center font-sans">
          {CASE_STATS.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-3xl md:text-5xl font-black text-amber-400 font-serif">{stat.value}</div>
              <div className="text-xs text-slate-400 tracking-wider uppercase">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Practice Areas Accordion */}
      <section id="practice-areas" className="py-20 px-4 lg:px-10 max-w-5xl mx-auto">
        <div className="text-center space-y-3 mb-12 font-sans">
          <span className="text-xs font-mono text-amber-400 uppercase tracking-widest">Legal Expertise</span>
          <h2 className="text-3xl md:text-4xl font-serif font-extrabold text-white">
            Core Practice Areas
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Tailored counsel engineered for complex legal challenges in modern commercial ecosystems.
          </p>
        </div>

        <div className="space-y-4">
          {PRACTICE_AREAS.map((area, idx) => {
            const IconComp = area.icon;
            const isOpen = openAccordion === idx;
            return (
              <div
                key={area.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 rounded-xl overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenAccordion(isOpen ? -1 : idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 font-sans focus:outline-none hover:bg-slate-850 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-serif font-bold text-white">{area.title}</h3>
                      <p className="text-xs text-slate-400">{area.shortDesc}</p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-amber-400 transition-transform duration-300 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-2 text-sm text-slate-300 leading-relaxed font-sans border-t border-slate-800/80 bg-slate-950/50">
                    <p className="mb-4">{area.details}</p>
                    <button
                      onClick={() => handleOpenConsultation(null)}
                      className="inline-flex items-center gap-2 text-xs font-bold font-mono text-amber-400 hover:text-amber-300 uppercase tracking-wider"
                    >
                      Consult Practice Lead <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Attorney Profiles */}
      <section id="attorneys" className="py-20 px-4 lg:px-10 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 font-sans">
          <div>
            <span className="text-xs font-mono text-amber-400 uppercase tracking-widest block mb-1">
              Senior Leadership
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-extrabold text-white">
              Partners & Advocates
            </h2>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md">
            Our partners average over 18 years of specialized trial and transaction experience in major international jurisdictions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ATTORNEYS.map((attorney) => (
            <div
              key={attorney.id}
              className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden font-sans group hover:border-amber-500/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="h-72 overflow-hidden bg-slate-950 relative">
                  <img
                    src={attorney.image}
                    alt={attorney.name}
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-mono text-amber-300">
                    <span>{attorney.experience}</span>
                    <span className="bg-slate-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                      {attorney.deals}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-white">{attorney.name}</h3>
                    <p className="text-xs font-mono text-amber-400 uppercase">{attorney.title}</p>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <p className="text-slate-300 font-semibold">{attorney.practice}</p>
                    <p className="font-mono text-[11px]">{attorney.education}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  onClick={() => handleOpenConsultation(attorney.name)}
                  className="w-full bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition border border-slate-700 hover:border-amber-500"
                >
                  Direct Consultation
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-4 lg:px-10 font-sans">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-400" />
              <span className="font-bold text-lg text-white font-serif">Vanguard & Partners</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Global corporate law & commercial litigation. Dedicated to uncompromising excellence and client advocacy.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Headquarters</h4>
            <div className="space-y-1 text-xs text-slate-400">
              <p>750 Fifth Avenue, Suite 4200</p>
              <p>New York, NY 10019</p>
              <p>United States</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Global Offices</h4>
            <ul className="space-y-1 text-xs text-slate-400">
              <li>London • City Chambers</li>
              <li>Singapore • Financial Tower</li>
              <li>Zurich • Bahnhofstrasse 10</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Direct Contact</h4>
            <div className="space-y-1 text-xs text-slate-400 font-mono">
              <p>Tel: +1 (212) 555-0180</p>
              <p>Privilege Desk: legal@vanguardlaw.com</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-900 mt-8 pt-6 text-center text-xs text-slate-500 font-mono">
          © 2026 Vanguard & Partners LLP. All Rights Reserved. Attorney Advertising Disclaimer.
        </div>
      </footer>

      {/* Consultation Request Modal */}
      {consultModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 font-sans">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-lg w-full p-6 md:p-8 relative shadow-2xl text-white">
            <button
              onClick={() => setConsultModalOpen(false)}
              className="absolute top-5 right-5 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {!consultationSuccess ? (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-widest">Confidential Submission</span>
                  <h3 className="text-2xl font-serif font-bold text-white mt-1">
                    Request Legal Consultation
                  </h3>
                  {selectedAttorney && (
                    <p className="text-xs text-amber-300 font-mono mt-1">
                      Direct Request to: {selectedAttorney}
                    </p>
                  )}
                </div>

                <form onSubmit={handleConsultationSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Legal Name *</label>
                    <input
                      type="text"
                      value={formState.fullName}
                      onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                      className={`w-full p-3 rounded-lg bg-slate-950 border text-sm text-white focus:outline-none ${
                        errors.fullName ? 'border-red-500' : 'border-slate-800 focus:border-amber-400'
                      }`}
                      placeholder="e.g. Elizabeth Sterling"
                    />
                    {errors.fullName && <p className="text-[11px] text-red-400 mt-0.5">{errors.fullName}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                      <input
                        type="email"
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        className={`w-full p-3 rounded-lg bg-slate-950 border text-sm text-white focus:outline-none ${
                          errors.email ? 'border-red-500' : 'border-slate-800 focus:border-amber-400'
                        }`}
                        placeholder="name@company.com"
                      />
                      {errors.email && <p className="text-[11px] text-red-400 mt-0.5">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                        className={`w-full p-3 rounded-lg bg-slate-950 border text-sm text-white focus:outline-none ${
                          errors.phone ? 'border-red-500' : 'border-slate-800 focus:border-amber-400'
                        }`}
                        placeholder="+1 (555) 019-2831"
                      />
                      {errors.phone && <p className="text-[11px] text-red-400 mt-0.5">{errors.phone}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Practice Domain</label>
                    <select
                      value={formState.practiceArea}
                      onChange={(e) => setFormState({ ...formState, practiceArea: e.target.value })}
                      className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      {PRACTICE_AREAS.map((pa) => (
                        <option key={pa.id} value={pa.title}>
                          {pa.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Brief Overview of Legal Matter *</label>
                    <textarea
                      rows={3}
                      value={formState.caseDetails}
                      onChange={(e) => setFormState({ ...formState, caseDetails: e.target.value })}
                      className={`w-full p-3 rounded-lg bg-slate-950 border text-sm text-white focus:outline-none ${
                        errors.caseDetails ? 'border-red-500' : 'border-slate-800 focus:border-amber-400'
                      }`}
                      placeholder="Outline key facts, deadlines, or jurisdiction details..."
                    />
                    {errors.caseDetails && <p className="text-[11px] text-red-400 mt-0.5">{errors.caseDetails}</p>}
                  </div>

                  <div className="pt-1">
                    <label className="flex items-start gap-2 cursor-pointer select-none text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={formState.attorneyClientPrivilege}
                        onChange={(e) =>
                          setFormState({ ...formState, attorneyClientPrivilege: e.target.checked })
                        }
                        className="mt-0.5 accent-amber-500 rounded"
                      />
                      <span>
                        I understand that submitting this inquiry does not create a formal attorney-client relationship until an engagement letter is signed.
                      </span>
                    </label>
                    {errors.attorneyClientPrivilege && (
                      <p className="text-[11px] text-red-400 mt-0.5">{errors.attorneyClientPrivilege}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-lg text-xs uppercase tracking-wider transition mt-3 shadow-lg shadow-amber-500/20"
                  >
                    {isSubmitting ? 'Transmitting Encrypted Record...' : 'Submit Confidential Inquiry'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/40">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-white">Inquiry Received</h3>
                <p className="text-slate-300 text-sm max-w-md mx-auto">
                  Thank you, <span className="text-amber-400 font-bold">{formState.fullName}</span>. A senior associate from our {formState.practiceArea} team will review your matter within 4 business hours.
                </p>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-left font-mono text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Privilege Reference:</span>
                    <span className="text-amber-400 font-bold">{consultationRef}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className="text-emerald-400">Encrypted Vault Stored</span>
                  </div>
                </div>

                <button
                  onClick={() => setConsultModalOpen(false)}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-lg text-xs uppercase tracking-wider transition"
                >
                  Close Window
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
