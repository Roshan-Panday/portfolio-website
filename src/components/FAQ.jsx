import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const faqs = [
  {
    q: "How is the project timeline calculated?",
    a: "The estimated delivery timeline starts from the day we receive the 30% token advance and all required content (text, images, branding). Each tier has a base timeline, and selected addons may extend it."
  },
  {
    q: "What is the 30% Token Advance?",
    a: "We require 30% of the total project cost upfront to begin work. This secures your slot and covers the initial design and architecture phase. The remaining 70% is due upon final delivery and approval."
  },
  {
    q: "Do you offer revisions?",
    a: "Yes! Starter Canvas includes 3 revisions, Business Suite includes 5. Premium custom projects have unlimited revisions within the agreed scope."
  },
  {
    q: "Can I upgrade my plan later?",
    a: "Absolutely. You pay the difference, and we seamlessly upgrade your project. Nothing is ever locked in forever."
  },
  {
    q: "What if I'm not satisfied with the final output?",
    a: "We don't deliver until you're happy. We work through the revision cycles until the output matches the brief. Our track record speaks for itself."
  },
  {
    q: "How do I submit content for my site?",
    a: "After the token payment, we send you a simple content brief form via WhatsApp or email. You fill in the text, send images and branding, and we handle the rest."
  },
  {
    q: "Do you provide hosting?",
    a: "Yes — the 'Hosting / Domain' addon covers your first year of managed hosting on a high-performance server with SSL. We configure everything for you."
  }
]

export default function FAQ() {
  const [open, setOpen] = useState(null)

  return (
    <section id="faq" style={{ padding: 'clamp(60px, 8vw, 120px) 5vw', position: 'relative' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>Got Questions?</div>
          <h2 style={{
            fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2rem, 4vw, 3.5rem)',
            fontWeight: 900, color: '#ffffff', letterSpacing: '-2px', marginTop: '8px'
          }}>
            Frequently Asked <span style={{ color: '#00d4ff' }}>Questions</span>
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              style={{
                background: open === i ? 'rgba(0,212,255,0.05)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${open === i ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                borderRadius: '16px', overflow: 'hidden', transition: 'all 0.3s ease'
              }}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '20px 24px', background: 'none', border: 'none', cursor: 'pointer',
                  textAlign: 'left', gap: '16px'
                }}
              >
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, color: open === i ? '#00d4ff' : '#fff', fontSize: '1rem', lineHeight: 1.4 }}>
                  {faq.q}
                </span>
                <i
                  className={`fas fa-chevron-${open === i ? 'up' : 'down'}`}
                  style={{ color: open === i ? '#00d4ff' : 'rgba(255,255,255,0.4)', fontSize: '0.85rem', flexShrink: 0, transition: 'all 0.3s' }}
                />
              </button>

              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <p style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      color: 'rgba(255,255,255,0.65)',
                      fontSize: '0.92rem', lineHeight: 1.7,
                      padding: '0 24px 20px 24px', margin: 0
                    }}>
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
