// =============================================
// ALL SITE DATA — sourced from Ignite Node portfolio
// =============================================

// Ordered: Blue Heaven → Bhandari → Academia → rest
export const projectsData = [
  {
    id: 1,
    title: "Blue Heaven Camp",
    status: "PRODUCTION",
    tag: "PHP / MySQL / JS",
    tech: ["PHP", "MySQL", "JavaScript", "Fetch API"],
    desc: "High-performance custom CMS for a luxury riverside camping resort with real-time booking pipeline.",
    challenge: "Client needed a premium, fast-loading storefront for luxury tents with a direct WhatsApp booking pipeline.",
    solution: "Built highly optimized static site with dynamic component loader via Fetch API and custom PHP CMS.",
    result: "Sub-2s load times, direct WhatsApp booking conversions, SEO-optimized for holiday search traffic.",
    features: ["Dynamic Include Architecture", "Custom Lightbox Gallery", "WhatsApp Booking Pipeline", "SEO Optimized"],
    link: "https://blueheavencamps.in/",
    github: null,
    img: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
    color: "#00d4ff",
    featured: true
  },
  {
    id: 2,
    title: "Bhandari Adventure",
    status: "ENTERPRISE",
    tag: "PHP / JS / CMS",
    tech: ["PHP", "JavaScript", "CSS3", "MySQL"],
    desc: "Full-stack tourism CMS handling peak-season real-time bookings, a dynamic gallery, and SEO landings.",
    challenge: "Client needed a scalable backend capable of handling seasonal traffic spikes and media-heavy gallery.",
    solution: "Custom PHP CMS with image compression pipeline, booking system, and WhatsApp routing.",
    result: "Handles 10x peak traffic spikes, bookings increased by 40%, gallery serves 200+ compressed images.",
    features: ["Custom Booking System", "Dynamic Media Gallery", "SEO Architecture", "Mobile-First Design"],
    link: "http://bhandariadventure.com/",
    github: null,
    img: "https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?auto=format&fit=crop&w=800&q=80",
    color: "#ff006e",
    featured: true
  },
  {
    id: 3,
    title: "Academia",
    status: "ARCHIVE",
    tag: "Algorithms / Data Structures",
    tech: ["Algorithms", "Data Structures", "C++", "Java"],
    desc: "Repository of academic coursework, algorithm implementations, and core CS concepts.",
    challenge: "Organizing years of academic projects into a single accessible and well-documented resource.",
    solution: "Centralized GitHub repository serving as a knowledge base for core data structures and algorithms.",
    result: "Public reference used by peers; clean documentation and working examples for all major algorithms.",
    features: ["Algorithm Implementations", "Core Data Structures", "Clean Code Documentation", "Academic Reference"],
    link: "https://roshan-panday.github.io/Academia/",
    github: "https://github.com/Roshan-Panday/Academia",
    img: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80",
    color: "#7b00ff",
    featured: true
  },
  {
    id: 4,
    title: "Project ROSA",
    status: "PROTOTYPE",
    tag: "Python / PyTorch / LLM",
    tech: ["Python", "PyTorch", "Whisper", "LLM"],
    desc: "Context-Aware offline AI Avatar running on local RTX 3070 Ti for absolute privacy and zero latency.",
    challenge: "Cloud AI compromises privacy and requires constant internet. Consumer hardware potential was untapped.",
    solution: "Runs on local RTX 3070 Ti using quantized LLMs. Zero network packets. Full voice-to-text via Whisper.",
    result: "Sub-50ms response latency, 100% offline, voice-controlled with full system API access.",
    features: ["Local LLM Inference (Llama 2)", "Voice-to-Text (Whisper)", "System Control API", "Zero-Latency Response"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80",
    color: "#00d4ff"
  },
  {
    id: 5,
    title: "Android Streamer",
    status: "TOOLKIT",
    tag: "C++ / ADB / FFmpeg",
    tech: ["C++", "ADB", "FFmpeg", "Low Latency"],
    desc: "Low-latency screen mirroring tool bypassing standard Android protocols by tapping raw ADB.",
    challenge: "Standard mirroring solutions suffer 200ms+ latency — unusable for gaming and real-time apps.",
    solution: "Bypassed casting protocols. Tapped directly into Android Debug Bridge raw frame buffer via FFmpeg.",
    result: "Sub-50ms latency achieved, fully open source toolkit for power users and developers.",
    features: ["Zero-Lag Frame Buffer Access", "Low-Resource C++ Client", "Keymapping Support", "Sub-50ms Latency"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    color: "#ff006e"
  },
  {
    id: 6,
    title: "@tigml Analytics",
    status: "ACTIVE",
    tag: "Data Science / Excel",
    tech: ["Data Science", "Excel", "Analytics"],
    desc: "Data-driven content growth framework for a 50k+ MOBA channel — predicting meta-shifts.",
    challenge: "The MOBA content market is saturated. Needed a way to predict virality before trends peak.",
    solution: "Built data analysis framework using Excel to identify win-rates and drive high-CTR content timing.",
    result: "50k+ subscribers, CTR consistently above platform average, viral timing predictions validated.",
    features: ["Meta-Data Trend Analysis", "Algorithmic Content Timing", "Win-Rate Heatmaps", "CTR Optimization"],
    link: "https://youtube.com/@tigml",
    github: null,
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    color: "#7b00ff"
  },
  {
    id: 7,
    title: "MH_2D Engine",
    status: "LEGACY",
    tag: "Java / Physics / OOP",
    tech: ["Java", "Physics Engine", "OOP"],
    desc: "Custom 2D Action RPG game engine built from scratch in Java — handling collision detection.",
    challenge: "Wanted to deeply understand game physics without relying on Unity or Godot abstractions.",
    solution: "Wrote custom Java engine handling collision, sprite rendering, and complex multi-phase boss AI state machine.",
    result: "Fully functional RPG engine with 60fps render loop, boss AI, and sprite management.",
    features: ["Custom Collision Physics", "State-Machine Boss AI", "Sprite Asset Manager", "60fps Render Loop"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
    color: "#00d4ff"
  },
  {
    id: 8,
    title: "Secure Vault",
    status: "V2.4",
    tag: "C++ / Crypto / Pointers",
    tech: ["C++", "Cryptography", "Pointers"],
    desc: "Terminal-based transaction management system with raw file encryption for secure banking data.",
    challenge: "Banking backends require absolute memory safety and data integrity without bloated frameworks.",
    solution: "C++ application using raw pointers for speed and AES-style encryption for secure transaction logs.",
    result: "Zero memory leaks (Valgrind-verified), AES encryption on all transaction files, passes audit trail.",
    features: ["Encrypted Transaction Logs", "Memory Safety (Raw Pointers)", "User Authentication", "Audit Trail"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1510511459019-5efa370248a7?auto=format&fit=crop&w=800&q=80",
    color: "#ff006e"
  },
  {
    id: 9,
    title: "ShopEasy E-Commerce",
    status: "PRODUCTION",
    tag: "PHP / MySQL / UPI",
    tech: ["PHP", "MySQL", "Razorpay"],
    desc: "Full-featured e-commerce store for a local fashion brand with UPI/card payment integration.",
    challenge: "Client needed a self-managed shop with inventory, orders, and customer data — no monthly Shopify fees.",
    solution: "Custom PHP storefront with product DB, cart logic, Razorpay integration, and admin dashboard.",
    result: "One-time cost vs recurring SaaS fees, full data ownership, UPI payments live with zero commission.",
    features: ["Product Inventory System", "Razorpay UPI/Card Gateway", "Order Management Panel", "WhatsApp Order Alerts"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80",
    color: "#7b00ff"
  },
  {
    id: 10,
    title: "PropertyVista",
    status: "PRODUCTION",
    tag: "PHP / Leaflet.js / CMS",
    tech: ["PHP", "Leaflet.js", "MySQL"],
    desc: "Real estate listing platform with interactive map-based property explorer and lead pipeline.",
    challenge: "Static real estate sites lose leads. Needed a map-first UX with live filtering by price, BHK, and area.",
    solution: "PHP CMS with Leaflet.js map integration. Properties load dynamically by filter via AJAX endpoints.",
    result: "3x lead capture improvement, agents manage listings independently, map explorer drives engagement.",
    features: ["Interactive Property Map", "Price & BHK Filter", "Lead Capture Forms", "SEO-Optimized Listings"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    color: "#00d4ff"
  },
  {
    id: 11,
    title: "EventPulse",
    status: "BETA",
    tag: "PHP / JWT / QR",
    tech: ["PHP", "JWT Auth", "QR Codes"],
    desc: "End-to-end event ticketing system with QR-based gate check-in, seat mapping, and admin portal.",
    challenge: "Local event organizers relied on manual entry and cash — losses from fake tickets were critical.",
    solution: "PHP platform with JWT-secured QR tickets, organizer dashboard, and a mobile gate-check scanner page.",
    result: "Zero fake ticket incidents in pilot, gate check-in time reduced from 3min to 8sec per attendee.",
    features: ["QR-Based Gate Check-in", "Seat Map & Tier Pricing", "Organizer Dashboard", "Real-Time Attendance"],
    link: null,
    github: "https://github.com/Roshan-Panday",
    img: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
    color: "#ff006e"
  },
  {
    id: 12,
    title: "Roshan Panday Portfolio & Systems",
    status: "ACTIVE",
    tag: "Three.js / GSAP / PHP",
    tech: ["Three.js", "GSAP", "PHP"],
    desc: "The agency's own digital storefront — built with WebGL distortion, GSAP gallery, and Aura AI.",
    challenge: "An agency site must demonstrate every capability it sells. This site doubles as a live product demo.",
    solution: "Built with Three.js ambient particles, GSAP ScrollTrigger gallery, cinematic boot, and inline CMS admin.",
    result: "Live showcase of every service offered — the site itself is the proof of craft.",
    features: ["WebGL Liquid Distortion", "GSAP Horizontal Gallery", "Aura AI Concierge", "Hidden CMS Admin Mode"],
    link: "#",
    github: null,
    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
    color: "#7b00ff"
  }
];

export const servicesData = [
  {
    id: 1,
    icon: "fa-code",
    title: "Web Development",
    desc: "Custom PHP/MERN architectures — from lightning-fast landing pages to complex CMS platforms.",
    color: "#00d4ff",
    glowColor: "rgba(0, 212, 255, 0.3)",
    tags: ["PHP", "MySQL", "React", "Node.js"]
  },
  {
    id: 2,
    icon: "fa-pen-nib",
    title: "UI/UX Design",
    desc: "Interfaces that seduce the eye before the mind. Every pixel has a purpose, every interaction a reason.",
    color: "#ff006e",
    glowColor: "rgba(255, 0, 110, 0.3)",
    tags: ["Figma", "Motion", "Branding", "Typography"]
  },
  {
    id: 3,
    icon: "fa-cube",
    title: "3D & Motion",
    desc: "Three.js WebGL scenes and GSAP animations that make clients feel they're experiencing the future.",
    color: "#7b00ff",
    glowColor: "rgba(123, 0, 255, 0.3)",
    tags: ["Three.js", "GSAP", "WebGL", "R3F"]
  },
  {
    id: 4,
    icon: "fa-bolt",
    title: "Automation & AI",
    desc: "Offline LLM integration, workflow automation, and AI-powered tools built for absolute privacy.",
    color: "#00ff88",
    glowColor: "rgba(0, 255, 136, 0.3)",
    tags: ["Python", "LLM", "PyTorch", "Whisper"]
  }
];

export const teamData = [
  {
    id: 1,
    name: "Roshan Panday",
    tag: "FOUNDER & SYSTEM ARCHITECT",
    role: "Founder, Lead Developer & System Architect",
    handle: "@Roshan-Panday",
    photo: "/assets/img/profile.webp",
    fallback: "https://ui-avatars.com/api/?name=Roshan+Panday&background=020209&color=00d4ff&size=400&bold=true",
    github: "https://github.com/Roshan-Panday",
    portfolio: "https://roshan-panday.github.io/portfolio-website/index.html",
    color: "#00d4ff",
    tagline: "The technical powerhouse — bridging elegant design with robust, high-performance engineering.",
    stack: ["PHP / MySQL", "Three.js / WebGL", "Python + AI/LLM", "GSAP / ScrollTrigger", "C++ / Java", "Linux / WSL2"],
    responsibilities: [
    "Full-Stack Development (PHP/MERN)",
      "Server Architecture & Cloud Deployment",
      "Database Design & Optimization",
      "AI Model Integration & Offline LLM Research",
      "WebGL & 3D Web Experiences",
      "Custom CMS Architecture"
    ]
  }
];

export const pricingTiers = [
  {
    id: "essential",
    name: "Essential",
    inr: 10000,
    usd: 125,
    mrp_inr: 13000,
    mrpInr: 13000,
    mrp_usd: 165,
    mrpUsd: 165,
    days: 4,
    badge: "MOST POPULAR",
    desc: "1-Page High-Conversion Landing Site for fast turnaround and core functionality.",
    features: [
      "1-Page High-Conversion Landing Site",
      "Mobile-First Responsive Design",
      "Instant WhatsApp & Email Sync",
      "Core SEO & Speed Optimization",
      "3 Rounds of Design Revisions"
    ],
    wireframeComplexity: 1,
    color: "#00d4ff"
  },
  {
    id: "growth",
    name: "Growth",
    inr: 25000,
    usd: 310,
    mrp_inr: 33000,
    mrpInr: 33000,
    mrp_usd: 410,
    mrpUsd: 410,
    days: 10,
    badge: "BEST VALUE",
    desc: "Scalable, high-impact solution designed for growing businesses seeking full feature sets.",
    features: [
      "Up to 5 Custom Architecture Pages",
      "Interactive Contact & Map Sync",
      "Advanced Schema.org SEO Structure",
      "Sub-2s Lightning Speed Guarantee",
      "5 Rounds of Design Revisions"
    ],
    wireframeComplexity: 2,
    color: "#7b00ff"
  },
  {
    id: "enterprise",
    name: "Enterprise",
    inr: 40000,
    usd: 499,
    mrp_inr: 55000,
    mrpInr: 55000,
    mrp_usd: 680,
    mrpUsd: 680,
    days: 21,
    badge: "PREMIUM",
    desc: "Full powerhouse tier with bespoke architecture, custom admin panels, and dedicated support.",
    features: [
      "Product Catalog & E-Commerce Storefront",
      "Razorpay / Stripe / UPI Gateways",
      "Custom Admin Dashboard & Inventory Panel",
      "WhatsApp Order Alerts & CRM Integration",
      "Priority Support & Zero SaaS Subscriptions"
    ],
    wireframeComplexity: 3,
    color: "#ff006e"
  }
];

export const addonsData = [
  { id: "addon-pages", label: "Extra Architecture Pages", name: "Extra Architecture Pages", description: "Additional custom page design and architecture", inr: 3500, usd: 44, days: 1, applicableTo: "web" },
  { id: "addon-blog", label: "Dynamic Blog Engine", name: "Dynamic Blog Engine", description: "Custom blog system with CMS publishing", inr: 8000, usd: 100, days: 2, applicableTo: "web" },
  { id: "addon-auth", label: "User Auth & JWT Portal", name: "User Auth & JWT Portal", description: "Secure user registration, login, JWT session management", inr: 9000, usd: 115, days: 2, applicableTo: "web" },
  { id: "addon-analytics", label: "Advanced Event Analytics", name: "Advanced Event Analytics", description: "Privacy-first event tracking dashboard and click heatmaps", inr: 7500, usd: 95, days: 1, applicableTo: "all" },
  { id: "addon-chatbot", label: "AI Chatbot Integration", name: "AI Chatbot Integration", description: "Private AI assistant chatbot widget for interactive support", inr: 15000, usd: 190, days: 3, applicableTo: "specialisation" },
  { id: "addon-3d", label: "3D & WebGL Shader Scene", name: "3D & WebGL Shader Scene", description: "Custom Three.js 3D model interaction and shader effects", inr: 20000, usd: 250, days: 4, applicableTo: "specialisation" },
  { id: "addon-gesture", label: "Gesture & Touch Controls", name: "Gesture & Touch Controls", description: "Custom mobile touch gestures and interactive haptics", inr: 6000, usd: 75, days: 1, applicableTo: "specialisation" },
  { id: "addon-video", label: "Video Banner & Motion", name: "Video Banner & Motion", description: "Custom video hero header background with auto-play", inr: 8000, usd: 100, days: 1, applicableTo: "web" },
  { id: "addon-payment", label: "Multi-Gateway Payment Integration", name: "Multi-Gateway Payment Integration", description: "Integration of Razorpay, Stripe, PayPal, and UPI QR", inr: 6500, usd: 80, days: 1, applicableTo: "web" },
  { id: "addon-seo", label: "Technical SEO & Schema Optimization", name: "Technical SEO & Schema Optimization", description: "Technical SEO audit, structured JSON-LD schema metadata, OpenGraph", inr: 7000, usd: 90, days: 2, applicableTo: "web" },
  { id: "addon-ads", label: "Ad Pixel & Marketing Sync", name: "Ad Pixel & Marketing Sync", description: "Meta Pixel, Google Ads conversion tracking, event tags", inr: 5000, usd: 65, days: 1, applicableTo: "all" },
  { id: "addon-social", label: "Social Media Suite", name: "Social Media Suite", description: "Live social feed embeds and dynamic share buttons", inr: 4500, usd: 55, days: 1, applicableTo: "all" },
  { id: "addon-multilang", label: "Multi-Language i18n Suite", name: "Multi-Language i18n Suite", description: "Dual or multi-language toggle system with instant language switching", inr: 9500, usd: 120, days: 2, applicableTo: "web" },
  { id: "addon-domain", label: "Domain & Infrastructure Setup", name: "Domain & Infrastructure Setup", description: "Cloud server setup, SSL certificates, DNS mapping, email routing", inr: 10000, usd: 125, days: 1, applicableTo: "all" },
  { id: "addon-care", label: "1-Year Concierge Care Plan", name: "1-Year Concierge Care Plan", description: "12 months of uptime monitoring, monthly security patch updates, backups", inr: 18000, usd: 220, days: 0, applicableTo: "all" },
  { id: "addon-express", label: "Express Priority Rush Delivery", name: "Express Priority Rush Delivery", description: "Accelerate project delivery timeline by moving project to #1 priority", inr: 5000, usd: 65, days: -2, applicableTo: "all" },
  { id: "addon-copy", label: "Conversion Copywriting", name: "Conversion Copywriting", description: "High-conversion headline, feature spec, and value proposition copywriting", inr: 9500, usd: 120, days: 2, applicableTo: "web" }
];

export const storyTimelineData = [
  {
    id: "chapter-1",
    period: "JAN 2024 — PRESENT",
    chapter: "CHAPTER 01",
    title: "Independent Architect & AI Researcher",
    role: "Lead Systems Architect & Core Developer",
    quote: "Building systems that are as elegant to use as they are powerful under the hood.",
    desc: "Developing custom PHP-based CMS architectures and pioneering Project ROSA — a private offline AI assistant running on local RTX 3070 Ti hardware.",
    tech: ["PHP CMS", "Project ROSA", "PyTorch", "Local LLM", "RTX 3070 Ti"],
    color: "#00d4ff",
    tag: "SYSTEMS"
  },
  {
    id: "chapter-2",
    period: "2023 [COMPLETED]",
    chapter: "CHAPTER 02",
    title: "Master of Computer Applications — MCA",
    role: "Maharaja Agrasen Himalayan Garhwal University",
    quote: "Deepening theoretical foundations in cloud architecture and distributed AI.",
    desc: "Specialised in Advanced Database Architecture, Cloud Systems & AI Integration. Mastered relational query optimization, distributed caches, and modern full-stack patterns.",
    tech: ["Advanced DB", "Distributed Systems", "Cloud Arch", "AI Integration"],
    color: "#7b00ff",
    tag: "ACADEMIC"
  },
  {
    id: "chapter-3",
    period: "MAR 2023 – APR 2023",
    chapter: "CHAPTER 03",
    title: "MSB E-Trade Securities",
    role: "Financial Systems & Support Specialist",
    quote: "Mission-critical connectivity where low-latency execution is paramount.",
    desc: "Managed mission-critical trading software support and backend financial connectivity systems with real-time transaction pipelines.",
    tech: ["Trading Software", "SQL Databases", "Financial Backend", "Low Latency"],
    color: "#ff006e",
    tag: "ENTERPRISE"
  },
  {
    id: "chapter-4",
    period: "AUG 2021 – DEC 2022",
    chapter: "CHAPTER 04",
    title: "Website & Office Coordinator — Labour Party of India",
    role: "Digital Infrastructure Lead",
    quote: "Digitizing large-scale operations for seamless data intelligence.",
    desc: "Digitized operational records, optimized website data flow and managed SQL databases for member tracking and voter data processing.",
    tech: ["SQL Optimization", "Member Portal", "Data Analytics", "Web Operations"],
    color: "#00ff88",
    tag: "ANALYTICS"
  },
  {
    id: "chapter-5",
    period: "2021 [COMPLETED]",
    chapter: "CHAPTER 05",
    title: "Bachelor of Computer Applications — BCA",
    role: "Maharaja Agrasen Himalayan Garhwal University",
    quote: "Where the journey began — raw algorithms, data structures, and object-oriented mastery.",
    desc: "Core foundation in Algorithms, Data Structures and OOP with C++ and Java. Developed custom physics game engines and memory-safe console software.",
    tech: ["C++", "Java OOP", "Data Structures", "Algorithms"],
    color: "#f59e0b",
    tag: "DEGREE"
  }
];

export const aboutData = {
  headline: "Crafting Digital Systems with Architectural Integrity",
  subheadline: "From raw C++ pointers and offline PyTorch LLMs to responsive React WebGL storefronts, every project is built from scratch with zero unnecessary abstractions.",
  heroBio: {
    name: "Roshan Panday",
    role: "Solo Freelance Architect & Systems Engineer",
    tagline: "Specializing in high-performance web systems, custom PHP CMS platforms, local offline AI (Project ROSA), and agency-tier WebGL experiences.",
    avatar: "./assets/img/profile.webp",
    status: "Available for Projects — 2026",
    philosophy: "Zero bloated frameworks. Raw performance. Complete client ownership."
  },
  metrics: [
    {
      id: "m1",
      value: "20+",
      label: "Projects Deployed",
      detail: "Production CMS, E-Commerce & Full-Stack Systems",
      color: "#00d4ff",
      icon: "Layers"
    },
    {
      id: "m2",
      value: "MCA",
      label: "AI & DB Architecture",
      detail: "Master of Computer Applications Degree",
      color: "#7b00ff",
      icon: "GraduationCap"
    },
    {
      id: "m3",
      value: "< 50ms",
      label: "Local AI Response",
      detail: "Offline RTX 3070 Ti Llama-2 / Whisper Pipeline",
      color: "#00ff88",
      icon: "Zap"
    },
    {
      id: "m4",
      value: "100%",
      label: "Client Ownership",
      detail: "No monthly SaaS fees, full source code delivery",
      color: "#ff006e",
      icon: "ShieldCheck"
    }
  ],
  workstation: {
    title: "Development Workstation Specs",
    gpu: "NVIDIA RTX 3070 Ti (8GB VRAM)",
    aiArchitecture: "Local Llama-2 / Whisper LLM Pipeline",
    os: "Windows 11 Pro + WSL2 Linux",
    databases: ["MySQL", "PostgreSQL", "Redis"],
    status: "OPERATIONAL — LOCAL LLM RUNNING"
  },
  credentials: [
    {
      id: "c1",
      title: "MCA — AI & DB Architecture",
      subtitle: "Master of Computer Applications",
      type: "DEGREE",
      status: "Verified",
      badgeColor: "#00d4ff"
    },
    {
      id: "c2",
      title: "BCA — Computer Applications",
      subtitle: "Bachelor of Computer Applications",
      type: "DEGREE",
      status: "Verified",
      badgeColor: "#7b00ff"
    },
    {
      id: "c3",
      title: "4x Cisco Network & Security Badges",
      subtitle: "Cybersecurity, Threat Management, Hardware & Networking",
      type: "CERTIFICATION",
      status: "Active",
      badgeColor: "#00ff88"
    }
  ],
  personalEvolution: {
    title: "Personal Evolution & Code Philosophy",
    desc: "Began with low-level C++ memory management and raw algorithm implementation during BCA. Expanded into cloud database optimization and distributed systems during MCA. Today, I combine hardware-accelerated local AI (Project ROSA) with agency-tier interactive web interfaces for high-value clients."
  }
};


