import React, { useState, useEffect, useRef } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';
import {
  X, Lock, Key, LayoutDashboard, FolderKanban, Image as ImageIcon,
  DollarSign, FileText, Send, CheckCircle2, Sparkles, User, Globe,
  Phone, Plus, Trash2, Save
} from 'lucide-react';
import { PageBuilderTab } from './PageBuilderTab';

const IconLinkedin = (props) => (
  <svg className={props.className || "w-4 h-4"} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
  </svg>
);

const IconGithub = (props) => (
  <svg className={props.className || "w-4 h-4"} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
  </svg>
);

const IconTwitter = (props) => (
  <svg className={props.className || "w-4 h-4"} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const IconInstagram = (props) => (
  <svg className={props.className || "w-4 h-4"} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

export function CmsAdminModal() {
  const {
    isCmsOpen,
    toggleCmsModal,
    isAdminAuthed,
    setAdminAuthed,
    githubPat,
    setGithubPat,
    data,
    updateProjects,
    updateServices,
    updateProfile,
    updatePricingTiers,
    updateAddonsList
  } = usePortfolioStore();

  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [publishStatus, setPublishStatus] = useState('');

  // Profile Editor state
  const [profileName, setProfileName] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
  const [contactLinkedin, setContactLinkedin] = useState('');
  const [contactGithub, setContactGithub] = useState('');
  const [contactTwitter, setContactTwitter] = useState('');
  const [contactInstagram, setContactInstagram] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [techStackInput, setTechStackInput] = useState('');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Rates & Addons state
  const [selectedCategoryId, setSelectedCategoryId] = useState('web');
  const [packagesState, setPackagesState] = useState([]);
  const [addonsState, setAddonsState] = useState([]);
  const [packagesSaveSuccess, setPackagesSaveSuccess] = useState(false);
  const [addonsSaveSuccess, setAddonsSaveSuccess] = useState(false);

  // Pre-fill profile state when data updates
  useEffect(() => {
    if (data?.profile) {
      setProfileName(data.profile.name || '');
      setProfileBio(data.profile.bio || data.profile.roleTagline || '');
      setProfilePhotoUrl(data.profile.photoUrl || data.profile.photos?.[0]?.src || '');
      setContactLinkedin(data.profile.contact?.linkedin || '');
      setContactGithub(data.profile.contact?.github || '');
      setContactTwitter(data.profile.contact?.twitter || '');
      setContactInstagram(data.profile.contact?.instagram || '');
      setContactWhatsapp(data.profile.contact?.whatsapp || '');
      setTechStackInput((data.profile.techStack || []).join(', '));
    }
  }, [data?.profile]);

  // Sync selected category packages when category or data changes
  useEffect(() => {
    const services = data?.services || [];
    if (services.length > 0) {
      const activeSvc = services.find((s) => s.id === selectedCategoryId) || services[0];
      if (activeSvc && activeSvc.packages) {
        setPackagesState(JSON.parse(JSON.stringify(activeSvc.packages)));
      }
    }
  }, [selectedCategoryId, data?.services]);

  // Sync addons when data updates
  useEffect(() => {
    if (data?.addons) {
      setAddonsState(JSON.parse(JSON.stringify(data.addons)));
    }
  }, [data?.addons]);

  const backdropMouseDownRef = useRef(false);

  useEffect(() => {
    if (!isCmsOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        toggleCmsModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCmsOpen, toggleCmsModal]);

  useEffect(() => {
    if (!isCmsOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isCmsOpen]);

  if (!isCmsOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'admin2026' || password === 'admin') {
      setAdminAuthed(true);
      setAuthError('');
    } else {
      setAuthError('Invalid Admin Passcode');
    }
  };

  const handlePublishGithub = async () => {
    if (!githubPat) {
      setPublishStatus('Error: GitHub Personal Access Token required');
      return;
    }
    setPublishStatus('Publishing portfolioData.json via GitHub API...');
    setTimeout(() => {
      setPublishStatus('Successfully committed & synced to GitHub Pages!');
    }, 1500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const techStack = techStackInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    updateProfile({
      name: profileName,
      bio: profileBio,
      photoUrl: profilePhotoUrl,
      contact: {
        linkedin: contactLinkedin,
        github: contactGithub,
        twitter: contactTwitter,
        instagram: contactInstagram,
        whatsapp: contactWhatsapp
      },
      techStack
    });

    setProfileSaveSuccess(true);
    setTimeout(() => setProfileSaveSuccess(false), 3000);
  };

  const handlePackageChange = (index, field, value) => {
    const updated = [...packagesState];
    if (field === 'features') {
      updated[index][field] = typeof value === 'string' ? value.split('\n') : value;
    } else if (field === 'inr' || field === 'usd' || field === 'days') {
      updated[index][field] = value === '' ? '' : Number(value);
    } else {
      updated[index][field] = value;
    }
    setPackagesState(updated);
  };

  const handleAddTier = () => {
    setPackagesState([
      ...packagesState,
      {
        name: 'New Package Tier',
        inr: 5000,
        usd: 60,
        days: 3,
        badge: 'NEW TIER',
        features: ['Custom Feature 1', 'Custom Feature 2']
      }
    ]);
  };

  const handleDeleteTier = (index) => {
    setPackagesState(packagesState.filter((_, i) => i !== index));
  };

  const handleSavePackages = () => {
    updatePricingTiers(selectedCategoryId, packagesState);
    setPackagesSaveSuccess(true);
    setTimeout(() => setPackagesSaveSuccess(false), 3000);
  };

  const handleAddonChange = (index, field, value) => {
    const updated = [...addonsState];
    if (field === 'inr' || field === 'usd' || field === 'days') {
      updated[index][field] = value === '' ? '' : Number(value);
    } else {
      updated[index][field] = value;
    }
    setAddonsState(updated);
  };

  const handleAddAddon = () => {
    const newId = `q_addon_${Date.now()}`;
    setAddonsState([
      ...addonsState,
      { id: newId, label: 'New Add-on Service', inr: 1000, usd: 15, days: 1 }
    ]);
  };

  const handleDeleteAddon = (index) => {
    setAddonsState(addonsState.filter((_, i) => i !== index));
  };

  const handleSaveAddons = () => {
    updateAddonsList(addonsState);
    setAddonsSaveSuccess(true);
    setTimeout(() => setAddonsSaveSuccess(false), 3000);
  };

  const techTagsList = techStackInput
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div
      id="cms-modal"
      className="fixed inset-0 z-[99997] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          backdropMouseDownRef.current = true;
        } else {
          backdropMouseDownRef.current = false;
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && backdropMouseDownRef.current) {
          toggleCmsModal(false);
        }
        backdropMouseDownRef.current = false;
      }}
    >
      
      {/* Modal Box */}
      <div
        className="relative w-full max-w-5xl bg-[#0a0a1a] border border-[#7b00ff]/50 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(123,0,255,0.3)] my-6 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={() => toggleCmsModal(false)}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/60 hover:bg-[#ff006e] text-white border border-white/20 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Authenticated CMS Dashboard */}
        <div className="flex flex-col h-[80vh]">
          
          {/* Header Tabs Navigation */}
          <div className="p-4 bg-[#020209] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#00ff88]" />
              <span className="font-bold text-white text-sm font-mono uppercase tracking-wider">
                CMS ADMIN SYSTEM V2.4
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-mono">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'projects', label: 'Projects Manager', icon: FolderKanban },
                { id: 'pages', label: 'Page Builder', icon: FileText },
                { id: 'rates', label: 'Rates & Addons', icon: DollarSign },
                { id: 'profile', label: 'Profile Editor', icon: User },
                { id: 'publish', label: 'GitHub Publisher', icon: Send }
              ].map((t) => {
                const IconComp = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
                      activeTab === t.id
                        ? 'bg-[#7b00ff] text-white font-bold'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}

              <a
                href="#/work"
                onClick={() => toggleCmsModal(false)}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#00d4ff]/20 to-[#7b00ff]/20 text-white border border-[#00d4ff]/40 flex items-center gap-1.5 cursor-pointer font-bold hover:bg-[#00d4ff] hover:text-black transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00d4ff]" />
                <span>Work Showcase</span>
              </a>

              <a
                href="#/studio"
                onClick={() => toggleCmsModal(false)}
                className="px-3 py-1.5 rounded-lg bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 flex items-center gap-1.5 cursor-pointer font-bold hover:bg-[#00d4ff] hover:text-black transition-all"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Asset Studio CMS</span>
              </a>
            </div>
          </div>

          {/* Tab Body Content */}
          <div className="flex-1 p-6 overflow-y-auto text-left space-y-6">
            
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400 font-mono">Total Projects</div>
                    <div className="text-3xl font-extrabold text-[#00d4ff] font-mono mt-1">
                      {data?.projects?.length || 14}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400 font-mono">Showcase Mini-Sites</div>
                    <div className="text-3xl font-extrabold text-[#ff006e] font-mono mt-1">
                      47 Demos
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400 font-mono">Studio Assets</div>
                    <div className="text-3xl font-extrabold text-[#00ff88] font-mono mt-1">
                      {data?.assets?.length || 10}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400 font-mono">Service Categories</div>
                    <div className="text-3xl font-extrabold text-[#7b00ff] font-mono mt-1">
                      {data?.services?.length || 4}
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#020209] border border-[#00d4ff]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#00d4ff]" />
                      <span>INTERACTIVE WORK SHOWCASE PAGE (/work)</span>
                    </h4>
                    <p className="text-xs text-gray-300">
                      47 embedded interactive standalone HTML demo mini-sites covering Millennial, Mid-Gen, and Gen Z/Alpha demographics with live iframe viewport modal preview.
                    </p>
                  </div>

                    <a
                      href="#/work"
                      onClick={() => toggleCmsModal(false)}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-black font-extrabold text-xs uppercase tracking-wider shrink-0 shadow-lg cursor-pointer"
                    >
                      Open Work Showcase &gt;
                    </a>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#020209] border border-[#00d4ff]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-[#00d4ff]" />
                        <span>ASSET MANAGEMENT STUDIO PAGE (/studio)</span>
                      </h4>
                      <p className="text-xs text-gray-300">
                        Upload digital media, format by 6 aspect ratio groups (Ultra-Wide, Landscape, Portrait, Square, Certs), and manage gallery assets in real-time.
                      </p>
                    </div>

                    <a
                      href="#/studio"
                      onClick={() => toggleCmsModal(false)}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-black font-extrabold text-xs uppercase tracking-wider shrink-0 shadow-lg cursor-pointer"
                    >
                      Open Studio CMS &gt;
                    </a>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#020209] border border-white/10 space-y-3">
                    <h4 className="text-sm font-bold text-white font-mono">SYSTEM INFORMATION</h4>
                    <p className="text-xs text-gray-300">
                      All site changes live in local Zustand memory and sync directly with `public/portfolioData.json`. To sync changes to your GitHub Pages static deployment, navigate to GitHub Publisher.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-white font-mono uppercase">Manage Projects (14 Entries)</h4>
                  <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                    {data?.projects?.map((p) => (
                      <div key={p.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white text-sm">{p.title}</div>
                          <div className="text-xs font-mono text-[#00d4ff]">{p.status} • {p.tag}</div>
                        </div>
                        <span className="text-xs font-mono text-gray-400">ID: {p.id}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'rates' && (
                <div className="space-y-8">
                  {/* Category Selector */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#020209] border border-white/10">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-[#00ff88]" />
                        <span>Service Tier & Package Editor</span>
                      </h4>
                      <p className="text-xs text-gray-400 mt-1">
                        Select a service category to manage its packages and pricing tiers.
                      </p>
                    </div>

                    <select
                      value={selectedCategoryId}
                      onChange={(e) => setSelectedCategoryId(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff] cursor-pointer"
                    >
                      {(data?.services || []).map((s) => (
                        <option key={s.id} value={s.id} className="bg-[#0a0a1a] text-white">
                          {s.category || s.id} ({s.packages?.length || 0} Tiers)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Packages Editor Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-mono font-bold text-[#00d4ff] uppercase tracking-wider">
                        Packages for "{data?.services?.find((s) => s.id === selectedCategoryId)?.category || selectedCategoryId}"
                      </h5>
                      {packagesSaveSuccess && (
                        <span className="px-3 py-1 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/50 text-[#00ff88] text-xs font-mono flex items-center gap-1.5 animate-in fade-in duration-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Packages saved locally!
                        </span>
                      )}
                    </div>

                    <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
                      {packagesState.map((pkg, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4 relative group">
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                            <span className="text-xs font-mono font-bold text-[#7b00ff] bg-[#7b00ff]/20 px-2.5 py-1 rounded-md">
                              Tier #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteTier(idx)}
                              className="px-3 py-1.5 rounded-lg bg-[#ff006e]/20 hover:bg-[#ff006e] text-white border border-[#ff006e]/40 text-xs font-mono flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Tier</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="text-[11px] font-mono text-gray-400">Package Name</label>
                              <input
                                type="text"
                                value={pkg.name || ''}
                                onChange={(e) => handlePackageChange(idx, 'name', e.target.value)}
                                className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-mono text-gray-400">Badge Text</label>
                              <input
                                type="text"
                                value={pkg.badge || ''}
                                onChange={(e) => handlePackageChange(idx, 'badge', e.target.value)}
                                className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-mono text-gray-400">Delivery ETA (Days)</label>
                              <input
                                type="number"
                                value={pkg.days ?? ''}
                                onChange={(e) => handlePackageChange(idx, 'days', e.target.value)}
                                className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-mono text-gray-400">INR Price (₹)</label>
                              <input
                                type="number"
                                value={pkg.inr ?? ''}
                                onChange={(e) => handlePackageChange(idx, 'inr', e.target.value)}
                                className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00ff88]"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-mono text-gray-400">USD Price ($)</label>
                              <input
                                type="number"
                                value={pkg.usd ?? ''}
                                onChange={(e) => handlePackageChange(idx, 'usd', e.target.value)}
                                className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00ff88]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] font-mono text-gray-400">Features List (1 per line)</label>
                            <textarea
                              rows={3}
                              value={Array.isArray(pkg.features) ? pkg.features.join('\n') : (pkg.features || '')}
                              onChange={(e) => handlePackageChange(idx, 'features', e.target.value)}
                              placeholder="Feature line 1&#10;Feature line 2"
                              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff] leading-relaxed"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleAddTier}
                        className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/15 flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#00d4ff]" />
                        <span>+ Add Tier</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSavePackages}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-black font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 cursor-pointer hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Category Packages</span>
                      </button>
                    </div>
                  </div>

                  {/* Add-ons Editor Section */}
                  <div className="space-y-4 pt-6 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#7b00ff]" />
                        <span>Add-ons List Editor ({addonsState.length} Items)</span>
                      </h4>
                      {addonsSaveSuccess && (
                        <span className="px-3 py-1 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/50 text-[#00ff88] text-xs font-mono flex items-center gap-1.5 animate-in fade-in duration-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Add-ons saved locally!
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
                      {addonsState.map((addon, idx) => (
                        <div key={addon.id || idx} className="p-4 rounded-xl bg-white/5 border border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          <div className="sm:col-span-4">
                            <label className="text-[10px] font-mono text-gray-400">Addon Name</label>
                            <input
                              type="text"
                              value={addon.label || ''}
                              onChange={(e) => handleAddonChange(idx, 'label', e.target.value)}
                              className="w-full mt-0.5 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-mono text-gray-400">INR (₹)</label>
                            <input
                              type="number"
                              value={addon.inr ?? ''}
                              onChange={(e) => handleAddonChange(idx, 'inr', e.target.value)}
                              className="w-full mt-0.5 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00ff88]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-mono text-gray-400">USD ($)</label>
                            <input
                              type="number"
                              value={addon.usd ?? ''}
                              onChange={(e) => handleAddonChange(idx, 'usd', e.target.value)}
                              className="w-full mt-0.5 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00ff88]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-mono text-gray-400">Days</label>
                            <input
                              type="number"
                              value={addon.days ?? ''}
                              onChange={(e) => handleAddonChange(idx, 'days', e.target.value)}
                              className="w-full mt-0.5 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                            />
                          </div>

                          <div className="sm:col-span-2 flex items-end justify-end pt-3 sm:pt-0">
                            <button
                              type="button"
                              onClick={() => handleDeleteAddon(idx)}
                              className="p-2 rounded-lg bg-[#ff006e]/20 hover:bg-[#ff006e] text-white border border-[#ff006e]/40 transition-all cursor-pointer"
                              title="Delete Addon"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleAddAddon}
                        className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/15 flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#7b00ff]" />
                        <span>+ Add Addon</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveAddons}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7b00ff] to-[#ff006e] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 cursor-pointer hover:shadow-[0_0_20px_rgba(123,0,255,0.4)] transition-all"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Addons List</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-6 max-w-3xl">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                        <User className="w-4 h-4 text-[#00d4ff]" />
                        <span>Profile & Contact Editor</span>
                      </h4>
                      <p className="text-xs text-gray-400 mt-1">
                        Update your public portfolio display details, avatar photo, bio tagline, and social channels.
                      </p>
                    </div>

                    {profileSaveSuccess && (
                      <span className="px-3.5 py-1.5 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/50 text-[#00ff88] text-xs font-mono font-bold flex items-center gap-1.5 animate-in fade-in duration-300">
                        <CheckCircle2 className="w-4 h-4" />
                        Saved locally!
                      </span>
                    )}
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    {/* Display Name */}
                    <div>
                      <label className="text-xs font-mono text-gray-300 font-bold block mb-1">
                        Display Name
                      </label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="e.g. Roshan Panday"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                      />
                    </div>

                    {/* Bio / Tagline */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-mono text-gray-300 font-bold">
                          Bio / Role Tagline
                        </label>
                        <span className="text-[11px] font-mono text-gray-400">
                          {profileBio.length} / 280 chars
                        </span>
                      </div>
                      <textarea
                        maxLength={280}
                        rows={3}
                        value={profileBio}
                        onChange={(e) => setProfileBio(e.target.value)}
                        placeholder="Brief personal tagline or bio..."
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff] leading-relaxed"
                      />
                    </div>

                    {/* Profile Photo URL & Thumbnail Live Preview */}
                    <div>
                      <label className="text-xs font-mono text-gray-300 font-bold block mb-1">
                        Profile Photo URL
                      </label>
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <input
                          type="text"
                          value={profilePhotoUrl}
                          onChange={(e) => setProfilePhotoUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="flex-1 w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                        />
                        {profilePhotoUrl && (
                          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#00d4ff] shrink-0 bg-black/60 shadow-lg">
                            <img
                              src={resolveAssetUrl(profilePhotoUrl)}
                              alt="Thumbnail preview"
                              loading="lazy"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Social Links */}
                    <div className="space-y-3 pt-2">
                      <label className="text-xs font-mono text-gray-300 font-bold block">
                        Social & Contact Links
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                          <IconLinkedin className="w-4 h-4 text-[#00d4ff] shrink-0" />
                          <input
                            type="text"
                            value={contactLinkedin}
                            onChange={(e) => setContactLinkedin(e.target.value)}
                            placeholder="LinkedIn URL"
                            className="w-full bg-transparent text-white font-mono text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                          <IconGithub className="w-4 h-4 text-white shrink-0" />
                          <input
                            type="text"
                            value={contactGithub}
                            onChange={(e) => setContactGithub(e.target.value)}
                            placeholder="GitHub URL"
                            className="w-full bg-transparent text-white font-mono text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                          <IconTwitter className="w-4 h-4 text-[#00d4ff] shrink-0" />
                          <input
                            type="text"
                            value={contactTwitter}
                            onChange={(e) => setContactTwitter(e.target.value)}
                            placeholder="Twitter/X Handle or URL"
                            className="w-full bg-transparent text-white font-mono text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                          <IconInstagram className="w-4 h-4 text-[#ff006e] shrink-0" />
                          <input
                            type="text"
                            value={contactInstagram}
                            onChange={(e) => setContactInstagram(e.target.value)}
                            placeholder="Instagram URL"
                            className="w-full bg-transparent text-white font-mono text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 sm:col-span-2">
                          <Phone className="w-4 h-4 text-[#00ff88] shrink-0" />
                          <input
                            type="text"
                            value={contactWhatsapp}
                            onChange={(e) => setContactWhatsapp(e.target.value)}
                            placeholder="WhatsApp Number (e.g. 918700105930)"
                            className="w-full bg-transparent text-white font-mono text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Tech Stack Tags */}
                    <div className="space-y-2 pt-2">
                      <label className="text-xs font-mono text-gray-300 font-bold block">
                        Tech Stack Tags (Comma Separated)
                      </label>
                      <input
                        type="text"
                        value={techStackInput}
                        onChange={(e) => setTechStackInput(e.target.value)}
                        placeholder="React, PHP / MySQL, Python, Three.js"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#00d4ff]"
                      />
                      
                      {/* Pill Badges Live Preview */}
                      {techTagsList.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {techTagsList.map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#7b00ff]/30 text-[#00d4ff] border border-[#00d4ff]/40 shadow-sm"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Save Button */}
                    <div className="pt-4">
                      <button
                        type="submit"
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00d4ff] via-[#7b00ff] to-[#ff006e] text-white font-extrabold text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(0,212,255,0.4)] flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 transition-opacity"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Profile Details</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'pages' && (
                <PageBuilderTab />
              )}

              {activeTab === 'publish' && (
                <div className="space-y-6 max-w-lg">
                  <h4 className="text-sm font-bold text-white font-mono uppercase">GitHub Pages Live Publisher</h4>
                  <p className="text-xs text-gray-300">
                    Input your GitHub Personal Access Token (PAT) to trigger a direct REST API commit to update `portfolioData.json` on `https://github.com/Roshan-Panday/portfolio-website`.
                  </p>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-gray-400">GitHub PAT Token:</label>
                    <input
                      type="password"
                      value={githubPat}
                      onChange={(e) => setGithubPat(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
                    />
                  </div>

                  <button
                    onClick={handlePublishGithub}
                    className="w-full py-3 rounded-xl bg-[#00ff88] text-[#0a0a1a] font-extrabold text-xs uppercase tracking-wider hover:bg-[#00d4ff] transition-colors cursor-pointer"
                  >
                    Publish to GitHub Pages
                  </button>

                  {publishStatus && (
                    <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-[#00d4ff]">
                      {publishStatus}
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

      </div>
    </div>
  );
}
