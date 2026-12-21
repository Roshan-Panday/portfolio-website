import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MessageCircle,
  Printer,
  Receipt,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import {
  formatINR,
  formatOrderSummary,
  formatUSD,
  openPrintableEstimate,
} from '../utils/orderFormatter';

function getDefaultDateString() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const dd = String(tomorrow.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function OrderBookingModal({ prefill = null }) {
  const { isOrderModalOpen, toggleOrderModal, liveQuote, data, orderPrefill, clearOrderPrefill } =
    usePortfolioStore();

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState(getDefaultDateString);
  const [preferredTime, setPreferredTime] = useState('11:00');
  const [paymentSplit, setPaymentSplit] = useState(() =>
    (liveQuote?.totalINR || 0) < 10000 ? '50/50' : '30/40/30'
  );
  const [notes, setNotes] = useState('');
  const [orderSource, setOrderSource] = useState('Services Builder');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [emailStatus, setEmailStatus] = useState('idle'); // 'idle' | 'sent' | 'unconfigured' | 'failed'
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const webhookUrl = (import.meta.env.VITE_BOOKING_WEBHOOK_URL || '').trim();
  const hasEmailBackend = Boolean(webhookUrl);
  const whatsappNumber = data?.profile?.contact?.whatsapp || '918700105930';

  // Auto-select sensible default split whenever modal opens for a new quote
  useEffect(() => {
    if (isOrderModalOpen) {
      setSubmittedOrder(null);
      setEmailStatus('idle');
      setErrorMsg('');
      setCopied(false);
      setPaymentSplit((liveQuote?.totalINR || 0) < 10000 ? '50/50' : '30/40/30');
    }
  }, [isOrderModalOpen, liveQuote?.totalINR]);

  // Apply optional ROSA prefill when modal opens, then clear transient store prefill
  useEffect(() => {
    if (!isOrderModalOpen) return;
    const activePrefill = prefill || orderPrefill;
    if (activePrefill && typeof activePrefill === 'object') {
      if (activePrefill.clientName) setClientName(activePrefill.clientName);
      if (activePrefill.notes) setNotes(activePrefill.notes);
      if (activePrefill.email) setEmail(activePrefill.email);
      if (activePrefill.phone) setPhone(activePrefill.phone);
      if (activePrefill.source) setOrderSource(activePrefill.source);
      if (!prefill && orderPrefill) {
        clearOrderPrefill();
      }
    }
  }, [isOrderModalOpen, prefill, orderPrefill, clearOrderPrefill]);

  // Background scroll lock + Escape key
  useEffect(() => {
    if (!isOrderModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        toggleOrderModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
    };
  }, [isOrderModalOpen, toggleOrderModal]);

  const livePreview = useMemo(
    () =>
      formatOrderSummary(liveQuote, {
        clientName,
        phone,
        email,
        preferredDate,
        preferredTime,
        paymentSplit,
        notes,
        source: orderSource,
        company_website: honeypot,
        whatsappNumber,
      }),
    [
      liveQuote,
      clientName,
      phone,
      email,
      preferredDate,
      preferredTime,
      paymentSplit,
      notes,
      orderSource,
      honeypot,
      whatsappNumber,
    ]
  );

  if (!isOrderModalOpen || typeof document === 'undefined') {
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!clientName.trim() || !phone.trim()) {
      setErrorMsg('Please enter your Name and Phone / WhatsApp number.');
      return;
    }

    const finalized = formatOrderSummary(liveQuote, {
      clientName: clientName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      preferredDate,
      preferredTime,
      paymentSplit,
      notes: notes.trim(),
      source: orderSource,
      company_website: honeypot,
      whatsappNumber,
    });

    // Silently short-circuit spam honeypot submissions
    if (honeypot.trim()) {
      setEmailStatus('unconfigured');
      setSubmittedOrder(finalized);
      return;
    }

    // WhatsApp-Direct Mode when email webhook is unset: synchronous window.open to avoid popup blockers
    if (!hasEmailBackend) {
      window.open(finalized.whatsappUrl, '_blank', 'noopener,noreferrer');
      setEmailStatus('unconfigured');
      setSubmittedOrder(finalized);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(finalized.payload),
      });

      if (!res.ok) {
        setEmailStatus('failed');
      } else {
        let jsonOk = true;
        try {
          const parsed = await res.json();
          if (parsed && parsed.ok === false) {
            jsonOk = false;
          }
        } catch {
          // If GAS returns plain OK text on 200, treat res.ok as delivered
        }
        setEmailStatus(jsonOk ? 'sent' : 'failed');
      }
    } catch {
      setEmailStatus('failed');
    } finally {
      setSubmitting(false);
      setSubmittedOrder(finalized);
    }
  };

  const handleCopyPlainText = async () => {
    if (!submittedOrder?.plainText) return;
    let didCopy = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(submittedOrder.plainText);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy) {
      try {
        const ta = document.createElement('textarea');
        ta.value = submittedOrder.plainText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        didCopy = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const modalNode = (
    <AnimatePresence>
      <motion.div
        key="order-booking-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={() => toggleOrderModal(false)}
        className="ed-lightbox-portal fixed inset-0 z-[99997] flex items-end sm:items-center justify-center bg-[#040710]/86 backdrop-blur-2xl sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-label={hasEmailBackend ? 'Send Order via WhatsApp and Email' : 'Send Order via WhatsApp'}
      >
        <motion.div
          key="order-booking-card"
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--ed-navy,#070B16)] border border-white/20 shadow-[0_28px_90px_rgba(0,0,0,0.85)] overflow-hidden text-[var(--ed-ice-soft,#E3EFFB)] no-lenis"
        >
          {/* Header */}
          <div
            className="flex items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/10 bg-[#060914]/90 shrink-0"
            style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center border border-white/20 shrink-0"
                style={{
                  backgroundColor: 'var(--ed-spotlight, rgba(56, 189, 248, 0.16))',
                  color: 'var(--ed-accent, #38BDF8)',
                }}
              >
                <Receipt className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="ed-serif text-lg sm:text-2xl font-bold text-white truncate">
                  {submittedOrder ? `Order Ready · ${submittedOrder.orderId}` : 'Confirm & Send Order'}
                </h2>
                <p className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ed-ice,#B9D8F2)]/80 truncate">
                  {hasEmailBackend
                    ? 'Identical Itemized Order · WhatsApp + Email'
                    : 'Direct Order · Sent via WhatsApp'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleOrderModal(false)}
              aria-label="Close order modal"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white hover:text-[#070B16] text-white border border-white/25 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 overscroll-contain">
            {!submittedOrder ? (
              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Client Details Form */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Honeypot spam field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="company_website">Company Website</label>
                    <input
                      id="company_website"
                      name="company_website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {errorMsg && (
                    <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs ed-mono text-rose-200 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label htmlFor="ob-name" className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                        Your Name *
                      </label>
                      <input
                        id="ob-name"
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full min-h-[44px] rounded-xl bg-black/45 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[var(--ed-accent,#38BDF8)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-phone" className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="ob-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full min-h-[44px] rounded-xl bg-black/45 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[var(--ed-accent,#38BDF8)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ob-email" className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                      Email Address (Optional)
                    </label>
                    <input
                      id="ob-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] rounded-xl bg-black/45 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[var(--ed-accent,#38BDF8)]"
                    />
                    <p className="text-[11px] text-white/55">
                      {hasEmailBackend
                        ? 'Optional: enter email if you also want a receipt copy'
                        : 'Optional — included in your WhatsApp order message'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label htmlFor="ob-date" className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                        Preferred Kickoff Date (IST)
                      </label>
                      <input
                        id="ob-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl bg-black/45 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[var(--ed-accent,#38BDF8)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-time" className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                        Preferred Time (IST)
                      </label>
                      <input
                        id="ob-time"
                        type="time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl bg-black/45 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[var(--ed-accent,#38BDF8)]"
                      />
                    </div>
                  </div>

                  {/* Payment Split Toggle */}
                  <div className="space-y-1.5">
                    <span className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                      Payment Split Preference
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentSplit('30/40/30')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          paymentSplit === '30/40/30'
                            ? 'bg-white/15 border-[var(--ed-accent,#38BDF8)] text-white shadow-md'
                            : 'bg-black/35 border-white/15 text-white/70 hover:border-white/30'
                        }`}
                      >
                        <div className="ed-mono text-xs font-bold">30 / 40 / 30 Milestone</div>
                        <div className="text-[11px] text-white/60 mt-0.5">30% Token · 40% Mid · 30% Launch</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentSplit('50/50')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          paymentSplit === '50/50'
                            ? 'bg-white/15 border-[var(--ed-accent,#38BDF8)] text-white shadow-md'
                            : 'bg-black/35 border-white/15 text-white/70 hover:border-white/30'
                        }`}
                      >
                        <div className="ed-mono text-xs font-bold">
                          50 / 50 Fast Track {livePreview.totalINR < 10000 ? '· Rec.' : ''}
                        </div>
                        <div className="text-[11px] text-white/60 mt-0.5">50% Token · 50% Delivery</div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ob-notes" className="block ed-mono text-[11px] uppercase tracking-wider text-white/80">
                      Project Notes / Brand Links
                    </label>
                    <textarea
                      id="ob-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Brief goals, target launch date, or reference links..."
                      className="w-full rounded-xl bg-black/45 border border-white/20 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[var(--ed-accent,#38BDF8)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
                      color: 'var(--ed-navy-deep, #070B16)',
                    }}
                    className="w-full min-h-[48px] py-3.5 px-5 rounded-full ed-mono text-xs font-extrabold uppercase tracking-[0.14em] flex items-center justify-center gap-2 shadow-xl hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    {hasEmailBackend ? (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{submitting ? 'Preparing Order...' : 'Generate Order & Send'}</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        <span>SEND FULL ORDER ON WHATSAPP</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right: Live Read-Only Itemized Order Preview */}
                <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-[#0A1020]/90 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ed-accent,#38BDF8)] font-bold inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Itemized Order Preview
                    </span>
                    <span className="ed-mono text-[10px] text-white/55">
                      {livePreview.estimatedDays}d ETA
                    </span>
                  </div>

                  <div className="space-y-2 text-xs ed-mono">
                    <div className="flex justify-between gap-2">
                      <span className="text-white/60">Category</span>
                      <span className="text-white font-semibold text-right">{livePreview.category}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-white/60">Base Plan</span>
                      <span className="text-[var(--ed-accent,#38BDF8)] font-bold text-right">
                        {livePreview.planName} ({formatINR(livePreview.planPriceINR)})
                      </span>
                    </div>
                    {livePreview.extraPages.count > 0 && (
                      <div className="flex justify-between gap-2">
                        <span className="text-white/60">
                          Extra Pages ({livePreview.extraPages.count} × {formatINR(livePreview.extraPages.rateINR)})
                        </span>
                        <span className="text-white font-bold">
                          +{formatINR(livePreview.extraPages.subtotalINR)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="ed-mono text-[10px] uppercase tracking-wider text-white/60">
                      Ticked Add-ons ({livePreview.addonsList.length})
                    </div>
                    {livePreview.addonsList.length > 0 ? (
                      <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                        {livePreview.addonsList.map((addon) => (
                          <div
                            key={addon.id}
                            className="flex items-start justify-between gap-2 text-[11px] ed-mono text-white/85"
                          >
                            <span className="whitespace-normal break-words leading-snug">
                              • {addon.title}
                            </span>
                            <span className="text-[var(--ed-accent,#38BDF8)] font-semibold shrink-0">
                              +{formatINR(addon.priceINR)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] ed-mono text-white/45">None selected</div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <div className="flex items-baseline justify-between">
                      <span className="ed-mono text-[10px] uppercase tracking-wider text-white/60">
                        Total Estimate
                      </span>
                      <div className="text-right">
                        <div className="ed-serif text-2xl font-extrabold text-[var(--ed-accent,#38BDF8)]">
                          {formatINR(livePreview.totalINR)}
                        </div>
                        <div className="ed-mono text-[10px] text-white/55">
                          approx. {formatUSD(livePreview.approxUSD)}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-black/40 border border-white/15 p-3 space-y-1 text-[11px] ed-mono">
                      <div className="text-[var(--ed-ice,#B9D8F2)] font-bold">
                        {livePreview.paymentSplit.label}
                      </div>
                      <div className="flex justify-between text-white/85">
                        <span>Token Due</span>
                        <span className="font-bold">{formatINR(livePreview.paymentSplit.tokenINR)}</span>
                      </div>
                      {livePreview.paymentSplit.midINR > 0 && (
                        <div className="flex justify-between text-white/70">
                          <span>Midpoint</span>
                          <span>{formatINR(livePreview.paymentSplit.midINR)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-white/70">
                        <span>Final Balance</span>
                        <span>{formatINR(livePreview.paymentSplit.finalINR)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] ed-mono text-[#6EE7B7]">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Estimated Delivery: {livePreview.estimatedDays} Days</span>
                    </div>
                  </div>
                </div>
              </form>
            ) : (
              /* Order Ready / Status Screen */
              <div className="space-y-6">
                <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="ed-serif text-xl font-bold text-white">
                        Order Summary Ready — {submittedOrder.orderId}
                      </div>
                      <p className="text-xs text-white/75 mt-1">
                        {submittedOrder.status}
                      </p>
                      <p className="ed-mono text-[11px] text-emerald-200/90 mt-1">
                        Submitted On: {submittedOrder.timestampIST}
                      </p>
                    </div>
                  </div>
                  <div className="ed-mono text-xs text-emerald-200 shrink-0">
                    {formatINR(submittedOrder.totalINR)} · Token {formatINR(submittedOrder.paymentSplit.tokenINR)}
                  </div>
                </div>

                {/* Primary Actions: WhatsApp + optional Email Status when configured */}
                <div className={`grid grid-cols-1 ${hasEmailBackend ? 'md:grid-cols-2' : ''} gap-4`}>
                  <a
                    href={submittedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#04120B] font-extrabold text-xs sm:text-sm ed-mono uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-[0_12px_32px_rgba(16,185,129,0.35)] transition-colors no-underline"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>{hasEmailBackend ? 'Send Exact Order on WhatsApp' : 'Open WhatsApp Again'}</span>
                  </a>

                  {hasEmailBackend && (
                    emailStatus === 'sent' ? (
                      <div className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-white/10 border border-emerald-400/40 text-emerald-200 text-xs ed-mono flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Sent to Email ({email.trim() ? 'Owner + Receipt Copy' : 'Owner Inbox'})</span>
                      </div>
                    ) : (
                      <a
                        href={submittedOrder.mailtoUrl}
                        className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs ed-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors no-underline"
                      >
                        <Mail className="w-4 h-4 text-[var(--ed-accent,#38BDF8)]" />
                        <span>Email Webhook Unavailable · Open Email App</span>
                      </a>
                    )
                  )}
                </div>

                {/* Secondary Utility Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyPlainText}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs ed-mono font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-[var(--ed-ice,#B9D8F2)]" />
                      )}
                      <span>{copied ? 'Copied!' : 'Copy Full Order Message'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openPrintableEstimate(submittedOrder)}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs ed-mono font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-[var(--ed-accent,#38BDF8)]" />
                      <span>Print / Save PDF Receipt</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmittedOrder(null)}
                    className="min-h-[42px] px-4 py-2 rounded-full bg-transparent border border-white/20 hover:border-white/40 text-xs ed-mono text-white/75 hover:text-white cursor-pointer"
                  >
                    Edit Details
                  </button>
                </div>

                {/* Exact Plain-Text Preview */}
                <div className="rounded-2xl border border-white/15 bg-[#040710] p-4">
                  <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-white/50 mb-2 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {hasEmailBackend ? 'Identical WhatsApp & Email Order Text' : 'Exact Submitted WhatsApp Message'}
                    </span>
                  </div>
                  <pre className="ed-mono text-[11.5px] leading-relaxed text-[var(--ed-ice-soft,#E3EFFB)] whitespace-pre-wrap break-words max-h-60 overflow-y-auto">
                    {submittedOrder.plainText}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalNode, document.body);
}

export default OrderBookingModal;
