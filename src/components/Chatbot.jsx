import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'

gsap.registerPlugin(ScrollTrigger)

export default function Chatbot() {
  const isMobile = useStore(state => state.isMobile)
  const chatHint = useStore(state => state.chatHint)
  const setChatHint = useStore(state => state.setChatHint)
  const contactWhatsapp = useStore(state => state.contactWhatsapp)
  
  const orbRef = useRef(null)
  const [hintVisible, setHintVisible] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Initiating connection... Welcome to Roshan Panday Systems. I am your AI guide. How can I assist you with your project today?' }
  ])

  // Auto-open chat after initial delay
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 4000)
    return () => clearTimeout(timer)
  }, [])
  
  const lastHintRef = useRef('')
  const hideTimerRef = useRef(null)
  
  // Track sections for context-aware hints
  useEffect(() => {
    const sections = [
      { id: '#hero', hint: 'Scroll down to initiate sequence.' },
      { id: '#services', hint: 'Interact with the dial to deploy services.' },
      { id: '#portfolio', hint: 'Hover project cards for case studies.' },
      { id: '#team', hint: 'Hover ID cards to scan personnel.' },
      { id: '#pricing', hint: 'Drag the slider to calculate your scope.' },
      { id: '#contact', hint: 'End of page. Shall we return to top?' }
    ]

    const triggers = sections.map(sec => {
      const el = document.querySelector(sec.id)
      if (!el) return null
      
      const showHint = () => {
        if (lastHintRef.current === sec.hint) return // Don't show if just dismissed
        
        setHintVisible(false)
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current)

        setTimeout(() => { 
          setChatHint(sec.hint)
          setHintVisible(true)
          
          // Auto-hide after 10 seconds
          hideTimerRef.current = setTimeout(() => {
            setHintVisible(false)
          }, 10000)
        }, 300)
      }

      return ScrollTrigger.create({
        trigger: el,
        start: 'top 50%', end: 'bottom 50%',
        onEnter: showHint,
        onEnterBack: showHint
      })
    })

    gsap.to(orbRef.current, { y: -10, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    return () => {
      triggers.forEach(t => t && t.kill())
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    }
  }, [setChatHint])

  // Scroll handler for quick replies
  const handleAction = (action) => {
    const newMsg = { role: 'user', text: action.label }
    setMessages(prev => [...prev, newMsg])

    setTimeout(() => {
      let aiResponse = ''
      if (action.target === 'pricing') {
        const p = document.querySelector('#pricing'); if(p) p.scrollIntoView({behavior:'smooth'});
        aiResponse = 'Rolling over to the Pricing Calculator. Configure your exact scope there!'
      } else if (action.target === 'portfolio') {
        const p = document.querySelector('#portfolio'); if(p) p.scrollIntoView({behavior:'smooth'});
        aiResponse = 'Viewing our deployed case studies. Click the cards to visit the live builds.'
      } else if (action.target === 'whatsapp') {
        window.open(`https://wa.me/${(contactWhatsapp || '+918700105930').replace(/\+/g, '')}?text=Hi, I would like to consult about an upcoming project.`, '_blank')
        aiResponse = 'Opening a secure WhatsApp channel with our human engineering team.'
      } else if (action.target === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        aiResponse = 'Returning to the top of the interface.'
      } else if (action.target === 'services') {
        const p = document.querySelector('#services'); if(p) p.scrollIntoView({behavior:'smooth'});
        aiResponse = 'Navigating to the Services sector.'
      }
      setMessages(prev => [...prev, { role: 'ai', text: aiResponse }])
    }, 600)
  }

  // Handle mobile guard logic properly without entirely disabling the bot
  // If we don't return null, it renders. But on mobile, we'll give it specific responsive sizing.
  
  return (
    <>
      <div 
        style={{
          position: 'fixed', bottom: isMobile ? '20px' : '40px', right: isMobile ? '20px' : '40px',
          zIndex: 9999, display: 'flex', alignItems: 'center', gap: '16px', pointerEvents: 'none'
        }}
      >
        {/* Tooltip Hint (Hide when chat is open) */}
        <AnimatePresence>
          {hintVisible && !isOpen && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 10, scale: 0.95 }}
              style={{
                background: 'linear-gradient(135deg, rgba(0,212,255,0.95), rgba(123,0,255,0.95))', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.4)', borderRadius: '12px',
                padding: '10px 16px', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.85rem', fontWeight: 'bold',
                color: '#fff', boxShadow: '0 10px 30px rgba(0,212,255,0.4)',
                pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '8px', maxWidth: isMobile ? '200px' : 'auto'
              }}
            >
              <span>{chatHint}</span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  lastHintRef.current = chatHint;
                  setHintVisible(false);
                }}
                style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '4px', color: '#fff', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}
              >
                <i className="fas fa-times" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3D Orb */}
        <div 
          ref={orbRef}
          onClick={() => setIsOpen(!isOpen)}
          style={{
            width: isMobile ? '48px' : '56px', height: isMobile ? '48px' : '56px', borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, #00d4ff 0%, #0055ff 40%, rgba(0,10,30,0.9) 80%)',
            boxShadow: isOpen ? '0 0 30px #00d4ff' : '0 0 20px rgba(0,212,255,0.4), inset -10px -10px 20px rgba(0,0,0,0.5), inset 10px 10px 20px rgba(255,255,255,0.4)',
            pointerEvents: 'auto', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.3s ease'
          }}
        >
          {isOpen ? (
            <i className="fas fa-times" style={{ color: '#fff', fontSize: isMobile ? '1.2rem' : '1.5rem' }} />
          ) : (
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff', boxShadow: '0 0 10px #fff', animation: 'pulse 2s infinite' }} />
          )}
        </div>
      </div>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            style={{
              position: 'fixed',
              bottom: isMobile ? '80px' : '110px', right: isMobile ? '20px' : '40px',
              width: isMobile ? 'calc(100vw - 40px)' : '360px',
              height: isMobile ? '500px' : '480px', maxHeight: '80vh',
              background: 'rgba(4, 6, 16, 0.95)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)',
              border: '1px solid rgba(0,212,255,0.2)', borderRadius: '24px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.08)',
              zIndex: 9998, display: 'flex', flexDirection: 'column', overflow: 'hidden',
              fontFamily: "'Space Grotesk', sans-serif"
            }}
          >
            {/* Header */}
            <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'radial-gradient(circle at top left, #00d4ff, #7b00ff)', display: 'flex', alignItems: 'center', justifyItems: 'center', paddingLeft: '11px', paddingTop: '10px' }}>
                <i className="fas fa-robot" style={{ color: '#fff', fontSize: '1.2rem' }}/>
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#fff', fontSize: '1rem', fontFamily: "'Syne', sans-serif" }}>System Guide</h3>
                <span style={{ fontSize: '0.7rem', color: '#00ff88', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', background: '#00ff88', borderRadius: '50%' }} /> Online
                </span>
              </div>
            </div>

            {/* Chat Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{ alignSelf: msg.role === 'ai' ? 'flex-start' : 'flex-end', maxWidth: '85%' }}>
                  <div style={{
                    background: msg.role === 'ai' ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #00d4ff, #0055ff)',
                    border: msg.role === 'ai' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                    padding: '12px 16px', borderRadius: '16px', borderBottomLeftRadius: msg.role === 'ai' ? '4px' : '16px', borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                    color: '#fff', fontSize: '0.85rem', lineHeight: '1.5'
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.3)' }}>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Quick Commands</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button onClick={() => handleAction({label: 'Go to Top', target: 'top'})} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '8px 12px', borderRadius: '50px', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}>⬆️ Go to Top</button>
                <button onClick={() => handleAction({label: 'Services', target: 'services'})} style={{ background: 'rgba(255,0,110,0.1)', border: '1px solid rgba(255,0,110,0.3)', color: '#ff006e', padding: '8px 12px', borderRadius: '50px', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}>⚙️ Services</button>
                <button onClick={() => handleAction({label: 'Show Pricing', target: 'pricing'})} style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff', padding: '8px 12px', borderRadius: '50px', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}>💸 Pricing Output</button>
                <button onClick={() => handleAction({label: 'View Portfolio', target: 'portfolio'})} style={{ background: 'rgba(123,0,255,0.1)', border: '1px solid rgba(123,0,255,0.3)', color: '#b366ff', padding: '8px 12px', borderRadius: '50px', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}>🚀 View Portfolio</button>
                <button onClick={() => handleAction({label: 'Human Engineer', target: 'whatsapp'})} style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88', padding: '8px 12px', borderRadius: '50px', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}>📞 Talk to Human</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.5); opacity: 1; } }
      `}</style>
    </>
  )
}
