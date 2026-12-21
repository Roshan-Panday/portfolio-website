import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Matter from 'matter-js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw, Hand } from 'lucide-react';
import { aboutData, projectsData, servicesData, teamData } from '../../data';

gsap.registerPlugin(ScrollTrigger);

const PILL_VARIANTS = [
  'ed-skill-pill--navy',
  'ed-skill-pill--ice',
  'ed-skill-pill--soft',
  'ed-skill-pill--offwhite',
];

function extractRealSkills(profile, about) {
  const seen = new Set();
  const list = [];

  const add = (raw) => {
    const label = String(raw || '').trim();
    if (!label) return;
    const key = label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    list.push(label);
  };

  // Profile & team stacks
  (profile?.techStack || []).forEach(add);
  (teamData?.[0]?.stack || []).forEach(add);

  // Databases from real workstation specs
  const dbs = about?.workstation?.databases || aboutData?.workstation?.databases || [];
  dbs.forEach(add);

  // Service tags
  servicesData.forEach((s) => (s.tags || []).forEach(add));

  // Project tech tags
  projectsData.forEach((p) => (p.tech || []).forEach(add));

  // Keep a crisp, well-balanced set for smooth physics & readability
  return list.slice(0, 24);
}

export function PhysicsSkillsPit({ profile, about }) {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const pitRef = useRef(null);
  const pillElsRef = useRef([]);
  const waveDomeRef = useRef(null);
  const engineRef = useRef(null);
  const bodiesRef = useRef([]);
  const wallsRef = useRef([]);
  const runnerRef = useRef(null);
  const rafRef = useRef(null);
  const startedRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  const skills = useMemo(() => extractRealSkills(profile, about), [profile, about]);

  // Helper to build/update boundary walls aligned to container size
  const updateWalls = useCallback((world, width, height) => {
    const thickness = 120;
    const { Bodies, Composite } = Matter;

    if (wallsRef.current.length > 0) {
      Composite.remove(world, wallsRef.current);
      wallsRef.current = [];
    }

    const ground = Bodies.rectangle(width / 2, height + thickness / 2 - 4, width + thickness * 2, thickness, {
      isStatic: true,
      render: { visible: false },
    });
    const leftWall = Bodies.rectangle(-thickness / 2 + 2, height / 2, thickness, height * 3, {
      isStatic: true,
      render: { visible: false },
    });
    const rightWall = Bodies.rectangle(width + thickness / 2 - 2, height / 2, thickness, height * 3, {
      isStatic: true,
      render: { visible: false },
    });
    const ceiling = Bodies.rectangle(width / 2, -height * 1.4, width + thickness * 2, thickness, {
      isStatic: true,
      render: { visible: false },
    });

    wallsRef.current = [ground, leftWall, rightWall, ceiling];
    Composite.add(world, wallsRef.current);
  }, []);

  // Shake / Drop Again handler
  const handleShakeDrop = useCallback(() => {
    const pit = pitRef.current;
    const engine = engineRef.current;
    if (!pit || !engine || bodiesRef.current.length === 0) return;

    const width = pit.clientWidth || 800;
    bodiesRef.current.forEach((body, idx) => {
      const col = idx % 5;
      const spreadX = (width * 0.14) + ((width * 0.72) / 4) * col + (Math.random() - 0.5) * 48;
      const safeX = Math.max(64, Math.min(width - 64, spreadX));
      const dropY = 30 - Math.floor(idx / 5) * 64 - Math.random() * 40;

      Matter.Body.setPosition(body, { x: safeX, y: dropY });
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 5,
        y: 1.5 + Math.random() * 2,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
    });
  }, []);

  // Initialize IntersectionObserver to spawn gravity ONLY when section enters viewport
  useEffect(() => {
    const pit = pitRef.current;
    if (!pit) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !startedRef.current) {
            startedRef.current = true;
            setHasEntered(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.18 }
    );

    observer.observe(pit);
    return () => observer.disconnect();
  }, []);

  // Matter.js physics lifecycle
  useEffect(() => {
    if (!hasEntered) return undefined;
    const pit = pitRef.current;
    if (!pit) return undefined;

    const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Body } = Matter;
    const engine = Engine.create({
      gravity: { x: 0, y: 1.05, scale: 0.001 },
    });
    engineRef.current = engine;

    const width = pit.clientWidth || 800;
    const height = pit.clientHeight || 480;

    updateWalls(engine.world, width, height);

    // Measure actual DOM pill dimensions so physics bodies match visuals cleanly
    const bodies = skills.map((label, idx) => {
      const el = pillElsRef.current[idx];
      const pillW = Math.max(88, Math.min(230, el?.offsetWidth || Math.max(96, label.length * 9 + 34)));
      const pillH = Math.max(38, el?.offsetHeight || 44);
      const isCircle = idx % 7 === 3 && label.length <= 7;

      const cols = width < 640 ? 3 : 5;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x =
        width * 0.15 +
        ((width * 0.7) / Math.max(1, cols - 1)) * col +
        (Math.random() - 0.5) * 32;
      const y = -row * 68 - 40 - Math.random() * 50;

      const body = isCircle
        ? Bodies.circle(Math.max(pillH, Math.min(width - pillH, x)), y, Math.max(pillH * 0.82, 34), {
            restitution: 0.42,
            friction: 0.35,
            frictionAir: 0.012,
            density: 0.0022,
          })
        : Bodies.rectangle(
            Math.max(pillW / 2 + 8, Math.min(width - pillW / 2 - 8, x)),
            y,
            pillW,
            pillH,
            {
              chamfer: { radius: pillH / 2 },
              restitution: 0.38,
              friction: 0.4,
              frictionAir: 0.012,
              density: 0.002,
            }
          );

      body.plugin = { width: pillW, height: pillH, isCircle };
      return body;
    });

    bodiesRef.current = bodies;
    Composite.add(engine.world, bodies);

    // Desktop-only MouseConstraint (never hijack touch scrolling on mobile)
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    let mouseConstraint = null;
    if (isFinePointer) {
      const mouse = Mouse.create(pit);
      // Remove wheel listeners so page scrolling over the pit stays completely smooth
      mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
      mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);

      mouseConstraint = MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.18,
          render: { visible: false },
        },
      });
      Composite.add(engine.world, mouseConstraint);
    }

    const runner = Runner.create();
    runnerRef.current = runner;
    Runner.run(runner, engine);

    setIsReady(true);

    // Sync DOM pill transforms to Matter.js bodies each frame
    const syncFrame = () => {
      const currentW = pit.clientWidth || 800;
      const currentH = pit.clientHeight || 480;

      for (let i = 0; i < bodies.length; i += 1) {
        const body = bodies[i];
        const el = pillElsRef.current[i];
        if (!el) continue;

        // Safety clamp in case a very fast drag throws a body past a wall
        if (body.position.x < -80 || body.position.x > currentW + 80 || body.position.y > currentH + 140) {
          Body.setPosition(body, {
            x: Math.max(50, Math.min(currentW - 50, currentW / 2)),
            y: 40,
          });
          Body.setVelocity(body, { x: 0, y: 0 });
        }

        el.style.transform = `translate3d(${body.position.x}px, ${body.position.y}px, 0) translate(-50%, -50%) rotate(${body.angle}rad)`;
      }

      rafRef.current = requestAnimationFrame(syncFrame);
    };
    rafRef.current = requestAnimationFrame(syncFrame);

    // Keep walls aligned on resize
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          updateWalls(engine.world, w, h);
          bodies.forEach((b) => {
            if (b.position.x > w - 36) {
              Body.setPosition(b, { x: Math.max(36, w - 48), y: b.position.y });
            }
          });
        }
      }
    });
    resizeObserver.observe(pit);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      resizeObserver.disconnect();
      if (mouseConstraint) {
        Composite.remove(engine.world, mouseConstraint);
      }
      Runner.stop(runner);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      engineRef.current = null;
      runnerRef.current = null;
      bodiesRef.current = [];
      wallsRef.current = [];
    };
  }, [hasEntered, skills, updateWalls]);

  // Curved Ice-Blue Wave Wipe + Headline Entrance (GSAP ScrollTrigger inside gsap.context())
  useEffect(() => {
    const section = sectionRef.current;
    const wave = waveDomeRef.current;
    if (!section || !wave) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      gsap.fromTo(
        wave,
        { yPercent: 52, scaleX: 1.15 },
        {
          yPercent: 0,
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'bottom 105%',
            end: 'bottom 38%',
            scrub: 0.6,
          },
        }
      );
    }, section);

    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="editorial-skills" className="ed-skills-band">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        {/* Header */}
        <div ref={headerRef} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="min-w-0">
            <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[#4A4F5C] mb-3">
              07 / Technical Stack · Physics Pit
            </p>
            <h2 className="ed-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-[-0.02em] text-[#111318]">
              Tools of the{' '}
              <span className="italic font-normal text-[#2D4D73]">architecture.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-2 ed-mono text-[11px] text-[#4A4F5C] px-3 py-2 rounded-full bg-white/70 border border-[#111318]/10">
              <Hand size={13} />
              Grab &amp; fling pills
            </span>
            <button
              type="button"
              onClick={handleShakeDrop}
              className="ed-shake-btn min-h-[44px]"
            >
              <RotateCcw size={14} />
              <span>Shake Skills</span>
            </button>
          </div>
        </div>

        {/* Matter.js DOM-synced Physics Container */}
        <div
          ref={pitRef}
          className={`ed-skills-pit ${isReady ? 'is-ready' : ''}`}
          aria-label="Interactive skills physics container"
        >
          <div className="ed-skills-pit-grid" aria-hidden="true" />

          {skills.map((skill, idx) => {
            const variant = PILL_VARIANTS[idx % PILL_VARIANTS.length];
            const isCircle = idx % 7 === 3 && skill.length <= 7;
            return (
              <div
                key={skill}
                ref={(el) => {
                  pillElsRef.current[idx] = el;
                }}
                className={`ed-skill-pill ${variant} ${isCircle ? 'is-circle' : ''}`}
                style={{
                  opacity: isReady ? 1 : 0,
                }}
              >
                <span className="ed-skill-pill-label">{skill}</span>
              </div>
            );
          })}
        </div>

        <p className="ed-mono text-[11px] uppercase tracking-[0.2em] text-[#4A4F5C]/80 mt-4 text-center md:text-left">
          {skills.length} real technologies sourced from active production builds &amp; local AI systems.
        </p>
      </div>

      {/* Video 2 Curved Ice-Blue Wave Wipe */}
      <div className="ed-wave-wipe-wrap" aria-hidden="true">
        <div ref={waveDomeRef} className="ed-wave-wipe-dome" />
      </div>
    </section>
  );
}

export default PhysicsSkillsPit;
