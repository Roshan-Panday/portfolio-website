import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  Clock,
  Cpu,
  Film,
  Globe,
  HelpCircle,
  Layers,
  MessageCircle,
  Minus,
  Palette,
  Plus,
  Send,
  ShieldAlert,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { PricingCoreCanvas } from '../../components/PricingCoreCanvas';
import { spotlightTiltProps, magneticButtonProps } from '../utils/motionEffects';
import { computePaymentSplit, formatOrderSummary } from '../utils/orderFormatter';

gsap.registerPlugin(ScrollTrigger);

const EDITORIAL_SERVICES_CARDS = [
  {
    id: 'svc-web',
    targetCategory: 'web',
    targetPkgId: 'growth',
    index: '01 / WEB SYSTEMS',
    title: 'Websites & Full-Stack Systems',
    desc: 'Custom React/Vite, WebGL & PHP/MySQL platforms engineered for sub-2s load times, e-commerce, and 100% client ownership with zero SaaS lock-in.',
    tags: ['Custom CMS', 'React / Vite', 'E-Commerce', 'Zero SaaS Fees'],
    icon: Globe,
    accentClass: 'is-cyan',
  },
  {
    id: 'svc-motion',
    targetCategory: 'animation-motion',
    targetPkgId: 'motion-reels-pack',
    index: '02 / ANIMATION & MOTION',
    title: 'Animation, Motion & Video Edits',
    desc: 'Kinetic 2D motion graphics, scroll-stopping Reels & Shorts, AMV/GMV edits, animated brand intros, and GSAP/WebGL animated UI.',
    tags: ['2D / Motion GFX', 'Reels & AMV/GMV', 'Brand Intros', 'Animated UI'],
    icon: Film,
    accentClass: 'is-violet',
  },
  {
    id: 'svc-gfx',
    targetCategory: 'content-creation',
    targetPkgId: 'thumbnail-pack',
    index: '03 / ESPORTS & BRAND GFX',
    title: 'Esports & Brand GFX Design',
    desc: 'High-CTR YouTube thumbnails, vector logos, tournament broadcast banners (4:1 & 55:9), stream overlays, and complete social media kits.',
    tags: ['YT Thumbnails', 'Vector Logos', 'Tournament Banners', 'Social Kits'],
    icon: Palette,
    accentClass: 'is-amber',
  },
  {
    id: 'svc-ai',
    targetCategory: 'ai-automation',
    targetPkgId: 'rosa-assistant',
    index: '04 / AI ASSISTANTS & AUTO',
    title: 'AI Assistants & Automation',
    desc: 'Custom AI companions (like ROSA AI), local/offline LLM & Whisper voice pipelines, smart web chatbots, and n8n/MCP workflow automation.',
    tags: ['ROSA-Style AI', 'Voice / Chatbots', 'n8n / MCP Flows', 'Offline LLM'],
    icon: Bot,
    accentClass: 'is-emerald',
  },
];

const FALLBACK_SERVICES = [
  {
    id: 'web',
    category: 'Web Systems',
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
          '3 Rounds of Design Revisions',
        ],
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
          '5 Rounds of Design Revisions',
        ],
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
          'Priority Support & Zero SaaS Subscriptions',
        ],
      },
    ],
  },
  {
    id: 'animation-motion',
    category: 'Animation & Motion',
    subtitle: 'Kinetic 2D motion graphics, high-retention Reels/Shorts, AMV/GMV edits, animated intros, and interactive GSAP + 3D WebGL UI.',
    supportsExtraPages: false,
    extraPageRateInr: null,
    extraPageRateUsd: null,
    extraPageRate: null,
    packages: [
      {
        id: 'motion-intro-ui',
        tierKey: 'Intros & Animated UI',
        name: 'Intros & Animated UI',
        subtitle: 'Animated logo/stream intros, kinetic lower-thirds, or micro-animated web UI transitions',
        inr: 9000,
        usd: 115,
        mrpInr: 12000,
        mrpUsd: 150,
        days: 3,
        badge: 'MOTION',
        savings: 'Save ₹3,000 / $35',
        features: [
          'Custom Brand / Channel Intro Animation',
          'Kinetic Typography & Smooth Transitions',
          'Sound FX Sync & Transparent Alpha Exports',
          'Optimized MP4 + Lottie / WebM Delivery',
        ],
      },
      {
        id: 'motion-reels-pack',
        tierKey: 'Reels & AMV/GMV Pack',
        name: 'Reels & AMV/GMV Pack',
        subtitle: 'High-retention video edits for 10 Reels/Shorts or cinematic AMV/GMV & gaming montages',
        inr: 15000,
        usd: 185,
        mrpInr: 20000,
        mrpUsd: 250,
        days: 6,
        badge: 'POPULAR',
        savings: 'Save ₹5,000 / $65',
        features: [
          'Dynamic Motion Graphics & Beat-Synced Cuts',
          'Cinematic Color Grading & SFX Design',
          'Captivating Hook Subtitles & Visual FX',
          'Platform-Ready 9:16 & 16:9 Exports',
        ],
      },
      {
        id: '3d-motion',
        tierKey: '3D and Motion GSAP plus WebGL',
        name: '3D WebGL & GSAP Motion',
        subtitle: 'Interactive 3D Three.js scenes paired with scrubbed GSAP ScrollTrigger storytelling',
        inr: 22000,
        usd: 275,
        mrpInr: 28000,
        mrpUsd: 350,
        days: 6,
        badge: '3D & MOTION',
        savings: 'Save ₹6,000 / $75',
        features: [
          'Three.js / WebGL Custom Shaders & Models',
          'GSAP ScrollTrigger Choreography',
          '60fps GPU-Light Mobile Optimization',
          'Interactive Cursor & Scroll Physics',
        ],
      },
    ],
  },
  {
    id: 'content-creation',
    category: 'Esports & Brand GFX',
    subtitle: 'High-CTR YouTube & esports thumbnails, vector logos, tournament banners, stream overlays, and full creator visual kits.',
    supportsExtraPages: false,
    extraPageRateInr: null,
    extraPageRateUsd: null,
    extraPageRate: null,
    packages: [
      {
        id: 'thumbnail-pack',
        tierKey: 'Thumbnail Bundle',
        name: 'Thumbnail Bundle',
        subtitle: '10 High-CTR custom thumbnails tailored to gaming, creator & tech audience psychology',
        inr: 8000,
        usd: 100,
        mrpInr: 12000,
        mrpUsd: 150,
        days: 3,
        badge: 'CREATOR',
        savings: 'Save ₹4,000 / $50',
        features: [
          '10 Custom YouTube / Gaming Thumbnails',
          'A/B Testing Title & Visual Variations',
          'Color Grading, Lighting & Retouching',
          'Source Files (PSD / Figma) Included',
        ],
      },
      {
        id: 'brand-assets',
        tierKey: 'Complete Asset Kit',
        name: 'Logo & Brand Kit',
        subtitle: 'Logos, 4:1 & 55:9 banners, tournament overlays, and social kits for a cohesive identity',
        inr: 12000,
        usd: 150,
        mrpInr: 15000,
        mrpUsd: 190,
        days: 5,
        badge: 'BRANDING',
        savings: 'Save ₹3,000 / $40',
        features: [
          'Vector Logo Design (Primary & Monogram)',
          'Channel Banners (4:1 / 55:9) & Social Kits',
          'Tournament Overlays & Waiting Screens',
          'Brand Guidelines (Colors & Typography)',
        ],
      },
      {
        id: 'creative-retainer',
        tierKey: 'Monthly Creative Retainer',
        name: 'Esports & Creator Retainer',
        subtitle: 'Dedicated monthly support: 20 Thumbnails, 10 Shorts/Motion clips & Tournament GFX',
        inr: 35000,
        usd: 435,
        mrpInr: 45000,
        mrpUsd: 560,
        days: 30,
        badge: 'PRO STUDIO',
        savings: 'Save ₹10,000 / $125',
        features: [
          'Priority Turnaround (24-48 hrs)',
          'Tournament Bracket & Roster Posters',
          'Unlimited Revisions on Monthly Assets',
          'Direct Discord / WhatsApp Creative Desk',
        ],
      },
    ],
  },
  {
    id: 'ai-automation',
    category: 'AI Assistants & Auto',
    subtitle: 'Custom AI companions like ROSA AI, smart RAG chatbots, Whisper voice pipelines, and autonomous n8n / MCP workflows.',
    supportsExtraPages: false,
    extraPageRateInr: null,
    extraPageRateUsd: null,
    extraPageRate: null,
    packages: [
      {
        id: 'ai-chatbot-concierge',
        tierKey: 'AI Web Concierge',
        name: 'Custom AI Web Chatbot',
        subtitle: 'Trained branded AI assistant widget for lead capture, FAQs, and WhatsApp handoff',
        inr: 15000,
        usd: 190,
        mrpInr: 20000,
        mrpUsd: 250,
        days: 4,
        badge: 'SMART BOT',
        savings: 'Save ₹5,000 / $60',
        features: [
          'Custom Knowledge-Base & Tone Tuning',
          'Interactive Floating Concierge UI',
          'Lead Qualification & WhatsApp Handoff',
          'Analytics & Prompt Guardrails',
        ],
      },
      {
        id: 'rosa-assistant',
        tierKey: 'ROSA AI Companion',
        name: 'ROSA-Style AI Companion',
        subtitle: 'Private local LLM + Whisper voice assistant engineered for zero cloud leakage',
        inr: 28000,
        usd: 350,
        mrpInr: 36000,
        mrpUsd: 450,
        days: 8,
        badge: 'FLAGSHIP AI',
        savings: 'Save ₹8,000 / $100',
        features: [
          'Quantized Local LLM (Zero API Per-Token Cost)',
          'Whisper Voice-to-Text & TTS Pipeline',
          'System Tool & Local File Context Hooks',
          'Full Source & Local Deployment Guide',
        ],
      },
      {
        id: 'workflow-automation',
        tierKey: 'n8n & MCP Automation',
        name: 'n8n & MCP Workflows',
        subtitle: 'End-to-end automated pipelines connecting CRM, WhatsApp, Docs, and AI agents',
        inr: 20000,
        usd: 250,
        mrpInr: 26000,
        mrpUsd: 325,
        days: 6,
        badge: 'AUTOMATION',
        savings: 'Save ₹6,000 / $75',
        features: [
          'Custom n8n / MCP Server Workflow Architecture',
          'Webhook, Email, Sheets & WhatsApp Sync',
          'AI Triage, Summarization & Auto-Replies',
          'Error Alerts & Self-Hosted Docker Setup',
        ],
      },
    ],
  },
  {
    id: 'combined',
    category: 'Combined Offers',
    subtitle: 'Complete digital transformation combining Web Engineering, Motion/3D, Esports/Brand GFX, and Custom AI Assistants.',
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
        badge: 'SAVE ₹11,000',
        savings: 'Save ₹11,000 / $135',
        features: [
          'Up to 5 Web Engineering Pages + 3D Hero',
          'Complete Vector Brand Identity & Logo Kit',
          'Integrated Payment Gateway & WhatsApp Sync',
          'Custom AI Concierge Widget',
          '6 Rounds of Revisions & Full Source Ownership',
        ],
      },
      {
        id: 'business-all-in',
        tierKey: 'Business All-In',
        name: 'Business All-In',
        subtitle: '10 pages with custom CMS, immersive 3D/motion, AI voice assistant & GFX suite',
        inr: 65000,
        usd: 810,
        mrpInr: 90000,
        mrpUsd: 1120,
        days: 14,
        badge: 'SAVE ₹25,000',
        savings: 'Save ₹25,000 / $310',
        features: [
          'Up to 10 Web Pages with Custom CMS Admin',
          'Immersive 3D WebGL Scene & GSAP Motion',
          'Complete Brand GFX & Social Media Suite',
          'Production AI Assistant (Voice + RAG)',
          '1-Year Priority Maintenance & Cloud Setup',
        ],
      },
      {
        id: 'enterprise-premium',
        tierKey: 'Enterprise Premium',
        name: 'Enterprise Premium',
        subtitle: 'Unlimited web architecture, bespoke shader world, local AI server & 24/7 support',
        inr: 95000,
        usd: 1190,
        mrpInr: 135000,
        mrpUsd: 1690,
        days: 25,
        badge: 'SAVE ₹40,000',
        savings: 'Save ₹40,000 / $500',
        features: [
          'Unlimited Custom Web Application Architecture',
          'Bespoke Shader Engine & Motion Pipeline',
          'Complete Enterprise Brand Book & GFX Media',
          'Dedicated Local AI Server & n8n/MCP APIs',
          '24/7 Senior Architect Support & Full IP Transfer',
        ],
      },
    ],
  },
];

const FALLBACK_ADDONS = [
  { id: 'addon-pages', name: 'Extra Architecture Pages', label: 'Extra Architecture Pages', description: 'Additional custom page design and architecture', inr: 3500, usd: 44, days: 1, applicableTo: 'web' },
  { id: 'addon-blog', name: 'Dynamic Blog Engine', label: 'Dynamic Blog Engine', description: 'Custom blog system with CMS publishing', inr: 8000, usd: 100, days: 2, applicableTo: 'web' },
  { id: 'addon-auth', name: 'User Auth & JWT Portal', label: 'User Auth & JWT Portal', description: 'Secure user registration, login, JWT session management', inr: 9000, usd: 115, days: 2, applicableTo: 'web' },
  { id: 'addon-analytics', name: 'Advanced Event Analytics', label: 'Advanced Event Analytics', description: 'Privacy-first event tracking dashboard and click heatmaps', inr: 7500, usd: 95, days: 1, applicableTo: 'all' },
  { id: 'addon-chatbot', name: 'AI Chatbot Integration', label: 'AI Chatbot Integration', description: 'Private AI assistant chatbot widget for interactive support', inr: 15000, usd: 190, days: 3, applicableTo: 'all' },
  { id: 'addon-3d', name: '3D & WebGL Shader Scene', label: '3D & WebGL Shader Scene', description: 'Custom Three.js 3D model interaction and shader effects', inr: 20000, usd: 250, days: 4, applicableTo: 'all' },
  { id: 'addon-gesture', name: 'Gesture & Touch Controls', label: 'Gesture & Touch Controls', description: 'Custom mobile touch gestures and interactive haptics', inr: 6000, usd: 75, days: 1, applicableTo: 'animation-motion' },
  { id: 'addon-video', name: 'Video Banner & Motion', label: 'Video Banner & Motion', description: 'Custom video hero header background with motion graphics', inr: 8000, usd: 100, days: 1, applicableTo: 'all' },
  { id: 'addon-payment', name: 'Multi-Gateway Payment Integration', label: 'Multi-Gateway Payment Integration', description: 'Integration of Razorpay, Stripe, PayPal, and UPI QR', inr: 6500, usd: 80, days: 1, applicableTo: 'web' },
  { id: 'addon-seo', name: 'Technical SEO & Schema Optimization', label: 'Technical SEO & Schema Optimization', description: 'Technical SEO audit, structured JSON-LD schema metadata, OpenGraph', inr: 7000, usd: 90, days: 2, applicableTo: 'web' },
  { id: 'addon-ads', name: 'Ad Pixel & Marketing Sync', label: 'Ad Pixel & Marketing Sync', description: 'Meta Pixel, Google Ads conversion tracking, event tags', inr: 5000, usd: 65, days: 1, applicableTo: 'all' },
  { id: 'addon-social', name: 'Social Media Suite', label: 'Social Media Suite', description: 'Live social feed embeds and dynamic share buttons', inr: 4500, usd: 55, days: 1, applicableTo: 'all' },
  { id: 'addon-multilang', name: 'Multi-Language i18n Suite', label: 'Multi-Language i18n Suite', description: 'Dual or multi-language toggle system with instant language switching', inr: 9500, usd: 120, days: 2, applicableTo: 'web' },
  { id: 'addon-domain', name: 'Domain & Infrastructure Setup', label: 'Domain & Infrastructure Setup', description: 'Cloud server setup, SSL certificates, DNS mapping, email routing', inr: 10000, usd: 125, days: 1, applicableTo: 'all' },
  { id: 'addon-care', name: '1-Year Concierge Care Plan', label: '1-Year Concierge Care Plan', description: '12 months of uptime monitoring, monthly security patch updates, backups', inr: 18000, usd: 220, days: 0, applicableTo: 'all' },
  { id: 'addon-express', name: 'Express Priority Rush Delivery', label: 'Express Priority Rush Delivery', description: 'Accelerate project delivery timeline by moving project to #1 priority', inr: 5000, usd: 65, days: -2, applicableTo: 'all' },
  { id: 'addon-copy', name: 'Conversion Copywriting', label: 'Conversion Copywriting', description: 'High-conversion headline, feature spec, and value proposition copywriting', inr: 9500, usd: 120, days: 2, applicableTo: 'web' },
];

const FAQS = [
  {
    q: 'Does pricing include Domain & Hosting?',
    a: 'Pricing covers website engineering, 3D WebGL scenes, motion/GFX assets, and AI integration. Domain and cloud server infrastructure subscriptions are billed directly via your preferred provider (Hostinger, Vercel, AWS).',
  },
  {
    q: 'What is the revision policy across package tiers?',
    a: 'Each tier includes structured revision rounds (3 to 6 rounds). Revisions cover layout adjustments, typography tuning, motion pacing, color grading, and micro-animation tweaks.',
  },
  {
    q: 'Who owns the final codebase, source PSDs & intellectual property?',
    a: 'You hold 100% full legal intellectual property ownership upon final invoice settlement. No recurring vendor lock-in fees or proprietary framework restrictions.',
  },
  {
    q: 'How is payment deposit structured?',
    a: '30%–50% upfront project initiation token, and remaining balance upon final sign-off before production server deployment and source file transfer.',
  },
];

export function ServicesAndBuilder({ profile }) {
  const {
    data,
    activeServiceCategory = 'web',
    setActiveServiceCategory,
    extraPages = 0,
    incrementExtraPages,
    decrementExtraPages,
    selectedPackage,
    setSelectedPackage,
    activeAddons = [],
    toggleAddon,
    currency = 'INR',
    setCurrency,
    setLiveQuote,
    setOrderPrefill,
    toggleOrderModal,
  } = usePortfolioStore();

  const sectionRef = useRef(null);
  const builderAnchorRef = useRef(null);
  const totalDisplayRef = useRef(null);
  const prevTotalRef = useRef(null);

  const [clientName, setClientName] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [sectionInView, setSectionInView] = useState(false);

  // Merge store services with complete FALLBACK_SERVICES so Web, Animation/Motion, GFX & AI are always present
  const services = useMemo(() => {
    const storeList = Array.isArray(data?.services) && data.services.length > 0 ? data.services : [];
    const byId = new Map();
    storeList.forEach((svc) => {
      if (svc?.id) byId.set(svc.id, svc);
    });
    // Ensure our curated 5 core tabs always keep their upgraded packages/labels
    FALLBACK_SERVICES.forEach((svc) => byId.set(svc.id, svc));

    const order = ['web', 'animation-motion', 'content-creation', 'ai-automation', 'combined'];
    const ordered = [];
    order.forEach((id) => {
      if (byId.has(id)) {
        ordered.push(byId.get(id));
        byId.delete(id);
      }
    });
    byId.forEach((val) => ordered.push(val));
    return ordered;
  }, [data?.services]);

  const addons = useMemo(() => {
    const raw = data?.addons;
    return Array.isArray(raw) && raw.length > 0 ? raw : FALLBACK_ADDONS;
  }, [data?.addons]);

  const currentCategory =
    services.find((s) => s.id === activeServiceCategory) || services[0] || FALLBACK_SERVICES[0];

  const basePkgIndex = useMemo(() => {
    const pkgs = currentCategory.packages || [];
    if (!selectedPackage) return 0;
    const key = selectedPackage.id || selectedPackage.tierKey || selectedPackage.name;
    const found = pkgs.findIndex((p) => (p.id || p.tierKey || p.name) === key);
    return found >= 0 ? found : 0;
  }, [currentCategory.packages, selectedPackage]);

  const basePkg =
    currentCategory.packages?.[basePkgIndex] ||
    currentCategory.packages?.[0] ||
    FALLBACK_SERVICES[0].packages[0];

  const supportsExtraPages =
    currentCategory.id === 'web' ||
    currentCategory.id === 'combined' ||
    currentCategory.supportsExtraPages === true;

  const extraPageRateInr = currentCategory.extraPageRateInr || currentCategory.extraPageRate?.inr || 3500;
  const extraPageRateUsd = currentCategory.extraPageRateUsd || currentCategory.extraPageRate?.usd || 44;

  const applicableAddons = useMemo(() => {
    return addons.filter((item) => {
      if (!item.applicableTo || item.applicableTo === 'all') return true;
      if (currentCategory.id === 'content-creation') {
        return item.id === 'addon-video' || item.id === 'addon-copy' || item.applicableTo === 'content-creation';
      }
      if (currentCategory.id === 'animation-motion') {
        return (
          item.id === 'addon-video' ||
          item.id === 'addon-3d' ||
          item.id === 'addon-gesture' ||
          item.applicableTo === 'animation-motion' ||
          item.applicableTo === 'specialisation'
        );
      }
      if (currentCategory.id === 'ai-automation') {
        return (
          item.id === 'addon-chatbot' ||
          item.id === 'addon-analytics' ||
          item.id === 'addon-auth' ||
          item.applicableTo === 'ai-automation' ||
          item.applicableTo === 'specialisation'
        );
      }
      if (currentCategory.id === 'combined') {
        return true;
      }
      return item.applicableTo === currentCategory.id;
    });
  }, [addons, currentCategory.id]);

  const basePriceInr = basePkg.inr || 0;
  const basePriceUsd = basePkg.usd || 0;
  const baseDays = basePkg.days || 4;

  const extraPagesCostInr = supportsExtraPages ? extraPages * extraPageRateInr : 0;
  const extraPagesCostUsd = supportsExtraPages ? extraPages * extraPageRateUsd : 0;

  const selectedAddonsList = useMemo(
    () => applicableAddons.filter((a) => activeAddons.includes(a.id)),
    [applicableAddons, activeAddons]
  );

  const totalAddonsInr = selectedAddonsList.reduce((sum, item) => sum + (item.inr || 0), 0);
  const totalAddonsUsd = selectedAddonsList.reduce((sum, item) => sum + (item.usd || 0), 0);
  const totalAddonsDays = selectedAddonsList.reduce((sum, item) => sum + (item.days || 0), 0);
  const pageDays = supportsExtraPages ? Math.ceil(extraPages * 0.5) : 0;

  const finalInr = basePriceInr + extraPagesCostInr + totalAddonsInr;
  const finalUsd = basePriceUsd + extraPagesCostUsd + totalAddonsUsd;
  const finalDays = Math.max(1, baseDays + totalAddonsDays + pageDays);

  // Sync live quote state into Zustand so ROSA AI & OrderBookingModal stay updated in real time
  useEffect(() => {
    setLiveQuote?.({
      categoryId: currentCategory.id,
      category: currentCategory.category || 'Web Systems',
      selectedTier: basePkg.name || basePkg.tierKey || 'Essential',
      planPriceINR: basePriceInr,
      planPriceUSD: basePriceUsd,
      extraPages: supportsExtraPages ? extraPages : 0,
      perPageRate: extraPageRateInr,
      perPageRateUSD: extraPageRateUsd,
      activeAddons: selectedAddonsList.map((a) => ({
        id: a.id,
        title: a.label || a.name,
        priceINR: a.inr || 0,
        priceUSD: a.usd || 0,
        days: a.days || 0,
      })),
      totalINR: finalInr,
      totalUSD: finalUsd,
      estimatedDays: finalDays,
    });
  }, [
    setLiveQuote,
    currentCategory.id,
    currentCategory.category,
    basePkg.name,
    basePkg.tierKey,
    basePriceInr,
    basePriceUsd,
    supportsExtraPages,
    extraPages,
    extraPageRateInr,
    extraPageRateUsd,
    selectedAddonsList,
    finalInr,
    finalUsd,
    finalDays,
  ]);

  const isUsd = currency === 'USD';
  const currSymbol = isUsd ? '$' : '₹';
  const activeTotal = isUsd ? finalUsd : finalInr;
  const hasEmailBackend = Boolean((import.meta.env.VITE_BOOKING_WEBHOOK_URL || '').trim());

  const syncedSplit = useMemo(() => {
    const inrSplit = computePaymentSplit(finalInr);
    if (!isUsd) {
      return inrSplit.code === '50/50'
        ? {
            label: inrSplit.label,
            stages: [
              { label: '50% Token', amount: inrSplit.tokenINR, primary: true },
              { label: '50% Delivery', amount: inrSplit.finalINR, primary: false },
            ],
          }
        : {
            label: inrSplit.label,
            stages: [
              { label: '30% Token', amount: inrSplit.tokenINR, primary: true },
              { label: '40% Midpoint', amount: inrSplit.midINR, primary: false },
              { label: '30% Delivery', amount: inrSplit.finalINR, primary: false },
            ],
          };
    }

    if (inrSplit.code === '50/50') {
      const token = Math.round(activeTotal * 0.5);
      const finalAmt = Math.max(0, activeTotal - token);
      return {
        label: inrSplit.label,
        stages: [
          { label: '50% Token', amount: token, primary: true },
          { label: '50% Delivery', amount: finalAmt, primary: false },
        ],
      };
    }

    const token = Math.round(activeTotal * 0.3);
    const mid = Math.round(activeTotal * 0.4);
    const finalAmt = Math.max(0, activeTotal - token - mid);
    return {
      label: inrSplit.label,
      stages: [
        { label: '30% Token', amount: token, primary: true },
        { label: '40% Midpoint', amount: mid, primary: false },
        { label: '30% Delivery', amount: finalAmt, primary: false },
      ],
    };
  }, [finalInr, activeTotal, isUsd]);

  const formatMoney = (inrVal, usdVal) => {
    if (isUsd) return `$${Number(usdVal || 0).toLocaleString('en-US')}`;
    return `₹${Number(inrVal || 0).toLocaleString('en-IN')}`;
  };

  const formatSingle = (val) =>
    `${currSymbol}${Number(val || 0).toLocaleString(isUsd ? 'en-US' : 'en-IN')}`;

  useEffect(() => {
    const el = totalDisplayRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || prevTotalRef.current === null) {
      prevTotalRef.current = activeTotal;
      el.textContent = formatSingle(activeTotal);
      return;
    }

    const counter = { val: prevTotalRef.current };
    const target = activeTotal;
    prevTotalRef.current = target;

    const tween = gsap.to(counter, {
      val: target,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        if (el) {
          el.textContent = formatSingle(Math.round(counter.val));
        }
      },
      onComplete: () => {
        if (el) {
          el.textContent = formatSingle(target);
        }
      },
    });

    return () => tween.kill();
  }, [activeTotal, isUsd]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { threshold: 0.04 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const animateGroup = (selector, triggerEl, stagger = 0.08) => {
        const els = section.querySelectorAll(selector);
        if (!els || els.length === 0) return;
        gsap.fromTo(
          els,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: triggerEl || els[0],
              start: 'top 88%',
              once: true,
            },
          }
        );
      };

      animateGroup('.ed-svc-card', section.querySelector('.ed-svc-grid'), 0.09);
      animateGroup('.ed-tier-card', section.querySelector('.ed-tiers-grid'), 0.08);
      animateGroup('.ed-addon-tile', section.querySelector('.ed-addons-grid'), 0.03);
    }, section);

    return () => ctx.revert();
  }, [currentCategory.id]);

  const handleCategorySwitch = (catId, pkgId = null) => {
    setActiveServiceCategory(catId);
    const targetCat = services.find((s) => s.id === catId);
    if (targetCat?.packages?.length) {
      const targetPkg = pkgId
        ? targetCat.packages.find((p) => p.id === pkgId) || targetCat.packages[0]
        : targetCat.packages[0];
      setSelectedPackage(targetPkg);
    }
  };

  const handleServiceCardSelect = (svc) => {
    handleCategorySwitch(svc.targetCategory, svc.targetPkgId);
    const target = builderAnchorRef.current;
    if (!target) return;
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(target, { offset: -90, duration: 0.9 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleWhatsAppSend = (customServiceLabel = null) => {
    const rawWhatsApp = profile?.contact?.whatsapp || data?.profile?.contact?.whatsapp || '918700105930';
    const sanitizedWhatsApp = String(rawWhatsApp).replace(/\D/g, '') || '918700105930';

    if (customServiceLabel) {
      const directMsg = `Hi Roshan! I'd like to inquire about "${customServiceLabel}" from your portfolio. Please share your availability.`;
      window.open(`https://wa.me/${sanitizedWhatsApp}?text=${encodeURIComponent(directMsg)}`, '_blank', 'noopener,noreferrer');
      return;
    }

    const formatted = formatOrderSummary(
      {
        category: currentCategory.category || 'Web Systems',
        selectedTier: basePkg.name || basePkg.tierKey || 'Essential',
        planPriceINR: basePriceInr,
        extraPages: supportsExtraPages ? extraPages : 0,
        perPageRate: extraPageRateInr,
        activeAddons: selectedAddonsList.map((a) => ({
          id: a.id,
          title: a.label || a.name,
          priceINR: a.inr || 0,
        })),
        totalINR: finalInr,
        totalUSD: finalUsd,
        estimatedDays: finalDays,
      },
      {
        clientName: clientName.trim(),
        whatsappNumber: sanitizedWhatsApp,
      }
    );

    window.open(formatted.whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleOpenOrderModal = () => {
    setOrderPrefill?.({
      stamp: Date.now(),
      clientName: clientName.trim(),
      source: 'Services Builder',
    });
    toggleOrderModal(true);
  };

  return (
    <section
      id="ed-services"
      ref={sectionRef}
      className="ed-services-band pb-24 md:pb-20"
      aria-label="Services and live project bill calculator"
    >
      <span id="services" className="sr-only" aria-hidden="true" />
      <span id="pricing" className="sr-only" aria-hidden="true" />

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
        {/* =================================================================
            PART 1: 4 CORE PILLARS SHOWCASE (Web, Animation/Motion, GFX, AI)
           ================================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="max-w-3xl">
            <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[var(--ed-ice)]/85 mb-3 inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent)]" />
              05 / Services Atelier &amp; Customizer
            </p>
            <h2 className="ed-serif text-[clamp(2.1rem,4.6vw,3.8rem)] leading-[1.06] tracking-[-0.02em] text-white">
              Web, Motion, GFX &amp; AI —{' '}
              <em className="italic font-bold ed-accent-text">transparent pricing.</em>
            </h2>
          </div>

          <p className="text-sm sm:text-[15px] text-[var(--ed-ice-soft)]/75 max-w-md leading-relaxed">
            From custom CMS web architecture and motion/video edits to esports GFX and private AI companions — configure your build below and get a live estimate with zero agency bloat.
          </p>
        </div>

        {/* 4 Vibrant Tilt-Hover Service Pillar Cards */}
        <div className="ed-svc-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-14 md:mb-16">
          {EDITORIAL_SERVICES_CARDS.map((svc) => {
            const Icon = svc.icon;
            return (
              <article
                key={svc.id}
                {...spotlightTiltProps(4.5)}
                className={`ed-svc-card ed-glass-card ed-spotlight-card ${svc.accentClass} rounded-3xl p-6 flex flex-col justify-between min-w-0 relative overflow-hidden group`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="ed-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ed-ice)]/85">
                      {svc.index}
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-[var(--ed-accent)] flex items-center justify-center shrink-0 group-hover:bg-[var(--ed-accent)] group-hover:text-[var(--ed-navy)] transition-all duration-300 group-hover:scale-110">
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                  </div>

                  <h3 className="ed-serif text-xl sm:text-2xl text-white leading-snug">
                    {svc.title}
                  </h3>

                  <p className="mt-2.5 text-[13px] text-[var(--ed-ice-soft)]/74 leading-relaxed">
                    {svc.desc}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {svc.tags.map((tag) => (
                      <span
                        key={tag}
                        className="ed-mono text-[10px] px-2.5 py-0.5 rounded-full bg-black/30 border border-white/14 text-[var(--ed-ice)]/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/12 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleServiceCardSelect(svc)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ed-accent)] hover:text-white bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Configure &amp; Price</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsAppSend(svc.title)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/22 bg-white/8 hover:bg-[var(--ed-ice-soft)] hover:text-[var(--ed-navy)] px-3 py-1.5 ed-mono text-[10px] uppercase tracking-wider text-[var(--ed-ice-soft)] transition-colors cursor-pointer"
                  >
                    <span>Inquire</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* =================================================================
            PART 2: LIVE BILL CALCULATOR & INTERACTIVE 3D CORE
           ================================================================= */}
        <div ref={builderAnchorRef} id="ed-builder-controls" className="pt-4">
          {/* Category Tabs + Currency Toggle */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 pb-6 border-b border-white/12">
            <div className="flex flex-wrap gap-2.5 min-w-0" role="tablist" aria-label="Service categories">
              {services.map((cat) => {
                const isActive = currentCategory.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategorySwitch(cat.id)}
                    className={`ed-builder-tab px-4 py-2.5 rounded-full border ed-mono text-[11px] uppercase tracking-[0.12em] transition-all cursor-pointer inline-flex items-center gap-2 min-h-[44px] ${
                      isActive ? 'is-active font-bold' : ''
                    }`}
                  >
                    {cat.id === 'web' && <Globe className="w-3.5 h-3.5" />}
                    {cat.id === 'animation-motion' && <Film className="w-3.5 h-3.5" />}
                    {cat.id === 'content-creation' && <Palette className="w-3.5 h-3.5" />}
                    {cat.id === 'ai-automation' && <Bot className="w-3.5 h-3.5" />}
                    {cat.id === 'specialisation' && <Cpu className="w-3.5 h-3.5" />}
                    {cat.id === 'combined' && <Layers className="w-3.5 h-3.5" />}
                    <span>{cat.category}</span>
                  </button>
                );
              })}
            </div>

            {/* Currency Toggle */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/45 border border-white/20 p-1.5 self-start lg:self-auto shrink-0">
              <span className="ed-mono text-[10px] uppercase tracking-wider text-[var(--ed-ice)]/75 pl-2.5 pr-1">
                Currency
              </span>
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`ed-currency-btn px-3.5 py-1.5 rounded-full ed-mono text-[11px] font-bold transition-all cursor-pointer border-0 ${
                  !isUsd ? 'is-active shadow-md' : 'opacity-70 hover:opacity-100'
                }`}
              >
                INR (₹)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`ed-currency-btn px-3.5 py-1.5 rounded-full ed-mono text-[11px] font-bold transition-all cursor-pointer border-0 ${
                  isUsd ? 'is-active shadow-md' : 'opacity-70 hover:opacity-100'
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>

          {/* Category Subtitle Note */}
          {currentCategory.subtitle && (
            <div className="mb-8 rounded-2xl border border-white/16 bg-[var(--ed-navy-soft)]/65 px-4 py-3.5 flex items-start sm:items-center gap-3 text-xs font-mono text-[var(--ed-ice)]">
              <ShieldAlert className="w-4 h-4 text-[var(--ed-accent)] shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-relaxed">{currentCategory.subtitle}</span>
            </div>
          )}

          {/* Main 12-Col Builder Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-8 space-y-10 min-w-0">
              {/* Step 01: Foundation Tier Cards */}
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <h3 className="ed-serif text-2xl sm:text-3xl text-[var(--ed-ice-soft)] flex items-center gap-2.5">
                    <span className="ed-mono text-xs text-[var(--ed-accent)] px-2.5 py-1 rounded-full bg-white/10 border border-white/20">
                      01
                    </span>
                    <span>Select Foundation Tier</span>
                  </h3>
                </div>

                <div
                  className={`ed-tiers-grid grid grid-cols-1 ${
                    (currentCategory.packages?.length || 0) >= 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'
                  } gap-5`}
                >
                  {currentCategory.packages?.map((pkg) => {
                    const pkgKey = pkg.id || pkg.tierKey || pkg.name;
                    const isSelected = (basePkg.id || basePkg.tierKey || basePkg.name) === pkgKey;
                    const pkgInr = pkg.inr || 0;
                    const pkgUsd = pkg.usd || 0;
                    const mrpInr = pkg.mrpInr || pkg.mrp_inr;
                    const mrpUsd = pkg.mrpUsd || pkg.mrp_usd;

                    return (
                      <div
                        key={pkgKey}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedPackage(pkg)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPackage(pkg);
                          }
                        }}
                        {...spotlightTiltProps(3.5)}
                        className={`ed-tier-card ed-spotlight-card relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer text-left min-w-0 ${
                          isSelected ? 'is-selected' : 'is-idle'
                        }`}
                      >
                        {pkg.badge && (
                          <span
                            className={`ed-tier-badge absolute -top-3 right-4 px-3 py-1 rounded-full text-[9.5px] font-mono font-bold uppercase tracking-wider border shadow-md ${
                              isSelected ? 'is-selected' : ''
                            }`}
                          >
                            {pkg.badge}
                          </span>
                        )}

                        <div className="space-y-4">
                          <div className="pt-1">
                            <h4 className="ed-serif text-xl sm:text-2xl text-[var(--ed-ice-soft)] leading-tight">
                              {pkg.name || pkg.tierKey}
                            </h4>
                            {pkg.subtitle && (
                              <p className="text-xs text-[var(--ed-ice-soft)]/70 mt-1.5 leading-relaxed">
                                {pkg.subtitle}
                              </p>
                            )}
                          </div>

                          {/* Price + MRP + Savings */}
                          <div className="space-y-1 font-mono">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span className="text-2xl sm:text-[1.75rem] font-extrabold text-[var(--ed-accent)]">
                                {formatMoney(pkgInr, pkgUsd)}
                              </span>
                              {!isUsd && mrpInr && (
                                <span className="text-xs text-[var(--ed-ice-soft)]/45 line-through">
                                  ₹{mrpInr.toLocaleString('en-IN')}
                                </span>
                              )}
                              {isUsd && mrpUsd && (
                                <span className="text-xs text-[var(--ed-ice-soft)]/45 line-through">
                                  ${mrpUsd.toLocaleString('en-US')}
                                </span>
                              )}
                            </div>
                            {pkg.savings && (
                              <div className="text-[11px] font-mono text-[#6EE7B7] font-semibold">
                                {pkg.savings}
                              </div>
                            )}
                          </div>

                          {/* ETA */}
                          <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[var(--ed-ice-soft)]/85 bg-black/35 py-1.5 px-3 rounded-full border border-white/14">
                            <Clock className="w-3.5 h-3.5 text-[var(--ed-accent)]" />
                            <span>ETA: {pkg.days} Days</span>
                          </div>

                          {/* Features */}
                          <div className="space-y-2 pt-3 border-t border-white/12">
                            {pkg.features?.map((feat, fIdx) => (
                              <div key={fIdx} className="flex items-start gap-2 text-xs text-[var(--ed-ice-soft)]/84 leading-snug">
                                <Check className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-5 mt-5 border-t border-white/12">
                          <div
                            className={`ed-tier-cta w-full py-2.5 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider text-center transition-all border ${
                              isSelected ? 'is-selected' : ''
                            }`}
                          >
                            {isSelected ? 'Selected Tier' : 'Select Tier'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 02: Extra Architecture Pages Stepper */}
              {supportsExtraPages && (
                <div className="ed-glass-card rounded-3xl p-6 sm:p-7 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="ed-mono text-xs text-[var(--ed-accent)] px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20">
                          02
                        </span>
                        <h4 className="ed-serif text-xl sm:text-2xl text-[var(--ed-ice-soft)]">
                          Extra Architecture Pages
                        </h4>
                      </div>
                      <p className="text-xs sm:text-[13px] text-[var(--ed-ice-soft)]/70">
                        Add custom pages (About, Services, Case Study, Contact, SOP). Rate:{' '}
                        <span className="ed-mono font-bold text-[var(--ed-accent)]">
                          {formatMoney(extraPageRateInr, extraPageRateUsd)} / page
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-4 bg-black/45 p-2 rounded-full border border-white/20 w-fit">
                      <button
                        type="button"
                        onClick={decrementExtraPages}
                        disabled={extraPages <= 0}
                        aria-label="Decrease extra pages"
                        className="w-10 h-10 rounded-full bg-[var(--ed-navy-soft)] hover:bg-white/15 disabled:opacity-35 text-[var(--ed-ice-soft)] flex items-center justify-center border border-white/18 transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="w-10 text-center text-xl font-extrabold ed-mono text-[var(--ed-accent)] tabular-nums">
                        {extraPages}
                      </span>

                      <button
                        type="button"
                        onClick={incrementExtraPages}
                        aria-label="Increase extra pages"
                        className="w-10 h-10 rounded-full bg-[var(--ed-navy-soft)] hover:bg-white/15 text-[var(--ed-ice-soft)] flex items-center justify-center border border-white/18 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {extraPages > 0 && (
                    <div className="mt-4 pt-3.5 border-t border-white/12 flex items-center justify-between text-xs ed-mono text-[var(--ed-accent)]">
                      <span>Extra Pages Subtotal ({extraPages} × {formatMoney(extraPageRateInr, extraPageRateUsd)})</span>
                      <span className="font-bold text-sm">+{formatMoney(extraPagesCostInr, extraPagesCostUsd)}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Step 03: Interactive 3D Core + Add-on Chips Engine */}
              <div className="ed-glass-card rounded-3xl p-6 sm:p-8 space-y-6 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/12 pb-4">
                  <div>
                    <span className="ed-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ed-ice)]/80 block mb-1">
                      {supportsExtraPages ? '03' : '02'} / Architecture Modules &amp; 3D Core
                    </span>
                    <h3 className="ed-serif text-xl sm:text-2xl text-[var(--ed-ice-soft)]">
                      Customize Add-ons ({applicableAddons.length} Options)
                    </h3>
                  </div>
                  <div className="ed-mono text-xs text-[var(--ed-ice-soft)]/75">
                    Selected:{' '}
                    <span className="font-bold text-[var(--ed-accent)]">
                      {selectedAddonsList.length} Active
                    </span>
                  </div>
                </div>

                {/* Real Three.js 3D Interactive Core */}
                <PricingCoreCanvas
                  variant="editorial"
                  addonCount={selectedAddonsList.length}
                  tierIndex={basePkgIndex}
                  tierLabel={basePkg.name || basePkg.tierKey}
                />

                {/* Toggleable Add-on Tiles */}
                <div className="ed-addons-grid grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {applicableAddons.map((item) => {
                    const isChecked = activeAddons.includes(item.id);
                    const priceStr = formatMoney(item.inr, item.usd);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleAddon(item.id)}
                        aria-pressed={isChecked}
                        className={`ed-addon-tile p-4 rounded-2xl flex items-start justify-between gap-3 text-left transition-all duration-250 cursor-pointer min-w-0 border ${
                          isChecked ? 'is-checked' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`ed-addon-check w-5 h-5 rounded-md mt-0.5 flex items-center justify-center shrink-0 border transition-colors ${
                              isChecked ? 'is-checked' : ''
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>

                          <div className="space-y-1 min-w-0">
                            <span className="text-xs font-mono font-bold block text-[var(--ed-ice-soft)] leading-snug">
                              {item.label || item.name}
                            </span>
                            {item.description && (
                              <p className="text-[11px] text-[var(--ed-ice-soft)]/64 line-clamp-2 leading-snug">
                                {item.description}
                              </p>
                            )}
                            {item.days !== undefined && item.days !== 0 && (
                              <span className="text-[10px] font-mono text-[#6EE7B7] block">
                                ETA: {item.days > 0 ? `+${item.days}d` : `${item.days}d`}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="text-xs font-mono font-bold text-[var(--ed-accent)] shrink-0">
                          +{priceStr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: LIVE ESTIMATE SUMMARY */}
            <div className="lg:col-span-4 lg:sticky lg:top-28 lg:mb-14 min-w-0">
              <div className="ed-summary-card rounded-3xl p-6 sm:p-7 space-y-5 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                  <span className="ed-mono text-[11px] uppercase tracking-[0.2em] font-bold text-[var(--ed-accent)]">
                    LIVE ESTIMATE SUMMARY
                  </span>
                  <span className="ed-mono text-[10px] text-[var(--ed-ice-soft)]/55">
                    {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                {/* Breakdown Rows */}
                <div className="space-y-2.5 ed-mono text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--ed-ice-soft)]/60">Category</span>
                    <span className="font-bold text-[var(--ed-ice-soft)] text-right truncate">{currentCategory.category}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--ed-ice-soft)]/60">Selected Tier</span>
                    <span className="font-bold text-[var(--ed-accent)] text-right">
                      {basePkg.name || basePkg.tierKey} ({formatMoney(basePriceInr, basePriceUsd)})
                    </span>
                  </div>

                  {supportsExtraPages && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--ed-ice-soft)]/60">Extra Pages ({extraPages})</span>
                      <span className="font-bold text-[var(--ed-ice-soft)]">
                        +{formatMoney(extraPagesCostInr, extraPagesCostUsd)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--ed-ice-soft)]/60">Active Add-ons ({selectedAddonsList.length})</span>
                    <span className="font-bold text-[var(--ed-accent)]">
                      +{formatMoney(totalAddonsInr, totalAddonsUsd)}
                    </span>
                  </div>

                  {selectedAddonsList.length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {selectedAddonsList.map((a) => (
                        <div key={a.id} className="flex items-start justify-between gap-2 text-[11px] text-[var(--ed-ice-soft)]/75">
                          <span className="whitespace-normal break-words leading-snug">• {a.label || a.name}</span>
                          <span className="text-[var(--ed-accent)] font-semibold shrink-0">
                            +{formatMoney(a.inr, a.usd)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Animated Live Total + Synced Payment Split Breakdown */}
                <div className="pt-4 border-t border-white/14 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ed-ice-soft)]/60">
                      Estimated Total
                    </span>
                    <span
                      ref={totalDisplayRef}
                      className="ed-serif text-3xl sm:text-4xl font-bold text-[var(--ed-accent)] tracking-tight tabular-nums"
                    >
                      {formatSingle(activeTotal)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="ed-mono text-[9.5px] uppercase tracking-wider text-[var(--ed-ice)]/75">
                      {syncedSplit.label}
                    </div>
                    <div
                      className={`grid gap-2 ${
                        syncedSplit.stages.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      {syncedSplit.stages.map((st) => (
                        <div
                          key={st.label}
                          className={
                            st.primary
                              ? 'rounded-xl bg-white/8 border border-white/16 px-2.5 py-2'
                              : 'rounded-xl bg-black/35 border border-white/12 px-2.5 py-2'
                          }
                        >
                          <div
                            className={`ed-mono text-[9px] uppercase tracking-wider ${
                              st.primary
                                ? 'text-[var(--ed-ice)]/85'
                                : 'text-[var(--ed-ice-soft)]/60'
                            }`}
                          >
                            {st.label}
                          </div>
                          <div
                            className={`ed-mono text-xs sm:text-sm font-bold mt-0.5 tabular-nums ${
                              st.primary
                                ? 'text-[var(--ed-ice-soft)]'
                                : 'text-[var(--ed-ice-soft)]/85'
                            }`}
                          >
                            {formatSingle(st.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs ed-mono text-[#6EE7B7]">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>Estimated Delivery: {finalDays} Day{finalDays === 1 ? '' : 's'}</span>
                  </div>
                </div>

                {/* Optional Client Name */}
                <div>
                  <label htmlFor="ed-client-name" className="sr-only">
                    Your Name (Optional)
                  </label>
                  <input
                    id="ed-client-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your Name / Brand (Optional)"
                    className="w-full rounded-xl bg-black/45 border border-white/20 px-3.5 py-2.5 text-xs ed-mono text-[var(--ed-ice-soft)] placeholder-white/40 focus:outline-none focus:border-[var(--ed-accent)]"
                  />
                </div>

                {/* Primary Order Action */}
                <div className="space-y-2.5 pb-1">
                  <button
                    type="button"
                    onClick={handleOpenOrderModal}
                    {...magneticButtonProps(5)}
                    className="ed-summary-send-btn ed-magnetic-btn ed-cta-shimmer w-full min-h-[48px] py-3.5 px-5 rounded-full font-mono text-xs font-extrabold uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-all cursor-pointer border-0 active:scale-[0.97]"
                  >
                    {hasEmailBackend ? <Send className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                    <span>{hasEmailBackend ? 'Send Order (WhatsApp + Email)' : 'Send Order on WhatsApp'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsAppSend(null)}
                    className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-[var(--ed-ice-soft)] font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#6EE7B7]" />
                    <span>Quick Chat on WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================
            PART 3: INFRASTRUCTURE & SERVICE FAQ ACCORDION
           ================================================================= */}
        <div className="mt-16 md:mt-20 max-w-4xl mx-auto space-y-4">
          <div className="flex items-center gap-2.5 mb-4">
            <HelpCircle className="w-5 h-5 text-[var(--ed-accent)]" />
            <h3 className="ed-serif text-2xl sm:text-3xl text-[var(--ed-ice-soft)]">
              Infrastructure &amp; Service FAQ
            </h3>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const open = expandedFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[var(--ed-navy-soft)]/65 border border-white/16 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[var(--ed-ice-soft)] hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--ed-accent)] shrink-0 transition-transform duration-200 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-[13px] text-[var(--ed-ice-soft)]/75 leading-relaxed border-t border-white/10">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY ESTIMATE BAR (< 768px) — Leaves right-[78px] open so ROSA AI circular button (bottom-4 right-4) never overlaps */}
      <div
        className={`fixed bottom-4 left-3 right-[78px] z-[9985] md:hidden transition-all duration-300 ${
          sectionInView ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-8 opacity-0 pointer-events-none'
        }`}
        aria-hidden={!sectionInView}
      >
        <div className="rounded-2xl border border-white/25 bg-[var(--ed-navy)]/95 backdrop-blur-xl px-3.5 py-2.5 shadow-[0_14px_38px_rgba(3,6,15,0.82)] flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="ed-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ed-ice)]/80 truncate">
              {basePkg.name || basePkg.tierKey} · {finalDays}d ETA
            </div>
            <div className="ed-mono text-base font-extrabold text-white leading-tight tabular-nums">
              {formatSingle(activeTotal)}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenOrderModal}
            className="ed-summary-send-btn shrink-0 min-h-[40px] px-3.5 py-2 rounded-xl ed-mono text-[10.5px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-md cursor-pointer border-0"
          >
            {hasEmailBackend ? <Send className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" />}
            <span>{hasEmailBackend ? 'Send Order' : 'Order WhatsApp'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default ServicesAndBuilder;
