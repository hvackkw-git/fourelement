const ELEMENTS = {
  fire: { name: '불', icon: '불', color: '#ff5a3d', glow: 'rgba(255,90,61,.42)', tier: 1, power: 1 },
  water: { name: '물', icon: '물', color: '#38bdf8', glow: 'rgba(56,189,248,.4)', tier: 1, power: 1 },
  air: { name: '공기', icon: '공', color: '#d8f3ff', glow: 'rgba(216,243,255,.35)', tier: 1, power: 1 },
  earth: { name: '흙', icon: '흙', color: '#b77945', glow: 'rgba(183,121,69,.4)', tier: 1, power: 1 },
  lava: { name: '용암', icon: '용', color: '#ff7a18', glow: 'rgba(255,122,24,.5)', tier: 2, power: 3 },
  steam: { name: '증기', icon: '증', color: '#c4e8f7', glow: 'rgba(196,232,247,.42)', tier: 2, power: 2 },
  fog: { name: '안개', icon: '안', color: '#dbeafe', glow: 'rgba(219,234,254,.38)', tier: 2, power: 2 },
  flamewind: { name: '불꽃바람', icon: '불', color: '#fb923c', glow: 'rgba(251,146,60,.44)', tier: 2, power: 3 },
  mud: { name: '진흙', icon: '진', color: '#8b5e34', glow: 'rgba(139,94,52,.38)', tier: 2, power: 2 },
  dust: { name: '먼지', icon: '먼', color: '#c6b99c', glow: 'rgba(198,185,156,.36)', tier: 2, power: 2 },
  stone: { name: '단단한 돌', icon: '돌', color: '#94a3b8', glow: 'rgba(148,163,184,.42)', tier: 3, power: 5 },
  glass: { name: '유리', icon: '유', color: '#7dd3fc', glow: 'rgba(125,211,252,.45)', tier: 3, power: 4 },
  powder: { name: '작은분말', icon: '분', color: '#e7dcc3', glow: 'rgba(231,220,195,.4)', tier: 3, power: 4 },
  germ: { name: '병균', icon: '균', color: '#a3e635', glow: 'rgba(163,230,53,.4)', tier: 3, power: 4 },
  sulfur: { name: '유황', icon: '황', color: '#fde047', glow: 'rgba(253,224,71,.44)', tier: 3, power: 4 },
  gas: { name: '가스', icon: '가', color: '#86efac', glow: 'rgba(134,239,172,.38)', tier: 3, power: 4 },
  brick: { name: '벽돌', icon: '벽', color: '#c2410c', glow: 'rgba(194,65,12,.42)', tier: 3, power: 5 },
  ceramic: { name: '세라믹', icon: '세', color: '#f5e6d3', glow: 'rgba(245,230,211,.42)', tier: 3, power: 5 },
  concrete: { name: '콘크리트', icon: '콘', color: '#9ca3af', glow: 'rgba(156,163,175,.42)', tier: 3, power: 5 },
  iron: { name: '철', icon: '철', color: '#cbd5e1', glow: 'rgba(203,213,225,.44)', tier: 3, power: 6 },
  gunpowder: { name: '화약', icon: '화', color: '#525252', glow: 'rgba(115,115,115,.45)', tier: 3, power: 6 },
  metal: { name: '금속', icon: '금', color: '#d1d5db', glow: 'rgba(209,213,219,.42)', tier: 4, power: 8 },
  weapon: { name: '무기', icon: '무', color: '#facc15', glow: 'rgba(250,204,21,.45)', tier: 5, power: 13 },
};

const RECIPES = new Map(Object.entries({
  'fire+water': 'steam', 'air+water': 'fog', 'earth+water': 'mud',
  'air+fire': 'flamewind', 'earth+fire': 'lava', 'air+earth': 'dust',
  'lava+water': 'stone', 'dust+fire': 'glass',
  'lava+steam': 'glass', 'dust+steam': 'powder', 'fog+mud': 'germ', 'fog+lava': 'sulfur',
  'dust+fog': 'gas', 'flamewind+mud': 'brick', 'lava+mud': 'ceramic',
  'dust+mud': 'concrete', 'flamewind+lava': 'iron', 'dust+flamewind': 'gunpowder',
  'dust+lava': 'gas', 'fire+stone': 'metal', 'metal+stone': 'weapon',
}));
const BASE_IDS = ['fire', 'water', 'air', 'earth'];
const keyFor = (a, b) => [a, b].sort().join('+');
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand = (min, max) => min + Math.random() * (max - min);
const makeId = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `orb-${Date.now()}-${Math.random().toString(16).slice(2)}`);

const app = document.querySelector('#root');
app.innerHTML = `
<main class="app">
  <section class="war-panel">
    <div class="sky"><span class="sun"></span><span class="cloud c1"></span><span class="cloud c2"></span></div>
    <div class="hud"><strong id="age">부족</strong><span id="morale">사기 50</span></div>
    <div class="battlefield"><div class="army player" id="playerArmy"><b>내 국민</b><span>12</span></div><div class="clash">전투</div><div class="army enemy" id="enemyArmy"><b>이웃 부족</b><span>14</span></div></div>
    <div class="log" id="log"></div>
  </section>
  <section class="lab-panel">
    <div class="lab-title">원소 핀볼 실험실</div>
    <canvas class="lab-canvas" id="lab"></canvas>
    <div class="controls"><div class="palette" id="palette"></div><div class="actions"><button id="addOrb">구슬 추가</button><button id="nudge">벽 튕기기</button><button id="reset">↻ 초기화</button></div></div>
  </section>
</main>`;

const canvas = document.querySelector('#lab');
const ctx = canvas.getContext('2d');
const palette = document.querySelector('#palette');
const logEl = document.querySelector('#log');
let orbs = [];
let known = new Set(BASE_IDS);
let selected = 'fire';
let dragStart = null;
let stats = { army: 12, enemy: 14, age: '부족', morale: 50 };
let messages = ['세계가 열렸습니다. 아래 실험실에서 원소 구슬을 섞어보세요.'];

function createOrb(type, width, height, x = rand(34, width - 34), y = 28) {
  return { id: makeId(), type, x, y, vx: rand(-1.8, 1.8), vy: rand(-.5, 1.5), r: 18 + ELEMENTS[type].tier * 1.4 };
}
function pushLog(msg) { messages = [msg, ...messages].slice(0, 5); renderHud(); }
function renderHud() {
  document.querySelector('#age').textContent = stats.age;
  document.querySelector('#morale').textContent = `사기 ${stats.morale}`;
  document.querySelector('#playerArmy span').textContent = stats.army;
  document.querySelector('#enemyArmy span').textContent = stats.enemy;
  document.querySelector('#playerArmy').style.setProperty('--units', Math.min(9, Math.ceil(stats.army / 5)));
  document.querySelector('#enemyArmy').style.setProperty('--units', Math.min(9, Math.ceil(stats.enemy / 5)));
  logEl.innerHTML = messages.map((item) => `<p>${item}</p>`).join('');
  renderPalette();
}
function renderPalette() {
  palette.innerHTML = Array.from(known).sort((a, b) => ELEMENTS[a].tier - ELEMENTS[b].tier).map((id) => `<button class="${selected === id ? 'selected' : ''}" data-id="${id}" style="--c:${ELEMENTS[id].color}"><span>${ELEMENTS[id].icon}</span>${ELEMENTS[id].name}</button>`).join('');
}
function resize() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.floor(box.width * devicePixelRatio);
  canvas.height = Math.floor(box.height * devicePixelRatio);
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  if (!orbs.length) orbs = BASE_IDS.map((type, i) => createOrb(type, box.width, box.height, 48 + i * 54, 34));
}
function draw(width, height) {
  ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#10152c'; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  for (let y = 36; y < height; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
  for (const orb of orbs) {
    const e = ELEMENTS[orb.type];
    const grad = ctx.createRadialGradient(orb.x - 7, orb.y - 9, 3, orb.x, orb.y, orb.r + 8);
    grad.addColorStop(0, '#fff'); grad.addColorStop(.22, e.color); grad.addColorStop(1, e.glow);
    ctx.beginPath(); ctx.fillStyle = grad; ctx.shadowColor = e.glow; ctx.shadowBlur = 18; ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.font = `${orb.r}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.icon, orb.x, orb.y + 1);
  }
}
function step() {
  const bounds = canvas.getBoundingClientRect();
  for (const orb of orbs) {
    orb.vy += 0.08; orb.vx *= 0.995; orb.vy *= 0.995; orb.x += orb.vx; orb.y += orb.vy;
    if (orb.x < orb.r) { orb.x = orb.r; orb.vx = Math.abs(orb.vx) * .86; }
    if (orb.x > bounds.width - orb.r) { orb.x = bounds.width - orb.r; orb.vx = -Math.abs(orb.vx) * .86; }
    if (orb.y < orb.r) { orb.y = orb.r; orb.vy = Math.abs(orb.vy) * .86; }
    if (orb.y > bounds.height - orb.r) { orb.y = bounds.height - orb.r; orb.vy = -Math.abs(orb.vy) * .66; orb.vx *= .92; }
  }
  outer: for (let i = 0; i < orbs.length; i++) for (let j = i + 1; j < orbs.length; j++) {
    const a = orbs[i], b = orbs[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1, minDist = a.r + b.r;
    if (dist >= minDist) continue;
    const recipe = RECIPES.get(keyFor(a.type, b.type));
    if (recipe) {
      const nx = (a.x + b.x) / 2, ny = (a.y + b.y) / 2;
      orbs.splice(j, 1); orbs.splice(i, 1); orbs.push({ ...createOrb(recipe, bounds.width, bounds.height, nx, ny), vx: (a.vx + b.vx) * .55, vy: (a.vy + b.vy) * .55 - 1 });
      known.add(recipe); stats.army += ELEMENTS[recipe].power; stats.morale = clamp(stats.morale + ELEMENTS[recipe].tier * 3, 0, 100);
      if (ELEMENTS[recipe].tier >= 4) stats.age = '대장장이 문명'; else if (ELEMENTS[recipe].tier >= 3) stats.age = '석기 문명';
      pushLog(`${ELEMENTS[a.type].name} + ${ELEMENTS[b.type].name} → ${ELEMENTS[recipe].name}! 국민들이 새 기술을 얻었습니다.`); break outer;
    }
    const nx = dx / dist, ny = dy / dist, overlap = (minDist - dist) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
    const impulse = ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny) * .9;
    a.vx += impulse * nx; a.vy += impulse * ny; b.vx -= impulse * nx; b.vy -= impulse * ny;
  }
  draw(bounds.width, bounds.height); requestAnimationFrame(step);
}
function addOrb(type = selected) { const b = canvas.getBoundingClientRect(); orbs.push(createOrb(type, b.width, b.height, rand(30, b.width - 30), 28)); }
function nudge() { orbs.forEach((o) => { o.vx += rand(-4.5, 4.5); o.vy += rand(-7, -2); }); }
function pointer(event) { const rect = canvas.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; }

palette.addEventListener('click', (event) => { const button = event.target.closest('button[data-id]'); if (!button) return; selected = button.dataset.id; renderPalette(); });
document.querySelector('#addOrb').addEventListener('click', () => addOrb());
document.querySelector('#nudge').addEventListener('click', nudge);
document.querySelector('#reset').addEventListener('click', () => { orbs = []; BASE_IDS.forEach((id) => addOrb(id)); pushLog('실험실을 기본 4원소로 정리했습니다.'); });
canvas.addEventListener('pointerdown', (event) => { dragStart = pointer(event); });
canvas.addEventListener('pointerup', (event) => { if (!dragStart) return; const end = pointer(event); orbs.forEach((o) => { o.vx += (end.x - dragStart.x) / 42; o.vy += (end.y - dragStart.y) / 42; }); dragStart = null; });
setInterval(() => {
  const playerHit = Math.max(1, Math.round((stats.army + stats.morale / 8) * rand(.05, .16)));
  const enemyHit = Math.max(1, Math.round(stats.enemy * rand(.05, .13)));
  stats.enemy = Math.max(0, stats.enemy - playerHit); stats.army = Math.max(0, stats.army - enemyHit + Math.floor(stats.morale / 30)); stats.morale = clamp(stats.morale - 1, 0, 100);
  if (stats.enemy === 0) { pushLog('전쟁에서 승리했습니다! 더 강한 이웃 부족이 나타납니다.'); stats.army += 5; stats.enemy = Math.round((stats.enemy + 26) * 1.25); stats.morale = clamp(stats.morale + 10, 0, 100); }
  if (stats.army === 0) { pushLog('국민들이 패배했습니다. 새 물질로 재건해야 합니다.'); stats.army = 10; stats.morale = 35; }
  renderHud();
}, 2600);
addEventListener('resize', resize); resize(); renderHud(); requestAnimationFrame(step);
