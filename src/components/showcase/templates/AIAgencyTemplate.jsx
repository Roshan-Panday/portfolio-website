import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Brain,
  Sparkles,
  Bot,
  Terminal,
  Zap,
  CheckCircle2,
  X,
  Play,
  Layers,
  Award,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  BookOpen,
  Send,
  Check,
  Eye
} from 'lucide-react';

const DEFAULT_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=1200&q=80&auto=format&fit=crop';

export default function AIAgencyTemplate({ onClose, theme }) {
  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_IMAGE_FALLBACK;
  };

  // State Management
  const [selectedPromptKey, setSelectedPromptKey] = useState('llm');
  const [promptInput, setPromptInput] = useState(
    'Design a domain-adapted LLM architecture for real-time financial auditing with 32k context window and zero-shot tool invocation...'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [generationStats, setGenerationStats] = useState({
    latency: '142ms',
    tokensPerSec: 94,
    confidence: '99.2%',
    model: 'Neura-70B-v4'
  });

  // Prompt Templates Definition
  const promptTemplates = {
    llm: {
      label: 'Generate Enterprise LLM',
      prompt: 'Design a domain-adapted LLM architecture for real-time financial auditing with 32k context window and zero-shot tool invocation...',
      response: `[NEURA AI CORE OUTPUT]
Architecture: Neura-LLM-70B (MoE 8x7B)
Context Window: 32,768 tokens (FlashAttention-2 enabled)
Quantization: INT4 GPTQ / FP8 Mix
Tools Loaded: [SEC EDGAR Fetcher, SWIFT Parser, Fraud Scorer]
Status: Model compiled in 142ms with 99.2% confidence.`
    },
    vision: {
      label: 'Vision Audit',
      prompt: 'Analyze high-speed industrial assembly line feed for micro-defect detection at 120 FPS...',
      response: `[NEURA VISION ENGINE OUTPUT]
Pipeline: TensorRT YOLOV8-Custom (FP16 Edge Deployment)
Frame Rate: 124.8 FPS Sustained
Defect Detected: Component #A-994 (Surface Scratch 0.02mm)
Action: Signal sent to robotic eject arm in 8.4ms.`
    },
    churn: {
      label: 'Predictive Churn Model',
      prompt: 'Build real-time customer lifetime value and churn risk predictor using clickstream and telemetry events...',
      response: `[NEURA PREDICTIVE ANALYTICS]
Feature Vector: 48 Clickstream Attributes + API Latency Metrics
Churn Risk Score: 0.84 (High Risk - Account #9042)
Recommended Intervention: Auto-trigger VIP Discount Offer & Account Manager Alert.
Estimated ARR Saved: $42,000 / year.`
    }
  };

  const handlePromptSelect = (key) => {
    setSelectedPromptKey(key);
    setPromptInput(promptTemplates[key].prompt);
    setGeneratedOutput('');
  };

  const runModelSimulation = () => {
    setIsGenerating(true);
    setGeneratedOutput('Initializing Neura Tensor Engine...');

    setTimeout(() => {
      setGeneratedOutput(promptTemplates[selectedPromptKey].response);
      setIsGenerating(false);
    }, 1200);
  };

  // Accordion State
  const [expandedAccordion, setExpandedAccordion] = useState('generative');

  // Case Studies Filter & Modal State
  const [caseFilter, setCaseFilter] = useState('All');
  const [selectedCaseModal, setSelectedCaseModal] = useState(null);

  // Consultation Modal State
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);
  const [consultSubmitted, setConsultSubmitted] = useState(false);

  const caseStudies = [
    {
      id: 1,
      title: 'Global Bank Fraud Mitigation',
      category: 'Fintech',
      metric: '+340% Efficiency',
      desc: 'Engineered sub-10ms neural fraud detection for 40M daily SWIFT transactions.',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80&auto=format&fit=crop',
      detailText: 'Implemented custom mixture-of-experts model reducing false positive fraud alerts by 82% while keeping transaction latency below 10ms.'
    },
    {
      id: 2,
      title: 'Autonomous Surgical Vision',
      category: 'Healthcare',
      metric: '99.4% Accuracy',
      desc: 'Real-time 3D laparoscopic tissue segmentation model deployed to edge surgical units.',
      image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=1200&q=80&auto=format&fit=crop',
      detailText: 'Optimized PyTorch model using TensorRT for embedded Nvidia Jetson Orin modules, providing live surgical overlay with sub-5ms delay.'
    },
    {
      id: 3,
      title: 'Hyper-Personalized Recommendation AI',
      category: 'E-Commerce',
      metric: '-60% Query Cost',
      desc: 'Vector search architecture supporting 50M embeddings with instant semantic recall.',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=80&auto=format&fit=crop',
      detailText: 'Migrated legacy search to Qdrant vector database + fine-tuned embedding model, boosting conversion rates by 28%.'
    }
  ];

  const filteredCases = caseFilter === 'All' ? caseStudies : caseStudies.filter((c) => c.category === caseFilter);

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative bg-[#070913]"
      style={{
        backgroundColor: 'var(--bg, #070913)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#070913]/85 border-b border-purple-500/20 px-4 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              NEURA <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-purple-300 font-mono">AI AGENCY</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-mono">Autonomous Machine Intelligence Engineering</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#playground" className="hover:text-cyan-400 transition">AI Playground</a>
          <a href="#capabilities" className="hover:text-cyan-400 transition">Capabilities</a>
          <a href="#cases" className="hover:text-cyan-400 transition">Case Studies</a>
          <a href="#team" className="hover:text-cyan-400 transition">Researchers</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsConsultModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Book AI Architecture Review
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

      {/* Hero Section with AI Model Playground */}
      <section id="playground" className="max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Hero Left Text */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono">
              <Bot className="w-4 h-4 text-cyan-400" /> Enterprise Autonomous Intelligence
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              Custom AI Models & Autonomous Agents for High-Scale Enterprises
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We design, train, and deploy domain-specific LLMs, computer vision pipelines, and multi-agent systems with sub-15ms inference latency.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setIsConsultModalOpen(true)}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-black text-sm shadow-xl shadow-purple-500/25 transition flex items-center gap-2"
              >
                Schedule AI Architecture Consultation <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hero Right: AI Model Playground Simulator */}
          <div className="lg:col-span-6">
            <div
              className="rounded-2xl border border-purple-500/30 bg-slate-900/90 shadow-2xl p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden space-y-4"
              style={{
                backgroundColor: 'var(--card-bg, rgba(15, 23, 42, 0.9))',
                borderColor: 'var(--border, rgba(168, 85, 247, 0.3))'
              }}
            >
              {/* Playground Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-cyan-400" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                    Interactive AI Model Playground
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono">
                  MODEL: NEURA-70B-V4
                </span>
              </div>

              {/* Template Buttons */}
              <div className="flex flex-wrap gap-2">
                {Object.keys(promptTemplates).map((key) => (
                  <button
                    key={key}
                    onClick={() => handlePromptSelect(key)}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                      selectedPromptKey === key
                        ? 'bg-purple-600 text-white font-bold border border-purple-400'
                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {promptTemplates[key].label}
                  </button>
                ))}
              </div>

              {/* Prompt Textarea */}
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Prompt Input Box:</label>
                <textarea
                  rows={3}
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  className="w-full p-3 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              {/* Action Button */}
              <button
                onClick={runModelSimulation}
                disabled={isGenerating}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-slate-950 font-black text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition"
              >
                {isGenerating ? (
                  <>
                    <Zap className="w-4 h-4 animate-spin text-slate-950" /> Simulating Tensor Inference...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-slate-950" /> Run AI Model Simulation
                  </>
                )}
              </button>

              {/* Output Display Window */}
              <div className="p-3 bg-black/80 rounded-xl border border-white/10 font-mono text-xs text-cyan-300 min-h-[110px] space-y-1">
                <div className="text-[10px] text-slate-500 uppercase font-bold">Model Output Stream:</div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-200">
                  {generatedOutput || 'Click "Run AI Model Simulation" to test Neura-70B model response...'}
                </pre>
              </div>

              {/* Model Stats Footer */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-white/10 pt-3">
                <span>Latency: <strong className="text-cyan-400">{generationStats.latency}</strong></span>
                <span>Tokens: <strong className="text-purple-400">{generationStats.tokensPerSec}/s</strong></span>
                <span>Confidence: <strong className="text-emerald-400">{generationStats.confidence}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Capability Accordion */}
      <section id="capabilities" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
            Engineering Capabilities
          </span>
          <h2 className="text-3xl font-black text-white">Full-Stack Artificial Intelligence Architecture</h2>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {[
            {
              id: 'generative',
              title: 'Generative AI & Custom Domain LLMs',
              desc: 'Fine-tuning open-weight foundation models (Llama 3, Mistral, Qwen) on proprietary enterprise data with RLHF and Direct Preference Optimization.',
              stack: 'PyTorch, vLLM, DeepSpeed, Unsloth'
            },
            {
              id: 'vision',
              title: 'Computer Vision & Edge Perception',
              desc: 'Ultra-low latency object detection, spatial tracking, and video stream segmentation deployed to edge hardware.',
              stack: 'TensorRT, OpenCV, CUDA, JetPack'
            },
            {
              id: 'agents',
              title: 'Autonomous Multi-Agent Orchestration',
              desc: 'Designing self-correcting agentic workflows capable of multi-step reasoning, tool usage, and autonomous decision execution.',
              stack: 'LangGraph, AutoGen, CrewAI, Ray'
            },
            {
              id: 'mlops',
              title: 'MLOps Pipeline & Vector Search Optimization',
              desc: 'Scalable automated retraining pipelines, vector index quantization, and model monitoring dashboards.',
              stack: 'Kubeflow, MLflow, Qdrant, Pinecone'
            }
          ].map((item) => {
            const isOpen = expandedAccordion === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-slate-900/60 overflow-hidden transition"
              >
                <button
                  onClick={() => setExpandedAccordion(isOpen ? null : item.id)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <Brain className="w-5 h-5 text-cyan-400 shrink-0" />
                    <span className="text-base font-bold text-white">{item.title}</span>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-cyan-400' : ''}`} />
                </button>

                {isOpen && (
                  <div className="p-5 pt-0 border-t border-white/10 space-y-3 text-xs text-slate-300">
                    <p className="leading-relaxed">{item.desc}</p>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-purple-300">
                      <span className="text-slate-500 font-bold">Tech Stack:</span> {item.stack}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Case Studies Gallery */}
      <section id="cases" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
              Proven Outcomes
            </span>
            <h2 className="text-3xl font-black text-white">Featured Case Studies</h2>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-white/10">
            {['All', 'Fintech', 'Healthcare', 'E-Commerce'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCaseFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  caseFilter === cat ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Case Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredCases.map((cs) => (
            <div
              key={cs.id}
              onClick={() => setSelectedCaseModal(cs)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 overflow-hidden cursor-pointer hover:border-purple-500/40 transition group"
            >
              <div className="h-48 relative overflow-hidden">
                <img
                  src={cs.image}
                  onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
                  alt={cs.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-purple-600/90 text-white font-mono text-[10px] font-bold">
                  {cs.metric}
                </div>
              </div>

              <div className="p-5 space-y-2">
                <span className="text-[11px] font-mono text-cyan-400 uppercase font-bold">{cs.category}</span>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition">{cs.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{cs.desc}</p>
                <div className="pt-2 text-xs font-mono text-purple-300 flex items-center gap-1">
                  View Full Case Study <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Team Showcase */}
      <section id="team" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
            World-Class Research Team
          </span>
          <h2 className="text-3xl font-black text-white">Led by AI Scientists & MLOps Architects</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Dr. Elena Rostova',
              role: 'Chief AI Scientist (ex-DeepMind)',
              focus: 'Generative LLM Fine-Tuning & Alignment',
              pubs: '34 NeurIPS/ICML Publications',
              avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80&auto=format&fit=crop'
            },
            {
              name: 'Marcus Vance',
              role: 'Principal MLOps Architect',
              focus: 'Distributed Inference & TensorRT Optimization',
              pubs: 'Creator of OpenML Engine',
              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop'
            },
            {
              name: 'Dr. Aris Thorne',
              role: 'Autonomous Agents Lead',
              focus: 'Multi-Agent Reasoning & Tool Grounding',
              pubs: '18 ICLR Papers',
              avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80&auto=format&fit=crop'
            }
          ].map((member, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-white/10 bg-slate-900/50 space-y-4 text-center hover:border-cyan-500/40 transition"
            >
              <img
                src={member.avatar}
                onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
                alt={member.name}
                className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-purple-500/40"
              />
              <div>
                <h3 className="text-base font-bold text-white">{member.name}</h3>
                <p className="text-xs text-cyan-400 font-mono">{member.role}</p>
              </div>
              <div className="p-3 bg-black/40 rounded-xl text-xs space-y-1 text-slate-300 font-mono">
                <div>Focus: {member.focus}</div>
                <div className="text-[11px] text-purple-300">{member.pubs}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Case Study Detail Modal */}
      {selectedCaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-purple-500/40 w-full max-w-xl rounded-2xl shadow-2xl p-6 relative space-y-4">
            <button
              onClick={() => setSelectedCaseModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-mono text-cyan-400 uppercase font-bold">{selectedCaseModal.category} Case Study</span>
            <h3 className="text-2xl font-black text-white">{selectedCaseModal.title}</h3>

            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 font-mono text-xs font-bold inline-block">
              Primary Outcome: {selectedCaseModal.metric}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedCaseModal.detailText}</p>

            <button
              onClick={() => setSelectedCaseModal(null)}
              className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* Consultation Modal */}
      {isConsultModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-purple-500/40 w-full max-w-md rounded-2xl shadow-2xl p-6 relative space-y-4">
            <button
              onClick={() => {
                setIsConsultModalOpen(false);
                setConsultSubmitted(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!consultSubmitted ? (
              <>
                <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold">
                  <Sparkles className="w-4 h-4" /> AI ARCHITECTURE REVIEW
                </div>
                <h3 className="text-xl font-black text-white">Book Technical AI Consultation</h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">AI Objective / Use-Case:</label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Fine-tune custom LLM for automated medical coding..."
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Corporate Email:</label>
                    <input
                      type="email"
                      placeholder="cto@enterprise.com"
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setConsultSubmitted(true)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-xs shadow-lg"
                >
                  Schedule 45-Min Architecture Review
                </button>
              </>
            ) : (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-bold text-white">Consultation Requested</h3>
                <p className="text-xs text-slate-300">
                  Our Principal AI Architect will send calendar invites within 1 hour.
                </p>
                <button
                  onClick={() => {
                    setIsConsultModalOpen(false);
                    setConsultSubmitted(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                >
                  Done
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
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-white">NEURA Autonomous Intelligence</span>
          </div>
          <div>&copy; 2026 NEURA AI Inc. All Rights Reserved.</div>
        </div>
      </footer>
    </div>
  );
}
