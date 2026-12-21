import React from 'react';
import UniversalRaceEngine from './UniversalRaceEngine';

export default function DuckRaceDemo({ className = '' }) {
  return (
    <UniversalRaceEngine
      variant="duck"
      storageKey="pg_duck_race_demo_v2"
      defaultNames={['Quacky Chan', 'Sir Waddles', 'Duck Vader', 'Bill Gates']}
      defaultDurationSeconds={15}
      className={className}
    />
  );
}
