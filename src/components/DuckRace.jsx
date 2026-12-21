import React, { useEffect } from 'react';
import UniversalRaceEngine from './playground/UniversalRaceEngine';

export function DuckRace({ isOpen = true, onClose, className = '' }) {
  useEffect(() => {
    if (!isOpen || typeof onClose !== 'function') return undefined;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const content = (
    <UniversalRaceEngine
      variant="duck"
      storageKey="pg_duck_race_modal_v2"
      defaultNames={['Sir Quacks-a-Lot', 'Daffy', 'Rubber Duck Supreme', 'Lord Feathersworth']}
      defaultDurationSeconds={30}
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

export default DuckRace;
