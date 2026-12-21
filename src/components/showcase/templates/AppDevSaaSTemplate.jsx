import React, { useState, useMemo } from 'react';
import {
  Layout,
  Smartphone,
  Tablet,
  Monitor,
  Zap,
  CheckCircle,
  Play,
  ArrowRight,
  Star,
  Users,
  Terminal,
  Activity,
  Layers,
  Lock,
  X,
  Sparkles,
  Check,
  Building,
  Globe,
  Copy
} from 'lucide-react';

const DEFAULT_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80&auto=format&fit=crop';

export default function AppDevSaaSTemplate({ onClose, theme }) {
  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_IMAGE_FALLBACK;
  };

  // State Management
  const [deviceTab, setDeviceTab] = useState('desktop'); // desktop | tablet | mobile
  const [featureTab, setFeatureTab] = useState('automation'); // automation | telemetry | cicd | rbac
  const [billingCycle, setBillingCycle] = useState('annual'); // monthly | annual
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Free Trial Modal
  const [isTrialModalOpen, setIsTrialModalOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [trialStep, setTrialStep] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  // Simulation Trigger for Mockup
  const [simulatedStatus, setSimulatedStatus] = useState('Idle');
  const [buildLogs, setBuildLogs] = useState([
    'Pipeline #4092: Triggered by main commit 8f9b2a',
    'Static Analysis: 0 vulnerabilities found',
    'Docker build completed in 14.2s',
    'Deployed to production cluster us-east-1'
  ]);

  const triggerSimulation = () => {
    setSimulatedStatus('Building...');
    setTimeout(() => {
      setBuildLogs((prev) => [
        `Pipeline #${Math.floor(4100 + Math.random() * 50)}: Triggered by commit ${Math.random().toString(36).substring(2, 8)}`,
        'Running zero-downtime canary rollout...',
        'Health checks passed 100%',
        ...prev.slice(0, 2)
      ]);
      setSimulatedStatus('Success');
    }, 1200);
  };

  // Testimonial Data
  const testimonials = [
    {
      name: 'Sarah Lin',
      role: 'VP of Engineering, CloudScale',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80&auto=format&fit=crop',
      company: 'CloudScale',
      quote: 'PulseApp reduced our CI/CD deployment cycle times by 68%. Our dev team can ship code 10x faster with zero pipeline friction.',
      rating: 5
    },
    {
      name: 'David Miller',
      role: 'Lead Architect, DevSphere',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop',
      company: 'DevSphere',
      quote: 'The real-time telemetry and automated incident rollbacks saved our production API during Black Friday traffic spikes.',
      rating: 5
    },
    {
      name: 'Elena Rostova',
      role: 'CTO, FinTech Pulse',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80&auto=format&fit=crop',
      company: 'FinTech Pulse',
      quote: 'Granular RBAC and SOC2 compliance out-of-the-box made enterprise customer audits completely effortless for us.',
      rating: 5
    }
  ];

  const generatedSlug = useMemo(() => {
    const formatted = workspaceName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    return formatted ? `pulseapp.io/${formatted}` : 'pulseapp.io/your-workspace';
  }, [workspaceName]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`https://${generatedSlug}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative bg-[#0b0f19]"
      style={{
        backgroundColor: 'var(--bg, #0b0f19)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#0b0f19]/80 border-b border-white/10 px-4 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.25)]">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              PulseApp <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono">SaaS v2.8</span>
            </h1>
            <p className="text-[11px] text-slate-400">Engineering Operations & Automation</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#mockup" className="hover:text-indigo-400 transition">Device View</a>
          <a href="#features" className="hover:text-indigo-400 transition">Platform Features</a>
          <a href="#reviews" className="hover:text-indigo-400 transition">Customer Reviews</a>
          <a href="#pricing" className="hover:text-indigo-400 transition">Pricing Plans</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsTrialModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Start Free Trial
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

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-20 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5" /> All-In-One Engineering Operations Suite
        </div>

        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight max-w-4xl mx-auto tracking-tight">
          Supercharge Your Dev Teams with Continuous Telemetry & Automation
        </h2>

        <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Unify CI/CD pipelines, real-time observability, and zero-trust role access control in a single modern workspace.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => setIsTrialModalOpen(true)}
            className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center gap-2"
          >
            Create Your Free Workspace <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#mockup"
            className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold text-sm transition"
          >
            Explore Device Preview
          </a>
        </div>
      </section>

      {/* Interactive Device Mockup Switcher */}
      <section id="mockup" className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 lg:p-8 backdrop-blur-xl shadow-2xl space-y-6">
          {/* Device Tabs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                Live Interactive Sandbox
              </span>
              <h3 className="text-xl font-bold text-white">Cross-Platform Responsive Preview</h3>
            </div>

            <div className="flex items-center gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/10">
              <button
                onClick={() => setDeviceTab('desktop')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  deviceTab === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="w-4 h-4" /> Desktop
              </button>
              <button
                onClick={() => setDeviceTab('tablet')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  deviceTab === 'tablet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Tablet className="w-4 h-4" /> Tablet
              </button>
              <button
                onClick={() => setDeviceTab('mobile')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  deviceTab === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-4 h-4" /> Mobile
              </button>
            </div>
          </div>

          {/* Dynamic Device Preview Box */}
          <div className="flex justify-center transition-all duration-300">
            {/* Desktop View */}
            {deviceTab === 'desktop' && (
              <div className="w-full rounded-2xl border border-indigo-500/30 bg-black/60 overflow-hidden shadow-2xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                    <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-mono text-slate-400 ml-2">app.pulseops.io/dashboard</span>
                  </div>
                  <button
                    onClick={triggerSimulation}
                    className="px-3 py-1 rounded bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 text-xs font-mono flex items-center gap-1.5"
                  >
                    <Play className="w-3 h-3" /> Run Simulated Build
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                    <div className="text-xs text-slate-400">System Latency (P99)</div>
                    <div className="text-2xl font-black text-emerald-400 font-mono">18.4 ms</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                    <div className="text-xs text-slate-400">Active Build Workers</div>
                    <div className="text-2xl font-black text-indigo-400 font-mono">24 / 24</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                    <div className="text-xs text-slate-400">Simulation State</div>
                    <div className="text-2xl font-black text-amber-400 font-mono">{simulatedStatus}</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2 font-mono text-xs text-slate-300">
                  <div className="text-slate-500 text-[11px] uppercase font-bold">Live Deployment Stream</div>
                  {buildLogs.map((log, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-indigo-300">
                      <Terminal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tablet View */}
            {deviceTab === 'tablet' && (
              <div className="w-full max-w-2xl rounded-2xl border border-indigo-500/30 bg-black/60 overflow-hidden shadow-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-mono text-indigo-400 font-bold">PulseApp Analytics (Tablet View)</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono">ONLINE</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                    <div className="text-xs text-slate-400">Deploy Success Rate</div>
                    <div className="text-2xl font-bold text-emerald-400 font-mono">99.94%</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                    <div className="text-xs text-slate-400">Cluster Memory</div>
                    <div className="text-2xl font-bold text-indigo-400 font-mono">42% Used</div>
                  </div>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80&auto=format&fit=crop"
                  onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
                  alt="Analytics Screen"
                  className="w-full h-48 object-cover rounded-xl border border-white/10"
                />
              </div>
            )}

            {/* Mobile View */}
            {deviceTab === 'mobile' && (
              <div className="w-72 rounded-3xl border-4 border-slate-800 bg-slate-950 overflow-hidden shadow-2xl p-4 space-y-4 text-center">
                <div className="w-16 h-4 bg-slate-800 rounded-full mx-auto mb-2"></div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-indigo-400 font-mono">Pulse Mobile Alert</div>
                  <div className="text-sm font-black text-white">Canary Deployment Passed</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-white/10 text-xs text-left space-y-1 font-mono text-slate-300">
                  <div>Status: 200 OK</div>
                  <div>Pods: 8 Active</div>
                  <div>Latency: 12ms</div>
                </div>
                <button
                  onClick={triggerSimulation}
                  className="w-full py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow"
                >
                  Approve Production
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Feature Matrix Bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-mono font-bold text-indigo-400 tracking-wider uppercase">
            Platform Capabilities
          </span>
          <h2 className="text-3xl font-black text-white">Engineered for High-Velocity Software Teams</h2>
        </div>

        {/* Feature Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex flex-wrap justify-center gap-2 p-1.5 rounded-2xl bg-slate-900 border border-white/10">
            {[
              { id: 'automation', label: 'Workflow Automation', icon: Zap },
              { id: 'telemetry', label: 'Real-Time Telemetry', icon: Activity },
              { id: 'cicd', label: 'CI/CD Pipelines', icon: Layers },
              { id: 'rbac', label: 'Role Access Control', icon: Lock }
            ].map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFeatureTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    featureTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <IconComp className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Feature Spotlight Box */}
        <div className="bg-slate-900/60 rounded-3xl border border-white/10 p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-2xl font-bold text-white">
              {featureTab === 'automation' && 'Autonomous Workflow Trigger & Rollback Systems'}
              {featureTab === 'telemetry' && 'High-Frequency Real-Time Telemetry & Tracing'}
              {featureTab === 'cicd' && 'Parallelized Cloud CI/CD Execution Engine'}
              {featureTab === 'rbac' && 'Zero-Trust Role-Based Security & Audit Logs'}
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {featureTab === 'automation' &&
                'Automatically rollback deployments if error budgets drop below 99.9%. Define event triggers with yaml configs.'}
              {featureTab === 'telemetry' &&
                'Monitor microsecond metric spikes, open telemetry traces, and distributed logs without external agents.'}
              {featureTab === 'cicd' &&
                'Run up to 100 parallel Docker build containers with instant cache sharing across global regions.'}
              {featureTab === 'rbac' &&
                'Enforce SAML SSO, hardware security keys, and strict ephemeral token privileges for every team member.'}
            </p>

            <ul className="space-y-2.5 text-xs text-slate-300 font-mono">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Zero-downtime rolling updates out-of-the-box</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Built-in Slack, PagerDuty, and GitHub integration</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <img
              src={
                featureTab === 'automation'
                  ? 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80&auto=format&fit=crop'
                  : featureTab === 'telemetry'
                  ? 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80&auto=format&fit=crop'
                  : 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80&auto=format&fit=crop'
              }
              onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
              alt="Feature Spotlight"
              className="w-full h-64 lg:h-80 object-cover rounded-2xl border border-white/10 shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section id="reviews" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-mono font-bold text-indigo-400 tracking-wider uppercase">
            Trusted Worldwide
          </span>
          <h2 className="text-3xl font-black text-white">Loved by Modern Engineering Teams</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((test, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-white/10 bg-slate-900/50 space-y-4 hover:border-indigo-500/40 transition"
            >
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(test.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-xs text-slate-300 italic leading-relaxed">"{test.quote}"</p>

              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <img
                  src={test.avatar}
                  onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
                  alt={test.name}
                  className="w-10 h-10 rounded-full object-cover border border-indigo-500/40"
                />
                <div>
                  <h4 className="text-xs font-bold text-white">{test.name}</h4>
                  <p className="text-[11px] text-slate-400">{test.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
          <span className="text-xs font-mono font-bold text-indigo-400 tracking-wider uppercase">
            Simple Pricing
          </span>
          <h2 className="text-3xl font-black text-white">Predictable Plans for Any Scale</h2>

          <div className="inline-flex items-center gap-3 p-1.5 rounded-full bg-slate-900 border border-white/10">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                billingCycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                billingCycle === 'annual' ? 'bg-indigo-600 text-white' : 'text-slate-400'
              }`}
            >
              Annual
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: 'Starter',
              price: billingCycle === 'annual' ? 24 : 29,
              desc: 'For small startup engineering squads.',
              features: ['5 Team Users', '10 Active Build Pipelines', 'Community Discord Support', '99.5% Uptime SLA']
            },
            {
              name: 'Growth',
              popular: true,
              price: billingCycle === 'annual' ? 74 : 89,
              desc: 'For rapidly scaling dev organizations.',
              features: ['25 Team Users', 'Unlimited Build Pipelines', 'Real-Time Telemetry & Tracing', '99.9% Uptime SLA', 'Priority Email Support']
            },
            {
              name: 'Enterprise',
              price: billingCycle === 'annual' ? 249 : 299,
              desc: 'For large mission-critical operations.',
              features: ['Unlimited Users', 'Dedicated K8s Runner Cluster', 'Custom SAML SSO & RBAC', '99.99% Guaranteed SLA', '24/7 Phone & Slack Support']
            }
          ].map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 border transition flex flex-col justify-between relative ${
                plan.popular
                  ? 'border-indigo-500 bg-indigo-950/20 shadow-2xl shadow-indigo-500/10'
                  : 'border-white/10 bg-slate-900/40'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-black uppercase">
                  Most Popular
                </span>
              )}

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400">{plan.desc}</p>
                <div className="py-2 border-y border-white/10">
                  <span className="text-3xl font-black text-white font-mono">${plan.price}</span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => setIsTrialModalOpen(true)}
                className={`mt-6 w-full py-3 rounded-xl font-bold text-xs transition ${
                  plan.popular
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Get Started with {plan.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Free Trial Request Modal */}
      {isTrialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-indigo-500/40 w-full max-w-md rounded-2xl shadow-2xl p-6 relative space-y-4">
            <button
              onClick={() => {
                setIsTrialModalOpen(false);
                setTrialStep(1);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {trialStep === 1 ? (
              <>
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono font-bold">
                  <Sparkles className="w-4 h-4" /> 14-DAY FREE TRIAL
                </div>
                <h3 className="text-xl font-black text-white">Configure Your Workspace</h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Company Email:</label>
                    <input
                      type="email"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Workspace Name:</label>
                    <input
                      type="text"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder="acme-engineering"
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-white/10 text-xs text-slate-400 font-mono">
                    Generated Subdomain:{' '}
                    <span className="text-indigo-400 font-bold">{generatedSlug}</span>
                  </div>
                </div>

                <button
                  disabled={!userEmail || !workspaceName}
                  onClick={() => setTrialStep(2)}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg transition"
                >
                  Create Instant Workspace &rarr;
                </button>
              </>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Workspace Ready!</h3>
                <p className="text-xs text-slate-300">
                  Your 14-day free trial has been provisioned. Use the link below to access your dashboard.
                </p>

                <div className="p-3 bg-black/60 rounded-xl border border-indigo-500/30 flex items-center justify-between text-xs font-mono text-indigo-300">
                  <span className="truncate">https://{generatedSlug}</span>
                  <button
                    onClick={copyToClipboard}
                    className="p-1 text-slate-400 hover:text-white shrink-0"
                    title="Copy URL"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsTrialModalOpen(false);
                    setTrialStep(1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs"
                >
                  Enter Dashboard Now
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
            <Zap className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-white">PulseApp Operations Inc.</span>
          </div>
          <div>&copy; 2026 PulseApp Operations. All Rights Reserved.</div>
        </div>
      </footer>
    </div>
  );
}
