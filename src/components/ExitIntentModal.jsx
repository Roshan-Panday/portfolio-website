import React, { useEffect } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { X, Sparkles, Gift, Phone, Send, Zap } from 'lucide-react';

export function ExitIntentModal() {
  const { isExitIntentOpen, toggleExitIntentModal, data } = usePortfolioStore();

  const whatsappNumber = data?.profile?.contact?.whatsapp || '918700105930';

  useEffect(() => {
    const handleMouseLeave = (e) => {
      if (e.clientY <= 10 && !localStorage.getItem('rp_exit_shown')) {
        toggleExitIntentModal(true);
        localStorage.setItem('rp_exit_shown', 'true');
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  if (!isExitIntentOpen) return null;

  const handleClaimOffer = () => {
    const text = "Hi Roshan! I claimed the 10% Strategy Call Discount Coupon ATELIER10 on your portfolio. Can we discuss my web project?";
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank');
    toggleExitIntentModal(false);
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200">
      
      {/* Card */}
      <div className="relative w-full max-w-lg bg-gradient-to-b from-[#120a2e] via-[#0a0a1a] to-[#020209] border-2 border-[#ff006e]/50 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-[0_0_60px_rgba(255,0,110,0.3)]">
        
        {/* Close Button */}
        <button
          onClick={() => toggleExitIntentModal(false)}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-[#ff006e] text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Gift Icon Badge */}
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#ff006e] to-[#7b00ff] p-0.5 mx-auto shadow-[0_0_30px_rgba(255,0,110,0.6)] animate-bounce">
          <div className="w-full h-full bg-[#020209] rounded-[22px] flex items-center justify-center text-[#ff006e]">
            <Gift className="w-8 h-8" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <span className="text-xs font-mono text-[#ff006e] font-bold uppercase tracking-widest block">
            BEFORE YOU LEAVE — EXCLUSIVE STRATEGY OFFER
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            Get 10% Off Your Website Build
          </h3>
          <p className="text-xs sm:text-sm text-gray-300">
            Book a 15-minute technical strategy call with Roshan Panday today and claim your instant discount coupon.
          </p>
        </div>

        {/* Coupon Box */}
        <div className="p-4 rounded-2xl bg-white/5 border border-dashed border-[#ff006e]/60 flex items-center justify-between font-mono">
          <span className="text-xs text-gray-400">COUPON CODE:</span>
          <span className="text-lg font-extrabold text-[#00ff88] tracking-widest">ATELIER10</span>
        </div>

        {/* Action Button */}
        <button
          onClick={handleClaimOffer}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-[#ff006e] via-[#7b00ff] to-[#00d4ff] text-white font-extrabold text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(255,0,110,0.5)] hover:shadow-[0_0_40px_rgba(255,0,110,0.8)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Claim 10% Off via WhatsApp</span>
        </button>

      </div>
    </div>
  );
}
