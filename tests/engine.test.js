// Automated unit tests for World Collection core data & engine
const assert = require('assert');

// Minimal browser mocks
const store = {};
global.window = {};
global.localStorage = {
  getItem: (k) => store[k] || null,
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; }
};

require('../js/data/countries_asia_eu.js');
require('../js/data/countries_af.js');
require('../js/data/countries_am_oc.js');
require('../js/data/countries.js');
require('../js/data/itemsAndPets.js');
require('../js/data/worldGeo.js');
require('../js/data/boardData.js');
require('../js/gameEngine.js');

const DATA = window.WC_DATA;
const BOARD = window.WC_BOARD;
const IP = window.WC_ITEMS_PETS;
const ENGINE = window.WC_ENGINE;

assert.strictEqual(BOARD.CITIES.length, 52, 'Must have 52 major world cities');
assert(BOARD.NODE_LIST.length >= 400, `Expected 400+ spaces, got ${BOARD.NODE_LIST.length}`);
for (const e of BOARD.EDGES) {
  const a = BOARD.NODES[e.from], b = BOARD.NODES[e.to];
  const isOrtho = (a.x === b.x) || (a.y === b.y);
  assert(isOrtho, `Edge ${e.from}->${e.to} is not orthogonal!`);
}
console.log(`Board verified: ${BOARD.CITIES.length} cities, ${BOARD.NODE_LIST.length} total spaces, 100% orthogonal!`);

// 1. Verify 193 countries
assert.strictEqual(DATA.TOTAL_COUNTRIES, 193, 'Must have exactly 193 UN member countries');
const idSet = new Set(DATA.COUNTRIES.map(c => c.id));
assert.strictEqual(idSet.size, 193, 'All 193 country IDs must be unique');
for (const c of DATA.COUNTRIES) {
  assert(c.name && c.capital && c.specialty && c.food && c.landmark && c.trivia && c.flag, `Complete fields for ${c.id}`);
}

// 2. Verify Board connectivity (all 24 cities reachable from Tokyo!)
const visited = new Set(['city_tokyo']);
const queue = ['city_tokyo'];
while (queue.length > 0) {
  const cur = queue.shift();
  for (const nxt of BOARD.NODES[cur].neighbors) {
    if (!visited.has(nxt)) {
      visited.add(nxt);
      queue.push(nxt);
    }
  }
}
assert.strictEqual(visited.size, BOARD.NODE_LIST.length, 'Every board node must be connected');

// 3. Verify BFS movement paths
const paths = BOARD.findReachablePaths('city_tokyo', 3);
assert(paths.size >= 2, 'Tokyo must have multiple 3-step destinations');
for (const [target, path] of paths.entries()) {
  assert.strictEqual(path.length, 4, '3-step path must have 4 nodes');
  assert.strictEqual(path[path.length - 1], target);
}

// 4. Verify custom 5 plushie pets
const petNames = IP.PET_LIST.map(p => p.name);
for (const expected of ['カピバラ', 'シャチ', 'オーサンショウウオ', 'ピンクドラゴン', '白いごまアザラシ']) {
  assert(petNames.includes(expected), `Missing pet: ${expected}`);
}

// 5. Verify newGame, trade, egg hatch, quiz, save/load, and 193-country win
const st = ENGINE.newGame([
  { name: 'パパ', avatarId: 'JP' },
  { name: 'むすこ', avatarId: 'BR' }
]);
assert.strictEqual(st.players.length, 2);
const [p1, p2] = st.players;

// Free trade: 1 card + 500G from p1 for 1 card from p2
const tr = ENGINE.executeTrade(p1, p2, { cards: { JP: 1 }, money: 500 }, { cards: { BR: 1 }, money: 0 });
assert.strictEqual(tr.ok, true);
assert.strictEqual(p1.cards['BR'], 1);
assert.strictEqual(p2.cards['JP'], 1);
assert.strictEqual(p1.money, 4500);
assert.strictEqual(p2.money, 5500);

// Egg hatch test
p1.eggs.push({ petId: 'pink_dragon', turnsLeft: 1 });
const startEvs = ENGINE.processTurnStart();
assert(startEvs.some(e => e.type === 'egg_hatch' && e.petId === 'pink_dragon'), 'Egg should hatch');
assert(p1.pets.includes('pink_dragon'), 'Pink dragon should join pets');

// Quiz generation for all difficulties
for (const diff of ['easy', 'normal', 'hard']) {
  const q = ENGINE.generateQuiz(diff);
  assert.strictEqual(q.options.length, 4);
  assert.strictEqual(q.options.filter(o => o.correct).length, 1);
}

// Save & Load slot
assert.strictEqual(ENGINE.saveSlot(1), true);
const loaded = ENGINE.loadSlot(1);
assert.strictEqual(loaded.players[0].name, 'パパ');

// 193-country full completion victory check
for (const c of DATA.COUNTRIES) {
  ENGINE.giveCountryCard(p2, c.id);
}
assert.strictEqual(ENGINE.getUniqueCardCount(p2), 193);
assert.strictEqual(ENGINE.getState().winnerId, p2.id);
assert.strictEqual(ENGINE.getState().phase, 'finished');

console.log('✅ All World Collection engine & data tests passed!');
