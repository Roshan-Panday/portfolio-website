import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  AlertTriangle,
  Terminal,
  Cpu,
  Server,
  Activity,
  CheckCircle2,
  X,
  RefreshCw,
  Sliders,
  ChevronRight,
  PhoneCall,
  FileText,
  Zap,
  Radio,
  Eye,
  Search,
  Check,
  ArrowRight
} from 'lucide-react';

const DEFAULT_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80&auto=format&fit=crop';

export default function ITSecurityTemplate({ onClose, theme }) {
  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_IMAGE_FALLBACK;
  };

  // State Management
  const [billingCycle, setBillingCycle] = useState('annual');
  const [threatLevel, setThreatLevel] = useState('Elevated');
  const [isSimulating, setIsSimulating] = useState(true);
  const [activeTab, setActiveTab] = useState('monitor');

  // Audit Modal State
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [auditStep, setAuditStep] = useState(1);
  const [endpointCount, setEndpointCount] = useState(250);
  const [selectedClouds, setSelectedClouds] = useState(['AWS', 'Azure']);
  const [selectedCompliance, setSelectedCompliance] = useState(['SOC2', 'HIPAA']);
  const [auditSubmitted, setAuditSubmitted] = useState(false);

  // Emergency Incident Modal State
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [emergencySeverity, setEmergencySeverity] = useState('Critical');
  const [emergencyDetails, setEmergencyDetails] = useState('');
  const [emergencySubmitted, setEmergencySubmitted] = useState(false);

  // Initial Threat Log Data
  const initialLogs = [
    { id: 1, time: '14:28:42', type: 'DDoS', msg: 'Mitigated 48.2 Gbps SYN Flood on Edge BGP Router', level: 'high' },
    { id: 2, time: '14:28:35', type: 'INTRUSION', msg: 'Blocked SQL Injection payload targeting DB-Node-02', level: 'medium' },
    { id: 3, time: '14:28:20', type: 'ZERO-DAY', msg: 'Isolated suspicious executable on Endpoint WKS-994', level: 'critical' },
    { id: 4, time: '14:28:05', type: 'AUTH', msg: 'Failed brute-force attempt (420 requests) from 185.220.x.x', level: 'low' },
    { id: 5, time: '14:27:50', type: 'MALWARE', msg: 'Quarantined Trojan.Win32.Agent in sandbox container', level: 'medium' },
  ];
  const [threatLogs, setThreatLogs] = useState(initialLogs);

  // Live Threat Generator Simulation
  useEffect(() => {
    if (!isSimulating) return;
    const vectors = ['Ransomware Payload', 'XSS Injection', 'API Credential Spray', 'DNS Tunneling', 'Privilege Escalation'];
    const nodes = ['K8s-Cluster-East', 'Auth-Vault-01', 'Workstation-114', 'Edge-Gateway-04', 'S3-Bucket-Prod'];

    const interval = setInterval(() => {
      const randomVector = vectors[Math.floor(Math.random() * vectors.length)];
      const randomNode = nodes[Math.floor(Math.random() * nodes.length)];
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];

      const newLog = {
        id: Date.now(),
        time: timeStr,
        type: 'AUTO-DEFENSE',
        msg: `Neutralized ${randomVector} on ${randomNode}`,
        level: Math.random() > 0.6 ? 'critical' : Math.random() > 0.3 ? 'high' : 'medium'
      };

      setThreatLogs((prev) => [newLog, ...prev.slice(0, 7)]);
    }, 4000);

    return () => clearInterval(interval);
  }, [isSimulating]);

  // Audit Price Calculation
  const estimatedAuditPrice = useMemo(() => {
    const base = endpointCount * 4.5;
    const cloudMultiplier = 1 + selectedClouds.length * 0.15;
    const complianceMultiplier = 1 + selectedCompliance.length * 0.2;
    return Math.round(base * cloudMultiplier * complianceMultiplier);
  }, [endpointCount, selectedClouds, selectedCompliance]);

  const toggleCloud = (cloud) => {
    setSelectedClouds((prev) =>
      prev.includes(cloud) ? prev.filter((c) => c !== cloud) : [...prev, cloud]
    );
  };

  const toggleCompliance = (item) => {
    setSelectedCompliance((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  };

  const resetAudit = () => {
    setAuditStep(1);
    setAuditSubmitted(false);
    setIsAuditModalOpen(false);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative bg-[#090d16]"
      style={{
        backgroundColor: 'var(--bg, #090d16)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Top Threat Alert Bar */}
      <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-rose-950 border-b border-cyan-500/20 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-mono text-cyan-400 font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            SOC Status: ACTIVE
          </span>
          <span className="text-slate-400 hidden sm:inline">|</span>
          <span className="font-mono text-slate-300">
            Threat Level:{' '}
            <span
              className={`font-bold ${
                threatLevel === 'Critical'
                  ? 'text-rose-400 animate-pulse'
                  : threatLevel === 'Elevated'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              DEFCON {threatLevel === 'Critical' ? '1 (CRITICAL)' : threatLevel === 'Elevated' ? '3 (ELEVATED)' : '5 (NORMAL)'}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-slate-400 font-mono">
          <span className="hidden md:inline">Deflected Today: 1,429 Attacks</span>
          <button
            onClick={() => setIsEmergencyModalOpen(true)}
            className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-[11px] font-semibold transition flex items-center gap-1"
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Emergency SOS
          </button>
        </div>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#090d16]/80 border-b border-white/10 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              CyberShield <span className="text-cyan-400 text-xs px-2 py-0.5 rounded bg-cyan-400/10 border border-cyan-400/20 font-mono">SOC v4.2</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-mono">Next-Gen Enterprise Security Intelligence</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
          <a href="#monitor" className="hover:text-cyan-400 transition">Threat Monitor</a>
          <a href="#capabilities" className="hover:text-cyan-400 transition">Capabilities</a>
          <a href="#estimator" className="hover:text-cyan-400 transition">Audit Estimator</a>
          <a href="#pricing" className="hover:text-cyan-400 transition">SOC Pricing</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAuditModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition flex items-center gap-2"
          >
            <Sliders className="w-4 h-4" /> Request Audit
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section with Live Threat Monitor */}
      <section id="monitor" className="max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
              <Zap className="w-3.5 h-3.5 animate-pulse" /> Zero-Trust Cyber Defense Platform
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
              Autonomous Cybersecurity & Real-Time SOC Intelligence
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Protect enterprise infrastructure across multi-cloud environments with automated ML threat response, micro-segmentation, and 24/7 elite SOC monitoring.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setIsAuditModalOpen(true)}
                className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-cyan-500/25 transition flex items-center gap-2"
              >
                Launch Security Audit <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsEmergencyModalOpen(true)}
                className="px-6 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-sm transition flex items-center gap-2"
              >
                <PhoneCall className="w-4 h-4" /> Rapid Incident SOS
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10">
              <div>
                <div className="text-xl sm:text-2xl font-black text-white font-mono">99.999%</div>
                <div className="text-xs text-slate-400">SOC Uptime SLA</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black text-cyan-400 font-mono">&lt; 1.4s</div>
                <div className="text-xs text-slate-400">Threat Isolation Speed</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">Zero</div>
                <div className="text-xs text-slate-400">Breaches Allowed</div>
              </div>
            </div>
          </div>

          {/* Hero Right: Threat Console Widget */}
          <div className="lg:col-span-6">
            <div
              className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 shadow-2xl p-4 sm:p-6 backdrop-blur-xl relative overflow-hidden"
              style={{
                backgroundColor: 'var(--card-bg, rgba(15, 23, 42, 0.9))',
                borderColor: 'var(--border, rgba(6, 182, 212, 0.3))'
              }}
            >
              {/* Console Header Bar */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-cyan-400" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                    Live SOC Threat Stream
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">Defcon Level:</span>
                  <div className="flex items-center gap-1 bg-black/40 p-1 rounded border border-white/10">
                    {['Low', 'Elevated', 'Critical'].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setThreatLevel(lvl)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                          threatLevel === lvl
                            ? lvl === 'Critical'
                              ? 'bg-rose-500 text-white font-bold'
                              : lvl === 'Elevated'
                              ? 'bg-amber-500 text-slate-950 font-bold'
                              : 'bg-emerald-500 text-slate-950 font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Console Feed Window */}
              <div className="bg-black/60 rounded-xl border border-white/10 p-3 font-mono text-xs space-y-2.5 h-64 overflow-y-auto custom-scrollbar">
                {threatLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-2.5 p-2 rounded bg-white/[0.02] border border-white/5 hover:border-cyan-500/30 transition text-left"
                  >
                    <span className="text-slate-500 text-[11px] shrink-0 font-mono">[{log.time}]</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 uppercase ${
                        log.level === 'critical'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : log.level === 'high'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {log.type}
                    </span>
                    <span className="text-slate-300 text-xs truncate">{log.msg}</span>
                  </div>
                ))}
              </div>

              {/* Console Bottom Action */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2 text-slate-400">
                  <Activity className="w-4 h-4 text-emerald-400 animate-spin" />
                  <span>Auto-Defend Active</span>
                </div>
                <button
                  onClick={() => setIsSimulating(!isSimulating)}
                  className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-400 transition flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
                  {isSimulating ? 'Pause Telemetry' : 'Resume Telemetry'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Image Showcase & Capabilities */}
      <section id="capabilities" className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
            Defense In-Depth Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Enterprise Security Infrastructure Capabilities
          </h2>
          <p className="text-sm text-slate-400">
            Integrated posture management designed for financial, healthcare, and hyperscale environments.
          </p>
        </div>

        {/* 3 Grid Images */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="relative rounded-2xl overflow-hidden group border border-white/10 h-56">
            <img
              src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80&auto=format&fit=crop"
              onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
              alt="Cybersecurity Console"
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex flex-col justify-end">
              <span className="text-cyan-400 font-mono text-xs">01 / SOC Command</span>
              <h3 className="text-lg font-bold text-white">Global SOC Monitoring Console</h3>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden group border border-white/10 h-56">
            <img
              src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=80&auto=format&fit=crop"
              onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
              alt="Server Room Infrastructure"
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex flex-col justify-end">
              <span className="text-cyan-400 font-mono text-xs">02 / Infrastructure</span>
              <h3 className="text-lg font-bold text-white">Hardened Data Center Encryption</h3>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden group border border-white/10 h-56">
            <img
              src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop"
              onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
              alt="Network Security Node"
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex flex-col justify-end">
              <span className="text-cyan-400 font-mono text-xs">03 / Edge Protection</span>
              <h3 className="text-lg font-bold text-white">Zero-Trust Network Mesh</h3>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Cpu,
              title: 'AI Threat Detection',
              desc: 'Autonomous machine learning models analyzing 10M+ events per second for zero-day anomalies.'
            },
            {
              icon: Lock,
              title: 'Zero-Trust Microsegmentation',
              desc: 'Enforce strict identity verification for every user and payload, eliminating lateral network movement.'
            },
            {
              icon: Terminal,
              title: 'Automated Remediation SOAR',
              desc: 'Pre-built playbook scripts that automatically isolate compromised pods and endpoints in milliseconds.'
            },
            {
              icon: Server,
              title: 'Cloud Posture Management (CSPM)',
              desc: 'Continuous compliance drift detection for AWS, Azure, GCP, and Kubernetes clusters.'
            },
            {
              icon: Eye,
              title: 'Dark Web Threat Intelligence',
              desc: 'Proactive credential leak scanning and dark market monitoring for stolen corporate assets.'
            },
            {
              icon: ShieldCheck,
              title: 'SOC2 & ISO Audit Readiness',
              desc: 'Automated evidence collection and real-time compliance reporting for regulatory auditors.'
            }
          ].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] hover:border-cyan-500/40 transition group space-y-3"
              >
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-110 transition">
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Plan Cards */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
          <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
            Transparent Enterprise Pricing
          </span>
          <h2 className="text-3xl font-black text-white">Select Your SOC Protection Tier</h2>
          <p className="text-sm text-slate-400">
            Scale SOC protection as your endpoint count grows. Cancel or upgrade anytime.
          </p>

          {/* Billing Switch */}
          <div className="inline-flex items-center gap-3 p-1.5 rounded-full bg-slate-900 border border-white/10 mt-4">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                billingCycle === 'monthly' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                billingCycle === 'annual' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              Annual Billing
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: 'Starter SOC',
              desc: 'Essential SOC protection for emerging startups and mid-market teams.',
              price: billingCycle === 'annual' ? 1199 : 1499,
              endpoints: 'Up to 100 Endpoints',
              features: ['8/5 Managed SOC Support', 'Basic SIEM & Telemetry', 'Email Alert Escalation', 'Monthly Vulnerability Scan']
            },
            {
              name: 'Pro Enterprise',
              popular: true,
              desc: 'Comprehensive 24/7 SOC coverage with automated threat mitigation.',
              price: billingCycle === 'annual' ? 3199 : 3999,
              endpoints: 'Up to 500 Endpoints',
              features: [
                '24/7 Managed SOC Response',
                'Zero-Trust Engine Included',
                'Automated SOAR Playbooks',
                'SOC2 & HIPAA Evidence Portal',
                'Dedicated Incident Commander'
              ]
            },
            {
              name: 'Zero-Trust Complete',
              desc: 'Custom engineered security architecture for regulated enterprises.',
              price: billingCycle === 'annual' ? 7199 : 8999,
              endpoints: 'Unlimited Endpoints',
              features: [
                'Dedicated SOC Threat Hunters',
                'Custom Machine Learning Models',
                '15-Minute Response SLA',
                'Full Forensic Incident Reports',
                'Executive Board Reporting'
              ]
            }
          ].map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 border transition flex flex-col justify-between relative ${
                plan.popular
                  ? 'border-cyan-500 bg-cyan-950/20 shadow-2xl shadow-cyan-500/10'
                  : 'border-white/10 bg-white/[0.02]'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                  Most Popular Choice
                </span>
              )}

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400 min-h-[32px]">{plan.desc}</p>

                <div className="py-2 border-y border-white/10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white font-mono">${plan.price}</span>
                    <span className="text-xs text-slate-400">/ month</span>
                  </div>
                  <div className="text-[11px] text-cyan-400 font-mono mt-1">{plan.endpoints}</div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => setIsAuditModalOpen(true)}
                className={`mt-6 w-full py-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 ${
                  plan.popular
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                }`}
              >
                Choose {plan.name} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SOC Audit Request Modal */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-cyan-500/40 w-full max-w-xl rounded-2xl shadow-2xl p-6 relative overflow-hidden space-y-6">
            <button
              onClick={resetAudit}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded"
            >
              <X className="w-5 h-5" />
            </button>

            {!auditSubmitted ? (
              <>
                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-cyan-400 font-bold uppercase">
                    Step {auditStep} of 3 • Interactive Quote Estimator
                  </span>
                  <h3 className="text-xl font-black text-white">SOC Audit & Protection Estimator</h3>
                </div>

                {/* Step 1 */}
                {auditStep === 1 && (
                  <div className="space-y-4">
                    <label className="block text-xs font-mono text-slate-300">
                      Select Total Infrastructure Endpoints: <span className="text-cyan-400 font-bold">{endpointCount} Endpoints</span>
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="2500"
                      step="50"
                      value={endpointCount}
                      onChange={(e) => setEndpointCount(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />

                    <div className="p-4 rounded-xl bg-black/40 border border-white/10 flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Estimated Endpoint Coverage:</span>
                      <span className="text-cyan-400 font-bold">${endpointCount * 4.5} / mo</span>
                    </div>

                    <button
                      onClick={() => setAuditStep(2)}
                      className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                    >
                      Next: Cloud Infrastructure &rarr;
                    </button>
                  </div>
                )}

                {/* Step 2 */}
                {auditStep === 2 && (
                  <div className="space-y-4">
                    <label className="block text-xs font-mono text-slate-300">Select Active Cloud Providers:</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['AWS', 'Azure', 'GCP', 'On-Premises'].map((cloud) => (
                        <button
                          key={cloud}
                          onClick={() => toggleCloud(cloud)}
                          className={`p-3 rounded-xl border text-xs font-bold text-left transition flex items-center justify-between ${
                            selectedClouds.includes(cloud)
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-white/10 bg-white/5 text-slate-400'
                          }`}
                        >
                          <span>{cloud}</span>
                          {selectedClouds.includes(cloud) && <Check className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setAuditStep(1)}
                        className="w-1/3 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => setAuditStep(3)}
                        className="w-2/3 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                      >
                        Next: Compliance Standards &rarr;
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3 */}
                {auditStep === 3 && (
                  <div className="space-y-4">
                    <label className="block text-xs font-mono text-slate-300">Select Compliance Framework Requirements:</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['SOC2 Type II', 'HIPAA', 'ISO 27001', 'PCI-DSS'].map((item) => (
                        <button
                          key={item}
                          onClick={() => toggleCompliance(item)}
                          className={`p-3 rounded-xl border text-xs font-bold text-left transition flex items-center justify-between ${
                            selectedCompliance.includes(item)
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-white/10 bg-white/5 text-slate-400'
                          }`}
                        >
                          <span>{item}</span>
                          {selectedCompliance.includes(item) && <Check className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>

                    <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-1">
                      <div className="text-xs text-slate-400">Total Calculated Estimate:</div>
                      <div className="text-2xl font-black text-cyan-400 font-mono">
                        ${estimatedAuditPrice} <span className="text-xs text-slate-400 font-normal">/ month</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setAuditSubmitted(true)}
                      className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                    >
                      Submit Audit Request
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-white">Audit Request Received</h3>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Our Lead Security Architect will review your {endpointCount} endpoint infrastructure and send a full SOC plan to your team within 2 hours.
                </p>
                <div className="p-3 bg-black/40 rounded-xl font-mono text-xs text-cyan-400">
                  Ticket ID: SOC-AUDIT-#{Math.floor(100000 + Math.random() * 900000)}
                </div>
                <button
                  onClick={resetAudit}
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  Close & Return
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Emergency Incident Modal */}
      {isEmergencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rose-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-rose-500/50 w-full max-w-md rounded-2xl shadow-2xl p-6 relative space-y-4">
            <button
              onClick={() => {
                setIsEmergencyModalOpen(false);
                setEmergencySubmitted(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!emergencySubmitted ? (
              <>
                <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-bold">
                  <ShieldAlert className="w-5 h-5 animate-pulse" /> EMERGENCY INCIDENT RESPONSE
                </div>

                <h3 className="text-xl font-black text-white">Dispatch Rapid SOC Intervention</h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Select Incident Severity:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Medium', 'High', 'Critical'].map((sev) => (
                        <button
                          key={sev}
                          onClick={() => setEmergencySeverity(sev)}
                          className={`py-2 rounded text-xs font-mono font-bold transition ${
                            emergencySeverity === sev
                              ? 'bg-rose-500 text-white'
                              : 'bg-white/5 text-slate-400 hover:bg-white/10'
                          }`}
                        >
                          {sev}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Incident Summary / Host IP:</label>
                    <textarea
                      rows={3}
                      value={emergencyDetails}
                      onChange={(e) => setEmergencyDetails(e.target.value)}
                      placeholder="e.g. Active ransomware payload detected on server DB-PROD-01..."
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-rose-500/30 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setEmergencySubmitted(true)}
                  className="w-full py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-500/30"
                >
                  Dispatch SOS Incident Team Now
                </button>
              </>
            ) : (
              <div className="text-center py-6 space-y-3">
                <Activity className="w-10 h-10 text-rose-400 animate-spin mx-auto" />
                <h3 className="text-lg font-bold text-white">SOS Team Dispatched</h3>
                <p className="text-xs text-slate-300">
                  On-call Incident Commander has been paged via emergency PagerDuty link. SLA response time: &lt; 5 minutes.
                </p>
                <button
                  onClick={() => {
                    setIsEmergencyModalOpen(false);
                    setEmergencySubmitted(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-white/10 text-xs font-bold text-slate-300"
                >
                  Dismiss Alert
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4 lg:px-8 bg-black/40 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-white">CyberShield SOC Systems Inc.</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span>SOC2 Type II</span>
            <span>ISO 27001 Certified</span>
            <span>HIPAA Ready</span>
          </div>
          <div>&copy; 2026 CyberShield Inc. All Rights Reserved.</div>
        </div>
      </footer>
    </div>
  );
}
