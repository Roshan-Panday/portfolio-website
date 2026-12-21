import React, { useState, useMemo, useEffect, lazy, Suspense, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, Maximize2, Sparkles, Gamepad2, Atom, BarChart2, Palette,
  Trophy, Brain, Zap, Rocket, Music, Compass, Layers, Box, Sliders,
  Magnet, Droplet, CreditCard, Wind, Flame, CircleDot, Network,
  TrendingUp, Grid, PieChart, GitMerge, Circle, Activity, Keyboard,
  Square, Repeat, Type, Play, Filter, RefreshCcw, Code2,
  Bed, Utensils, ShieldCheck, Printer, Cpu, ShoppingBag, Home, Calendar,
  Dumbbell, Stethoscope, Scale, Building, Car, PenTool, GraduationCap, Truck,
  Scissors, Camera, Briefcase, Users, Timer, Shuffle, Flag, Star, Clock, Ticket
} from 'lucide-react';
import { TemplateRegistry } from './showcase/templates/TemplateRegistry';
import { ShowcaseCoverVisual } from './showcase/DemoCardPoster';
import { showcaseDemos } from '../data/showcaseData';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';
import { handleSpotlightMove } from '../redesign/utils/motionEffects';
import { usePortfolioStore } from '../store/usePortfolioStore';

// ==========================================
// LAZY-LOADED PLAYGROUND COMPONENTS (Zero idle CPU/RAM)
// ==========================================

// --- Games, Races & Interactive Tools ---
const DuckRaceDemo = lazy(() => import('./playground/DuckRaceDemo'));
const SpinWheelStudio = lazy(() => import('./playground/SpinWheelStudio'));
const RafflePickerStudio = lazy(() => import('./playground/RafflePickerStudio'));
const TeamTournamentStudio = lazy(() => import('./playground/TeamTournamentStudio'));
const ScoreboardTimerStudio = lazy(() => import('./playground/ScoreboardTimerStudio'));
const TournamentFixtureBuilder = lazy(() => import('./playground/TournamentFixtureBuilder'));
const FairSquadBalancer = lazy(() => import('./playground/FairSquadBalancer'));
const MultiWinnerRaffleLog = lazy(() => import('./playground/MultiWinnerRaffleLog'));
const EsportsPhaseTimer = lazy(() => import('./playground/EsportsPhaseTimer'));
const SnailRace = lazy(() => import('./SnailRace'));
const EmojiSprint = lazy(() => import('./EmojiSprint'));
const RaceSimulator = lazy(() => import('./RaceSimulator'));
const MemoryMatrix = lazy(() => import('./playground/MemoryMatrix'));
const ArcadeReactionTimer = lazy(() => import('./playground/ArcadeReactionTimer'));
const RetroSpaceDodger = lazy(() => import('./playground/RetroSpaceDodger'));
const RhythmTapGame = lazy(() => import('./playground/RhythmTapGame'));
const PathfinderPuzzle = lazy(() => import('./playground/PathfinderPuzzle'));
const TowerStackGame = lazy(() => import('./playground/TowerStackGame'));
const PhysicsSandboxPhysics2D = lazy(() => import('./playground/PhysicsSandboxPhysics2D'));

// --- Physics & Particles ---
const ParticleAttractorSimulator = lazy(() => import('./playground/ParticleAttractorSimulator'));
const SpringPhysicsSliders = lazy(() => import('./playground/SpringPhysicsSliders'));
const MagneticButtonStudio = lazy(() => import('./playground/MagneticButtonStudio'));
const LiquidButtonStudio = lazy(() => import('./playground/LiquidButtonStudio'));
const TiltCardStudio = lazy(() => import('./playground/TiltCardStudio'));
const ClothSimulation2D = lazy(() => import('./playground/ClothSimulation2D'));
const FluidCursorTrail = lazy(() => import('./playground/FluidCursorTrail'));
const MorphingBlobCanvas = lazy(() => import('./playground/MorphingBlobCanvas'));

// --- Data Visualization ---
const NodeNetworkGraph = lazy(() => import('./playground/NodeNetworkGraph'));
const AudioSpectrumVisualizer = lazy(() => import('./playground/AudioSpectrumVisualizer'));
const FinancialCandlestickChart = lazy(() => import('./playground/FinancialCandlestickChart'));
const InteractiveHeatmapStudio = lazy(() => import('./playground/InteractiveHeatmapStudio'));
const RadarChartStudio = lazy(() => import('./playground/RadarChartStudio'));
const InteractiveSankeyFlow = lazy(() => import('./playground/InteractiveSankeyFlow'));
const BubbleTreemapChart = lazy(() => import('./playground/BubbleTreemapChart'));
const TimelineMetricsGraph = lazy(() => import('./playground/TimelineMetricsGraph'));

// --- Creative UI & Audio ---
const SynthPadSoundboard = lazy(() => import('./playground/SynthPadSoundboard'));
const MechKeyboardSoundSim = lazy(() => import('./playground/MechKeyboardSoundSim'));
const GlassmorphicCardStudio = lazy(() => import('./playground/GlassmorphicCardStudio'));
const ColorPaletteGenerator = lazy(() => import('./playground/ColorPaletteGenerator'));
const CodeSnippetGenerator = lazy(() => import('./playground/CodeSnippetGenerator'));
const NeobrutalismStudio = lazy(() => import('./playground/NeobrutalismStudio'));
const InteractiveMorphingIcons = lazy(() => import('./playground/InteractiveMorphingIcons'));
const TypographyKineticStudio = lazy(() => import('./playground/TypographyKineticStudio'));

const templateIconMap = {
  Bed, Utensils, ShieldCheck, Printer, Zap, Cpu, ShoppingBag, Home, Calendar,
  Dumbbell, Stethoscope, Scale, Building, Car, PenTool, GraduationCap, Truck,
  Scissors, Sparkles, Camera, Briefcase, Compass, Users
};

const FAVORITES_KEY = 'pg_favorites_v1';
const RECENTS_KEY = 'pg_recent_widgets_v1';

const CATEGORIES = [
  { id: 'ALL', label: 'ALL', icon: Sparkles },
  { id: 'FAVORITES', label: 'PINNED', icon: Star },
  { id: 'GAMES & SIMULATION', label: 'GAMES & SIMULATION', icon: Gamepad2 },
  { id: 'PHYSICS & PARTICLES', label: 'PHYSICS & PARTICLES', icon: Atom },
  { id: 'DATA VISUALIZATION', label: 'DATA VISUALIZATION', icon: BarChart2 },
  { id: 'CREATIVE UI & AUDIO', label: 'CREATIVE UI & AUDIO', icon: Palette },
  { id: 'WEBSITE TEMPLATES', label: 'WEBSITE TEMPLATES', icon: Compass },
];

const DEMO_CATALOG = [
  // --- 1. GAMES, RACES & INTERACTIVE TOOLS ---
  {
    id: 'duck-race',
    title: 'Duck Race Simulator',
    category: 'GAMES & SIMULATION',
    icon: Trophy,
    description: 'Unlimited water-lane duck racing simulator with bulk/number entrants, uncapped duration, and live Top-12 leaderboard.',
    tags: ['Physics', 'Race', 'Unlimited', 'Canvas'],
    component: DuckRaceDemo,
    accentColor: 'from-amber-500 to-yellow-400',
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-950/40'
  },
  {
    id: 'tournament-fixtures',
    title: 'Tournament Bracket & Fixture Builder',
    category: 'GAMES & SIMULATION',
    icon: Trophy,
    description: 'Unlimited Single Elimination (auto-BYEs) & Round-Robin schedules with live advancement and Discord/CSV export.',
    tags: ['Tournament', 'Fixtures', 'Round-Robin', 'CSV'],
    component: TournamentFixtureBuilder,
    accentColor: 'from-amber-400 to-rose-500',
    badgeColor: 'border-amber-500/30 text-amber-300 bg-amber-950/40'
  },
  {
    id: 'fair-squad-balancer',
    title: 'Fair Squad / Team Balancer',
    category: 'GAMES & SIMULATION',
    icon: Users,
    description: 'Skill-weighted snake-draft balancing or random squads with custom weights and WhatsApp/Discord formatted copy.',
    tags: ['Squads', 'Balancer', 'Weights', 'Teams'],
    component: FairSquadBalancer,
    accentColor: 'from-sky-400 to-cyan-500',
    badgeColor: 'border-sky-500/30 text-sky-300 bg-sky-950/40'
  },
  {
    id: 'multi-winner-raffle',
    title: 'Multi-Winner Raffle & Elimination Log',
    category: 'GAMES & SIMULATION',
    icon: Ticket,
    description: 'Draw 1 to N winners simultaneously or sequentially with weighted tickets (Name x3), elimination, and undoable history.',
    tags: ['Raffle', 'Weighted', 'Elimination', 'Log'],
    component: MultiWinnerRaffleLog,
    accentColor: 'from-fuchsia-500 to-amber-400',
    badgeColor: 'border-fuchsia-500/30 text-fuchsia-300 bg-fuchsia-950/40'
  },
  {
    id: 'esports-phase-timer',
    title: 'Multi-Phase Esports & Draft Timer',
    category: 'GAMES & SIMULATION',
    icon: Timer,
    description: 'Unlimited sequential Ban/Pick/Match/Overtime phases with custom durations, audio cues, loop mode, and live scores.',
    tags: ['Esports', 'Draft Timer', 'Phases', 'Audio'],
    component: EsportsPhaseTimer,
    accentColor: 'from-cyan-400 to-indigo-500',
    badgeColor: 'border-cyan-500/30 text-cyan-300 bg-cyan-950/40'
  },
  {
    id: 'spin-wheel',
    title: 'Unlimited Spin Wheel',
    category: 'GAMES & SIMULATION',
    icon: CircleDot,
    description: 'Uniform random decision wheel for 2 to 10,000+ slices, multi-winner draws, elimination mode, and CSV history.',
    tags: ['Wheel', 'Randomizer', 'Unlimited', 'Draw'],
    component: SpinWheelStudio,
    accentColor: 'from-cyan-400 to-sky-500',
    badgeColor: 'border-cyan-500/30 text-cyan-300 bg-cyan-950/40'
  },
  {
    id: 'raffle-picker',
    title: 'Raffle & Multi-Winner Picker',
    category: 'GAMES & SIMULATION',
    icon: Sparkles,
    description: 'Pick N unique winners at once from unlimited names or number ranges with elimination mode and draw history.',
    tags: ['Raffle', 'Picker', 'Bulk', 'CSV'],
    component: RafflePickerStudio,
    accentColor: 'from-amber-400 to-orange-500',
    badgeColor: 'border-amber-500/30 text-amber-300 bg-amber-950/40'
  },
  {
    id: 'team-tournament',
    title: 'Team Splitter & Bracket',
    category: 'GAMES & SIMULATION',
    icon: Users,
    description: 'Balanced squad generator and single-elimination knockout bracket supporting unlimited players and BYE seeding.',
    tags: ['Teams', 'Tournament', 'Bracket', 'Shuffle'],
    component: TeamTournamentStudio,
    accentColor: 'from-sky-400 to-indigo-500',
    badgeColor: 'border-sky-500/30 text-sky-300 bg-sky-950/40'
  },
  {
    id: 'scoreboard-timer',
    title: 'Scoreboard & Uncapped Timer',
    category: 'GAMES & SIMULATION',
    icon: Timer,
    description: 'Live sorted scoreboard for unlimited players paired with an uncapped precision countdown & stopwatch timer.',
    tags: ['Scoreboard', 'Timer', 'Leaderboard', 'CSV'],
    component: ScoreboardTimerStudio,
    accentColor: 'from-emerald-400 to-teal-500',
    badgeColor: 'border-emerald-500/30 text-emerald-300 bg-emerald-950/40'
  },
  {
    id: 'snail-race',
    title: 'Snail Race Arena',
    category: 'GAMES & SIMULATION',
    icon: Flag,
    description: 'Unlimited-crowd shell race simulator with custom duration controls, pause/skip, and full finish order export.',
    tags: ['Race', 'Snails', 'Unlimited', 'Canvas'],
    component: SnailRace,
    accentColor: 'from-emerald-500 to-lime-400',
    badgeColor: 'border-emerald-500/30 text-emerald-300 bg-emerald-950/40'
  },
  {
    id: 'emoji-sprint',
    title: 'Emoji Track Sprint',
    category: 'GAMES & SIMULATION',
    icon: Zap,
    description: 'Olympic track sprint simulator for unlimited runners with accurate delta-time physics and photo-finish rankings.',
    tags: ['Sprint', 'Track', 'Unlimited', 'Race'],
    component: EmojiSprint,
    accentColor: 'from-yellow-400 to-orange-500',
    badgeColor: 'border-yellow-500/30 text-yellow-300 bg-yellow-950/40'
  },
  {
    id: 'derby-race',
    title: 'Derby Race Simulator',
    category: 'GAMES & SIMULATION',
    icon: Shuffle,
    description: 'Turf derby race engine supporting custom names, bulk number ranges, custom durations, and CSV podium export.',
    tags: ['Derby', 'Race', 'Unlimited', 'Canvas'],
    component: RaceSimulator,
    accentColor: 'from-teal-400 to-cyan-500',
    badgeColor: 'border-teal-500/30 text-teal-300 bg-teal-950/40'
  },
  {
    id: 'memory-matrix',
    title: 'Memory Matrix Challenge',
    category: 'GAMES & SIMULATION',
    icon: Brain,
    description: 'Spatial pattern memory matrix game with adaptive grid sizing, combo multipliers, and streak scores.',
    tags: ['Brain Training', 'Memory', 'Grid', 'Puzzle'],
    component: MemoryMatrix,
    accentColor: 'from-purple-500 to-indigo-500',
    badgeColor: 'border-purple-500/30 text-purple-400 bg-purple-950/40'
  },
  {
    id: 'arcade-reaction',
    title: 'Arcade Reaction Timer',
    category: 'GAMES & SIMULATION',
    icon: Zap,
    description: 'Precision reflex tester with randomized light triggers, millisecond measurement, and rank grading.',
    tags: ['Reflexes', 'Timer', 'Arcade', 'Leaderboard'],
    component: ArcadeReactionTimer,
    accentColor: 'from-emerald-500 to-teal-400',
    badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-950/40'
  },
  {
    id: 'space-dodger',
    title: 'Retro Space Dodger',
    category: 'GAMES & SIMULATION',
    icon: Rocket,
    description: 'Classic 2D retro space survival game featuring particle thrusters, asteroid hazards, and shield powerups.',
    tags: ['2D Game', 'Retro', 'Canvas', 'Action'],
    component: RetroSpaceDodger,
    accentColor: 'from-blue-500 to-cyan-400',
    badgeColor: 'border-blue-500/30 text-blue-400 bg-blue-950/40'
  },
  {
    id: 'rhythm-tap',
    title: 'Rhythm Tap Hero',
    category: 'GAMES & SIMULATION',
    icon: Music,
    description: '4-lane rhythm action game with falling beat notes, combo multipliers, and hit timing judgments.',
    tags: ['Rhythm', 'Audio', 'Keyboard', 'Timing'],
    component: RhythmTapGame,
    accentColor: 'from-pink-500 to-rose-400',
    badgeColor: 'border-pink-500/30 text-pink-400 bg-pink-950/40'
  },
  {
    id: 'pathfinder-puzzle',
    title: 'A* Pathfinder Solver',
    category: 'GAMES & SIMULATION',
    icon: Compass,
    description: 'Interactive grid pathfinding solver visualizing A* search algorithms with obstacle placement.',
    tags: ['Algorithms', 'A*', 'Grid', 'Pathfinding'],
    component: PathfinderPuzzle,
    accentColor: 'from-cyan-500 to-teal-400',
    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-950/40'
  },
  {
    id: 'tower-stack',
    title: 'Tower Stacker 3D',
    category: 'GAMES & SIMULATION',
    icon: Layers,
    description: 'Precision block stacking arcade game with slice physics, color shifts, and height score tracking.',
    tags: ['Stacker', 'Physics', 'Timing', 'Arcade'],
    component: TowerStackGame,
    accentColor: 'from-amber-400 to-rose-500',
    badgeColor: 'border-amber-400/30 text-amber-300 bg-amber-950/40'
  },
  {
    id: 'physics-2d-sandbox',
    title: '2D Rigid Body Sandbox',
    category: 'GAMES & SIMULATION',
    icon: Box,
    description: 'Interactive 2D rigid body physics engine with shape spawning, gravity controls, and impulse forces.',
    tags: ['Physics 2D', 'Rigid Body', 'Sandbox', 'Engine'],
    component: PhysicsSandboxPhysics2D,
    accentColor: 'from-violet-500 to-purple-400',
    badgeColor: 'border-violet-500/30 text-violet-400 bg-violet-950/40'
  },

  // --- 2. PHYSICS & PARTICLES (8) ---
  {
    id: 'particle-attractor',
    title: 'Particle Gravity Attractor',
    category: 'PHYSICS & PARTICLES',
    icon: Atom,
    description: 'Real-time N-body particle gravity simulation with attractor nodes, vector fields, and neon trails.',
    tags: ['Particles', 'Gravity', 'Canvas', 'N-Body'],
    component: ParticleAttractorSimulator,
    accentColor: 'from-cyan-400 to-blue-600',
    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-950/40'
  },
  {
    id: 'spring-physics',
    title: 'Spring Physics Studio',
    category: 'PHYSICS & PARTICLES',
    icon: Sliders,
    description: 'Interactive Hooke\'s Law spring physics laboratory with stiffness, damping sliders, and motion curves.',
    tags: ['Springs', 'Damping', 'Motion', 'Framer'],
    component: SpringPhysicsSliders,
    accentColor: 'from-emerald-400 to-teal-500',
    badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-950/40'
  },
  {
    id: 'magnetic-button',
    title: 'Magnetic Hover FX Studio',
    category: 'PHYSICS & PARTICLES',
    icon: Magnet,
    description: 'Cursor magnetics and spring pull forces for interactive UI elements with glow customization.',
    tags: ['Cursor Physics', 'UI FX', 'Spring', 'Animation'],
    component: MagneticButtonStudio,
    accentColor: 'from-rose-500 to-pink-500',
    badgeColor: 'border-rose-500/30 text-rose-400 bg-rose-950/40'
  },
  {
    id: 'liquid-button',
    title: 'Liquid Blob Button Creator',
    category: 'PHYSICS & PARTICLES',
    icon: Droplet,
    description: 'SVG gooey filter liquid button designer featuring fluid morphing and copyable CSS/SVG filter code.',
    tags: ['Gooey FX', 'Liquid', 'SVG Filter', 'UI Component'],
    component: LiquidButtonStudio,
    accentColor: 'from-blue-400 to-cyan-500',
    badgeColor: 'border-blue-400/30 text-blue-300 bg-blue-950/40'
  },
  {
    id: 'tilt-card',
    title: '3D Parallax Tilt Studio',
    category: 'PHYSICS & PARTICLES',
    icon: CreditCard,
    description: '3D card tilt and glare effect studio with customizable perspective rotation, glare, and depth offset.',
    tags: ['3D Tilt', 'Parallax', 'Card FX', 'Perspective'],
    component: TiltCardStudio,
    accentColor: 'from-indigo-500 to-purple-500',
    badgeColor: 'border-indigo-500/30 text-indigo-400 bg-indigo-950/40'
  },
  {
    id: 'cloth-simulation',
    title: 'Verlet Cloth Simulator',
    category: 'PHYSICS & PARTICLES',
    icon: Wind,
    description: '2D tearable Verlet cloth mesh simulation with wind velocity controls, gravity, and mouse tearing.',
    tags: ['Cloth Physics', 'Verlet', 'Tearable', 'Wind'],
    component: ClothSimulation2D,
    accentColor: 'from-teal-400 to-emerald-500',
    badgeColor: 'border-teal-400/30 text-teal-300 bg-teal-950/40'
  },
  {
    id: 'fluid-cursor',
    title: 'Fluid Canvas Trail FX',
    category: 'PHYSICS & PARTICLES',
    icon: Flame,
    description: 'Fluid dynamics cursor trail simulator with custom color palettes, decay rates, and vorticity.',
    tags: ['Fluid Trail', 'Cursor FX', 'Canvas', 'Dynamics'],
    component: FluidCursorTrail,
    accentColor: 'from-amber-500 to-red-500',
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-950/40'
  },
  {
    id: 'morphing-blob',
    title: 'Organic Morphing Blob',
    category: 'PHYSICS & PARTICLES',
    icon: CircleDot,
    description: 'Generative organic noise-driven blob visualizer with control over point count, noise, and gradients.',
    tags: ['Generative', 'Noise', 'Blobs', 'SVG Canvas'],
    component: MorphingBlobCanvas,
    accentColor: 'from-fuchsia-500 to-pink-500',
    badgeColor: 'border-fuchsia-500/30 text-fuchsia-400 bg-fuchsia-950/40'
  },

  // --- 3. DATA VISUALIZATION (8) ---
  {
    id: 'node-network',
    title: 'Interactive Force Graph',
    category: 'DATA VISUALIZATION',
    icon: Network,
    description: 'Dynamic force-directed network graph with draggable nodes, edge thickness, and search filtering.',
    tags: ['Force Graph', 'Nodes', 'Edges', 'D3 Canvas'],
    component: NodeNetworkGraph,
    accentColor: 'from-blue-500 to-indigo-500',
    badgeColor: 'border-blue-500/30 text-blue-400 bg-blue-950/40'
  },
  {
    id: 'audio-spectrum',
    title: 'Audio Spectrum Analyzer',
    category: 'DATA VISUALIZATION',
    icon: BarChart2,
    description: 'Real-time FFT audio spectrum visualizer with microphone input, oscillator modes, and bar display.',
    tags: ['Audio FFT', 'WebAudio', 'Spectrum', 'Visualizer'],
    component: AudioSpectrumVisualizer,
    accentColor: 'from-green-400 to-emerald-600',
    badgeColor: 'border-green-400/30 text-green-300 bg-green-950/40'
  },
  {
    id: 'candlestick-chart',
    title: 'Financial Candlestick Chart',
    category: 'DATA VISUALIZATION',
    icon: TrendingUp,
    description: 'Interactive OHLC stock candlestick chart with moving averages, volume bars, and crosshairs.',
    tags: ['Finance', 'Candlestick', 'OHLC', 'Stock Data'],
    component: FinancialCandlestickChart,
    accentColor: 'from-amber-400 to-emerald-400',
    badgeColor: 'border-amber-400/30 text-amber-300 bg-amber-950/40'
  },
  {
    id: 'heatmap-studio',
    title: 'Matrix Heatmap Studio',
    category: 'DATA VISUALIZATION',
    icon: Grid,
    description: 'Customizable heat map matrix with color scale presets, interactive cell breakdown, and data generator.',
    tags: ['Heatmap', 'Matrix', 'Analytics', 'Data Viz'],
    component: InteractiveHeatmapStudio,
    accentColor: 'from-red-500 to-orange-400',
    badgeColor: 'border-red-500/30 text-red-400 bg-red-950/40'
  },
  {
    id: 'radar-chart',
    title: 'Multi-Metric Radar Chart',
    category: 'DATA VISUALIZATION',
    icon: PieChart,
    description: 'SVG radar polygon chart generator for multi-variable skill assessment and dataset layering.',
    tags: ['Radar Chart', 'Skills', 'Metrics', 'SVG Chart'],
    component: RadarChartStudio,
    accentColor: 'from-purple-400 to-pink-500',
    badgeColor: 'border-purple-400/30 text-purple-300 bg-purple-950/40'
  },
  {
    id: 'sankey-flow',
    title: 'Sankey Flow Diagram',
    category: 'DATA VISUALIZATION',
    icon: GitMerge,
    description: 'Data flow Sankey diagram with interactive node highlighting, custom flow paths, and percentage nodes.',
    tags: ['Sankey', 'Flow Diagram', 'Budget', 'Energy'],
    component: InteractiveSankeyFlow,
    accentColor: 'from-cyan-400 to-blue-500',
    badgeColor: 'border-cyan-400/30 text-cyan-300 bg-cyan-950/40'
  },
  {
    id: 'bubble-treemap',
    title: 'Bubble Treemap Chart',
    category: 'DATA VISUALIZATION',
    icon: Circle,
    description: 'Hierarchical bubble treemap visualization with force-packed circle layout and category grouping.',
    tags: ['Hierarchical', 'Treemap', 'Bubbles', 'Data Viz'],
    component: BubbleTreemapChart,
    accentColor: 'from-violet-400 to-fuchsia-500',
    badgeColor: 'border-violet-400/30 text-violet-300 bg-violet-950/40'
  },
  {
    id: 'timeline-metrics',
    title: 'Real-Time Telemetry Graph',
    category: 'DATA VISUALIZATION',
    icon: Activity,
    description: 'Real-time streaming multi-series line chart for monitoring system metrics with live updates.',
    tags: ['TimeSeries', 'Metrics', 'Live Stream', 'Telemetry'],
    component: TimelineMetricsGraph,
    accentColor: 'from-emerald-400 to-cyan-400',
    badgeColor: 'border-emerald-400/30 text-emerald-300 bg-emerald-950/40'
  },

  // --- 4. CREATIVE UI & AUDIO (8) ---
  {
    id: 'synth-pad',
    title: 'Polyphonic Web Synth',
    category: 'CREATIVE UI & AUDIO',
    icon: Music,
    description: 'Polyphonic WebAudio synthesizer with 16-pad soundboard, ADSR envelope controls, and cutoff filters.',
    tags: ['Audio Synth', 'WebAudio', 'Soundboard', 'DSP'],
    component: SynthPadSoundboard,
    accentColor: 'from-pink-500 to-purple-600',
    badgeColor: 'border-pink-500/30 text-pink-400 bg-pink-950/40'
  },
  {
    id: 'mech-keyboard',
    title: 'Mechanical Keyboard Sim',
    category: 'CREATIVE UI & AUDIO',
    icon: Keyboard,
    description: 'Interactive mechanical keyboard sound & visual simulator with Switch types and WPM tracker.',
    tags: ['Audio Sim', 'Keyboard', 'Switches', 'ASMR'],
    component: MechKeyboardSoundSim,
    accentColor: 'from-amber-400 to-orange-500',
    badgeColor: 'border-amber-400/30 text-amber-300 bg-amber-950/40'
  },
  {
    id: 'glassmorphic-studio',
    title: 'Glassmorphism UI Studio',
    category: 'CREATIVE UI & AUDIO',
    icon: Sparkles,
    description: 'Real-time glassmorphic card design studio with blur radius, opacity, glow, and instant CSS export.',
    tags: ['Glassmorphism', 'CSS Generator', 'UI Kit', 'Styling'],
    component: GlassmorphicCardStudio,
    accentColor: 'from-cyan-400 to-indigo-500',
    badgeColor: 'border-cyan-400/30 text-cyan-300 bg-cyan-950/40'
  },
  {
    id: 'color-palette',
    title: 'AI Color Harmony Studio',
    category: 'CREATIVE UI & AUDIO',
    icon: Palette,
    description: 'Harmonized color palette generator featuring contrast checking, shades, and Tailwind export.',
    tags: ['Colors', 'Palette', 'WCAG', 'Tailwind Export'],
    component: ColorPaletteGenerator,
    accentColor: 'from-rose-400 to-orange-400',
    badgeColor: 'border-rose-400/30 text-rose-300 bg-rose-950/40'
  },
  {
    id: 'code-snippet',
    title: 'Code Card Studio',
    category: 'CREATIVE UI & AUDIO',
    icon: Code2,
    description: 'Beautiful code screenshot and banner generator with syntax highlighting themes and image export.',
    tags: ['Code Image', 'Syntax Highlighting', 'Design', 'Export'],
    component: CodeSnippetGenerator,
    accentColor: 'from-purple-500 to-blue-500',
    badgeColor: 'border-purple-500/30 text-purple-400 bg-purple-950/40'
  },
  {
    id: 'neobrutalism-studio',
    title: 'Neobrutalism UI Studio',
    category: 'CREATIVE UI & AUDIO',
    icon: Square,
    description: 'Interactive Neobrutalism design playground with high-contrast borders, drop-shadows, and CSS export.',
    tags: ['Neobrutalism', 'Bold UI', 'Shadows', 'Design System'],
    component: NeobrutalismStudio,
    accentColor: 'from-yellow-400 to-lime-400',
    badgeColor: 'border-yellow-400/30 text-yellow-300 bg-yellow-950/40'
  },
  {
    id: 'morphing-icons',
    title: 'SVG Morphing Icon Studio',
    category: 'CREATIVE UI & AUDIO',
    icon: Repeat,
    description: 'Smooth vector path morphing icon visualizer showcasing icon state transitions and path animations.',
    tags: ['SVG Morph', 'Animation', 'Icons', 'Framer'],
    component: InteractiveMorphingIcons,
    accentColor: 'from-teal-400 to-cyan-500',
    badgeColor: 'border-teal-400/30 text-teal-300 bg-teal-950/40'
  },
  {
    id: 'typography-kinetic',
    title: 'Kinetic Typography Studio',
    category: 'CREATIVE UI & AUDIO',
    icon: Type,
    description: 'Dynamic kinetic typography engine with font weight morphing, letter wave, and cursor deformation.',
    tags: ['Typography', 'Kinetic', 'Text FX', 'Variable Fonts'],
    component: TypographyKineticStudio,
    accentColor: 'from-indigo-400 to-violet-500',
    badgeColor: 'border-indigo-400/30 text-indigo-300 bg-indigo-950/40'
  }
];

const templateCatalogItems = showcaseDemos.map((demo) => {
  const IconComp = templateIconMap[demo.iconName] || Compass;
  return {
    id: demo.id,
    title: demo.title,
    category: 'WEBSITE TEMPLATES',
    icon: IconComp,
    description: demo.description,
    tags: demo.tags,
    showcaseDemo: demo,
    component: (props) => {
      const TemplateComp = TemplateRegistry[demo.component || demo.id];
      if (TemplateComp) {
        return <TemplateComp isPreview={props.isPreview ?? true} device="desktop" />;
      }
      if (demo.iframeUrl) {
        return (
          <iframe
            src={resolveAssetUrl(demo.iframeUrl)}
            title={demo.title}
            className="w-full h-full border-0 bg-[#0a0e1a]"
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
          />
        );
      }
      return null;
    },
    accentColor: 'from-[#00d4ff] to-blue-600',
    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-950/40'
  };
});

const ALL_DEMO_CATALOG = [...DEMO_CATALOG, ...templateCatalogItems];

function WidgetSuspenseFallback() {
  return (
    <div className="w-full min-h-[240px] flex flex-col items-center justify-center gap-3 text-xs font-mono text-white/70">
      <div
        className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: 'var(--ed-accent, #38BDF8)', borderTopColor: 'transparent' }}
      />
      <span>Loading interactive widget...</span>
    </div>
  );
}

export function InteractivePlayground() {
  const pushHideRosaTrigger = usePortfolioStore((s) => s.pushHideRosaTrigger);
  const popHideRosaTrigger = usePortfolioStore((s) => s.popHideRosaTrigger);
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalDemo, setActiveModalDemo] = useState(null);
  const [inlineMountedIds, setInlineMountedIds] = useState(() => new Set());

  // Persisted Favorites / Pinned widget IDs
  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  });

  // Persisted Recently Opened widget IDs
  const [recentIds, setRecentIds] = useState(() => {
    try {
      const raw = localStorage.getItem(RECENTS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  });

  const openDemoModal = useCallback((demo) => {
    setActiveModalDemo(demo);
    setRecentIds((prev) => {
      const next = [demo.id, ...prev.filter((id) => id !== demo.id)].slice(0, 6);
      try {
        localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const toggleInlineMount = useCallback((id) => {
    setInlineMountedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Keyboard shortcut (Escape to close modal)
  useEffect(() => {
    if (!activeModalDemo) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveModalDemo(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalDemo]);

  // Lock scroll, pause Lenis, and hide closed ROSA trigger while modal is open
  useEffect(() => {
    if (!activeModalDemo) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }
    pushHideRosaTrigger();
    return () => {
      document.body.style.overflow = prevOverflow;
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
      popHideRosaTrigger();
    };
  }, [activeModalDemo, pushHideRosaTrigger, popHideRosaTrigger]);

  const recentDemos = useMemo(
    () => recentIds.map((id) => ALL_DEMO_CATALOG.find((d) => d.id === id)).filter(Boolean),
    [recentIds]
  );

  const categoryCounts = useMemo(() => {
    const counts = {
      ALL: ALL_DEMO_CATALOG.length,
      FAVORITES: favorites.filter((id) => ALL_DEMO_CATALOG.some((d) => d.id === id)).length,
    };
    CATEGORIES.slice(2).forEach((cat) => {
      counts[cat.id] = ALL_DEMO_CATALOG.filter((item) => item.category === cat.id).length;
    });
    return counts;
  }, [favorites]);

  const filteredDemos = useMemo(() => {
    return ALL_DEMO_CATALOG.filter((demo) => {
      const matchesCategory =
        activeTab === 'ALL'
          ? true
          : activeTab === 'FAVORITES'
          ? favorites.includes(demo.id)
          : demo.category === activeTab;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        demo.title.toLowerCase().includes(query) ||
        demo.description.toLowerCase().includes(query) ||
        demo.category.toLowerCase().includes(query) ||
        demo.tags.some((tag) => tag.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [activeTab, searchQuery, favorites]);

  const liveWidgetCount = DEMO_CATALOG.length;
  const totalCatalogCount = ALL_DEMO_CATALOG.length;

  return (
    <div className="w-full min-h-screen pt-2 sm:pt-4 pb-24 px-3 sm:px-4 md:px-8 max-w-[1600px] mx-auto text-[var(--ed-ice-soft,#E3EFFB)] overflow-x-hidden touch-pan-y">

      {/* FULLSCREEN / EXPANDED MODAL OVERLAY */}
      <AnimatePresence>
        {activeModalDemo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[9960] flex flex-col bg-[#040711]/95 backdrop-blur-2xl text-white p-3 sm:p-5 md:p-6 overflow-y-auto no-lenis"
            role="dialog"
            aria-modal="true"
            aria-label={activeModalDemo.title}
          >
            {/* Modal Header */}
            <div
              className="flex items-center justify-between pb-4 border-b border-white/15 shrink-0 gap-3"
              style={{ paddingTop: 'max(0.25rem, env(safe-area-inset-top))' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2.5 sm:p-3 rounded-2xl bg-gradient-to-br ${activeModalDemo.accentColor} text-black shadow-lg shrink-0`}>
                  <activeModalDemo.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="ed-serif text-lg sm:text-xl md:text-2xl font-black text-white truncate">
                      {activeModalDemo.title}
                    </h2>
                    <span className={`text-[10px] ed-mono px-2.5 py-0.5 rounded-full border font-bold uppercase ${activeModalDemo.badgeColor}`}>
                      {activeModalDemo.category}
                    </span>
                  </div>
                  <p className="text-xs text-white/60 mt-0.5 truncate">{activeModalDemo.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFavorite(activeModalDemo.id)}
                  aria-label={favorites.includes(activeModalDemo.id) ? 'Unpin widget' : 'Pin widget'}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      favorites.includes(activeModalDemo.id) ? 'text-yellow-400 fill-yellow-400' : 'text-white/75'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModalDemo(null)}
                  aria-label="Close modal"
                  className="min-w-[44px] min-h-[44px] px-3 sm:px-5 py-2.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#070B16] font-bold text-xs ed-mono uppercase tracking-wider border border-white/25 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Close (Esc)</span>
                </button>
              </div>
            </div>

            {/* Modal Body Container (Lazy Mounted) */}
            <div className="flex-1 w-full mt-4 bg-[#080D1B]/90 border border-white/15 rounded-2xl shadow-2xl overflow-y-auto overflow-x-hidden p-2.5 sm:p-5 md:p-6 pb-20 relative flex flex-col items-stretch no-lenis touch-pan-y">
              <Suspense fallback={<WidgetSuspenseFallback />}>
                <activeModalDemo.component className="w-full my-auto" />
              </Suspense>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="mb-7 sm:mb-9 space-y-4 text-center md:text-left"
      >
        <div
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border text-xs ed-mono tracking-widest uppercase backdrop-blur-md shadow-inner"
          style={{
            backgroundColor: 'var(--ed-card-bg, rgba(17, 25, 46, 0.65))',
            borderColor: 'var(--ed-border-glow, rgba(56, 189, 248, 0.38))',
            color: 'var(--ed-ice, #B9D8F2)',
          }}
        >
          <span className="relative flex h-2.5 w-2.5">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            />
            <span
              className="relative inline-flex rounded-full h-2.5 w-2.5"
              style={{ backgroundColor: 'var(--ed-accent, #38BDF8)' }}
            />
          </span>
          <Gamepad2 className="w-4 h-4 text-[var(--ed-accent,#38BDF8)]" />
          <span>
            Interactive Sandbox • {liveWidgetCount} Live Widgets &amp; {templateCatalogItems.length} Templates ({totalCatalogCount} Total)
          </span>
        </div>

        <h1 className="ed-serif text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-white overflow-visible">
          The <span className="ed-accent-text italic font-normal inline-block pr-3 sm:pr-4 pb-1 -mr-2">Playground</span>
        </h1>
        <p className="max-w-2xl text-sm md:text-base leading-relaxed text-white/75 mx-auto md:mx-0">
          Explore {liveWidgetCount} instant-load interactive widgets and {templateCatalogItems.length} website templates across unlimited crowd races, tournament brackets, team balancers, physics engines, charts, and audio tools.
        </p>
      </motion.div>

      {/* SEARCH BAR, RECENTLY OPENED & CATEGORY TABS */}
      <div className="space-y-4 mb-8">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--ed-ice,#B9D8F2)]/75 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search all ${totalCatalogCount} widgets & templates by title or tag...`}
            className="w-full min-h-[46px] pl-11 pr-11 py-3 bg-[#080D1C]/80 border border-white/15 hover:border-[var(--ed-accent,#38BDF8)]/50 focus:border-[var(--ed-accent,#38BDF8)] rounded-2xl text-xs sm:text-sm ed-mono text-white placeholder-white/45 outline-none transition-all shadow-xl backdrop-blur-xl"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-white/55 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Recently Opened Quick Strip */}
        {recentDemos.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[10px] ed-mono uppercase tracking-wider text-white/55 flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5 text-[var(--ed-accent,#38BDF8)]" />
              Recent:
            </span>
            {recentDemos.map((rd) => (
              <button
                key={rd.id}
                type="button"
                onClick={() => openDemoModal(rd)}
                className="min-h-[36px] px-3 py-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] ed-mono text-white/85 whitespace-nowrap flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <rd.icon className="w-3 h-3 text-[var(--ed-accent,#38BDF8)]" />
                <span>{rd.title}</span>
              </button>
            ))}
          </div>
        )}

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2.5 scrollbar-none border-b border-white/10">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeTab === cat.id;
            const count = categoryCounts[cat.id] || 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`relative min-h-[44px] px-4 py-2 rounded-full text-xs font-bold ed-mono tracking-wider transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer overflow-hidden border ${
                  isActive
                    ? 'border-transparent'
                    : 'text-white/75 hover:text-white bg-white/5 hover:bg-white/10 border-white/15'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="playground-active-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: 'var(--ed-ice-soft, #E3EFFB)',
                      boxShadow: '0 0 22px var(--ed-spotlight, rgba(56, 189, 248, 0.35))',
                    }}
                  />
                )}
                <Icon
                  className="relative z-10 w-3.5 h-3.5"
                  style={{
                    color: isActive ? 'var(--ed-navy-deep, #070B16)' : 'var(--ed-accent, #38BDF8)',
                  }}
                />
                <span
                  className="relative z-10"
                  style={{
                    color: isActive ? 'var(--ed-navy-deep, #070B16)' : undefined,
                  }}
                >
                  {cat.label}
                </span>
                <span
                  className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? 'bg-black/15 text-[#070B16]' : 'bg-white/10 text-white/80 border border-white/15'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RESPONSIVE GRID & LAZY-MOUNTED DEMO CARDS */}
      {filteredDemos.length === 0 ? (
        <div className="py-16 text-center ed-glass-card rounded-3xl p-8 space-y-4">
          <Filter className="w-12 h-12 text-white/50 mx-auto animate-bounce" />
          <h3 className="ed-serif text-xl font-bold text-white">
            {activeTab === 'FAVORITES' && favorites.length === 0
              ? 'No pinned widgets yet'
              : 'No playground components found'}
          </h3>
          <p className="text-sm text-white/60 max-w-md mx-auto">
            {activeTab === 'FAVORITES' && favorites.length === 0
              ? 'Tap the star icon on any widget card to pin your favorites here.'
              : `No demos matched "${searchQuery}". Try another keyword or reset filters.`}
          </p>
          <button
            type="button"
            onClick={() => { setSearchQuery(''); setActiveTab('ALL'); }}
            style={{
              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
              color: 'var(--ed-navy-deep, #070B16)',
            }}
            className="min-h-[44px] px-5 py-2.5 font-bold text-xs ed-mono uppercase tracking-wider rounded-full shadow-lg transition-transform active:scale-95 cursor-pointer inline-flex items-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" /> Reset Filters
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredDemos.map((demo, idx) => {
              const Icon = demo.icon;
              const Component = demo.component;
              const isPinned = favorites.includes(demo.id);
              const isInlineMounted = inlineMountedIds.has(demo.id);

              return (
                <motion.div
                  key={demo.id}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(idx * 0.015, 0.22),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseMove={(e) => handleSpotlightMove(e, 0)}
                  className="ed-neon-card ed-spotlight-flat group rounded-3xl overflow-hidden flex flex-col min-w-0"
                  style={{
                    backgroundColor: 'var(--ed-card-bg, rgba(17, 25, 46, 0.6))',
                    scrollMarginTop: 'calc(var(--editorial-nav-h, 92px) + 20px)',
                  }}
                >
                  {/* Card Header */}
                  <div className="relative z-10 p-4 border-b border-white/10 space-y-3 bg-white/[0.02]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`p-2 rounded-xl bg-gradient-to-br ${demo.accentColor} text-black shadow-md shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-white truncate group-hover:text-[var(--ed-ice,#B9D8F2)] transition-colors">
                            {demo.title}
                          </h3>
                          <div className="flex items-center gap-1.5 text-[9.5px] ed-mono uppercase tracking-wider text-white/55">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: isInlineMounted ? '#34D399' : 'var(--ed-accent, #38BDF8)' }}
                            />
                            <span>{isInlineMounted ? 'Live Mounted' : 'Lazy Ready'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(demo.id)}
                          aria-label={isPinned ? `Unpin ${demo.title}` : `Pin ${demo.title}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/10 cursor-pointer transition-colors"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isPinned ? 'text-yellow-400 fill-yellow-400' : 'text-white/60'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => openDemoModal(demo)}
                          title="Launch Fullscreen Demo"
                          aria-label={`Expand ${demo.title}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 rounded-full bg-white/10 hover:bg-[var(--ed-ice-soft,#E3EFFB)] hover:text-[#070B16] text-white/80 border border-white/15 transition-all cursor-pointer active:scale-95"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-white/70 line-clamp-2 min-h-[32px] leading-relaxed">
                      {demo.description}
                    </p>

                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      <span className={`text-[9px] ed-mono font-extrabold px-2.5 py-0.5 rounded-full border uppercase ${demo.badgeColor}`}>
                        {demo.category}
                      </span>
                      {demo.tags.slice(0, 2).map((tag, tagIdx) => (
                        <span key={tagIdx} className="text-[9px] ed-mono px-2 py-0.5 rounded-full bg-white/10 text-white/65 border border-white/10">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Lazy-Mounted Interactive Sandbox Viewport */}
                  <div
                    className="relative z-10 w-full h-[250px] bg-[#040711]/85 p-3 overflow-hidden flex flex-col items-stretch"
                    style={{ scrollMarginTop: 'calc(var(--editorial-nav-h, 92px) + 20px)' }}
                  >
                    {isInlineMounted ? (
                      <div className="w-full h-full flex flex-col gap-2">
                        <div className="relative flex-1 overflow-y-auto overflow-x-hidden rounded-2xl">
                          <Suspense fallback={<WidgetSuspenseFallback />}>
                            <Component className="w-full" />
                          </Suspense>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleInlineMount(demo.id)}
                          className="min-h-[36px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-[10px] ed-mono uppercase text-white/80 cursor-pointer shrink-0"
                        >
                          Unload Inline Preview
                        </button>
                      </div>
                    ) : demo.showcaseDemo ? (
                      <div className="w-full h-full rounded-2xl border border-white/15 overflow-hidden relative group/tpl flex flex-col">
                        <div className="flex-1 min-h-0 overflow-hidden relative">
                          <ShowcaseCoverVisual demo={demo.showcaseDemo} />
                        </div>
                        <div className="px-2.5 py-2 bg-[#070B16]/95 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openDemoModal(demo)}
                            style={{
                              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
                              color: 'var(--ed-navy-deep, #070B16)',
                            }}
                            className="flex-1 min-h-[38px] px-3 py-1.5 font-extrabold text-[11px] ed-mono uppercase tracking-wider rounded-full shadow transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Play className="w-3 h-3 fill-current" /> Launch
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleInlineMount(demo.id)}
                            className="min-h-[38px] px-3 py-1.5 font-bold text-[11px] ed-mono uppercase tracking-wider rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white/85 cursor-pointer shrink-0"
                          >
                            Inline
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col items-center justify-center text-center gap-3">
                        <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${demo.accentColor} text-black shadow-xl`}>
                          <Icon className="w-7 h-7" />
                        </div>
                        <div className="text-[11px] ed-mono text-white/65 max-w-[220px]">
                          Zero idle CPU/RAM until launched
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDemoModal(demo)}
                            style={{
                              backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
                              color: 'var(--ed-navy-deep, #070B16)',
                            }}
                            className="min-h-[44px] px-4 py-2 font-extrabold text-xs ed-mono uppercase tracking-wider rounded-full shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1.5"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" /> Launch
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleInlineMount(demo.id)}
                            className="min-h-[44px] px-3.5 py-2 font-bold text-xs ed-mono uppercase tracking-wider rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white/85 cursor-pointer"
                          >
                            Inline
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

export default InteractivePlayground;
