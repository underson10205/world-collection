// World Collection - Items (Momotetsu-style cards), Pets, Lottery, Milestones & Avatars
window.WC_ITEMS_PETS = (() => {
  // 便利カード＆アイテム（都市のショップや黄色マス・ペットから入手）
  const ITEMS = {
    express: {
      id: 'express',
      name: '特急カード',
      icon: '🚄',
      color: '#3b82f6',
      price: 2000,
      kind: 'dice',
      diceCount: 2,
      desc: 'サイコロを2個ふって、遠くまでひとっとび！'
    },
    jet: {
      id: 'jet',
      name: 'ジェット機カード',
      icon: '✈️',
      color: '#6366f1',
      price: 4500,
      kind: 'dice',
      diceCount: 3,
      desc: 'サイコロを3個ふって、一気に世界を移動！'
    },
    supersonic: {
      id: 'supersonic',
      name: '超音速カード',
      icon: '🚀',
      color: '#a855f7',
      price: 8000,
      kind: 'dice',
      diceCount: 4,
      desc: 'サイコロを4個ふって、超スピードで大陸を横断！'
    },
    plane_warp: {
      id: 'plane_warp',
      name: 'ひこうきワープカード',
      icon: '🛫',
      color: '#0ea5e9',
      price: 6000,
      shoppable: false,
      kind: 'warp',
      desc: '世界の好きな主要都市へ、今すぐワープできる！（お店では買えないレアカード！）'
    },
    hint_glasses: {
      id: 'hint_glasses',
      name: 'ヒントめがね',
      icon: '👓',
      color: '#10b981',
      price: 1500,
      kind: 'quiz_hint',
      desc: 'クイズの選択肢を「2択」にしてくれる！（クイズ画面で使える）'
    },
    lucky_charm: {
      id: 'lucky_charm',
      name: 'おまもりカード',
      icon: '🍀',
      color: '#22c55e',
      price: 2500,
      kind: 'shield',
      desc: '赤マスに止まったとき、お金が減るのを1回だけ自動で防ぐ！'
    },
    treasure_ticket: {
      id: 'treasure_ticket',
      name: '宝箱チケット',
      icon: '🎁',
      color: '#f59e0b',
      price: 5000,
      kind: 'roulette',
      desc: 'その場でドカポン風の宝箱カードルーレットを1回まわせる！'
    }
  };

  const ITEM_LIST = Object.values(ITEMS);

  // 息子さんお気に入りのぬいぐるみペット全5種（被りなし・連れ歩き制限なし！）
  const PETS = {
    capybara: {
      id: 'capybara',
      name: 'カピバラ',
      emoji: '🦫',
      color: '#b47b4e',
      accent: '#f59e0b',
      personality: 'のんびり癒やし系',
      abilityTitle: 'コインみつけ＆おまもり',
      abilityDesc: '毎ターン確率(35%)でコインを拾ってくる！さらに赤マスの出費をすこし減らしてくれるよ。',
      triggerChance: 0.35,
      effectType: 'coin_and_guard'
    },
    orca: {
      id: 'orca',
      name: 'シャチ',
      emoji: '🐋',
      color: '#1e293b',
      accent: '#38bdf8',
      personality: '海のスピードスター',
      abilityTitle: 'サイコロ＋1ブースト',
      abilityDesc: '毎ターン確率(32%)で、そのターンのサイコロを1個増やしてくれる！',
      triggerChance: 0.32,
      effectType: 'extra_dice'
    },
    salamander: {
      id: 'salamander',
      name: 'オーサンショウウオ',
      emoji: '🦎',
      color: '#7c5338',
      accent: '#10b981',
      personality: 'ふしぎなカード探検家',
      abilityTitle: '国カードはっけん！',
      abilityDesc: '毎ターン確率(24%)で、今いる大陸の国カードを1枚見つけてきてくれる！',
      triggerChance: 0.24,
      effectType: 'find_card'
    },
    pink_dragon: {
      id: 'pink_dragon',
      name: 'ピンクドラゴン',
      emoji: '🐉',
      color: '#f472b6',
      accent: '#ec4899',
      personality: 'キラキラ魔法の相棒',
      abilityTitle: '便利カードプレゼント',
      abilityDesc: '毎ターン確率(26%)で、特急カードやヒントめがね等の便利アイテムをくれる！',
      triggerChance: 0.26,
      effectType: 'give_item'
    },
    seal: {
      id: 'seal',
      name: '白いごまアザラシ',
      emoji: '🦭',
      color: '#e2e8f0',
      accent: '#60a5fa',
      personality: 'ふわふわラッキーボーイ',
      abilityTitle: 'キラキラお小遣い',
      abilityDesc: '毎ターン確率(35%)で、キラキラのコイン(大きめ！)をプレゼントしてくれる！',
      triggerChance: 0.35,
      effectType: 'big_coin'
    }
  };

  const PET_LIST = Object.values(PETS);
  const EGG_HATCH_TURNS = 3; // タマゴ獲得後3ターンでパカッと孵化！

  // ワールドジャンボ宝くじ（1回 1,000G）
  const LOTTERY_PRICE = 1000;
  const LOTTERY_PRIZES = [
    { rank: '1等', prize: 100000, prob: 0.015, color: '#f59e0b', msg: '🎉 奇跡の大当たり！！1等 100,000G！！' },
    { rank: '2等', prize: 30000,  prob: 0.045, color: '#ec4899', msg: '✨ すごい！！2等 30,000G 獲得！！' },
    { rank: '3等', prize: 10000,  prob: 0.10,  color: '#8b5cf6', msg: '🎊 やったね！3等 10,000G 獲得！' },
    { rank: '4等', prize: 3500,   prob: 0.22,  color: '#3b82f6', msg: '🎈 おめでとう！4等 3,500G 獲得！' },
    { rank: '5等', prize: 1200,   prob: 0.32,  color: '#10b981', msg: '🍀 5等 1,200G 当選！' },
    { rank: 'はずれ', prize: 0,   prob: 0.30,  color: '#64748b', msg: '💦 ざんねん、はずれ…また挑戦しよう！' }
  ];

  // 図鑑の枚数マイルストーン（スポンサー報酬）
  const COLLECTION_MILESTONES = [
    { count: 10,  reward: 5000,  title: '世界旅行デビュー！' },
    { count: 25,  reward: 8000,  title: 'かけだしコレクター！' },
    { count: 50,  reward: 15000, title: '50カ国たっせい！' },
    { count: 75,  reward: 20000, title: '世界博士のたまご！' },
    { count: 100, reward: 30000, title: '100カ国突破の大偉業！' },
    { count: 125, reward: 35000, title: 'ワールドマスター目前！' },
    { count: 150, reward: 45000, title: '150カ国コンプ間近！' },
    { count: 175, reward: 60000, title: 'ラストスパート！あと少し！' }
  ];

  // プレイヤーキャラ（ポーランドボール）選択肢
  const AVATAR_CHOICES = [
    { id: 'JP', name: '日本ボール', color: '#ef4444' },
    { id: 'PL', name: 'ポーランドボール', color: '#dc2626' },
    { id: 'US', name: 'アメリカボール', color: '#2563eb' },
    { id: 'FR', name: 'フランスボール', color: '#3b82f6' },
    { id: 'BR', name: 'ブラジルボール', color: '#16a34a' },
    { id: 'GB', name: 'イギリスボール', color: '#1d4ed8' },
    { id: 'DE', name: 'ドイツボール', color: '#ca8a04' },
    { id: 'IT', name: 'イタリアボール', color: '#15803d' },
    { id: 'CA', name: 'カナダボール', color: '#e11d48' },
    { id: 'SE', name: 'スウェーデンボール', color: '#0284c7' },
    { id: 'AU', name: 'オーストラリアボール', color: '#0891b2' },
    { id: 'KR', name: '韓国ボール', color: '#4f46e5' }
  ];

  const PLAYER_COLORS = ['#ef4444', '#2563eb', '#16a34a', '#d97706'];

  function drawLottery() {
    const r = Math.random();
    let acc = 0;
    for (const p of LOTTERY_PRIZES) {
      acc += p.prob;
      if (r <= acc) return p;
    }
    return LOTTERY_PRIZES[LOTTERY_PRIZES.length - 1];
  }

  return {
    ITEMS,
    ITEM_LIST,
    PETS,
    PET_LIST,
    EGG_HATCH_TURNS,
    LOTTERY_PRICE,
    LOTTERY_PRIZES,
    COLLECTION_MILESTONES,
    AVATAR_CHOICES,
    PLAYER_COLORS,
    drawLottery
  };
})();
