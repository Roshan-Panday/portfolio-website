import React, { useEffect, useState, useRef } from 'react';

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [ringPosition, setRingPosition] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [accentColor, setAccentColor] = useState('#00d4ff');
  const [themeMode, setThemeMode] = useState('theme-aurora');
  const [particles, setParticles] = useState([]);

  const animFrame = useRef();
  const lastSparkleTime = useRef(0);
  const themeModeRef = useRef('theme-aurora');

  // Read CSS --accent variable and theme class every 500ms
  useEffect(() => {
    const updateAccentAndTheme = () => {
      const computedAccent =
        getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#00d4ff';
      setAccentColor(computedAccent);

      const rootClasses = Array.from(document.documentElement.classList);
      const bodyClasses = Array.from(document.body.classList);
      const combined = [...rootClasses, ...bodyClasses];

      let mode = 'theme-aurora';
      if (combined.includes('theme-void')) {
        mode = 'theme-void';
      } else if (combined.includes('theme-prism')) {
        mode = 'theme-prism';
      } else if (combined.includes('theme-rosa')) {
        mode = 'theme-rosa';
      }
      setThemeMode(mode);
      themeModeRef.current = mode;
    };

    updateAccentAndTheme();
    const interval = setInterval(updateAccentAndTheme, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });

      // Check hover state on interactive elements
      const target = e.target;
      const isInteractive = target.closest(
        'a, button, input, select, textarea, [data-cursor="hover"], .cursor-pointer'
      );
      setIsHovered(!!isInteractive);

      // PRISM mode sparkle trail (spawn particle every 100ms on mouse move)
      if (themeModeRef.current === 'theme-prism') {
        const now = Date.now();
        if (now - lastSparkleTime.current >= 100) {
          lastSparkleTime.current = now;
          const newParticle = {
            id: `${now}-${Math.random()}`,
            x: e.clientX,
            y: e.clientY,
            createdAt: now,
            size: Math.random() * 4 + 4,
          };
          setParticles((prev) => [...prev.filter((p) => now - p.createdAt < 600), newParticle]);
        }
      }
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    // Smooth ring lerp tracking
    const updateRing = () => {
      setRingPosition((prev) => ({
        x: prev.x + (position.x - prev.x) * 0.18,
        y: prev.y + (position.y - prev.y) * 0.18,
      }));
      animFrame.current = requestAnimationFrame(updateRing);
    };
    animFrame.current = requestAnimationFrame(updateRing);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(animFrame.current);
    };
  }, [position.x, position.y]);

  // Clean up expired particles periodically
  useEffect(() => {
    if (particles.length === 0) return;
    const timer = setTimeout(() => {
      const now = Date.now();
      setParticles((prev) => prev.filter((p) => now - p.createdAt < 600));
    }, 200);
    return () => clearTimeout(timer);
  }, [particles]);

  const activeColor = isHovered ? '#ff006e' : accentColor;
  const activeBorderColor = isHovered ? 'rgba(255, 0, 110, 0.8)' : accentColor;

  // Determine ring shape styling based on themeMode
  const getRingStyle = () => {
    const scaleVal = isClicking ? 0.8 : isHovered ? 1.5 : 1;
    const baseStyle = {
      left: `${ringPosition.x}px`,
      top: `${ringPosition.y}px`,
      borderColor: activeBorderColor,
    };

    if (themeMode === 'theme-rosa') {
      // Diamond / Square outer cursor ring
      return {
        ...baseStyle,
        borderRadius: '0px',
        transform: `translate(-50%, -50%) rotate(45deg) scale(${scaleVal})`,
      };
    }

    if (themeMode === 'theme-void') {
      // Tactical reticle / crosshair style outer ring
      return {
        ...baseStyle,
        borderRadius: '50%',
        transform: `translate(-50%, -50%) scale(${scaleVal})`,
      };
    }

    // Default AURORA / PRISM (circular ring)
    return {
      ...baseStyle,
      borderRadius: '50%',
      transform: `translate(-50%, -50%) scale(${scaleVal})`,
    };
  };

  return (
    <>
      <style>{`
        @keyframes sparkleFade {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.2);
          }
        }
        .prism-sparkle {
          animation: sparkleFade 600ms forwards ease-out;
        }
      `}</style>

      {/* Sparkle Particles (PRISM mode) — emoji symbols */}
      {themeMode === 'theme-prism' &&
        particles.map((p) => {
          const symbols = ['✦', '✿', '♡', '★', '◆', '✩', '⋆'];
          const colors = ['#ff6b9d', '#ffd93d', '#c084fc', '#f9a8d4', '#fb7185'];
          const sym = symbols[Math.floor(Math.random() * symbols.length)];
          const col = colors[Math.floor(Math.random() * colors.length)];
          return (
            <div
              key={p.id}
              className="prism-sparkle fixed pointer-events-none z-[9999]"
              style={{
                left: `${p.x + (Math.random() - 0.5) * 20}px`,
                top: `${p.y + (Math.random() - 0.5) * 20}px`,
                fontSize: `${p.size + 4}px`,
                color: col,
                filter: `drop-shadow(0 0 6px ${col})`,
              }}
            >
              {sym}
            </div>
          );
        })}

      {/* Center Dot Cursor */}
      <div
        id="cdot"
        className="cursor-dot"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: `translate(-50%, -50%) scale(${isClicking ? 0.6 : isHovered ? 1.4 : 1})`,
          backgroundColor: activeColor,
        }}
      />

      {/* Lagging Outer Ring */}
      <div
        id="cring"
        className={`cursor-ring ${isHovered ? 'hovering' : ''} relative`}
        style={getRingStyle()}
      >
        {/* VOID Mode Crosshair Reticle Ticks */}
        {themeMode === 'theme-void' && (
          <>
            <div
              className="absolute -top-2 left-1/2 -translate-x-1/2 w-0.5 h-1.5"
              style={{ backgroundColor: activeColor }}
            />
            <div
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0.5 h-1.5"
              style={{ backgroundColor: activeColor }}
            />
            <div
              className="absolute -left-2 top-1/2 -translate-y-1/2 h-0.5 w-1.5"
              style={{ backgroundColor: activeColor }}
            />
            <div
              className="absolute -right-2 top-1/2 -translate-y-1/2 h-0.5 w-1.5"
              style={{ backgroundColor: activeColor }}
            />
          </>
        )}
      </div>
    </>
  );
}

