import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { pricingTiers as defaultPricing, addonsData as defaultAddons, servicesData as defaultServices, projectsData } from './data'

export const useStore = create(
  persist(
    (set) => ({
      // --- UI State ---
      isMobile: false,
      setIsMobile: (val) => set({ isMobile: val }),
      
      activeService: null,
      setActiveService: (val) => set({ activeService: val }),

      activeProject: null,
      setActiveProject: (val) => set({ activeProject: val }),

      chatOpen: false,
      setChatOpen: (val) => set({ chatOpen: val }),

      chatHint: "How can I help you?",
      setChatHint: (val) => set({ chatHint: val }),

      // Global Reset
      closeModals: () => set({ activeService: null, activeProject: null }),

      // --- CMS Data State ---
      pricingTiers: defaultPricing,
      setPricingTiers: (newTiers) => set({ pricingTiers: newTiers }),

      addonsData: defaultAddons,
      setAddonsData: (newAddons) => set({ addonsData: newAddons }),
      
      extraPageRateInr: 5000,
      setExtraPageRateInr: (rate) => set({ extraPageRateInr: rate, extraPageRate: rate }),

      extraPageRateUsd: 65,
      setExtraPageRateUsd: (rate) => set({ extraPageRateUsd: rate }),

      extraPageRate: 5000,
      setExtraPageRate: (rate) => set({ extraPageRate: rate, extraPageRateInr: rate }),
      
      currency: 'INR',
      setCurrency: (curr) => set({ currency: curr }),

      contactWhatsapp: "918700105930",
      setContactWhatsapp: (val) => set({ contactWhatsapp: val }),

      servicesData: defaultServices,
      setServicesData: (data) => set({ servicesData: data }),

      portfolioData: projectsData,
      setPortfolioData: (data) => set({ portfolioData: data }),

      adminMode: false,
      setAdminMode: (val) => set({ adminMode: val }),

      // --- Server Sync Actions ---
      loadFromServer: async () => {
        try {
          const res = await fetch('./sync.php')
          if (!res.ok) return
          const data = await res.json()
          if (data && !data.error) {
            set({
              pricingTiers: data.pricingTiers || defaultPricing,
              addonsData: data.addonsData || defaultAddons,
              extraPageRateInr: data.extraPageRateInr || 5000,
              extraPageRateUsd: data.extraPageRateUsd || 65,
              extraPageRate: data.extraPageRate || data.extraPageRateInr || 5000,
              currency: data.currency || 'INR',
              contactWhatsapp: data.contactWhatsapp || "918700105930",
              servicesData: data.servicesData || defaultServices,
              portfolioData: data.portfolioData || projectsData
            })
          }
        } catch (e) {
          console.error("Failed to load from server:", e)
        }
      },

      saveToServer: async (password) => {
        const state = useStore.getState()
        const payload = {
          auth: password,
          pricingTiers: state.pricingTiers,
          addonsData: state.addonsData,
          extraPageRateInr: state.extraPageRateInr,
          extraPageRateUsd: state.extraPageRateUsd,
          extraPageRate: state.extraPageRate,
          currency: state.currency,
          contactWhatsapp: state.contactWhatsapp,
          servicesData: state.servicesData,
          portfolioData: state.portfolioData
        }

        try {
          const res = await fetch('./sync.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          })
          const result = await res.json()
          return result // { success: true } or { error: '...' }
        } catch (e) {
          return { error: e.message }
        }
      }
    }),
    {
      name: 'ignite-cms-storage',
      partialize: (state) => ({ 
        pricingTiers: state.pricingTiers, 
        addonsData: state.addonsData, 
        extraPageRateInr: state.extraPageRateInr,
        extraPageRateUsd: state.extraPageRateUsd,
        extraPageRate: state.extraPageRate, 
        currency: state.currency,
        contactWhatsapp: state.contactWhatsapp, 
        servicesData: state.servicesData, 
        portfolioData: state.portfolioData 
      }),
    }
  )
)
