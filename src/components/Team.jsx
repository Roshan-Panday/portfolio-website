import { useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../store'
import { teamData } from '../data'
import { resolveAssetUrl } from '../utils/resolveAssetUrl'

function IDCard({ member }) {
  const [flipped, setFlipped] = useState(false)
  
  return (
    <div 
      style={{
        perspective: 1200,
        width: '100%',
        maxWidth: '360px',
        margin: '0 auto',
        cursor: 'pointer'
      }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => setFlipped(!flipped)}
    >
      <div
        style={{
          width: '100%',
          aspectRatio: '3/4',
          position: 'relative',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        {/* FRONT */}
        <div style={{
          position: 'absolute', inset: 0,
          background: '#0a0d14', // Solid dark shade instead of see-through
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: '24px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.6), inset 0 0 30px rgba(0,212,255,0.05)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: '32px'
        }}>
          {/* Avatar frame */}
          <div style={{
            width: '120px', height: '120px', borderRadius: '50%',
            background: 'rgba(0,0,0,0.5)', border: '2px solid rgba(0,212,255,0.6)',
            boxShadow: '0 0 20px rgba(0,212,255,0.3)',
            marginBottom: '24px', position: 'relative', overflow: 'hidden'
          }}>
            <img 
              src={resolveAssetUrl(member.photo)} 
              alt={member.name}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
              onError={(e) => { e.currentTarget.style.display = 'none' }} // fallback 
            />
            {/* Holographic noise overlay */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent, rgba(0,212,255,0.2))', mixBlendMode: 'overlay' }} />
          </div>

          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: '#00d4ff', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '8px', textAlign: 'center' }}>
            {member.tag || 'TEAM'}
          </div>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2rem', fontWeight: 900, color: '#fff', marginBottom: '8px', lineHeight: 1, textAlign: 'center' }}>
            {member.name}
          </h3>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>
            {member.role}
          </div>

          <div style={{ marginTop: 'auto', width: '100%', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)' }} />
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.5rem', color: 'rgba(255,255,255,0.3)', marginTop: '16px', letterSpacing: '2px', textAlign: 'center' }}>
            SCAN FOR DETAILS
          </div>
        </div>

        {/* BACK */}
        <div style={{
          position: 'absolute', inset: 0,
          background: '#0a0d14', // Solid dark back
          border: '1px solid rgba(0,212,255,0.4)',
          borderRadius: '24px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.6), inset 0 0 50px rgba(0,212,255,0.1)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          display: 'flex', flexDirection: 'column',
          padding: '40px 32px'
        }}>
          <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.4rem', fontWeight: 800, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '24px' }}>
            {member.name}
          </h4>
          
          <div style={{ marginBottom: '24px' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: '#00d4ff', letterSpacing: '2px', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
              Responsibilities
            </span>
            <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
              {Array.isArray(member.responsibilities) ? member.responsibilities.join(' • ') : (member.responsibilities || 'Overseeing core architecture, interactive design, and product delivery strategy.')}
            </p>
          </div>

          <div style={{ flex: 1 }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: '#00d4ff', letterSpacing: '2px', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>
              Tech Stack
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(member.stack || member.tech || ['PHP / MySQL', 'Three.js / WebGL', 'Python + AI/LLM']).map((t, i) => (
                <span key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', padding: '4px 10px', borderRadius: '4px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff' }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Holographic barcode */}
          <div style={{ width: '100%', height: '30px', background: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,212,255,0.4) 2px, rgba(0,212,255,0.4) 4px, transparent 4px, transparent 5px, rgba(0,212,255,0.6) 5px, rgba(0,212,255,0.6) 6px)', opacity: 0.5, marginTop: '16px' }} />
          
          {member.portfolio && (
            <a 
              href={member.portfolio} 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'block', textAlign: 'center', marginTop: '16px',
                background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)',
                color: '#00d4ff', textDecoration: 'none', padding: '12px', borderRadius: '8px',
                fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', textTransform: 'uppercase',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,212,255,0.2)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0,212,255,0.1)' }}
            >
              Access Portfolio
            </a>
          )}
        </div>
      </div>
    </div>
  )
}


export default function Team() {
  const isMobile = useStore(state => state.isMobile)

  return (
    <section id="team" style={{ 
      padding: isMobile ? '80px 5vw' : '160px 0', 
      position: 'relative'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 5vw', position: 'relative', zIndex: 2 }}>
        
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>System Architect</div>
          <h2 style={{
            fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            fontWeight: 900, color: '#ffffff', letterSpacing: '-2px', lineHeight: 1
          }}>
            Engineered by <span style={{ color: '#00d4ff' }}>Roshan Panday.</span>
          </h2>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {teamData.map(member => (
            <IDCard key={member.id || member.name} member={member} />
          ))}
        </div>

      </div>
    </section>
  )
}
