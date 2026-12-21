import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import { projectsData as defaultProjectsData } from '../data'

// ── Hover Tilt CSS Card Component ──
function TiltCard({ item, onClick }) {
  const cardRef = useRef(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    
    // Max 15 degree tilt
    const tiltX = ((y - centerY) / centerY) * -15
    const tiltY = ((x - centerX) / centerX) * 15
    setTilt({ x: tiltX, y: tiltY })
  }

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      style={{
        perspective: 1000,
        cursor: 'none' // To let custom cursor handle it
      }}
    >
      <div 
        style={{
          width: '100%',
          aspectRatio: '4/3',
          background: 'rgba(5, 8, 15, 0.95)',
          border: '1px solid rgba(255, 0, 110, 0.15)',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          position: 'relative',
          overflow: 'hidden',
          transition: 'transform 0.1s ease-out, box-shadow 0.3s ease',
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: 'preserve-3d',
          boxShadow: tilt.x === 0 && tilt.y === 0 
            ? '0 10px 30px rgba(0,0,0,0.5)' 
            : '0 20px 40px rgba(0,0,0,0.6), 0 0 30px rgba(255,0,110,0.1)' // Neon glow on tilt
        }}
      >
        {/* Placeholder gradient BG or actual image */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          background: `linear-gradient(to bottom, transparent, rgba(5,8,15,0.7)), url(${item.img}) center/cover no-repeat`,
          transition: 'transform 0.5s',
          transform: tilt.x !== 0 ? 'scale(1.05)' : 'scale(1)'
        }} />

        <div style={{ position: 'relative', zIndex: 2, transform: 'translateZ(30px)' }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem',
            color: '#ff006e', letterSpacing: '2px', textTransform: 'uppercase',
            marginBottom: '8px'
          }}>
            {item.category}
          </div>
          <h3 style={{
            fontFamily: "'Syne', sans-serif", fontSize: '1.6rem',
            fontWeight: 800, color: '#fff', lineHeight: 1.1
          }}>
            {item.title}
          </h3>
        </div>
      </div>
    </motion.div>
  )
}

// ── FIXED CENTERED MODAL ──
function PortfolioModal({ item, onClose }) {
  if (!item) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }}
        onClick={onClose}
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          style={{
            position: 'relative', width: '100%', maxWidth: '800px', maxHeight: '85vh',
            background: 'rgba(5, 5, 12, 0.98)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '32px', overflowY: 'auto', WebkitOverflowScrolling: 'touch',
            boxShadow: '0 30px 100px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1)',
            display: 'flex', flexDirection: 'column'
          }}
        >
          {/* Header Image Area */}
          <div style={{ width: '100%', height: 'clamp(150px, 25vh, 250px)', background: `linear-gradient(to bottom, transparent 40%, rgba(5,5,12,0.95)), url(${item.img}) center/cover no-repeat`, position: 'relative', borderTopLeftRadius: '32px', borderTopRightRadius: '32px' }}>
            <button 
              onClick={onClose}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff', width: '32px', height: '32px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', zIndex: 10, backdropFilter: 'blur(10px)',
                transition: 'background 0.3s, transform 0.3s', fontSize: '0.9rem'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >✕</button>
            <div style={{ position: 'absolute', bottom: '16px', left: '20px', right: '20px' }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: '#00d4ff', letterSpacing: '4px', textTransform: 'uppercase' }}>{item.category}</span>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', fontWeight: 900, color: '#fff', lineHeight: 1.1, marginTop: '4px' }}>{item.title}</h2>
            </div>
          </div>

          {/* Content Area */}
          <div style={{ padding: 'clamp(15px, 3vw, 40px)' }}>
            <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.85)', fontSize: 'clamp(0.9rem, 1.5vw, 1.1rem)', lineHeight: 1.6, maxWidth: '800px', marginBottom: '30px' }}>
              {item.desc}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
              
              <div style={{ background: 'rgba(255,0,110,0.03)', border: '1px solid rgba(255,0,110,0.1)', padding: '16px', borderRadius: '16px' }}>
                <h4 style={{ fontFamily: "'Syne', sans-serif", color: '#ff006e', fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}>The Problem</h4>
                <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                  {item.caseStudy?.problem || 'Outdated digital infrastructure limiting brand reach and conversion potential.'}
                </p>
              </div>
              
              <div style={{ background: 'rgba(0,212,255,0.03)', border: '1px solid rgba(0,212,255,0.1)', padding: '16px', borderRadius: '16px' }}>
                <h4 style={{ fontFamily: "'Syne', sans-serif", color: '#00d4ff', fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}>The Solution</h4>
                <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                  {item.caseStudy?.solution || 'Full-stack rebuild using modern WebGL and React architectures.'}
                </p>
              </div>

              <div style={{ background: 'rgba(123,0,255,0.03)', border: '1px solid rgba(123,0,255,0.1)', padding: '16px', borderRadius: '16px' }}>
                <h4 style={{ fontFamily: "'Syne', sans-serif", color: '#7b00ff', fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}>The Result</h4>
                <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                  {item.caseStudy?.result || '300% increase in user engagement and seamless multi-device performance.'}
                </p>
              </div>

            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '20px' }}>
              <span style={{ fontFamily: "'Syne', sans-serif", color: '#fff', fontSize: '1rem', marginRight: '12px' }}>Tech Core:</span>
              {item.tech?.map((t, i) => (
                <span key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', padding: '6px 12px', borderRadius: '50px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'rgba(255,255,255,0.7)' }}>
                  {t}
                </span>
              ))}
            </div>

            {/* Action Buttons for live project and github */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              {item.link && item.link !== '#' && (
                <a 
                  href={item.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-primary-neon btn-magnetic"
                  style={{ textDecoration: 'none', padding: '12px 24px', fontSize: '0.9rem' }}
                >
                  Visit Live Site <i className="fas fa-external-link-alt" style={{ marginLeft: '8px' }} />
                </a>
              )}
              {item.github && (
                <a 
                  href={item.github} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-outline-neon btn-magnetic"
                  style={{ textDecoration: 'none', padding: '12px 24px', fontSize: '0.9rem', borderColor: '#7b00ff', color: '#7b00ff', boxShadow: '0 0 10px rgba(123,0,255,0.1)' }}
                >
                  View on GitHub <i className="fab fa-github" style={{ marginLeft: '8px' }} />
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}


export default function Portfolio() {
  const isMobile = useStore(state => state.isMobile)
  const activeProject = useStore(state => state.activeProject)
  const setActiveProject = useStore(state => state.setActiveProject)
  
  const portfolioDataGlobal = useStore(state => state.portfolioData) || defaultProjectsData

  // Determine top projects
  const featuredProjects = portfolioDataGlobal.slice(0, 6)
  
  const activeData = activeProject !== null ? portfolioDataGlobal[activeProject] : null

  return (
    <section id="portfolio" style={{ 
      padding: isMobile ? '80px 5vw' : '160px 0', 
      position: 'relative'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 5vw', position: 'relative', zIndex: 2 }}>
        
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>The Proof</div>
          <h2 style={{
            fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            fontWeight: 900, color: '#ffffff', letterSpacing: '-2px', lineHeight: 1
          }}>
            Selected <span style={{ color: '#ff006e' }}>Works.</span>
          </h2>
        </div>

        {/* CSS Grid for Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '32px'
        }}>
          {featuredProjects.map((item, index) => (
            <TiltCard 
              key={item.id} 
              item={item} 
              onClick={() => setActiveProject(index)} 
            />
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <button className="btn-outline-neon btn-magnetic" style={{ borderColor: '#ff006e', color: '#ff006e', boxShadow: '0 0 15px rgba(255,0,110,0.1)' }}>
            View Full Archive on GitHub
          </button>
        </div>

      </div>

      {/* FIXED CENTERED MODAL */}
      <PortfolioModal item={activeData} onClose={() => setActiveProject(null)} />
    </section>
  )
}
