import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Code,
  Code2,
  Mail,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  Copy,
  Check,
  Smartphone,
  Share2,
  RefreshCcw,
  User,
  MessageCircle,
  Video
} from 'lucide-react';
import DemoOverlayFrame from './DemoOverlayFrame';

const ICON_OPTIONS = [
  { name: 'Globe', icon: Globe },
  { name: 'Code', icon: Code },
  { name: 'Code2', icon: Code2 },
  { name: 'Mail', icon: Mail },
  { name: 'User', icon: User },
  { name: 'MessageCircle', icon: MessageCircle },
  { name: 'Video', icon: Video },
  { name: 'Sparkles', icon: Sparkles },
  { name: 'Share2', icon: Share2 },
  { name: 'ExternalLink', icon: ExternalLink }
];

const EMOJI_AVATARS = ['⚡', '🚀', '👨‍💻', '🎨', '💻', '✨', '🔥', '👑', '🌐', '🔮'];

const THEMES = [
  { id: 'cyber', label: 'Cyber', bg: 'from-cyan-950 via-slate-900 to-purple-950', btnBg: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/30' },
  { id: 'aurora', label: 'Aurora', bg: 'from-emerald-950 via-slate-900 to-teal-950', btnBg: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30' },
  { id: 'sunset', label: 'Sunset', bg: 'from-purple-950 via-pink-950 to-amber-950', btnBg: 'bg-pink-500/20 border-pink-400/50 text-pink-200 hover:bg-pink-500/30' },
  { id: 'neon', label: 'Neon', bg: 'from-black via-zinc-950 to-black', btnBg: 'bg-lime-500/20 border-lime-400/50 text-lime-200 hover:bg-lime-500/30' },
  { id: 'minimal', label: 'Minimal', bg: 'from-slate-950 via-zinc-900 to-slate-950', btnBg: 'bg-white/10 border-white/20 text-white hover:bg-white/20' }
];

const DEFAULT_LINKS = [
  { id: '1', title: 'Portfolio Website', url: 'https://roshan.dev', icon: 'Globe', enabled: true },
  { id: '2', title: 'GitHub Code Repos', url: 'https://github.com', icon: 'Code2', enabled: true },
  { id: '3', title: 'LinkedIn Profile', url: 'https://linkedin.com', icon: 'User', enabled: true },
  { id: '4', title: 'Twitter / X', url: 'https://x.com', icon: 'Share2', enabled: true }
];

export const LinkInBioDemo = ({ isOpen, onClose }) => {
  const [profile, setProfile] = useState({
    name: 'Roshan Panday',
    bio: 'Full-Stack Developer & UI/UX Architect crafting next-gen web apps.',
    avatar: '⚡',
    theme: 'cyber'
  });

  const [links, setLinks] = useState(DEFAULT_LINKS);
  const [toastMsg, setToastMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  // Check URL parameter for imported state on initial load
  useEffect(() => {
    try {
      const hash = window.location.hash;
      if (hash.includes('bioData=')) {
        const base64 = hash.split('bioData=')[1];
        if (base64) {
          const jsonStr = decodeURIComponent(atob(base64));
          const parsed = JSON.parse(jsonStr);
          if (parsed.name) setProfile(prev => ({ ...prev, name: parsed.name, bio: parsed.bio || prev.bio, avatar: parsed.avatar || prev.avatar, theme: parsed.theme || prev.theme }));
          if (Array.isArray(parsed.links)) setLinks(parsed.links);
        }
      }
    } catch (e) {
      console.warn('Failed to parse bioData from URL', e);
    }
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAddLink = () => {
    if (links.length >= 8) {
      triggerToast('Maximum 8 links allowed!');
      return;
    }
    const newId = Date.now().toString();
    setLinks([
      ...links,
      { id: newId, title: `New Link ${links.length + 1}`, url: 'https://example.com', icon: 'Globe', enabled: true }
    ]);
  };

  const handleRemoveLink = (id) => {
    setLinks(links.filter(l => l.id !== id));
  };

  const handleUpdateLink = (id, field, value) => {
    setLinks(links.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const handleShareProfile = () => {
    try {
      const payload = {
        name: profile.name,
        bio: profile.bio,
        avatar: profile.avatar,
        theme: profile.theme,
        links: links.filter(l => l.enabled)
      };
      const jsonStr = JSON.stringify(payload);
      const base64 = btoa(encodeURIComponent(jsonStr));
      const shareableUrl = `${window.location.origin}${window.location.pathname}#/playground?bioData=${base64}`;

      navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      triggerToast('Base64 profile share URL copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      triggerToast('Failed to generate Base64 link.');
    }
  };

  const handleReset = () => {
    setProfile({
      name: 'Roshan Panday',
      bio: 'Full-Stack Developer & UI/UX Architect crafting next-gen web apps.',
      avatar: '⚡',
      theme: 'cyber'
    });
    setLinks(DEFAULT_LINKS);
    triggerToast('Reset to default profile.');
  };

  const activeTheme = THEMES.find(t => t.id === profile.theme) || THEMES[0];

  const getIconComponent = (iconName) => {
    const item = ICON_OPTIONS.find(i => i.name === iconName);
    const IconComp = item ? item.icon : Globe;
    return <IconComp className="w-4 h-4" />;
  };

  return (
    <DemoOverlayFrame
      isOpen={isOpen}
      onClose={onClose}
      title="Link-in-Bio Builder"
      subtitle="Interactive profile editor & live smartphone preview generator"
      icon={Smartphone}
      badge="MICRO-APP"
      maxWidth="max-w-6xl"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-cyan-500 text-black font-semibold text-xs shadow-lg flex items-center gap-2 border border-cyan-300"
          >
            <Check className="w-4 h-4" />
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile & Links Editor */}
        <div className="lg:col-span-7 space-y-6">
          {/* Profile Section */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <h3 className="text-sm font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Profile Details
            </h3>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Display Name</label>
              <input
                type="text"
                maxLength={40}
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-400"
                placeholder="Your Name"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Bio / Tagline</label>
              <textarea
                rows={2}
                maxLength={120}
                value={profile.bio}
                onChange={e => setProfile({ ...profile, bio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-400 resize-none"
                placeholder="Short bio..."
              />
            </div>

            {/* Avatar Picker */}
            <div>
              <label className="block text-xs text-gray-400 mb-2">Avatar Emoji</label>
              <div className="flex flex-wrap gap-2">
                {EMOJI_AVATARS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setProfile({ ...profile, avatar: emoji })}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all border ${
                      profile.avatar === emoji
                        ? 'bg-cyan-500/20 border-cyan-400 scale-110 shadow-md'
                        : 'bg-black/40 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Selector */}
            <div>
              <label className="block text-xs text-gray-400 mb-2">Color Theme</label>
              <div className="grid grid-cols-5 gap-2">
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setProfile({ ...profile, theme: t.id })}
                    className={`py-1.5 text-xs rounded-xl font-medium border transition-all ${
                      profile.theme === t.id
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Links Management Section */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-2">
                <Globe className="w-4 h-4" /> Links ({links.length}/8)
              </h3>
              <button
                onClick={handleAddLink}
                disabled={links.length >= 8}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Link
              </button>
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2 relative group"
                >
                  <div className="flex items-center gap-2">
                    {/* Icon Select */}
                    <select
                      value={link.icon}
                      onChange={e => handleUpdateLink(link.id, 'icon', e.target.value)}
                      className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/10 text-white text-xs focus:outline-none"
                    >
                      {ICON_OPTIONS.map(i => (
                        <option key={i.name} value={i.name}>
                          {i.name}
                        </option>
                      ))}
                    </select>

                    {/* Title */}
                    <input
                      type="text"
                      value={link.title}
                      onChange={e => handleUpdateLink(link.id, 'title', e.target.value)}
                      placeholder="Title"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 text-white text-xs focus:outline-none"
                    />

                    {/* Enable Toggle */}
                    <button
                      onClick={() => handleUpdateLink(link.id, 'enabled', !link.enabled)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                        link.enabled
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-white/5 border-white/10 text-gray-500'
                      }`}
                    >
                      {link.enabled ? 'Active' : 'Hidden'}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleRemoveLink(link.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* URL */}
                  <input
                    type="text"
                    value={link.url}
                    onChange={e => handleUpdateLink(link.id, 'url', e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-1 rounded-lg bg-black/30 border border-white/5 text-gray-300 text-xs focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleShareProfile}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'Share Link Copied!' : 'Generate Base64 Share Link'}
            </button>
            <button
              onClick={handleReset}
              className="py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-gray-300 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4" /> Reset Defaults
            </button>
          </div>
        </div>

        {/* Right Column: Realistic Smartphone Mockup Preview */}
        <div className="lg:col-span-5 flex justify-center sticky top-4">
          <div className="w-full max-w-[300px] aspect-[9/18] bg-black border-[6px] border-zinc-800 rounded-[44px] shadow-2xl p-3 flex flex-col relative select-none">
            {/* Speaker / Dynamic Island Notch */}
            <div className="w-24 h-4 bg-black rounded-full mx-auto mb-3 flex items-center justify-center border border-white/5 z-20">
              <div className="w-2 h-2 rounded-full bg-zinc-800" />
            </div>

            {/* Smartphone Display Screen */}
            <div
              className={`w-full h-full rounded-[34px] overflow-hidden flex flex-col items-center p-4 relative bg-gradient-to-b ${activeTheme.bg} border border-white/10 text-white shadow-inner`}
            >
              {/* Profile Avatar */}
              <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/30 flex items-center justify-center text-3xl shadow-lg mt-4 mb-2 animate-bounce">
                {profile.avatar}
              </div>

              {/* Profile Name & Bio */}
              <h4 className="text-base font-bold text-center text-white tracking-tight">
                {profile.name || 'Your Name'}
              </h4>
              <p className="text-[11px] text-gray-300 text-center mt-1 px-2 line-clamp-3 leading-tight">
                {profile.bio || 'Your bio snippet goes here...'}
              </p>

              {/* Links List inside Phone */}
              <div className="w-full mt-5 space-y-2 flex-1 overflow-y-auto pr-0.5 custom-scrollbar">
                {links.filter(l => l.enabled).map(link => (
                  <motion.a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${activeTheme.btnBg}`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {getIconComponent(link.icon)}
                      <span className="truncate">{link.title}</span>
                    </div>
                    <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                  </motion.a>
                ))}
              </div>

              {/* Bottom Home Indicator */}
              <div className="w-20 h-1 bg-white/30 rounded-full mx-auto mt-2" />
            </div>
          </div>
        </div>
      </div>
    </DemoOverlayFrame>
  );
};

export default LinkInBioDemo;
