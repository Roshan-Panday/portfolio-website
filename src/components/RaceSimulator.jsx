import React from 'react';
import UniversalRaceEngine from './playground/UniversalRaceEngine';

export function RaceSimulator({ type = 'horse', className = '' }) {
  const variant = type === 'duck' ? 'duck' : 'horse';
  const defaultNames =
    variant === 'duck'
      ? ['Quacky', 'Waddle', 'Donald', 'Splash']
      : ['Thunderbolt', 'Midnight Dash', 'Solar Flare', 'Starlight'];

  return (
    <UniversalRaceEngine
      variant={variant}
      storageKey={`pg_race_sim_${variant}_v2`}
      defaultNames={defaultNames}
      defaultDurationSeconds={15}
      className={className}
    />
  );
}

export default RaceSimulator;
