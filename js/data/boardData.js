// World Collection - Expanded Momotetsu-Style World Board (48 Major Cities + ~380-420 Total Spaces!)
window.WC_BOARD = (() => {
  const GEO = window.WC_GEO;
  const MAP_W = GEO.MAP_W;
  const MAP_H = GEO.MAP_H;

  // 48 Major World Cities positioned by real-world (lon, lat)!
  const RAW_CITIES = [
    // ASIA (12)
    { id: 'city_tokyo',      name: '東京',           countryId: 'JP', region: 'asia', lon: 139.7, lat: 35.7,  souvenir: { name: 'まっちゃスイーツ', icon: '🍵', price: 1200 } },
    { id: 'city_seoul',      name: 'ソウル',         countryId: 'KR', region: 'asia', lon: 127.0, lat: 37.5,  souvenir: { name: '韓国のりセット',   icon: '🍙', price: 1100 } },
    { id: 'city_beijing',    name: '北京',           countryId: 'CN', region: 'asia', lon: 116.4, lat: 39.9,  souvenir: { name: 'パンダぬいぐるみ', icon: '🐼', price: 1400 } },
    { id: 'city_shanghai',   name: '上海',           countryId: 'CN', region: 'asia', lon: 121.5, lat: 31.2,  souvenir: { name: '小籠包セット',     icon: '🥟', price: 1300 } },
    { id: 'city_manila',     name: 'マニラ',         countryId: 'PH', region: 'asia', lon: 121.0, lat: 14.6,  souvenir: { name: 'ドライマンゴー',   icon: '🥭', price: 1000 } },
    { id: 'city_bangkok',    name: 'バンコク',       countryId: 'TH', region: 'asia', lon: 100.5, lat: 13.7,  souvenir: { name: 'タイシルク',       icon: '🧣', price: 1200 } },
    { id: 'city_singapore',  name: 'シンガポール',   countryId: 'SG', region: 'asia', lon: 103.8, lat: 1.3,   souvenir: { name: 'マーライオン像',   icon: '🦁', price: 1600 } },
    { id: 'city_jakarta',    name: 'ジャカルタ',     countryId: 'ID', region: 'asia', lon: 106.8, lat: -6.2,  souvenir: { name: 'バティック布',     icon: '🎨', price: 1300 } },
    { id: 'city_delhi',      name: 'ニューデリー',   countryId: 'IN', region: 'asia', lon: 77.2,  lat: 28.6,  souvenir: { name: 'スパイスセット',   icon: '🍛', price: 1100 } },
    { id: 'city_mumbai',     name: 'ムンバイ',       countryId: 'IN', region: 'asia', lon: 72.9,  lat: 19.1,  souvenir: { name: 'チャイ紅茶缶',     icon: '🫖', price: 1200 } },
    { id: 'city_almaty',     name: 'アスタナ',       countryId: 'KZ', region: 'asia', lon: 71.4,  lat: 51.1,  souvenir: { name: 'りんごジャム',     icon: '🍎', price: 1300 } },
    { id: 'city_dubai',      name: 'ドバイ',         countryId: 'AE', region: 'asia', lon: 55.3,  lat: 25.2,  souvenir: { name: '金のランプ',       icon: '🪔', price: 2200 } },

    // EUROPE (11)
    { id: 'city_istanbul',   name: 'イスタンブール', countryId: 'TR', region: 'asia',   lon: 29.0,  lat: 41.0,  souvenir: { name: 'トルコランプ',     icon: '🏮', price: 1500 } },
    { id: 'city_moscow',     name: 'モスクワ',       countryId: 'RU', region: 'europe', lon: 37.6,  lat: 55.7,  souvenir: { name: 'マトリョーシカ',   icon: '🪆', price: 1500 } },
    { id: 'city_helsinki',   name: 'ヘルシンキ',     countryId: 'FI', region: 'europe', lon: 24.9,  lat: 60.2,  souvenir: { name: 'ムーミングッズ',   icon: '❄️', price: 1600 } },
    { id: 'city_stockholm',  name: 'ストックホルム', countryId: 'SE', region: 'europe', lon: 18.1,  lat: 59.3,  souvenir: { name: '北欧ニット帽',     icon: '🧶', price: 1600 } },
    { id: 'city_berlin',     name: 'ベルリン',       countryId: 'DE', region: 'europe', lon: 13.4,  lat: 52.5,  souvenir: { name: 'テディベア',       icon: '🧸', price: 1700 } },
    { id: 'city_london',     name: 'ロンドン',       countryId: 'GB', region: 'europe', lon: -0.1,  lat: 51.5,  souvenir: { name: 'ロイヤル紅茶',     icon: '🫖', price: 1500 } },
    { id: 'city_paris',      name: 'パリ',           countryId: 'FR', region: 'europe', lon: 2.3,   lat: 48.8,  souvenir: { name: 'クロワッサン箱',   icon: '🥐', price: 1400 } },
    { id: 'city_madrid',     name: 'マドリード',     countryId: 'ES', region: 'europe', lon: -3.7,  lat: 40.4,  souvenir: { name: 'オリーブオイル',   icon: '🫒', price: 1400 } },
    { id: 'city_rome',       name: 'ローマ',         countryId: 'IT', region: 'europe', lon: 12.5,  lat: 41.9,  souvenir: { name: 'ジェラート券',     icon: '🍨', price: 1300 } },
    { id: 'city_athens',     name: 'アテネ',         countryId: 'GR', region: 'europe', lon: 23.7,  lat: 38.0,  souvenir: { name: 'ギリシャはちみつ', icon: '🍯', price: 1400 } },
    { id: 'city_reykjavik',  name: 'レイキャビク',   countryId: 'IS', region: 'europe', lon: -21.9, lat: 64.1,  souvenir: { name: 'オーロラ写真集',   icon: '🌌', price: 1900 } },

    // AFRICA (7)
    { id: 'city_cairo',      name: 'カイロ',         countryId: 'EG', region: 'africa', lon: 31.2,  lat: 30.0,  souvenir: { name: 'ピラミッド模型',   icon: '🔺', price: 1500 } },
    { id: 'city_casablanca', name: 'カサブランカ',   countryId: 'MA', region: 'africa', lon: -7.6,  lat: 33.6,  souvenir: { name: 'モロッコ雑貨',     icon: '🏺', price: 1300 } },
    { id: 'city_dakar',      name: 'ダカール',       countryId: 'SN', region: 'africa', lon: -17.4, lat: 14.7,  souvenir: { name: 'バオバブの実',     icon: '🌳', price: 1200 } },
    { id: 'city_lagos',      name: 'ラゴス',         countryId: 'NG', region: 'africa', lon: 3.4,   lat: 6.5,   souvenir: { name: 'カラフル織物',     icon: '🪘', price: 1300 } },
    { id: 'city_nairobi',    name: 'ナイロビ',       countryId: 'KE', region: 'africa', lon: 36.8,  lat: -1.3,  souvenir: { name: 'サファリ木彫り',   icon: '🦒', price: 1400 } },
    { id: 'city_capetown',   name: 'ケープタウン',   countryId: 'ZA', region: 'africa', lon: 18.4,  lat: -33.9, souvenir: { name: 'ルイボスティー',   icon: '💎', price: 1800 } },
    { id: 'city_madagascar', name: 'アンタナナリボ', countryId: 'MG', region: 'africa', lon: 47.5,  lat: -18.9, souvenir: { name: 'バニラビーンズ',   icon: '🍦', price: 1600 } },

    // NORTH AMERICA (9)
    { id: 'city_anchorage',  name: 'アンカレッジ',   countryId: 'US', region: 'north_america', lon: -149.9, lat: 61.2, souvenir: { name: 'サーモンジャーキー', icon: '🐟', price: 1500 } },
    { id: 'city_vancouver',  name: 'バンクーバー',   countryId: 'CA', region: 'north_america', lon: -123.1, lat: 49.3, souvenir: { name: 'メープルクッキー',   icon: '🍁', price: 1400 } },
    { id: 'city_toronto',    name: 'トロント',       countryId: 'CA', region: 'north_america', lon: -79.4,  lat: 43.7, souvenir: { name: 'メープルシロップ',   icon: '🥞', price: 1500 } },
    { id: 'city_chicago',    name: 'シカゴ',         countryId: 'US', region: 'north_america', lon: -87.6,  lat: 41.9, souvenir: { name: 'ポップコーン缶',     icon: '🍿', price: 1300 } },
    { id: 'city_ny',         name: 'ニューヨーク',   countryId: 'US', region: 'north_america', lon: -74.0,  lat: 40.7, souvenir: { name: '自由の女神像',       icon: '🗽', price: 1800 } },
    { id: 'city_miami',      name: 'マイアミ',       countryId: 'US', region: 'north_america', lon: -80.2,  lat: 25.8, souvenir: { name: 'オレンジジュース',   icon: '🍊', price: 1300 } },
    { id: 'city_la',         name: 'ロサンゼルス',   countryId: 'US', region: 'north_america', lon: -118.2, lat: 34.0, souvenir: { name: '映画スターグッズ',   icon: '🎬', price: 1700 } },
    { id: 'city_mexico',     name: 'メキシコシティ', countryId: 'MX', region: 'north_america', lon: -99.1,  lat: 19.4, souvenir: { name: 'カラフルタコス',     icon: '🌮', price: 1200 } },
    { id: 'city_panama',     name: 'パナマシティ',   countryId: 'PA', region: 'north_america', lon: -79.5,  lat: 9.0,  souvenir: { name: 'ゲイシャコーヒー',   icon: '☕', price: 1600 } },

    // SOUTH AMERICA (5)
    { id: 'city_bogota',     name: 'ボゴタ',         countryId: 'CO', region: 'south_america', lon: -74.1,  lat: 4.6,   souvenir: { name: 'エメラルド鉱石',   icon: '💚', price: 1700 } },
    { id: 'city_lima',       name: 'リマ',           countryId: 'PE', region: 'south_america', lon: -77.0,  lat: -12.0, souvenir: { name: 'アルパカマフラー', icon: '🦙', price: 1600 } },
    { id: 'city_santiago',   name: 'サンティアゴ',   countryId: 'CL', region: 'south_america', lon: -70.6,  lat: -33.4, souvenir: { name: 'モアイミニ像',     icon: '🗿', price: 1500 } },
    { id: 'city_buenos',     name: 'ブエノスアイレス',countryId: 'AR',region: 'south_america', lon: -58.4,  lat: -34.6, souvenir: { name: '恐竜レプリカ',     icon: '🦕', price: 1700 } },
    { id: 'city_rio',        name: 'リオ',           countryId: 'BR', region: 'south_america', lon: -43.2,  lat: -22.9, souvenir: { name: 'ブラジルコーヒー', icon: '☕', price: 1400 } },

    // OCEANIA (4)
    { id: 'city_perth',      name: 'パース',         countryId: 'AU', region: 'oceania', lon: 115.9, lat: -31.9, souvenir: { name: 'クオッカ写真集',   icon: '🦘', price: 1400 } },
    { id: 'city_sydney',     name: 'シドニー',       countryId: 'AU', region: 'oceania', lon: 151.2, lat: -33.9, souvenir: { name: 'コアラぬいぐるみ', icon: '🐨', price: 1500 } },
    { id: 'city_auckland',   name: 'オークランド',   countryId: 'NZ', region: 'oceania', lon: 174.8, lat: -36.8, souvenir: { name: 'キウイジャム',     icon: '🥝', price: 1400 } },
    { id: 'city_honolulu',   name: 'ホノルル(南洋)', countryId: 'FJ', region: 'oceania', lon: -157.8,lat: 21.3,  souvenir: { name: '南国レイ飾り',     icon: '🌺', price: 1300 } }
  ];

  const CITIES = RAW_CITIES.map(c => {
    const [x, y] = GEO.project(c.lon, c.lat);
    return { ...c, x, y };
  });

  // Helper to generate varied Momotetsu-style sequences of blue/yellow/red spaces
  function seq(n, seed) {
    const pattern = ['blue', 'yellow', 'blue', 'red', 'yellow', 'blue', 'yellow', 'red'];
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(pattern[(i + seed) % pattern.length]);
    }
    return out;
  }

  // Rich global flight network (~72 routes, ~360 intermediate nodes + 48 cities = ~408 total spaces!)
  const ROUTES = [
    // East & SE Asia
    ['city_tokyo', 'city_seoul',        seq(3, 0)],
    ['city_seoul', 'city_beijing',      seq(3, 1)],
    ['city_beijing', 'city_shanghai',   seq(3, 2)],
    ['city_tokyo', 'city_shanghai',     seq(4, 1)],
    ['city_shanghai', 'city_manila',    seq(4, 0)],
    ['city_tokyo', 'city_manila',       seq(6, 2)],
    ['city_shanghai', 'city_bangkok',   seq(5, 3)],
    ['city_manila', 'city_singapore',   seq(5, 1)],
    ['city_bangkok', 'city_singapore',  seq(3, 0)],
    ['city_singapore', 'city_jakarta',  seq(3, 2)],
    ['city_bangkok', 'city_delhi',      seq(5, 1)],
    ['city_delhi', 'city_mumbai',       seq(3, 0)],
    ['city_mumbai', 'city_singapore',   seq(6, 3)],
    ['city_beijing', 'city_almaty',     seq(7, 0)],
    ['city_delhi', 'city_almaty',       seq(5, 2)],
    ['city_delhi', 'city_dubai',        seq(5, 1)],
    ['city_mumbai', 'city_dubai',       seq(5, 0)],

    // Asia <-> Europe
    ['city_almaty', 'city_moscow',      seq(6, 1)],
    ['city_dubai', 'city_istanbul',     seq(5, 2)],
    ['city_istanbul', 'city_moscow',    seq(5, 0)],
    ['city_istanbul', 'city_athens',    seq(3, 1)],
    ['city_istanbul', 'city_cairo',     seq(4, 2)],

    // Europe dense network
    ['city_moscow', 'city_helsinki',    seq(3, 0)],
    ['city_helsinki', 'city_stockholm', seq(2, 1)],
    ['city_stockholm', 'city_berlin',   seq(3, 2)],
    ['city_moscow', 'city_berlin',      seq(5, 3)],
    ['city_berlin', 'city_paris',       seq(3, 0)],
    ['city_berlin', 'city_rome',        seq(4, 1)],
    ['city_stockholm', 'city_london',   seq(4, 0)],
    ['city_london', 'city_paris',       seq(2, 1)],
    ['city_paris', 'city_madrid',       seq(3, 2)],
    ['city_paris', 'city_rome',         seq(3, 0)],
    ['city_madrid', 'city_rome',        seq(4, 1)],
    ['city_rome', 'city_athens',        seq(3, 2)],
    ['city_london', 'city_reykjavik',   seq(5, 0)],
    ['city_stockholm', 'city_reykjavik',seq(5, 2)],

    // Europe <-> Africa
    ['city_madrid', 'city_casablanca',  seq(3, 0)],
    ['city_rome', 'city_cairo',         seq(5, 1)],
    ['city_athens', 'city_cairo',       seq(4, 0)],
    ['city_dubai', 'city_cairo',        seq(5, 2)],

    // Africa network
    ['city_casablanca', 'city_cairo',   seq(7, 1)],
    ['city_casablanca', 'city_dakar',   seq(5, 0)],
    ['city_dakar', 'city_lagos',        seq(5, 2)],
    ['city_casablanca', 'city_lagos',   seq(6, 3)],
    ['city_cairo', 'city_nairobi',      seq(7, 0)],
    ['city_lagos', 'city_nairobi',      seq(7, 1)],
    ['city_dubai', 'city_nairobi',      seq(7, 2)],
    ['city_nairobi', 'city_madagascar', seq(5, 0)],
    ['city_nairobi', 'city_capetown',   seq(7, 1)],
    ['city_lagos', 'city_capetown',     seq(8, 2)],
    ['city_madagascar', 'city_capetown',seq(6, 3)],

    // Trans-Atlantic crossings
    ['city_reykjavik', 'city_toronto',  seq(7, 1)],
    ['city_london', 'city_ny',          seq(8, 0)],
    ['city_madrid', 'city_miami',       seq(8, 2)],
    ['city_dakar', 'city_rio',          seq(8, 1)],

    // North America network
    ['city_anchorage', 'city_vancouver',seq(5, 0)],
    ['city_vancouver', 'city_chicago',  seq(6, 1)],
    ['city_vancouver', 'city_la',       seq(4, 2)],
    ['city_chicago', 'city_toronto',    seq(3, 0)],
    ['city_toronto', 'city_ny',         seq(2, 1)],
    ['city_chicago', 'city_ny',         seq(3, 2)],
    ['city_chicago', 'city_la',         seq(6, 0)],
    ['city_ny', 'city_miami',           seq(4, 1)],
    ['city_la', 'city_mexico',          seq(5, 0)],
    ['city_miami', 'city_mexico',       seq(5, 2)],
    ['city_miami', 'city_panama',       seq(5, 1)],
    ['city_mexico', 'city_panama',      seq(5, 0)],

    // South America network
    ['city_panama', 'city_bogota',      seq(3, 1)],
    ['city_bogota', 'city_lima',        seq(4, 0)],
    ['city_bogota', 'city_rio',         seq(8, 2)],
    ['city_lima', 'city_santiago',      seq(5, 1)],
    ['city_lima', 'city_rio',           seq(7, 0)],
    ['city_santiago', 'city_buenos',    seq(4, 2)],
    ['city_buenos', 'city_rio',         seq(5, 0)],

    // Oceania & Indian Ocean
    ['city_jakarta', 'city_perth',      seq(6, 1)],
    ['city_singapore', 'city_perth',    seq(7, 0)],
    ['city_jakarta', 'city_sydney',     seq(8, 2)],
    ['city_perth', 'city_sydney',       seq(6, 0)],
    ['city_sydney', 'city_auckland',    seq(5, 1)],
    ['city_manila', 'city_sydney',      seq(8, 2)],
    ['city_madagascar', 'city_perth',   seq(9, 1)],

    // Pacific crossings (wrap around 180° date line!)
    ['city_tokyo', 'city_anchorage',    seq(7, 0), true],
    ['city_tokyo', 'city_honolulu',     seq(7, 1), true],
    ['city_honolulu', 'city_la',        seq(6, 2), false],
    ['city_honolulu', 'city_anchorage', seq(6, 0), false],
    ['city_auckland', 'city_honolulu',  seq(8, 1), true]
  ];

  const NODES = {};
  const NODE_LIST = [];
  const EDGES = [];

  function addNode(node) {
    NODES[node.id] = node;
    NODE_LIST.push(node);
    return node;
  }

  for (const c of CITIES) {
    addNode({ ...c, type: 'city', neighbors: [] });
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
        // Wrap eastward across right edge (MAP_W) to left edge (0)
        const rightA = a.x > b.x ? a : b;
        const leftB  = a.x > b.x ? b : a;
        const forward = (a === rightA);
        const u = forward ? t : (1 - t);
        const dRight = MAP_W - rightA.x;
        const totalD = dRight + leftB.x;
        const dist = totalD * u;
        x = dist < dRight ? rightA.x + dist : dist - dRight;
        y = rightA.y + (leftB.y - rightA.y) * u;
      } else {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const curve = 0.05;
        const cx = mx - dy * curve;
        const cy = my + dx * curve;
        const u = 1 - t;
        x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
        y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
      }

      const nid = `node_${stepCounter++}`;
      const region = t < 0.5 ? a.region : b.region;
      addNode({
        id: nid,
        type: types[i],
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

  function findReachablePaths(startId, steps) {
    const results = new Map();
    const queue = [{ id: startId, prev: null, path: [startId] }];

    while (queue.length > 0) {
      const cur = queue.shift();
      const depth = cur.path.length - 1;
      if (depth === steps) {
        if (!results.has(cur.id)) results.set(cur.id, cur.path);
        continue;
      }
      const node = NODES[cur.id];
      if (!node) continue;
      for (const nextId of node.neighbors) {
        if (nextId === cur.prev && node.neighbors.length > 1) continue;
        if (cur.path.includes(nextId)) continue;
        queue.push({ id: nextId, prev: cur.id, path: [...cur.path, nextId] });
      }
    }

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
    const mult = Math.min(2.8, Math.max(1.2, 1.15 + (dist / 1400) * 1.45));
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
