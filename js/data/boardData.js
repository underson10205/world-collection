// World Collection - World Map Board Graph (24 Major Cities + Blue/Yellow/Red Flight Nodes)
window.WC_BOARD = (() => {
  // World coordinate system: 2200 x 1150 (Mercator-like kid-friendly stylized world map)
  const MAP_W = 2200;
  const MAP_H = 1150;

  // 24 major world cities across 6 regions
  const CITIES = [
    // ASIA (5)
    { id: 'city_tokyo',     name: '東京',         countryId: 'JP', region: 'asia',          x: 1860, y: 405, souvenir: { name: 'まっちゃスイーツ', icon: '🍵', price: 1200 } },
    { id: 'city_beijing',   name: '北京',         countryId: 'CN', region: 'asia',          x: 1690, y: 375, souvenir: { name: 'パンダぬいぐるみ', icon: '🐼', price: 1400 } },
    { id: 'city_bangkok',   name: 'バンコク',     countryId: 'TH', region: 'asia',          x: 1605, y: 560, souvenir: { name: 'マンゴーゼリー',   icon: '🥭', price: 1000 } },
    { id: 'city_delhi',     name: 'ニューデリー', countryId: 'IN', region: 'asia',          x: 1465, y: 465, souvenir: { name: 'スパイスセット',   icon: '🍛', price: 1100 } },
    { id: 'city_dubai',     name: 'ドバイ',       countryId: 'AE', region: 'asia',          x: 1345, y: 495, souvenir: { name: '金のランプ',       icon: '🪔', price: 2200 } },

    // EUROPE (5)
    { id: 'city_moscow',    name: 'モスクワ',     countryId: 'RU', region: 'europe',        x: 1290, y: 255, souvenir: { name: 'マトリョーシカ',   icon: '🪆', price: 1500 } },
    { id: 'city_stockholm', name: 'ストックホルム',countryId: 'SE', region: 'europe',       x: 1155, y: 215, souvenir: { name: '北欧ニット帽',     icon: '🧶', price: 1600 } },
    { id: 'city_london',    name: 'ロンドン',     countryId: 'GB', region: 'europe',        x: 1020, y: 285, souvenir: { name: 'ロイヤル紅茶',     icon: '🫖', price: 1500 } },
    { id: 'city_paris',     name: 'パリ',         countryId: 'FR', region: 'europe',        x: 1065, y: 345, souvenir: { name: 'クロワッサン箱',   icon: '🥐', price: 1400 } },
    { id: 'city_rome',      name: 'ローマ',       countryId: 'IT', region: 'europe',        x: 1140, y: 395, souvenir: { name: 'ジェラート券',     icon: '🍨', price: 1300 } },

    // AFRICA (4)
    { id: 'city_cairo',     name: 'カイロ',       countryId: 'EG', region: 'africa',        x: 1225, y: 485, souvenir: { name: 'ピラミッド模型',   icon: '🔺', price: 1500 } },
    { id: 'city_casablanca',name: 'カサブランカ', countryId: 'MA', region: 'africa',        x: 985,  y: 460, souvenir: { name: 'モロッコランプ',   icon: '🏮', price: 1300 } },
    { id: 'city_nairobi',   name: 'ナイロビ',     countryId: 'KE', region: 'africa',        x: 1270, y: 695, souvenir: { name: 'サファリ木彫り',   icon: '🦒', price: 1400 } },
    { id: 'city_capetown',  name: 'ケープタウン', countryId: 'ZA', region: 'africa',        x: 1185, y: 920, souvenir: { name: 'ルイボスティー',   icon: '💎', price: 1800 } },

    // NORTH AMERICA (4)
    { id: 'city_ny',        name: 'ニューヨーク', countryId: 'US', region: 'north_america', x: 560,  y: 365, souvenir: { name: '自由の女神像',     icon: '🗽', price: 1800 } },
    { id: 'city_toronto',   name: 'トロント',     countryId: 'CA', region: 'north_america', x: 515,  y: 280, souvenir: { name: 'メープルシロップ', icon: '🍁', price: 1400 } },
    { id: 'city_la',        name: 'ロサンゼルス', countryId: 'US', region: 'north_america', x: 300,  y: 410, souvenir: { name: '映画スターグッズ', icon: '🎬', price: 1700 } },
    { id: 'city_mexico',    name: 'メキシコシティ',countryId: 'MX', region: 'north_america',x: 405,  y: 535, souvenir: { name: 'カラフルタコス',   icon: '🌮', price: 1200 } },

    // SOUTH AMERICA (3)
    { id: 'city_lima',      name: 'リマ',         countryId: 'PE', region: 'south_america', x: 545,  y: 735, souvenir: { name: 'アルパカマフラー', icon: '🦙', price: 1600 } },
    { id: 'city_rio',       name: 'リオ',         countryId: 'BR', region: 'south_america', x: 755,  y: 805, souvenir: { name: 'ブラジルコーヒー', icon: '☕', price: 1400 } },
    { id: 'city_buenos',    name: 'ブエノスアイレス',countryId: 'AR', region: 'south_america',x: 660, y: 955, souvenir: { name: '恐竜レプリカ',    icon: '🦕', price: 1700 } },

    // OCEANIA (3)
    { id: 'city_sydney',    name: 'シドニー',     countryId: 'AU', region: 'oceania',       x: 1920, y: 895, souvenir: { name: 'コアラぬいぐるみ', icon: '🐨', price: 1500 } },
    { id: 'city_auckland',  name: 'オークランド', countryId: 'NZ', region: 'oceania',       x: 2065, y: 955, souvenir: { name: 'キウイジャム',     icon: '🥝', price: 1400 } },
    { id: 'city_honolulu',  name: 'ホノルル(南洋)',countryId: 'FJ', region: 'oceania',      x: 2070, y: 655, souvenir: { name: '南国レイ飾り',     icon: '🌺', price: 1300 } }
  ];

  // Routes between cities: [fromId, toId, intermediateTypes[], wrapAround?]
  // Types: 'blue' (money+), 'yellow' (card roulette), 'red' (money-)
  const ROUTES = [
    // Asia internal
    ['city_tokyo', 'city_beijing',      ['blue', 'yellow']],
    ['city_beijing', 'city_bangkok',    ['yellow', 'blue', 'red']],
    ['city_tokyo', 'city_bangkok',      ['blue', 'yellow', 'blue']],
    ['city_bangkok', 'city_delhi',      ['blue', 'yellow']],
    ['city_delhi', 'city_dubai',        ['yellow', 'red']],
    ['city_beijing', 'city_moscow',     ['blue', 'yellow', 'red', 'blue']],

    // Europe internal
    ['city_moscow', 'city_stockholm',   ['yellow', 'blue']],
    ['city_stockholm', 'city_london',   ['blue', 'yellow']],
    ['city_london', 'city_paris',       ['yellow']],
    ['city_paris', 'city_rome',         ['blue', 'yellow']],
    ['city_rome', 'city_moscow',        ['yellow', 'red', 'blue']],

    // Europe <-> Africa & Middle East
    ['city_rome', 'city_cairo',         ['blue', 'yellow']],
    ['city_dubai', 'city_cairo',        ['blue', 'yellow']],
    ['city_paris', 'city_casablanca',   ['yellow', 'blue']],

    // Africa internal
    ['city_casablanca', 'city_cairo',   ['blue', 'yellow', 'red']],
    ['city_cairo', 'city_nairobi',      ['yellow', 'blue', 'red']],
    ['city_nairobi', 'city_capetown',   ['blue', 'yellow', 'blue']],
    ['city_casablanca', 'city_capetown',['yellow', 'red', 'blue', 'yellow']],
    ['city_dubai', 'city_nairobi',      ['yellow', 'blue', 'yellow']],

    // Atlantic crossings
    ['city_london', 'city_ny',          ['blue', 'yellow', 'red', 'blue']],
    ['city_casablanca', 'city_rio',     ['yellow', 'blue', 'red', 'yellow']],

    // North America internal
    ['city_ny', 'city_toronto',         ['blue']],
    ['city_toronto', 'city_la',         ['yellow', 'blue', 'red']],
    ['city_ny', 'city_mexico',          ['yellow', 'blue']],
    ['city_la', 'city_mexico',          ['blue', 'yellow']],

    // Americas connection
    ['city_mexico', 'city_lima',        ['blue', 'yellow', 'red']],
    ['city_lima', 'city_rio',           ['yellow', 'blue']],
    ['city_lima', 'city_buenos',        ['blue', 'yellow']],
    ['city_rio', 'city_buenos',         ['yellow', 'blue']],

    // Asia <-> Oceania
    ['city_bangkok', 'city_sydney',     ['blue', 'yellow', 'red', 'blue']],
    ['city_tokyo', 'city_honolulu',     ['yellow', 'blue', 'yellow']],
    ['city_honolulu', 'city_sydney',    ['blue', 'yellow']],
    ['city_sydney', 'city_auckland',    ['yellow']],
    ['city_honolulu', 'city_auckland',  ['blue', 'yellow']],

    // Pacific wrap-around route (East edge <-> West edge)
    ['city_honolulu', 'city_la',        ['blue', 'yellow'], true]
  ];

  const NODES = {};
  const NODE_LIST = [];
  const EDGES = []; // { from, to, wrap }

  function addNode(node) {
    NODES[node.id] = node;
    NODE_LIST.push(node);
    return node;
  }

  for (const c of CITIES) {
    addNode({
      ...c,
      type: 'city',
      neighbors: []
    });
  }

  let stepCounter = 1;
  for (const [fromId, toId, types, isWrap] of ROUTES) {
    const a = NODES[fromId];
    const b = NODES[toId];
    if (!a || !b) continue;

    let prevId = fromId;
    const count = types.length;
    for (let i = 0; i < count; i++) {
      const t = (i + 1) / (count + 1);
      let x, y;
      if (isWrap) {
        // Place along the Pacific edges (honolulu x=2070 -> wrap -> la x=300)
        // Total wrap distance: (2200 - 2070) + 300 = 430
        const d1 = MAP_W - a.x;
        const totalD = d1 + b.x;
        const dist = totalD * t;
        x = dist < d1 ? a.x + dist : dist - d1;
        y = a.y + (b.y - a.y) * t;
      } else {
        // Slight arc for visual clarity
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const curve = 0.06;
        const cx = mx - dy * curve;
        const cy = my + dx * curve;
        // Quadratic bezier
        const u = 1 - t;
        x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
        y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
      }

      const nid = `node_${stepCounter++}`;
      const region = t < 0.5 ? a.region : b.region;
      addNode({
        id: nid,
        type: types[i], // 'blue' | 'yellow' | 'red'
        region,
        x: Math.round(x),
        y: Math.round(y),
        neighbors: [],
        wrap: !!isWrap
      });

      const edgeWrap = !!isWrap && Math.abs(NODES[prevId].x - x) > MAP_W * 0.5;
      NODES[prevId].neighbors.push(nid);
      NODES[nid].neighbors.push(prevId);
      EDGES.push({ from: prevId, to: nid, wrap: edgeWrap });
      prevId = nid;
    }

    const lastWrap = !!isWrap && Math.abs(NODES[prevId].x - b.x) > MAP_W * 0.5;
    NODES[prevId].neighbors.push(toId);
    NODES[toId].neighbors.push(prevId);
    EDGES.push({ from: prevId, to: toId, wrap: lastWrap });
  }

  // BFS to find all reachable nodes in exactly `steps` moves without immediately reversing on a single step
  // Returns Map<targetNodeId, pathArray[]> (path includes startNode at [0] and target at [steps])
  function findReachablePaths(startId, steps) {
    const results = new Map();
    const queue = [{ id: startId, prev: null, path: [startId] }];

    while (queue.length > 0) {
      const cur = queue.shift();
      const depth = cur.path.length - 1;
      if (depth === steps) {
        if (!results.has(cur.id)) {
          results.set(cur.id, cur.path);
        }
        continue;
      }
      const node = NODES[cur.id];
      if (!node) continue;
      for (const nextId of node.neighbors) {
        // Avoid immediate U-turn unless dead-end
        if (nextId === cur.prev && node.neighbors.length > 1) continue;
        // Avoid revisiting same node within same roll to keep choices clean
        if (cur.path.includes(nextId)) continue;
        queue.push({ id: nextId, prev: cur.id, path: [...cur.path, nextId] });
      }
    }

    // Fallback if all paths were blocked by no-revisit rule
    if (results.size === 0) {
      const q2 = [{ id: startId, path: [startId] }];
      while (q2.length > 0) {
        const cur = q2.shift();
        if (cur.path.length - 1 === steps) {
          if (!results.has(cur.id)) results.set(cur.id, cur.path);
          continue;
        }
        for (const nextId of (NODES[cur.id]?.neighbors || [])) {
          q2.push({ id: nextId, path: [...cur.path, nextId] });
        }
      }
    }
    return results;
  }

  // Distance between two cities (for souvenir trade profit bonus!)
  function cityDistance(cityIdA, cityIdB) {
    const a = NODES[cityIdA];
    const b = NODES[cityIdB];
    if (!a || !b) return 0;
    const dx = Math.min(Math.abs(a.x - b.x), MAP_W - Math.abs(a.x - b.x));
    const dy = Math.abs(a.y - b.y);
    return Math.hypot(dx, dy);
  }

  function getSouvenirSellPrice(originCityId, currentCityId) {
    const origin = NODES[originCityId];
    if (!origin || !origin.souvenir) return 1000;
    if (originCityId === currentCityId) return Math.round(origin.souvenir.price * 0.8);
    const dist = cityDistance(originCityId, currentCityId);
    // Multiplier from 1.2x (nearby) up to 2.6x (opposite side of world!)
    const mult = Math.min(2.6, Math.max(1.2, 1.15 + (dist / 1000) * 1.35));
    const regionBonus = origin.region !== NODES[currentCityId]?.region ? 1.2 : 1.0;
    return Math.round((origin.souvenir.price * mult * regionBonus) / 100) * 100;
  }

  return {
    MAP_W,
    MAP_H,
    CITIES,
    NODES,
    NODE_LIST,
    EDGES,
    findReachablePaths,
    cityDistance,
    getSouvenirSellPrice
  };
})();
