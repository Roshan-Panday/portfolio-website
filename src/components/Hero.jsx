import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Hero({ preloaderDone, accel }) {
  const containerRef = useRef(null)
  const overlayRef = useRef(null)
  const headlineRef = useRef(null)
  const sublineRef = useRef(null)
  const btnRef = useRef(null)
  const cardsRef = useRef(null)

  useEffect(() => {
    if (!preloaderDone) return

    // Setup initial states
    gsap.set(overlayRef.current, { backgroundColor: '#000000' })
    gsap.set([headlineRef.current, sublineRef.current, btnRef.current, cardsRef.current.children], { 
      opacity: 0, 
      y: 40 
    })

    const tl = gsap.timeline({ delay: 0.2 })

    // 1. Initial Black screen -> fade to reveal Scene.jsx's Arc Reactor powering on
    tl.to(overlayRef.current, {
      backgroundColor: 'transparent',
      duration: 0.6,
      ease: 'power2.inOut'
    })
    
    // 2. Trigger Arc Reactor speed up 
    .add(() => {
      if (accel) {
        gsap.to(accel, { current: 1, duration: 1.0, ease: 'power2.in' })
      }
    }, 0.4)
    
    // 3. Reactor burst flash, settle down
    .fromTo(containerRef.current, 
      { '--flash': 0 },
      { '--flash': 1, duration: 0.1, ease: 'power4.out', 
        onComplete: () => {
          if (accel) gsap.to(accel, { current: 0, duration: 1.5, ease: 'power3.out' })
        }
      }, 1.2
    )
    .to(containerRef.current, { '--flash': 0, duration: 0.5, ease: 'power2.out' }, 1.3)

    // 4. Reveal precise, clean text hierarchy
    .to(headlineRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 1.4)
    .to(sublineRef.current, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 1.5)
    .to(btnRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 1.6)
    
    // 5. Reveal the 2 glass cards
    .to(cardsRef.current.children, {
      opacity: 1, 
      y: 0, 
      duration: 0.7, 
      stagger: 0.1, 
      ease: 'power3.out'
    }, 1.8)

    return () => tl.kill()
  }, [preloaderDone, accel])

  return (
    <section
      ref={containerRef}
      id="hero"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '120px 5vw 0 5vw', // Added 120px top padding to prevent Navbar overlap
        position: 'relative',
        '--flash': 0
      }}
    >
      {/* Pitch black overlay for the cinematic start */}
      <div 
        ref={overlayRef}
        style={{
          position: 'absolute', inset: 0,
          zIndex: 10, pointerEvents: 'none'
        }}
      />

      {/* Explosion overlay from reactor core */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5,
        background: 'radial-gradient(circle at 50% 50%, rgba(0,212,255,0.85), transparent 60%)',
        opacity: 'var(--flash, 0)'
      }} />

      <div style={{ position: 'relative', zIndex: 15, width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* GLOWING HERO LOGO */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
          <span style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: '3.5rem',
            background: 'linear-gradient(135deg, #00d4ff, #7b00ff)', WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent', letterSpacing: '-2px',
            filter: 'drop-shadow(0 0 30px rgba(0,212,255,0.6))'
          }}>
            RP
          </span>
          <span style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '2.5rem', color: '#fff',
            letterSpacing: '2px', filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.2))'
          }}>
            ROSHAN PANDAY
          </span>
        </div>

        {/* HEADLINE */}
        <h1 
          ref={headlineRef} 
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 'clamp(2.5rem, 6vw, 5rem)',
            fontWeight: 900, 
            lineHeight: 1.05, 
            letterSpacing: '-2px',
            color: '#ffffff',
            marginBottom: '1.5rem',
            textShadow: '0 0 40px rgba(0,0,0,0.8)'
          }}
        >
          Absolute Digital Presence.
        </h1>

        {/* SUBHEADLINE */}
        <p 
          ref={sublineRef} 
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 'clamp(1.1rem, 2vw, 1.4rem)',
            fontWeight: 300, 
            lineHeight: 1.6,
            color: 'rgba(230, 240, 255, 0.75)',
            maxWidth: '600px', 
            margin: '0 auto 3rem auto'
          }}
        >
          I don’t build websites. I build{' '}
          <span style={{ color: '#00d4ff', fontWeight: 500 }}>digital presence.</span>
        </p>

        {/* CTA */}
        <div ref={btnRef} style={{ marginBottom: '5rem' }}>
          <button 
            className="btn-primary-neon btn-magnetic"
            onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
            style={{ 
              padding: '16px 42px', 
              fontSize: '0.95rem',
              letterSpacing: '1px',
              fontFamily: "'JetBrains Mono', monospace",
              textTransform: 'uppercase'
            }}
          >
            Let's Build
          </button>
        </div>

        {/* 2 LIQUID GLASS CARDS */}
        <div 
          ref={cardsRef}
          style={{
            display: 'flex', 
            gap: '24px', 
            justifyContent: 'center', 
            flexWrap: 'wrap'
          }}
        >
          {/* Card 1 */}
          <div style={{
            background: 'rgba(6, 10, 24, 0.4)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(0, 212, 255, 0.15)',
            borderRadius: '20px',
            padding: '24px 32px',
            width: '100%',
            maxWidth: '320px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '16px',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1), inset 0 0 20px rgba(0, 212, 255, 0.05)',
            textAlign: 'left'
          }}>
            <i className="fas fa-cube" style={{ fontSize: '1.5rem', color: '#00d4ff', marginTop: '4px' }} />
            <div>
              <h4 style={{ fontFamily: "'Syne', sans-serif", color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>CINEMATIC 3D</h4>
              <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Award-winning WebGL micro-interactions.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div style={{
            background: 'rgba(6, 10, 24, 0.4)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(123, 0, 255, 0.15)',
            borderRadius: '20px',
            padding: '24px 32px',
            width: '100%',
            maxWidth: '320px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '16px',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1), inset 0 0 20px rgba(123, 0, 255, 0.05)',
            textAlign: 'left'
          }}>
            <i className="fas fa-microchip" style={{ fontSize: '1.5rem', color: '#7b00ff', marginTop: '4px' }} />
            <div>
              <h4 style={{ fontFamily: "'Syne', sans-serif", color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>AI AUTOMATION</h4>
              <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Intelligent systems that scale your agency.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
