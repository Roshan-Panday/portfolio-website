import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Trophy, Play, Shuffle, RotateCcw, Copy, Download, Check, Settings, Users
} from 'lucide-react';
import BulkEntrantManager, { useEntrantStore } from './BulkEntrantManager';
import {
  shuffleArray,
  cryptoRandomInt,
  copyTextToClipboard,
  downloadTextFile,
  toCsvCell,
} from './entrantUtils';

function buildSingleElimRounds(players) {
  if (players.length < 2) return [];
  const shuffled = shuffleArray(players);
  const size = Math.pow(2, Math.ceil(Math.log2(shuffled.length)));
  const slots = new Array(size).fill(null);
  for (let i = 0; i < shuffled.length; i++) {
    slots[i] = shuffled[i];
  }

  const rounds = [];
  const firstRound = [];
  for (let i = 0; i < size; i += 2) {
    const a = slots[i];
    const b = slots[i + 1];
    let winner = null;
    if (a && !b) winner = a;
    else if (!a && b) winner = b;
    firstRound.push({ id: `se_0_${i / 2}`, a, b, winner });
  }
  rounds.push(firstRound);

  let count = firstRound.length / 2;
  let rIdx = 1;
  while (count >= 1) {
    const next = [];
    for (let m = 0; m < count; m++) {
      const prevA = rounds[rIdx - 1][m * 2]?.winner || null;
      const prevB = rounds[rIdx - 1][m * 2 + 1]?.winner || null;
      next.push({ id: `se_${rIdx}_${m}`, a: prevA, b: prevB, winner: null });
    }
    rounds.push(next);
    count /= 2;
    rIdx += 1;
  }
  return rounds;
}

function buildRoundRobinSchedule(players) {
  if (players.length < 2) return [];
  const list = [...players];
  if (list.length % 2 === 1) {
    list.push({ id: '__BYE__', name: 'BYE', isBye: true });
  }
  const n = list.length;
  const totalRounds = n - 1;
  const half = n / 2;
  const schedule = [];

  const rotating = list.slice(1);
  for (let r = 0; r < totalRounds; r++) {
    const matches = [];
    const roundArr = [list[0], ...rotating];
    for (let i = 0; i < half; i++) {
      const a = roundArr[i];
      const b = roundArr[n - 1 - i];
      if (!a.isBye && !b.isBye) {
        matches.push({
          id: `rr_${r}_${i}`,
          a,
          b,
          result: null, // 'a' | 'b' | 'draw' | null
        });
      }
    }
    schedule.push(matches);
    rotating.unshift(rotating.pop());
  }
  return schedule;
}

export default function TournamentFixtureBuilder({ className = '' }) {
  const {
    entrants,
    setEntrants,
    activeEntrants,
    storageWarning,
  } = useEntrantStore(
    'pg_tournament_fixture_v1',
    ['Falcons', 'Titans', 'Vipers', 'Nova', 'Apex', 'Spectre'],
    false
  );

  const [format, setFormat] = useState('elimination'); // 'elimination' | 'roundrobin'
  const [elimRounds, setElimRounds] = useState([]);
  const [rrSchedule, setRrSchedule] = useState([]);
  const [activeRoundIdx, setActiveRoundIdx] = useState(0);
  const [matchLimit, setMatchLimit] = useState(30);
  const [showRoster, setShowRoster] = useState(true);
  const [copyStatus, setCopyStatus] = useState('');

  const copyTimerRef = useRef(null);
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const flashCopy = (msg) => {
    setCopyStatus(msg);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyStatus(''), 2500);
  };

  const handleGenerate = () => {
    if (activeEntrants.length < 2) return;
    setActiveRoundIdx(0);
    setMatchLimit(30);
    if (format === 'elimination') {
      setElimRounds(buildSingleElimRounds(activeEntrants));
    } else {
      setRrSchedule(buildRoundRobinSchedule(activeEntrants));
    }
  };

  const propagateElimWinner = (draft, rIdx, mIdx, winner) => {
    const next = draft.map((r) => r.map((m) => ({ ...m })));
    next[rIdx][mIdx].winner = winner;
    let cr = rIdx;
    let cm = mIdx;
    let cw = winner;
    while (cr + 1 < next.length) {
      const nm = Math.floor(cm / 2);
      const target = next[cr + 1][nm];
      if (cm % 2 === 0) target.a = cw;
      else target.b = cw;

      if (
        target.winner &&
        target.winner.id !== target.a?.id &&
        target.winner.id !== target.b?.id
      ) {
        target.winner = null;
        cw = null;
      } else {
        break;
      }
      cr += 1;
      cm = nm;
    }
    return next;
  };

  const autoSimRound = () => {
    if (format === 'elimination') {
      setElimRounds((prev) => {
        let next = prev;
        const round = next[activeRoundIdx] || [];
        for (let m = 0; m < round.length; m++) {
          const match = next[activeRoundIdx][m];
          if (!match.winner) {
            if (match.a && match.b) {
              next = propagateElimWinner(
                next,
                activeRoundIdx,
                m,
                cryptoRandomInt(2) === 0 ? match.a : match.b
              );
            } else if (match.a || match.b) {
              next = propagateElimWinner(next, activeRoundIdx, m, match.a || match.b);
            }
          }
        }
        return next;
      });
    } else {
      setRrSchedule((prev) =>
        prev.map((round, rIdx) =>
          rIdx !== activeRoundIdx
            ? round
            : round.map((m) => {
                if (m.result) return m;
                const roll = cryptoRandomInt(3);
                return { ...m, result: roll === 0 ? 'a' : roll === 1 ? 'b' : 'draw' };
              })
        )
      );
    }
  };

  const rrStandings = useMemo(() => {
    if (format !== 'roundrobin' || rrSchedule.length === 0) return [];
    const map = new Map();
    activeEntrants.forEach((p) => {
      map.set(p.id, { id: p.id, name: p.name, played: 0, w: 0, d: 0, l: 0, pts: 0 });
    });
    rrSchedule.forEach((round) => {
      round.forEach((m) => {
        if (!m.result) return;
        const rowA = map.get(m.a.id);
        const rowB = map.get(m.b.id);
        if (!rowA || !rowB) return;
        rowA.played += 1;
        rowB.played += 1;
        if (m.result === 'a') {
          rowA.w += 1;
          rowA.pts += 3;
          rowB.l += 1;
        } else if (m.result === 'b') {
          rowB.w += 1;
          rowB.pts += 3;
          rowA.l += 1;
        } else {
          rowA.d += 1;
          rowB.d += 1;
          rowA.pts += 1;
          rowB.pts += 1;
        }
      });
    });
    return Array.from(map.values()).sort((x, y) => y.pts - x.pts || y.w - x.w);
  }, [format, rrSchedule, activeEntrants]);

  const champion = useMemo(() => {
    if (format === 'elimination' && elimRounds.length > 0) {
      return elimRounds[elimRounds.length - 1]?.[0]?.winner || null;
    }
    return null;
  }, [format, elimRounds]);

  const handleCopyDiscord = async () => {
    const activeData = format === 'elimination' ? elimRounds : rrSchedule;
    if (activeData.length === 0) return;
    const lines = [
      `**🏆 ${format === 'elimination' ? 'Single Elimination Bracket' : 'Round-Robin Fixtures'} (${activeEntrants.length} Entrants)**`,
    ];
    activeData.forEach((round, rIdx) => {
      const label =
        format === 'elimination' && rIdx === activeData.length - 1
          ? 'Final'
          : `Round ${rIdx + 1}`;
      lines.push(`\n__${label}__`);
      round.forEach((m, mIdx) => {
        const aName = m.a ? m.a.name : 'BYE / TBD';
        const bName = m.b ? m.b.name : 'BYE / TBD';
        const outcome =
          format === 'elimination'
            ? m.winner
              ? ` -> **${m.winner.name}**`
              : ''
            : m.result === 'a'
            ? ` -> **${aName} Won**`
            : m.result === 'b'
            ? ` -> **${bName} Won**`
            : m.result === 'draw'
            ? ' -> **Draw**'
            : '';
        lines.push(`• M${mIdx + 1}: ${aName} vs ${bName}${outcome}`);
      });
    });
    const ok = await copyTextToClipboard(lines.join('\n'));
    flashCopy(ok ? 'Copied Discord fixtures!' : 'Copy failed');
  };

  const handleExportCsv = () => {
    const activeData = format === 'elimination' ? elimRounds : rrSchedule;
    if (activeData.length === 0) return;
    const header = 'Format,Round,Match,SideA,SideB,Outcome';
    const rows = [];
    activeData.forEach((round, rIdx) => {
      round.forEach((m, mIdx) => {
        const outcome =
          format === 'elimination'
            ? m.winner?.name || ''
            : m.result === 'a'
            ? m.a?.name || ''
            : m.result === 'b'
            ? m.b?.name || ''
            : m.result || '';
        rows.push(
          [
            format,
            rIdx + 1,
            mIdx + 1,
            toCsvCell(m.a?.name || 'BYE/TBD'),
            toCsvCell(m.b?.name || 'BYE/TBD'),
            toCsvCell(outcome),
          ].join(',')
        );
      });
    });
    downloadTextFile('tournament-fixtures.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const roundsList = format === 'elimination' ? elimRounds : rrSchedule;
  const activeMatches = roundsList[activeRoundIdx] || [];

  return (
    <div className={`w-full min-w-0 bg-slate-950 text-white rounded-2xl p-3 sm:p-5 border border-white/15 shadow-2xl flex flex-col gap-4 touch-pan-y ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black flex items-center gap-2 text-white">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="truncate">Tournament Bracket &amp; Fixture Builder</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-300 border border-white/15 shrink-0">
              {activeEntrants.length.toLocaleString()} Entrants
            </span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Single-elimination (auto-BYEs) &amp; Round-Robin fixtures with live winner advancement
          </p>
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

      {/* Mode + Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/75 border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-white/10">
            {[
              { id: 'elimination', label: 'Single Elimination' },
              { id: 'roundrobin', label: 'Round-Robin' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setFormat(m.id);
                  setActiveRoundIdx(0);
                }}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  format === m.id ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
                style={format === m.id ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={activeEntrants.length < 2}
            onClick={handleGenerate}
            className="min-h-[44px] px-4 py-2 rounded-xl font-black text-xs text-slate-950 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Build Fixtures</span>
          </button>

          {roundsList.length > 0 && (
            <button
              type="button"
              onClick={autoSimRound}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Sim Round {activeRoundIdx + 1}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {copyStatus && (
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> {copyStatus}
            </span>
          )}
          <button
            type="button"
            disabled={roundsList.length === 0}
            onClick={handleCopyDiscord}
            className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Copy className="w-3.5 h-3.5" /> Discord Text
          </button>
          <button
            type="button"
            disabled={roundsList.length === 0}
            onClick={handleExportCsv}
            className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" /> .CSV
          </button>
          {roundsList.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setElimRounds([]);
                setRrSchedule([]);
              }}
              aria-label="Clear Fixtures"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-300" />
            </button>
          )}
        </div>
      </div>

      {champion && (
        <div className="rounded-2xl border border-yellow-400/40 bg-yellow-500/15 p-4 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-yellow-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-yellow-300">
              Bracket Champion
            </div>
            <div className="text-lg sm:text-xl font-black text-white truncate">
              {champion.name}
            </div>
          </div>
        </div>
      )}

      {roundsList.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {roundsList.map((r, idx) => {
              const label =
                format === 'elimination' && idx === roundsList.length - 1
                  ? 'Final'
                  : format === 'elimination' && idx === roundsList.length - 2
                  ? 'Semis'
                  : `Round ${idx + 1}`;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveRoundIdx(idx);
                    setMatchLimit(30);
                  }}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap border cursor-pointer ${
                    activeRoundIdx === idx
                      ? 'text-slate-950 border-transparent'
                      : 'bg-white/5 text-slate-300 border-white/10'
                  }`}
                  style={activeRoundIdx === idx ? { backgroundColor: 'var(--ed-accent, #38BDF8)' } : undefined}
                >
                  {label} ({r.length})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeMatches.slice(0, matchLimit).map((m, mIdx) => (
              <div
                key={m.id}
                className="rounded-xl border border-white/15 bg-slate-900/70 p-3 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Match #{mIdx + 1}</span>
                  {format === 'elimination' && m.winner && (
                    <span className="text-emerald-400 truncate max-w-[140px]">
                      Adv: {m.winner.name}
                    </span>
                  )}
                  {format === 'roundrobin' && m.result && (
                    <span className="text-sky-300 uppercase">{m.result === 'draw' ? 'Draw' : 'Scored'}</span>
                  )}
                </div>

                {format === 'elimination' ? (
                  [m.a, m.b].map((side, sIdx) => {
                    const isWin = side && m.winner?.id === side.id;
                    return (
                      <button
                        key={sIdx}
                        type="button"
                        disabled={!side}
                        onClick={() =>
                          setElimRounds((prev) => propagateElimWinner(prev, activeRoundIdx, mIdx, side))
                        }
                        className={`w-full min-h-[42px] px-3 py-1.5 rounded-lg border text-left flex items-center justify-between gap-2 ${
                          !side
                            ? 'bg-slate-950/40 border-white/5 text-slate-500'
                            : isWin
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-white font-bold cursor-pointer'
                            : 'bg-slate-950 border-white/10 hover:border-sky-400/50 text-slate-200 cursor-pointer'
                        }`}
                      >
                        <span className="truncate">{side ? side.name : 'BYE / TBD'}</span>
                        {isWin && <span className="text-[10px] font-mono text-emerald-300">WIN</span>}
                      </button>
                    );
                  })
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRrSchedule((prev) =>
                            prev.map((r, rI) =>
                              rI !== activeRoundIdx
                                ? r
                                : r.map((item, idx) => (idx === mIdx ? { ...item, result: 'a' } : item))
                            )
                          )
                        }
                        className={`flex-1 min-h-[42px] px-2.5 rounded-lg border text-left truncate cursor-pointer ${
                          m.result === 'a'
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-white font-bold'
                            : 'bg-slate-950 border-white/10 text-slate-200 hover:border-sky-400/40'
                        }`}
                      >
                        {m.a.name}
                      </button>
                      <span className="text-[10px] font-mono text-slate-500">vs</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRrSchedule((prev) =>
                            prev.map((r, rI) =>
                              rI !== activeRoundIdx
                                ? r
                                : r.map((item, idx) => (idx === mIdx ? { ...item, result: 'b' } : item))
                            )
                          )
                        }
                        className={`flex-1 min-h-[42px] px-2.5 rounded-lg border text-left truncate cursor-pointer ${
                          m.result === 'b'
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-white font-bold'
                            : 'bg-slate-950 border-white/10 text-slate-200 hover:border-sky-400/40'
                        }`}
                      >
                        {m.b.name}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setRrSchedule((prev) =>
                          prev.map((r, rI) =>
                            rI !== activeRoundIdx
                              ? r
                              : r.map((item, idx) => (idx === mIdx ? { ...item, result: 'draw' } : item))
                          )
                        )
                      }
                      className={`w-full min-h-[34px] rounded-lg border text-[10px] font-mono uppercase cursor-pointer ${
                        m.result === 'draw'
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-300 font-bold'
                          : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      Mark Draw (1 pt each)
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {activeMatches.length > matchLimit && (
            <button
              type="button"
              onClick={() => setMatchLimit((n) => n + 30)}
              className="w-full min-h-[44px] py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold cursor-pointer"
            >
              Show +30 more matches ({activeMatches.length - matchLimit} left)
            </button>
          )}

          {format === 'roundrobin' && rrStandings.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3 space-y-2">
              <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-400" /> Round-Robin Standings (Top 25)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="text-slate-400 border-b border-white/10 text-left">
                      <th className="py-1.5 pr-2">#</th>
                      <th className="py-1.5 pr-2">Entrant</th>
                      <th className="py-1.5 px-2 text-right">P</th>
                      <th className="py-1.5 px-2 text-right">W</th>
                      <th className="py-1.5 px-2 text-right">D</th>
                      <th className="py-1.5 px-2 text-right">L</th>
                      <th className="py-1.5 pl-2 text-right text-sky-300">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rrStandings.slice(0, 25).map((row, idx) => (
                      <tr key={row.id} className="border-b border-white/5">
                        <td className="py-1.5 pr-2 text-slate-400">{idx + 1}</td>
                        <td className="py-1.5 pr-2 text-white font-sans font-semibold">{row.name}</td>
                        <td className="py-1.5 px-2 text-right text-slate-300">{row.played}</td>
                        <td className="py-1.5 px-2 text-right text-emerald-400">{row.w}</td>
                        <td className="py-1.5 px-2 text-right text-amber-300">{row.d}</td>
                        <td className="py-1.5 px-2 text-right text-rose-400">{row.l}</td>
                        <td className="py-1.5 pl-2 text-right font-bold text-sky-300">{row.pts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-slate-900/40 p-8 text-center text-xs font-mono text-slate-400">
          Choose Single Elimination or Round-Robin and click &ldquo;Build Fixtures&rdquo; for your{' '}
          {activeEntrants.length.toLocaleString()} entrants.
        </div>
      )}

      {showRoster && (
        <BulkEntrantManager
          entrants={entrants}
          onChange={setEntrants}
          storageWarning={storageWarning}
          itemLabel="Team"
        />
      )}
    </div>
  );
}
