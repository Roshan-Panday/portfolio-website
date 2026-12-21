import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useStore } from '../store'
import { resolveAssetUrl } from '../utils/resolveAssetUrl'

export default function Features() {
  const isMobile = useStore(state => state.isMobile)
  const containerRef = useRef(null)

  // Floating slot machine cards (simulating a vertical drum)
  const cards = [
    { title: "B2B Enterprise", img: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=400&q=80", color: "#00d4ff" },
    { title: "Creative Branding", img: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=400&q=80", color: "#ff006e" },
    { title: "E-Commerce", img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=400&q=80", color: "#7b00ff" },
    { title: "AI Automation", img: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=400&q=80", color: "#00ff88" }
  ]

  return (
    <section id="features" ref={containerRef} style={{ padding: isMobile ? '80px 5vw' : '160px 0', position: 'relative' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 5vw', position: 'relative', zIndex: 2 }}>
        
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>Dynamic Capabilities</div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 900, color: '#ffffff', letterSpacing: '-2px', lineHeight: 1 }}>
            Built for <span style={{ color: '#00d4ff' }}>Everyone.</span>
          </h2>
          <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.1rem', color: 'rgba(255,255,255,0.6)', maxWidth: '600px', margin: '20px auto 0' }}>
            A single, powerful ecosystem trusted by enterprise architects, startup visionaries, and local business owners.
          </p>
        </div>

        {/* Bento Box Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)',
          gridTemplateRows: isMobile ? 'auto' : 'repeat(2, 250px)',
          gap: '24px'
        }}>
          
          {/* Box 1: Text & Value Prop */}
          <motion.div 
            whileHover={{ scale: 0.98 }}
            style={{
              gridColumn: isMobile ? '1' : '1 / 3',
              background: 'rgba(5, 8, 15, 0.95)',
              border: '1px solid rgba(0,212,255,0.1)',
              borderRadius: '32px',
              padding: '40px',
              display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
              position: 'relative', overflow: 'hidden'
            }}
          >
            <div style={{ position: 'absolute', top: 0, right: 0, width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(0,212,255,0.1) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>Absolute Performance.</h3>
            <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
              We don't compromise. Every line of code is optimized for zero-latency loading, ensuring flawless conversion rates whether your client is on a 5G Macbook or a 3G mobile device.
            </p>
          </motion.div>

          {/* Box 2: Slot Machine Swap Card Interaction */}
          <div 
            style={{
              gridColumn: isMobile ? '1' : '3 / 4',
              gridRow: isMobile ? 'auto' : '1 / 3',
              background: 'rgba(5, 8, 15, 0.95)',
              border: '1px solid rgba(255,0,110,0.1)',
              borderRadius: '32px',
              padding: '24px',
              position: 'relative', overflow: 'hidden',
              display: 'flex', flexDirection: 'column',
              height: isMobile ? '400px' : '100%'
            }}
          >
            <h4 style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#ff006e', textTransform: 'uppercase', marginBottom: '20px', textAlign: 'center' }}>Swipe to Explore</h4>
            
            <div style={{ flex: 1, position: 'relative', overflowY: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <motion.div
                 animate={{ y: ["0%", "-50%"] }} // Smooth looping with 2 card sets
                 transition={{ duration: 40, ease: "linear", repeat: Infinity }}
                 style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}
               >
                 {[...cards, ...cards].map((card, i) => (
                   <div key={i} style={{
                     width: '100%', aspectRatio: '4/3', borderRadius: '16px', overflow: 'hidden', position: 'relative',
                     border: `1px solid ${card.color}40`, background: '#000'
                   }}>
                     <img src={resolveAssetUrl(card.img)} alt={card.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
                     <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', padding: '20px', background: 'linear-gradient(0deg, #000 0%, transparent 100%)' }}>
                       <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: '#fff', fontSize: '1.2rem' }}>{card.title}</span>
                     </div>
                   </div>
                 ))}
               </motion.div>
            </div>
            {/* Soft gradient fades for the slot machine edges */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100px', background: 'linear-gradient(180deg, rgba(5,8,15,1) 0%, transparent 100%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '100px', background: 'linear-gradient(0deg, rgba(5,8,15,1) 0%, transparent 100%)', pointerEvents: 'none' }} />
          </div>

          {/* Box 3: Image / Visual Focus */}
          <motion.div 
            whileHover={{ scale: 0.98 }}
            style={{
              gridColumn: isMobile ? '1' : '4 / 5',
              background: 'url(https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80) center/cover',
              borderRadius: '32px',
              position: 'relative', overflow: 'hidden',
              height: isMobile ? '300px' : 'auto'
            }}
          >
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, transparent 100%)' }} />
            <div style={{ position: 'absolute', bottom: '24px', left: '24px' }}>
              <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>Analytics Driven.</h4>
            </div>
          </motion.div>

          {/* Box 4: Architecture */}
          <motion.div 
            whileHover={{ scale: 0.98 }}
            style={{
              gridColumn: isMobile ? '1' : '1 / 2',
              background: 'rgba(5, 8, 15, 0.95)', border: '1px solid rgba(123,0,255,0.1)', borderRadius: '32px', padding: '32px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'
            }}
          >
            <i className="fas fa-lock" style={{ fontSize: '3rem', color: '#7b00ff', marginBottom: '20px' }} />
            <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>Fort Knox Security</h4>
            <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)' }}>Military-grade encryption for all eCommerce pipelines.</p>
          </motion.div>

          {/* Box 5: Wide Data */}
          <motion.div 
            whileHover={{ scale: 0.98 }}
            style={{
              gridColumn: isMobile ? '1' : '2 / 3',
              background: 'rgba(5, 8, 15, 0.95)', border: '1px solid rgba(0,255,136,0.1)', borderRadius: '32px', padding: '32px',
              display: 'flex', flexDirection: 'column', justifyContent: 'center'
            }}
          >
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '3.5rem', fontWeight: 900, color: '#00ff88', lineHeight: 1 }}>99.9%</h2>
            <h4 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.1rem', fontWeight: 500, color: '#fff', marginTop: '8px' }}>Uptime Guarantee.</h4>
            <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', marginTop: '20px', overflow: 'hidden' }}>
              <motion.div animate={{ width: ['0%', '99.9%'] }} transition={{ duration: 2, ease: 'easeOut', delay: 0.5 }} style={{ width: '99.9%', height: '100%', background: '#00ff88', borderRadius: '2px' }} />
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
