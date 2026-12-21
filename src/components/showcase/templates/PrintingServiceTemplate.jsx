import React, { useState, useMemo } from 'react';
import {
  Printer,
  FileText,
  UploadCloud,
  CheckCircle2,
  Sliders,
  Sparkles,
  Package,
  Layers,
  X,
  FileCode,
  DollarSign,
  Truck,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

const DEFAULT_PRINT_FALLBACK =
  'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?w=1200&q=80&auto=format&fit=crop';

const PRODUCTS = [
  {
    id: 'cards',
    name: 'Premium Business Cards',
    basePrice: 0.15,
    unitName: 'Cards',
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=1200&q=80&auto=format&fit=crop',
    description: 'Standard 3.5 x 2" ultra-thick business cards with precision die-cut edges.'
  },
  {
    id: 'flyers',
    name: 'Flyers & Tri-Fold Brochures',
    basePrice: 0.28,
    unitName: 'Flyers',
    image: 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?w=1200&q=80&auto=format&fit=crop',
    description: 'Vibrant full-bleed offset printing on high-density coated art paper.'
  },
  {
    id: 'banners',
    name: 'Vinyl Banners & Large Signage',
    basePrice: 4.5,
    unitName: 'Sq.Ft Banners',
    image: 'https://images.unsplash.com/photo-1542744094-3a3172720272?w=1200&q=80&auto=format&fit=crop',
    description: 'Weatherproof 13oz heavy vinyl with reinforced brass grommets every 2 feet.'
  },
  {
    id: 'boxes',
    name: 'Custom Product Packaging Boxes',
    basePrice: 1.85,
    unitName: 'Boxes',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1200&q=80&auto=format&fit=crop',
    description: 'Rigid corrugated folding boxes custom printed with matte or foil lamination.'
  }
];

const PAPER_STOCKS = [
  { id: '300gsm-recycled', name: '300gsm Recycled Eco Kraft', multiplier: 1.0 },
  { id: '400gsm-silk', name: '400gsm Premium Silk Card', multiplier: 1.25 },
  { id: 'foil-metallic', name: 'Metallic Silver / Gold Foil Stock', multiplier: 1.6 },
  { id: 'kraft-heavy', name: 'Ultra-Heavy Kraft Eco 450gsm', multiplier: 1.35 }
];

const FINISHES = [
  { id: 'matte', name: 'Matte Soft-Touch Lamination', extraCost: 0.02 },
  { id: 'gloss', name: 'High-Gloss UV Shield', extraCost: 0.03 },
  { id: 'spot-uv', name: 'Raised Spot UV Varnish', extraCost: 0.08 },
  { id: 'emboss', name: 'Custom Blind Embossing', extraCost: 0.12 }
];

export default function PrintingServiceTemplate({ onClose }) {
  // Configurator state
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [selectedPaper, setSelectedPaper] = useState(PAPER_STOCKS[1]);
  const [selectedFinish, setSelectedFinish] = useState(FINISHES[0]);
  const [quantity, setQuantity] = useState(500);
  const [isRushShipping, setIsRushShipping] = useState(false);

  // File Upload state
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Quote Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [quoteRef, setQuoteRef] = useState('');

  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_PRINT_FALLBACK;
  };

  // Price Calculation with bulk discount curve
  const calculatedPrice = useMemo(() => {
    const rawUnitPrice = selectedProduct.basePrice * selectedPaper.multiplier + selectedFinish.extraCost;
    let bulkDiscount = 0;
    if (quantity >= 5000) bulkDiscount = 0.35;
    else if (quantity >= 2500) bulkDiscount = 0.25;
    else if (quantity >= 1000) bulkDiscount = 0.15;
    else if (quantity >= 500) bulkDiscount = 0.08;

    const discountedUnit = rawUnitPrice * (1 - bulkDiscount);
    const subtotal = discountedUnit * quantity;
    const proofingFee = quantity >= 1000 ? 0 : 15;
    const shipping = isRushShipping ? 35 : 12;

    return {
      discountPercent: Math.round(bulkDiscount * 100),
      unitPrice: discountedUnit.toFixed(3),
      subtotal: subtotal.toFixed(2),
      proofingFee: proofingFee.toFixed(2),
      shipping: shipping.toFixed(2),
      total: (subtotal + proofingFee + shipping).toFixed(2)
    };
  }, [selectedProduct, selectedPaper, selectedFinish, quantity, isRushShipping]);

  const handleSimulatedUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(10);
    let p = 10;
    const interval = setInterval(() => {
      p += 30;
      if (p >= 100) {
        setUploadProgress(100);
        setIsUploading(false);
        setUploadedFile({
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          type: file.type || 'Vector PDF / Artwork'
        });
        clearInterval(interval);
      } else {
        setUploadProgress(p);
      }
    }, 200);
  };

  const handleQuoteSubmit = (e) => {
    e.preventDefault();
    if (!clientName || !clientEmail) return;
    setQuoteRef('PRNT-' + Math.floor(100000 + Math.random() * 900000));
    setIsSubmitted(true);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative selection:bg-cyan-500 selection:text-black"
      style={{
        backgroundColor: 'var(--bg, #090e17)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-cyan-500/20 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wider text-white">PRESSCRAFT</h1>
            <p className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase">Digital Studio & Packaging</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
          <a href="#configurator" className="hover:text-cyan-400 transition-colors">Job Configurator</a>
          <a href="#samples" className="hover:text-cyan-400 transition-colors">Paper Samples</a>
          <a href="#proof" className="hover:text-cyan-400 transition-colors">Pre-Press Proofing</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setIsModalOpen(true);
              setIsSubmitted(false);
            }}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all shadow-md shadow-cyan-500/20"
          >
            Get Instant Quote
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 px-4 lg:px-8 bg-gradient-to-b from-slate-950 via-slate-900 to-[#090e17] border-b border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-400/40 bg-cyan-500/10 text-cyan-300 text-xs font-mono tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" /> High-Precision Heidelberg Printing
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
              Precision Digital & <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500">
                Custom Packaging Studio
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
              Configure business cards, tri-fold brochures, foil embossed boxes, and high-impact vinyl signage with real-time bulk pricing and pre-press proofing.
            </p>

            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> 24h Express Turnaround
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Free File DPI Verification
              </div>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl group">
            <img
              src="https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?w=1200&q=80&auto=format&fit=crop"
              alt="Press Machine"
              onError={(e) => handleImageError(e, DEFAULT_PRINT_FALLBACK)}
              className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-400">Active Press: Heidelberg Speedmaster XL</span>
              <span className="text-slate-300">Resolution: 2400 DPI</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Print Configurator Studio */}
      <section id="configurator" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">INTERACTIVE CALCULATOR</span>
          <h3 className="text-2xl sm:text-4xl font-bold text-white">Print Job Configurator</h3>
          <p className="text-xs sm:text-sm text-slate-400">Customize specs and calculate live volume discounts</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls - Left Column (7 Cols) */}
          <div className="lg:col-span-7 space-y-8 bg-slate-900/60 border border-white/10 p-6 sm:p-8 rounded-3xl backdrop-blur-md">
            {/* Step 1: Select Product */}
            <div className="space-y-3">
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider">
                1. Select Product Category
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRODUCTS.map((prod) => {
                  const selected = selectedProduct.id === prod.id;
                  return (
                    <div
                      key={prod.id}
                      onClick={() => setSelectedProduct(prod)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                        selected
                          ? 'bg-cyan-500/10 border-cyan-400 text-white shadow-lg shadow-cyan-500/10'
                          : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        onError={(e) => handleImageError(e, DEFAULT_PRINT_FALLBACK)}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white">{prod.name}</h4>
                        <span className="text-[10px] text-cyan-400 font-mono">From ${prod.basePrice} / {prod.unitName}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Paper Stock */}
            <div className="space-y-3">
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider">
                2. Choose Paper Stock & Material
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PAPER_STOCKS.map((paper) => {
                  const selected = selectedPaper.id === paper.id;
                  return (
                    <div
                      key={paper.id}
                      onClick={() => setSelectedPaper(paper)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                        selected
                          ? 'bg-cyan-500/10 border-cyan-400 text-white'
                          : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <span>{paper.name}</span>
                      <span className="text-[10px] font-mono text-cyan-400">x{paper.multiplier}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Finish & Lamination */}
            <div className="space-y-3">
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider">
                3. Surface Coating & Special Finish
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FINISHES.map((fin) => {
                  const selected = selectedFinish.id === fin.id;
                  return (
                    <button
                      key={fin.id}
                      onClick={() => setSelectedFinish(fin)}
                      className={`p-2.5 rounded-xl border text-center text-xs transition-all ${
                        selected
                          ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300 font-bold'
                          : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="line-clamp-1">{fin.name}</div>
                      <div className="text-[10px] font-mono text-cyan-400 mt-1">+${fin.extraCost}/unit</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Quantity Slider */}
            <div className="space-y-4 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider">
                  4. Quantity ({quantity} {selectedProduct.unitName})
                </label>
                {calculatedPrice.discountPercent > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-mono font-bold">
                    {calculatedPrice.discountPercent}% Bulk Discount Applied
                  </span>
                )}
              </div>

              <input
                type="range"
                min="100"
                max="10000"
                step="100"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />

              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>100 units</span>
                <span>1,000 units (15% OFF)</span>
                <span>5,000 units (35% OFF)</span>
                <span>10,000 units</span>
              </div>
            </div>

            {/* Step 5: Rush Production Option */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-white/10">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-cyan-400" />
                <div>
                  <div className="text-xs font-semibold text-white">24-Hour Express Production & Shipping</div>
                  <div className="text-[10px] text-slate-400">Bypasses standard 5-day press queue</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isRushShipping}
                onChange={(e) => setIsRushShipping(e.target.checked)}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Real-time Summary Card & Dropzone - Right Column (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Pricing Breakdown */}
            <div className="bg-slate-900 border border-cyan-500/30 p-6 rounded-3xl shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

              <div className="border-b border-white/10 pb-4">
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">LIVE QUOTE SUMMARY</span>
                <h4 className="text-xl font-bold text-white mt-1">{selectedProduct.name}</h4>
                <p className="text-xs text-slate-400 mt-1">{selectedPaper.name} • {selectedFinish.name}</p>
              </div>

              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Unit Price:</span>
                  <span className="text-white">${calculatedPrice.unitPrice} / {selectedProduct.unitName}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Quantity:</span>
                  <span className="text-white">{quantity} units</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Print Subtotal:</span>
                  <span className="text-white">${calculatedPrice.subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Pre-Press Proofing:</span>
                  <span className="text-white">
                    {calculatedPrice.proofingFee === '0.00' ? 'FREE' : `$${calculatedPrice.proofingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery Shipping:</span>
                  <span className="text-white">${calculatedPrice.shipping}</span>
                </div>

                <div className="border-t border-white/10 pt-3 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white font-sans">Estimated Total:</span>
                  <span className="text-2xl font-bold text-cyan-400">${calculatedPrice.total}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsModalOpen(true);
                  setIsSubmitted(false);
                }}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
              >
                Request Official Quote <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* File Dropzone Upload Simulator */}
            <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl backdrop-blur-md space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase">
                <UploadCloud className="w-4 h-4" />
                <span>Upload Artwork File (.PDF, .AI, .PSD)</span>
              </div>

              {!uploadedFile ? (
                <div className="border-2 border-dashed border-white/20 rounded-2xl p-6 text-center hover:border-cyan-400/50 transition-colors relative">
                  <input
                    type="file"
                    onChange={handleSimulatedUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs text-white font-medium">Click or Drag & Drop artwork file here</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">Recommended: Vector PDF, 300 DPI, CMYK</p>

                  {isUploading && (
                    <div className="mt-4 space-y-1">
                      <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400">Analyzing resolution... {uploadProgress}%</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <FileCode className="w-6 h-6 text-cyan-400" />
                    <div>
                      <div className="font-semibold text-white">{uploadedFile.name}</div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {uploadedFile.size} • Verified 300 DPI CMYK
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setUploadedFile(null)}
                    className="text-slate-400 hover:text-white text-xs font-mono"
                  >
                    Change
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Official Quote Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setIsModalOpen(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!isSubmitted ? (
              <form onSubmit={handleQuoteSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">SUBMIT PRINT ORDER</span>
                  <h3 className="text-xl font-bold text-white">Contact & Proofing Details</h3>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 text-xs font-mono space-y-1">
                  <div className="text-cyan-400 font-bold">{selectedProduct.name}</div>
                  <div className="text-slate-400">{quantity} units • {selectedPaper.name}</div>
                  <div className="text-white font-bold pt-1 border-t border-white/10">
                    Total Estimated Quote: ${calculatedPrice.total}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Marcus Vance"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Work Email *</label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="marcus@vancedesign.com"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Company / Brand Name</label>
                  <input
                    type="text"
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    placeholder="Vance Creative Studio Ltd."
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/20"
                >
                  Send Print Request
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white">Print Ticket Created!</h3>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Our prepress team will verify your artwork and send a PDF proof to <span className="text-cyan-400 font-mono">{clientEmail}</span>.
                </p>
                <div className="p-3 rounded-xl bg-slate-950 text-xs font-mono text-slate-300 text-left space-y-1">
                  <div>Ticket Reference: <span className="text-cyan-400 font-bold">{quoteRef}</span></div>
                  <div>Status: Pre-Press Artwork Audit</div>
                  <div>Final Amount: ${calculatedPrice.total}</div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                >
                  Close & Return
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950 py-10 px-4 text-center text-xs text-slate-500 space-y-2">
        <p className="font-sans text-slate-400">PressCraft Digital Studio — Custom Business Printing & Packaging</p>
        <p className="font-mono text-[10px]">© 2026 PressCraft Media Systems Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}
