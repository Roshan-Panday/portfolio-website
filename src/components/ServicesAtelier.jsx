import React, { useState, useRef, useEffect } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { PricingCoreCanvas } from './PricingCoreCanvas';
import {
  Check, Sparkles, Send, ShieldAlert, Clock, Plus, Minus,
  Globe, Cpu, Layers, HelpCircle, ChevronDown, CheckCircle2
} from 'lucide-react';

const DEFAULT_SERVICES = [
  {
    id: 'web',
    category: 'Web Packages',
    subtitle: 'High-performance React, WebGL & custom PHP CMS web applications. Infrastructure note: Domain & hosting purchased separately.',
    supportsExtraPages: true,
    extraPageRateInr: 3500,
    extraPageRateUsd: 44,
    extraPageRate: { inr: 3500, usd: 44 },
    packages: [
      {
        id: 'essential',
        tierKey: 'Essential',
        name: 'Essential',
        subtitle: '1-Page High-Conversion Landing Site for fast turnaround and core functionality',
        inr: 10000,
        usd: 125,
        mrpInr: 13000,
        mrpUsd: 165,
        days: 4,
        badge: 'MOST POPULAR',
        savings: 'Save ₹3,000 / $40',
        features: [
          '1-Page High-Conversion Landing Site',
          'Mobile-First Responsive Design',
          'Instant WhatsApp & Email Sync',
          'Core SEO & Speed Optimization',
          '3 Rounds of Design Revisions'
        ]
      },
      {
        id: 'growth',
        tierKey: 'Growth',
        name: 'Growth',
        subtitle: 'Scalable, high-impact solution designed for growing businesses seeking full feature sets',
        inr: 25000,
        usd: 310,
        mrpInr: 33000,
        mrpUsd: 410,
        days: 10,
        badge: 'BEST VALUE',
        savings: 'Save ₹8,000 / $100',
        features: [
          'Up to 5 Custom Architecture Pages',
          'Interactive Contact & Map Sync',
          'Advanced Schema.org SEO Structure',
          'Sub-2s Lightning Speed Guarantee',
          '5 Rounds of Design Revisions'
        ]
      },
      {
        id: 'enterprise',
        tierKey: 'Enterprise',
        name: 'Enterprise',
        subtitle: 'Full powerhouse tier with bespoke architecture, custom admin panels, and dedicated support',
        inr: 40000,
        usd: 499,
        mrpInr: 55000,
        mrpUsd: 680,
        days: 21,
        badge: 'PREMIUM',
        savings: 'Save ₹15,000 / $181',
        features: [
          'Product Catalog & E-Commerce Storefront',
          'Razorpay / Stripe / UPI Gateways',
          'Custom Admin Dashboard & Inventory Panel',
          'WhatsApp Order Alerts & CRM Integration',
          'Priority Support & Zero SaaS Subscriptions'
        ]
      }
    ]
  },
  {
    id: 'specialisation',
    category: 'Specialisations',
    subtitle: 'Bespoke 3D WebGL scenes, local offline AI systems (Project ROSA), brand identity systems, and high-CTR visual assets.',
    supportsExtraPages: false,
    extraPageRateInr: null,
    extraPageRateUsd: null,
    extraPageRate: null,
    packages: [
      {
        id: 'ui-ux',
        tierKey: 'UI/UX Design System',
        name: 'UI/UX Design System',
        subtitle: 'Comprehensive UI/UX design system with component library and Figma tokens',
        inr: 18000,
        usd: 220,
        mrpInr: 23000,
        mrpUsd: 280,
        days: 5,
        badge: 'DESIGN',
        savings: 'Save ₹5,000 / $60',
        features: [
          'Complete Figma Component Library',
          'Typography & Color System Tokens',
          'Interactive Prototype Screens',
          'Design System Documentation'
        ]
      },
      {
        id: '3d-motion',
        tierKey: '3D and Motion GSAP plus WebGL',
        name: '3D and Motion GSAP plus WebGL',
        subtitle: 'Interactive 3D WebGL scenes with GSAP animation scroll triggers',
        inr: 22000,
        usd: 275,
        mrpInr: 28000,
        mrpUsd: 350,
        days: 6,
        badge: '3D & MOTION',
        savings: 'Save ₹6,000 / $75',
        features: [
          'Three.js / WebGL Custom Shaders',
          'GSAP ScrollTrigger Timeline',
          '3D Asset Optimization & Loading',
          'Interactive Canvas Interactions'
        ]
      },
      {
        id: 'react-spa',
        tierKey: 'React SPA Build',
        name: 'React SPA Build',
        subtitle: 'High-performance React single-page application with modern state architecture',
        inr: 15000,
        usd: 185,
        mrpInr: 20000,
        mrpUsd: 245,
        days: 5,
        badge: 'REACT',
        savings: 'Save ₹5,000 / $60',
        features: [
          'React / Vite Component Architecture',
          'Zustand State Management',
          'Tailwind CSS Responsive Styling',
          'Client-side Route Animations'
        ]
      },
      {
        id: 'php-backend',
        tierKey: 'PHP Custom Backend',
        name: 'PHP Custom Backend',
        subtitle: 'Custom PHP & MySQL backend CMS with dynamic API endpoints',
        inr: 20000,
        usd: 250,
        mrpInr: 26000,
        mrpUsd: 325,
        days: 7,
        badge: 'BACKEND',
        savings: 'Save ₹6,000 / $75',
        features: [
          'Custom PHP CMS Admin Portal',
          'MySQL Relational Database Schema',
          'REST API Endpoint Architecture',
          'Role-Based Access Control'
        ]
      },
      {
        id: 'security',
        tierKey: 'Security and Compliance',
        name: 'Security and Compliance',
        subtitle: 'Comprehensive web security audit, vulnerability hardening, and compliance',
        inr: 12000,
        usd: 150,
        mrpInr: 16000,
        mrpUsd: 200,
        days: 4,
        badge: 'SECURITY',
        savings: 'Save ₹4,000 / $50',
        features: [
          'Penetration Testing & Vulnerability Audit',
          'SQL Injection & XSS Hardening',
          'CORS & Security Headers Config',
          'SSL & Encrypted Data Handling'
        ]
      }
    ]
  },
  {
    id: 'content-creation',
    category: 'Content Creation & Assets',
    subtitle: 'High-conversion thumbnails, professional video editing, and complete creative asset bundles for creators and brands.',
    supportsExtraPages: false,
    extraPageRateInr: null,
    extraPageRateUsd: null,
    extraPageRate: null,
    packages: [
      {
        id: 'thumbnail-pack',
        tierKey: 'Thumbnail Bundle',
        name: 'Thumbnail Bundle',
        subtitle: '10 High-CTR custom thumbnails tailored to your brand style and audience psychology',
        inr: 8000,
        usd: 100,
        mrpInr: 12000,
        mrpUsd: 150,
        days: 3,
        badge: 'CREATOR',
        savings: 'Save ₹4,000 / $50',
        features: [
          '10 Custom YouTube/Reel Thumbnails',
          'A/B Testing Variations Included',
          'Color Grading & Asset Retouching',
          'Source Files (PSD/Figma) Included'
        ]
      },
      {
        id: 'video-editing',
        tierKey: 'Video Editing Suite',
        name: 'Video Editing Suite',
        subtitle: 'Professional editing for 4 Long-form videos or 15 Short-form (Reels/Shorts)',
        inr: 15000,
        usd: 185,
        mrpInr: 20000,
        mrpUsd: 250,
        days: 7,
        badge: 'POPULAR',
        savings: 'Save ₹5,000 / $65',
        features: [
          'Dynamic Motion Graphics & Text',
          'Cinematic Color Grading & Sound Design',
          'B-Roll Sourcing & Transitions',
          'Optimized Exports for All Platforms'
        ]
      },
      {
        id: 'brand-assets',
        tierKey: 'Complete Asset Kit',
        name: 'Complete Asset Kit',
        subtitle: 'Logos, banners, overlays, and stream assets for a cohesive brand identity',
        inr: 12000,
        usd: 150,
        mrpInr: 15000,
        mrpUsd: 190,
        days: 5,
        badge: 'BRANDING',
        savings: 'Save ₹3,000 / $40',
        features: [
          'Logo Design (Primary & Secondary)',
          'Channel Banners & Social Covers',
          'Stream Overlays & Waiting Screens',
          'Brand Guidelines (Colors & Typography)'
        ]
      },
      {
        id: 'creative-retainer',
        tierKey: 'Monthly Creative Retainer',
        name: 'Monthly Creative Retainer',
        subtitle: 'Dedicated monthly support: 20 Thumbnails, 10 Shorts, 4 Long-form videos',
        inr: 35000,
        usd: 435,
        mrpInr: 45000,
        mrpUsd: 560,
        days: 30,
        badge: 'AGENCY',
        savings: 'Save ₹10,000 / $125',
        features: [
          'Priority Turnaround (24-48 hrs)',
          'Dedicated Slack/Discord Channel',
          'Unlimited Revisions on Assets',
          'Monthly Strategy Consultation'
        ]
      }
    ]
  },
  {
    id: 'combined',
    category: 'Combined Offers',
    subtitle: 'Complete digital transformation combining Web Engineering, 3D WebGL Experiences, Custom AI Integration, and Full Brand Identity.',
    supportsExtraPages: true,
    extraPageRateInr: 3500,
    extraPageRateUsd: 44,
    extraPageRate: { inr: 3500, usd: 44 },
    packages: [
      {
        id: 'startup-complete',
        tierKey: 'Startup Complete',
        name: 'Startup Complete',
        subtitle: 'All-in-one starter suite combining web engineering, brand identity, and payment sync',
        inr: 35000,
        usd: 435,
        mrpInr: 46000,
        mrpUsd: 570,
        days: 7,
        badge: 'Save 11000 INR',
        savings: 'Save 11000 INR',
        features: [
          'Up to 5 Web Engineering Pages + 3D Hero',
          'Complete Vector Brand Identity & Logo Kit',
          'Integrated Payment Gateway & WhatsApp Sync',
          'Basic Local AI Concierge Widget',
          '6 Rounds of Revisions & Full Source Ownership'
        ]
      },
      {
        id: 'business-all-in',
        tierKey: 'Business All-In',
        name: 'Business All-In',
        subtitle: '10 pages with custom CMS, immersive 3D scene, offline AI voice assistant, and 1-yr care',
        inr: 65000,
        usd: 810,
        mrpInr: 90000,
        mrpUsd: 1120,
        days: 14,
        badge: 'Save 25000 INR',
        savings: 'Save 25000 INR',
        features: [
          'Up to 10 Web Pages with Custom CMS Admin',
          'Immersive 3D WebGL Scene & GSAP Cinematic Scroll',
          'Complete Brand Ecosystem & Social Media Suite',
          'Production Offline AI Assistant (Voice + RAG)',
          '1-Year Priority Maintenance & Cloud Infrastructure'
        ]
      },
      {
        id: 'enterprise-premium',
        tierKey: 'Enterprise Premium',
        name: 'Enterprise Premium',
        subtitle: 'Unlimited web architecture, bespoke shader world, local AI server deployment & 24/7 support',
        inr: 95000,
        usd: 1190,
        mrpInr: 135000,
        mrpUsd: 1690,
        days: 25,
        badge: 'Save 40000 INR',
        savings: 'Save 40000 INR',
        features: [
          'Unlimited Custom Web Application Architecture',
          'Bespoke Shader Engine & Interactive 3D World',
          'Complete Enterprise Brand Book & Media Pipeline',
          'Dedicated Local AI Server Deployment & APIs',
          '24/7 Senior Architect Support & Full IP Transfer'
        ]
      }
    ]
  }
];

const DEFAULT_ADDONS = [
  { id: "addon-pages", name: "Extra Architecture Pages", label: "Extra Architecture Pages", description: "Additional custom page design and architecture", inr: 3500, usd: 44, days: 1, applicableTo: "web" },
  { id: "addon-blog", name: "Dynamic Blog Engine", label: "Dynamic Blog Engine", description: "Custom blog system with CMS publishing", inr: 8000, usd: 100, days: 2, applicableTo: "web" },
  { id: "addon-auth", name: "User Auth & JWT Portal", label: "User Auth & JWT Portal", description: "Secure user registration, login, JWT session management", inr: 9000, usd: 115, days: 2, applicableTo: "web" },
  { id: "addon-analytics", name: "Advanced Event Analytics", label: "Advanced Event Analytics", description: "Privacy-first event tracking dashboard and click heatmaps", inr: 7500, usd: 95, days: 1, applicableTo: "all" },
  { id: "addon-chatbot", name: "AI Chatbot Integration", label: "AI Chatbot Integration", description: "Private AI assistant chatbot widget for interactive support", inr: 15000, usd: 190, days: 3, applicableTo: "specialisation" },
  { id: "addon-3d", name: "3D & WebGL Shader Scene", label: "3D & WebGL Shader Scene", description: "Custom Three.js 3D model interaction and shader effects", inr: 20000, usd: 250, days: 4, applicableTo: "specialisation" },
  { id: "addon-gesture", name: "Gesture & Touch Controls", label: "Gesture & Touch Controls", description: "Custom mobile touch gestures and interactive haptics", inr: 6000, usd: 75, days: 1, applicableTo: "specialisation" },
  { id: "addon-video", name: "Video Banner & Motion", label: "Video Banner & Motion", description: "Custom video hero header background with auto-play", inr: 8000, usd: 100, days: 1, applicableTo: "web" },
  { id: "addon-payment", name: "Multi-Gateway Payment Integration", label: "Multi-Gateway Payment Integration", description: "Integration of Razorpay, Stripe, PayPal, and UPI QR", inr: 6500, usd: 80, days: 1, applicableTo: "web" },
  { id: "addon-seo", name: "Technical SEO & Schema Optimization", label: "Technical SEO & Schema Optimization", description: "Technical SEO audit, structured JSON-LD schema metadata, OpenGraph", inr: 7000, usd: 90, days: 2, applicableTo: "web" },
  { id: "addon-ads", name: "Ad Pixel & Marketing Sync", label: "Ad Pixel & Marketing Sync", description: "Meta Pixel, Google Ads conversion tracking, event tags", inr: 5000, usd: 65, days: 1, applicableTo: "all" },
  { id: "addon-social", name: "Social Media Suite", label: "Social Media Suite", description: "Live social feed embeds and dynamic share buttons", inr: 4500, usd: 55, days: 1, applicableTo: "all" },
  { id: "addon-multilang", name: "Multi-Language i18n Suite", label: "Multi-Language i18n Suite", description: "Dual or multi-language toggle system with instant language switching", inr: 9500, usd: 120, days: 2, applicableTo: "web" },
  { id: "addon-domain", name: "Domain & Infrastructure Setup", label: "Domain & Infrastructure Setup", description: "Cloud server setup, SSL certificates, DNS mapping, email routing", inr: 10000, usd: 125, days: 1, applicableTo: "all" },
  { id: "addon-care", name: "1-Year Concierge Care Plan", label: "1-Year Concierge Care Plan", description: "12 months of uptime monitoring, monthly security patch updates, backups", inr: 18000, usd: 220, days: 0, applicableTo: "all" },
  { id: "addon-express", name: "Express Priority Rush Delivery", label: "Express Priority Rush Delivery", description: "Accelerate project delivery timeline by moving project to #1 priority", inr: 5000, usd: 65, days: -2, applicableTo: "all" },
  { id: "addon-copy", name: "Conversion Copywriting", label: "Conversion Copywriting", description: "High-conversion headline, feature spec, and value proposition copywriting", inr: 9500, usd: 120, days: 2, applicableTo: "web" }
];

export function ServicesAtelier() {
  const {
    data,
    activeServiceCategory = 'web',
    setActiveServiceCategory,
    extraPages = 0,
    setExtraPages,
    incrementExtraPages,
    decrementExtraPages,
    selectedPackage,
    setSelectedPackage,
    activeAddons = [],
    toggleAddon,
    currency = 'INR',
    setCurrency
  } = usePortfolioStore();

  const [expandedFaq, setExpandedFaq] = useState(null);
  const [sectionVisible, setSectionVisible] = useState(false);
  const sectionRef = useRef(null);

  // Show mobile bar only when the pricing section is visible on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setSectionVisible(entry.isIntersecting),
      { threshold: 0.04 } // triggers as soon as 4% of section enters viewport
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // R3 Fallback Safety: ensure fallback data if store data is missing/empty
  const rawServices = data?.services;
  const services = Array.isArray(rawServices) && rawServices.length > 0 ? rawServices : DEFAULT_SERVICES;
  
  const rawAddons = data?.addons;
  const addons = Array.isArray(rawAddons) && rawAddons.length > 0 ? rawAddons : DEFAULT_ADDONS;

  const contactWhatsApp = data?.profile?.contact?.whatsapp || '918700105930';

  // Find active category object with safety fallback to 'web' or first element
  const currentCategory = services.find((s) => s.id === activeServiceCategory) || services[0] || DEFAULT_SERVICES[0];

  // Selected package fallback to first package of current category
  const basePkg = (selectedPackage && currentCategory.packages?.some((p) => (p.id || p.tierKey || p.name) === (selectedPackage.id || selectedPackage.tierKey || selectedPackage.name)))
    ? selectedPackage
    : currentCategory.packages?.[0] || DEFAULT_SERVICES[0].packages[0];

  // Extra Pages metadata per category
  const supportsExtraPages = currentCategory.id === 'web' || currentCategory.id === 'combined' || currentCategory.supportsExtraPages === true;
  const extraPageRateInr = currentCategory.extraPageRateInr || currentCategory.extraPageRate?.inr || 3500;
  const extraPageRateUsd = currentCategory.extraPageRateUsd || currentCategory.extraPageRate?.usd || 44;
  const currentPerPageRate = currency === 'USD' ? extraPageRateUsd : extraPageRateInr;

  // Filter addons by applicability: applicable to current category or 'all'
  const applicableAddons = addons.filter((item) => {
    if (!item.applicableTo || item.applicableTo === 'all') return true;
    return item.applicableTo === currentCategory.id;
  });

  // Calculate totals
  const basePriceInr = basePkg.inr || 0;
  const basePriceUsd = basePkg.usd || 0;
  const baseDays = basePkg.days || 3;

  const extraPagesCostInr = supportsExtraPages ? extraPages * extraPageRateInr : 0;
  const extraPagesCostUsd = supportsExtraPages ? extraPages * extraPageRateUsd : 0;

  const selectedAddonsList = applicableAddons.filter((a) => activeAddons.includes(a.id));

  const totalAddonsInr = selectedAddonsList.reduce((sum, item) => sum + (item.inr || 0), 0);
  const totalAddonsUsd = selectedAddonsList.reduce((sum, item) => sum + (item.usd || 0), 0);
  const totalAddonsDays = selectedAddonsList.reduce((sum, item) => sum + (item.days || 0), 0);

  const finalInr = basePriceInr + extraPagesCostInr + totalAddonsInr;
  const finalUsd = basePriceUsd + extraPagesCostUsd + totalAddonsUsd;
  const finalDays = Math.max(1, baseDays + totalAddonsDays);

  const formatMoney = (inrVal, usdVal) => {
    if (currency === 'USD') {
      return `$${usdVal.toLocaleString('en-US')}`;
    }
    return `₹${inrVal.toLocaleString('en-IN')}`;
  };

  const handleCategorySwitch = (catId) => {
    setActiveServiceCategory(catId);
    const targetCat = services.find((s) => s.id === catId);
    if (targetCat && targetCat.packages?.[0]) {
      setSelectedPackage(targetCat.packages[0]);
    }
  };

  const handleWhatsAppSend = () => {
    const rawWhatsApp = data?.profile?.contact?.whatsapp || '918700105930';
    const sanitizedWhatsApp = String(rawWhatsApp).replace(/\D/g, '');

    const addonNames = selectedAddonsList
      .map((a) => a.name || a.label)
      .join(', ');

    const pkgName = basePkg.name || basePkg.tierKey || 'Essential';
    const categoryName = currentCategory.category || 'Web Packages';
    const extraPagesCount = supportsExtraPages ? extraPages : 0;
    const inrFormatted = finalInr.toLocaleString('en-IN');
    const usdFormatted = finalUsd.toLocaleString('en-US');

    const text = `Hi Roshan! I would like to discuss a project.

Package: ${pkgName}
Category: ${categoryName}
Extra Pages: ${extraPagesCount}
Add-ons: ${addonNames || 'None'}

Total Estimate: INR ${inrFormatted} / USD ${usdFormatted}
Delivery ETA: ${finalDays} days

Please share your availability.`;

    window.open(`https://wa.me/${sanitizedWhatsApp}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const faqs = [
    { q: 'Does pricing include Domain & Hosting?', a: 'Pricing covers website engineering, 3D WebGL scenes, and custom architecture. Domain and cloud server infrastructure subscriptions are billed directly via your preferred provider (Hostinger, Vercel, AWS).' },
    { q: 'What is the revision policy across package tiers?', a: 'Each tier includes structured revision rounds (3 to 6 rounds). Revisions cover layout adjustments, typography tuning, copy polish, color grading, and micro-animation tweaks.' },
    { q: 'Who owns the final codebase & intellectual property?', a: 'You hold 100% full legal intellectual property ownership upon final invoice settlement. No recurring vendor lock-in fees or proprietary framework restrictions.' },
    { q: 'How is payment deposit structured?', a: '50% upfront project initiation deposit, and 50% upon final sign-off before production server deployment and source code transfer.' }
  ];

  return (
    <section
      id="atelier"
      ref={sectionRef}
      className="relative py-24 pb-36 lg:pb-24 bg-[var(--bg,#020209)] border-t border-white/5"
      style={{ overflow: 'visible' }}
    >
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[750px] h-[750px] bg-gradient-to-tr from-[var(--secondary,#7b00ff)]/15 via-[#ff006e]/10 to-[var(--accent,#00d4ff)]/15 blur-[170px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-left space-y-3 mb-12">
          <div className="sec-overline text-[var(--accent,#00d4ff)] font-mono text-xs tracking-widest uppercase flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent,#00d4ff)]" />
            <span>SERVICES & BESPOKE PRICING ATELIER</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Bespoke Architecture <span className="gradient-text-full">& Service Tiers</span>
          </h2>
          <p className="text-gray-400 max-w-3xl text-sm sm:text-base">
            Transparent solo freelancer pricing with guaranteed sub-2-second performance. Select a category, tier, extra pages, and addons to calculate your project proposal.
          </p>
        </div>

        {/* Top Controls Bar: Category Tabs + Currency Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-white/10 pb-6">
          
          {/* Category Tabs (3 Categories: web, specialisation, combined) */}
          <div className="flex flex-wrap gap-3">
            {services.map((cat) => {
              const isActive = currentCategory.id === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySwitch(cat.id)}
                  className={`px-5 py-3 rounded-2xl font-mono text-xs tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-2.5 border ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                      : 'bg-slate-900/80 text-gray-400 hover:text-white border-white/10 hover:border-white/20'
                  }`}
                >
                  {cat.id === 'web' && <Globe className="w-4 h-4 text-cyan-400" />}
                  {cat.id === 'specialisation' && <Cpu className="w-4 h-4 text-purple-400" />}
                  {cat.id === 'combined' && <Layers className="w-4 h-4 text-pink-400" />}
                  <span>{cat.category}</span>
                </button>
              );
            })}
          </div>

          {/* Currency Switcher Toggle */}
          <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-cyan-500/30 font-mono text-xs self-start md:self-auto">
            <span className="text-gray-400 pl-2 pr-1">Currency:</span>
            <button
              onClick={() => setCurrency('INR')}
              className={`px-3.5 py-1.5 rounded-xl transition-all font-bold cursor-pointer ${
                currency === 'INR'
                  ? 'bg-cyan-400 text-black shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              INR (₹)
            </button>
            <button
              onClick={() => setCurrency('USD')}
              className={`px-3.5 py-1.5 rounded-xl transition-all font-bold cursor-pointer ${
                currency === 'USD'
                  ? 'bg-pink-500 text-white shadow-[0_0_12px_rgba(236,72,153,0.5)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              USD ($)
            </button>
          </div>

        </div>

        {/* Category Description Banner */}
        {currentCategory.subtitle && (
          <div className="p-4 rounded-2xl bg-slate-900/80 backdrop-blur border border-cyan-500/40 shadow-cyan-500/20 text-xs font-mono text-cyan-300 text-left mb-10 flex items-center gap-3">
            <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{currentCategory.subtitle}</span>
          </div>
        )}

        {/* Main Pricing Grid + Right Sticky Live Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16" style={{ alignItems: 'start' }}>
          
          {/* Left Column: Tiers Grid, Extra Pages Stepper & Addon Chips (8 cols on desktop) */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Package Tiers 3-per-row Desktop Cards */}
            <div>
              <div className="flex items-center justify-between mb-6 text-left">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <span className="text-cyan-400 font-mono text-sm">01.</span> Select Foundation Package Tier
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {currentCategory.packages?.map((pkg) => {
                  const pkgTierName = pkg.name || pkg.tierKey || 'Essential';
                  const isSelected = (basePkg.id || basePkg.tierKey || basePkg.name) === (pkg.id || pkg.tierKey || pkg.name);
                  
                  const pkgInr = pkg.inr || 0;
                  const pkgUsd = pkg.usd || 0;
                  const mrpInr = pkg.mrpInr || pkg.mrp_inr;
                  const mrpUsd = pkg.mrpUsd || pkg.mrp_usd;

                  return (
                    <div
                      key={pkg.id || pkgTierName}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer text-left backdrop-blur-md ${
                        isSelected
                          ? 'bg-slate-900/90 border-2 border-[#00d4ff] shadow-[0_0_20px_rgba(0,212,255,0.4)] scale-[1.02]'
                          : 'bg-slate-900/70 border border-white/10 hover:border-[#00d4ff]/40 hover:bg-slate-900/90'
                      }`}
                    >
                      {pkg.badge && (
                        <span className="absolute -top-3 right-4 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-gradient-to-r from-pink-500 to-purple-600 text-white uppercase tracking-wider shadow-[0_0_12px_rgba(236,72,153,0.5)]">
                          {pkg.badge}
                        </span>
                      )}

                      <div className="space-y-4">
                        <div className="pt-1">
                          <h4 className="text-xl font-extrabold text-white font-sans tracking-tight">{pkgTierName}</h4>
                          {pkg.subtitle && (
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{pkg.subtitle}</p>
                          )}
                        </div>

                        {/* Price Block */}
                        <div className="space-y-1 font-mono">
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-extrabold text-cyan-400">
                              {formatMoney(pkgInr, pkgUsd)}
                            </span>
                            {currency === 'INR' && mrpInr && (
                              <span className="text-xs text-gray-500 line-through">
                                ₹{mrpInr.toLocaleString('en-IN')}
                              </span>
                            )}
                            {currency === 'USD' && mrpUsd && (
                              <span className="text-xs text-gray-500 line-through">
                                ${mrpUsd.toLocaleString('en-US')}
                              </span>
                            )}
                          </div>
                          {pkg.savings && (
                            <div className="text-[11px] font-mono text-emerald-400 font-semibold">
                              {pkg.savings}
                            </div>
                          )}
                        </div>

                        {/* Estimated Days */}
                        <div className="flex items-center gap-2 text-xs font-mono text-gray-300 bg-white/5 py-1.5 px-3 rounded-xl border border-white/5 w-fit">
                          <Clock className="w-3.5 h-3.5 text-cyan-400" />
                          <span>ETA: {pkg.days} Days</span>
                        </div>

                        {/* Features List */}
                        <div className="space-y-2 pt-3 border-t border-white/10">
                          {pkg.features?.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-start gap-2 text-xs text-gray-300">
                              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Card Selection Button */}
                      <div className="pt-6 mt-6 border-t border-white/10">
                        <button
                          className={`w-full py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                            isSelected
                              ? 'bg-cyan-400 text-black shadow-[0_0_15px_rgba(6,182,212,0.6)]'
                              : 'bg-white/5 text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          {isSelected ? 'Selected Tier' : 'Select Tier'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Extra Pages Stepper UI (Visible when category is 'web' or 'combined') */}
            {supportsExtraPages && (
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 backdrop-blur border border-cyan-500/40 shadow-cyan-500/20 text-left space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-cyan-400 font-mono text-sm font-bold">02.</span>
                      <h4 className="text-lg font-bold text-white">Extra Architecture Pages Stepper</h4>
                    </div>
                    <p className="text-xs text-gray-400">
                      Add additional custom pages (About, Services, Portfolio Detail, Contact, SOP).
                      Rate: <span className="text-cyan-400 font-mono font-bold">{formatMoney(extraPageRateInr, extraPageRateUsd)} / page</span>.
                    </p>
                  </div>

                  {/* Stepper Controls */}
                  <div className="flex items-center gap-4 bg-black/50 p-2 rounded-2xl border border-cyan-500/30 w-fit">
                    <button
                      onClick={decrementExtraPages}
                      disabled={extraPages <= 0}
                      className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-white font-bold flex items-center justify-center transition-all cursor-pointer"
                      title="Decrease extra pages"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    
                    <div className="w-12 text-center">
                      <span className="text-2xl font-extrabold font-mono text-cyan-400">{extraPages}</span>
                    </div>

                    <button
                      onClick={incrementExtraPages}
                      className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold flex items-center justify-center transition-all cursor-pointer"
                      title="Increase extra pages"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {extraPages > 0 && (
                  <div className="pt-3 border-t border-white/10 text-xs font-mono text-cyan-300 flex items-center justify-between">
                    <span>Extra Pages Subtotal:</span>
                    <span className="font-bold text-sm text-cyan-400">{formatMoney(extraPagesCostInr, extraPagesCostUsd)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Addon Chips Engine */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 backdrop-blur border border-cyan-500/40 shadow-cyan-500/20 text-left space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider block">
                    {supportsExtraPages ? '03.' : '02.'} BESPOKE ADDONS CATALOG
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    Select Optional Module Addons ({applicableAddons.length} Options for {currentCategory.category})
                  </h3>
                </div>
                <div className="text-xs font-mono text-gray-400">
                  Active Addons: <span className="text-cyan-400 font-bold">{selectedAddonsList.length} Selected</span>
                </div>
              </div>

              {/* 3D Wireframe Canvas */}
              <div className="my-4">
                <PricingCoreCanvas addonCount={selectedAddonsList.length} />
              </div>

              {/* Addon Chips Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {applicableAddons.map((item) => {
                  const isChecked = activeAddons.includes(item.id);
                  const priceStr = formatMoney(item.inr, item.usd);

                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleAddon(item.id)}
                      className={`p-3.5 rounded-2xl flex items-start justify-between cursor-pointer transition-all duration-300 ${
                        isChecked
                          ? 'bg-[#00d4ff]/20 border border-[#00d4ff] text-white shadow-[0_0_15px_rgba(0,212,255,0.3)]'
                          : 'bg-white/5 border border-white/15 text-gray-400 hover:border-white/30 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-start gap-3 pr-2">
                        <div className={`w-5 h-5 rounded-md mt-0.5 flex items-center justify-center transition-all ${
                          isChecked ? 'bg-[#00d4ff] text-black' : 'border border-white/20 bg-black/40'
                        }`}>
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>

                        <div className="space-y-0.5 text-left">
                          <span className={`text-xs font-mono font-bold block ${isChecked ? 'text-white' : 'text-gray-200'}`}>
                            {item.label || item.name}
                          </span>
                          {item.description && (
                            <p className="text-[11px] text-gray-400 line-clamp-2 leading-tight">
                              {item.description}
                            </p>
                          )}
                          {item.days !== undefined && item.days !== 0 && (
                            <span className="text-[10px] font-mono text-gray-400 block pt-0.5">
                              ETA: {item.days > 0 ? `+${item.days}d` : `${item.days}d`}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="text-xs font-mono font-extrabold text-cyan-400 shrink-0">
                        +{priceStr}
                      </span>
                    </div>
                  );
                })}
              </div>

            </div>

          </div>

          {/* Right Column: Desktop Sticky Live Summary Panel (4 cols on desktop) */}
          <div className="hidden lg:block lg:col-span-4" style={{ alignSelf: 'start', position: 'sticky', top: '112px' }}>
            <div className="rounded-3xl bg-slate-900/90 backdrop-blur border border-cyan-500/40 shadow-[0_0_40px_rgba(6,182,212,0.15)] p-6 text-left space-y-6">
              
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-mono text-cyan-400 uppercase font-bold tracking-widest">
                  LIVE ESTIMATE SUMMARY
                </span>
                <span className="text-[10px] font-mono text-gray-400">
                  {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                </span>
              </div>

              {/* Selected Tier & Scope Breakdown */}
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center text-gray-300">
                  <span className="text-gray-400">Category:</span>
                  <span className="font-bold text-white text-right max-w-[170px] truncate">{currentCategory.category}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Selected Tier:</span>
                  <span className="font-bold text-cyan-400">{basePkg.name || basePkg.tierKey} ({formatMoney(basePriceInr, basePriceUsd)})</span>
                </div>

                {supportsExtraPages && (
                  <div className="flex justify-between items-center text-gray-300">
                    <span className="text-gray-400">Extra Pages ({extraPages}):</span>
                    <span className="font-bold text-pink-400">+{formatMoney(extraPagesCostInr, extraPagesCostUsd)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-gray-300">
                  <span className="text-gray-400">Active Addons ({selectedAddonsList.length}):</span>
                  <span className="font-bold text-purple-400">+{formatMoney(totalAddonsInr, totalAddonsUsd)}</span>
                </div>

                {selectedAddonsList.length > 0 && (
                  <div className="pt-2 border-t border-white/5 space-y-1">
                    {selectedAddonsList.map((a) => (
                      <div key={a.id} className="flex justify-between text-[11px] text-gray-400">
                        <span className="truncate max-w-[160px]">• {a.label || a.name}</span>
                        <span className="text-cyan-400 font-bold">+{formatMoney(a.inr, a.usd)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Total Investment & ETA Bar */}
              <div className="pt-4 border-t border-white/10 space-y-2">
                <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                  ESTIMATED INVESTMENT & ETA
                </div>
                <div className="text-3xl font-extrabold text-cyan-400 font-mono tracking-tight">
                  {formatMoney(finalInr, finalUsd)}
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <Clock className="w-4 h-4" />
                  <span>Estimated Delivery: {finalDays} Days</span>
                </div>
              </div>

              {/* Send Proposal Button */}
              <button
                onClick={handleWhatsAppSend}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-black font-extrabold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.7)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Inquiry</span>
              </button>

            </div>
          </div>

        </div>

        {/* Mobile Bottom Summary Bar — only visible while this section is on screen */}
        <div
          className="fixed bottom-0 left-0 right-0 z-[9980] lg:hidden transition-transform duration-300 ease-in-out"
          style={{
            transform: sectionVisible ? 'translateY(0)' : 'translateY(110%)',
            maxHeight: '30dvh',
          }}
        >
          <div
            className="relative border-t border-cyan-500/40 shadow-[0_-8px_32px_rgba(0,0,0,0.85)]"
            style={{
              background: 'rgba(8,12,28,0.97)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Pull indicator */}
            <div className="flex justify-center pt-2 pb-1">
              <div className="w-8 h-1 rounded-full bg-white/20" />
            </div>

            <div className="px-4 pb-4">
              {/* Row 1: label + total */}
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Live Estimate</div>
                  <div className="text-lg font-extrabold font-mono text-cyan-400 leading-tight">{formatMoney(finalInr, finalUsd)}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono text-gray-500">{currentCategory.category}</div>
                  <div className="text-[11px] font-mono text-emerald-400">{finalDays} Days ETA</div>
                </div>
              </div>

              {/* Row 2: tier + addons summary */}
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 truncate max-w-[140px]">
                  {basePkg.name || basePkg.tierKey}
                </span>
                {selectedAddonsList.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/20 border border-purple-500/40 text-purple-300">
                    +{selectedAddonsList.length} addon{selectedAddonsList.length > 1 ? 's' : ''}
                  </span>
                )}
                {extraPages > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-pink-500/20 border border-pink-500/40 text-pink-300">
                    +{extraPages} page{extraPages > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {/* CTA Button */}
              <button
                onClick={handleWhatsAppSend}
                className="w-full py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
                style={{ background: 'linear-gradient(90deg, #34d399, #06b6d4, #6366f1)', color: '#000', boxShadow: '0 0 20px rgba(6,182,212,0.4)' }}
              >
                <Send className="w-3.5 h-3.5" />
                Send Inquiry via WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Policy Accordions FAQ */}
        <div className="mt-20 space-y-6 text-left max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-white flex items-center gap-3">
            <HelpCircle className="w-6 h-6 text-cyan-400" />
            <span>Infrastructure & Service FAQ</span>
          </h3>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={idx} className="rounded-2xl bg-slate-900/80 border border-white/10 overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-sm text-white flex items-center justify-between cursor-pointer hover:text-cyan-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${expandedFaq === idx ? 'rotate-180 text-cyan-400' : 'text-gray-400'}`} />
                </button>
                {expandedFaq === idx && (
                  <div className="p-5 pt-0 text-xs text-gray-300 leading-relaxed border-t border-white/5">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
