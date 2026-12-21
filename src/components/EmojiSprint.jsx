import React, { useEffect } from 'react';
import UniversalRaceEngine from './playground/UniversalRaceEngine';

export function EmojiSprint({ onClose, className = '' }) {
  useEffect(() => {
    if (typeof onClose !== 'function') return undefined;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const content = (
    <UniversalRaceEngine
      variant="sprint"
      storageKey="pg_emoji_sprint_v2"
      defaultNames={['Usain Bold', 'Flo-Jo Fab', 'The Flash', 'Speed Racer', 'Turbo Legs']}
      defaultDurationSeconds={10}
      onClose={onClose}
      className={className}
    />
  );

  if (typeof onClose === 'function') {
    return (
      <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-xl p-3 sm:p-6 overflow-y-auto no-lenis">
        <div className="max-w-5xl mx-auto">{content}</div>
      </div>
    );
  }

  return content;
}

export default EmojiSprint;
