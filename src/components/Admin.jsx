import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import { projectsData } from '../data'

export default function Admin() {
  const adminMode = useStore(state => state.adminMode)
  const setAdminMode = useStore(state => state.setAdminMode)
  
  const pricingTiers = useStore(state => state.pricingTiers)
  const setPricingTiers = useStore(state => state.setPricingTiers)
  const addonsData = useStore(state => state.addonsData)
  const setAddonsData = useStore(state => state.setAddonsData)
  const extraPageRate = useStore(state => state.extraPageRate)
  const extraPageRateInr = useStore(state => state.extraPageRateInr) || 5000
  const setExtraPageRateInrGlobal = useStore(state => state.setExtraPageRateInr)
  const extraPageRateUsd = useStore(state => state.extraPageRateUsd) || 65
  const setExtraPageRateUsdGlobal = useStore(state => state.setExtraPageRateUsd)
  const setExtraPageRateGlobal = useStore(state => state.setExtraPageRate)
  const contactWhatsappGlobal = useStore(state => state.contactWhatsapp)
  const setContactWhatsappGlobal = useStore(state => state.setContactWhatsapp)
  const servicesData = useStore(state => state.servicesData)
  const setServicesDataGlobal = useStore(state => state.setServicesData)
  const portfolioDataGlobal = useStore(state => state.portfolioData) || projectsData
  const setPortfolioDataGlobal = useStore(state => state.setPortfolioData)
  const loadFromServer = useStore(state => state.loadFromServer)

  const [localTiers, setLocalTiers] = useState(pricingTiers)
  const [localAddons, setLocalAddons] = useState(addonsData)
  const [localPageRate, setLocalPageRate] = useState(extraPageRateInr)
  const [localPageRateUsd, setLocalPageRateUsd] = useState(extraPageRateUsd)
  const [localContact, setLocalContact] = useState(contactWhatsappGlobal)
  const [localServices, setLocalServices] = useState(servicesData || [])
  const [localPortfolio, setLocalPortfolio] = useState(portfolioDataGlobal)

  // Auth & UI States
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [activeTab, setActiveTab] = useState('portfolio')

  useEffect(() => {
    if (adminMode) {
      setLocalTiers(pricingTiers)
      setLocalAddons(addonsData)
      setLocalPageRate(extraPageRateInr || extraPageRate)
      setLocalPageRateUsd(extraPageRateUsd)
      setLocalContact(contactWhatsappGlobal)
      setLocalPortfolio(portfolioDataGlobal)
      if (servicesData) setLocalServices(servicesData)
    } else {
      setPassword('')
      setUserId('')
    }
  }, [adminMode, pricingTiers, addonsData, extraPageRate, extraPageRateInr, extraPageRateUsd, contactWhatsappGlobal, servicesData, portfolioDataGlobal])

  if (!adminMode) return null

  const saveToServer = useStore(state => state.saveToServer)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    
    // Update local state first for immediate UI feedback
    setPricingTiers(localTiers)
    setAddonsData(localAddons)
    if (setExtraPageRateInrGlobal) setExtraPageRateInrGlobal(localPageRate)
    if (setExtraPageRateUsdGlobal) setExtraPageRateUsdGlobal(localPageRateUsd)
    setExtraPageRateGlobal(localPageRate)
    setContactWhatsappGlobal(localContact)
    setServicesDataGlobal(localServices)
    setPortfolioDataGlobal(localPortfolio)
    
    // Sync to server
    const result = await saveToServer(password)
    
    if (result.success) {
      // Re-load from server to ensure perfect sync (and bust any local state issues)
      await loadFromServer()
      setIsSaving(false)
      alert('Global Update Successful! Changes are now live for all visitors.')
      // Panel stays open as requested
    } else {
      setIsSaving(false)
      alert('Error saving to server: ' + (result.error || 'Unknown error'))
    }
  }

  const exportJSON = () => {
    const data = { portfolioData: localPortfolio, pricingTiers: localTiers, addonsData: localAddons, extraPageRate: localPageRate, extraPageRateUsd: localPageRateUsd, contactWhatsapp: localContact, servicesData: localServices }
    navigator.clipboard.writeText(JSON.stringify(data, null, 2))
    alert('JSON Schema copied to clipboard!')
  }

  const handleLogin = () => {
    if (userId === 'ignitein' && password === 'node2026@in') {
      setIsAuthenticated(true)
    } else {
      alert('Authentication Failed: Invalid ID or Password')
    }
  }

  // --- CRUD HELPERS ---
  const addProject = () => setLocalPortfolio([{ id: 'proj_' + Date.now(), title: 'New Project', category: 'CATEGORY', img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085', desc: 'Describe the project...', link: '#', github: '#', tech: [] }, ...localPortfolio])
  const removeProject = (index) => { if(window.confirm('Delete this project?')) setLocalPortfolio(localPortfolio.filter((_, i) => i !== index)) }

  const addTier = () => setLocalTiers([...localTiers, { id: 'tier_' + Date.now(), name: 'New Tier', inr: 0, mrp_inr: 0, mrpInr: 0, usd: 0, mrp_usd: 0, mrpUsd: 0, days: 3, desc: 'Description', badge: '' }])
  const removeTier = (index) => { if(window.confirm('Delete this tier?')) setLocalTiers(localTiers.filter((_, i) => i !== index)) }

  const addAddon = () => setLocalAddons([...localAddons, { id: 'addon_' + Date.now(), label: 'New Addon', inr: 0, usd: 0, days: 0 }])
  const removeAddon = (index) => { if(window.confirm('Delete this addon?')) setLocalAddons(localAddons.filter((_, i) => i !== index)) }

  const addService = () => setLocalServices([...localServices, { id: 'svc_' + Date.now(), title: 'New Service', desc: 'Service details...', icon: 'fa-star', color: '#00d4ff' }])
  const removeService = (index) => { if(window.confirm('Delete this service?')) setLocalServices(localServices.filter((_, i) => i !== index)) }

  return (
    <AnimatePresence>
      {adminMode && (
        <motion.div
          className="admin-cms-wrapper"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999999,
            background: 'rgba(5, 5, 12, 0.95)', backdropFilter: 'blur(20px)',
            overflowX: 'hidden', overflowY: 'auto', WebkitOverflowScrolling: 'touch',
            fontFamily: "'Space Grotesk', sans-serif"
          }}
          // PREVENT PARENT SCROLL HIJACKERS FROM EATING THE EVENTS
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
        >
          {/* Absolute guarantee of scrolling: Standard block-level wrapper */}
          <div style={{ padding: 'clamp(20px, 5vh, 60px) clamp(10px, 3vw, 30px)', minHeight: '100vh', display: 'block' }}>
            <motion.div 
              initial={{ y: 50 }} animate={{ y: 0 }} exit={{ y: 50 }}
              style={{ width: '100%', maxWidth: '1000px', margin: '0 auto', background: '#0a0a0f', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '24px', padding: 'clamp(20px, 5vw, 40px)' }}
            >
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', gap: '15px' }}>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(1.2rem, 4vw, 2.2rem)', color: '#fff', margin: 0, flex: 1 }}>Core Operations <span style={{ color: '#00d4ff' }}>Hub</span></h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => { if(window.confirm('This will reload the entire page to clear cache. Save changes first!')) window.location.reload() }} 
                    title="Force Browser Refresh (Clears Cache)"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <i className="fas fa-sync-alt" /> Deep Refresh
                  </button>
                  <button 
                    onClick={() => { if(window.confirm('Exit Admin Panel?')) setAdminMode(false) }} 
                    style={{ background: 'rgba(255,0,110,0.1)', border: '1px solid #ff006e', color: '#ff006e', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}
                  >
                    Exit CMS
                  </button>
                </div>
              </div>

              <>
                {/* TABS CONTROLS */}
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    {[
                      { id: 'portfolio', label: 'Projects' },
                      { id: 'pricing', label: 'Pricing' },
                      { id: 'addons', label: 'calculator Addons' },
                      { id: 'services', label: 'Services' },
                      { id: 'contact', label: 'Global Info' }
                    ].map(tab => (
                      <button 
                        key={tab.id} onClick={() => setActiveTab(tab.id)} 
                        style={{ 
                          background: activeTab === tab.id ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.02)', 
                          border: `1px solid ${activeTab === tab.id ? '#00d4ff' : 'rgba(255,255,255,0.1)'}`, 
                          color: activeTab === tab.id ? '#00d4ff' : '#fff', 
                          padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap', transition: 'all 0.2s' 
                        }}
                      >{tab.label}</button>
                    ))}
                  </div>

                  {/* TAB CONTENT: PORTFOLIO */}
                  {activeTab === 'portfolio' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                        <h3 style={{ margin: 0, color: '#00d4ff' }}>Portfolio Database</h3>
                        <button onClick={addProject} style={{ padding: '8px 16px', background: '#00d4ff', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>+ Add Project</button>
                      </div>
                      
                      {localPortfolio.map((proj, index) => (
                        <div key={proj.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '36px 20px 20px 20px', borderRadius: '12px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                          <button onClick={() => removeProject(index)} style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,0,110,0.1)', border: '1px solid rgba(255,0,110,0.5)', color: '#ff006e', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                          
                          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '12px' }}>
                            <div style={{ flex: '1 1 200px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Title</label>
                              <input value={proj.title} onChange={(e) => { const n = [...localPortfolio]; n[index].title = e.target.value; setLocalPortfolio(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                            </div>
                            <div style={{ flex: '1 1 150px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Category</label>
                              <input value={proj.category} onChange={(e) => { const n = [...localPortfolio]; n[index].category = e.target.value; setLocalPortfolio(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                            </div>
                          </div>

                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Thumbnail / Image URL (Imgur link / Base64)</label>
                          <input value={proj.img} onChange={(e) => { const n = [...localPortfolio]; n[index].img = e.target.value; setLocalPortfolio(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff', padding: '10px', borderRadius: '6px', marginBottom: '12px' }} />
                          
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Description</label>
                          <textarea rows="2" value={proj.desc} onChange={(e) => { const n = [...localPortfolio]; n[index].desc = e.target.value; setLocalPortfolio(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px', marginBottom: '12px', resize: 'vertical' }} />

                          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                            <div style={{ flex: '1 1 200px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Live Link</label>
                              <input value={proj.link} onChange={(e) => { const n = [...localPortfolio]; n[index].link = e.target.value; setLocalPortfolio(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                            </div>
                            <div style={{ flex: '1 1 200px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>GitHub Link</label>
                              <input value={proj.github} onChange={(e) => { const n = [...localPortfolio]; n[index].github = e.target.value; setLocalPortfolio(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB CONTENT: PRICING */}
                  {activeTab === 'pricing' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, color: '#ff006e' }}>Pricing Cards</h3>
                        <button onClick={addTier} style={{ padding: '8px 16px', background: '#ff006e', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>+ Add Tier</button>
                      </div>

                      {localTiers.map((tier, index) => (
                        <div key={tier.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '36px 20px 20px 20px', borderRadius: '12px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                          <button onClick={() => removeTier(index)} style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,0,110,0.1)', border: '1px solid rgba(255,0,110,0.5)', color: '#ff006e', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>

                          <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                            <div style={{ flex: '1 1 180px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Tier Name</label>
                              <input value={tier.name} onChange={(e) => { const n = [...localTiers]; n[index].name = e.target.value; setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                            </div>
                            <div style={{ flex: '1 1 100px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Price (INR)</label>
                              <input type="number" value={tier.inr} onChange={(e) => { const n = [...localTiers]; n[index].inr = Number(e.target.value); setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff', padding: '10px', borderRadius: '6px', fontWeight: 'bold' }} />
                            </div>
                            <div style={{ flex: '1 1 100px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>MRP (INR)</label>
                              <input type="number" value={tier.mrp_inr ?? tier.mrpInr ?? 0} onChange={(e) => { const val = Number(e.target.value); const n = [...localTiers]; n[index].mrp_inr = val; n[index].mrpInr = val; setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,0,110,0.3)', color: '#ff006e', padding: '10px', borderRadius: '6px' }} />
                            </div>
                            <div style={{ flex: '1 1 100px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Price (USD)</label>
                              <input type="number" value={tier.usd ?? 0} onChange={(e) => { const n = [...localTiers]; n[index].usd = Number(e.target.value); setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff', padding: '10px', borderRadius: '6px', fontWeight: 'bold' }} />
                            </div>
                            <div style={{ flex: '1 1 100px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>MRP (USD)</label>
                              <input type="number" value={tier.mrp_usd ?? tier.mrpUsd ?? 0} onChange={(e) => { const val = Number(e.target.value); const n = [...localTiers]; n[index].mrp_usd = val; n[index].mrpUsd = val; setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,0,110,0.3)', color: '#ff006e', padding: '10px', borderRadius: '6px' }} />
                            </div>
                            <div style={{ flex: '1 1 70px' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Days</label>
                              <input type="number" value={tier.days || 0} onChange={(e) => { const n = [...localTiers]; n[index].days = Number(e.target.value); setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88', padding: '10px', borderRadius: '6px', textAlign: 'center' }} />
                            </div>
                          </div>
                          
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Features Description (Comma separated for points)</label>
                          <textarea rows="2" value={tier.desc} onChange={(e) => { const n = [...localTiers]; n[index].desc = e.target.value; setLocalTiers(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px', resize: 'vertical' }} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB CONTENT: ADDONS */}
                  {activeTab === 'addons' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, color: '#7b00ff' }}>Calculator Addons</h3>
                        <button onClick={addAddon} style={{ padding: '8px 16px', background: '#7b00ff', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>+ Add Addon</button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,0,110,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,0,110,0.2)', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                          <h3 style={{ color: '#ff006e', margin: '0 0 4px 0' }}>Extra Page Setup Rates</h3>
                          <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>Baseline cost dynamically calculated per page added.</span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginBottom: '2px' }}>INR (₹)</label>
                            <input 
                              type="number" value={localPageRate} onChange={(e) => setLocalPageRate(Number(e.target.value))}
                              style={{ width: '100px', background: 'rgba(0,0,0,0.5)', border: '1px solid #ff006e', color: '#ff006e', fontSize: '1rem', fontWeight: 'bold', outline: 'none', padding: '8px', borderRadius: '8px', textAlign: 'center' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginBottom: '2px' }}>USD ($)</label>
                            <input 
                              type="number" value={localPageRateUsd} onChange={(e) => setLocalPageRateUsd(Number(e.target.value))}
                              style={{ width: '100px', background: 'rgba(0,0,0,0.5)', border: '1px solid #00d4ff', color: '#00d4ff', fontSize: '1rem', fontWeight: 'bold', outline: 'none', padding: '8px', borderRadius: '8px', textAlign: 'center' }}
                            />
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                        {localAddons.map((addon, index) => (
                          <div key={addon.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '36px 16px 16px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                             <button onClick={() => removeAddon(index)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(255,0,110,0.1)', border: 'none', color: '#ff006e', width: '24px', height: '24px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                             <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px', textTransform: 'uppercase' }}>Label Focus</label>
                             <input value={addon.label} onChange={(e) => { const n = [...localAddons]; n[index].label = e.target.value; setLocalAddons(n) }} style={{ width: '100%', marginBottom: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                             <div style={{ display: 'flex', gap: '12px' }}>
                               <div style={{ flex: 1 }}>
                                 <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px', textTransform: 'uppercase' }}>Price (INR)</label>
                                 <input type="number" value={addon.inr} onChange={(e) => { const n = [...localAddons]; n[index].inr = Number(e.target.value); setLocalAddons(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(123,0,255,0.3)', color: '#00d4ff', padding: '10px', borderRadius: '6px', fontWeight: 'bold' }} />
                               </div>
                               <div style={{ flex: 1 }}>
                                 <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px', textTransform: 'uppercase' }}>Price (USD)</label>
                                 <input type="number" value={addon.usd || 0} onChange={(e) => { const n = [...localAddons]; n[index].usd = Number(e.target.value); setLocalAddons(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,0,110,0.3)', color: '#ff006e', padding: '10px', borderRadius: '6px', fontWeight: 'bold' }} />
                               </div>
                               <div style={{ flex: '0 0 70px' }}>
                                 <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px', textTransform: 'uppercase' }}>Days ±</label>
                                 <input type="number" value={addon.days ?? 0} onChange={(e) => { const n = [...localAddons]; n[index].days = Number(e.target.value); setLocalAddons(n) }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88', padding: '10px', borderRadius: '6px', fontWeight: 'bold', textAlign: 'center' }} />
                               </div>
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB CONTENT: SERVICES TEXT */}
                  {activeTab === 'services' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, color: '#00d4ff' }}>Services Text Edit</h3>
                        <button onClick={addService} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #00d4ff', color: '#00d4ff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>+ Add Service</button>
                      </div>

                      {localServices.map((svc, index) => (
                        <div key={svc.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '40px 24px 24px 24px', borderRadius: '12px', marginBottom: '16px', border: '1px solid rgba(123,0,255,0.1)', position: 'relative' }}>
                          <button onClick={() => removeService(index)} style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,0,110,0.1)', border: 'none', color: '#ff006e', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <i className={`fas ${svc.icon}`} style={{ color: svc.color || '#fff', fontSize: '1.2rem' }} />
                            <h4 style={{ color: svc.color || '#fff', margin: 0 }}>Service Reference {index+1}</h4>
                          </div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Headline</label>
                          <input value={svc.title} onChange={(e) => { const n = [...localServices]; n[index].title = e.target.value; setLocalServices(n); }} style={{ width: '100%', marginBottom: '16px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px' }} />
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Body Content</label>
                          <textarea rows={3} value={svc.desc} onChange={(e) => { const n = [...localServices]; n[index].desc = e.target.value; setLocalServices(n); }} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '6px', resize: 'vertical' }} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB CONTENT: CONTACT & EXTRA */}
                  {activeTab === 'contact' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <h3 style={{ color: '#00ff88', marginBottom: '16px', borderBottom: '1px solid rgba(0,255,136,0.2)', paddingBottom: '8px' }}>Global Contact Router</h3>
                        
                        <div style={{ marginBottom: '20px' }}>
                          <label style={{ display: 'block', fontSize: '0.85rem', color: 'rgba(0,212,255,0.8)', marginBottom: '8px' }}>Developer Contact (WhatsApp)</label>
                          <input type="text" value={localContact} onChange={(e) => setLocalContact(e.target.value)} style={{ width: '100%', maxWidth: '400px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '14px', borderRadius: '8px', outline: 'none' }} />
                        </div>

                        <p style={{ marginTop: '20px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
                          * Direct WhatsApp routing number for proposal delivery and inquiries.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* SAVE ACTIONS */}
                  <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', flexWrap: 'wrap' }}>
                    <button onClick={exportJSON} style={{ flex: '1 1 auto', padding: '14px 24px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                      <i className="fas fa-copy" style={{ marginRight: '8px' }}/> Copy Code Schema
                    </button>
                    <button 
                      onClick={handleSave} 
                      disabled={isSaving}
                      style={{ 
                        flex: '2 1 auto', 
                        padding: '14px 32px', 
                        background: isSaving ? 'rgba(123,0,255,0.4)' : 'linear-gradient(90deg, #00d4ff, #7b00ff)', 
                        border: 'none', 
                        color: '#fff', 
                        fontWeight: 'bold', 
                        borderRadius: '8px', 
                        cursor: isSaving ? 'not-allowed' : 'pointer', 
                        boxShadow: isSaving ? 'none' : '0 4px 15px rgba(123,0,255,0.3)',
                        opacity: isSaving ? 0.7 : 1
                      }}
                    >
                      {isSaving ? (
                        <>
                          <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
                          Saving to Server...
                        </>
                      ) : (
                        'Save & Commit Global Update'
                      )}
                    </button>
                  </div>
                  
                  <style>{`
                    @keyframes fadeIn { from {opacity: 0; transform: translateY(10px)} to {opacity: 1; transform: translateY(0)} }
                    .admin-cms-wrapper, .admin-cms-wrapper * {
                      cursor: auto !important; /* Force native cursor visibility */
                    }
                    .admin-cms-wrapper button, .admin-cms-wrapper a {
                      cursor: pointer !important;
                    }
                  `}</style>
                </>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
