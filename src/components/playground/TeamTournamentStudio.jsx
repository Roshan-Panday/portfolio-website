import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Users, Shuffle, Trophy, Copy, Download, Settings, Play, RotateCcw
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  shuffleArray,
  cryptoRandomInt,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
  getEntrantColor,
} from './entrantUtils';

function buildBracketRounds(players) {
  if (players.length < 2) return [];
  const shuffled = shuffleArray(players);
  const size = Math.pow(2, Math.ceil(Math.log2(shuffled.length)));
  // Distribute BYEs evenly so round 1 has balanced matchups
  const slots = new Array(size).fill(null);
  for (let i = 0; i < shuffled.length; i++) {
    slots[i] = shuffled[i];
  }

  const rounds = [];
  let currentMatches = [];
  for (let i = 0; i < size; i += 2) {
    const a = slots[i];
    const b = slots[i + 1];
    let winner = null;
    if (a && !b) winner = a;
    else if (!a && b) winner = b;
    currentMatches.push({
      id: `r0_m${i / 2}`,
      a,
      b,
      winner,
    });
  }
  rounds.push(currentMatches);

  let matchCount = currentMatches.length / 2;
  let rIdx = 1;
  while (matchCount >= 1) {
    const nextRound = [];
    for (let m = 0; m < matchCount; m++) {
      const prevA = rounds[rIdx - 1][m * 2]?.winner || null;
      const prevB = rounds[rIdx - 1][m * 2 + 1]?.winner || null;
      nextRound.push({
        id: `r${rIdx}_m${m}`,
        a: prevA,
        b: prevB,
        winner: null,
      });
    }
    rounds.push(nextRound);
    matchCount /= 2;
    rIdx++;
  }

  return rounds;
}

export default function TeamTournamentStudio({ className = '' }) {
  const {
    entrants,
    setEntrants,
    activeEntrants,
    storageWarning,
  } = useEntrantStore(
    'pg_team_tournament_v2',
    ['Alex', 'Blake', 'Casey', 'Devon', 'Ellis', 'Finley', 'Gray', 'Harper'],
    false
  );

  const [tab, setTab] = useState('teams'); // 'teams' | 'bracket'
  const [splitMode, setSplitMode] = useState('count'); // 'count' | 'size'
  const [teamCountInput, setTeamCountInput] = useState('2');
  const [teamSizeInput, setTeamSizeInput] = useState('4');
  const [teams, setTeams] = useState([]);
  const [showRoster, setShowRoster] = useState(true);
  const [copyMsg, setCopyMsg] = useState('');
  const [visibleTeamLimit, setVisibleTeamLimit] = useState(24);

  // Bracket state
  const [rounds, setRounds] = useState([]);
  const [activeRoundTab, setActiveRoundTab] = useState(0);
  const [matchPageLimit, setMatchPageLimit] = useState(32);

  const copyTimerRef = useRef(null);
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const flashCopy = (msg) => {
    setCopyMsg(msg);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyMsg(''), 2500);
  };

  const generateTeams = () => {
    if (activeEntrants.length === 0) {
      setTeams([]);
      return;
    }
    const shuffled = shuffleArray(activeEntrants);
    const numTeams =
      splitMode === 'count'
        ? Math.max(1, Math.min(shuffled.length, Math.floor(Number(teamCountInput) || 2)))
        : Math.max(
            1,
            Math.ceil(
              shuffled.length /
                Math.max(1, Math.floor(Number(teamSizeInput) || 2))
            )
          );

    const buckets = Array.from({ length: numTeams }, (_, i) => ({
      id: i + 1,
      name: `Team ${i + 1}`,
      color: getEntrantColor(i),
      members: [],
    }));

    shuffled.forEach((player, idx) => {
      buckets[idx % numTeams].members.push(player);
    });

    setTeams(buckets);
    setVisibleTeamLimit(24);
  };

  // Auto-generate initial teams once on mount if empty
  useEffect(() => {
    if (teams.length === 0 && activeEntrants.length >= 2) {
      generateTeams();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyTeams = async () => {
    if (teams.length === 0) return;
    const text = teams
      .map((t) => `${t.name} (${t.members.length}): ${t.members.map((m) => m.name).join(', ')}`)
      .join('\n');
    const ok = await copyTextToClipboard(text);
    flashCopy(ok ? 'Copied teams!' : 'Copy failed');
  };

  const handleExportTeamsCsv = () => {
    if (teams.length === 0) return;
    const header = 'Team,MemberIndex,PlayerName';
    const rows = [];
    teams.forEach((t) => {
      t.members.forEach((m, idx) => {
        rows.push([toCsvCell(t.name), idx + 1, toCsvCell(m.name)].join(','));
      });
    });
    downloadTextFile('teams-split.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  // Tournament functions
  const generateBracket = () => {
    if (activeEntrants.length < 2) return;
    const built = buildBracketRounds(activeEntrants);
    setRounds(built);
    setActiveRoundTab(0);
    setMatchPageLimit(32);
  };

  const propagateWinner = (draftRounds, roundIdx, matchIdx, chosenPlayer) => {
    const updated = draftRounds.map((r) => r.map((m) => ({ ...m })));
    updated[roundIdx][matchIdx].winner = chosenPlayer;

    // Clear downstream stale winners on this path
    let curR = roundIdx;
    let curM = matchIdx;
    let curPlayer = chosenPlayer;
    while (curR + 1 < updated.length) {
      const nextM = Math.floor(curM / 2);
      const isSlotA = curM % 2 === 0;
      const targetMatch = updated[curR + 1][nextM];
      if (isSlotA) targetMatch.a = curPlayer;
      else targetMatch.b = curPlayer;

      // Auto-advance if opponent slot in round 1 bye? No, only clear if existing winner is no longer valid
      if (
        targetMatch.winner &&
        targetMatch.winner.id !== targetMatch.a?.id &&
        targetMatch.winner.id !== targetMatch.b?.id
      ) {
        targetMatch.winner = null;
        curPlayer = null;
      } else {
        break;
      }
      curR += 1;
      curM = nextM;
    }
    return updated;
  };

  const handleSelectWinner = (rIdx, mIdx, player) => {
    if (!player) return;
    setRounds((prev) => propagateWinner(prev, rIdx, mIdx, player));
  };

  const simulateRound = (rIdx) => {
    setRounds((prev) => {
      let next = prev;
      const round = next[rIdx] || [];
      for (let m = 0; m < round.length; m++) {
        const match = next[rIdx][m];
        if (!match.winner) {
          if (match.a && match.b) {
            const pick = cryptoRandomInt(2) === 0 ? match.a : match.b;
            next = propagateWinner(next, rIdx, m, pick);
          } else if (match.a || match.b) {
            next = propagateWinner(next, rIdx, m, match.a || match.b);
          }
        }
      }
      return next;
    });
  };

  const champion = useMemo(() => {
    if (rounds.length === 0) return null;
    const finalRound = rounds[rounds.length - 1];
    return finalRound?.[0]?.winner || null;
  }, [rounds]);

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Users className="w-5 h-5 text-sky-400 shrink-0" />
            <span className="truncate">Team Splitter &amp; Tournament Bracket</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Players
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Balanced squad generator &amp; single-elimination knockout bracket for any crowd size
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-900 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setTab('teams')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                tab === 'teams' ? 'text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
              style={tab === 'teams' ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              Team Splitter
            </button>
            <button
              type="button"
              onClick={() => setTab('bracket')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                tab === 'bracket' ? 'text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
              style={tab === 'bracket' ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
            >
              Bracket
            </button>
          </div>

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

      {tab === 'teams' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/75 border border-white/10 rounded-xl p-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={splitMode}
                onChange={(e) => setSplitMode(e.target.value)}
                className="min-h-[44px] bg-slate-950 border border-white/20 rounded-xl px-3 text-xs font-mono text-white outline-none cursor-pointer"
              >
                <option value="count">Split into N Teams</option>
                <option value="size">N Players per Team</option>
              </select>

              {splitMode === 'count' ? (
                <input
                  type="number"
                  min={1}
                  value={teamCountInput}
                  onChange={(e) => setTeamCountInput(e.target.value)}
                  className="min-h-[44px] w-20 bg-slate-950 border border-white/20 rounded-xl px-3 text-xs font-mono text-white outline-none"
                />
              ) : (
                <input
                  type="number"
                  min={1}
                  value={teamSizeInput}
                  onChange={(e) => setTeamSizeInput(e.target.value)}
                  className="min-h-[44px] w-20 bg-slate-950 border border-white/20 rounded-xl px-3 text-xs font-mono text-white outline-none"
                />
              )}

              <button
                type="button"
                disabled={activeEntrants.length === 0}
                onClick={generateTeams}
                className="min-h-[44px] px-4 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
              >
                <Shuffle className="w-4 h-4" />
                <span>Generate Teams</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {copyMsg && <span className="text-xs font-mono text-emerald-400">{copyMsg}</span>}
              <button
                type="button"
                disabled={teams.length === 0}
                onClick={handleCopyTeams}
                className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
              <button
                type="button"
                disabled={teams.length === 0}
                onClick={handleExportTeamsCsv}
                className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" /> .CSV
              </button>
            </div>
          </div>

          {teams.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teams.slice(0, visibleTeamLimit).map((team) => (
                <div
                  key={team.id}
                  className="rounded-xl border border-white/15 bg-slate-900/70 p-3 space-y-2 min-w-0"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="font-bold text-xs flex items-center gap-2 text-white">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: team.color }}
                      />
                      <span>{team.name}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {team.members.length} members
                    </span>
                  </div>
                  <div className="max-h-[180px] overflow-y-auto space-y-1 pr-1">
                    {team.members.map((m, idx) => (
                      <div
                        key={m.id}
                        className="text-xs px-2 py-1 rounded bg-slate-950/80 border border-white/5 flex items-center gap-2"
                      >
                        <span className="text-[10px] font-mono text-slate-500">{idx + 1}.</span>
                        <span className="truncate text-slate-100">{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {teams.length > visibleTeamLimit && (
            <button
              type="button"
              onClick={() => setVisibleTeamLimit((n) => n + 24)}
              className="w-full min-h-[44px] py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold cursor-pointer"
            >
              Show +24 more teams ({teams.length - visibleTeamLimit} left)
            </button>
          )}
        </div>
      )}

      {tab === 'bracket' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/75 border border-white/10 rounded-xl p-3">
            <button
              type="button"
              disabled={activeEntrants.length < 2}
              onClick={generateBracket}
              className="min-h-[44px] px-4 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{rounds.length > 0 ? 'Regenerate Bracket' : 'Build Knockout Bracket'}</span>
            </button>

            {rounds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => simulateRound(activeRoundTab)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Auto-Simulate Round {activeRoundTab + 1}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRounds([])}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            )}
          </div>

          {champion && (
            <div className="rounded-2xl border border-yellow-400/40 bg-yellow-500/15 p-4 flex items-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider text-yellow-300">
                  Tournament Champion
                </div>
                <div className="text-lg sm:text-xl font-black text-white truncate">
                  {champion.name}
                </div>
              </div>
            </div>
          )}

          {rounds.length > 0 ? (
            <div className="space-y-3">
              {/* Round Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {rounds.map((r, idx) => {
                  const label =
                    idx === rounds.length - 1
                      ? 'Final'
                      : idx === rounds.length - 2
                      ? 'Semis'
                      : `Round ${idx + 1}`;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setActiveRoundTab(idx);
                        setMatchPageLimit(32);
                      }}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap border cursor-pointer ${
                        activeRoundTab === idx
                          ? 'text-slate-950 border-transparent'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}
                      style={activeRoundTab === idx ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
                    >
                      {label} ({r.length})
                    </button>
                  );
                })}
              </div>

              {/* Matchup Cards for Active Round */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {(rounds[activeRoundTab] || []).slice(0, matchPageLimit).map((m, mIdx) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-white/15 bg-slate-900/70 p-2.5 space-y-1.5 text-xs"
                  >
                    <div className="text-[10px] font-mono text-slate-400 flex justify-between">
                      <span>Match #{mIdx + 1}</span>
                      {m.winner && <span className="text-emerald-400">Winner: {m.winner.name}</span>}
                    </div>
                    {[m.a, m.b].map((slot, sIdx) => {
                      const isWinner = slot && m.winner?.id === slot.id;
                      return (
                        <button
                          key={sIdx}
                          type="button"
                          disabled={!slot}
                          onClick={() => handleSelectWinner(activeRoundTab, mIdx, slot)}
                          className={`w-full min-h-[40px] px-3 py-1.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors ${
                            !slot
                              ? 'bg-slate-950/40 border-white/5 text-slate-500 cursor-default'
                              : isWinner
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-white font-bold cursor-pointer'
                              : 'bg-slate-950 border-white/10 hover:border-sky-400/50 text-slate-200 cursor-pointer'
                          }`}
                        >
                          <span className="truncate">{slot ? slot.name : 'BYE / TBD'}</span>
                          {isWinner && <span className="text-emerald-400 text-[10px] font-mono">WIN</span>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {(rounds[activeRoundTab]?.length || 0) > matchPageLimit && (
                <button
                  type="button"
                  onClick={() => setMatchPageLimit((n) => n + 32)}
                  className="w-full min-h-[44px] py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold cursor-pointer"
                >
                  Show +32 more matches
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-slate-900/40 p-8 text-center text-xs font-mono text-slate-400">
              Click &ldquo;Build Knockout Bracket&rdquo; to generate matchups from your{' '}
              {activeEntrants.length.toLocaleString()} players.
            </div>
          )}
        </div>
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
