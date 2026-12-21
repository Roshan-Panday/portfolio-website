import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import { usePortfolioStore } from '../store/usePortfolioStore'

function WireframeObject({ tierIndex }) {
  // CSS 3D wireframe that increases in complexity based on tierIndex
  const containerRef = useRef(null)

  useEffect(() => {
    let t = 0
    let raf
    const animate = () => {
      t += 0.005
      if (containerRef.current) {
        containerRef.current.style.transform = `rotateX(${Math.sin(t) * 20 - 15}deg) rotateY(${t * 60}deg)`
      }
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div style={{ perspective: 1000, width: '100%', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          width: '140px', height: '140px',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s linear'
        }}
      >
        {/* Tier 0 (Simple): Base Cube */}
        <div className="face f-front"></div>
        <div className="face f-back"></div>
        <div className="face f-top"></div>
        <div className="face f-bottom"></div>
        <div className="face f-left"></div>
        <div className="face f-right"></div>

        {/* Tier 1 (Growth): Add Inner Core */}
        {tierIndex >= 1 && (
          <div style={{ position: 'absolute', inset: '35px', transformStyle: 'preserve-3d', animation: 'spinReverse 10s linear infinite' }}>
            <div className="face-inner i-front"></div>
            <div className="face-inner i-back"></div>
            <div className="face-inner i-left"></div>
            <div className="face-inner i-right"></div>
          </div>
        )}

        {/* Tier 2 (Premium): Add Outer Orbital Rings */}
        {tierIndex >= 2 && (
          <>
            <div className="orbitRing ring-x" />
            <div className="orbitRing ring-y" />
            <div className="orbitRing ring-z" />
          </>
        )}
      </div>

      <style>{`
        .face {
          position: absolute; width: 140px; height: 140px;
          border: 1px solid rgba(0,212,255,0.5);
          background: rgba(0,212,255,0.05);
          box-shadow: inset 0 0 15px rgba(0,212,255,0.1);
          transition: all 0.5s ease;
        }
        .f-front  { transform: translateZ(70px); }
        .f-back   { transform: rotateY(180deg) translateZ(70px); }
        .f-top    { transform: rotateX(90deg) translateZ(70px); }
        .f-bottom { transform: rotateX(-90deg) translateZ(70px); }
        .f-left   { transform: rotateY(-90deg) translateZ(70px); }
        .f-right  { transform: rotateY(90deg) translateZ(70px); }

        .face-inner {
          position: absolute; width: 70px; height: 70px;
          border: 1px solid rgba(255,0,110,0.6);
          background: rgba(255,0,110,0.1);
        }
        .i-front  { transform: translateZ(35px); }
        .i-back   { transform: rotateY(180deg) translateZ(35px); }
        .i-left   { transform: rotateY(-90deg) translateZ(35px); }
        .i-right  { transform: rotateY(90deg) translateZ(35px); }

        @keyframes spinReverse { 100% { transform: rotateY(-360deg) rotateX(-360deg); } }

        .orbitRing {
          position: absolute; width: 220px; height: 220px;
          top: -40px; left: -40px;
          border: 1px dashed rgba(123,0,255,0.6);
          border-radius: 50%;
        }
        .ring-x { transform: rotateX(90deg); animation: spinRing 8s linear infinite; }
        .ring-y { transform: rotateY(90deg); animation: spinRing 12s linear infinite reverse; }
        .ring-z { transform: rotateZ(45deg) rotateX(45deg); animation: spinRing 15s linear infinite; }

        @keyframes spinRing { 100% { transform: rotateZ(360deg); } }
      `}</style>
    </div>
  )
}

export default function Pricing() {
  const isMobile = useStore(state => state.isMobile)
  const [tierIndex, setTierIndex] = useState(1)
  const [extraPages, setExtraPages] = useState(0)
  const [selectedAddons, setSelectedAddons] = useState([])

  const tiers = useStore(state => state.pricingTiers)
  const addonsData = useStore(state => state.addonsData)
  const contactWhatsapp = useStore(state => state.contactWhatsapp)

  // Store Currency state (synced with usePortfolioStore)
  const storeCurrency = useStore(state => state.currency) || 'INR'
  const setStoreCurrency = useStore(state => state.setCurrency)
  const portfolioCurrency = usePortfolioStore(state => state.currency)
  const setPortfolioCurrency = usePortfolioStore(state => state.setCurrency)

  const currency = storeCurrency || portfolioCurrency || 'INR'
  const isUsd = currency === 'USD'
  const currSymbol = isUsd ? '$' : '₹'

  const handleSetCurrency = (newCurr) => {
    if (setStoreCurrency) setStoreCurrency(newCurr)
    if (setPortfolioCurrency) setPortfolioCurrency(newCurr)
  }

  const extraPageRateInr = useStore(state => state.extraPageRateInr) || 5000
  const extraPageRateUsd = useStore(state => state.extraPageRateUsd) || 65
  const perPageRate = isUsd ? extraPageRateUsd : extraPageRateInr

  const activeTier = tiers[tierIndex]

  // Calculations
  const basePrice = isUsd ? (activeTier?.usd || 0) : (activeTier?.inr || 0)
  const pagesTotal = extraPages * perPageRate
  const addonsTotal = selectedAddons.reduce((acc, id) => {
    const addon = addonsData.find(a => a.id === id)
    return acc + (addon ? (isUsd ? (addon.usd || 0) : (addon.inr || 0)) : 0)
  }, 0)

  const finalPrice = basePrice + pagesTotal + addonsTotal

  const formatAmount = (amt) => {
    if (isUsd) {
      return new Intl.NumberFormat('en-US').format(amt)
    }
    return new Intl.NumberFormat('en-IN').format(amt)
  }

  const formattedPrice = formatAmount(finalPrice)

  // Token 30% advance — rounded up to nearest 100 for INR, nearest 10 for USD
  const rawToken = finalPrice * 0.30
  const tokenAmount = isUsd ? Math.ceil(rawToken / 10) * 10 : Math.ceil(rawToken / 100) * 100
  const formattedToken = formatAmount(tokenAmount)
  
  // Remaining Balance
  const remainingAmount = finalPrice - tokenAmount
  const formattedRemaining = formatAmount(remainingAmount)

  // Delivery Days — base tier days + addon days
  const addonDays = selectedAddons.reduce((acc, id) => {
    const addon = addonsData.find(a => a.id === id)
    return acc + (addon?.days || 0)
  }, 0)
  const pageDays = Math.ceil(extraPages * 0.5) // each extra page adds ~0.5 day
  const totalDays = Math.max(1, (activeTier?.days || 7) + addonDays + pageDays)

  const toggleAddon = (id) => {
    setSelectedAddons(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }
  const [clientName, setClientName] = useState('')
  const [showContactOptions, setShowContactOptions] = useState(false)

  const handleWhatsapp = () => {
    sendQuote(contactWhatsapp)
  }

  const sendQuote = (phone) => {
    const addonNames = selectedAddons.map(id => addonsData.find(a => a.id === id)?.label).join(', ')
    const now = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })

    const nameStr = clientName ? `*👤 Client:* ${clientName}\n` : ''
    const msg = `*🔥 ROSHAN PANDAY | PROJECT QUOTE*\n----------------------------\n*📅 Date:* ${now}\n${nameStr}*🏗️ Project:* ${activeTier?.name}\n*📊 Scope:* ${1 + (extraPages || 0)} Pages (${activeTier?.badge || 'Standard'})\n*🧩 Addons:* ${addonNames || 'None'}\n\n*💰 TOTAL ESTIMATE: ${currSymbol}${formattedPrice}*\n\n*💳 PAYMENT BREAKDOWN:*\n- 🪙 30% Token: ${currSymbol}${formattedToken}\n- 🏁 Final Balance: ${currSymbol}${formattedRemaining} (On Delivery)\n\n*⏳ Delivery Time: ${totalDays} day${totalDays > 1 ? 's' : ''}*\n\n----------------------------\n_Let's build something elite!_`
    
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank')
    setShowContactOptions(false)
  }

  return (
    <section id="pricing" style={{ padding: isMobile ? '80px 0' : '160px 0', position: 'relative' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 5vw', position: 'relative', zIndex: 2 }}>

        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>Tailor Your Build</div>
          <h2 style={{
            fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            fontWeight: 900, color: '#ffffff', letterSpacing: '-2px', lineHeight: 1,
            marginBottom: '24px'
          }}>
            Project <span style={{ color: '#00d4ff' }}>Calculator.</span>
          </h2>

          {/* INR vs USD Currency Switcher Toggle */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#0a0a1a', padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', paddingLeft: '4px' }}>Currency:</span>
            <button
              onClick={() => handleSetCurrency('INR')}
              style={{
                padding: '6px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                background: currency === 'INR' ? '#00d4ff' : 'transparent',
                color: currency === 'INR' ? '#000' : 'rgba(255,255,255,0.5)',
                fontWeight: 'bold', transition: 'all 0.2s ease'
              }}
            >
              INR (₹)
            </button>
            <button
              onClick={() => handleSetCurrency('USD')}
              style={{
                padding: '6px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                background: currency === 'USD' ? '#ff006e' : 'transparent',
                color: currency === 'USD' ? '#fff' : 'rgba(255,255,255,0.5)',
                fontWeight: 'bold', transition: 'all 0.2s ease'
              }}
            >
              USD ($)
            </button>
          </div>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 400px',
          gap: '40px', alignItems: 'start'
        }}>

          {/* LEFT: OPTIONS FLOW */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>

            {/* Step 1: Base Tier Cards */}
            <div>
              <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#fff', marginBottom: '24px', fontSize: '1.4rem' }}>
                <span style={{ color: '#00d4ff', marginRight: '8px' }}>01.</span> Select Foundation
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                {tiers.map((tier, idx) => {
                  const isActive = tierIndex === idx
                  const tierPrice = isUsd ? (tier.usd || 0) : (tier.inr || 0)
                  const tierMrp = isUsd ? (tier.mrp_usd || tier.mrpUsd || 0) : (tier.mrp_inr || tier.mrpInr || 0)
                  const discountPct = (tierMrp > tierPrice && tierMrp > 0) ? Math.round(((tierMrp - tierPrice) / tierMrp) * 100) : 0

                  return (
                    <motion.div
                      key={idx}
                      onClick={() => setTierIndex(idx)}
                      whileHover={{ y: -5, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{
                        background: isActive ? '#0a0d17' : '#05070a', // Solid Dark Context
                        border: `1px solid ${isActive ? 'rgba(0,212,255,0.6)' : 'rgba(255,255,255,0.1)'}`,
                        borderRadius: '24px', padding: '24px', cursor: 'pointer',
                        boxShadow: isActive ? '0 10px 30px rgba(0,212,255,0.15)' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.4rem', fontWeight: 800, color: isActive ? '#fff' : 'rgba(255,255,255,0.7)', margin: 0 }}>
                          {tier.name}
                        </h4>
                        {discountPct > 0 ? (
                          <span style={{ background: 'rgba(255,0,110,0.1)', color: '#ff006e', fontSize: '0.65rem', padding: '4px 8px', borderRadius: '4px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 'bold' }}>
                            {discountPct}% OFF
                          </span>
                        ) : tier.badge ? (
                          <span style={{ background: 'rgba(255,0,110,0.1)', color: '#ff006e', fontSize: '0.65rem', padding: '4px 8px', borderRadius: '4px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 'bold' }}>
                            {tier.badge}
                          </span>
                        ) : null}
                      </div>

                      <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', marginBottom: '16px', minHeight: '40px' }}>
                        {tier.desc}
                      </div>

                      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {tier.features && tier.features.map((feat, i) => (
                          <li key={i} style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="fas fa-check" style={{ color: isActive ? '#00d4ff' : 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }} />
                            {feat}
                          </li>
                        ))}
                      </ul>

                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.1rem', color: isActive ? '#00d4ff' : '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {tierMrp > 0 && (
                          <span style={{ textDecoration: 'line-through', color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
                            {currSymbol}{formatAmount(tierMrp)}
                          </span>
                        )}
                        <span>{currSymbol}{formatAmount(tierPrice)}</span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Step 2: Extra Pages */}
            <div>
              <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#fff', marginBottom: '24px', fontSize: '1.4rem' }}>
                <span style={{ color: '#ff006e', marginRight: '8px' }}>02.</span> Extra Pages
              </h3>
              <div style={{
                background: 'rgba(255,0,110,0.03)', border: '1px solid rgba(255,0,110,0.2)',
                borderRadius: '24px', padding: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '20px'
              }}>
                <div>
                  <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.2rem', color: '#fff', marginBottom: '8px' }}>Additional Pages</h4>
                  <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
                    About, Contact, Blog, etc. (+{currSymbol}{formatAmount(perPageRate)}/ea)
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'rgba(0,0,0,0.4)', padding: '8px', borderRadius: '50px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <button
                    onClick={() => setExtraPages(Math.max(0, extraPages - 1))}
                    style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >-</button>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.4rem', color: '#ff006e', minWidth: '40px', textAlign: 'center' }}>
                    {extraPages}
                  </span>
                  <button
                    onClick={() => setExtraPages(extraPages + 1)}
                    style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >+</button>
                </div>
              </div>
            </div>

            {/* Step 3: Addons */}
            <div>
              <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#fff', marginBottom: '24px', fontSize: '1.4rem' }}>
                <span style={{ color: '#7b00ff', marginRight: '8px' }}>03.</span> Power-Ups
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                {addonsData.map((addon) => {
                  const isActive = selectedAddons.includes(addon.id)
                  const addonPrice = isUsd ? (addon.usd || 0) : (addon.inr || 0)
                  return (
                    <motion.div
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id)}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      style={{
                        background: isActive ? '#140822' : '#05070a', // Solid dark context
                        border: `1px solid ${isActive ? '#7b00ff' : 'rgba(255,255,255,0.1)'}`,
                        borderRadius: '16px', padding: '20px', cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex', flexDirection: 'column', gap: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '6px', border: `1px solid ${isActive ? '#7b00ff' : 'rgba(255,255,255,0.2)'}`, background: isActive ? '#7b00ff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {isActive && <i className="fas fa-check" style={{ color: '#fff', fontSize: '0.8rem' }} />}
                        </div>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: isActive ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                          +{currSymbol}{formatAmount(addonPrice)}
                        </span>
                      </div>
                      <h4 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1rem', color: isActive ? '#fff' : 'rgba(255,255,255,0.8)' }}>
                        {addon.label}
                      </h4>
                    </motion.div>
                  )
                })}
              </div>
            </div>

          </div>

          {/* RIGHT: STICKY SUMMARY CART */}
          <div style={{
            position: 'sticky',
            top: isMobile ? 'auto' : '120px',
            bottom: isMobile ? '0' : 'auto',
            background: 'rgba(6, 10, 24, 0.85)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            border: '1px solid rgba(0,212,255,0.2)',
            borderRadius: isMobile ? '24px 24px 0 0' : '32px',
            padding: isMobile ? '20px 5vw' : '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: isMobile ? '12px' : '32px',
            zIndex: 100,
            margin: isMobile ? '0 -5vw' : '0' // stretch on mobile
          }}>
            {!isMobile && (
              <div style={{ height: '220px', background: 'rgba(0,0,0,0.4)', borderRadius: '24px', border: '1px inset rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <WireframeObject tierIndex={tierIndex} />
              </div>
            )}

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h4 style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
                  Order Summary
                </h4>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>
                  {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: isMobile ? '6px' : '12px', fontSize: isMobile ? '0.9rem' : '1.1rem', fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.8)' }}>
                <span>{activeTier?.name} Base</span>
                <span>{currSymbol}{formatAmount(basePrice)}</span>
              </div>

              {extraPages > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: isMobile ? '6px' : '12px', fontSize: isMobile ? '0.85rem' : '1rem', fontFamily: "'Space Grotesk', sans-serif", color: '#ff006e' }}>
                  <span>{extraPages} Extra Pages</span>
                  <span>+{currSymbol}{formatAmount(pagesTotal)}</span>
                </div>
              )}

              {addonsTotal > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontFamily: "'Space Grotesk', sans-serif", color: '#7b00ff' }}>
                  <span>Power-Ups</span>
                  <span>+{currSymbol}{formatAmount(addonsTotal)}</span>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: isMobile ? '1rem' : '1.2rem', color: '#fff' }}>Total</span>
                <span style={{ fontFamily: "'Syne', sans-serif", fontSize: isMobile ? '1.8rem' : '2.5rem', fontWeight: 900, color: '#00d4ff', lineHeight: 1 }}>
                  {currSymbol}{formattedPrice}
                </span>
              </div>

              {/* Payment Token & Balance Rows */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <div style={{ flex: 1, background: 'rgba(255,0,110,0.06)', border: '1px solid rgba(255,0,110,0.2)', borderRadius: '10px', padding: isMobile ? '6px 10px' : '10px 14px' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Token (30%)</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: isMobile ? '0.9rem' : '1.2rem', fontWeight: 800, color: '#ff006e' }}>{currSymbol}{formattedToken}</div>
                </div>
                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: isMobile ? '6px 10px' : '10px 14px' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Rest</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: isMobile ? '0.9rem' : '1rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)' }}>{currSymbol}{formattedRemaining}</div>
                </div>
              </div>

              {/* Delivery & Action */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div style={{ flex: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '10px', padding: isMobile ? '8px 12px' : '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>Delivery</span>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontSize: '1rem', fontWeight: 800, color: '#00d4ff' }}>{totalDays}D</span>
                </div>
                {!isMobile && (
                  <div style={{ flex: 1.5 }}>
                    <input 
                      type="text" placeholder="Your Name" value={clientName} onChange={(e) => setClientName(e.target.value)}
                      style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,212,255,0.2)', padding: '10px', borderRadius: '8px', color: '#fff', fontSize: '0.8rem' }}
                    />
                  </div>
                )}
              </div>

              {isMobile && (
                <input 
                  type="text" placeholder="Your Name (Optional)" value={clientName} onChange={(e) => setClientName(e.target.value)}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,212,255,0.2)', padding: '10px', borderRadius: '8px', color: '#fff', fontSize: '0.9rem', marginBottom: '12px' }}
                />
              )}

              <button
                onClick={handleWhatsapp}
                className="btn-primary-neon btn-magnetic"
                style={{ width: '100%', padding: isMobile ? '12px' : '16px', fontSize: isMobile ? '0.95rem' : '1.1rem', justifyContent: 'center' }}
              >
                Send Proposal <i className="fas fa-arrow-right" style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>

        </div>
      </div>

      <AnimatePresence>
        {showContactOptions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 1000000, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ background: '#0a0d14', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '24px', padding: '40px', maxWidth: '500px', width: '100%', textAlign: 'center' }}
            >
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2rem', color: '#fff', marginBottom: '12px' }}>Choose Contact</h3>
              <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.6)', marginBottom: '32px' }}>Who would you like to discuss this proposal with?</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <button
                  onClick={() => sendQuote(contactWhatsapp)}
                  style={{ padding: '20px', borderRadius: '16px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: '#fff', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '16px', transition: 'all 0.3s ease' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.1)'}
                >
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#00d4ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="fas fa-code-branch" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Roshan Panday</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>Founder & System Architect</div>
                  </div>
                </button>

                <button
                  onClick={() => setShowContactOptions(false)}
                  style={{ marginTop: '12px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.7rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

