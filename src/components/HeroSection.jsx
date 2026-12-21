import React, { useState } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useThemeStore } from '../store/useThemeStore';
import { useModeContent } from '../hooks/useModeContent';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, ShieldCheck, Download, Code2, Award, Terminal } from 'lucide-react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function HeroSection() {
  const { data, recruiterMode, toggleCmsModal } = usePortfolioStore();
  const { mode, heroContent } = useModeContent();
  const [photoIndex, setPhotoIndex] = useState(0);

  const rawProfile = data?.profile;

  const profile = {
    name: rawProfile?.name || 'Roshan Panday',
    title: heroContent.title,
    roleTagline: heroContent.roleTagline,
    availabilityStatus: heroContent.availabilityStatus,
    hardwareSpec: heroContent.hardwareSpec,
    location: rawProfile?.location || 'Nepal / India',
    photos: rawProfile?.photos && rawProfile.photos.length > 0 ? rawProfile.photos : [
      { id: 1, src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80', caption: 'Primary Profile Photo' },
      { id: 2, src: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80', caption: 'Studio & Systems Setup' }
    ],
    stats: heroContent.stats,
    techStack: heroContent.techStack,
    contact: {
      whatsapp: rawProfile?.contact?.whatsapp || '+91 87001 05930',
      email: rawProfile?.contact?.email || 'pandayroshan99@gmail.com',
      github: rawProfile?.contact?.github && !rawProfile.contact.github.includes('Roshan-Panday') ? rawProfile.contact.github : 'https://github.com/roshan-panday',
      location: rawProfile?.contact?.location || 'Nepal / India'
    }
  };

  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [
    { id: 1, src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80', caption: 'Profile Photo' }
  ];

  const handleNextPhoto = () => {
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrevPhoto = () => {
    setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden">
      {/* Background ambient radial lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-[var(--accent,#00d4ff)]/15 via-[var(--secondary,#7b00ff)]/20 to-[#ff006e]/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Bio, Status & Hero Copy */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Live Availability Status Pill */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-[var(--accent,#00d4ff)]/30 text-xs font-mono tracking-wider text-[var(--accent,#00d4ff)] shadow-[0_0_15px_rgba(0,0,0,0.3)]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse" />
              <span>{profile.availabilityStatus}</span>
              <span className="text-gray-500">|</span>
              <span className="text-gray-400 font-normal">{profile.hardwareSpec}</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-none font-sans">
                Roshan <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent,#00d4ff)] via-[var(--secondary,#7b00ff)] to-[#ff006e]">Panday</span>
              </h1>
              <p className="text-lg sm:text-2xl font-mono text-[var(--accent,#00d4ff)] font-semibold tracking-wide pt-1">
                {profile.title}
              </p>
            </div>

            {/* Tagline */}
            <p className="text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed">
              {profile.roleTagline}
            </p>

            {/* Tech Stack Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {profile.techStack.map((tech, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 text-xs font-mono rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:border-[var(--accent,#00d4ff)]/50 hover:text-[var(--accent,#00d4ff)] transition-all"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <a
                href="#collection"
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[var(--accent,#00d4ff)] to-[var(--secondary,#7b00ff)] text-white font-bold text-sm tracking-wider uppercase shadow-[0_0_25px_var(--accent,#00d4ff)]/40 hover:shadow-[0_0_40px_var(--accent,#00d4ff)]/70 hover:-translate-y-0.5 transition-all flex items-center gap-2 group cursor-pointer"
              >
                <span>Explore Work</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              {!recruiterMode ? (
                <a
                  href="#atelier"
                  className="px-8 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-[#ff006e]/50 text-white font-semibold text-sm tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Services & Pricing</span>
                  <Sparkles className="w-4 h-4 text-[#ff006e]" />
                </a>
              ) : (
                <a
                  href={resolveAssetUrl(profile.contact?.resumePdf || './assets/roshan-resume.pdf')}
                  target="_blank"
                  rel="noreferrer"
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#7b00ff] to-[#ff006e] text-white font-semibold text-sm tracking-wider uppercase shadow-[0_0_25px_rgba(255,0,110,0.4)] hover:-translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download CV (PDF)</span>
                </a>
              )}
            </div>

            {/* Stats Badges Grid */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-xl">
              {profile.stats.map((st, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 text-left">
                  <div className="text-xl sm:text-2xl font-extrabold text-[var(--accent,#00d4ff)] font-mono">{st.number}</div>
                  <div className="text-xs text-gray-400 font-sans mt-0.5">{st.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Animated Profile Photo Carousel */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative group max-w-sm w-full">
              
              {/* Morphing Blob Container Outer Border */}
              <div className="hphob relative p-1.5 rounded-[40px] bg-gradient-to-tr from-[var(--accent,#00d4ff)] via-[var(--secondary,#7b00ff)] to-[#ff006e] shadow-[0_0_40px_rgba(123,0,255,0.4)] animate-pulse" data-profile-photo="true">
                
                {/* Photo Aspect Frame */}
                <div className="hphoi relative w-full aspect-[4/5] rounded-[34px] overflow-hidden bg-[#0a0a1a]">
                  <img
                    src={resolveAssetUrl(photos[photoIndex].src)}
                    alt={photos[photoIndex].caption || profile.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                  />
                  
                  {/* Bottom Overlay Info */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#020209] via-[#020209]/70 to-transparent p-5 text-left">
                    <span className="text-[11px] font-mono text-[var(--accent,#00d4ff)] uppercase tracking-wider block">
                      PORTRAIT CAROUSEL [{photoIndex + 1}/{photos.length}]
                    </span>
                    <h3 className="text-white font-bold text-base">
                      {photos[photoIndex].caption || 'Roshan Panday'}
                    </h3>
                  </div>

                  {/* Left & Right Arrow Navigation */}
                  {photos.length > 1 && (
                    <>
                      <button
                        onClick={handlePrevPhoto}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-[var(--accent,#00d4ff)] text-white hover:text-black border border-white/20 transition-all cursor-pointer"
                        title="Previous Photo"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleNextPhoto}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-[var(--accent,#00d4ff)] text-white hover:text-black border border-white/20 transition-all cursor-pointer"
                        title="Next Photo"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Floating Sub-Badge */}
              <div className="absolute -bottom-5 -right-4 px-4 py-2.5 rounded-2xl bg-[#0a0a1a]/90 border border-white/15 backdrop-blur-xl shadow-2xl flex items-center gap-3 text-xs font-mono text-gray-200">
                <Terminal className="w-4 h-4 text-[#00ff88]" />
                <div>
                  <div className="font-bold text-white">{heroContent.subBadge.title}</div>
                  <div className="text-[10px] text-[var(--accent,#00d4ff)]">{heroContent.subBadge.subtitle}</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

