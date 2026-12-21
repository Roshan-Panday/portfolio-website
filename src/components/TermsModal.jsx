import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function TermsModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(2,2,9,0.92)', backdropFilter: 'blur(16px)',
            overflowY: 'auto', WebkitOverflowScrolling: 'touch',
            fontFamily: "'Space Grotesk', sans-serif"
          }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
          <div style={{ maxWidth: '780px', margin: '60px auto', padding: '0 20px 80px 20px' }}>
            <div style={{
              background: '#0a0a0f', border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: '24px', padding: 'clamp(24px, 5vw, 48px)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: '#fff', margin: 0 }}>
                  Terms & <span style={{ color: '#00d4ff' }}>Policy</span>
                </h2>
                <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', fontSize: '1rem' }}>
                  <i className="fas fa-times" />
                </button>
              </div>

              {[
                {
                  title: '1. Project Commencement',
                  body: 'All projects begin upon receipt of the 30% token advance (non-refundable) and all required client content (text, logos, images). Work will not start without both.'
                },
                {
                  title: '2. Payment Terms',
                  body: '30% advance is required to book and begin your project. The remaining 70% is due upon delivery of the final build for review and acceptance. No project files or domain access is transferred until full payment is cleared.'
                },
                {
                  title: '3. Revisions',
                  body: 'Revisions are limited to the number included in the selected plan. Revisions must stay within the original agreed scope. Out-of-scope additions are quoted separately.'
                },
                {
                  title: '4. Delivery Timelines',
                  body: 'Estimated timelines begin from the day work commences (after token payment and content receipt). Delays caused by client response times or late content delivery will extend the timeline proportionally.'
                },
                {
                  title: '5. Intellectual Property',
                  body: 'Upon final payment, the client receives full ownership of the website codebase and design assets. Roshan Panday retains the right to display the project in portfolio unless the client explicitly requests otherwise.'
                },
                {
                  title: '6. Confidentiality',
                  body: 'We treat all client business information, strategies, and data shared during the project with strict confidentiality. We will not share or sell any data to third parties.'
                },
                {
                  title: '7. Refund Policy',
                  body: 'The 30% token advance is non-refundable once work has begun. If a project is cancelled mid-way by the client, Roshan Panday retains payment proportional to work completed. Refunds are only considered if Roshan Panday fails to deliver within 2x the agreed timeline without cause.'
                },
                {
                  title: '8. Support & Maintenance',
                  body: 'Post-delivery support for bug fixes is provided free for 7 days. After that, ongoing support is available under the "1-Year Concierge Care" addon agreement.'
                },
                {
                  title: '9. Governing Law',
                  body: 'These terms are governed by the laws of India. Any disputes shall be resolved through mutual negotiation first, and if unresolved, through the appropriate legal jurisdiction.'
                }
              ].map((section, i) => (
                <div key={i} style={{ marginBottom: '28px', paddingBottom: '28px', borderBottom: i < 8 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                  <h3 style={{ fontFamily: "'Syne', sans-serif", color: '#00d4ff', fontSize: '1rem', fontWeight: 700, marginBottom: '10px' }}>{section.title}</h3>
                  <p style={{ color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0 }}>{section.body}</p>
                </div>
              ))}

              <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: '16px' }}>
                Last updated: March 2026 · Roshan Panday
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
