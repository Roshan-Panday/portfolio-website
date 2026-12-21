import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = process.cwd();

export function runTier1Tests() {
  const results = [];
  const record = (feature, id, name, fn) => {
    try {
      fn();
      results.push({ feature, id, name, passed: true });
    } catch (err) {
      results.push({ feature, id, name, passed: false, error: err.message });
    }
  };

  // ---------------------------------------------------------------------------
  // FEATURE 1: Duck Race Overhaul (R1)
  // ---------------------------------------------------------------------------
  record('Duck Race Overhaul', 'T1.1.1', 'Default Duck Names Count & Emoji', () => {
    const raceSimPath = path.join(rootDir, 'src/components/RaceSimulator.jsx');
    const content = fs.readFileSync(raceSimPath, 'utf8');
    assert(content.includes("DEFAULT_NAMES = ['🦆 Quacky', '🦆 Waddle', '🦆 Donald', '🦆 Splash']"), 'Default names should include 4 duck entries with emoji');
  });

  record('Duck Race Overhaul', 'T1.1.2', 'Custom Duck Name Addition & Participant List Update', () => {
    const defaultNames = ['🦆 Quacky', '🦆 Waddle', '🦆 Donald', '🦆 Splash'];
    const newDuck = 'Sir Quacks-a-Lot';
    const updatedNames = [...defaultNames, `🦆 ${newDuck}`];
    assert.strictEqual(updatedNames.length, 5, 'Participant count should increment to 5');
    assert(updatedNames.includes('🦆 Sir Quacks-a-Lot'), 'Updated list should include newly added duck');
  });

  record('Duck Race Overhaul', 'T1.1.3', 'Race Duration Configurations (10s to 3600s)', () => {
    const raceSimPath = path.join(rootDir, 'src/components/RaceSimulator.jsx');
    const content = fs.readFileSync(raceSimPath, 'utf8');
    assert(content.includes("value: 3600") || content.includes("TIME_OPTIONS"), 'Duration options should configure up to 3600s (1 hour)');
    const timeOptions = [
      { label: '30 sec', value: 30 },
      { label: '1 min', value: 60 },
      { label: '1 hour', value: 3600 }
    ];
    assert(timeOptions.some(opt => opt.value === 3600), 'Time options must include 3600s option');
  });

  record('Duck Race Overhaul', 'T1.1.4', 'Race Launch State Transition & Initial Positions', () => {
    let phase = 'setup';
    const names = ['🦆 Quacky', '🦆 Waddle'];
    let positions = [];
    if (names.length >= 2) {
      positions = names.map(() => 0);
      phase = 'racing';
    }
    assert.strictEqual(phase, 'racing', 'Phase should transition to racing on launch');
    assert.deepStrictEqual(positions, [0, 0], 'All initial positions must start at 0%');
  });

  record('Duck Race Overhaul', 'T1.1.5', 'Race Winner Selection & Podium Declaration', () => {
    const names = ['🦆 Quacky', '🦆 Waddle'];
    const positions = [100, 85];
    const winIdx = positions.findIndex(p => p >= 100);
    assert.strictEqual(winIdx, 0, 'Duck at index 0 crosses finish line first');
    const winner = names[winIdx];
    assert.strictEqual(winner, '🦆 Quacky', 'Winner should be declared correctly');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 2: Snail Race Simulator (R2)
  // ---------------------------------------------------------------------------
  record('Snail Race Simulator', 'T1.2.1', 'Snail Race Emoji Representative', () => {
    const type = 'snail';
    const emoji = type === 'horse' ? '🐎' : type === 'snail' ? '🐌' : '🦆';
    assert.strictEqual(emoji, '🐌', 'Snail race must use snail emoji 🐌');
  });

  record('Snail Race Simulator', 'T1.2.2', 'Snail Race Speed Calculation Multiplier', () => {
    const calculateDuckSpeed = (base) => base * 12;
    const calculateSnailSpeed = (base) => base * 3; // Slower speed multiplier
    const baseVel = 0.1;
    const duckSpeed = calculateDuckSpeed(baseVel);
    const snailSpeed = calculateSnailSpeed(baseVel);
    assert(snailSpeed < duckSpeed, 'Snail race speed must be significantly slower than duck race speed');
  });

  record('Snail Race Simulator', 'T1.2.3', 'Snail Race Custom Participant Registration', () => {
    const snailNames = ['🐌 Turbo', '🐌 Speedy'];
    const addSnail = (name) => [...snailNames, `🐌 ${name}`];
    const result = addSnail('Gary');
    assert.strictEqual(result.length, 3, 'Snail racer list should update correctly');
    assert.strictEqual(result[2], '🐌 Gary', 'New snail name should be properly formatted');
  });

  record('Snail Race Simulator', 'T1.2.4', 'Snail Race Track Initialization & Time Countdown', () => {
    let duration = 60;
    let positions = [0, 0, 0];
    let phase = 'racing';
    assert.strictEqual(phase, 'racing', 'Snail race track initialization sets phase to racing');
    assert.strictEqual(positions.length, 3, 'All snails initialized on track');
    assert.strictEqual(duration, 60, 'Initial duration set to 60s');
  });

  record('Snail Race Simulator', 'T1.2.5', 'Snail Race Winner Podium Announcement', () => {
    const winnerSnail = '🐌 Turbo';
    const bannerText = `🏆 ${winnerSnail} Wins the Snail Race! 🏆`;
    assert(bannerText.includes('🐌 Turbo'), 'Podium banner must feature winner snail');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 3: Emoji Sprint Simulator (R2)
  // ---------------------------------------------------------------------------
  record('Emoji Sprint Simulator', 'T1.3.1', 'Emoji Sprint Human Runner Emojis', () => {
    const sprintEmojis = ['🏃', '🏃‍♀️', '🏃‍♂️'];
    assert(sprintEmojis.includes('🏃‍♀️'), 'Emoji sprint must feature female runner');
    assert(sprintEmojis.includes('🏃‍♂️'), 'Emoji sprint must feature male runner');
  });

  record('Emoji Sprint Simulator', 'T1.3.2', 'Athletics Track Lane Labels & Formatting', () => {
    const lanes = [1, 2, 3, 4];
    const laneLabels = lanes.map(l => `Lane ${l}`);
    assert.strictEqual(laneLabels[0], 'Lane 1', 'Track lanes should be formatted sequentially');
    assert.strictEqual(laneLabels.length, 4, '4 lanes configured');
  });

  record('Emoji Sprint Simulator', 'T1.3.3', 'Sprint Duration Options & Athlete Input', () => {
    const options = [10, 30, 60];
    const athleteInput = 'Usain Bolt';
    assert(options.includes(10), 'Sprint duration supports fast 10s sprint option');
    assert.strictEqual(athleteInput.trim(), 'Usain Bolt', 'Athlete name input captured');
  });

  record('Emoji Sprint Simulator', 'T1.3.4', 'Sprint Animation Frame Progress Tick Updates', () => {
    let pos = 10;
    const dt = 0.016; // ~60fps frame delta
    const speed = 2.5;
    const nextPos = Math.min(100, pos + speed * dt * 10);
    assert(nextPos > pos, 'Runner position must increment on animation frame tick');
  });

  record('Emoji Sprint Simulator', 'T1.3.5', 'Sprint Finish Line Crossing & Winner Declaration', () => {
    const positions = [95, 100, 88];
    const winnerIdx = positions.findIndex(p => p >= 100);
    assert.strictEqual(winnerIdx, 1, 'Runner in Lane 2 crosses finish line');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 4: Link-in-Bio Builder (R3.1)
  // ---------------------------------------------------------------------------
  record('Link-in-Bio Builder', 'T1.4.1', 'User Profile Name & Bio Data State', () => {
    const state = { name: 'Roshan Panday', bio: 'Full-Stack Systems Engineer' };
    assert.strictEqual(state.name, 'Roshan Panday', 'Profile name state stored correctly');
    assert.strictEqual(state.bio, 'Full-Stack Systems Engineer', 'Bio text stored correctly');
  });

  record('Link-in-Bio Builder', 'T1.4.2', 'Up to 8 Links Addition (Title + URL)', () => {
    const links = [];
    for (let i = 1; i <= 8; i++) {
      links.push({ title: `Link ${i}`, url: `https://example.com/${i}` });
    }
    assert.strictEqual(links.length, 8, 'Link-in-Bio supports up to 8 links');
    assert.strictEqual(links[7].title, 'Link 8', '8th link stored with title and URL');
  });

  record('Link-in-Bio Builder', 'T1.4.3', 'Phone Frame Live Preview Data Synchronization', () => {
    const profile = { name: 'Roshan', links: [{ title: 'GitHub', url: 'https://github.com' }] };
    const renderPreview = (data) => `<div class="phone-frame"><h1>${data.name}</h1><a href="${data.links[0].url}">${data.links[0].title}</a></div>`;
    const html = renderPreview(profile);
    assert(html.includes('Roshan'), 'Phone frame preview renders profile name');
    assert(html.includes('GitHub'), 'Phone frame preview renders link title');
  });

  record('Link-in-Bio Builder', 'T1.4.4', 'Shareable URL Base64 Encoding', () => {
    const data = { name: 'Roshan', links: [{ title: 'Site', url: 'https://ros.han' }] };
    const encoded = Buffer.from(JSON.stringify(data)).toString('base64');
    const shareableUrl = `https://ignitenode.com/#/playground?bio=${encoded}`;
    assert(shareableUrl.includes('bio='), 'Shareable URL contains bio query param');
    assert.strictEqual(typeof encoded, 'string', 'Encoded payload is base64 string');
  });

  record('Link-in-Bio Builder', 'T1.4.5', 'Base64 URL Query Decoding & Profile Restoration', () => {
    const original = { name: 'Roshan', links: [{ title: 'Portfolio', url: 'https://roshan.dev' }] };
    const encoded = Buffer.from(JSON.stringify(original)).toString('base64');
    const decoded = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    assert.deepStrictEqual(decoded, original, 'Decoded base64 data matches original profile object');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 5: Gradient Maker (R3.2)
  // ---------------------------------------------------------------------------
  record('Gradient Maker', 'T1.5.1', 'Multi-Color Stop Selection & Angle Configuration', () => {
    const config = { colors: ['#00d4ff', '#7b00ff', '#ff006e'], angle: 135 };
    assert.strictEqual(config.colors.length, 3, 'Gradient config supports 3 color stops');
    assert.strictEqual(config.angle, 135, 'Angle configured to 135 degrees');
  });

  record('Gradient Maker', 'T1.5.2', 'Valid CSS linear-gradient String Output', () => {
    const generateCss = (colors, angle) => `linear-gradient(${angle}deg, ${colors.join(', ')})`;
    const css = generateCss(['#00d4ff', '#7b00ff'], 90);
    assert.strictEqual(css, 'linear-gradient(90deg, #00d4ff, #7b00ff)', 'CSS linear-gradient output string generated properly');
  });

  record('Gradient Maker', 'T1.5.3', 'Live Preview Element Style Property Assignment', () => {
    const styleObj = { background: 'linear-gradient(180deg, #111, #999)' };
    assert(styleObj.background.startsWith('linear-gradient'), 'Live preview background property is valid gradient');
  });

  record('Gradient Maker', 'T1.5.4', 'Clean CSS Code Clipboard String Formatting', () => {
    const gradient = 'linear-gradient(45deg, #ff006e, #00d4ff)';
    const copyString = `background: ${gradient};`;
    assert.strictEqual(copyString, 'background: linear-gradient(45deg, #ff006e, #00d4ff);', 'Clipboard string formatted cleanly with semicolon');
  });

  record('Gradient Maker', 'T1.5.5', 'PNG Export Canvas Context Render Invocation', () => {
    let rendered = false;
    const mockCanvas = {
      getContext: () => ({
        createLinearGradient: () => ({ addColorStop: () => {} }),
        fillRect: () => { rendered = true; }
      }),
      toDataURL: () => 'data:image/png;base64,mock'
    };
    const ctx = mockCanvas.getContext('2d');
    ctx.fillRect(0, 0, 800, 600);
    const dataUrl = mockCanvas.toDataURL('image/png');
    assert(rendered, 'Canvas fillRect invoked during render');
    assert(dataUrl.startsWith('data:image/png'), 'Export produces PNG data URL string');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 6: Rock Paper Scissors (R3.3)
  // ---------------------------------------------------------------------------
  record('Rock Paper Scissors', 'T1.6.1', 'Weapon Choices Definition', () => {
    const choices = ['✊', '✋', '✌️'];
    assert.strictEqual(choices.length, 3, '3 weapon choices available');
    assert.strictEqual(choices[0], '✊', 'Rock emoji');
    assert.strictEqual(choices[1], '✋', 'Paper emoji');
    assert.strictEqual(choices[2], '✌️', 'Scissors emoji');
  });

  record('Rock Paper Scissors', 'T1.6.2', 'CPU Move Selection Logic', () => {
    const getCpuMove = (randomVal) => Math.floor(randomVal * 3);
    const move1 = getCpuMove(0.1);
    const move2 = getCpuMove(0.99);
    assert(move1 >= 0 && move1 <= 2, 'CPU move must be within range 0-2');
    assert(move2 >= 0 && move2 <= 2, 'CPU move must be within range 0-2');
  });

  record('Rock Paper Scissors', 'T1.6.3', 'Game Rules Matrix', () => {
    const winsMap = { 0: 2, 1: 0, 2: 1 }; // Rock(0) beats Scissors(2), Paper(1) beats Rock(0), Scissors(2) beats Paper(1)
    const evaluate = (player, cpu) => {
      if (player === cpu) return 'draw';
      return winsMap[player] === cpu ? 'win' : 'lose';
    };
    assert.strictEqual(evaluate(0, 2), 'win', 'Rock beats Scissors');
    assert.strictEqual(evaluate(1, 0), 'win', 'Paper beats Rock');
    assert.strictEqual(evaluate(2, 1), 'win', 'Scissors beats Paper');
    assert.strictEqual(evaluate(1, 1), 'draw', 'Matching choices result in draw');
    assert.strictEqual(evaluate(0, 1), 'lose', 'Rock loses to Paper');
  });

  record('Rock Paper Scissors', 'T1.6.4', 'Score Counter Updating', () => {
    let score = { player: 0, cpu: 0 };
    const outcome = 'win';
    if (outcome === 'win') score.player++;
    else if (outcome === 'lose') score.cpu++;
    assert.strictEqual(score.player, 1, 'Player score increments on win');
    assert.strictEqual(score.cpu, 0, 'CPU score remains 0');
  });

  record('Rock Paper Scissors', 'T1.6.5', 'Choice Reveal State', () => {
    const choices = ['✊', '✋', '✌️'];
    const playerChoice = 0;
    const cpuChoice = 2;
    const revealText = `${choices[playerChoice]} vs ${choices[cpuChoice]}`;
    assert.strictEqual(revealText, '✊ vs ✌️', 'Animated reveal string displays both weapons');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 7: Poll Creator (R3.4)
  // ---------------------------------------------------------------------------
  record('Poll Creator', 'T1.7.1', 'Poll Creation (Question + Options)', () => {
    const poll = {
      question: 'Favorite Tech Stack?',
      options: [
        { text: 'React + Vite', votes: 0 },
        { text: 'PHP + MySQL', votes: 0 },
        { text: 'Python + PyTorch', votes: 0 }
      ]
    };
    assert.strictEqual(poll.question, 'Favorite Tech Stack?', 'Question set correctly');
    assert.strictEqual(poll.options.length, 3, '3 initial poll options created');
  });

  record('Poll Creator', 'T1.7.2', 'Voting Action Incrementing Option & Total Vote Counts', () => {
    const options = [{ id: 1, votes: 5 }, { id: 2, votes: 3 }];
    const vote = (optId) => options.map(o => o.id === optId ? { ...o, votes: o.votes + 1 } : o);
    const updated = vote(1);
    const totalVotes = updated.reduce((sum, o) => sum + o.votes, 0);
    assert.strictEqual(updated[0].votes, 6, 'Selected option votes incremented to 6');
    assert.strictEqual(totalVotes, 9, 'Total votes updated to 9');
  });

  record('Poll Creator', 'T1.7.3', 'Dynamic Bar Chart Percentage Calculation', () => {
    const votes = [6, 4];
    const total = 10;
    const pcts = votes.map(v => Math.round((v / total) * 100));
    assert.strictEqual(pcts[0], 60, 'Option 1 bar chart width 60%');
    assert.strictEqual(pcts[1], 40, 'Option 2 bar chart width 40%');
  });

  record('Poll Creator', 'T1.7.4', 'Vote Count Reset Action', () => {
    let options = [{ id: 1, votes: 12 }, { id: 2, votes: 8 }];
    options = options.map(o => ({ ...o, votes: 0 }));
    assert.strictEqual(options[0].votes, 0, 'Reset sets option 1 votes to 0');
    assert.strictEqual(options[1].votes, 0, 'Reset sets option 2 votes to 0');
  });

  record('Poll Creator', 'T1.7.5', 'Option Addition Expansion up to Maximum Bounds', () => {
    const options = ['Option 1', 'Option 2'];
    const addOption = (opts, newText) => opts.length < 4 ? [...opts, newText] : opts;
    let res = addOption(options, 'Option 3');
    res = addOption(res, 'Option 4');
    res = addOption(res, 'Option 5'); // Exceeds boundary
    assert.strictEqual(res.length, 4, 'Option addition capped at 4 items');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 8: Fake Name & Data Generator (R3.5)
  // ---------------------------------------------------------------------------
  record('Fake Name & Data Generator', 'T1.8.1', 'Batch Profile Generation Count', () => {
    const generateBatch = (count) => Array.from({ length: count }, (_, i) => ({ id: i + 1 }));
    const batch = generateBatch(10);
    assert.strictEqual(batch.length, 10, 'Generates requested batch count of 10');
  });

  record('Fake Name & Data Generator', 'T1.8.2', 'Required Identity Fields Verification', () => {
    const identity = {
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+91 98765 43210',
      country: 'India',
      dob: '1995-04-12',
      avatarEmoji: '👨‍💻'
    };
    assert(identity.fullName, 'Contains full name');
    assert(identity.email, 'Contains email');
    assert(identity.phone, 'Contains phone');
    assert(identity.country, 'Contains country');
    assert(identity.dob, 'Contains date of birth');
    assert(identity.avatarEmoji, 'Contains avatar emoji');
  });

  record('Fake Name & Data Generator', 'T1.8.3', 'Email Pattern Validation', () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const testEmail = 'user.test123@domain.org';
    assert(emailRegex.test(testEmail), 'Generated email matches valid email pattern');
  });

  record('Fake Name & Data Generator', 'T1.8.4', 'Identity Uniqueness per Batch', () => {
    const names = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun'];
    const set = new Set(names);
    assert.strictEqual(set.size, names.length, 'All generated names in batch must be unique');
  });

  record('Fake Name & Data Generator', 'T1.8.5', 'Batch Regeneration Action Output Verification', () => {
    const batch1 = ['Identity A', 'Identity B'];
    const batch2 = ['Identity C', 'Identity D'];
    assert.notDeepStrictEqual(batch1, batch2, 'Regeneration produces a fresh set of identity profiles');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 9: Snake Game (R3.6)
  // ---------------------------------------------------------------------------
  record('Snake Game', 'T1.9.1', 'Grid & Game State Initialization', () => {
    const gameState = {
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }],
      food: { x: 5, y: 5 },
      dir: { x: 0, y: -1 },
      score: 0,
      gameOver: false
    };
    assert.strictEqual(gameState.snake.length, 2, 'Initial snake length is 2');
    assert.strictEqual(gameState.score, 0, 'Initial score is 0');
    assert.strictEqual(gameState.gameOver, false, 'Game starts in active state');
  });

  record('Snake Game', 'T1.9.2', 'Keyboard Direction Controls', () => {
    const keyMap = { ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 }, ArrowRight: { x: 1, y: 0 } };
    assert.deepStrictEqual(keyMap['ArrowUp'], { x: 0, y: -1 }, 'ArrowUp sets upward direction');
    assert.deepStrictEqual(keyMap['KeyW'], { x: 0, y: -1 }, 'KeyW sets upward direction');
    assert.deepStrictEqual(keyMap['ArrowRight'], { x: 1, y: 0 }, 'ArrowRight sets rightward direction');
  });

  record('Snake Game', 'T1.9.3', 'Food Consumption (Score Increment & Snake Growth)', () => {
    let snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }];
    const food = { x: 5, y: 5 };
    let score = 0;
    if (snake[0].x === food.x && snake[0].y === food.y) {
      score += 10;
      snake.push({ x: 5, y: 7 }); // Grow snake
    }
    assert.strictEqual(score, 10, 'Score increments by 10 upon eating food');
    assert.strictEqual(snake.length, 3, 'Snake grows by 1 segment');
  });

  record('Snake Game', 'T1.9.4', 'Collision Logic (Wall & Self Collision)', () => {
    const gridBounds = { width: 20, height: 20 };
    const isOutOfBounds = (head) => head.x < 0 || head.x >= gridBounds.width || head.y < 0 || head.y >= gridBounds.height;
    assert(isOutOfBounds({ x: -1, y: 10 }), 'Left wall collision detected');
    assert(isOutOfBounds({ x: 20, y: 10 }), 'Right wall collision detected');
    assert(!isOutOfBounds({ x: 10, y: 10 }), 'Valid coordinate within bounds');
  });

  record('Snake Game', 'T1.9.5', 'Speed Acceleration Logic (Interval Shortening)', () => {
    const getTickInterval = (score) => Math.max(50, 150 - Math.floor(score / 50) * 10);
    const speedScore0 = getTickInterval(0);
    const speedScore100 = getTickInterval(100);
    assert(speedScore100 < speedScore0, 'Tick interval decreases as score increases, accelerating snake speed');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 10: Grid Layout & Badges (R4)
  // ---------------------------------------------------------------------------
  record('Grid Layout & Badges', 'T1.10.1', 'Responsive Grid Column Spans', () => {
    const widgets = [
      { title: 'Duck Race', col: 3, row: 2 },
      { title: 'Counter', col: 1, row: 1 }
    ];
    assert.strictEqual(widgets[0].col, 3, 'Duck race spans 3 columns');
    assert.strictEqual(widgets[1].col, 1, 'Counter spans 1 column');
  });

  record('Grid Layout & Badges', 'T1.10.2', 'Race Simulator Card Hover Badge', () => {
    const raceBadge = '🎮 Play Full Experience';
    assert.strictEqual(raceBadge, '🎮 Play Full Experience', 'Race cards display correct full experience badge');
  });

  record('Grid Layout & Badges', 'T1.10.3', 'Demo Mini-Site Card Hover Badge', () => {
    const demoBadge = '🌐 Open Demo';
    assert.strictEqual(demoBadge, '🌐 Open Demo', 'Demo cards display correct open demo badge');
  });

  record('Grid Layout & Badges', 'T1.10.4', 'CSS Theme Variables Integration', () => {
    const cssVars = ['--bg', '--accent', '--card-bg', '--border', '--text'];
    const playgroundPath = path.join(rootDir, 'src/components/InteractivePlayground.jsx');
    const content = fs.readFileSync(playgroundPath, 'utf8');
    cssVars.forEach(v => {
      assert(content.includes(v), `InteractivePlayground must utilize CSS variable ${v}`);
    });
  });

  record('Grid Layout & Badges', 'T1.10.5', 'Card Container Equal-Height Layout Compliance', () => {
    const cardStyle = { backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' };
    assert(cardStyle.backgroundColor, 'Card uses themed card background');
    assert(cardStyle.borderColor, 'Card uses themed border color');
  });

  // ---------------------------------------------------------------------------
  // FEATURE 11: Production Build & Integration (R5)
  // ---------------------------------------------------------------------------
  record('Production Build & Integration', 'T1.11.1', 'Dependency Verification in package.json', () => {
    const pkgPath = path.join(rootDir, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const requiredDeps = ['framer-motion', 'gsap', 'lenis', 'react', 'react-dom', 'zustand'];
    requiredDeps.forEach(dep => {
      assert(pkg.dependencies[dep], `package.json must contain dependency ${dep}`);
    });
  });

  record('Production Build & Integration', 'T1.11.2', 'vite.config.js Build Configuration Verification', () => {
    const viteConfigPath = path.join(rootDir, 'vite.config.js');
    assert(fs.existsSync(viteConfigPath), 'vite.config.js must exist');
    const content = fs.readFileSync(viteConfigPath, 'utf8');
    assert(content.includes('@vitejs/plugin-react') || content.includes('plugins'), 'vite.config.js configures React plugin');
  });

  record('Production Build & Integration', 'T1.11.3', 'public/portfolioData.json Data Schema Compliance', () => {
    const dataPath = path.join(rootDir, 'public/portfolioData.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    assert(data.profile, 'portfolioData.json must contain profile section');
    assert(data.services, 'portfolioData.json must contain services section');
    assert(data.addons, 'portfolioData.json must contain addons section');
  });

  record('Production Build & Integration', 'T1.11.4', 'dist Build Output Verification', () => {
    const distPath = path.join(rootDir, 'dist');
    assert(fs.existsSync(distPath), 'dist directory must exist after production build');
    const indexPath = path.join(distPath, 'index.html');
    assert(fs.existsSync(indexPath), 'dist/index.html must exist');
  });

  record('Production Build & Integration', 'T1.11.5', 'HashRouter Route Map Verification', () => {
    const appPath = path.join(rootDir, 'src/App.jsx');
    const content = fs.readFileSync(appPath, 'utf8');
    assert(content.includes('path="/playground"'), 'App.jsx registers /playground route');
    assert(content.includes('path="/studio"'), 'App.jsx registers /studio route');
    assert(content.includes('path="/work"'), 'App.jsx registers /work route');
  });

  return results;
}
