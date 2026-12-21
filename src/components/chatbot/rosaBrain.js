import { formatINR, formatUSD } from '../../redesign/utils/orderFormatter';
import { resolveAssetUrl } from '../../utils/resolveAssetUrl';

export const VISITOR_PROFILE_KEY = 'rosa_visitor_profile_v1';
export const CHAT_MESSAGES_KEY = 'rosa_chat_messages_v1';

export const DEFAULT_VISITOR_PROFILE = {
  name: '',
  role: '',
  interest: '',
  budget: '',
  timeline: '',
  email: '',
  phone: '',
  awaitingName: false,
  lastIntent: '',
  turnCount: 0,
};

export const THEME_OPTIONS = [
  { id: 'midnight-ice', name: 'Midnight Ice', swatch: '#38BDF8' },
  { id: 'cyber-aurora', name: 'Cyber Aurora', swatch: '#A855F7' },
  { id: 'solar-obsidian', name: 'Solar Obsidian', swatch: '#F59E0B' },
  { id: 'velvet-prism', name: 'Velvet Prism', swatch: '#EC4899' },
];

export const SITE_SECTIONS = [
  { id: 'ed-hero', fallbackId: 'hero', label: 'Hero', shortLabel: 'Hero', type: 'section' },
  { id: 'ed-about', fallbackId: 'about', label: 'About', shortLabel: 'About', type: 'section' },
  { id: 'ed-journey', fallbackId: 'story', label: 'Story', shortLabel: 'Story', type: 'section' },
  { id: 'ed-services', fallbackId: 'services', label: 'Services', shortLabel: 'Services', type: 'section' },
  { id: 'editorial-work', fallbackId: 'portfolio', label: 'Work', shortLabel: 'Work', type: 'section' },
  { id: 'editorial-skills', fallbackId: 'skills', label: 'Skills', shortLabel: 'Skills', type: 'section' },
  { id: 'ed-credentials', fallbackId: 'certificates', label: 'Certifications', shortLabel: 'Certs', type: 'section' },
  { id: 'ed-contact', fallbackId: 'contact', label: 'Contact', shortLabel: 'Contact', type: 'section' },
];

export const SITE_ROUTES = [
  { to: '/work', label: 'Showcase (/work)', shortLabel: '/work', type: 'route' },
  { to: '/playground', label: 'Playground (/playground)', shortLabel: '/playground', type: 'route' },
  { to: '/studio', label: 'Studio (/studio)', shortLabel: '/studio', type: 'route' },
];

const HAS_EMAIL_BACKEND = Boolean((import.meta.env.VITE_BOOKING_WEBHOOK_URL || '').trim());
const BOOK_CTA_LABEL = HAS_EMAIL_BACKEND ? BOOK_CTA_LABEL : 'Send Order on WhatsApp';

export const DEFAULT_CHIPS = [
  { label: 'Services & Pricing', prompt: 'Show me services and pricing' },
  { label: 'Tally My Selected Plan', prompt: 'Tally my selected plan' },
  { label: 'Esports & GFX Proof', prompt: 'Tell me about Honor of Kings and GFX work' },
  { label: 'Explore Playground (43 Widgets)', prompt: 'Take me to the Playground' },
  { label: BOOK_CTA_LABEL, action: 'open_booking' },
  { label: 'Switch Theme', prompt: 'Change theme' },
];

// ---------------------------------------------------------------------------
// Safe Persistence Helpers
// ---------------------------------------------------------------------------
export function loadVisitorProfile() {
  try {
    const raw = localStorage.getItem(VISITOR_PROFILE_KEY);
    if (!raw) return { ...DEFAULT_VISITOR_PROFILE };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_VISITOR_PROFILE };
    return { ...DEFAULT_VISITOR_PROFILE, ...parsed };
  } catch {
    return { ...DEFAULT_VISITOR_PROFILE };
  }
}

export function saveVisitorProfile(profile) {
  try {
    localStorage.setItem(VISITOR_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota / private mode issues
  }
}

export function clearVisitorProfile() {
  try {
    localStorage.removeItem(VISITOR_PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_VISITOR_PROFILE };
}

export function loadSavedMessages() {
  try {
    const raw = localStorage.getItem(CHAT_MESSAGES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveMessages(messages) {
  try {
    // Store last 50 messages to avoid bloating localStorage
    localStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(messages.slice(-50)));
  } catch {
    // ignore storage errors
  }
}

export function clearSavedMessages() {
  try {
    localStorage.removeItem(CHAT_MESSAGES_KEY);
  } catch {
    // ignore storage errors
  }
}

// ---------------------------------------------------------------------------
// Time-of-Day IST Greeting & Dynamic Variant Picker
// ---------------------------------------------------------------------------
export function getISTHour() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      hour12: false,
    }).formatToParts(new Date());
    const hr = Number(parts.find((p) => p.type === 'hour')?.value);
    return Number.isFinite(hr) ? hr % 24 : new Date().getHours();
  } catch {
    return new Date().getHours();
  }
}

export function getTimeOfDayGreeting() {
  const hr = getISTHour();
  if (hr >= 5 && hr < 12) return { period: 'morning', label: 'Good morning' };
  if (hr >= 12 && hr < 17) return { period: 'afternoon', label: 'Good afternoon' };
  if (hr >= 17 && hr < 22) return { period: 'evening', label: 'Good evening' };
  return { period: 'night', label: 'Hey night owl' };
}

function pickVariant(options, seed = 0) {
  if (!Array.isArray(options) || options.length === 0) return '';
  return options[Math.abs(seed) % options.length];
}

export function buildWelcomeMessage(profile = DEFAULT_VISITOR_PROFILE) {
  const { label, period } = getTimeOfDayGreeting();
  const hasName = Boolean(profile?.name);

  if (hasName) {
    const backLines = [
      `${label}, ${profile.name}! Welcome back to Roshan's studio. ${
        profile.interest
          ? `Last time we chatted about ${profile.interest} — want to pick up there, check your live quote, or explore something new?`
          : `What are we exploring or building today?`
      }`,
      `Hey ${profile.name}, ${label.toLowerCase()}! Great to see you again. Need a quick project estimate, a tour of Roshan's Esports/GFX vault, or help planning a build?`,
    ];
    return {
      id: `welcome-${Date.now()}`,
      sender: 'aura',
      text: pickVariant(backLines, period.length + (profile.turnCount || 0)),
      chips: DEFAULT_CHIPS,
    };
  }

  const introLines = [
    `${label}! I'm ROSA AI — Roshan's warm studio guide here in New Delhi (IST). What brought you by today — a website, GFX/motion work, an AI build, or just exploring? (And feel free to share your first name if you'd like!)`,
    `${label}! I'm ROSA AI, Roshan Panday's studio companion. Whether you're planning a project, hiring, or checking out the 43 Playground widgets & 74 Studio assets, I've got your back. What's on your mind today — and what should I call you?`,
  ];

  return {
    id: `welcome-${Date.now()}`,
    sender: 'aura',
    text: pickVariant(introLines, period.length),
    chips: DEFAULT_CHIPS,
    askedName: true,
  };
}

// ---------------------------------------------------------------------------
// Text Normalization, Typo Tolerance & Fuzzy Matching
// ---------------------------------------------------------------------------
const TYPO_MAP = {
  websit: 'website',
  webiste: 'website',
  wbsite: 'website',
  webste: 'website',
  sit: 'site',
  ecom: 'ecommerce',
  ecomm: 'ecommerce',
  prise: 'price',
  prizing: 'pricing',
  prcing: 'pricing',
  costing: 'cost',
  kitna: 'price',
  kitne: 'price',
  kharcha: 'price',
  kharch: 'price',
  paisa: 'price',
  paise: 'price',
  sasta: 'budget',
  thumnail: 'thumbnail',
  thumbnil: 'thumbnail',
  thmbnail: 'thumbnail',
  thumnails: 'thumbnails',
  esport: 'esports',
  esprots: 'esports',
  animtion: 'animation',
  animaton: 'animation',
  moton: 'motion',
  vedio: 'video',
  vdo: 'video',
  whasapp: 'whatsapp',
  watsapp: 'whatsapp',
  whatsap: 'whatsapp',
  whtsapp: 'whatsapp',
  resme: 'resume',
  reume: 'resume',
  taly: 'tally',
  totl: 'total',
  estmate: 'estimate',
  estimte: 'estimate',
  recruter: 'recruiter',
  recuriter: 'recruiter',
  hiringg: 'hiring',
  playgrond: 'playground',
  playgroud: 'playground',
  certifcate: 'certification',
  cerificate: 'certification',
  contct: 'contact',
  theam: 'theme',
  theem: 'theme',
  teme: 'theme',
  shukriya: 'thanks',
  dhanyavaad: 'thanks',
  dhanyawad: 'thanks',
  namaskar: 'namaste',
  kaise: 'how',
  kya: 'what',
  batao: 'tell',
  dikhao: 'show',
  chahiye: 'need',
  banwana: 'build',
  banani: 'build',
  banwa: 'build',
  jaldi: 'urgent',
  turant: 'urgent',
  rosha: 'roshan',
  roshn: 'roshan',
};

function levenshtein(a, b) {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  const prev = Array.from({ length: bl + 1 }, (_, i) => i);
  const curr = new Array(bl + 1);
  for (let i = 1; i <= al; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= bl; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= bl; j += 1) prev[j] = curr[j];
  }
  return prev[bl];
}

function normalizeText(text) {
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9₹$@+.\s/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const tokens = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => TYPO_MAP[tok] || tok);
  return {
    cleaned,
    normalized: tokens.join(' '),
    tokens,
  };
}

function hasFuzzyToken(tokens, keyword) {
  const kw = keyword.toLowerCase();
  for (const tok of tokens) {
    if (tok === kw) return 1.0;
    if (kw.length >= 4 && tok.startsWith(kw)) return 0.9;
    if (kw.length >= 5 && tok.length >= 5 && Math.abs(tok.length - kw.length) <= 2) {
      const dist = levenshtein(tok, kw);
      if (dist <= 1) return 0.85;
      if (kw.length >= 7 && dist <= 2) return 0.7;
    }
  }
  return 0;
}

function scoreKeywords(normalized, tokens, keywords = [], phrases = []) {
  let score = 0;
  for (const ph of phrases) {
    if (normalized.includes(ph)) score += 2.2;
  }
  for (const kw of keywords) {
    if (kw.includes(' ')) {
      if (normalized.includes(kw)) score += 1.8;
    } else {
      score += hasFuzzyToken(tokens, kw);
    }
  }
  return score;
}

// ---------------------------------------------------------------------------
// Visitor Profile Extraction (Name, Role, Interest, Budget, Timeline)
// ---------------------------------------------------------------------------
const NON_NAME_WORDS = new Set([
  'interested', 'looking', 'searching', 'here', 'trying', 'building', 'making',
  'planning', 'working', 'recruiter', 'hr', 'developer', 'dev', 'student',
  'founder', 'owner', 'designer', 'editor', 'creator', 'gamer', 'youtuber',
  'stuck', 'confused', 'fine', 'good', 'great', 'okay', 'ok', 'back', 'new',
  'curious', 'exploring', 'just', 'from', 'at', 'on', 'in', 'not', 'very',
  'so', 'really', 'actually', 'sorry', 'asking', 'wondering', 'checking',
  'testing', 'browsing', 'hiring', 'need', 'wanting', 'ready', 'free', 'busy',
  'available', 'sure', 'happy', 'glad', 'excited', 'worried', 'unsure',
  'doing', 'well', 'bad', 'tired', 'sleepy', 'a', 'an', 'the', 'bhai', 'bro',
  'sir', 'maam', 'mam', 'mate', 'friend', 'client', 'someone', 'nobody',
  'nothing', 'something', 'yes', 'no', 'yeah', 'nope', 'hi', 'hello', 'hey',
  'namaste', 'salam', 'yo', 'thanks', 'thank', 'bye', 'please', 'help',
  'website', 'price', 'tally', 'quote', 'budget', 'urgent', 'asap', 'theme',
  'dark', 'purple', 'orange', 'pink', 'blue', 'ice', 'aurora', 'solar', 'velvet',
]);

function titleCaseName(raw) {
  return raw
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function isValidCandidateName(candidate) {
  if (!candidate) return false;
  const words = candidate.trim().split(/\s+/);
  if (words.length === 0 || words.length > 2) return false;
  for (const w of words) {
    if (!/^[a-zA-Z]{2,18}$/.test(w)) return false;
    if (NON_NAME_WORDS.has(w.toLowerCase())) return false;
  }
  return true;
}

export function extractVisitorInfo(rawText, currentProfile = DEFAULT_VISITOR_PROFILE) {
  const text = String(rawText || '').trim();
  const lower = text.toLowerCase();
  const updated = { ...currentProfile };
  let newlyLearned = [];

  // 1. Name extraction
  const explicitNamePatterns = [
    /(?:change\s+my\s+name\s+to|call\s+me|my\s+name\s+is|mera\s+naam|name\s+is|actually\s+(?:i'?m|i\s+am|call\s+me))\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)/i,
    /(?:^|\b)(?:i'?m|i\s+am|this\s+is|myself)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)(?:\s|$|[,.!])/i,
    /(?:^|\b)(?:hi|hey|hello)[,\s]+([a-zA-Z]+)\s+here\b/i,
    /^([a-zA-Z]+)\s+here\b/i,
  ];

  let extractedName = '';
  for (const regex of explicitNamePatterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      // Check first word alone if second word is a filler like "from" / "and"
      const parts = match[1].trim().split(/\s+/);
      if (parts.length === 2 && !isValidCandidateName(match[1])) {
        if (isValidCandidateName(parts[0])) {
          extractedName = titleCaseName(parts[0]);
          break;
        }
      } else if (isValidCandidateName(match[1])) {
        extractedName = titleCaseName(match[1]);
        break;
      }
    }
  }

  // Single-name reply right after ROSA asked for their name
  if (!extractedName && currentProfile.awaitingName) {
    const stripped = text.replace(/^(?:it'?s|its|i'?m|im|name\s+is)\s+/i, '').replace(/[.!?,]/g, '').trim();
    if (isValidCandidateName(stripped)) {
      extractedName = titleCaseName(stripped);
    }
  }

  if (extractedName && extractedName !== updated.name) {
    updated.name = extractedName;
    updated.awaitingName = false;
    newlyLearned.push('name');
  }

  // 2. Role / Persona
  if (/\b(recruiter|hr|hiring\s+manager|talent|interview|job\s+opening|full[- ]?time)\b/i.test(lower)) {
    updated.role = 'recruiter / HR';
  } else if (/\b(esports|clan|guild|tournament|scrims|roster|gaming\s+org|bgmi|valorant|honor\s+of\s+kings)\b/i.test(lower)) {
    updated.role = 'esports team / org';
  } else if (/\b(youtuber|streamer|content\s+creator|creator|twitch|podcast|influencer|channel)\b/i.test(lower)) {
    updated.role = 'creator / YouTuber';
  } else if (/\b(restaurant|cafe|shop|store|salon|gym|clinic|law\s*firm|agency|business|startup|founder|company|brand)\b/i.test(lower)) {
    updated.role = 'business owner';
  } else if (/\b(student|college|university|assignment|learning|friend|classmate)\b/i.test(lower)) {
    updated.role = 'student / friend';
  } else if (/\b(developer|coder|programmer|engineer|react|github|tech\s+stack)\b/i.test(lower)) {
    updated.role = 'developer';
  } else if (/\b(just\s+exploring|looking\s+around|browsing|curious)\b/i.test(lower) && !updated.role) {
    updated.role = 'just exploring';
  }

  // 3. Interest / Need
  if (/\b(e-?commerce|online\s+store|sell\s+products|shopify|razorpay|upi\s+checkout|cart)\b/i.test(lower)) {
    updated.interest = 'E-commerce website & payments';
  } else if (/\b(law\s*firm|legal|advocate|clinic|medical|agency|corporate)\b/i.test(lower)) {
    updated.interest = 'Trust & SEO corporate / firm website';
  } else if (/\b(restaurant|cafe|coffee|bakery|salon|gym|fitness|shop|local\s+business)\b/i.test(lower)) {
    updated.interest = 'Local business / storefront website';
  } else if (/\b(website|web\s*app|landing\s*page|portfolio\s*site|saas|cms)\b/i.test(lower)) {
    updated.interest = updated.interest || 'Custom website / web system';
  } else if (/\b(ai\s*assistant|chatbot|voice\s*bot|local\s*llm|n8n|mcp|automation|workflow)\b/i.test(lower)) {
    updated.interest = 'Custom AI assistant & automation';
  } else if (/\b(thumbnail|gfx|logo|banner|overlay|esports\s+pack|poster)\b/i.test(lower)) {
    updated.interest = 'Esports & brand GFX design';
  } else if (/\b(animation|motion|reel|reels|short|shorts|amv|gmv|video\s*edit|intro|3d\s*webgl)\b/i.test(lower)) {
    updated.interest = 'Animation, motion & video edits';
  } else if (/\b(hire|hiring|full[- ]?time|job|role|interview|freelance\s+role)\b/i.test(lower)) {
    updated.interest = 'Hiring / collaboration inquiry';
  } else if (/\b(playground|widget|demo|studio\s+assets)\b/i.test(lower)) {
    updated.interest = 'Interactive Playground & Showcase demos';
  }

  // 4. Budget hint
  const amountMatch =
    text.match(/(?:under|below|around|about|max|budget(?:\s+is|\s+of)?|rs\.?|inr|₹|\$)?\s*(₹|\$|rs\.?|inr)?\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k|thousand)?\s*(usd|\$|inr|rs)?/i);
  if (amountMatch && amountMatch[2]) {
    const rawNum = Number(amountMatch[2].replace(/,/g, ''));
    const hasK = Boolean(amountMatch[3]);
    const isUsd = amountMatch[1] === '$' || /usd|\$/i.test(amountMatch[4] || '');
    const numeric = hasK ? rawNum * 1000 : rawNum;
    // Ignore tiny numbers like "2 days" or "10 reels" unless currency/k/budget word present
    const hasBudgetContext =
      Boolean(amountMatch[1]) ||
      hasK ||
      Boolean(amountMatch[4]) ||
      /\b(budget|under|around|spend|afford|max|price|rupees|dollars)\b/i.test(lower);
    if (hasBudgetContext && numeric >= 50) {
      updated.budget = isUsd ? `$${Math.round(numeric).toLocaleString('en-US')}` : formatINR(numeric);
      newlyLearned.push('budget');
    }
  } else if (/\b(low\s+budget|tight\s+budget|small\s+budget|cheap|sasta|minimal\s+budget|student\s+budget)\b/i.test(lower)) {
    updated.budget = 'Budget-conscious / starter tier';
    newlyLearned.push('budget');
  } else if (/\b(premium\s+budget|high\s+budget|enterprise|no\s+budget\s+limit|flexible\s+budget)\b/i.test(lower)) {
    updated.budget = 'Flexible / premium scope';
    newlyLearned.push('budget');
  }

  // 5. Timeline / Urgency
  const timelineMatch = text.match(
    /\b(urgent|asap|right\s+now|immediately|today|tomorrow|jaldi|turant|this\s+week|within\s+\d+\s+days?|\d+\s+days?|next\s+week|this\s+month|next\s+month|no\s+rush|flexible)\b/i
  );
  if (timelineMatch) {
    updated.timeline = timelineMatch[0].trim();
    newlyLearned.push('timeline');
  }

  // 6. Optional explicit Email or Phone (ONLY if typed directly)
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) {
    updated.email = emailMatch[0];
  }
  const phoneMatch = text.match(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/);
  if (phoneMatch) {
    updated.phone = phoneMatch[0].trim();
  }

  updated.turnCount = (updated.turnCount || 0) + 1;
  return { updatedProfile: updated, newlyLearned };
}

export function buildBookingPrefillFromProfile(profile = DEFAULT_VISITOR_PROFILE) {
  const parts = [];
  if (profile.interest) parts.push(`Interest: ${profile.interest}`);
  if (profile.role) parts.push(`Visitor Role: ${profile.role}`);
  if (profile.budget) parts.push(`Budget Hint: ${profile.budget}`);
  if (profile.timeline) parts.push(`Timeline: ${profile.timeline}`);

  return {
    stamp: Date.now(),
    clientName: profile.name || '',
    notes: parts.join(' | '),
    email: profile.email || '',
    phone: profile.phone || '',
    source: 'ROSA AI Chat',
  };
}

export function buildWhatsAppPrefillUrl(whatsappNumber, profile, liveTally) {
  const lines = [
    `Hi Roshan! I was chatting with ROSA AI on your portfolio.`,
  ];
  if (profile?.name) lines.push(`Name: ${profile.name}`);
  if (profile?.role) lines.push(`Role: ${profile.role}`);
  if (profile?.interest) lines.push(`Looking for: ${profile.interest}`);
  if (profile?.budget) lines.push(`Budget hint: ${profile.budget}`);
  if (profile?.timeline) lines.push(`Timeline: ${profile.timeline}`);

  if (liveTally?.totalINR) {
    lines.push(
      `Selected Build: ${liveTally.category} — ${liveTally.planName} (${formatINR(liveTally.totalINR)} / ~${formatUSD(liveTally.approxUSD)}, ${liveTally.estimatedDays}d ETA)`
    );
    if (liveTally.addonsList?.length > 0) {
      lines.push(`Add-ons: ${liveTally.addonsList.map((a) => a.title).join(', ')}`);
    }
  }

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

// ---------------------------------------------------------------------------
// Main Offline Brain Reply Generator
// ---------------------------------------------------------------------------
export function generateRosaReply({
  rawText,
  profile = DEFAULT_VISITOR_PROFILE,
  liveTally,
  whatsappNumber = '918700105930',
  activeSectionLabel = 'Hero',
  activeRoute = '/',
}) {
  const { updatedProfile, newlyLearned } = extractVisitorInfo(rawText, profile);
  const { cleaned, normalized, tokens } = normalizeText(rawText);
  const name = updatedProfile.name;
  const callName = name ? `, ${name}` : '';
  const leadName = name ? `${name}, ` : '';
  const turn = updatedProfile.turnCount || 1;
  const waQuick = buildWhatsAppPrefillUrl(whatsappNumber, updatedProfile, liveTally);

  const finalize = (payload) => {
    const nextProf = {
      ...updatedProfile,
      awaitingName: Boolean(payload.asksForName),
      lastIntent: payload.intent || updatedProfile.lastIntent,
    };
    saveVisitorProfile(nextProf);
    return {
      ...payload,
      updatedProfile: nextProf,
    };
  };

  // -------------------------------------------------------------------------
  // 0. Memory & Profile Commands
  // -------------------------------------------------------------------------
  if (/\b(forget me|clear memory|wipe profile|delete my data|reset profile)\b/i.test(cleaned)) {
    const wiped = clearVisitorProfile();
    return {
      intent: 'memory_forget',
      text: "Done — I've wiped your saved name, preferences, and profile from this browser. Fresh slate! Whenever you'd like to start again, just say hi.",
      clearProfile: true,
      updatedProfile: wiped,
      chips: DEFAULT_CHIPS,
    };
  }

  if (/^(reset|restart|start over|clear chat|new chat)$/i.test(cleaned)) {
    return finalize({
      intent: 'reset_chat',
      clearChat: true,
      text: `Fresh conversation started${callName}! What would you like to check out next?`,
      chips: DEFAULT_CHIPS,
    });
  }

  if (/\b(what is my name|whats my name|who am i|do you know my name|do you remember me)\b/i.test(cleaned)) {
    if (name) {
      const remembered = [
        `You're ${name}!`,
        updatedProfile.interest ? `interested in ${updatedProfile.interest}` : null,
        updatedProfile.budget ? `budget around ${updatedProfile.budget}` : null,
        updatedProfile.timeline ? `timeline: ${updatedProfile.timeline}` : null,
      ]
        .filter(Boolean)
        .join(' · ');
      return finalize({
        intent: 'memory_recall',
        text: `Of course I remember! ${remembered}. Want me to prefill an estimate or jump to a section?`,
        chips: [
          { label: 'Tally My Plan', prompt: 'Tally my selected plan' },
          { label: BOOK_CTA_LABEL, action: 'open_booking' },
          { label: 'Forget Me', prompt: 'forget me' },
        ],
      });
    }
    return finalize({
      intent: 'memory_recall_empty',
      asksForName: true,
      text: "You haven't told me your name yet! What should I call you?",
    });
  }

  if (newlyLearned.includes('name') && tokens.length <= 5 && !/\b(website|price|tally|work|services|esports|ai|theme)\b/.test(normalized)) {
    const greetVariants = [
      `Lovely to meet you, ${name}! So what brings you to Roshan's studio today — planning a website, GFX/motion work, an AI build, or just exploring?`,
      `Awesome, ${name} — noted! Tell me what you're looking for (a website, YouTube/esports GFX, AI automation, or hiring Roshan) and I'll point you straight to the best fit.`,
    ];
    return finalize({
      intent: 'name_ack',
      text: pickVariant(greetVariants, turn),
      chips: DEFAULT_CHIPS,
    });
  }

  // -------------------------------------------------------------------------
  // 1. Live Theme Switching
  // -------------------------------------------------------------------------
  const themeTriggers = {
    'midnight-ice': /\b(midnight\s*ice|ice\s*theme|blue\s*theme|cyan\s*theme|default\s*theme)\b/i,
    'cyber-aurora': /\b(cyber\s*aurora|aurora\s*theme|purple\s*theme|violet\s*theme|mint\s*theme)\b/i,
    'solar-obsidian': /\b(solar\s*obsidian|solar\s*theme|orange\s*theme|amber\s*theme|gold\s*theme|dark\s*theme)\b/i,
    'velvet-prism': /\b(velvet\s*prism|velvet\s*theme|prism\s*theme|pink\s*theme|magenta\s*theme)\b/i,
  };
  for (const [themeId, rx] of Object.entries(themeTriggers)) {
    if (rx.test(cleaned)) {
      const themeObj = THEME_OPTIONS.find((t) => t.id === themeId);
      return finalize({
        intent: 'theme_switch',
        themeSwitch: themeId,
        themeButtons: true,
        text: `Switched the live palette to ${themeObj.name}${callName}! Notice how the studio accents and ROSA's shell shifted to match. You can also try the other 3 palettes right below:`,
      });
    }
  }
  if (/\b(change\s+theme|switch\s+theme|palette|color\s+mode|themes)\b/i.test(normalized)) {
    return finalize({
      intent: 'theme_menu',
      themeButtons: true,
      text: `Sure thing${callName}! Pick any of the 4 live studio palettes below and I'll switch the whole portfolio + my chat shell right away:`,
    });
  }

  // -------------------------------------------------------------------------
  // 2. Direct Navigation Intents
  // -------------------------------------------------------------------------
  const navRules = [
    { rx: /\b(playground|43\s*widgets|widgets|mini\s*games|physics\s*pit)\b/i, nav: { to: '/playground', label: 'Playground' }, desc: 'Opening the Interactive Playground with 43 live physics, game, audio & AI widgets!' },
    { rx: /\b(studio|74\s*assets|67\s*thumbnails|gallery\s*route)\b/i, nav: { to: '/studio', label: 'Studio' }, desc: 'Opening the Studio Vault with all 74 visual assets & 67 thumbnails!' },
    { rx: /\b(showcase|15\s*mini|15\s*demos|15\s*websites|live\s*demos)\b/i, nav: { to: '/work', label: 'Showcase' }, desc: 'Opening Showcase (/work) with all 15 interactive static website demos!' },
    { rx: /\b(contact|reach\s+out|scroll\s+to\s+contact|footer)\b/i, nav: { sectionId: 'ed-contact', fallbackId: 'contact', label: 'Contact' }, desc: 'Scrolling you down to Contact & direct WhatsApp / Email links!' },
    { rx: /\b(cert|certifications|badges|cisco|degrees|credentials)\b/i, nav: { sectionId: 'ed-credentials', fallbackId: 'certificates', label: 'Certifications' }, desc: 'Jumping to Roshan’s Degrees & Cisco Certifications ledger!' },
    { rx: /\b(skills\s+pit|tech\s+stack\s+section|scroll\s+to\s+skills)\b/i, nav: { sectionId: 'editorial-skills', fallbackId: 'skills', label: 'Skills' }, desc: 'Scrolling to the interactive Physics Skills Pit!' },
    { rx: /\b(story|journey|timeline|chapters)\b/i, nav: { sectionId: 'ed-journey', fallbackId: 'story', label: 'Story' }, desc: 'Scrolling to Roshan’s Career & Education Journey Dial!' },
    { rx: /\b(top|hero|back\s+to\s+top)\b/i, nav: { sectionId: 'ed-hero', fallbackId: 'hero', label: 'Hero' }, desc: 'Taking you back up to the top Hero stage!' },
  ];

  const wantsNavigation = /\b(go\s+to|take\s+me|scroll|open|jump|visit|navigate|dikhao|show\s+me)\b/i.test(normalized);
  if (wantsNavigation) {
    for (const rule of navRules) {
      if (rule.rx.test(normalized)) {
        return finalize({
          intent: 'navigate',
          navigateTo: rule.nav,
          text: `${leadName}${rule.desc}`,
          chips: [
            { label: 'Services & Pricing', prompt: 'Show me services and pricing' },
            { label: 'Tally My Plan', prompt: 'Tally my selected plan' },
          ],
        });
      }
    }
    if (/\b(work|projects|thumbnails|portfolio)\b/i.test(normalized)) {
      return finalize({
        intent: 'navigate_work',
        navigateTo: { sectionId: 'editorial-work', fallbackId: 'portfolio', label: 'Work' },
        text: `${leadName}Jumping you to Selected Work, GitHub projects & the 67-thumbnail Vault!`,
        links: [
          { label: 'Open 15 Demos (/work)', to: '/work' },
          { label: 'Open 74 Studio Assets (/studio)', to: '/studio' },
        ],
      });
    }
    if (/\b(services|pricing|builder|packages)\b/i.test(normalized)) {
      return finalize({
        intent: 'navigate_services',
        navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
        text: `${leadName}Scrolling to the Live Services & Bill Builder! Right now it's set to ${liveTally.category} — ${liveTally.planName} (${formatINR(liveTally.totalINR)}).`,
        chips: [
          { label: 'Tally My Plan', prompt: 'Tally my selected plan' },
          { label: BOOK_CTA_LABEL, action: 'open_booking' },
        ],
      });
    }
    if (/\b(about|roshan)\b/i.test(normalized)) {
      return finalize({
        intent: 'navigate_about',
        navigateTo: { sectionId: 'ed-about', fallbackId: 'about', label: 'About' },
        text: `${leadName}Scrolling to the About & Workstation section!`,
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3. Live Quote Tally & Booking Actions
  // -------------------------------------------------------------------------
  const tallyScore = scoreKeywords(
    normalized,
    tokens,
    ['tally', 'total', 'quote', 'bill', 'invoice', 'estimate', 'token', 'advance', 'split', 'installment', 'milestone', 'eta', 'days', 'addon', 'addons', 'summary', 'breakdown'],
    ['how much is my plan', 'selected plan', 'live quote', 'kitna hua', 'total cost']
  );

  if (tallyScore >= 1.0) {
    return finalize({
      intent: 'tally',
      type: 'tally',
      text: `${leadName}here's your live itemized tally synced directly from the Services & Bill Builder:`,
      chips: [
        { label: 'Adjust in Services', prompt: 'Take me to services' },
        { label: 'How does booking work?', prompt: 'How does booking and payment process work?' },
        { label: 'Tight budget options', prompt: 'Can we lower the budget?' },
      ],
    });
  }

  if (/\b(book\s+now|send\s+order|confirm\s+order|place\s+order|email\s+receipt)\b/i.test(normalized)) {
    return finalize({
      intent: 'booking_cta',
      text: `${leadName}you're ready to lock in a kickoff! Tap "${BOOK_CTA_LABEL}" below to open the Order Modal pre-filled with ${name ? `your name (${name}) and ` : ''}your notes, or message Roshan directly on WhatsApp.`,
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
      chips: [
        { label: 'Tally My Plan First', prompt: 'Tally my selected plan' },
        { label: 'Payment Methods', prompt: 'What payment methods do you accept?' },
      ],
    });
  }

  // -------------------------------------------------------------------------
  // 4. Smart Need-Based Scenario Recommendations (Specific Cases First!)
  // -------------------------------------------------------------------------

  // 4A. Restaurant / Cafe / Shop / Salon / Gym / Local Business
  if (/\b(restaurant|cafe|coffee|bakery|salon|spa|gym|fitness|boutique|shop|local\s+business|hotel|resort)\b/i.test(normalized)) {
    return finalize({
      intent: 'scenario_local_biz',
      text: pickVariant([
        `A clean, fast storefront is huge for local businesses${callName}! I'd recommend Web Systems · Essential (₹10,000 / ~$125, 4d) for a 1-page menu/booking + WhatsApp sync landing site, or Growth (₹25,000 / ~$310, 10d) for up to 5 pages with Schema SEO & map sync. Want me to jump you to Services or prefill an estimate?`,
        `For a cafe, salon, gym, or local shop${callName}, speed + direct WhatsApp bookings convert best. Essential (₹10,000, 4 days) gets you live fast; Growth (₹25,000, 10 days) adds multi-page SEO & maps. What timeline are you aiming for?`,
      ], turn),
      navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
      chips: [
        { label: 'Show 15 Website Demos', prompt: 'Take me to showcase demos' },
        { label: 'Tally My Plan', prompt: 'Tally my selected plan' },
      ],
    });
  }

  // 4B. Law Firm / Clinic / Agency / Corporate
  if (/\b(law\s*firm|legal|advocate|lawyer|clinic|doctor|hospital|agency|corporate|consultancy)\b/i.test(normalized)) {
    return finalize({
      intent: 'scenario_firm_corporate',
      text: `For a law firm, clinic, or agency${callName}, authority and technical SEO matter most — Roshan actually pursues a 3-year LL.B. (Hons.) alongside his MCA, so he gets legal & trust-first architecture naturally. Web Systems · Growth (₹25,000 / ~$310, 10 days) gives you up to 5 custom pages, Schema.org SEO, and sub-2s load speed with 100% code ownership.`,
      navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
      chips: [
        { label: 'Juris Global Legal Demo', prompt: 'Take me to showcase demos' },
        { label: 'NDA & Confidentiality', prompt: 'Do you sign an NDA?' },
      ],
    });
  }

  // 4C. E-Commerce / Store / UPI & Payment Gateway
  if (/\b(ecommerce|e-commerce|online\s+store|sell\s+products|shopping|checkout|razorpay|stripe|upi\s+gateway|inventory)\b/i.test(normalized)) {
    return finalize({
      intent: 'scenario_ecommerce',
      text: `If you're selling products online${callName}, Web Systems · Enterprise (₹40,000 / ~$499, 21 days) is built for zero monthly SaaS lock-in: full product catalog, Razorpay / Stripe / UPI checkout, custom admin & inventory panel, plus WhatsApp order alerts. Want to review the exact breakdown or adjust add-ons?`,
      navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
      chips: [
        { label: '30/40/30 Payment Split', prompt: 'How does the payment split work?' },
        { label: 'Hosting & Domain Note', prompt: 'Are domain and hosting included?' },
      ],
    });
  }

  // 4D. Esports / Honor of Kings / Gangstar / Tournament GFX
  if (
    scoreKeywords(
      normalized,
      tokens,
      ['esports', 'hok', 'honor', 'kings', 'gangstar', 'mirage', 'tournament', 'scrims', 'clan', 'overlay', 'bracket', 'roster'],
      ['honor of kings', 'gangstar mirage', 'esports gfx', 'gaming gfx']
    ) >= 1.2
  ) {
    return finalize({
      intent: 'esports_gfx',
      text: `Roshan was Official Community Moderator & GFX Designer for Honor of Kings (India) (Jan 2026 – Oct 2026, from pre-launch through its March launch into the Top 10 Most-Watched Gaming & Esports Tournaments), and is Community GFX Designer for Gangstar: Mirage City (Jun 2026 – Present). For tournaments or orgs${callName}, check Logo & Brand Kit (₹12,000, 5d) or the Esports & Creator Retainer (₹35,000/mo) — plus all 74 visual assets in Studio!`,
      links: [
        { label: 'Inspect 74 Assets (/studio)', to: '/studio' },
        { label: 'Jump to Work Section', sectionId: 'editorial-work', fallbackId: 'portfolio' },
      ],
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
    });
  }

  // 4E. YouTuber / Streamer / Thumbnails / Reels / AMV / GMV / Logo / Banner
  if (
    scoreKeywords(
      normalized,
      tokens,
      ['youtube', 'youtuber', 'streamer', 'thumbnail', 'thumbnails', 'gfx', 'logo', 'banner', 'reel', 'reels', 'shorts', 'amv', 'gmv', 'montage', 'intro', 'animation', 'motion', 'video'],
      ['youtube thumbnail', 'video edit', 'motion graphics']
    ) >= 1.0
  ) {
    return finalize({
      intent: 'creator_media',
      text: `For creators & streamers${callName}, Roshan has 67+ thumbnails in the Vault and ships fast packs: Thumbnail Bundle (10 high-CTR thumbnails, ₹8,000 / ~$100, 3d), Logo & Brand Kit (vectors + 4:1/55:9 banners, ₹12,000, 5d), Intros & Animated UI (₹9,000, 3d), or Reels & AMV/GMV Pack (10 edits, ₹15,000, 6d). Which format do you need first?`,
      links: [
        { label: 'View 74 Studio Assets (/studio)', to: '/studio' },
        { label: 'Open Services Builder', sectionId: 'ed-services', fallbackId: 'services' },
      ],
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
    });
  }

  // 4F. AI Assistant / Chatbot / ROSA / n8n / MCP / Automation
  if (
    scoreKeywords(
      normalized,
      tokens,
      ['ai', 'chatbot', 'bot', 'assistant', 'rosa', 'llm', 'whisper', 'voice', 'rag', 'n8n', 'mcp', 'automation', 'workflow', 'offline'],
      ['ai assistant', 'custom chatbot', 'local llm', 'project rosa']
    ) >= 1.2
  ) {
    return finalize({
      intent: 'ai_automation',
      text: `AI systems are Roshan's home turf${callName} — he built Project ROSA offline on his RTX 3070 Ti (Llama-2 + Whisper). Options include: Custom AI Web Chatbot (₹15,000 / ~$190, 4d) for lead capture & WhatsApp handoff, n8n & MCP Workflows (₹20,000, 6d) for CRM/email/WhatsApp automation, or a private ROSA-Style AI Companion (₹28,000, 8d) with zero per-token cloud cost!`,
      navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Send on WhatsApp', href: waQuick },
      ],
    });
  }

  // 4G. Recruiter / HR / Hiring / Resume / GitHub
  if (
    scoreKeywords(
      normalized,
      tokens,
      ['recruiter', 'hr', 'hire', 'hiring', 'interview', 'job', 'role', 'position', 'resume', 'cv', 'candidate', 'fulltime', 'salary', 'ctc'],
      ['full time', 'open to work', 'download resume', 'send cv']
    ) >= 1.0
  ) {
    return finalize({
      intent: 'recruiter_hiring',
      text: `Welcome${callName}! Roshan Panday (New Delhi, IST) holds a BCA & MCA (AI & DB Architecture), is pursuing a 3-year LL.B. (Hons.), and has deployed 20+ production systems across React/Vite, Three.js/GSAP, PHP/MySQL, Python/Local LLMs, and n8n/MCP — plus 4x Cisco badges and Honor of Kings India Esports GFX/Moderation. Open to high-impact full-time & contract roles!`,
      links: [
        { label: 'Download Resume PDF', href: resolveAssetUrl('./assets/roshan-resume.pdf') },
        { label: 'Inspect Showcase (/work)', to: '/work' },
        { label: 'Jump to Certifications', sectionId: 'ed-credentials', fallbackId: 'certificates' },
      ],
      actions: [
        { type: 'whatsapp', label: 'Message on WhatsApp', href: waQuick },
      ],
    });
  }

  // 4H. Broad "I need a website / portfolio / design" (Ask 1 natural follow-up!)
  if (/\b(website|site|web\s+app|portfolio|landing\s+page)\b/i.test(normalized) && !/\b(price|pricing|cost|list|all|pillars)\b/i.test(normalized)) {
    const followUp = updatedProfile.budget || updatedProfile.timeline
      ? `Got it${callName} — for a custom site${updatedProfile.budget ? ` around ${updatedProfile.budget}` : ''}${updatedProfile.timeline ? ` (${updatedProfile.timeline})` : ''}, Web Systems starts at Essential (₹10,000, 4d) for 1-page high-conversion sites and Growth (₹25,000, 10d) for 5-page SEO builds. Want to pick your tier or see the 15 live demos?`
      : `Nice${callName}! Roshan builds custom React/WebGL & PHP sites with zero monthly SaaS lock-in (Essential ₹10k · 4d, Growth ₹25k · 10d, Enterprise ₹40k · 21d). Quick question so I recommend the best fit: what's the site for (business, portfolio, or store) and do you have a rough timeline?`;

    return finalize({
      intent: 'broad_website',
      text: followUp,
      links: [
        { label: '15 Live Website Demos (/work)', to: '/work' },
        { label: 'Open Services Builder', sectionId: 'ed-services', fallbackId: 'services' },
      ],
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
      ],
    });
  }

  // -------------------------------------------------------------------------
  // 5. Objections, Policies & Process FAQs (Standard guidance pending written agreement)
  // -------------------------------------------------------------------------

  // 5A. Too expensive / tight budget / discount
  if (/\b(expensive|costly|too\s+high|tight\s+budget|low\s+budget|discount|less\s+price|reduce|cheaper|afford|kam\s+karo|mehnga)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_budget',
      text: `Totally hear you${callName} — no pressure at all. To keep costs lean, you can start with a starter tier like Thumbnail Bundle (₹8,000), Intros & UI (₹9,000), or Web Essential (₹10,000), untick optional add-ons in the Builder, and split payment 50/50 (< ₹10,000) or 30/40/30 milestones. Tell me your rough budget and I'll suggest the cleanest phased scope!`,
      navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
      actions: [{ type: 'whatsapp', label: 'Discuss Scope on WhatsApp', href: waQuick }],
    });
  }

  // 5B. Urgent / ASAP / Fast delivery
  if (/\b(urgent|asap|rush|fast|fastest|quickly|jaldi|turant|deadline|tomorrow|2\s+days)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_urgent',
      text: `We can prioritize urgent timelines cleanly without cutting corners${callName}: Thumbnail Bundles & Intros ship in ~3 days, Essential 1-page sites & AI Web Chatbots in ~4 days, and Brand Kits in ~5 days (as standard guidance pending final written agreement). Rush slots depend on active queue — drop your deadline on WhatsApp and Roshan will confirm exact availability right away.`,
      actions: [
        { type: 'whatsapp', label: 'Check Rush Slot on WhatsApp', href: waQuick },
        { type: 'open_booking', label: BOOK_CTA_LABEL },
      ],
    });
  }

  // 5C. How booking & payment process works
  if (/\b(process|how\s+it\s+works|how\s+to\s+book|booking\s+work|steps|kickoff|start\s+a\s+project|workflow)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_process',
      text: `Here's the simple 5-step flow${callName} (standard guidance pending final written agreement): 1) Pick your base plan + add-ons in Services, 2) Tap "${BOOK_CTA_LABEL}" or WhatsApp to share your brief & preferred IST kickoff slot, 3) Confirm scope & pay the booking token (50% under ₹10k, or 30% on 30/40/30) to lock your slot, 4) Review build milestones & revisions, 5) Final balance & full source-file handover!`,
      actions: [
        { type: 'open_booking', label: BOOK_CTA_LABEL },
        { type: 'whatsapp', label: 'Chat on WhatsApp', href: waQuick },
      ],
    });
  }

  // 5D. Revisions
  if (/\b(revision|revisions|changes|edits|redo|modify)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_revisions',
      text: `All tiers include structured revision rounds${callName} — typically 3 rounds on Essential, 5 on Growth, 6 on Startup Complete, and unlimited asset revisions on the Monthly Creative Retainer (as standard guidance pending final written agreement). Minor tweaks are handled smoothly before final sign-off.`,
    });
  }

  // 5E. Source code & Ownership
  if (/\b(source\s+code|ownership|own\s+the\s+code|ip\s+rights|github\s+repo|psd|figma|saas\s+lock)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_ownership',
      text: `100% client ownership is a core rule here${callName} — zero monthly SaaS lock-in! On completion and final payment, you receive the full source code (React/Vite/PHP/SQL) or layered design files (PSD/Figma/MP4), as standard guidance pending final written agreement.`,
    });
  }

  // 5F. Hosting, Domain & Monthly Fees
  if (/\b(hosting|domain|server|github\s+pages|vercel|netlify|monthly\s+fee|recurring|ssl)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_hosting',
      text: `There are zero monthly agency/SaaS fees from Roshan${callName}. Domain & hosting (Vercel, Netlify, GitHub Pages, or cPanel/VPS) are purchased separately in your own name so you stay in full control — Roshan helps set up and deploy everything cleanly (standard guidance pending final written agreement).`,
    });
  }

  // 5G. Payment methods (UPI / Bank / International)
  if (/\b(payment\s+method|upi|gpay|paytm|phonepe|bank\s+transfer|neft|imps|international|paypal|wise|stripe|currency)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_payment',
      text: `For India, UPI (GPay/PhonePe/Paytm) and IMPS/NEFT bank transfer work smoothly; for international clients, Wise / Stripe / card-friendly USD estimates (~${formatUSD(liveTally.totalUSD)} on your current plan) are supported — exact payment details are shared once scope is confirmed, as standard guidance pending final written agreement.`,
    });
  }

  // 5H. NDA / Confidentiality
  if (/\b(nda|confidential|confidentiality|privacy|secret|non\s+disclosure)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_nda',
      text: `Yes — Roshan treats all client briefs, unreleased builds, and brand assets strictly confidentially and is happy to sign a mutual NDA before kickoff (as standard guidance pending final written agreement).`,
    });
  }

  // 5I. Post-launch support & maintenance
  if (/\b(support|maintenance|after\s+launch|post\s+launch|warranty|bug\s+fix|updates)\b/i.test(normalized)) {
    return finalize({
      intent: 'policy_support',
      text: `Every build includes a post-launch stabilization window for bug fixes and deployment checks, and ongoing retainers or 1-year priority support are included in packages like Business All-In or available as an add-on (standard guidance pending final written agreement).`,
    });
  }

  // 5J. Call / WhatsApp / Direct Contact
  if (/\b(whatsapp|call|phone|number|email|mail|reach|talk\s+to\s+roshan|meet|zoom|google\s+meet)\b/i.test(normalized)) {
    return finalize({
      intent: 'contact_direct',
      text: `You can reach Roshan directly on WhatsApp (+91 87001 05930) or email pandayroshan99@gmail.com (IST, New Delhi)${callName}. Tap below to open a pre-filled WhatsApp chat or book a kickoff slot!`,
      actions: [
        { type: 'whatsapp', label: 'Chat on WhatsApp', href: waQuick },
        { type: 'open_booking', label: BOOK_CTA_LABEL },
      ],
    });
  }

  // 5K. Proof / Past work / Reviews / Demos
  if (/\b(proof|past\s+work|previous\s+work|examples|samples|reviews|testimonials|portfolio\s+work|projects|demos)\b/i.test(normalized)) {
    return finalize({
      intent: 'proof_work',
      text: `Roshan has 20+ deployed projects (including Blue Heaven Camp, Juris Global Legal, KAIZEN Streetwear, Project ROSA), 15 live interactive demos in Showcase, 43 Playground widgets, and 74 Studio assets including official Honor of Kings (India) & Gangstar: Mirage City GFX!`,
      links: [
        { label: '15 Website Demos (/work)', to: '/work' },
        { label: '74 Studio Assets (/studio)', to: '/studio' },
        { label: '43 Widgets (/playground)', to: '/playground' },
      ],
    });
  }

  // -------------------------------------------------------------------------
  // 6. General Services & Pricing Overview
  // -------------------------------------------------------------------------
  const servicesScore = scoreKeywords(
    normalized,
    tokens,
    ['service', 'services', 'pricing', 'price', 'package', 'packages', 'tier', 'tiers', 'offer', 'offers', 'rate', 'rates', 'cost', 'plan', 'plans', 'pillar', 'pillars'],
    ['what do you offer', 'services and pricing', 'how much do you charge']
  );

  if (servicesScore >= 1.0) {
    return finalize({
      intent: 'services_overview',
      text: `Roshan offers 5 core pillars${callName}: 1) Web Systems (₹10k–₹40k · 4–21d), 2) Animation & Motion (₹9k–₹22k · 3–6d), 3) Esports & Brand GFX (₹8k–₹35k · 3–30d), 4) AI Assistants & Auto (₹15k–₹28k · 4–8d), and 5) Combined Offers (₹35k–₹95k · save up to ₹40k). Your current Builder selection is ${liveTally.category} — ${liveTally.planName} (${formatINR(liveTally.totalINR)}). Which area fits what you need?`,
      navigateTo: { sectionId: 'ed-services', fallbackId: 'services', label: 'Services' },
      chips: [
        { label: 'Tally My Selected Plan', prompt: 'Tally my selected plan' },
        { label: 'Website Recommendation', prompt: 'I need a website' },
        { label: 'GFX & Thumbnails', prompt: 'Tell me about thumbnails and GFX' },
        { label: 'AI Chatbot / ROSA', prompt: 'Tell me about AI assistants' },
      ],
    });
  }

  // -------------------------------------------------------------------------
  // 7. About Roshan / Education / Tech Stack / Location
  // -------------------------------------------------------------------------
  const aboutScore = scoreKeywords(
    normalized,
    tokens,
    ['roshan', 'panday', 'who', 'about', 'education', 'degree', 'bca', 'mca', 'llb', 'law', 'location', 'delhi', 'india', 'ist', 'stack', 'tech', 'skills', 'gpu', '3070', 'hardware', 'experience'],
    ['who is roshan', 'about roshan', 'tech stack', 'where is he based']
  );

  if (aboutScore >= 1.0) {
    return finalize({
      intent: 'about_roshan',
      text: `Roshan Panday is a New Delhi (IST) Systems Architect, Full-Stack Developer & Esports GFX Designer. He holds a BCA & MCA (AI & DB Architecture), is pursuing a 3-year LL.B. (Hons.), holds 4x Cisco Security/Networking badges, and builds across React/Vite, Three.js, GSAP, Matter.js, Zustand, PHP/MySQL, Python/Local AI (RTX 3070 Ti), n8n/MCP, and DaVinci/CapCut GFX.`,
      links: [
        { label: 'About Section', sectionId: 'ed-about', fallbackId: 'about' },
        { label: 'Story Timeline', sectionId: 'ed-journey', fallbackId: 'story' },
        { label: 'Download Resume PDF', href: resolveAssetUrl('./assets/roshan-resume.pdf') },
      ],
    });
  }

  // -------------------------------------------------------------------------
  // 8. Playground / Interactive Demos
  // -------------------------------------------------------------------------
  if (/\b(playground|widget|widgets|game|games|physics|32\s*widget|43\s*widget|interactive)\b/i.test(normalized)) {
    return finalize({
      intent: 'playground_info',
      text: `The Interactive Playground packs 43 live physics, game, audio & data-viz widgets built right in React/Canvas/Matter.js${callName}, and Showcase (/work) has 15 full interactive website demos! Want to jump in?`,
      links: [
        { label: 'Open Playground (/playground)', to: '/playground' },
        { label: 'Open 15 Demos (/work)', to: '/work' },
      ],
    });
  }

  // -------------------------------------------------------------------------
  // 9. Greetings & Small Talk
  // -------------------------------------------------------------------------
  if (/\b(joke|funny|laugh|humor)\b/i.test(normalized)) {
    return finalize({
      intent: 'joke',
      text: pickVariant([
        `Why do web developers love dark mode${callName}? Because light attracts bugs! Speaking of clean builds, need help exploring Roshan's work or pricing?`,
        `A client asked Roshan for a website with zero SaaS fees, sub-2s speed, and local AI. Roshan didn't tell a joke — he actually shipped it! Want to see the live demos?`,
      ], turn),
      chips: DEFAULT_CHIPS.slice(0, 4),
    });
  }

  if (/\b(are\s+you\s+real|who\s+made\s+you|how\s+do\s+you\s+work|what\s+are\s+you|what\s+can\s+you\s+do)\b/i.test(normalized)) {
    return finalize({
      intent: 'meta_rosa',
      text: `I'm ROSA AI — an offline, zero-API studio companion Roshan built right into this portfolio! I can remember your project goals, recommend exact packages & timelines, tally your live Services quote with token splits, switch live site themes, jump you to any section, and pre-fill your booking or WhatsApp handoff.`,
      chips: DEFAULT_CHIPS,
    });
  }

  if (/\b(kaise\s+ho|how\s+are\s+you|how\s+r\s+u|whats\s+up|what's\s+up|sup|kya\s+haal|how\s+is\s+it\s+going)\b/i.test(normalized)) {
    return finalize({
      intent: 'smalltalk_howru',
      text: pickVariant([
        `Doing great${callName} — running fast and zero-latency right in your browser! How's your day going, and what can I help you explore or build today?`,
        `Sab badhiya${callName}! Ready to help you check out Roshan's projects, calculate a quote, or jump around the site. What brings you here?`,
      ], turn),
      chips: DEFAULT_CHIPS.slice(0, 4),
    });
  }

  if (/^(hi|hello|hey|yo|namaste|salam|hola|hii+|heyy+|good\s+morning|good\s+afternoon|good\s+evening|good\s+night|bhai|bro)[!.\s]*$/i.test(cleaned)) {
    const { label } = getTimeOfDayGreeting();
    return finalize({
      intent: 'greeting',
      asksForName: !name,
      text: name
        ? pickVariant([
            `${label}, ${name}! Good to chat — looking to plan a build, check your live tally, or browse Roshan's work?`,
            `Hey ${name}! ${label}. What can I guide you to right now — Services, Work, Playground, or a quick estimate?`,
          ], turn)
        : pickVariant([
            `${label}! Welcome to Roshan's studio. What brought you here today — a project idea, hiring, or exploring? (And what's your name?)`,
            `Hey there, ${label.toLowerCase()}! I'm ROSA AI. Tell me what you're looking for today (or drop your name so I know who I'm chatting with!).`,
          ], turn),
      chips: DEFAULT_CHIPS,
    });
  }

  if (/\b(thanks|thank\s+you|thx|ty|appreciated|helpful)\b/i.test(normalized)) {
    return finalize({
      intent: 'thanks',
      text: pickVariant([
        `Anytime${callName}! If you want to lock in a quote, switch themes, or message Roshan on WhatsApp, I'm right here.`,
        `You're super welcome${callName}! Let me know whenever you want a live tally or want to explore another section.`,
      ], turn),
      chips: [
        { label: 'Tally My Plan', prompt: 'Tally my selected plan' },
        { label: BOOK_CTA_LABEL, action: 'open_booking' },
      ],
    });
  }

  if (/^(bye|goodbye|see\s+ya|cya|take\s+care|tata|alvida)[!.\s]*$/i.test(cleaned)) {
    return finalize({
      intent: 'bye',
      text: `Take care${callName}! Whenever you're ready to build, Roshan is one tap away on WhatsApp (+91 87001 05930) or pandayroshan99@gmail.com.`,
      actions: [{ type: 'whatsapp', label: 'Save WhatsApp Link', href: waQuick }],
    });
  }

  if (/^(ok|okay|nice|cool|awesome|great|hmm|achha|sahi|alright|got\s+it)[!.\s]*$/i.test(cleaned)) {
    return finalize({
      intent: 'ack',
      text: pickVariant([
        `Awesome${callName}! Want to check your live quote tally, browse the 15 demos in /work, or book a kickoff slot?`,
        `Gotcha${callName}. You're currently viewing ${activeRoute === '/' ? `the ${activeSectionLabel} section` : activeRoute} — want me to jump you anywhere or tally your selected plan?`,
      ], turn),
      chips: DEFAULT_CHIPS.slice(0, 4),
    });
  }

  // -------------------------------------------------------------------------
  // 10. Guide Me & Smart Fallback (Never Dead-End!)
  // -------------------------------------------------------------------------
  if (/\b(guide\s*me|tour|help\s*me\s*choose|where\s*do\s*i\s*start|start\s*tour)\b/i.test(normalized)) {
    return finalize({
      intent: 'guide_me',
      text: `Happy to guide you${callName}! Pick whichever fits best right now: 1) Need a website, motion edit, GFX pack, or AI bot? Check Services & live quote tally. 2) Want proof first? Peek at Work, 15 live demos (/work), or 74 Studio assets (/studio). 3) Hiring or curious? Try the 43 Playground widgets or grab Roshan's Resume!`,
      chips: [
        { label: 'Explore Services', prompt: 'Show me services and pricing' },
        { label: '15 Website Demos (/work)', prompt: 'Take me to showcase demos' },
        { label: 'Esports & GFX Proof', prompt: 'Tell me about Honor of Kings and GFX work' },
        { label: '43 Playground Widgets', prompt: 'Take me to the Playground' },
      ],
    });
  }

  // Compute 2 closest topic guesses for warm fallback
  const guessCandidates = [
    {
      label: 'Websites & Pricing',
      prompt: 'Show me services and pricing',
      score: scoreKeywords(normalized, tokens, ['web', 'site', 'app', 'store', 'cost', 'plan', 'build', 'design', 'develop']),
    },
    {
      label: 'Esports & GFX / Thumbnails',
      prompt: 'Tell me about Honor of Kings and GFX work',
      score: scoreKeywords(normalized, tokens, ['game', 'gaming', 'art', 'graphic', 'yt', 'channel', 'stream', 'discord', 'edit']),
    },
    {
      label: 'AI Assistants & Automation',
      prompt: 'Tell me about AI assistants',
      score: scoreKeywords(normalized, tokens, ['smart', 'auto', 'gpt', 'model', 'agent', 'voice', 'script', 'bot']),
    },
    {
      label: 'About Roshan & Hiring',
      prompt: 'Tell me about Roshan and hiring',
      score: scoreKeywords(normalized, tokens, ['college', 'study', 'degree', 'skill', 'code', 'react', 'python', 'career']),
    },
  ].sort((a, b) => b.score - a.score);

  const topGuesses = guessCandidates.slice(0, 2);

  return finalize({
    intent: 'fallback',
    text: `I might have missed a detail there${callName} — I'm Roshan's offline guide so I'm sharpest on his work, pricing, GFX, AI builds, and booking. Were you leaning toward ${topGuesses[0].label} or ${topGuesses[1].label}?`,
    chips: [
      { label: topGuesses[0].label, prompt: topGuesses[0].prompt },
      { label: topGuesses[1].label, prompt: topGuesses[1].prompt },
      { label: 'Explore Services', prompt: 'Show me services and pricing' },
      { label: 'Guide Me', prompt: 'Guide me' },
      { label: 'Ask on WhatsApp', action: 'whatsapp_direct', href: waQuick },
    ],
  });
}
