// World Collection - Momotetsu-Style Orthogonal Grid World Map (Up/Down/Left/Right Straight Tracks!)
// Every node sits on a clean 60x60 grid (gx: 0..59, gy: 0..30) aligned to real world coastlines.
window.WC_BOARD = (() => {
  const GEO = window.WC_GEO;
  const MAP_W = GEO.MAP_W; // 3600
  const MAP_H = GEO.MAP_H; // 1900
  const CELL = 60;
  const COLS = 60;

  function gridToXY(gx, gy) {
    return [gx * CELL + CELL / 2, gy * CELL + CELL / 2];
  }

  // 52 Major World Cities placed on exact orthogonal grid cells matching real continents!
  const RAW_CITIES = [
    // ASIA (14)
    { id: 'city_tokyo',      name: '東京',           countryId: 'JP', region: 'asia', gx: 53, gy: 10, souvenir: { name: 'まっちゃスイーツ', icon: '🍵', price: 1200 } },
    { id: 'city_seoul',      name: 'ソウル',         countryId: 'KR', region: 'asia', gx: 51, gy: 10, souvenir: { name: '韓国のりセット',   icon: '🍙', price: 1100 } },
    { id: 'city_beijing',    name: '北京',           countryId: 'CN', region: 'asia', gx: 49, gy: 9,  souvenir: { name: 'パンダぬいぐるみ', icon: '🐼', price: 1400 } },
    { id: 'city_shanghai',   name: '上海',           countryId: 'CN', region: 'asia', gx: 50, gy: 12, souvenir: { name: '小籠包セット',     icon: '🥟', price: 1300 } },
    { id: 'city_ulaanbaatar',name: 'ウランバートル', countryId: 'MN', region: 'asia', gx: 47, gy: 7,  souvenir: { name: 'カシミヤ手袋',     icon: '🧤', price: 1400 } },
    { id: 'city_manila',     name: 'マニラ',         countryId: 'PH', region: 'asia', gx: 50, gy: 15, souvenir: { name: 'ドライマンゴー',   icon: '🥭', price: 1000 } },
    { id: 'city_bangkok',    name: 'バンコク',       countryId: 'TH', region: 'asia', gx: 46, gy: 15, souvenir: { name: 'タイシルク',       icon: '🧣', price: 1200 } },
    { id: 'city_singapore',  name: 'シンガポール',   countryId: 'SG', region: 'asia', gx: 47, gy: 18, souvenir: { name: 'マーライオン像',   icon: '🦁', price: 1600 } },
    { id: 'city_jakarta',    name: 'ジャカルタ',     countryId: 'ID', region: 'asia', gx: 48, gy: 20, souvenir: { name: 'バティック布',     icon: '🎨', price: 1300 } },
    { id: 'city_delhi',      name: 'ニューデリー',   countryId: 'IN', region: 'asia', gx: 43, gy: 12, souvenir: { name: 'スパイスセット',   icon: '🍛', price: 1100 } },
    { id: 'city_mumbai',     name: 'ムンバイ',       countryId: 'IN', region: 'asia', gx: 42, gy: 15, souvenir: { name: 'チャイ紅茶缶',     icon: '🫖', price: 1200 } },
    { id: 'city_almaty',     name: 'アスタナ',       countryId: 'KZ', region: 'asia', gx: 42, gy: 7,  souvenir: { name: 'りんごジャム',     icon: '🍎', price: 1300 } },
    { id: 'city_dubai',      name: 'ドバイ',         countryId: 'AE', region: 'asia', gx: 39, gy: 12, souvenir: { name: '金のランプ',       icon: '🪔', price: 2200 } },
    { id: 'city_istanbul',   name: 'イスタンブール', countryId: 'TR', region: 'asia', gx: 35, gy: 9,  souvenir: { name: 'トルコランプ',     icon: '🏮', price: 1500 } },

    // EUROPE (10)
    { id: 'city_moscow',     name: 'モスクワ',       countryId: 'RU', region: 'europe', gx: 36, gy: 6,  souvenir: { name: 'マトリョーシカ',   icon: '🪆', price: 1500 } },
    { id: 'city_helsinki',   name: 'ヘルシンキ',     countryId: 'FI', region: 'europe', gx: 34, gy: 5,  souvenir: { name: 'ムーミングッズ',   icon: '❄️', price: 1600 } },
    { id: 'city_stockholm',  name: 'ストックホルム', countryId: 'SE', region: 'europe', gx: 32, gy: 5,  souvenir: { name: '北欧ニット帽',     icon: '🧶', price: 1600 } },
    { id: 'city_berlin',     name: 'ベルリン',       countryId: 'DE', region: 'europe', gx: 32, gy: 7,  souvenir: { name: 'テディベア',       icon: '🧸', price: 1700 } },
    { id: 'city_london',     name: 'ロンドン',       countryId: 'GB', region: 'europe', gx: 29, gy: 7,  souvenir: { name: 'ロイヤル紅茶',     icon: '🫖', price: 1500 } },
    { id: 'city_paris',      name: 'パリ',           countryId: 'FR', region: 'europe', gx: 30, gy: 8,  souvenir: { name: 'クロワッサン箱',   icon: '🥐', price: 1400 } },
    { id: 'city_madrid',     name: 'マドリード',     countryId: 'ES', region: 'europe', gx: 28, gy: 9,  souvenir: { name: 'オリーブオイル',   icon: '🫒', price: 1400 } },
    { id: 'city_rome',       name: 'ローマ',         countryId: 'IT', region: 'europe', gx: 32, gy: 9,  souvenir: { name: 'ジェラート券',     icon: '🍨', price: 1300 } },
    { id: 'city_athens',     name: 'アテネ',         countryId: 'GR', region: 'europe', gx: 34, gy: 10, souvenir: { name: 'ギリシャはちみつ', icon: '🍯', price: 1400 } },
    { id: 'city_reykjavik',  name: 'レイキャビク',   countryId: 'IS', region: 'europe', gx: 26, gy: 4,  souvenir: { name: 'オーロラ写真集',   icon: '🌌', price: 1900 } },

    // AFRICA (8)
    { id: 'city_cairo',      name: 'カイロ',         countryId: 'EG', region: 'africa', gx: 35, gy: 12, souvenir: { name: 'ピラミッド模型',   icon: '🔺', price: 1500 } },
    { id: 'city_casablanca', name: 'カサブランカ',   countryId: 'MA', region: 'africa', gx: 28, gy: 11, souvenir: { name: 'モロッコ雑貨',     icon: '🏺', price: 1300 } },
    { id: 'city_dakar',      name: 'ダカール',       countryId: 'SN', region: 'africa', gx: 27, gy: 15, souvenir: { name: 'バオバブの実',     icon: '🌳', price: 1200 } },
    { id: 'city_lagos',      name: 'ラゴス',         countryId: 'NG', region: 'africa', gx: 31, gy: 16, souvenir: { name: 'カラフル織物',     icon: '🪘', price: 1300 } },
    { id: 'city_kinshasa',   name: 'キンシャサ',     countryId: 'CD', region: 'africa', gx: 33, gy: 19, souvenir: { name: 'オカピ人形',       icon: '🦓', price: 1500 } },
    { id: 'city_nairobi',    name: 'ナイロビ',       countryId: 'KE', region: 'africa', gx: 36, gy: 18, souvenir: { name: 'サファリ木彫り',   icon: '🦒', price: 1400 } },
    { id: 'city_capetown',   name: 'ケープタウン',   countryId: 'ZA', region: 'africa', gx: 33, gy: 25, souvenir: { name: 'ルイボスティー',   icon: '💎', price: 1800 } },
    { id: 'city_madagascar', name: 'アンタナナリボ', countryId: 'MG', region: 'africa', gx: 38, gy: 22, souvenir: { name: 'バニラビーンズ',   icon: '🍦', price: 1600 } },

    // NORTH AMERICA (9)
    { id: 'city_anchorage',  name: 'アンカレッジ',   countryId: 'US', region: 'north_america', gx: 5,  gy: 5,  souvenir: { name: 'サーモンジャーキー', icon: '🐟', price: 1500 } },
    { id: 'city_vancouver',  name: 'バンクーバー',   countryId: 'CA', region: 'north_america', gx: 9,  gy: 7,  souvenir: { name: 'メープルクッキー',   icon: '🍁', price: 1400 } },
    { id: 'city_toronto',    name: 'トロント',       countryId: 'CA', region: 'north_america', gx: 17, gy: 7,  souvenir: { name: 'メープルシロップ',   icon: '🥞', price: 1500 } },
    { id: 'city_chicago',    name: 'シカゴ',         countryId: 'US', region: 'north_america', gx: 15, gy: 9,  souvenir: { name: 'ポップコーン缶',     icon: '🍿', price: 1300 } },
    { id: 'city_ny',         name: 'ニューヨーク',   countryId: 'US', region: 'north_america', gx: 18, gy: 9,  souvenir: { name: '自由の女神像',       icon: '🗽', price: 1800 } },
    { id: 'city_miami',      name: 'マイアミ',       countryId: 'US', region: 'north_america', gx: 17, gy: 12, souvenir: { name: 'オレンジジュース',   icon: '🍊', price: 1300 } },
    { id: 'city_la',         name: 'ロサンゼルス',   countryId: 'US', region: 'north_america', gx: 10, gy: 10, souvenir: { name: '映画スターグッズ',   icon: '🎬', price: 1700 } },
    { id: 'city_mexico',     name: 'メキシコシティ', countryId: 'MX', region: 'north_america', gx: 13, gy: 14, souvenir: { name: 'カラフルタコス',     icon: '🌮', price: 1200 } },
    { id: 'city_panama',     name: 'パナマシティ',   countryId: 'PA', region: 'north_america', gx: 17, gy: 16, souvenir: { name: 'ゲイシャコーヒー',   icon: '☕', price: 1600 } },

    // SOUTH AMERICA (6)
    { id: 'city_bogota',     name: 'ボゴタ',         countryId: 'CO', region: 'south_america', gx: 18, gy: 18, souvenir: { name: 'エメラルド鉱石',   icon: '💚', price: 1700 } },
    { id: 'city_manaus',     name: 'マナウス(密林)', countryId: 'BR', region: 'south_america', gx: 20, gy: 19, souvenir: { name: 'アサイーボウル',   icon: '🫐', price: 1400 } },
    { id: 'city_lima',       name: 'リマ',           countryId: 'PE', region: 'south_america', gx: 17, gy: 21, souvenir: { name: 'アルパカマフラー', icon: '🦙', price: 1600 } },
    { id: 'city_santiago',   name: 'サンティアゴ',   countryId: 'CL', region: 'south_america', gx: 18, gy: 25, souvenir: { name: 'モアイミニ像',     icon: '🗿', price: 1500 } },
    { id: 'city_buenos',     name: 'ブエノスアイレス',countryId: 'AR',region: 'south_america', gx: 21, gy: 25, souvenir: { name: '恐竜レプリカ',     icon: '🦕', price: 1700 } },
    { id: 'city_rio',        name: 'リオ',           countryId: 'BR', region: 'south_america', gx: 23, gy: 22, souvenir: { name: 'ブラジルコーヒー', icon: '☕', price: 1400 } },

    // OCEANIA (5)
    { id: 'city_perth',      name: 'パース',         countryId: 'AU', region: 'oceania', gx: 49, gy: 25, souvenir: { name: 'クオッカ写真集',   icon: '🦘', price: 1400 } },
    { id: 'city_darwin',     name: 'ダーウィン',     countryId: 'AU', region: 'oceania', gx: 52, gy: 21, souvenir: { name: 'ブーメラン',       icon: '🪃', price: 1300 } },
    { id: 'city_sydney',     name: 'シドニー',       countryId: 'AU', region: 'oceania', gx: 55, gy: 25, souvenir: { name: 'コアラぬいぐるみ', icon: '🐨', price: 1500 } },
    { id: 'city_auckland',   name: 'オークランド',   countryId: 'NZ', region: 'oceania', gx: 58, gy: 26, souvenir: { name: 'キウイジャム',     icon: '🥝', price: 1400 } },
    { id: 'city_honolulu',   name: 'ホノルル(南洋)', countryId: 'FJ', region: 'oceania', gx: 4,  gy: 13, souvenir: { name: '南国レイ飾り',     icon: '🌺', price: 1300 } }
  ];

  // Determine region of any grid cell (gx, gy) for area-biased cards
  function guessRegion(gx, gy) {
    if (gx <= 24) {
      if (gx <= 6 && gy >= 12) return 'oceania';
      return gy <= 16 ? 'north_america' : 'south_america';
    }
    if (gx >= 47 && gy >= 21) return 'oceania';
    if (gx <= 38 && gy <= 10) return 'europe';
    if (gx <= 39 && gy >= 11) return 'africa';
    return 'asia';
  }

  // Deterministic space type pattern (balanced Blue / Yellow / Red like Momotetsu!)
  function pickSpaceType(gx, gy) {
    const h = (gx * 7 + gy * 13) % 9;
    if (h === 0 || h === 3 || h === 6) return 'blue';
    if (h === 1 || h === 4 || h === 7) return 'yellow';
    if (h === 2 || h === 5) return 'red';
    return 'yellow';
  }

  const NODES = {};
  const NODE_LIST = [];
  const EDGES = [];
  const EDGE_KEYS = new Set();
  const CELL_MAP = new Map(); // "gx,gy" -> node

  const CITIES = [];

  // Register all 52 cities first
  for (const c of RAW_CITIES) {
    const [x, y] = gridToXY(c.gx, c.gy);
    const node = { ...c, x, y, type: 'city', neighbors: [] };
    NODES[node.id] = node;
    NODE_LIST.push(node);
    CITIES.push(node);
    CELL_MAP.set(`${c.gx},${c.gy}`, node);
  }

  let stepCounter = 1;
  function getOrCreateCell(gx, gy) {
    const key = `${gx},${gy}`;
    if (CELL_MAP.has(key)) return CELL_MAP.get(key);
    const [x, y] = gridToXY(gx, gy);
    const nid = `g_${gx}_${gy}_${stepCounter++}`;
    const node = {
      id: nid,
      type: pickSpaceType(gx, gy),
      region: guessRegion(gx, gy),
      gx, gy, x, y,
      neighbors: []
    };
    NODES[nid] = node;
    NODE_LIST.push(node);
    CELL_MAP.set(key, node);
    return node;
  }

  function connectNodes(a, b, wrap = false) {
    if (a.id === b.id) return;
    const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    if (EDGE_KEYS.has(key)) return;
    EDGE_KEYS.add(key);
    a.neighbors.push(b.id);
    b.neighbors.push(a.id);
    EDGES.push({ from: a.id, to: b.id, wrap });
  }

  // Build straight horizontal or vertical Momotetsu track segments!
  // waypoints: [[gx, gy], [gx2, gy2], ...] where each consecutive pair shares gx OR gy (strictly orthogonal!)
  function addTrack(waypoints) {
    for (let i = 0; i < waypoints.length - 1; i++) {
      let [x1, y1] = waypoints[i];
      let [x2, y2] = waypoints[i + 1];
      let cur = getOrCreateCell(x1, y1);
      // Move horizontally first, then vertically (always 90-degree turns!)
      while (x1 !== x2) {
        x1 += x2 > x1 ? 1 : -1;
        const nxt = getOrCreateCell(x1, y1);
        connectNodes(cur, nxt, false);
        cur = nxt;
      }
      while (y1 !== y2) {
        y1 += y2 > y1 ? 1 : -1;
        const nxt = getOrCreateCell(x1, y1);
        connectNodes(cur, nxt, false);
        cur = nxt;
      }
    }
  }

  // Horizontal Pacific wrap track at fixed row gy: from rightGx -> 59 -> (wrap) -> 0 -> leftGx
  function addPacificWrapTrack(gy, rightGx, leftGx) {
    addTrack([[rightGx, gy], [COLS - 1, gy]]);
    addTrack([[0, gy], [leftGx, gy]]);
    connectNodes(getOrCreateCell(COLS - 1, gy), getOrCreateCell(0, gy), true);
  }

  // ==================== ORTHOGONAL MOMOTETSU WORLD GRID TRACKS ====================

  // --- NORTH AMERICA (Dense grid across Canada, USA, Mexico, Central America) ---
  addTrack([[5, 5], [9, 5], [9, 7]]);                     // Anchorage -> Vancouver
  addTrack([[9, 7], [17, 7]]);                            // Trans-Canada (Vancouver -> Toronto)
  addTrack([[9, 7], [9, 10], [10, 10]]);                  // West Coast (Vancouver -> LA)
  addTrack([[10, 10], [15, 10], [15, 9], [18, 9]]);       // US Central (LA -> Chicago -> NY)
  addTrack([[15, 7], [15, 9], [15, 12], [17, 12]]);       // Midwest North-South -> Miami
  addTrack([[17, 7], [18, 7], [18, 9], [18, 12], [17, 12]]); // East Coast (Toronto -> NY -> Miami)
  addTrack([[10, 10], [10, 14], [13, 14], [17, 14], [17, 12]]); // Southwest -> Mexico -> Gulf -> Miami
  addTrack([[13, 10], [13, 14]]);                         // Central Plains -> Mexico
  addTrack([[13, 14], [13, 16], [17, 16], [17, 14]]);     // Mexico -> Panama Loop

  // --- SOUTH AMERICA (Andes West, Amazon Center, Atlantic East!) ---
  addTrack([[17, 16], [17, 18], [18, 18]]);               // Panama -> Bogota
  addTrack([[18, 18], [20, 18], [20, 19], [23, 19], [23, 22]]); // Bogota -> Amazon(Manaus) -> Rio
  addTrack([[17, 18], [17, 21], [17, 25], [18, 25]]);     // Pacific Coast (Bogota -> Lima -> Santiago)
  addTrack([[17, 21], [20, 21], [20, 19]]);               // Lima -> Amazon(Manaus)
  addTrack([[20, 21], [23, 21], [23, 22]]);               // Brazil Interior -> Rio
  addTrack([[18, 25], [21, 25], [23, 25], [23, 22]]);     // Southern Cone (Santiago -> Buenos Aires -> Rio)
  addTrack([[20, 21], [20, 25]]);                         // South America Central Vertical

  // --- TRANS-ATLANTIC HORIZONTAL SKYWAYS ---
  addTrack([[17, 7], [17, 4], [26, 4]]);                  // North Atlantic (Toronto -> Reykjavik)
  addTrack([[18, 9], [28, 9]]);                           // Mid Atlantic (NY -> Madrid)
  addTrack([[17, 12], [24, 12], [24, 15], [27, 15]]);     // Caribbean -> West Africa (Miami -> Dakar)
  addTrack([[23, 22], [27, 22], [27, 15]]);               // South Atlantic (Rio -> Dakar)

  // --- EUROPE (Rich crisscross grid across UK, France, Iberia, Germany, Italy, Nordics, Russia!) ---
  addTrack([[26, 4], [26, 5], [32, 5], [34, 5], [36, 5], [36, 6]]); // Reykjavik -> Stockholm -> Helsinki -> Moscow
  addTrack([[29, 5], [29, 7], [32, 7], [36, 7], [36, 6]]); // Northern Europe (London -> Berlin -> Moscow)
  addTrack([[29, 7], [29, 8], [30, 8], [32, 8], [32, 7]]); // Western Europe (London -> Paris -> Berlin)
  addTrack([[28, 9], [30, 9], [30, 8]]);                  // Madrid -> Paris
  addTrack([[28, 9], [32, 9], [34, 9], [35, 9]]);         // Southern Europe (Madrid -> Rome -> Istanbul)
  addTrack([[32, 7], [32, 9]]);                           // Alps North-South (Berlin -> Rome)
  addTrack([[34, 5], [34, 9], [34, 10], [35, 10], [35, 9]]); // Eastern Europe (Helsinki -> Athens -> Istanbul)
  addTrack([[36, 6], [36, 9], [35, 9]]);                  // Moscow -> Istanbul

  // --- AFRICA (North, West, Sahara, Central, East, South, Madagascar!) ---
  addTrack([[28, 9], [28, 11], [35, 11], [35, 12]]);      // Gibraltar -> Casablanca -> Cairo
  addTrack([[32, 9], [32, 11]]);                          // Rome -> North Africa
  addTrack([[34, 10], [34, 12], [35, 12]]);               // Athens -> Cairo
  addTrack([[28, 11], [27, 11], [27, 15], [27, 16], [31, 16]]); // West Africa (Casablanca -> Dakar -> Lagos)
  addTrack([[31, 11], [31, 16]]);                         // Trans-Sahara Vertical (North Africa -> Lagos)
  addTrack([[31, 16], [36, 16], [36, 18]]);               // Sahel / Central Africa (Lagos -> Nairobi)
  addTrack([[35, 12], [36, 12], [36, 16]]);               // Nile Corridor (Cairo -> East Africa)
  addTrack([[31, 16], [31, 19], [33, 19], [36, 19], [36, 18]]); // Congo Basin (Lagos -> Kinshasa -> Nairobi)
  addTrack([[33, 19], [33, 25]]);                         // Central-South Vertical (Kinshasa -> Cape Town)
  addTrack([[36, 18], [36, 25], [33, 25]]);               // East-South Africa (Nairobi -> Cape Town)
  addTrack([[36, 22], [38, 22], [38, 25], [36, 25]]);     // Madagascar Loop

  // --- ASIA (Siberia, Central Asia, Middle East, India, China, Korea, Japan, SE Asia!) ---
  addTrack([[36, 6], [42, 6], [42, 7], [47, 7], [49, 7], [49, 9]]); // Trans-Siberian (Moscow -> Astana -> Ulaanbaatar -> Beijing)
  addTrack([[35, 9], [39, 9], [39, 12], [35, 12]]);       // Middle East Loop (Istanbul -> Dubai -> Cairo)
  addTrack([[39, 12], [43, 12], [46, 12], [50, 12]]);     // Silk Road South (Dubai -> Delhi -> Shanghai)
  addTrack([[42, 7], [42, 12], [42, 15]]);                // Central Asia -> India (Astana -> Delhi -> Mumbai)
  addTrack([[39, 12], [39, 15], [42, 15], [46, 15], [50, 15]]); // Arabian Sea -> Mumbai -> Bangkok -> Manila
  addTrack([[46, 12], [46, 15]]);                         // China -> Bangkok
  addTrack([[49, 9], [51, 9], [51, 10], [53, 10]]);       // East Asia (Beijing -> Seoul -> Tokyo)
  addTrack([[49, 9], [49, 12], [50, 12], [50, 15]]);      // China Coast (Beijing -> Shanghai -> Manila)
  addTrack([[50, 12], [53, 12], [53, 10]]);               // Shanghai -> Tokyo
  addTrack([[46, 15], [46, 18], [47, 18], [47, 20], [48, 20]]); // Malay Peninsula (Bangkok -> Singapore -> Jakarta)
  addTrack([[50, 15], [50, 18], [47, 18]]);               // Manila -> Singapore
  addTrack([[50, 15], [52, 15], [52, 21]]);               // Philippines -> Australia North (Manila -> Darwin)

  // --- OCEANIA & INDIAN OCEAN ---
  addTrack([[48, 20], [48, 21], [52, 21]]);               // Indonesia -> Darwin
  addTrack([[48, 20], [48, 25], [49, 25], [55, 25]]);     // West-East Australia (Jakarta -> Perth -> Sydney)
  addTrack([[52, 21], [52, 25]]);                         // Outback Center Vertical (Darwin -> Australia Center)
  addTrack([[52, 21], [55, 21], [55, 25]]);               // Great Barrier Reef (Darwin -> Sydney)
  addTrack([[55, 25], [55, 26], [58, 26]]);               // Tasman Sea (Sydney -> Auckland)
  addTrack([[38, 22], [38, 25], [48, 25]]);               // Indian Ocean (Madagascar -> Perth)

  // --- PACIFIC HORIZONTAL WRAP SKYWAYS (East Edge <-> West Edge!) ---
  addPacificWrapTrack(5, 53, 5);                          // North Pacific (Japan/Siberia <-> Anchorage)
  addTrack([[53, 10], [53, 5]]);                          // Tokyo -> North Pacific Skyway
  addPacificWrapTrack(13, 53, 4);                         // Mid Pacific (Tokyo/Manila <-> Honolulu)
  addTrack([[53, 10], [53, 13]]);                         // Tokyo -> Mid Pacific
  addTrack([[4, 13], [4, 10], [10, 10]]);                 // Honolulu -> Los Angeles
  addTrack([[4, 13], [4, 5], [5, 5]]);                    // Honolulu -> Anchorage
  addPacificWrapTrack(26, 58, 4);                         // South Pacific (Auckland <-> Honolulu South)
  addTrack([[4, 26], [4, 13]]);                           // South Pacific -> Honolulu

  // BFS reachable paths for dice roll (respects already-walked historyPath if provided)
  function findReachablePaths(startId, steps, historyPath = null) {
    const results = new Map();
    if (steps <= 0) {
      results.set(startId, [startId]);
      return results;
    }
    const blocked = new Set(historyPath ? historyPath.slice(0, -1) : []);
    const initPrev = (historyPath && historyPath.length >= 2) ? historyPath[historyPath.length - 2] : null;
    const queue = [{ id: startId, prev: initPrev, path: [startId] }];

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
        if (blocked.has(nextId) || cur.path.includes(nextId)) continue;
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

  // Get Momotetsu-style step-by-step neighbor choices (Up/Down/Left/Right + Back step!)
  function getStepChoices(currentId, historyPath, remainingSteps) {
    const cur = NODES[currentId];
    if (!cur || remainingSteps <= 0) return [];
    const prevId = historyPath.length >= 2 ? historyPath[historyPath.length - 2] : null;
    const walked = new Set(historyPath);
    const choices = [];

    for (const nid of cur.neighbors) {
      const nxt = NODES[nid];
      if (!nxt) continue;

      let dir = 'right';
      const dx = nxt.x - cur.x;
      const dy = nxt.y - cur.y;
      if (Math.abs(dx) > MAP_W * 0.5) {
        dir = dx > 0 ? 'left' : 'right'; // Pacific wrap
      } else if (Math.abs(dx) >= Math.abs(dy)) {
        dir = dx > 0 ? 'right' : 'left';
      } else {
        dir = dy > 0 ? 'down' : 'up';
      }

      if (nid === prevId) {
        choices.push({ nodeId: nid, dir, isBack: true });
      } else if (!walked.has(nid)) {
        choices.push({ nodeId: nid, dir, isBack: false });
      }
    }
    return choices;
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
    CELL,
    CITIES,
    NODES,
    NODE_LIST,
    EDGES,
    findReachablePaths,
    getStepChoices,
    cityDistance,
    getSouvenirSellPrice
  };
})();
