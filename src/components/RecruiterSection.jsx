import React from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { UserCheck, Download, Award, ShieldCheck, CheckCircle2, FileText, ExternalLink } from 'lucide-react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function RecruiterSection() {
  const { recruiterMode } = usePortfolioStore();

  if (!recruiterMode) return null;

  return (
    <section id="recruiter" className="rec-sec relative py-20 bg-gradient-to-b from-[#0a0a1a] via-[#100a26] to-[#020209] border-y-2 border-[#ff006e]/40 animate-in fade-in duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        {/* Top Header Badge */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-xl bg-[#ff006e]/20 border border-[#ff006e]/40 text-[#ff006e]">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-mono text-[#ff006e] font-bold uppercase tracking-widest block">
              RECRUITER & TALENT ACQUISITION MODE — ACTIVE
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Roshan Panday — Executive Candidate Brief
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Executive Summary */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#00d4ff]" />
                <span>Professional Engineering Profile</span>
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                MCA Graduate specializing in AI Systems, Relational Database Architecture, and Full-Stack Engineering. Proven experience delivering high-performance PHP/React applications, local privacy-first offline AI LLMs (Project ROSA), and low-latency C++ hardware streaming tools.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono pt-2">
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-gray-400">Notice Period:</div>
                  <div className="text-[#00ff88] font-bold">Immediate / 15 Days</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-gray-400">Target Role:</div>
                  <div className="text-white font-bold">System Architect / Lead Dev</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-gray-400">Work Preference:</div>
                  <div className="text-[#00d4ff] font-bold">Remote / Onsite / Hybrid</div>
                </div>
              </div>
            </div>

            {/* Resume Download CTA */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-[#7b00ff]/20 to-[#ff006e]/20 border border-[#ff006e]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-white">Full Official Resume (PDF)</h4>
                <p className="text-xs text-gray-300">Complete work history, verified academic transcripts, and contact info.</p>
              </div>
              <a
                href={resolveAssetUrl('./assets/roshan-resume.pdf')}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#ff006e] to-[#7b00ff] text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(255,0,110,0.5)] hover:shadow-[0_0_35px_rgba(255,0,110,0.8)] transition-all flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          {/* Academic & Cisco Credentials */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-[#ff006e]" />
                <span>Verified Certifications</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5">
                  <div>
                    <div className="font-bold text-white">Master of Computer Applications (MCA)</div>
                    <div className="text-gray-400 font-mono">AI & Database Specialization</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-[#00ff88]/20 text-[#00ff88] font-mono font-bold">VERIFIED</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5">
                  <div>
                    <div className="font-bold text-white">4x Cisco Network & Security Badges</div>
                    <div className="text-gray-400 font-mono">Threat Mgmt, Routing, Hardware</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-[#00d4ff]/20 text-[#00d4ff] font-mono font-bold">CISCO</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5">
                  <div>
                    <div className="font-bold text-white">IIT Madras Validation</div>
                    <div className="text-gray-400 font-mono">Technical Excellence Certification</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-[#7b00ff]/20 text-[#a18cd1] font-mono font-bold">IIT MADRAS</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
