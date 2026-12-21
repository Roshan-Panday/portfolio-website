import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  ShieldCheck,
  Calculator,
  Smartphone,
  CheckCircle,
  X,
  Lock,
  Unlock,
  QrCode,
  ArrowRight,
  Sparkles,
  TrendingUp,
  DollarSign,
  Globe,
  Zap,
  Check,
  ChevronRight,
  Send
} from 'lucide-react';

const DEFAULT_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=1200&q=80&auto=format&fit=crop';

export default function FintechBankingTemplate({ onClose, theme }) {
  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_IMAGE_FALLBACK;
  };

  // State Management
  const [cardColor, setCardColor] = useState('obsidian'); // obsidian | emerald | titanium
  const [isCardFrozen, setIsCardFrozen] = useState(false);
  const [calcTab, setCalcTab] = useState('loan'); // loan | savings
  const [accountTab, setAccountTab] = useState('metal'); // free | metal | business

  // Loan Calculator State
  const [loanAmount, setLoanAmount] = useState(25000);
  const [loanMonths, setLoanMonths] = useState(24);
  const interestRate = 0.059; // 5.9% APR

  // Savings Calculator State
  const [initialDeposit, setInitialDeposit] = useState(5000);
  const [monthlyDeposit, setMonthlyDeposit] = useState(500);
  const [savingsYears, setSavingsYears] = useState(5);
  const apyRate = 0.048; // 4.8% APY

  // App Download Modal State
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [smsSent, setSmsSent] = useState(false);

  // Loan Computations
  const loanCalculations = useMemo(() => {
    const monthlyRate = interestRate / 12;
    const monthlyPayment =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanMonths)) /
      (Math.pow(1 + monthlyRate, loanMonths) - 1);
    const totalRepayment = monthlyPayment * loanMonths;
    const totalInterest = totalRepayment - loanAmount;

    return {
      monthly: Math.round(monthlyPayment),
      total: Math.round(totalRepayment),
      interest: Math.round(totalInterest)
    };
  }, [loanAmount, loanMonths]);

  // Savings Computations
  const savingsCalculations = useMemo(() => {
    let balance = initialDeposit;
    const monthlyRate = apyRate / 12;
    const totalMonths = savingsYears * 12;

    for (let i = 0; i < totalMonths; i++) {
      balance = (balance + monthlyDeposit) * (1 + monthlyRate);
    }
    const totalDeposited = initialDeposit + monthlyDeposit * totalMonths;
    const totalEarned = balance - totalDeposited;

    return {
      finalBalance: Math.round(balance),
      deposited: Math.round(totalDeposited),
      earned: Math.round(totalEarned)
    };
  }, [initialDeposit, monthlyDeposit, savingsYears]);

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative bg-[#060a12]"
      style={{
        backgroundColor: 'var(--bg, #060a12)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-cyan-950 border-b border-emerald-500/20 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 font-mono">
        <div className="flex items-center gap-3 text-slate-300">
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <Sparkles className="w-4 h-4 text-emerald-400" /> High-Yield APY: 4.8% Fixed
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="text-slate-400">Zero FX Fees Worldwide</span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span>FDIC Insured Up To $250,000</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#060a12]/85 border-b border-white/10 px-4 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              NEO <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">BANKING</span>
            </h1>
            <p className="text-[11px] text-slate-400">Borderless Digital Accounts & Investing</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#card" className="hover:text-emerald-400 transition">Smart Card</a>
          <a href="#calculator" className="hover:text-emerald-400 transition">Calculators</a>
          <a href="#accounts" className="hover:text-emerald-400 transition">Account Types</a>
          <a href="#security" className="hover:text-emerald-400 transition">Security Features</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAppModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition flex items-center gap-2"
          >
            <Smartphone className="w-4 h-4" /> Get NEO App
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section with Interactive Card Showcase */}
      <section id="card" className="max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <Globe className="w-4 h-4" /> Borderless Multi-Currency Banking
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              The Intelligent Digital Account for the Global Economy
            </h2>

            <p className="text-slate-300 text-base leading-relaxed">
              Hold 30+ currencies, earn 4.8% APY on automated savings vaults, and spend anywhere with zero foreign transaction fees.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setIsAppModalOpen(true)}
                className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-emerald-500/25 transition flex items-center gap-2"
              >
                Open Digital Account <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hero Right: Interactive Credit Card Visualizer */}
          <div className="lg:col-span-6">
            <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 backdrop-blur-xl shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  Interactive Card Customizer
                </span>

                {/* Color Switcher */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCardColor('obsidian')}
                    className={`w-5 h-5 rounded-full bg-slate-950 border ${
                      cardColor === 'obsidian' ? 'ring-2 ring-emerald-400' : ''
                    }`}
                    title="Obsidian Black"
                  />
                  <button
                    onClick={() => setCardColor('emerald')}
                    className={`w-5 h-5 rounded-full bg-emerald-600 border ${
                      cardColor === 'emerald' ? 'ring-2 ring-emerald-400' : ''
                    }`}
                    title="Emerald Glow"
                  />
                  <button
                    onClick={() => setCardColor('titanium')}
                    className={`w-5 h-5 rounded-full bg-slate-400 border ${
                      cardColor === 'titanium' ? 'ring-2 ring-emerald-400' : ''
                    }`}
                    title="Titanium Silver"
                  />
                </div>
              </div>

              {/* 3D-Styled Card Render */}
              <div
                className={`w-full h-56 sm:h-64 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative transition-all duration-500 overflow-hidden ${
                  cardColor === 'emerald'
                    ? 'bg-gradient-to-tr from-emerald-950 via-emerald-800 to-slate-900 border border-emerald-400/40'
                    : cardColor === 'titanium'
                    ? 'bg-gradient-to-tr from-slate-400 via-slate-200 to-slate-600 border border-white/40 text-slate-950'
                    : 'bg-gradient-to-tr from-slate-950 via-slate-900 to-emerald-950 border border-white/20'
                }`}
              >
                {/* Frozen Overlay */}
                {isCardFrozen && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center space-y-2">
                    <Lock className="w-8 h-8 text-rose-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-rose-400">CARD FROZEN & LOCKED</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm font-black font-mono tracking-widest uppercase">
                    NEO METAL
                  </span>
                  <Zap className="w-6 h-6 text-amber-400" />
                </div>

                <div className="w-12 h-9 rounded-md bg-amber-400/30 border border-amber-400/50 flex items-center justify-center">
                  <div className="w-8 h-5 rounded bg-amber-400/60"></div>
                </div>

                <div className="space-y-1">
                  <div className="font-mono text-lg tracking-widest">•••• •••• •••• 9842</div>
                  <div className="flex justify-between text-xs font-mono opacity-80">
                    <span>ALEX RIVERA</span>
                    <span>EXP 10/29</span>
                  </div>
                </div>
              </div>

              {/* Interactive Freeze Toggle Simulation */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 text-xs font-mono">
                <span className="text-slate-300">Instant Card Lock Simulation:</span>
                <button
                  onClick={() => setIsCardFrozen(!isCardFrozen)}
                  className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
                    isCardFrozen
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  }`}
                >
                  {isCardFrozen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {isCardFrozen ? 'Unfreeze Card' : 'Freeze Card'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section (Loan & Savings Sliders) */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider uppercase">
            Financial Tools
          </span>
          <h2 className="text-3xl font-black text-white">Interactive Financial Calculator</h2>
        </div>

        <div className="bg-slate-900/60 rounded-3xl border border-white/10 p-6 lg:p-10 max-w-4xl mx-auto space-y-8">
          {/* Tab Switcher */}
          <div className="flex justify-center">
            <div className="inline-flex p-1.5 rounded-2xl bg-black/60 border border-white/10">
              <button
                onClick={() => setCalcTab('loan')}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  calcTab === 'loan' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Calculator className="w-4 h-4" /> Loan Repayment Calculator
              </button>
              <button
                onClick={() => setCalcTab('savings')}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  calcTab === 'savings' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4" /> Savings Growth Calculator
              </button>
            </div>
          </div>

          {/* Loan Calculator */}
          {calcTab === 'loan' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span className="text-slate-300">Loan Amount:</span>
                    <span className="text-emerald-400 font-bold">${loanAmount.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="100000"
                    step="1000"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span className="text-slate-300">Repayment Period:</span>
                    <span className="text-emerald-400 font-bold">{loanMonths} Months</span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="60"
                    step="6"
                    value={loanMonths}
                    onChange={(e) => setLoanMonths(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <div className="md:col-span-5 p-6 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-4 font-mono text-xs">
                <div className="text-slate-400 uppercase font-bold">Estimated Quote (5.9% APR)</div>
                <div className="space-y-1">
                  <div className="text-slate-400">Monthly Payment:</div>
                  <div className="text-3xl font-black text-emerald-400">${loanCalculations.monthly}</div>
                </div>
                <div className="border-t border-white/10 pt-3 space-y-1 text-slate-300">
                  <div className="flex justify-between">
                    <span>Total Payback:</span>
                    <span>${loanCalculations.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Total Interest:</span>
                    <span>${loanCalculations.interest.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Savings Calculator */}
          {calcTab === 'savings' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span className="text-slate-300">Initial Deposit:</span>
                    <span className="text-emerald-400 font-bold">${initialDeposit.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="50000"
                    step="500"
                    value={initialDeposit}
                    onChange={(e) => setInitialDeposit(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span className="text-slate-300">Monthly Auto-Deposit:</span>
                    <span className="text-emerald-400 font-bold">${monthlyDeposit}/mo</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="2000"
                    step="50"
                    value={monthlyDeposit}
                    onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <div className="md:col-span-5 p-6 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-4 font-mono text-xs">
                <div className="text-slate-400 uppercase font-bold">Projected Wealth (4.8% APY)</div>
                <div className="space-y-1">
                  <div className="text-slate-400">Total Balance after {savingsYears} Yrs:</div>
                  <div className="text-3xl font-black text-emerald-400">
                    ${savingsCalculations.finalBalance.toLocaleString()}
                  </div>
                </div>
                <div className="border-t border-white/10 pt-3 space-y-1 text-slate-300">
                  <div className="flex justify-between">
                    <span>Interest Earned:</span>
                    <span className="text-emerald-400 font-bold">+${savingsCalculations.earned.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Account Type Selector & Matrix */}
      <section id="accounts" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider uppercase">
            Account Tiers
          </span>
          <h2 className="text-3xl font-black text-white">Choose Your Account Tier</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              id: 'free',
              name: 'Free Neon',
              price: 0,
              desc: 'Essential borderless banking for daily spending.',
              features: ['1% Crypto Cashback', '0% FX Fees up to $1,000/mo', 'Digital Visa Card', 'Standard Support']
            },
            {
              id: 'metal',
              popular: true,
              name: 'Metal Pro',
              price: 14.99,
              desc: 'Heavyweight stainless steel card with premium perks.',
              features: [
                '3% Unlimited Cashback',
                'Unlimited 0% FX Transfers',
                'Custom Stainless Steel Card',
                '4.8% High-Yield Vault Access',
                'Airport Lounge Access'
              ]
            },
            {
              id: 'business',
              name: 'Business Black',
              price: 49.99,
              desc: 'Corporate treasury accounts for high-volume teams.',
              features: [
                '5% Unlimited Cash Rebates',
                'Multi-Currency Sub-Accounts',
                'Dedicated Wealth Advisor',
                'Automated Accounting Integration',
                'Unlimited Virtual Team Cards'
              ]
            }
          ].map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl p-6 border transition flex flex-col justify-between relative ${
                tier.popular
                  ? 'border-emerald-500 bg-emerald-950/20 shadow-2xl shadow-emerald-500/10'
                  : 'border-white/10 bg-slate-900/40'
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">
                  Most Popular Choice
                </span>
              )}

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                <p className="text-xs text-slate-400">{tier.desc}</p>
                <div className="py-2 border-y border-white/10">
                  <span className="text-3xl font-black text-white font-mono">${tier.price}</span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  {tier.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => setIsAppModalOpen(true)}
                className={`mt-6 w-full py-3 rounded-xl font-bold text-xs transition ${
                  tier.popular
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Open {tier.name} Account
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Security Features Highlight Grid */}
      <section id="security" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 border-t border-white/10">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider uppercase">
            Bank-Grade Security
          </span>
          <h2 className="text-3xl font-black text-white">Institutional Protection for Your Wealth</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: '256-Bit AES Encryption',
              desc: 'End-to-end encryption securing all payload transit and key storage.'
            },
            {
              icon: Lock,
              title: 'FDIC Insured Up To $250k',
              desc: 'Eligible deposits held safely at our partner banks carry full federal protection.'
            },
            {
              icon: Smartphone,
              title: 'Biometric Hardware Key',
              desc: 'Passkey & FaceID support for instant authorized biometric access.'
            }
          ].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div key={idx} className="p-6 rounded-2xl border border-white/10 bg-slate-900/40 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* App Download CTA Modal */}
      {isAppModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-emerald-500/40 w-full max-w-md rounded-2xl shadow-2xl p-6 relative space-y-4 text-center">
            <button
              onClick={() => {
                setIsAppModalOpen(false);
                setSmsSent(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!smsSent ? (
              <>
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-white">Get NEO Mobile App</h3>
                <p className="text-xs text-slate-300">
                  Scan QR code or enter your mobile phone number to receive an instant download link.
                </p>

                <div className="p-4 bg-black rounded-xl border border-white/10 inline-block mx-auto">
                  <QrCode className="w-28 h-28 text-emerald-400" />
                </div>

                <div className="space-y-2 text-left">
                  <label className="block text-xs font-mono text-slate-300">Mobile Phone Number:</label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                    />
                    <button
                      disabled={!phoneNumber}
                      onClick={() => setSmsSent(true)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs shrink-0"
                    >
                      Send SMS
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-6 space-y-3">
                <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-bold text-white">Download Link Sent!</h3>
                <p className="text-xs text-slate-300">
                  Check your mobile phone for SMS with app store link.
                </p>
                <button
                  onClick={() => {
                    setIsAppModalOpen(false);
                    setSmsSent(false);
                  }}
                  className="px-6 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4 lg:px-8 bg-black/40 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-white">NEO Financial Inc.</span>
          </div>
          <div>&copy; 2026 NEO Financial Inc. All Rights Reserved.</div>
        </div>
      </footer>
    </div>
  );
}
