import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'

gsap.registerPlugin(ScrollTrigger)

const DIAL_RADIUS = 220 

export default function Services() {
  const sectionRef   = useRef(null)
  const dialRef      = useRef(null)
  
  // Zustand State
  const isMobile = useStore(state => state.isMobile)
  const activeService = useStore(state => state.activeService)
  const setActiveService = useStore(state => state.setActiveService)
  const servicesData = useStore(state => state.servicesData)
  
  // Scroll-driven dial rotation (Desktop only)
  useEffect(() => {
    if (isMobile) return
    
    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 60%',
      end: 'bottom 20%',
      scrub: 1.5,
      onUpdate: ({ progress }) => {
        // Rotate dial strictly on scroll. 0 -> 120deg
        if (dialRef.current) {
          gsap.set(dialRef.current, { rotation: progress * 120 })
          // Counter-rotate the children so they stay upright
          const children = dialRef.current.children
          for (let i = 0; i < children.length; i++) {
            gsap.set(children[i], { rotation: -(progress * 120) })
          }
        }
      }
    })

    return () => trigger.kill()
  }, [isMobile])

  const activeData = activeService !== null ? servicesData[activeService] : null

  return (
    <section
      ref={sectionRef}
      id="services"
      style={{ 
        padding: isMobile ? '80px 5vw' : '160px 0', 
        position: 'relative', 
        overflow: 'hidden',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {/* Dim background to focus on dial */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(6,3,18,0.65)',
        pointerEvents: 'none', zIndex: 0
      }} />

      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '1400px', margin: '0 auto', textAlign: 'center' }}>
        
        {/* Header */}
        <div style={{ marginBottom: isMobile ? '40px' : '80px' }}>
          <h2 style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            fontWeight: 900, color: '#ffffff',
            letterSpacing: '-2px', lineHeight: 1
          }}>
            Our <span style={{ color: '#00d4ff' }}>Arsenal.</span>
          </h2>
          <p style={{
            color: 'rgba(200,210,255,0.5)', fontSize: '1rem',
            fontWeight: 300, marginTop: '12px'
          }}>
            {isMobile ? 'Tap a service to explore' : 'Rotate to explore'}
          </p>
        </div>

        {/* ── MOBILE FALLBACK: Vertical CSS Cards ── */}
        {isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 5vw' }}>
            {servicesData.map((svc, i) => (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                onClick={() => setActiveService(i)}
                style={{
                  background: 'linear-gradient(145deg, rgba(20,25,40,0.8), rgba(10,12,25,0.9))',
                  border: `1px solid ${svc.color}40`,
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: `0 10px 30px rgba(0,0,0,0.3), inset 0 0 20px ${svc.color}10`
                }}
              >
                <i className={`fas ${svc.icon}`} style={{ fontSize: '1.8rem', color: svc.color, marginBottom: '16px' }} />
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.4rem', color: '#fff', fontWeight: 800, marginBottom: '10px' }}>{svc.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>{svc.desc.substring(0, 100)}...</p>
                <div style={{ color: svc.color, fontSize: '0.8rem', marginTop: '16px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Explore <i className="fas fa-arrow-right" style={{ marginLeft: '4px' }} />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* ── DESKTOP: Circular 3D Radial Dial ── */
          <div style={{ position: 'relative', height: `${DIAL_RADIUS * 2 + 100}px`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            
            {/* Center Core */}
            <div style={{
              position: 'absolute',
              width: '100px', height: '100px',
              border: '2px solid rgba(0,212,255,0.6)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(5,10,20,0.9)',
              boxShadow: '0 0 30px rgba(0,212,255,0.3), inset 0 0 20px rgba(0,212,255,0.1)',
              zIndex: 5
            }}>
              <span style={{ fontFamily: "'Syne', sans-serif", fontSize: '1rem', fontWeight: 900, color: '#00d4ff', letterSpacing: '2px' }}>
                FOCUS
              </span>
            </div>

            {/* Orbit Rings */}
            <div style={{ position: 'absolute', width: `${DIAL_RADIUS * 2}px`, height: `${DIAL_RADIUS * 2}px`, border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '50%' }} />
            
            {/* Rotating container */}
            <div ref={dialRef} style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none' }}>
              {servicesData.map((svc, i) => {
                const angle = (i / servicesData.length) * 360 - 90
                const rad = (angle * Math.PI) / 180
                // We use absolute pixel offsets from the exact center (50%)
                const x = Math.cos(rad) * DIAL_RADIUS
                const y = Math.sin(rad) * DIAL_RADIUS

                return (
                  <div
                    key={svc.id}
                    onClick={() => setActiveService(i)}
                    className="dial-item"
                    style={{
                      position: 'absolute',
                      top: '50%', left: '50%',
                      margin: '-45px 0 0 -45px', // offset by half width/height
                      width: '90px', height: '90px',
                      transform: `translate(${x}px, ${y}px)`, 
                      pointerEvents: 'auto',
                      cursor: 'none',
                      zIndex: 10
                    }}
                  >
                    {/* Inner Node */}
                    <div style={{
                      width: '100%', height: '100%',
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${svc.color}25, rgba(5,10,25,0.95))`,
                      border: `1.5px solid ${svc.color}60`,
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center', gap: '6px',
                      backdropFilter: 'blur(12px)',
                      boxShadow: `0 0 20px ${svc.color}20`,
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={e => {
                      gsap.to(e.currentTarget, { scale: 1.15, borderColor: svc.color, boxShadow: `0 0 40px ${svc.color}60, inset 0 0 20px ${svc.color}30`, duration: 0.3 })
                    }}
                    onMouseLeave={e => {
                      gsap.to(e.currentTarget, { scale: 1, borderColor: `${svc.color}60`, boxShadow: `0 0 20px ${svc.color}20`, duration: 0.3 })
                    }}
                    >
                      <i className={`fas ${svc.icon}`} style={{ fontSize: '1.4rem', color: svc.color }} />
                      <span style={{ 
                        fontFamily: "'JetBrains Mono', monospace", 
                        fontSize: '0.45rem', 
                        letterSpacing: '1px', 
                        color: 'rgba(255,255,255,0.8)',
                        textTransform: 'uppercase',
                        textAlign: 'center',
                        maxWidth: '70px',
                        lineHeight: 1.2
                      }}>
                        {svc.title}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── FRAMER MOTION SIDE PANEL (ZUSTAND MODAL) ── */}
      <AnimatePresence>
        {activeData && (
          <>
            {/* Backdrop Dimmer */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveService(null)}
              style={{
                position: 'fixed', inset: 0,
                background: 'rgba(0,0,0,0.4)',
                backdropFilter: 'blur(6px)',
                zIndex: 9998
              }}
            />
            
            {/* Glassmorphism Side Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{
                position: 'fixed',
                top: 0, right: 0, bottom: 0,
                width: '100%', maxWidth: '500px',
                background: 'rgba(8, 12, 24, 0.85)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                borderLeft: `1px solid ${activeData.color}40`,
                boxShadow: `-20px 0 60px rgba(0,0,0,0.5), -1px 0 20px ${activeData.color}20`,
                zIndex: 9999,
                overflowY: 'auto',
                padding: '40px'
              }}
            >
              {/* Close Button */}
              <button 
                onClick={() => setActiveService(null)}
                style={{
                  position: 'absolute', top: '24px', right: '32px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.6)',
                  width: '40px', height: '40px',
                  borderRadius: '50%',
                  fontSize: '1.2rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s, color 0.2s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)' }}
              >
                ✕
              </button>

              <div style={{ marginTop: '20px' }}>
                <i className={`fas ${activeData.icon}`} style={{ fontSize: '2.5rem', color: activeData.color, marginBottom: '24px', filter: `drop-shadow(0 0 15px ${activeData.color}60)` }} />
                
                <div style={{ fontFamily: "'JetBrains Mono', monospace", color: activeData.color, fontSize: '0.7rem', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Core Focus
                </div>
                
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, marginBottom: '24px' }}>
                  {activeData.title}
                </h3>
                
                <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.05rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, marginBottom: '40px' }}>
                  {activeData.desc}
                </p>

                {/* Sub Features/Tags */}
                <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.2rem', color: '#fff', fontWeight: 700, marginBottom: '16px' }}>Technologies & Methods</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {activeData.tags.map(tag => (
                    <span key={tag} style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.75rem',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: `${activeData.color}15`,
                      border: `1px solid ${activeData.color}40`,
                      color: activeData.color
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  )
}
