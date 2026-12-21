import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Vote, Plus, Trash2, RotateCcw, Edit3, CheckCircle2, Sparkles, Shuffle, Users, Award } from 'lucide-react';
import DemoOverlayFrame from './DemoOverlayFrame';

const DEFAULT_OPTIONS = [
  { id: '1', text: 'React 18 + Vite + Tailwind', votes: 42, color: 'rgba(0, 212, 255, 0.8)' },
  { id: '2', text: 'Next.js 14 + App Router', votes: 28, color: 'rgba(123, 0, 255, 0.8)' },
  { id: '3', text: 'Vue 3 + Nuxt 3', votes: 15, color: 'rgba(255, 0, 110, 0.8)' },
  { id: '4', text: 'SvelteKit + Vite', votes: 19, color: 'rgba(255, 183, 3, 0.8)' }
];

export const PollCreatorDemo = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState('VOTING'); // 'BUILDER' | 'VOTING'
  const [question, setQuestion] = useState('Which frontend stack do you prefer for high-performance web apps in 2026?');
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [userVotedOptionId, setUserVotedOptionId] = useState(null);

  // Traffic Bot Simulator logic
  useEffect(() => {
    let interval;
    if (isSimulating && mode === 'VOTING') {
      interval = setInterval(() => {
        setOptions(prev => {
          const randomIndex = Math.floor(Math.random() * prev.length);
          return prev.map((opt, idx) =>
            idx === randomIndex ? { ...opt, votes: opt.votes + 1 } : opt
          );
        });
      }, 150);
    }
    return () => clearInterval(interval);
  }, [isSimulating, mode]);

  const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

  // Identify leading option
  const maxVotes = Math.max(...options.map(o => o.votes));

  const handleVote = (id) => {
    setOptions(options.map(o => o.id === id ? { ...o, votes: o.votes + 1 } : o));
    setUserVotedOptionId(id);
  };

  const handleAddOption = () => {
    if (options.length >= 4) return;
    const colors = [
      'rgba(0, 212, 255, 0.8)',
      'rgba(123, 0, 255, 0.8)',
      'rgba(255, 0, 110, 0.8)',
      'rgba(255, 183, 3, 0.8)'
    ];
    setOptions([
      ...options,
      {
        id: Date.now().toString(),
        text: `Option ${options.length + 1}`,
        votes: 0,
        color: colors[options.length % colors.length]
      }
    ]);
  };

  const handleRemoveOption = (id) => {
    if (options.length <= 2) return;
    setOptions(options.filter(o => o.id !== id));
  };

  const handleResetPoll = () => {
    setOptions(options.map(o => ({ ...o, votes: 0 })));
    setUserVotedOptionId(null);
    setIsSimulating(false);
  };

  return (
    <DemoOverlayFrame
      isOpen={isOpen}
      onClose={onClose}
      title="Poll Creator & Live Simulator"
      subtitle="Interactive poll builder with real-time percentage bar chart visualizer"
      icon={BarChart3}
      badge="LIVE STATS"
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        {/* Header Mode Switcher & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode('VOTING')}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 border transition-all ${
                mode === 'VOTING'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-md'
                  : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <Vote className="w-4 h-4" /> Live Poll & Bar Chart
            </button>
            <button
              onClick={() => setMode('BUILDER')}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 border transition-all ${
                mode === 'BUILDER'
                  ? 'bg-purple-500/20 border-purple-400 text-purple-300 shadow-md'
                  : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <Edit3 className="w-4 h-4" /> Poll Builder Form
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-xs font-mono text-cyan-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Total Votes: {totalVotes}
            </span>
          </div>
        </div>

        {/* Mode 1: Poll Builder Form */}
        {mode === 'BUILDER' && (
          <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Poll Question
              </label>
              <input
                type="text"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="Enter poll question..."
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/10 text-white font-semibold text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  Options ({options.length}/4)
                </label>
                <button
                  onClick={handleAddOption}
                  disabled={options.length >= 4}
                  className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Option
                </button>
              </div>

              {options.map((opt, idx) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <span className="w-6 text-xs text-gray-500 font-mono text-center">
                    #{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={opt.text}
                    onChange={e =>
                      setOptions(
                        options.map(o => (o.id === opt.id ? { ...o, text: e.target.value } : o))
                      )
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={() => handleRemoveOption(opt.id)}
                    disabled={options.length <= 2}
                    className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => setMode('VOTING')}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              <Vote className="w-4 h-4" /> Launch Poll & Start Voting
            </button>
          </div>
        )}

        {/* Mode 2: Live Voting Interface & Percentage Bar Chart */}
        {mode === 'VOTING' && (
          <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-6">
            <h3 className="text-lg font-bold text-white tracking-tight border-b border-white/10 pb-4">
              {question}
            </h3>

            {/* Options List & Live Bar Chart */}
            <div className="space-y-4">
              {options.map(opt => {
                const percentage = totalVotes > 0 ? ((opt.votes / totalVotes) * 100).toFixed(1) : '0.0';
                const isLeading = maxVotes > 0 && opt.votes === maxVotes;
                const isUserVoted = userVotedOptionId === opt.id;

                return (
                  <div
                    key={opt.id}
                    onClick={() => handleVote(opt.id)}
                    className={`p-4 rounded-2xl bg-white/5 border transition-all cursor-pointer relative overflow-hidden group ${
                      isLeading
                        ? 'border-cyan-400/50 shadow-[0_0_15px_rgba(0,212,255,0.15)]'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    {/* Background Progress Bar Fill */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="absolute inset-y-0 left-0 opacity-25"
                      style={{ backgroundColor: opt.color }}
                    />

                    {/* Content */}
                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div
                          className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                          style={{ backgroundColor: opt.color }}
                        />
                        <span className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                          {opt.text}
                        </span>

                        {isLeading && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] border border-cyan-400/30 flex items-center gap-1">
                            <Award className="w-3 h-3" /> LEADING
                          </span>
                        )}

                        {isUserVoted && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] border border-emerald-400/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> YOUR VOTE
                          </span>
                        )}
                      </div>

                      {/* Vote Count & % */}
                      <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                        <span className="text-gray-400">{opt.votes} votes</span>
                        <span className="font-bold text-white text-sm w-14 text-right">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsSimulating(!isSimulating)}
                className={`py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 border transition-all ${
                  isSimulating
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse'
                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/15'
                }`}
              >
                <Shuffle className="w-4 h-4" />
                {isSimulating ? '⚡ Stop Bot Traffic' : '🤖 Simulate Bot Traffic'}
              </button>

              <button
                onClick={handleResetPoll}
                className="py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-gray-300 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Reset Poll Votes
              </button>
            </div>
          </div>
        )}
      </div>
    </DemoOverlayFrame>
  );
};

export default PollCreatorDemo;
