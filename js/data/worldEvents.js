// World Collection - Global Turn Events (International Economy, Santa, Space, Co-op Quiz!)
window.WC_WORLD_EVENTS = (() => {
  const DATA = window.WC_DATA;
  const IP = window.WC_ITEMS_PETS;

  const EVENTS = [
    // === INTERNATIONAL ECONOMY (BAD) ===
    {
      id: 'hormuz_blockade',
      category: 'economy_bad',
      icon: '⛽',
      badge: '📺 ワールド経済ニュース',
      color: '#dc2626',
      bg: '#fef2f2',
      title: 'ホルムズ海峡が封鎖！原油高ショック！',
      desc: '中東のホルムズ海峡が封鎖され、飛行機の燃料費がぐーんと値上がり！全員に 1,500G の追加燃料費がかかってしまった…！',
      sound: 'news',
      apply(state) {
        for (const p of state.players) {
          p.money = Math.max(0, p.money - 1500);
        }
        return '全員の所持金が -1,500G になりました';
      }
    },
    {
      id: 'suez_canal_jam',
      category: 'economy_bad',
      icon: '🚢',
      badge: '📺 ワールド経済ニュース',
      color: '#dc2626',
      bg: '#fef2f2',
      title: 'スエズ運河で巨大船が立ち往生！',
      desc: '世界の物流ルートが大渋滞！おみやげや航空便のやりくりで、全員に 1,000G の損害が出た！',
      sound: 'news',
      apply(state) {
        for (const p of state.players) {
          p.money = Math.max(0, p.money - 1000);
        }
        return '全員の所持金が -1,000G になりました';
      }
    },
    {
      id: 'volcano_ash',
      category: 'economy_bad',
      icon: '🌋',
      badge: '📺 ワールド速報',
      color: '#ea580c',
      bg: '#fff7ed',
      title: 'アイスランドの火山が噴火！空路がう回！',
      desc: '火山灰を避けて遠回りフライト！全員 800G のう回手数料がかかったよ。',
      sound: 'news',
      apply(state) {
        for (const p of state.players) {
          p.money = Math.max(0, p.money - 800);
        }
        return '全員の所持金が -800G になりました';
      }
    },

    // === INTERNATIONAL ECONOMY (GOOD) ===
    {
      id: 'global_boom',
      category: 'economy_good',
      icon: '📈',
      badge: '📺 ワールド経済ニュース',
      color: '#16a34a',
      bg: '#f0fdf4',
      title: '世界同時好景気！株価がぐんぐん上昇！',
      desc: '世界中の経済が大盛り上がり！探検スポンサーから全員に 3,000G の特別ボーナスが配られたよ！',
      sound: 'fanfare',
      apply(state) {
        for (const p of state.players) {
          p.money += 3000;
        }
        return '全員に ＋3,000G ボーナス！！';
      }
    },
    {
      id: 'travel_campaign',
      category: 'economy_good',
      icon: '✈️',
      badge: '📺 ワールド経済ニュース',
      color: '#2563eb',
      bg: '#eff6ff',
      title: '世界観光キャンペーン開催！航空券がおトクに！',
      desc: '各国の観光局がコラボイベントを開催！全員に便利カード「🚄 特急カード」が1枚プレゼントされたよ！',
      sound: 'fanfare',
      apply(state, engine) {
        for (const p of state.players) {
          engine.giveItem(p, 'express', 1);
        }
        return '全員に「🚄 特急カード」を1枚プレゼント！';
      }
    },
    {
      id: 'cacao_harvest',
      category: 'economy_good',
      icon: '🍫',
      badge: '📺 ワールド経済ニュース',
      color: '#b45309',
      bg: '#fffbeb',
      title: 'カカオ＆コーヒーが歴史的な大豊作！',
      desc: '世界中でスイーツブームが起きて大繁盛！全員に 2,000G のお祝い金が配られたよ！',
      sound: 'coin',
      apply(state) {
        for (const p of state.players) {
          p.money += 2000;
        }
        return '全員に ＋2,000G プレゼント！';
      }
    },

    // === SANTA CLAUS EVENT ===
    {
      id: 'santa_visit',
      category: 'santa',
      icon: '🎅',
      badge: '🎄 スペシャルイベント',
      color: '#e11d48',
      bg: '#fff1f2',
      title: 'サンタさんがトナカイに乗ってやってきた！',
      desc: '「メリークリスマス！世界を旅するみんなにプレゼントじゃ！」全員にまだ持っていない国カード1枚と 1,500G をくれたよ！',
      sound: 'santa',
      apply(state, engine) {
        const lines = [];
        for (const p of state.players) {
          p.money += 1500;
          const owned = new Set(Object.keys(p.cards).filter(k => p.cards[k] > 0));
          const unowned = DATA.COUNTRIES.filter(c => !owned.has(c.id));
          const picked = unowned.length > 0 ? DATA.pickWeightedCountry(unowned) : DATA.pickWeightedCountry(DATA.COUNTRIES);
          engine.giveCountryCard(p, picked.id);
          lines.push(`🎁 ${p.name} →「${picked.name}」＋1,500G`);
        }
        return lines.join('<br>');
      }
    },

    // === SPACE EVENTS ===
    {
      id: 'space_station',
      category: 'space',
      icon: '🚀',
      badge: '🌌 宇宙スペシャルイベント',
      color: '#7c3aed',
      bg: '#f5f3ff',
      title: '国際宇宙ステーション(ISS)から通信！',
      desc: '宇宙飛行士が地球を眺めながら応援してくれたよ！全員に「🛫 ひこうきワープカード」を1枚プレゼント！',
      sound: 'space',
      apply(state, engine) {
        for (const p of state.players) {
          engine.giveItem(p, 'plane_warp', 1);
        }
        return '全員に「🛫 ひこうきワープカード」を1枚プレゼント！';
      }
    },
    {
      id: 'meteor_shower',
      category: 'space',
      icon: '☄️',
      badge: '🌌 宇宙スペシャルイベント',
      color: '#4f46e5',
      bg: '#eef2ff',
      title: 'キラキラ流星群の夜！願いごとが叶う！',
      desc: '世界中の夜空にたくさんの流れ星が降ってきたよ！全員に「🎁 宝箱チケット」1枚と 1,000G をプレゼント！',
      sound: 'space',
      apply(state, engine) {
        for (const p of state.players) {
          p.money += 1000;
          engine.giveItem(p, 'treasure_ticket', 1);
        }
        return '全員に「🎁 宝箱チケット」＆ ＋1,000G！';
      }
    },

    // === CO-OP QUIZ EVENT (Everyone works together!) ===
    {
      id: 'coop_quiz',
      category: 'coop_quiz',
      icon: '🎓',
      badge: '🤝 みんなで協力クイズ！',
      color: '#0284c7',
      bg: '#f0f9ff',
      title: '世界同時・みんなで協力クイズチャレンジ！',
      desc: 'みんなで相談して正解をえらぼう！見事正解すると、プレイヤー全員に 3,500G と「👓 ヒントめがね」がもらえるよ！',
      sound: 'news',
      isCoopQuiz: true
    }
  ];

  // Trigger probability per full round (start of turn when player 0 begins, turn >= 2)
  function rollGlobalEvent(chance = 0.42) {
    if (Math.random() > chance) return null;
    return EVENTS[Math.floor(Math.random() * EVENTS.length)];
  }

  return {
    EVENTS,
    rollGlobalEvent
  };
})();
