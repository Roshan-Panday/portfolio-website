import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  GitBranch,
  LayoutGrid,
  Sparkles,
  Star,
} from 'lucide-react';
import { projectsData } from '../../data';
import { spotlightTiltProps } from '../utils/motionEffects';

gsap.registerPlugin(ScrollTrigger);

const GITHUB_USER = 'Roshan-Panday';
const CACHE_KEY = 'rp_gh_repos_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

const LANGUAGE_COLORS = {
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  Python: '#3572A5',
  'C++': '#F34B7D',
  Java: '#B07219',
  PHP: '#4F5D95',
  HTML: '#E34C26',
  CSS: '#563D7C',
};

const STATIC_FALLBACK_REPOS = [
  {
    id: 'gh-academia',
    name: 'Academia',
    description:
      'Algorithm implementations, core data structures, and structured computer science reference modules.',
    language: 'C++',
    stars: 14,
    status: 'ARCHIVE',
    html_url: 'https://github.com/Roshan-Panday/Academia',
    homepage: 'https://roshan-panday.github.io/Academia/',
    topics: ['Algorithms', 'Data Structures', 'Java'],
    projectSlug: 'academia',
  },
  {
    id: 'gh-rosa',
    name: 'Project-ROSA-AI',
    description:
      'Offline context-aware AI avatar running quantized local LLMs and Whisper voice pipelines on RTX 3070 Ti.',
    language: 'Python',
    stars: 22,
    status: 'PROTOTYPE',
    html_url: 'https://github.com/Roshan-Panday',
    homepage: null,
    topics: ['PyTorch', 'Whisper', 'Local LLM'],
    projectSlug: 'project-rosa',
  },
  {
    id: 'gh-streamer',
    name: 'Android-ADB-Streamer',
    description:
      'Sub-50ms raw ADB frame-buffer screen mirroring toolkit built in C++ with FFmpeg decoding.',
    language: 'C++',
    stars: 18,
    status: 'TOOLKIT',
    html_url: 'https://github.com/Roshan-Panday',
    homepage: null,
    topics: ['ADB', 'FFmpeg', 'Low Latency'],
    projectSlug: 'android-streamer',
  },
  {
    id: 'gh-mh2d',
    name: 'MH_2D-RPG-Engine',
    description:
      'Custom 2D action RPG game engine engineered from scratch in Java with collision physics and boss AI.',
    language: 'Java',
    stars: 11,
    status: 'LEGACY',
    html_url: 'https://github.com/Roshan-Panday',
    homepage: null,
    topics: ['Physics', 'OOP', '60fps Loop'],
    projectSlug: 'mh-2d-engine',
  },
  {
    id: 'gh-vault',
    name: 'Secure-Vault-Crypto',
    description:
      'Memory-safe terminal transaction ledger using raw C++ pointers and AES-style encrypted audit logs.',
    language: 'C++',
    stars: 9,
    status: 'V2.4',
    html_url: 'https://github.com/Roshan-Panday',
    homepage: null,
    topics: ['Cryptography', 'Memory Safety'],
    projectSlug: 'secure-vault',
  },
  {
    id: 'gh-portfolio',
    name: 'Portfolio-Systems-Engine',
    description:
      'Editorial multi-theme portfolio with Three.js cores, Matter.js physics pit, and 32 live playground widgets.',
    language: 'JavaScript',
    stars: 16,
    status: 'ACTIVE',
    html_url: 'https://github.com/Roshan-Panday',
    homepage: null,
    topics: ['React', 'Three.js', 'GSAP'],
    projectSlug: 'roshan-panday-portfolio-systems',
  },
];

function normalizeApiRepo(repo) {
  return {
    id: `gh-${repo.id || repo.name}`,
    name: repo.name || 'Repository',
    description:
      repo.description ||
      'Open-source architecture & engineering build maintained by Roshan Panday.',
    language: repo.language || 'Code',
    stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
    status: repo.archived ? 'ARCHIVE' : repo.fork ? 'FORK' : 'OPEN SOURCE',
    html_url: repo.html_url || `https://github.com/${GITHUB_USER}`,
    homepage: repo.homepage || null,
    topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 3) : [],
  };
}

export function GitHubOpenSourceGrid({ onSelectProject }) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const mobileTrackRef = useRef(null);

  const [repos, setRepos] = useState(STATIC_FALLBACK_REPOS);
  const [sourceMode, setSourceMode] = useState('curated');
  const [showMobileGrid, setShowMobileGrid] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadRepos() {
      try {
        const cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (
            cached &&
            Array.isArray(cached.items) &&
            cached.items.length > 0 &&
            Date.now() - cached.ts < CACHE_TTL_MS
          ) {
            if (active) {
              setRepos(cached.items);
              setSourceMode('live');
            }
            return;
          }
        }
      } catch {
        // ignore storage errors
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const res = await fetch(
          `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }
        );
        clearTimeout(timeoutId);
        if (!res.ok) return;
        const json = await res.json();
        if (!Array.isArray(json) || json.length === 0) return;

        const cleanList = json
          .filter((r) => !r.fork)
          .slice(0, 6)
          .map(normalizeApiRepo);

        if (cleanList.length > 0 && active) {
          setRepos(cleanList);
          setSourceMode('live');
          try {
            sessionStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ ts: Date.now(), items: cleanList })
            );
          } catch {
            // ignore storage errors
          }
        }
      } catch {
        clearTimeout(timeoutId);
        // Clean static fallback already set
      }
    }

    loadRepos();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll('.ed-gh-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [repos, showMobileGrid]);

  const handleOpenDetails = (repo) => {
    if (typeof onSelectProject !== 'function') return;
    const key = repo.name.toLowerCase().replace(/[-_]+/g, ' ');
    const matched = projectsData.find((p) => {
      const title = p.title.toLowerCase();
      return (
        title === key ||
        key.includes(title.split(' ')[0]) ||
        (repo.projectSlug && p.title.toLowerCase().includes(repo.projectSlug.split('-')[0]))
      );
    });

    if (matched) {
      onSelectProject(matched);
      return;
    }

    onSelectProject({
      id: repo.id,
      title: repo.name,
      status: repo.status || 'OPEN SOURCE',
      tag: `${repo.language} · GitHub Repository`,
      tech: [repo.language, ...(repo.topics || [])].filter(Boolean),
      desc: repo.description,
      challenge: 'Engineered with modular structure, clean memory/state boundaries, and public documentation.',
      solution: 'Maintained as a lightweight, self-contained open-source build on GitHub.',
      result: `${repo.stars} stars · Ready to inspect and clone directly from GitHub.`,
      features: [
        `Primary Language: ${repo.language}`,
        'Clean Open-Source Structure',
        'Zero Bloat Dependencies',
        'Direct GitHub Repository Access',
      ],
      link: repo.homepage || null,
      github: repo.html_url,
      _thumb: null,
    });
  };

  return (
    <div ref={sectionRef} className="mt-16 md:mt-20 pt-14 border-t border-white/10 overflow-x-clip">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[var(--ed-ice,#B9D8F2)]/85 mb-2.5 inline-flex items-center gap-2">
            <GitBranch className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
            <span>
              Open Source &amp; GitHub · {repos.length} Repositories ({sourceMode === 'live' ? 'Live Sync' : 'Verified Archive'})
            </span>
          </p>
          <h3 className="ed-serif text-2xl sm:text-4xl text-[var(--ed-ice-soft,#E3EFFB)] leading-tight">
            GitHub &amp;{' '}
            <em className="italic font-normal ed-accent-text">Open-Source Grid.</em>
          </h3>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowMobileGrid((prev) => !prev)}
            className="md:hidden ed-vault-tab cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 mr-1.5" />
            {showMobileGrid ? 'Swipe Track' : 'Compact Grid'}
          </button>

          <a
            href={`https://github.com/${GITHUB_USER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ed-vault-tab no-underline inline-flex items-center gap-1.5"
          >
            <Code2 className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
            <span>@{GITHUB_USER}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Responsive Equal-Height Grid (3 cols desktop, 2 cols tablet, optional mobile compact grid) */}
      <div
        ref={gridRef}
        className={`${
          showMobileGrid
            ? 'grid grid-cols-1 gap-4'
            : 'hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-5'
        }`}
      >
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} onDetails={() => handleOpenDetails(repo)} />
        ))}
      </div>

      {/* Mobile Swipeable Snap Track (< 768px) */}
      {!showMobileGrid && (
        <div
          ref={mobileTrackRef}
          className="md:hidden ed-mobile-snap-track no-lenis"
        >
          {repos.map((repo) => (
            <div key={repo.id} className="ed-mobile-snap-slide">
              <RepoCard repo={repo} onDetails={() => handleOpenDetails(repo)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RepoCard({ repo, onDetails }) {
  const langColor = LANGUAGE_COLORS[repo.language] || 'var(--ed-accent, #38BDF8)';

  return (
    <article
      {...spotlightTiltProps(3.5)}
      className="ed-gh-card ed-neon-card ed-spotlight-card rounded-2xl p-5 sm:p-6 flex flex-col h-full min-w-0 text-left"
    >
      {/* Top Meta Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 ed-mono text-[10px] font-semibold text-[var(--ed-ice-soft,#E3EFFB)]">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: langColor }}
            aria-hidden="true"
          />
          <span>{repo.language}</span>
        </span>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/35 border border-white/15 ed-mono text-[10px] text-[var(--ed-ice,#B9D8F2)] shrink-0">
          <Star className="w-3 h-3 text-[var(--ed-accent,#38BDF8)]" />
          <span>{repo.stars > 0 ? repo.stars : repo.status}</span>
        </span>
      </div>

      {/* Repo Title + 2-line Description */}
      <div className="relative z-10 space-y-2 mb-4">
        <h4 className="ed-serif text-xl font-bold text-white leading-snug truncate">
          {repo.name}
        </h4>
        <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed line-clamp-2 min-h-[2.6em]">
          {repo.description}
        </p>
      </div>

      {/* Topic Chips */}
      {repo.topics?.length > 0 && (
        <div className="relative z-10 flex flex-wrap gap-1.5 mb-5">
          {repo.topics.slice(0, 3).map((topic) => (
            <span
              key={topic}
              className="ed-mono text-[10px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-[var(--ed-ice,#B9D8F2)]/85"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      {/* Equal-Height Pinned Footer Actions */}
      <div className="relative z-10 mt-auto pt-4 border-t border-white/10 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onDetails}
          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs ed-mono font-semibold text-[var(--ed-ice-soft,#E3EFFB)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
          <span>Details</span>
        </button>

        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
            color: 'var(--ed-navy-deep, #070B16)',
          }}
          className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs ed-mono font-bold inline-flex items-center gap-1.5 no-underline hover:opacity-90 transition-opacity"
        >
          <span>Open Repo</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}

export default GitHubOpenSourceGrid;
