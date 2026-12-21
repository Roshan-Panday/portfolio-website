import { create } from 'zustand';
import { normalizeStudioAssets } from '../utils/normalizeStudioAsset';

export const SEED_ASSETS = [
  {
    id: 'asset-seed-1',
    title: 'YouTube Esports Channel Header',
    description: 'Ultra-wide header banner optimized for YouTube channel brand banner with 4:1 aspect ratio.',
    src: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1600&q=80',
    orientationGroup: 'Ultra-Wide',
    aspectRatio: '4:1',
    platformTag: 'YouTube',
    fit: 'contain',
    createdAt: '2026-07-20T10:00:00Z'
  },
  {
    id: 'asset-seed-2',
    title: 'Google Form Event Registration Banner',
    description: 'High-definition Google Form header banner formatted to 55:9 ultra-wide ratio with zero side cropping.',
    src: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80',
    orientationGroup: 'Ultra-Wide',
    aspectRatio: '55:9',
    platformTag: 'Google Form',
    fit: 'contain',
    createdAt: '2026-07-21T11:30:00Z'
  },
  {
    id: 'asset-seed-3',
    title: 'Blue Heaven Camp Event Thumbnail',
    description: 'Full HD 16:9 landscape banner for main event promotion.',
    src: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    orientationGroup: 'Landscape',
    aspectRatio: '16:9',
    platformTag: 'General',
    fit: 'contain',
    createdAt: '2026-07-22T09:15:00Z'
  },
  {
    id: 'asset-seed-4',
    title: 'Bhandari Adventure Safari Cover',
    description: 'Classic 4:3 landscape format image for community announcements.',
    src: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
    orientationGroup: 'Landscape',
    aspectRatio: '4:3',
    platformTag: 'Discord',
    fit: 'contain',
    createdAt: '2026-07-23T14:20:00Z'
  },
  {
    id: 'asset-seed-5',
    title: 'Juris Global Legal Header',
    description: '3:2 landscape photograph for corporate LinkedIn media update.',
    src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    orientationGroup: 'Landscape',
    aspectRatio: '3:2',
    platformTag: 'LinkedIn',
    fit: 'contain',
    createdAt: '2026-07-24T16:45:00Z'
  },
  {
    id: 'asset-seed-6',
    title: 'KAIZEN Streetwear Drop Story',
    description: 'Vertical 9:16 mobile story graphic tailored for Instagram reels and stories.',
    src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
    orientationGroup: 'Portrait',
    aspectRatio: '9:16',
    platformTag: 'Instagram',
    fit: 'contain',
    createdAt: '2026-07-25T12:00:00Z'
  },
  {
    id: 'asset-seed-7',
    title: 'Gaming Tournament Poster',
    description: '2:3 portrait poster layout for esports tournament series.',
    src: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1000&q=80',
    orientationGroup: 'Portrait',
    aspectRatio: '2:3',
    platformTag: 'Gaming Community',
    fit: 'contain',
    createdAt: '2026-07-26T08:30:00Z'
  },
  {
    id: 'asset-seed-8',
    title: 'Project ROSA Avatar & Stamp',
    description: '1:1 square profile badge for Discord and Twitch avatar overlay.',
    src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
    orientationGroup: 'Square',
    aspectRatio: '1:1',
    platformTag: 'Discord',
    fit: 'contain',
    createdAt: '2026-07-26T15:10:00Z'
  },
  {
    id: 'asset-seed-9',
    title: 'Master of Computer Applications (MCA) Degree',
    description: 'Official degree certificate document formatted to standard A4 vertical document aspect ratio.',
    src: 'https://images.unsplash.com/photo-1589330694653-aded6fac0244?auto=format&fit=crop&w=1000&q=80',
    orientationGroup: 'Document / Cert',
    aspectRatio: 'Auto / A4',
    platformTag: 'General',
    fit: 'contain',
    createdAt: '2026-07-27T10:00:00Z'
  },
  {
    id: 'asset-seed-10',
    title: 'Twitch Stream Overlay & HUD (21:9)',
    description: 'Custom 21:9 ultrawide monitor gaming stream HUD element.',
    src: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=1600&q=80',
    orientationGroup: 'Custom',
    aspectRatio: 'Custom (21:9)',
    customRatio: '21:9',
    platformTag: 'Twitch',
    fit: 'contain',
    createdAt: '2026-07-27T11:20:00Z'
  }
];

export const DEFAULT_STUDIO_ASSETS = [
  { id: 't1', title: 'Creative Content 1', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/1.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/1.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't2', title: 'Creative Content 2', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/2.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/2.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't3', title: 'Creative Content 3', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/3.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/3.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't4', title: 'Creative Content 4', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t4.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t4.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't5', title: 'Creative Content 5', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t5.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t5.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't6', title: 'Creative Content 6', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t6.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t6.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't7', title: 'Creative Content 7', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t7.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t7.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't8', title: 'Creative Content 8', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t8.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t8.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't9', title: 'Creative Content 9', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t9.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t9.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't10', title: 'Creative Content 10', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t10.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t10.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't11', title: 'Creative Content 11', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t11.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t11.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't12', title: 'Creative Content 12', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/4 by 1/t12.webp', imgUrl: './assets/img/project-thumbnails/4 by 1/t12.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't13', title: 'Creative Content 13', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t13.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t13.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't14', title: 'Creative Content 14', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t14.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t14.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't15', title: 'Creative Content 15', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t15.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t15.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't16', title: 'Creative Content 16', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t16.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t16.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't17', title: 'Creative Content 17', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t17.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t17.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't18', title: 'Creative Content 18', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t18.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t18.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't19', title: 'Creative Content 19', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/12.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/12.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' },
  { id: 't20', title: 'Creative Content 20', description: 'High-conversion thumbnail / creative asset.', src: './assets/img/project-thumbnails/16 by 9/t20.webp', imgUrl: './assets/img/project-thumbnails/16 by 9/t20.webp', category: 'Thumbnails', orientationGroup: 'Landscape', aspectRatio: '16:9', platformTag: 'YouTube', fit: 'contain' }
];

const getInitialCachedAssets = () => {
  try {
    const cached = localStorage.getItem('rp_cached_assets');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Error reading cached assets:', e);
  }
  return SEED_ASSETS;
};

// LocalStorage key for persisting CMS edits locally
const CACHE_KEY_PORTFOLIO = 'rp_cached_portfolio_data';

const persistDataToStorage = (updatedData) => {
  try {
    localStorage.setItem(CACHE_KEY_PORTFOLIO, JSON.stringify(updatedData));
  } catch (e) {
    console.error('Failed to save to LocalStorage:', e);
  }
};

export const usePortfolioStore = create((set, get) => ({
  // Data State
  data: null,
  loading: true,

  // Studio & Asset State
  selectedStudioAsset: null,
  setSelectedStudioAsset: (asset) => set({ selectedStudioAsset: asset }),

  isAssetEditModalOpen: false,
  setAssetEditModalOpen: (isOpen) => set({ isAssetEditModalOpen: isOpen }),

  assetToEdit: null,
  setAssetToEdit: (asset) => set({ assetToEdit: asset }),

  // Asset CRUD Actions
  addAsset: (newAsset) => set((state) => {
    const currentAssets = state.data?.assets || getInitialCachedAssets();
    const updatedAssets = [newAsset, ...currentAssets];
    const updatedData = { ...(state.data || {}), assets: updatedAssets };
    try {
      localStorage.setItem('rp_cached_assets', JSON.stringify(updatedAssets));
      persistDataToStorage(updatedData);
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
    return { data: updatedData };
  }),

  updateAsset: (id, updatedFields) => set((state) => {
    const currentAssets = state.data?.assets || getInitialCachedAssets();
    const updatedAssets = currentAssets.map((a) =>
      a.id === id ? { ...a, ...updatedFields } : a
    );
    const updatedData = { ...(state.data || {}), assets: updatedAssets };
    try {
      localStorage.setItem('rp_cached_assets', JSON.stringify(updatedAssets));
      persistDataToStorage(updatedData);
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
    return { data: updatedData };
  }),

  deleteAsset: (id) => set((state) => {
    const currentAssets = state.data?.assets || getInitialCachedAssets();
    const updatedAssets = currentAssets.filter((a) => a.id !== id);
    const updatedData = { ...(state.data || {}), assets: updatedAssets };
    try {
      localStorage.setItem('rp_cached_assets', JSON.stringify(updatedAssets));
      persistDataToStorage(updatedData);
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
    return { data: updatedData };
  }),

  // Mode state
  recruiterMode: false,
  toggleRecruiterMode: (val) => set((state) => ({ recruiterMode: val !== undefined ? val : !state.recruiterMode })),

  // Modals & Active selections
  selectedProject: null,
  setSelectedProject: (project) => set({ selectedProject: project }),

  selectedMedia: null,
  setSelectedMedia: (media) => set({ selectedMedia: media }),

  // Pricing & Services Atelier State
  activeServiceCategory: 'web',
  setActiveServiceCategory: (cat) => set({ activeServiceCategory: cat, extraPages: 0 }),

  extraPages: 0,
  setExtraPages: (count) => set({ extraPages: Math.max(0, count) }),
  incrementExtraPages: () => set((state) => ({ extraPages: state.extraPages + 1 })),
  decrementExtraPages: () => set((state) => ({ extraPages: Math.max(0, state.extraPages - 1) })),

  selectedPackage: null,
  setSelectedPackage: (pkg) => set({ selectedPackage: pkg }),

  activeAddons: ['addon-seo'], // Default selected addon
  toggleAddon: (addonId) => set((state) => {
    const exists = state.activeAddons.includes(addonId);
    if (exists) {
      return { activeAddons: state.activeAddons.filter((id) => id !== addonId) };
    } else {
      return { activeAddons: [...state.activeAddons, addonId] };
    }
  }),
  clearAddons: () => set({ activeAddons: [] }),

  currency: 'INR',
  setCurrency: (curr) => set({ currency: curr }),

  extraPageRateInr: 3500,
  setExtraPageRateInr: (rate) => set({ extraPageRateInr: rate, extraPageRate: rate }),

  extraPageRateUsd: 44,
  setExtraPageRateUsd: (rate) => set({ extraPageRateUsd: rate }),

  extraPageRate: 3500,
  setExtraPageRate: (rate) => set({ extraPageRate: rate, extraPageRateInr: rate }),

  // Shared live quote state synced between ServicesAndBuilder, ROSA AI & OrderBookingModal
  liveQuote: {
    categoryId: 'web',
    category: 'Web Systems',
    selectedTier: 'Essential',
    planPriceINR: 10000,
    planPriceUSD: 125,
    extraPages: 0,
    perPageRate: 3500,
    perPageRateUSD: 44,
    activeAddons: [
      {
        id: 'addon-seo',
        title: 'Technical SEO & Schema Optimization',
        priceINR: 7000,
        priceUSD: 90,
        days: 2,
      },
    ],
    totalINR: 17000,
    totalUSD: 215,
    estimatedDays: 6,
  },
  setLiveQuote: (quote) => set({ liveQuote: quote }),

  // Modals visibility
  isOrderModalOpen: false,
  toggleOrderModal: (val) => set((state) => ({ isOrderModalOpen: val !== undefined ? val : !state.isOrderModalOpen })),

  // Optional non-intrusive prefill passed by ROSA AI when opening OrderBookingModal
  orderPrefill: null,
  setOrderPrefill: (prefill) => set({ orderPrefill: prefill }),
  clearOrderPrefill: () => set({ orderPrefill: null }),

  isCmsOpen: false,
  toggleCmsModal: (val) => set((state) => ({ isCmsOpen: val !== undefined ? val : !state.isCmsOpen })),

  isDocGenOpen: false,
  toggleDocGenModal: (val) => set((state) => ({ isDocGenOpen: val !== undefined ? val : !state.isDocGenOpen })),

  isExitIntentOpen: false,
  toggleExitIntentModal: (val) => set((state) => ({ isExitIntentOpen: val !== undefined ? val : !state.isExitIntentOpen })),

  // Ref-counted suppression for the closed ROSA AI floating pill while fullscreen modals/demos are open
  hideRosaTriggerCount: 0,
  pushHideRosaTrigger: () => set((state) => ({ hideRosaTriggerCount: state.hideRosaTriggerCount + 1 })),
  popHideRosaTrigger: () => set((state) => ({ hideRosaTriggerCount: Math.max(0, state.hideRosaTriggerCount - 1) })),

  // Admin CMS auth & sync
  isAdminAuthed: false,
  setAdminAuthed: (authed) => set({ isAdminAuthed: authed }),

  githubPat: localStorage.getItem('rp_github_pat') || '',
  setGithubPat: (pat) => {
    localStorage.setItem('rp_github_pat', pat);
    set({ githubPat: pat });
  },

  // Async data fetcher
  fetchPortfolioData: async () => {
    set({ loading: true });
    try {
      // Try base relative path first, fallback to root path
      const base = import.meta.env.BASE_URL || '/';
      const url = `${base.endsWith('/') ? base : base + '/'}portfolioData.json`;
      let res = await fetch(url);
      if (!res.ok) {
        res = await fetch('/portfolioData.json');
      }
      if (res.ok) {
        const json = await res.json();
        // Check local storage overrides for portfolio data
        let finalData = json;
        try {
          const cachedPortfolio = localStorage.getItem(CACHE_KEY_PORTFOLIO);
          if (cachedPortfolio) {
            const parsed = JSON.parse(cachedPortfolio);
            if (parsed && typeof parsed === 'object') {
              finalData = { ...json, ...parsed };
            }
          }
        } catch (e) {
          console.error('Error reading cached portfolio data:', e);
        }

        // Persist/Seed assets check
        const cachedAssets = getInitialCachedAssets();
        finalData.assets = (cachedAssets && cachedAssets.length > 0) ? cachedAssets : (finalData.assets && finalData.assets.length > 0 ? finalData.assets : SEED_ASSETS);
        
        // Studio assets check & normalization
        const rawStudio = (finalData.studioAssets && finalData.studioAssets.length > 0) ? finalData.studioAssets : DEFAULT_STUDIO_ASSETS;
        finalData.studioAssets = normalizeStudioAssets(rawStudio);

        // Ensure cached assets saved if defaulted
        try {
          localStorage.setItem('rp_cached_assets', JSON.stringify(finalData.assets));
        } catch (e) {
          console.error(e);
        }

        set({ data: finalData, loading: false });
        if (finalData.services?.[0]?.packages?.[0]) {
          set({ selectedPackage: finalData.services[0].packages[0] });
        }
      } else {
        console.error('Failed to fetch portfolioData.json');
        const fallbackAssets = getInitialCachedAssets();
        const normalizedStudio = normalizeStudioAssets(DEFAULT_STUDIO_ASSETS);
        set({ data: { assets: fallbackAssets, studioAssets: normalizedStudio }, loading: false });
      }
    } catch (err) {
      console.error('Error loading portfolioData.json:', err);
      const fallbackAssets = getInitialCachedAssets();
      const normalizedStudio = normalizeStudioAssets(DEFAULT_STUDIO_ASSETS);
      set({ data: { assets: fallbackAssets, studioAssets: normalizedStudio }, loading: false });
    }
  },

  // State update helpers for CMS
  updateProfile: (newProfile) => set((state) => {
    const updatedProfile = { ...state.data?.profile, ...newProfile };
    const updatedData = { ...(state.data || {}), profile: updatedProfile };
    persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updatePricingTiers: (categoryServiceId, newPackages) => set((state) => {
    const updatedServices = state.data?.services?.map((svc) =>
      svc.id === categoryServiceId ? { ...svc, packages: newPackages } : svc
    ) || [];
    const updatedData = { ...(state.data || {}), services: updatedServices };
    persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updateAddonsList: (newAddons) => set((state) => {
    const updatedData = { ...(state.data || {}), addons: newAddons };
    persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updateCertificatesList: (newCerts) => set((state) => {
    const updatedData = { ...(state.data || {}), certificates: newCerts };
    persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updateProjects: (newProjects) => set((state) => {
    const updatedData = state.data ? { ...state.data, projects: newProjects } : state.data;
    if (updatedData) persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updateServices: (newServices) => set((state) => {
    const updatedData = state.data ? { ...state.data, services: newServices } : state.data;
    if (updatedData) persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updateAddons: (newAddons) => set((state) => {
    const updatedData = state.data ? { ...state.data, addons: newAddons } : state.data;
    if (updatedData) persistDataToStorage(updatedData);
    return { data: updatedData };
  }),

  updateDynamicPages: (newPages) => set((state) => {
    const updatedData = state.data ? { ...state.data, dynamicPages: newPages } : state.data;
    if (updatedData) persistDataToStorage(updatedData);
    return { data: updatedData };
  })
}));

