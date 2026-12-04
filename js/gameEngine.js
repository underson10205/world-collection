// World Collection - Core Game Engine, Quiz Generator, Save/Load & Turn Logic
window.WC_ENGINE = (() => {
  const DATA = window.WC_DATA;
  const BOARD = window.WC_BOARD;
  const IP = window.WC_ITEMS_PETS;

  const STORAGE_KEY_AUTO = 'world_collection_autosave_v1';
  const STORAGE_KEY_SLOT_PREFIX = 'world_collection_slot_v1_';

  let state = null;

  function createPlayer(idx, name, avatarId) {
    const startCities = ['city_tokyo', 'city_paris', 'city_ny', 'city_sydney'];
    const startNode = startCities[idx % startCities.length];
    const p = {
      id: `p_${idx + 1}`,
      name: name || `プレイヤー${idx + 1}`,
      avatarId: avatarId || IP.AVATAR_CHOICES[idx % IP.AVATAR_CHOICES.length].id,
      color: IP.PLAYER_COLORS[idx % IP.PLAYER_COLORS.length],
      nodeId: startNode,
      money: 5000,
      cards: {},       // { [countryId]: count }
      items: {
        express: 1,    // スタート特典：特急カード1枚
        hint_glasses: 1 // スタート特典：ヒントめがね1個
      },
      souvenirs: [],   // [{ originCityId, name, icon, buyPrice }]
      pets: [],        // ['capybara', ...]
      eggs: [],        // [{ petId, turnsLeft }]
      mission: null,
      claimedMilestones: [],
      claimedRegions: [],
      stats: {
        quizCorrect: 0,
        quizTotal: 0,
        lotteryWins: 0,
        trades: 0,
        missionsDone: 0
      }
    };
    // Give starter country card matching their avatar!
    if (DATA.getCountry(p.avatarId)) {
      p.cards[p.avatarId] = 1;
    }
    p.mission = generateMission(startNode);
    return p;
  }

  function generateMission(currentNodeId) {
    const candidates = BOARD.CITIES.filter(c => c.id !== currentNodeId);
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const dist = BOARD.cityDistance(currentNodeId, target.id);
    const reward = Math.round((3000 + (dist / 1000) * 5500) / 500) * 500;
    const goods = ['手紙', 'おみやげ箱', 'プレゼント', 'スイーツ', 'ガイドブック', '絵はがき'];
    const g = goods[Math.floor(Math.random() * goods.length)];
    return {
      targetCityId: target.id,
      targetCityName: target.name,
      itemName: g,
      reward
    };
  }

  function generateSharedDestination(excludeCityIds = []) {
    const excluded = new Set(excludeCityIds);
    const candidates = BOARD.CITIES.filter(c => !excluded.has(c.id));
    const pool = candidates.length > 0 ? candidates : BOARD.CITIES;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const reward = [8000, 10000, 12000, 15000][Math.floor(Math.random() * 4)];
    return {
      cityId: target.id,
      cityName: target.name,
      region: target.region,
      reward
    };
  }

  function newGame(playerConfigs) {
    const players = playerConfigs.map((cfg, idx) => createPlayer(idx, cfg.name, cfg.avatarId));
    const startIds = players.map(p => p.nodeId);
    const dest = generateSharedDestination(startIds);
    state = {
      version: 1,
      turn: 1,
      currentPlayerIndex: 0,
      phase: 'turn_start', // turn_start | ready | choosing_move | moving | resolving | city | finished
      extraDiceThisTurn: 0,
      lotteryLeftThisTurn: 3,
      destination: dest,
      winnerId: null,
      players,
      log: [`🌍 ワールドコレクション出発！最初の共通目的地は「🎯 ${dest.cityName}」（賞金 ${dest.reward.toLocaleString()}G＋特別ルーレット）！`],
      updatedAt: Date.now()
    };
    saveAuto();
    return state;
  }

  function getState() { return state; }
  function setState(s) {
    if (s && !s.destination) {
      s.destination = generateSharedDestination((s.players || []).map(p => p.nodeId));
    }
    state = s;
    return state;
  }
  function getCurrentPlayer() { return state ? state.players[state.currentPlayerIndex] : null; }

  function addLog(msg) {
    if (!state) return;
    state.log.unshift(msg);
    if (state.log.length > 40) state.log.pop();
  }

  function getUniqueCardCount(player) {
    return Object.keys(player.cards).filter(id => player.cards[id] > 0).length;
  }

  function getRegionProgress(player, regionId) {
    const list = DATA.BY_REGION[regionId] || [];
    let owned = 0;
    for (const c of list) {
      if ((player.cards[c.id] || 0) > 0) owned++;
    }
    return { owned, total: list.length };
  }

  // Add a country card to player and check milestones / region complete / 193 VICTORY!
  function giveCountryCard(player, countryId) {
    const country = DATA.getCountry(countryId);
    if (!country) return { isNew: false, bonuses: [], won: false };
    const isNew = !player.cards[countryId];
    player.cards[countryId] = (player.cards[countryId] || 0) + 1;

    const bonuses = [];
    let won = false;

    if (isNew) {
      const uniqueCount = getUniqueCardCount(player);
      // Check count milestones
      for (const m of IP.COLLECTION_MILESTONES) {
        if (uniqueCount >= m.count && !player.claimedMilestones.includes(m.count)) {
          player.claimedMilestones.push(m.count);
          player.money += m.reward;
          bonuses.push(`🏆 ${m.title}（${m.count}カ国達成）＋${m.reward.toLocaleString()}G！`);
          addLog(`🏆 ${player.name}が${m.count}カ国達成！スポンサー報酬 ${m.reward.toLocaleString()}G！`);
        }
      }
      // Check region completion
      const prog = getRegionProgress(player, country.region);
      if (prog.owned === prog.total && !player.claimedRegions.includes(country.region)) {
        player.claimedRegions.push(country.region);
        const regInfo = DATA.getRegionInfo(country.region);
        player.money += regInfo.bonus;
        bonuses.push(`👑 ${regInfo.name}を完全制覇！ボーナス ＋${regInfo.bonus.toLocaleString()}G！`);
        addLog(`👑 ${player.name}が${regInfo.name}全${prog.total}カ国をコンプリート！`);
      }
      // Check 193-country full completion!
      if (uniqueCount >= DATA.TOTAL_COUNTRIES) {
        state.winnerId = player.id;
        state.phase = 'finished';
        won = true;
        addLog(`🎉🎊 ${player.name}が全${DATA.TOTAL_COUNTRIES}カ国をコンプリートして優勝！！`);
      }
    }

    return { isNew, country, bonuses, won };
  }

  function giveItem(player, itemId, qty = 1) {
    player.items[itemId] = (player.items[itemId] || 0) + qty;
  }

  function useItem(player, itemId) {
    if (!player.items[itemId] || player.items[itemId] <= 0) return false;
    player.items[itemId]--;
    if (player.items[itemId] <= 0) delete player.items[itemId];
    return true;
  }

  // Turn start: egg hatching & plushie pet support rolls!
  function processTurnStart() {
    const p = getCurrentPlayer();
    if (!p) return [];
    state.extraDiceThisTurn = 0;
    state.lotteryLeftThisTurn = 3;
    state.phase = 'ready';

    const events = [];

    // 1. Egg hatching countdown
    const remainingEggs = [];
    for (const egg of p.eggs) {
      egg.turnsLeft--;
      if (egg.turnsLeft <= 0) {
        if (!p.pets.includes(egg.petId)) {
          p.pets.push(egg.petId);
          const pet = IP.PETS[egg.petId];
          events.push({
            type: 'egg_hatch',
            petId: egg.petId,
            title: `🐣 タマゴがパカッと孵化した！`,
            text: `「${pet.name}」が仲間になったよ！これから後ろをついてサポートしてくれるよ！`
          });
          addLog(`🐣 ${p.name}のタマゴから「${pet.name}」が生まれた！`);
        }
      } else {
        remainingEggs.push(egg);
      }
    }
    p.eggs = remainingEggs;

    // 2. Active pets probabilistic support
    const curNode = BOARD.NODES[p.nodeId];
    const curRegion = curNode ? curNode.region : 'asia';

    for (const petId of p.pets) {
      const pet = IP.PETS[petId];
      if (!pet) continue;
      if (Math.random() <= pet.triggerChance) {
        if (pet.effectType === 'coin_and_guard') {
          const amt = [800, 1200, 1500][Math.floor(Math.random() * 3)];
          p.money += amt;
          events.push({
            type: 'pet_support', petId,
            title: `${pet.name}のサポート！`,
            text: `のんびりお散歩中に ${amt.toLocaleString()}G を見つけてくれたよ！`
          });
        } else if (pet.effectType === 'extra_dice') {
          state.extraDiceThisTurn += 1;
          events.push({
            type: 'pet_support', petId,
            title: `${pet.name}のサポート！`,
            text: `波に乗ってスピードアップ！このターンはサイコロ＋1個で振れるよ！`
          });
        } else if (pet.effectType === 'find_card') {
          const c = DATA.pickAreaBiasedCountry(curRegion);
          const res = giveCountryCard(p, c.id);
          events.push({
            type: 'pet_support', petId, countryId: c.id,
            title: `${pet.name}が国カードを発見！`,
            text: `「${c.name}」のカードを拾ってきたよ！${res.isNew ? '（NEW! 図鑑に登録！）' : '（ダブり！交換や売却に使えるよ）'}`,
            bonuses: res.bonuses,
            won: res.won
          });
        } else if (pet.effectType === 'give_item') {
          const pool = ['express', 'hint_glasses', 'lucky_charm', 'jet', 'plane_warp'];
          const itemId = pool[Math.floor(Math.random() * pool.length)];
          const item = IP.ITEMS[itemId];
          giveItem(p, itemId, 1);
          events.push({
            type: 'pet_support', petId,
            title: `${pet.name}の魔法プレゼント！`,
            text: `便利カード「${item.icon} ${item.name}」をくれたよ！`
          });
        } else if (pet.effectType === 'big_coin') {
          const amt = [1500, 2000, 3000][Math.floor(Math.random() * 3)];
          p.money += amt;
          events.push({
            type: 'pet_support', petId,
            title: `${pet.name}のキラキラお小遣い！`,
            text: `ふわふわ笑顔で ${amt.toLocaleString()}G をプレゼントしてくれたよ！`
          });
        }
      }
    }

    saveAuto();
    return events;
  }

  // Roll N dice (1..6 each)
  function rollDice(count) {
    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const v = 1 + Math.floor(Math.random() * 6);
      rolls.push(v);
      sum += v;
    }
    return { rolls, sum };
  }

  // Generate 8-slot Dokapon-style roulette board (completely random, no timing skill!)
  function buildTreasureRouletteSlots(region) {
    const slots = [];
    for (let i = 0; i < 8; i++) {
      // 6 country cards (area-biased) + 2 convenience cards
      if (i === 2 || i === 6) {
        const item = IP.ITEM_LIST[Math.floor(Math.random() * IP.ITEM_LIST.length)];
        slots.push({ kind: 'item', itemId: item.id, name: item.name, icon: item.icon, color: item.color });
      } else {
        const c = DATA.pickAreaBiasedCountry(region);
        slots.push({ kind: 'country', countryId: c.id, name: c.name, rarity: c.rarity });
      }
    }
    return slots;
  }

  // Special Golden Destination Roulette (Rare+ guaranteed, 2 Legends, 3 Super Rares, 2 Rares, 1 Premium Item!)
  function buildSpecialDestinationRouletteSlots(player) {
    const owned = new Set(Object.keys(player?.cards || {}).filter(k => player.cards[k] > 0));
    const pickFromRarity = (rarity, used) => {
      const all = DATA.COUNTRIES.filter(c => c.rarity === rarity && !used.has(c.id));
      const unowned = all.filter(c => !owned.has(c.id));
      const pool = unowned.length > 0 ? unowned : (all.length > 0 ? all : DATA.COUNTRIES);
      const picked = pool[Math.floor(Math.random() * pool.length)];
      used.add(picked.id);
      return { kind: 'country', countryId: picked.id, name: picked.name, rarity: picked.rarity };
    };

    const used = new Set();
    const premItemIds = ['supersonic', 'plane_warp', 'jet'];
    const premItem = IP.ITEMS[premItemIds[Math.floor(Math.random() * premItemIds.length)]];

    const slots = [
      pickFromRarity('legend', used),
      pickFromRarity('super_rare', used),
      pickFromRarity('rare', used),
      pickFromRarity('super_rare', used),
      pickFromRarity('legend', used),
      pickFromRarity('rare', used),
      pickFromRarity('super_rare', used),
      { kind: 'item', itemId: premItem.id, name: premItem.name, icon: premItem.icon, color: premItem.color }
    ];
    return slots;
  }

  // Generate city shop inventory (4 area country cards + 1 Unowned Area Pack + 1 Super/Legend Showcase)
  function generateCityShop(cityNode, player) {
    const regionPool = DATA.BY_REGION[cityNode.region] || DATA.COUNTRIES;
    const ownedSet = new Set(Object.keys(player.cards).filter(id => player.cards[id] > 0));
    const unownedInRegion = regionPool.filter(c => !ownedSet.has(c.id));

    // Local featured cards (prefer unowned so shopping feels rewarding!)
    const featured = [];
    const usedIds = new Set();
    // Always include city's own country if available
    const homeCountry = DATA.getCountry(cityNode.countryId);
    if (homeCountry) {
      featured.push(homeCountry);
      usedIds.add(homeCountry.id);
    }
    // Fill up to 4 cards from this region
    const candidates = [...unownedInRegion, ...regionPool].filter(c => !usedIds.has(c.id));
    while (featured.length < 4 && candidates.length > 0) {
      const idx = Math.floor(Math.random() * Math.min(candidates.length, 15));
      const picked = candidates.splice(idx, 1)[0];
      if (!usedIds.has(picked.id)) {
        featured.push(picked);
        usedIds.add(picked.id);
      }
    }

    // Special High-Rarity Showcase (Super Rare or Legend!)
    const legends = DATA.COUNTRIES.filter(c => (c.rarity === 'legend' || c.rarity === 'super_rare') && !usedIds.has(c.id));
    const showcase = legends[Math.floor(Math.random() * legends.length)] || null;

    // Unowned Guaranteed Pack for this region
    const unownedPackPrice = 7500;

    return {
      featured,
      showcase,
      unownedCountInRegion: unownedInRegion.length,
      unownedPackPrice
    };
  }

  // Quiz Generator from the 193-country dataset!
  function generateQuiz(difficulty = 'normal') {
    const all = DATA.COUNTRIES;
    const target = all[Math.floor(Math.random() * all.length)];

    // Pick 3 distinct distractors
    const distractors = [];
    const used = new Set([target.id]);
    while (distractors.length < 3) {
      const d = all[Math.floor(Math.random() * all.length)];
      if (!used.has(d.id)) {
        used.add(d.id);
        distractors.push(d);
      }
    }

    let question = '';
    let showFlagCountryId = null;
    let reward = 2000;
    let options = [];

    if (difficulty === 'easy') {
      // Flag Quiz!
      reward = 1500;
      showFlagCountryId = target.id;
      question = 'この国旗（ポーランドボール）はどこの国でしょう？';
      options = [
        { label: target.name, correct: true },
        ...distractors.map(d => ({ label: d.name, correct: false }))
      ];
    } else if (difficulty === 'normal') {
      reward = 3000;
      const mode = Math.floor(Math.random() * 3);
      if (mode === 0) {
        question = `「${target.food}」が有名な食べ物の国はどこでしょう？`;
        options = [
          { label: target.name, correct: true },
          ...distractors.map(d => ({ label: d.name, correct: false }))
        ];
      } else if (mode === 1) {
        question = `「${target.landmark}」がある国はどこでしょう？`;
        options = [
          { label: target.name, correct: true },
          ...distractors.map(d => ({ label: d.name, correct: false }))
        ];
      } else {
        showFlagCountryId = target.id;
        question = `「${target.name}」はどの大陸（エリア）にある国でしょう？`;
        const allRegs = Object.values(DATA.REGIONS);
        const wrongRegs = allRegs.filter(r => r.id !== target.region).sort(() => Math.random() - 0.5).slice(0, 3);
        options = [
          { label: DATA.getRegionInfo(target.region).name, correct: true },
          ...wrongRegs.map(r => ({ label: r.name, correct: false }))
        ];
      }
    } else {
      // Hard: Capital Quiz!
      reward = 5000;
      showFlagCountryId = target.id;
      question = `「${target.name}」の首都はどこでしょう？`;
      options = [
        { label: target.capital, correct: true },
        ...distractors.map(d => ({ label: d.capital, correct: false }))
      ];
    }

    // Shuffle options
    options.sort(() => Math.random() - 0.5);

    return {
      difficulty,
      target,
      question,
      showFlagCountryId,
      options,
      reward,
      hintUsed: false
    };
  }

  // Random Event roll after Blue/Yellow/Red space
  function rollRandomEvent(player) {
    // 42% chance of an event!
    if (Math.random() > 0.42) return null;

    // Check if player still has unowned pets (neither hatched nor in egg)
    const ownedOrEgg = new Set([...player.pets, ...player.eggs.map(e => e.petId)]);
    const availablePets = IP.PET_LIST.filter(pet => !ownedOrEgg.has(pet.id));

    const r = Math.random();
    if (availablePets.length > 0 && r < 0.24) {
      // Mystery Pet Egg!
      const chosen = availablePets[Math.floor(Math.random() * availablePets.length)];
      player.eggs.push({ petId: chosen.id, turnsLeft: IP.EGG_HATCH_TURNS });
      addLog(`🥚 ${player.name}が「ふしぎなタマゴ」を発見した！`);
      return {
        kind: 'egg',
        petId: chosen.id,
        title: '🥚 ふしぎなタマゴを見つけた！',
        text: `ふわふわ温かいタマゴを拾ったよ！あと ${IP.EGG_HATCH_TURNS}ターン 旅をするとパカッと生まれるみたい！誰が生まれるかお楽しみに！`
      };
    }

    if (r < 0.80) {
      return { kind: 'quiz' };
    }

    // Festival / Lucky event!
    const festivals = [
      { title: '🎆 世界の花火大会に参加！', text: 'きれいな花火を見ながらお小遣いをもらったよ！', money: 2500 },
      { title: '🎭 カーニバルで大盛り上がり！', text: 'パレードで踊ったら賞金と拍手をもらったよ！', money: 3000 },
      { title: '🌈 虹のふもとで宝箱を発見！', text: 'ラッキー！旅の便利カードを見つけたよ！', item: 'express' },
      { title: '📸 旅行雑誌の表紙に選ばれた！', text: '取材のお礼にモデル料をもらったよ！', money: 3500 }
    ];
    const fest = festivals[Math.floor(Math.random() * festivals.length)];
    if (fest.money) player.money += fest.money;
    if (fest.item) giveItem(player, fest.item, 1);
    addLog(`🎉 ${player.name}：${fest.title}`);
    return { kind: 'festival', ...fest };
  }

  // Free Trade execution (any number of cards + money between two players!)
  function executeTrade(pA, pB, offerA, offerB) {
    // offer = { cards: { [cid]: qty }, money: number }
    const moneyA = Math.max(0, Math.min(pA.money, Math.floor(offerA.money || 0)));
    const moneyB = Math.max(0, Math.min(pB.money, Math.floor(offerB.money || 0)));

    // Validate card counts
    for (const [cid, qty] of Object.entries(offerA.cards || {})) {
      if ((pA.cards[cid] || 0) < qty) return { ok: false, error: 'カード枚数が足りません' };
    }
    for (const [cid, qty] of Object.entries(offerB.cards || {})) {
      if ((pB.cards[cid] || 0) < qty) return { ok: false, error: 'カード枚数が足りません' };
    }

    // Apply money
    pA.money = pA.money - moneyA + moneyB;
    pB.money = pB.money - moneyB + moneyA;

    const bonusesA = [];
    const bonusesB = [];
    let wonPlayer = null;

    // Transfer cards A -> B
    for (const [cid, qty] of Object.entries(offerA.cards || {})) {
      if (qty <= 0) continue;
      pA.cards[cid] -= qty;
      if (pA.cards[cid] <= 0) delete pA.cards[cid];
      for (let i = 0; i < qty; i++) {
        const res = giveCountryCard(pB, cid);
        bonusesB.push(...res.bonuses);
        if (res.won) wonPlayer = pB;
      }
    }

    // Transfer cards B -> A
    for (const [cid, qty] of Object.entries(offerB.cards || {})) {
      if (qty <= 0) continue;
      pB.cards[cid] -= qty;
      if (pB.cards[cid] <= 0) delete pB.cards[cid];
      for (let i = 0; i < qty; i++) {
        const res = giveCountryCard(pA, cid);
        bonusesA.push(...res.bonuses);
        if (res.won) wonPlayer = pA;
      }
    }

    pA.stats.trades++;
    pB.stats.trades++;
    addLog(`🤝 ${pA.name}と${pB.name}がカード交換を成立させた！`);
    saveAuto();
    return { ok: true, bonusesA, bonusesB, wonPlayer };
  }

  function nextTurn() {
    if (!state || state.phase === 'finished') return;
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    if (state.currentPlayerIndex === 0) {
      state.turn++;
    }
    state.phase = 'turn_start';
    state.updatedAt = Date.now();
    saveAuto();
  }

  // Save / Load helpers
  function saveAuto() {
    if (!state) return;
    try {
      state.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY_AUTO, JSON.stringify(state));
    } catch (e) { console.warn('AutoSave failed', e); }
  }

  function loadAuto() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUTO);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

  function saveSlot(slotNum) {
    if (!state) return false;
    try {
      state.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY_SLOT_PREFIX + slotNum, JSON.stringify(state));
      return true;
    } catch { return false; }
  }

  function loadSlot(slotNum) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SLOT_PREFIX + slotNum);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

  function getSlotSummary(slotNum) {
    const s = slotNum === 'auto' ? loadAuto() : loadSlot(slotNum);
    if (!s) return null;
    return {
      turn: s.turn,
      updatedAt: s.updatedAt,
      players: s.players.map(p => ({
        name: p.name,
        cards: Object.keys(p.cards).filter(k => p.cards[k] > 0).length,
        money: p.money
      }))
    };
  }

  return {
    newGame,
    getState,
    setState,
    getCurrentPlayer,
    addLog,
    getUniqueCardCount,
    getRegionProgress,
    giveCountryCard,
    giveItem,
    useItem,
    generateMission,
    generateSharedDestination,
    processTurnStart,
    rollDice,
    buildTreasureRouletteSlots,
    buildSpecialDestinationRouletteSlots,
    generateCityShop,
    generateQuiz,
    rollRandomEvent,
    executeTrade,
    nextTurn,
    saveAuto,
    loadAuto,
    saveSlot,
    loadSlot,
    getSlotSummary
  };
})();
