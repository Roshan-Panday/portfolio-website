import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Users, Shuffle, Sliders, Copy, Download, Check, Settings, Search
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  shuffleArray,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  getEntrantColor,
  safeStorageLoad,
  safeStorageSave,
} from './entrantUtils';

const WEIGHTS_KEY = 'pg_fair_squad_weights_v1';

// Parse optional inline suffix like "Alice : 8" or "Alice [8]"
function parseWeightFromLabel(name) {
  const m = String(name || '').match(/[:|]\s*(\d+(?:\.\d+)?)\s*$/);
  if (m) {
    const val = Number(m[1]);
    if (Number.isFinite(val) && val > 0) return val;
  }
  return null;
}

export default function FairSquadBalancer({ className = '' }) {
  const {
    entrants,
    setEntrants,
    activeEntrants,
    storageWarning,
  } = useEntrantStore(
    'pg_fair_squad_roster_v1',
    ['Alex', 'Blake', 'Casey', 'Devon', 'Ellis', 'Finley', 'Gray', 'Harper'],
    false
  );

  const [weightsMap, setWeightsMap] = useState(() => safeStorageLoad(WEIGHTS_KEY, {}) || {});
  const [splitBy, setSplitBy] = useState('teams'); // 'teams' | 'size'
  const [teamCountInput, setTeamCountInput] = useState('2');
  const [teamSizeInput, setTeamSizeInput] = useState('4');
  const [balanceMode, setBalanceMode] = useState('snake'); // 'snake' | 'random'
  const [squads, setSquads] = useState([]);
  const [showRoster, setShowRoster] = useState(true);
  const [showWeightEditor, setShowWeightEditor] = useState(true);
  const [weightSearch, setWeightSearch] = useState('');
  const [weightPageLimit, setWeightPageLimit] = useState(40);
  const [squadPageLimit, setSquadPageLimit] = useState(24);
  const [copyMsg, setCopyMsg] = useState('');

  const copyTimerRef = useRef(null);
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    safeStorageSave(WEIGHTS_KEY, weightsMap);
  }, [weightsMap]);

  const getWeight = (ent) => {
    if (Object.prototype.hasOwnProperty.call(weightsMap, ent.id)) {
      const w = Number(weightsMap[ent.id]);
      return Number.isFinite(w) && w >= 0 ? w : 5;
    }
    const parsed = parseWeightFromLabel(ent.name);
    return parsed !== null ? parsed : 5;
  };

  const setWeight = (id, rawVal) => {
    const val = Number(rawVal);
    setWeightsMap((prev) => ({
      ...prev,
      [id]: Number.isFinite(val) && val >= 0 ? val : 0,
    }));
  };

  const buildSquads = () => {
    if (activeEntrants.length === 0) {
      setSquads([]);
      return;
    }
    const weighted = activeEntrants.map((ent, idx) => ({
      ...ent,
      color: ent.color || getEntrantColor(idx),
      weight: getWeight(ent),
    }));

    const numTeams =
      splitBy === 'teams'
        ? Math.max(1, Math.min(weighted.length, Math.floor(Number(teamCountInput) || 2)))
        : Math.max(1, Math.ceil(weighted.length / Math.max(1, Math.floor(Number(teamSizeInput) || 2))));

    const buckets = Array.from({ length: numTeams }, (_, i) => ({
      id: i + 1,
      name: `Squad ${i + 1}`,
      color: getEntrantColor(i),
      totalWeight: 0,
      members: [],
    }));

    if (balanceMode === 'random') {
      const shuffled = shuffleArray(weighted);
      shuffled.forEach((p, idx) => {
        const b = buckets[idx % numTeams];
        b.members.push(p);
        b.totalWeight += p.weight;
      });
    } else {
      // Snake-draft + balanced capacity: shuffle ties first, then sort descending by weight
      const maxPerTeam = Math.ceil(weighted.length / numTeams);
      const sorted = shuffleArray(weighted).sort((a, b) => b.weight - a.weight);
      sorted.forEach((p) => {
        // Pick eligible team with smallest current member count (or weight when equal) so remainders & totals stay fair
        let best = null;
        for (let i = 0; i < buckets.length; i++) {
          const b = buckets[i];
          if (b.members.length >= maxPerTeam) continue;
          if (
            !best ||
            b.totalWeight < best.totalWeight ||
            (b.totalWeight === best.totalWeight && b.members.length < best.members.length)
          ) {
            best = b;
          }
        }
        if (best) {
          best.members.push(p);
          best.totalWeight += p.weight;
        }
      });
    }

    setSquads(buckets);
    setSquadPageLimit(24);
  };

  useEffect(() => {
    if (squads.length === 0 && activeEntrants.length >= 2) {
      buildSquads();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredWeightPlayers = useMemo(() => {
    const q = weightSearch.trim().toLowerCase();
    if (!q) return activeEntrants;
    return activeEntrants.filter((e) => e.name.toLowerCase().includes(q));
  }, [activeEntrants, weightSearch]);

  const handleCopyFormatted = async () => {
    if (squads.length === 0) return;
    const text = squads
      .map((s) => {
        const avg = s.members.length > 0 ? (s.totalWeight / s.members.length).toFixed(1) : '0.0';
        return `**${s.name}** (${s.members.length} players • Total Skill ${s.totalWeight.toFixed(1)} • Avg ${avg})\n${s.members
          .map((m, i) => `${i + 1}. ${m.name} (Skill ${m.weight})`)
          .join('\n')}`;
      })
      .join('\n\n');
    const ok = await copyTextToClipboard(text);
    setCopyMsg(ok ? 'Copied formatted squads!' : 'Copy failed');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyMsg(''), 2500);
  };

  const handleExportCsv = () => {
    if (squads.length === 0) return;
    const header = 'Squad,SquadTotalSkill,MemberIndex,PlayerName,SkillWeight';
    const rows = [];
    squads.forEach((s) => {
      s.members.forEach((m, idx) => {
        rows.push(
          [
            toCsvCell(s.name),
            s.totalWeight.toFixed(2),
            idx + 1,
            toCsvCell(m.name),
            m.weight,
          ].join(',')
        );
      });
    });
    downloadTextFile('fair-squads.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Users className="w-5 h-5 text-sky-400 shrink-0" />
            <span className="truncate">Fair Squad / Team Balancer</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Players
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Skill-weighted snake-draft balancing or pure random squads with WhatsApp/Discord copy
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowWeightEditor((v) => !v)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>{showWeightEditor ? 'Hide Skill Weights' : 'Skill Weights'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRoster((v) => !v)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" style={{ color: 'var(--ed-accent, #38BDF8)' }} />
            <span>{showRoster ? 'Hide Roster' : 'Edit Roster'}</span>
          </button>
        </div>
      </div>

      {/* Balancing Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/75 border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={splitBy}
            onChange={(e) => setSplitBy(e.target.value)}
            className="min-h-[44px] bg-slate-950 border border-white/20 rounded-xl px-3 text-xs font-mono text-white outline-none cursor-pointer"
          >
            <option value="teams">Number of Teams</option>
            <option value="size">Players per Team</option>
          </select>

          <input
            type="number"
            min={1}
            value={splitBy === 'teams' ? teamCountInput : teamSizeInput}
            onChange={(e) =>
              splitBy === 'teams'
                ? setTeamCountInput(e.target.value)
                : setTeamSizeInput(e.target.value)
            }
            className="min-h-[44px] w-20 bg-slate-950 border border-white/20 rounded-xl px-3 text-xs font-mono text-white outline-none"
          />

          <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-white/10">
            {[
              { id: 'snake', label: 'Skill Balance' },
              { id: 'random', label: 'Pure Random' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBalanceMode(m.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  balanceMode === m.id ? 'text-slate-950' : 'text-slate-300'
                }`}
                style={balanceMode === m.id ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={activeEntrants.length === 0}
            onClick={buildSquads}
            className="min-h-[44px] px-4 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
          >
            <Shuffle className="w-4 h-4" />
            <span>Balance Squads</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {copyMsg && (
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> {copyMsg}
            </span>
          )}
          <button
            type="button"
            disabled={squads.length === 0}
            onClick={handleCopyFormatted}
            className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Formatted
          </button>
          <button
            type="button"
            disabled={squads.length === 0}
            onClick={handleExportCsv}
            className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" /> .CSV
          </button>
        </div>
      </div>

      {/* Optional Skill / Rank Weight Editor */}
      {showWeightEditor && activeEntrants.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              Player Skill / Rank Weights (default 5 — or suffix names like <code>Alex:9</code>)
            </span>
            {activeEntrants.length > 6 && (
              <div className="relative min-w-[160px] max-w-xs flex-1">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={weightSearch}
                  onChange={(e) => {
                    setWeightSearch(e.target.value);
                    setWeightPageLimit(40);
                  }}
                  placeholder="Filter players..."
                  className="w-full min-h-[38px] bg-slate-950 border border-white/15 rounded-xl pl-8 pr-3 text-xs font-mono text-white placeholder-slate-500 outline-none"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-[190px] overflow-y-auto pr-1">
            {filteredWeightPlayers.slice(0, weightPageLimit).map((ent) => (
              <div
                key={ent.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-xs"
              >
                <span className="truncate text-slate-200 font-medium">{ent.name}</span>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={getWeight(ent)}
                  onChange={(e) => setWeight(ent.id, e.target.value)}
                  aria-label={`Skill weight for ${ent.name}`}
                  className="min-h-[36px] w-16 bg-slate-900 border border-white/15 rounded-lg px-2 text-center font-mono text-xs text-amber-300 outline-none"
                />
              </div>
            ))}
          </div>

          {filteredWeightPlayers.length > weightPageLimit && (
            <button
              type="button"
              onClick={() => setWeightPageLimit((n) => n + 40)}
              className="w-full min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-300 cursor-pointer"
            >
              Show +40 more players ({filteredWeightPlayers.length - weightPageLimit} left)
            </button>
          )}
        </div>
      )}

      {/* Balanced Squad Cards */}
      {squads.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {squads.slice(0, squadPageLimit).map((s) => {
            const avg = s.members.length > 0 ? (s.totalWeight / s.members.length).toFixed(1) : '0.0';
            return (
              <div
                key={s.id}
                className="rounded-xl border border-white/15 bg-slate-900/70 p-3 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2 gap-2">
                  <span className="font-bold text-xs flex items-center gap-2 text-white truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span>{s.name}</span>
                  </span>
                  <span className="text-[10px] font-mono text-amber-300 shrink-0">
                    Sum {s.totalWeight.toFixed(1)} • Avg {avg}
                  </span>
                </div>
                <div className="max-h-[190px] overflow-y-auto space-y-1 pr-1">
                  {s.members.map((m, idx) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-950/80 border border-white/5 text-xs"
                    >
                      <span className="truncate text-slate-100">
                        <span className="text-[10px] font-mono text-slate-500 mr-1.5">{idx + 1}.</span>
                        {m.name}
                      </span>
                      <span className="text-[10px] font-mono text-amber-300 shrink-0">
                        w:{m.weight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {squads.length > squadPageLimit && (
        <button
          type="button"
          onClick={() => setSquadPageLimit((n) => n + 24)}
          className="w-full min-h-[44px] py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold cursor-pointer"
        >
          Show +24 more squads
        </button>
      )}

      {showRoster && (
        <BulkEntrantManager
          entrants={entrants}
          onChange={setEntrants}
          storageWarning={storageWarning}
          itemLabel="Player"
        />
      )}
    </div>
  );
}
