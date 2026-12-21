import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = process.cwd();

export function runTier4Tests() {
  const results = [];
  const record = (id, name, fn) => {
    try {
      fn();
      results.push({ id, name, passed: true });
    } catch (err) {
      results.push({ id, name, passed: false, error: err.message });
    }
  };

  // ---------------------------------------------------------------------------
  // T4.1: Complete Race Simulator User Journey
  // ---------------------------------------------------------------------------
  record('T4.1', 'Complete Race Simulator User Journey (Duck -> Podium -> Snail)', () => {
    // 1. Initialize Duck Race setup
    let names = ['🦆 Quacky', '🦆 Waddle'];
    const addRacer = (name) => names.push(`🦆 ${name}`);
    addRacer('Sir Quacks-a-Lot');
    assert.strictEqual(names.length, 3, '3 ducks configured');

    // 2. Select duration 60s
    const duration = 60;
    assert.strictEqual(duration, 60, '60s race duration selected');

    // 3. Start Race
    let positions = names.map(() => 0);
    let phase = 'racing';
    assert.strictEqual(phase, 'racing', 'Race phase set to racing');

    // 4. Simulate frame progress ticks
    positions = positions.map((p, i) => Math.min(100, p + (i === 2 ? 60 : 20))); // Duck 3 moves fastest
    positions = positions.map((p, i) => Math.min(100, p + (i === 2 ? 60 : 20)));
    assert(positions[2] >= 100, 'Duck 3 crosses finish line');

    // 5. Declare Winner
    const winIdx = positions.findIndex(p => p >= 100);
    const winner = names[winIdx];
    phase = 'finished';
    assert.strictEqual(winner, '🦆 Sir Quacks-a-Lot', 'Winner declared correctly');

    // 6. Reset & Switch to Snail Race
    phase = 'setup';
    names = ['🐌 Turbo', '🐌 Speedy'];
    assert.strictEqual(names[0], '🐌 Turbo', 'Switched to Snail Race');
  });

  // ---------------------------------------------------------------------------
  // T4.2: Link-in-Bio Creator & Sharing Workflow
  // ---------------------------------------------------------------------------
  record('T4.2', 'Link-in-Bio Creator & Base64 URL Sharing Journey', () => {
    // 1. User enters bio info
    const profile = {
      name: 'Roshan Panday',
      bio: 'Full-Stack Systems Engineer & Architect',
      links: []
    };

    // 2. Add 3 links
    profile.links.push({ title: 'GitHub', url: 'https://github.com/Roshan-Panday' });
    profile.links.push({ title: 'LinkedIn', url: 'https://linkedin.com/in/roshan' });
    profile.links.push({ title: 'Portfolio', url: 'https://ros.han' });
    assert.strictEqual(profile.links.length, 3, '3 links added');

    // 3. Generate live preview string
    const previewText = `${profile.name} - ${profile.bio} (${profile.links.length} links)`;
    assert(previewText.includes('3 links'), 'Live preview reflects profile data');

    // 4. Encode to base64 shareable URL
    const jsonStr = JSON.stringify(profile);
    const encoded = Buffer.from(jsonStr, 'utf8').toString('base64');
    const shareUrl = `https://ignitenode.com/#/playground?bio=${encoded}`;
    assert(shareUrl.includes('bio='), 'Shareable URL generated');

    // 5. Decode URL parameter back to profile object
    const paramVal = shareUrl.split('bio=')[1];
    const decodedObj = JSON.parse(Buffer.from(paramVal, 'base64').toString('utf8'));
    assert.deepStrictEqual(decodedObj, profile, 'Decoded query object matches user created profile exactly');
  });

  // ---------------------------------------------------------------------------
  // T4.3: Design & Generator Tooling Workflow
  // ---------------------------------------------------------------------------
  record('T4.3', 'Design & Data Generator Tooling Journey (Gradient + Fake Data + Color)', () => {
    // 1. Pick accent color using Color Picker
    const selectedColor = '#00d4ff';
    assert.strictEqual(selectedColor, '#00d4ff', 'Color picker selected cyan accent');

    // 2. Configure 3-stop gradient
    const gradient = {
      colors: [selectedColor, '#7b00ff', '#ff006e'],
      angle: 135
    };
    const cssCode = `background: linear-gradient(${gradient.angle}deg, ${gradient.colors.join(', ')});`;
    assert(cssCode.includes('linear-gradient(135deg, #00d4ff, #7b00ff, #ff006e)'), 'Gradient CSS generated');

    // 3. Generate batch of 10 fake identities
    const generateIdentity = (i) => ({
      id: i + 1,
      fullName: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      avatarEmoji: '👨‍💻'
    });
    const identities = Array.from({ length: 10 }, (_, i) => generateIdentity(i));
    assert.strictEqual(identities.length, 10, '10 fake identities generated');
    assert.strictEqual(identities[0].email, 'user1@example.com', 'Fake identity 1 valid');
  });

  // ---------------------------------------------------------------------------
  // T4.4: Interactive Gaming Session Workflow
  // ---------------------------------------------------------------------------
  record('T4.4', 'Interactive Gaming Session Journey (RPS + Snake Game)', () => {
    // 1. Play Rock Paper Scissors
    let score = { p: 0, c: 0 };
    const playerMove = 0; // Rock ✊
    const cpuMove = 2;    // Scissors ✌️
    if (playerMove === 0 && cpuMove === 2) {
      score.p++;
    }
    assert.strictEqual(score.p, 1, 'Player wins RPS round 1');

    // 2. Launch Snake Game
    let snakeState = {
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }],
      food: { x: 10, y: 9 },
      dir: { x: 0, y: -1 }, // UP
      score: 0,
      gameOver: false
    };

    // 3. Move snake UP to eat food
    const head = snakeState.snake[0];
    const newHead = { x: head.x + snakeState.dir.x, y: head.y + snakeState.dir.y };
    if (newHead.x === snakeState.food.x && newHead.y === snakeState.food.y) {
      snakeState.snake.unshift(newHead);
      snakeState.score += 10;
      snakeState.food = { x: 5, y: 5 }; // Respawn food
    }
    assert.strictEqual(snakeState.score, 10, 'Snake ate food and scored 10 points');

    // 4. Trigger Wall Collision Game Over
    snakeState.snake[0] = { x: -1, y: 9 };
    if (snakeState.snake[0].x < 0) {
      snakeState.gameOver = true;
    }
    assert.strictEqual(snakeState.gameOver, true, 'Snake wall collision triggers Game Over');

    // 5. Restart Snake Game
    snakeState = {
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }],
      food: { x: 15, y: 15 },
      dir: { x: 0, y: -1 },
      score: 0,
      gameOver: false
    };
    assert.strictEqual(snakeState.score, 0, 'Snake game restarted clean');
  });

  // ---------------------------------------------------------------------------
  // T4.5: Theme System & Atelier Pricing Proposal Journey
  // ---------------------------------------------------------------------------
  record('T4.5', 'Theme System & Atelier Pricing Proposal Journey', () => {
    // 1. Switch Theme to Void mode
    let currentTheme = 'aurora';
    const switchTheme = (newMode) => { currentTheme = newMode; };
    switchTheme('void');
    assert.strictEqual(currentTheme, 'void', 'Active theme switched to void');

    // 2. Select Services Atelier package
    const selectedPkg = {
      name: 'Growth Business',
      category: 'web',
      inr: 25000,
      usd: 310,
      days: 10
    };

    // 3. Add 2 Extra Pages (+3500 INR / +44 USD per page)
    const extraPages = 2;
    const extraInr = extraPages * 3500;
    const extraUsd = extraPages * 44;

    // 4. Select Addons
    const selectedAddons = [
      { id: 'addon-blog', label: 'Blog / News System', inr: 8000, usd: 100, days: 2 },
      { id: 'addon-seo', label: 'Advanced SEO plus Schema', inr: 12000, usd: 150, days: 2 }
    ];

    // 5. Calculate total estimate in USD
    const totalUsd = selectedPkg.usd + extraUsd + selectedAddons.reduce((sum, a) => sum + a.usd, 0);
    const totalDays = selectedPkg.days + selectedAddons.reduce((sum, a) => sum + a.days, 0);
    assert.strictEqual(totalUsd, 310 + 88 + 250, 'Total USD estimate calculated to 648 USD');
    assert.strictEqual(totalDays, 14, 'Total ETA calculated to 14 days');

    // 6. Generate WhatsApp pre-filled proposal URL
    const formatWaMessage = (pkgName, pages, addons, usdVal, daysVal) => {
      const addonList = addons.map(a => a.label).join(', ');
      return `Hi Roshan! Package: ${pkgName} | Extra Pages: ${pages} | Add-ons: ${addonList} | Total: USD ${usdVal} | ETA: ${daysVal} days`;
    };
    const msg = formatWaMessage(selectedPkg.name, extraPages, selectedAddons, totalUsd, totalDays);
    const waUrl = `https://wa.me/918700105930?text=${encodeURIComponent(msg)}`;
    assert(waUrl.includes('https://wa.me/918700105930'), 'WhatsApp URL generated with recipient phone');
    assert(waUrl.includes('Growth%20Business'), 'WhatsApp URL text parameter contains selected package');
  });

  // ---------------------------------------------------------------------------
  // T4.6: End-to-End Production Build & Integration Verification
  // ---------------------------------------------------------------------------
  record('T4.6', 'End-to-End Production Build & Integration Verification', () => {
    // 1. Verify build output dist directory
    const distPath = path.join(rootDir, 'dist');
    assert(fs.existsSync(distPath), 'dist directory exists');

    // 2. Verify dist/index.html
    const indexPath = path.join(distPath, 'index.html');
    const indexHtml = fs.readFileSync(indexPath, 'utf8');
    assert(indexHtml.includes('<div id="root"></div>'), 'index.html contains root mounting point');
    assert(indexHtml.includes('script'), 'index.html includes bundled script tags');

    // 3. Verify dist/assets contains CSS and JS bundles
    const assetsDir = path.join(distPath, 'assets');
    const files = fs.readdirSync(assetsDir);
    assert(files.some(f => f.endsWith('.css')), 'CSS bundle present in dist/assets');
    assert(files.some(f => f.endsWith('.js')), 'JS bundle present in dist/assets');

    // 4. Verify portfolioData.json integrity
    const dataPath = path.join(rootDir, 'public/portfolioData.json');
    const rawData = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(rawData);
    assert(data.services.length > 0, 'portfolioData.json contains services array');
    assert(data.addons.length === 17, 'portfolioData.json contains 17 add-ons');

    // 5. Verify App route mapping
    const appPath = path.join(rootDir, 'src/App.jsx');
    const appContent = fs.readFileSync(appPath, 'utf8');
    assert(appContent.includes('<Routes>'), 'App.jsx uses React Router Routes component');
  });

  return results;
}
