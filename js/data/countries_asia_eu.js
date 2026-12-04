// World Collection - Countries Data Part 1: Asia (47) & Europe (43) = 90 countries
window.WC_COUNTRIES_PART1 = [
  // ================= ASIA (47) =================
  {
    id: 'JP', name: '日本', region: 'asia', rarity: 'legend', pbId: 'japan',
    capital: '東京', specialty: 'アニメ・自動車・和紙', food: 'お寿司・ラーメン・たこ焼き',
    landmark: '富士山・法隆寺・厳島神社',
    trivia: '世界でも珍しい四季がはっきりした島国で、温泉の数は世界トップクラス！',
    flag: { type: 'circle', bg: '#ffffff', color: '#bc002d', radius: 0.3 }
  },
  {
    id: 'KR', name: '韓国', region: 'asia', rarity: 'rare', pbId: 'korea_ball',
    capital: 'ソウル', specialty: '海苔・高麗人参・K-POP', food: 'ビビンバ・チヂミ・トッポッキ',
    landmark: '景福宮・済州島',
    trivia: 'ハングル文字は昔、みんなが読み書きできるように王様が作った文字なんだよ。',
    flag: { type: 'korea', bg: '#ffffff' }
  },
  {
    id: 'CN', name: '中国', region: 'asia', rarity: 'super_rare',
    capital: '北京', specialty: 'お茶・絹織物・陶器', food: 'ギョーザ・チャーハン・北京ダック',
    landmark: '万里の長城・故宮・兵馬俑',
    trivia: 'ジャイアントパンダのふるさと！紙や羅針盤など世界の4大発明を生んだよ。',
    flag: { type: 'canton_stars', bg: '#de2910', starColor: '#ffde00', layout: 'china' }
  },
  {
    id: 'MN', name: 'モンゴル', region: 'asia', rarity: 'rare',
    capital: 'ウランバートル', specialty: 'カシミヤ・馬乳酒', food: 'ボーズ（蒸し餃子）・ホルホグ',
    landmark: 'ゴビ砂漠・テレルジ国立公園',
    trivia: '人よりも馬や羊の数のほうがずっと多い、大草原と移動式テント「ゲル」の国！',
    flag: { type: 'v3', colors: ['#da2032', '#0066b3', '#da2032'], emblem: 'soyombo' }
  },
  {
    id: 'KP', name: '北朝鮮', region: 'asia', rarity: 'common',
    capital: '平壌', specialty: '松茸・鉱物', food: '平壌冷麺・チヂミ',
    landmark: '白頭山・金剛山',
    trivia: '朝鮮半島の北側にあり、山がとても多い地形をしているよ。',
    flag: { type: 'kp', colors: ['#024fa2', '#ffffff', '#ed1c27'] }
  },
  {
    id: 'PH', name: 'フィリピン', region: 'asia', rarity: 'common',
    capital: 'マニラ', specialty: 'バナナ・マンゴー・ココナッツ', food: 'アドボ・ハロハロ',
    landmark: 'ボラカイ島・コルディリェーラの棚田群',
    trivia: 'なんと7,000以上の島々でできている南国の国！カラフルな乗合バス「ジープニー」が有名。',
    flag: { type: 'chevron', colors: ['#0038a8', '#ce1126'], tri: '#ffffff', emblem: 'sun_gold' }
  },
  {
    id: 'VN', name: 'ベトナム', region: 'asia', rarity: 'common',
    capital: 'ハノイ', specialty: 'コーヒー・絹・焼き物', food: 'フォー・バインミー・生春巻き',
    landmark: 'ハロン湾・ホイアンの古い町並み',
    trivia: 'バイクの数がとても多くて街がにぎやか！コーヒーの生産量は世界第2位なんだよ。',
    flag: { type: 'solid_star', bg: '#da251d', starColor: '#ffff00', size: 0.34 }
  },
  {
    id: 'TH', name: 'タイ', region: 'asia', rarity: 'rare',
    capital: 'バンコク', specialty: 'ジャスミン米・タイシルク・フルーツ', food: 'パッタイ・ガパオライス・カオマンガイ',
    landmark: 'ワット・アルン・アユタヤ遺跡',
    trivia: '「ほほえみの国」と呼ばれ、バンコクの正式名称は世界一長い都市名なんだよ！',
    flag: { type: 'h5', colors: ['#a51931', '#f4f5f8', '#2d2a4a', '#f4f5f8', '#a51931'], ratios: [1, 1, 2, 1, 1] }
  },
  {
    id: 'ID', name: 'インドネシア', region: 'asia', rarity: 'rare',
    capital: 'ジャカルタ', specialty: 'パーム油・コーヒー・バティック布', food: 'ナシゴレン・サテ・ミーゴレン',
    landmark: 'ボロブドゥール遺跡・バリ島・コモド島',
    trivia: '世界最大のトカゲ「コモドドラゴン」が住む島がある、1万7千以上の島国！',
    flag: { type: 'h2', colors: ['#ce1126', '#ffffff'] }
  },
  {
    id: 'MY', name: 'マレーシア', region: 'asia', rarity: 'common',
    capital: 'クアラルンプール', specialty: '錫（すず）・パーム油・ドリアン', food: 'ナシレマ・ラクサ・サテ',
    landmark: 'ペトロナスツインタワー・キナバル公園',
    trivia: '世界一大きい花「ラフレシア」が咲くジャングルがあるよ！',
    flag: { type: 'stripes_canton', stripeColors: ['#cc0001', '#ffffff'], stripes: 14, cantonBg: '#010066', emblem: 'crescent_star_gold' }
  },
  {
    id: 'SG', name: 'シンガポール', region: 'asia', rarity: 'super_rare',
    capital: 'シンガポール', specialty: 'ランの花・最新テクノロジー', food: 'チキンライス・チリクラブ',
    landmark: 'マーライオン公園・マリーナベイ・サンズ',
    trivia: '東京23区くらいの小さな国だけど、緑がいっぱいで街がとてもきれいな未来都市！',
    flag: { type: 'h2', colors: ['#ef3340', '#ffffff'], emblem: 'sg_crescent' }
  },
  {
    id: 'MM', name: 'ミャンマー', region: 'asia', rarity: 'common',
    capital: 'ネピドー', specialty: 'ルビー・ヒスイ・漆器', food: 'モヒンガー（魚スープ麺）',
    landmark: 'バガン遺跡・シュエダゴン・パゴダ',
    trivia: 'キラキラ輝く金色のお寺や仏塔（パゴダ）が国中にたくさんあるよ。',
    flag: { type: 'h3', colors: ['#fecb00', '#34b233', '#ea2839'], emblem: 'star_white_big' }
  },
  {
    id: 'KH', name: 'カンボジア', region: 'asia', rarity: 'rare',
    capital: 'プノンペン', specialty: 'コショウ・絹織物', food: 'アモック・ロックラック',
    landmark: 'アンコール・ワット',
    trivia: '国旗の真ん中に世界遺産「アンコール・ワット」の絵が描かれているんだよ！',
    flag: { type: 'h3', colors: ['#032ea1', '#e00025', '#032ea1'], ratios: [1, 2, 1], emblem: 'temple_white' }
  },
  {
    id: 'LA', name: 'ラオス', region: 'asia', rarity: 'common',
    capital: 'ビエンチャン', specialty: 'コーヒー・手織り布', food: 'カオニャオ（もち米）・ラープ',
    landmark: 'ルアンパバーンの町',
    trivia: '昔は「百万頭のゾウの国」と呼ばれていた、のんびり自然ゆたかな国だよ。',
    flag: { type: 'h3', colors: ['#ce1126', '#002868', '#ce1126'], ratios: [1, 2, 1], emblem: 'circle_white' }
  },
  {
    id: 'BN', name: 'ブルネイ', region: 'asia', rarity: 'rare',
    capital: 'バンダルスリブガワン', specialty: '石油・天然ガス', food: 'アンブヤット・ナシカトック',
    landmark: 'オマール・アリ・サイフディン・モスク・水上集落',
    trivia: '川の上に何万人も住んでいる大きな「水上集落（カンポン・アイール）」があるよ！',
    flag: { type: 'diag_stripe', bg: '#f7e017', stripes: ['#ffffff', '#000000'], emblem: 'red_crest' }
  },
  {
    id: 'TL', name: '東ティモール', region: 'asia', rarity: 'common',
    capital: 'ディリ', specialty: 'オーガニックコーヒー・織物タイス', food: 'イカン・サバコ（焼き魚）',
    landmark: 'アタウロ島のサンゴ礁',
    trivia: '21世紀になって世界でいちばん最初に新しく生まれた国なんだよ！',
    flag: { type: 'double_chevron', bg: '#dc241f', tri1: '#ffc726', tri2: '#000000', emblem: 'star_white_left' }
  },
  {
    id: 'IN', name: 'インド', region: 'asia', rarity: 'super_rare',
    capital: 'ニューデリー', specialty: 'スパイス・紅茶・IT技術', food: 'カレー・ナン・タンドリーチキン',
    landmark: 'タージ・マハル・アジャンター石窟群',
    trivia: '数字の「0（ゼロ）」を発見した国！人口は世界一で、チェスの発祥地でもあるよ。',
    flag: { type: 'h3', colors: ['#ff9933', '#ffffff', '#138808'], emblem: 'wheel_blue' }
  },
  {
    id: 'PK', name: 'パキスタン', region: 'asia', rarity: 'common',
    capital: 'イスラマバード', specialty: 'サッカーボール・岩塩・綿織物', food: 'ビリヤニ・シークカバブ',
    landmark: 'モヘンジョダロ遺跡・K2（世界第2位の山）',
    trivia: '世界で使われているサッカーボールの多くが、パキスタンの職人さんの手作りなんだよ！',
    flag: { type: 'pk', colors: ['#ffffff', '#01411c'] }
  },
  {
    id: 'BD', name: 'バングラデシュ', region: 'asia', rarity: 'common',
    capital: 'ダッカ', specialty: 'ジュート（麻）・衣類', food: '魚カレー・ビリヤニ',
    landmark: 'シュンドルボン（世界最大のマングローブ林）',
    trivia: '国旗のデザインが日本とそっくり！緑は豊かな自然、赤は太陽を表しているよ。',
    flag: { type: 'circle', bg: '#006a4e', color: '#f42a41', radius: 0.3, offsetX: -0.06 }
  },
  {
    id: 'LK', name: 'スリランカ', region: 'asia', rarity: 'rare',
    capital: 'スリ・ジャヤワルダナプラ・コッテ', specialty: 'セイロン紅茶・宝石・シナモン', food: 'スリランカカレー・コットゥ',
    landmark: 'シーギリヤ・ロック・キャンディの仏歯寺',
    trivia: '「インド洋の真珠」と呼ばれる美しい島国。首都の名前がとても長いことでも有名！',
    flag: { type: 'lk', bg: '#8d153a', border: '#ffbe29', left1: '#00534e', left2: '#eb7400' }
  },
  {
    id: 'NP', name: 'ネパール', region: 'asia', rarity: 'super_rare',
    capital: 'カトマンズ', specialty: 'パシュミナ・ヒマラヤ岩塩・紅茶', food: 'ダルバート・モモ（蒸し餃子）',
    landmark: 'エベレスト（サガルマータ）・カトマンズ盆地',
    trivia: '世界で唯一、四角形じゃない三角2つが重なった形の国旗！世界一高い山エベレストがあるよ。',
    flag: { type: 'nepal', bg: '#dc143c', border: '#003893' }
  },
  {
    id: 'BT', name: 'ブータン', region: 'asia', rarity: 'legend',
    capital: 'ティンプー', specialty: '松茸・手織り布・はちみつ', food: 'エマダツィ（唐辛子とチーズ煮）',
    landmark: 'タクツァン僧院（虎の巣）',
    trivia: '「雷龍の国」と呼ばれ、国旗に白いドラゴンが描かれているよ！国民の幸せを大切にする国。',
    flag: { type: 'diag2', colors: ['#ffd520', '#ff4e12'], emblem: 'dragon_white' }
  },
  {
    id: 'MV', name: 'モルディブ', region: 'asia', rarity: 'legend',
    capital: 'マレ', specialty: 'マグロ・サンゴ礁リゾート', food: 'マスフニ・ガルディヤ',
    landmark: 'エメラルドグリーンの環礁と水上コテージ',
    trivia: '約1,200ものサンゴの島でできた国。土地の高さが世界でいちばん低い国なんだよ！',
    flag: { type: 'frame', outer: '#d21034', inner: '#007e3a', emblem: 'crescent_white' }
  },
  {
    id: 'AF', name: 'アフガニスタン', region: 'asia', rarity: 'common',
    capital: 'カブール', specialty: 'ラピスラズリ（青い宝石）・じゅうたん・ザクロ', food: 'カブリ・プラオ・マントゥ',
    landmark: 'バーミヤン渓谷',
    trivia: '古代から美しい青い宝石「ラピスラズリ」の名産地として世界中に知られていたよ。',
    flag: { type: 'v3', colors: ['#000000', '#bf0000', '#009900'], emblem: 'gold_emblem' }
  },
  {
    id: 'IR', name: 'イラン', region: 'asia', rarity: 'common',
    capital: 'テヘラン', specialty: 'ペルシャじゅうたん・ピスタチオ・サフラン', food: 'チェロケバブ・フェセンジャン',
    landmark: 'ペルセポリス遺跡・イマーム広場',
    trivia: 'ピスタチオとサフランの世界一の産地！美しいペルシャじゅうたんでも有名だよ。',
    flag: { type: 'h3', colors: ['#239f40', '#ffffff', '#da0000'], emblem: 'red_emblem' }
  },
  {
    id: 'IQ', name: 'イラク', region: 'asia', rarity: 'common',
    capital: 'バグダッド', specialty: 'デーツ（ナツメヤシ）・石油', food: 'マスグーフ（焼き魚）・ドルマ',
    landmark: 'バビロン遺跡・ウル遺跡',
    trivia: '大昔に世界最古の文明のひとつ「メソポタミア文明」が生まれた場所なんだよ！',
    flag: { type: 'h3', colors: ['#ce1126', '#ffffff', '#000000'], emblem: 'green_text' }
  },
  {
    id: 'SA', name: 'サウジアラビア', region: 'asia', rarity: 'rare', pbId: 'saudi_ball',
    capital: 'リヤド', specialty: '石油・デーツ・ラクダ', food: 'カブサ（スパイス炊き込みご飯）',
    landmark: 'アル・ウラー（ヘグラ遺跡）',
    trivia: '広大な砂漠の国で、なんと一年中流れる「川」が1本もないんだよ！',
    flag: { type: 'solid_sword', bg: '#006c35', color: '#ffffff' }
  },
  {
    id: 'AE', name: 'アラブ首長国連邦', region: 'asia', rarity: 'super_rare',
    capital: 'アブダビ', specialty: '石油・真珠・最新建築', food: 'シャワルマ・ルカイマット',
    landmark: 'ブルジュ・ハリファ（世界一高いビル）・シェイク・ザイード・モスク',
    trivia: 'ドバイには高さ828mの世界一高いビル「ブルジュ・ハリファ」があるよ！',
    flag: { type: 'side_h3', side: '#ff0000', colors: ['#00732f', '#ffffff', '#000000'] }
  },
  {
    id: 'QA', name: 'カタール', region: 'asia', rarity: 'rare',
    capital: 'ドーハ', specialty: '天然ガス・真珠', food: 'マチブース・バラリート',
    landmark: 'イスラム美術館・スーク・ワキーフ',
    trivia: '国旗のギザギザの数は9個！横にとても細長いユニークな国旗をしているよ。',
    flag: { type: 'serrated', left: '#ffffff', right: '#8d1b3d' }
  },
  {
    id: 'KW', name: 'クウェート', region: 'asia', rarity: 'common',
    capital: 'クウェート', specialty: '石油・真珠', food: 'マクブース・ムタッバク',
    landmark: 'クウェート・タワー',
    trivia: '昔は真珠とりで栄えた港町で、球体がくっついたおしゃれなタワーがシンボルだよ。',
    flag: { type: 'trap_h3', trap: '#000000', colors: ['#007a3d', '#ffffff', '#ce1126'] }
  },
  {
    id: 'BH', name: 'バーレーン', region: 'asia', rarity: 'common',
    capital: 'マナーマ', specialty: '天然真珠・アルミ製品', food: 'マチブース・ハルワ',
    landmark: 'バーレーン要塞・生命の木',
    trivia: '砂漠のど真ん中に400年以上も青々と立ち続ける不思議な「生命の木」があるよ！',
    flag: { type: 'serrated', left: '#ffffff', right: '#ce1126' }
  },
  {
    id: 'OM', name: 'オマーン', region: 'asia', rarity: 'common',
    capital: 'マスカット', specialty: '乳香（フランキンセンス）・デーツ', food: 'シュワ（蒸し焼き肉）・ハルワ',
    landmark: 'ニズワ要塞・ワヒバ砂漠',
    trivia: 'アラビアンナイトの冒険家「シンドバッド」が船出した港があったと言われているよ！',
    flag: { type: 'side_h3', side: '#db161b', colors: ['#ffffff', '#db161b', '#008000'], emblem: 'om_crest' }
  },
  {
    id: 'YE', name: 'イエメン', region: 'asia', rarity: 'common',
    capital: 'サナア', specialty: 'モカコーヒー・はちみつ', food: 'サルタ・マンディ',
    landmark: 'ソコトラ島（竜血樹）・サナア旧市街',
    trivia: '「モカコーヒー」の名前の由来になった港がある国！キノコ型の不思議な木が生える島も有名。',
    flag: { type: 'h3', colors: ['#ce1126', '#ffffff', '#000000'] }
  },
  {
    id: 'JO', name: 'ヨルダン', region: 'asia', rarity: 'rare',
    capital: 'アンマン', specialty: '死海の塩・モザイク工芸', food: 'マンサフ・ファラフェル',
    landmark: 'ペトラ遺跡・死海・ワディ・ラム',
    trivia: '塩分がとても濃くて、泳げなくてもプカプカ浮いちゃう「死海」があるよ！',
    flag: { type: 'chevron3', colors: ['#000000', '#ffffff', '#007a3d'], tri: '#ce1126', emblem: 'star_white_left' }
  },
  {
    id: 'SY', name: 'シリア', region: 'asia', rarity: 'common',
    capital: 'ダマスカス', specialty: 'オリーブ石けん・織物・ピスタチオ', food: 'キッベ・フムス',
    landmark: 'パルミラ遺跡・ダマスカス旧市街',
    trivia: '首都ダマスカスは世界で最も古くから人が住み続けている町の一つなんだよ。',
    flag: { type: 'h3', colors: ['#ce1126', '#ffffff', '#000000'], emblem: 'two_green_stars' }
  },
  {
    id: 'LB', name: 'レバノン', region: 'asia', rarity: 'common',
    capital: 'ベイルート', specialty: 'オリーブオイル・レバノン杉', food: 'タブーリ・フムス・バクラヴァ',
    landmark: 'バールベック遺跡・ジェイタ鍾乳洞',
    trivia: '国旗の真ん中に大きな緑色の「レバノン杉」の木が描かれているんだよ！',
    flag: { type: 'h3', colors: ['#ed1c24', '#ffffff', '#ed1c24'], ratios: [1, 2, 1], emblem: 'tree_green' }
  },
  {
    id: 'IL', name: 'イスラエル', region: 'asia', rarity: 'rare',
    capital: 'エルサレム', specialty: 'ダイヤモンド研磨・ハイテク技術', food: 'ファラフェル・シャクシュカ',
    landmark: 'エルサレム旧市街・マサダ遺跡',
    trivia: '砂漠の中でも少ない水で野菜を育てられる「点滴かんがい」を発明した国だよ。',
    flag: { type: 'israel', bg: '#ffffff', color: '#0038b8' }
  },
  {
    id: 'TR', name: 'トルコ', region: 'asia', rarity: 'super_rare', pbId: 'turkey_ball',
    capital: 'アンカラ', specialty: 'トルコランプ・じゅうたん・ヘーゼルナッツ', food: 'ケバブ・のびるトルコアイス・サバサンド',
    landmark: 'カッパドキア（気球）・アヤソフィア・パムッカレ',
    trivia: 'アジアとヨーロッパの両方にまたがる国！実はチューリップのふるさとでもあるんだよ。',
    flag: { type: 'solid_crescent', bg: '#e30a17', color: '#ffffff' }
  },
  {
    id: 'CY', name: 'キプロス', region: 'asia', rarity: 'common',
    capital: 'ニコシア', specialty: 'ハルーミチーズ・オリーブ', food: 'スブラキ・ハルーミチーズ焼き',
    landmark: 'パフォスの考古遺跡・アフロディーテの岩',
    trivia: '国旗の真ん中に、自分たちの島の「地図」がそのまま描かれている珍しい国旗だよ！',
    flag: { type: 'cyprus', bg: '#ffffff', color: '#d57800' }
  },
  {
    id: 'GE', name: 'ジョージア', region: 'asia', rarity: 'rare',
    capital: 'トビリシ', specialty: 'ワイン・はちみつ・温泉', food: 'ハチャプリ（チーズパン）・ヒンカリ',
    landmark: 'カズベキ山・ムツヘタの歴史的建造物群',
    trivia: '世界最古のワイン作りの歴史がある国！首都トビリシには昔ながらの温泉街もあるよ。',
    flag: { type: 'georgia', bg: '#ffffff', color: '#ff0000' }
  },
  {
    id: 'AM', name: 'アルメニア', region: 'asia', rarity: 'common',
    capital: 'エレバン', specialty: 'アプリコット・ザクロ・楽器ドゥドゥク', food: 'ホロヴァツ・ラヴァシュ（薄いパン）',
    landmark: 'ゲガルド修道院・セヴァン湖',
    trivia: '首都エレバンはピンク色の石で建てられた建物が多く、「ピンクシティ」と呼ばれているよ！',
    flag: { type: 'h3', colors: ['#d90012', '#0033a0', '#f2a800'] }
  },
  {
    id: 'AZ', name: 'アゼルバイジャン', region: 'asia', rarity: 'common',
    capital: 'バクー', specialty: 'キャビア・ザクロ・石油', food: 'プロフ・クタビ',
    landmark: 'バクー旧市街・フレイムタワー',
    trivia: '地面から天然の炎が燃え続ける場所があり、「火の国」と呼ばれているんだよ！',
    flag: { type: 'h3', colors: ['#00b5e2', '#ef3340', '#509e2f'], emblem: 'crescent_white' }
  },
  {
    id: 'KZ', name: 'カザフスタン', region: 'asia', rarity: 'rare',
    capital: 'アスタナ', specialty: 'りんご・小麦・馬乳', food: 'ベシュバルマク・バウルサク',
    landmark: 'バイコヌール宇宙基地・チャリン渓谷',
    trivia: '世界でいちばん大きい内陸国！実は「りんご」のふるさとと言われているんだよ。',
    flag: { type: 'kazakhstan', bg: '#00afca', gold: '#fec50c' }
  },
  {
    id: 'UZ', name: 'ウズベキスタン', region: 'asia', rarity: 'rare',
    capital: 'タシケント', specialty: '絹織物・陶器・メロン', food: 'プロフ・サムサ・ラグマン',
    landmark: 'サマルカンド（レギスタン広場）',
    trivia: '「青の都」サマルカンドは、シルクロードで一番美しいと言われる青いタイル張りの街！',
    flag: { type: 'uz', colors: ['#0099b5', '#ffffff', '#1eb53a'], line: '#ce1126' }
  },
  {
    id: 'TM', name: 'トルクメニスタン', region: 'asia', rarity: 'common',
    capital: 'アシガバート', specialty: 'アハルテケ（黄金の馬）・じゅうたん', food: 'プロフ・チョレク（パン）',
    landmark: 'ダルヴァザ（地獄の門）',
    trivia: '国旗に伝統的な「じゅうたんの模様」が描かれているよ。首都は白い大理石の建物だらけ！',
    flag: { type: 'tm', bg: '#00843d', stripe: '#d22630' }
  },
  {
    id: 'KG', name: 'キルギス', region: 'asia', rarity: 'common',
    capital: 'ビシュケク', specialty: '白いはちみつ・フェルト雑貨', food: 'ベシュバルマク・ラグマン',
    landmark: 'イシク・クル湖・天山山脈',
    trivia: '国旗の真ん中のマークは、移動式テント「ユルタ」の天井を真下から見た模様なんだよ！',
    flag: { type: 'solid_sun', bg: '#e8112d', color: '#ffef00' }
  },
  {
    id: 'TJ', name: 'タジキスタン', region: 'asia', rarity: 'common',
    capital: 'ドゥシャンベ', specialty: 'ドライフルーツ・綿花', food: 'クルトブ・オシュ（炊き込みご飯）',
    landmark: 'パミール高原・イスカンデルクル湖',
    trivia: '国土の90%以上が山！パミール高原は「世界の屋根」と呼ばれているよ。',
    flag: { type: 'h3', colors: ['#cc0000', '#ffffff', '#006600'], ratios: [2, 3, 2], emblem: 'crown_gold' }
  },

  // ================= EUROPE (43) =================
  {
    id: 'IS', name: 'アイスランド', region: 'europe', rarity: 'legend',
    capital: 'レイキャビク', specialty: '地熱エネルギー・ウールセーター・魚', food: 'ラムスープ・スキール（ヨーグルト）',
    landmark: 'ブルーラグーン・オーロラ・黄金の滝',
    trivia: '「火と氷の国」！火山と氷河が両方あって、なんと野生の「蚊」が一匹もいないんだよ！',
    flag: { type: 'nordic', bg: '#02529c', cross1: '#ffffff', cross2: '#dc1e35' }
  },
  {
    id: 'IE', name: 'アイルランド', region: 'europe', rarity: 'rare',
    capital: 'ダブリン', specialty: '乳製品・アランセーター・ハープ', food: 'アイリッシュシチュー・ソーダブレッド',
    landmark: 'モハーの断崖・ジャイアンツ・コーズウェイ',
    trivia: '緑の草原がどこまでも広がる「エメラルドの島」！ハロウィンの発祥地でもあるんだよ。',
    flag: { type: 'v3', colors: ['#169b62', '#ffffff', '#ff883e'] }
  },
  {
    id: 'GB', name: 'イギリス', region: 'europe', rarity: 'super_rare', pbId: 'uk',
    capital: 'ロンドン', specialty: '紅茶・タータンチェック・推理小説', food: 'フィッシュ＆チップス・スコーン',
    landmark: 'ビッグ・ベン・ストーンヘンジ・バッキンガム宮殿',
    trivia: 'サッカー・ラグビー・テニスなど、世界中の人気スポーツがたくさん生まれた国だよ！',
    flag: { type: 'uk' }
  },
  {
    id: 'FR', name: 'フランス', region: 'europe', rarity: 'super_rare', pbId: 'france',
    capital: 'パリ', specialty: 'パン・チーズ・ファッション・香水', food: 'クロワッサン・マカロン・クレープ',
    landmark: 'エッフェル塔・モン・サン・ミシェル・ルーヴル美術館',
    trivia: '世界でいちばん観光客がたくさん訪れる国！お城の数も何万とあるんだよ。',
    flag: { type: 'v3', colors: ['#002395', '#ffffff', '#ed2939'] }
  },
  {
    id: 'ES', name: 'スペイン', region: 'europe', rarity: 'super_rare', pbId: 'spain',
    capital: 'マドリード', specialty: 'オリーブオイル・オレンジ・フラメンコ', food: 'パエリア・チュロス・生ハム',
    landmark: 'サグラダ・ファミリア・アルハンブラ宮殿',
    trivia: 'バルセロナの「サグラダ・ファミリア」は140年以上もずっと建設が続いているすごい教会！',
    flag: { type: 'h3', colors: ['#aa151b', '#f1bf00', '#aa151b'], ratios: [1, 2, 1], emblem: 'es_crest' }
  },
  {
    id: 'PT', name: 'ポルトガル', region: 'europe', rarity: 'rare', pbId: 'portugal',
    capital: 'リスボン', specialty: 'コルク・タイル（アズレージョ）・イワシ', food: 'エッグタルト・バカリャウ料理',
    landmark: 'ベレンの塔・ペーナ宮殿',
    trivia: '大航海時代に日本へカステラや金平糖、天ぷらのルーツを伝えてくれた国なんだよ！',
    flag: { type: 'pt', left: '#006600', right: '#ff0000' }
  },
  {
    id: 'AD', name: 'アンドラ', region: 'europe', rarity: 'common',
    capital: 'アンドラ・ラ・ベリャ', specialty: 'スキーリゾート・免税ショッピング', food: 'エスクデージャ（煮込み料理）',
    landmark: 'ピレネー山脈の渓谷',
    trivia: 'フランスとスペインの間の山の上にある小さな国。ヨーロッパで一番標高が高い首都だよ！',
    flag: { type: 'v3', colors: ['#0018a8', '#fedf00', '#d0103a'], emblem: 'gold_emblem' }
  },
  {
    id: 'MC', name: 'モナコ', region: 'europe', rarity: 'super_rare',
    capital: 'モナコ', specialty: 'F1レース・ヨット・高級リゾート', food: 'バルバジュアン（揚げ餃子風）',
    landmark: 'モナコ大公宮殿・モンテカルロ市街地コース',
    trivia: '世界で2番目に小さい国！町の普通の道路がF1レースのコースになっちゃうんだよ。',
    flag: { type: 'h2', colors: ['#ce1126', '#ffffff'] }
  },
  {
    id: 'IT', name: 'イタリア', region: 'europe', rarity: 'super_rare', pbId: 'italy',
    capital: 'ローマ', specialty: 'パスタ・スーパーカー・革製品', food: 'ピザ・スパゲッティ・ジェラート',
    landmark: 'コロッセオ・ピサの斜塔・水の都ベネチア',
    trivia: '地図で見ると「ブーツ」の形をしているよ！世界遺産の数はなんと世界第1位！',
    flag: { type: 'v3', colors: ['#009246', '#ffffff', '#ce2b37'] }
  },
  {
    id: 'SM', name: 'サンマリノ', region: 'europe', rarity: 'rare',
    capital: 'サンマリノ', specialty: '記念切手・コイン・陶器', food: 'ピアディーナ・ティターノケーキ',
    landmark: 'ティターノ山の3つの塔',
    trivia: 'イタリアの中にある山の上の小さな国で、世界最古の共和国（1700年以上の歴史）だよ！',
    flag: { type: 'h2', colors: ['#ffffff', '#5eb6e4'], emblem: 'gold_emblem' }
  },
  {
    id: 'MT', name: 'マルタ', region: 'europe', rarity: 'rare',
    capital: 'バレッタ', specialty: 'マルタガラス・レース編み・はちみつ', food: 'パスティッツィ（パイ）',
    landmark: 'バレッタの市街・青の洞門',
    trivia: '地中海に浮かぶハチミツ色の石の街！なんと猫の数が人間よりも多い島なんだって！',
    flag: { type: 'v2', colors: ['#ffffff', '#cf142b'], emblem: 'mt_cross' }
  },
  {
    id: 'CH', name: 'スイス', region: 'europe', rarity: 'legend', pbId: 'swiss_ball',
    capital: 'ベルン', specialty: '腕時計・アーミーナイフ・オルゴール', food: 'チーズフォンデュ・ラクレット・チョコレート',
    landmark: 'マッターホルン・ユングフラウヨッホ',
    trivia: '国旗が正方形のめずらしい国！アルプスの絶景を走る赤い登山鉄道が大人気だよ。',
    flag: { type: 'swiss', bg: '#ff0000', color: '#ffffff' }
  },
  {
    id: 'LI', name: 'リヒテンシュタイン', region: 'europe', rarity: 'rare',
    capital: 'ファドゥーツ', specialty: '美しい切手・精密機器', food: 'ケースクネップレ（チーズパスタ）',
    landmark: 'ファドゥーツ城',
    trivia: 'スイスとオーストリアに挟まれた小さな国。入れ歯（人工歯）の生産で世界一なんだよ！',
    flag: { type: 'h2', colors: ['#002b7f', '#ce1126'], emblem: 'li_crown' }
  },
  {
    id: 'DE', name: 'ドイツ', region: 'europe', rarity: 'super_rare', pbId: 'germany',
    capital: 'ベルリン', specialty: '自動車・木のおもちゃ・テディベア', food: 'ソーセージ・バウムクーヘン・プレッツェル',
    landmark: 'ノイシュヴァンシュタイン城・ブランデンブルク門',
    trivia: 'おとぎ話に出てくるようなお城が2万以上もあるよ！グリム童話が生まれた国なんだ。',
    flag: { type: 'h3', colors: ['#000000', '#dd0000', '#ffce00'] }
  },
  {
    id: 'NL', name: 'オランダ', region: 'europe', rarity: 'rare',
    capital: 'アムステルダム', specialty: 'チューリップ・風車・木靴・チーズ', food: 'ストロープワッフル・パンケーキ',
    landmark: 'キンデルダイクの風車群・キューケンホフ公園',
    trivia: '国全体が平らで自転車が大好き！なんと人の数より自転車の数のほうが多いんだよ。',
    flag: { type: 'h3', colors: ['#ae1c28', '#ffffff', '#21468b'] }
  },
  {
    id: 'BE', name: 'ベルギー', region: 'europe', rarity: 'rare',
    capital: 'ブリュッセル', specialty: 'ダイヤモンド・レース・漫画（タンタン）', food: 'ベルギーワッフル・チョコレート・フライドポテト',
    landmark: 'グラン＝プラス・小便小僧',
    trivia: '実はフライドポテトの発祥地と言われているよ！おいしいチョコとワッフルの天国！',
    flag: { type: 'v3', colors: ['#000000', '#fae042', '#ed2939'] }
  },
  {
    id: 'LU', name: 'ルクセンブルク', region: 'europe', rarity: 'common',
    capital: 'ルクセンブルク', specialty: '金融・鉄鋼', food: 'ブーネンシュルップ（豆スープ）・バームクーヘン',
    landmark: 'ルクセンブルク旧市街と要塞群',
    trivia: 'なんと国中のバスと電車がぜんぶ「無料」で乗れる、世界初のすごい国なんだよ！',
    flag: { type: 'h3', colors: ['#ed2939', '#ffffff', '#00a1de'] }
  },
  {
    id: 'AT', name: 'オーストリア', region: 'europe', rarity: 'rare', pbId: 'austria_ball',
    capital: 'ウィーン', specialty: 'クラシック音楽・クリスタルガラス', food: 'ザッハトルテ・ウィンナーシュニッツェル',
    landmark: 'シェーンブルン宮殿・ハルシュタット',
    trivia: 'モーツァルトやベートーヴェンが活躍した「音楽の都」ウィーンがある国だよ！',
    flag: { type: 'h3', colors: ['#ed2939', '#ffffff', '#ed2939'] }
  },
  {
    id: 'DK', name: 'デンマーク', region: 'europe', rarity: 'rare',
    capital: 'コペンハーゲン', specialty: 'レゴブロック・北欧家具・乳製品', food: 'スモーブロー・デニッシュパン',
    landmark: '人魚姫の像・ニューハウン・レゴランド',
    trivia: 'みんな大好き「レゴブロック」が生まれた国！アンデルセン童話のふるさとでもあるよ。',
    flag: { type: 'nordic', bg: '#c60c30', cross1: '#ffffff' }
  },
  {
    id: 'NO', name: 'ノルウェー', region: 'europe', rarity: 'super_rare',
    capital: 'オスロ', specialty: 'サーモン・スキー用品・ニット', food: 'サーモン料理・ブラウンチーズ',
    landmark: 'フィヨルド・オーロラ・ブリッゲン',
    trivia: '日本のお寿司で人気の「生サーモン」は、ノルウェーが広めてくれたんだよ！',
    flag: { type: 'nordic', bg: '#ba0c2f', cross1: '#ffffff', cross2: '#00205b' }
  },
  {
    id: 'SE', name: 'スウェーデン', region: 'europe', rarity: 'rare', pbId: 'sweden',
    capital: 'ストックホルム', specialty: '北欧家具・鉄鋼・ゲーム', food: 'ミートボール・シナモンロール',
    landmark: 'ストックホルム旧市街ガムラスタン・アイスホテル',
    trivia: 'ノーベル賞の授賞式が行われる国！人気ゲーム「マインクラフト」もここで生まれたよ！',
    flag: { type: 'nordic', bg: '#006aa7', cross1: '#fecc00' }
  },
  {
    id: 'FI', name: 'フィンランド', region: 'europe', rarity: 'super_rare', pbId: 'finland',
    capital: 'ヘルシンキ', specialty: 'サウナ・ムーミン雑貨・ベリー', food: 'サーモンスープ・カレリアパイ',
    landmark: 'サンタクロース村・オーロラ',
    trivia: '本物のサンタクロースに会える村があるよ！湖の数が18万以上ある「森と湖の国」！',
    flag: { type: 'nordic', bg: '#ffffff', cross1: '#003580' }
  },
  {
    id: 'EE', name: 'エストニア', region: 'europe', rarity: 'common',
    capital: 'タリン', specialty: 'ITサービス・リネン・はちみつ', food: '黒パン・カマ（穀物スイーツ）',
    landmark: 'タリン歴史地区（中世の街並み）',
    trivia: '中世のおとぎ話みたいな街並みなのに、世界トップクラスのIT先進国なんだよ！',
    flag: { type: 'h3', colors: ['#0072ce', '#000000', '#ffffff'] }
  },
  {
    id: 'LV', name: 'ラトビア', region: 'europe', rarity: 'common',
    capital: 'リガ', specialty: '琥珀（コハク）・木工雑貨・ベリー', food: 'グレーピース・ライ麦パン',
    landmark: 'リガ歴史地区・ルンダーレ宮殿',
    trivia: 'クリスマスツリーを広場で飾る習慣が、世界で初めて始まったと言われているよ！',
    flag: { type: 'h3', colors: ['#9e3039', '#ffffff', '#9e3039'], ratios: [2, 1, 2] }
  },
  {
    id: 'LT', name: 'リトアニア', region: 'europe', rarity: 'common',
    capital: 'ビリニュス', specialty: 'リネン・琥珀・バスケットボール', food: 'ツェペリナイ・ピンクの冷製スープ',
    landmark: 'トラカイ城・十字架の丘',
    trivia: 'ビーツという野菜で作る、びっくりするほど鮮やかな「ピンク色のスープ」が名物だよ！',
    flag: { type: 'h3', colors: ['#fdb913', '#006a44', '#c1272d'] }
  },
  {
    id: 'PL', name: 'ポーランド', region: 'europe', rarity: 'rare', pbId: 'poland',
    capital: 'ワルシャワ', specialty: 'ポーリッシュポタリー（食器）・琥珀・りんご', food: 'ピエロギ（餃子風）・ジュレック',
    landmark: 'アウシュヴィッツ・ヴィエリチカ岩塩坑・ワルシャワ旧市街',
    trivia: 'ポーランドボールの主人公の国！地下にある巨大な岩塩の宮殿やショパンの故郷で有名だよ。',
    flag: { type: 'h2', colors: ['#ffffff', '#dc143c'] }
  },
  {
    id: 'CZ', name: 'チェコ', region: 'europe', rarity: 'rare',
    capital: 'プラハ', specialty: 'ボヘミアガラス・木製マリオネット', food: 'トゥルデルニーク（焼き菓子）・グラーシュ',
    landmark: 'プラハ城・カレル橋・チェスキー・クルムロフ',
    trivia: '「ロボット」という言葉を世界で初めて作ったのは、チェコの作家なんだよ！',
    flag: { type: 'chevron', colors: ['#ffffff', '#d7141a'], tri: '#11457e' }
  },
  {
    id: 'SK', name: 'スロバキア', region: 'europe', rarity: 'common',
    capital: 'ブラチスラヴァ', specialty: '自動車・クリスタル・羊チーズ', food: 'ブリンゾヴェー・ハルシュキ',
    landmark: 'スピシュ城・高タトラ山脈',
    trivia: '人口あたりの「お城の数」が世界一！小さな国に600以上ものお城や館があるよ。',
    flag: { type: 'h3', colors: ['#ffffff', '#0b4ea2', '#ee1c25'], emblem: 'sk_crest' }
  },
  {
    id: 'HU', name: 'ハンガリー', region: 'europe', rarity: 'rare',
    capital: 'ブダペスト', specialty: 'パプリカ・ヘレンド磁器・温泉', food: 'グヤーシュ・ラーンゴシュ',
    landmark: '国会議事堂・ドナウ川の夜景・セーチェーニ温泉',
    trivia: 'みんなが遊んだことのある「ルービックキューブ」を発明したのはハンガリーの先生だよ！',
    flag: { type: 'h3', colors: ['#cd2a3e', '#ffffff', '#436f4d'] }
  },
  {
    id: 'RO', name: 'ルーマニア', region: 'europe', rarity: 'common',
    capital: 'ブカレスト', specialty: '刺繍ブラウス・はちみつ・木材', food: 'サルマーレ（ロールキャベツ）・パパナシ',
    landmark: 'ブラン城（ドラキュラ城）・シギショアラ',
    trivia: 'ドラキュラ伯爵のモデルになった伝説の「ブラン城」が山の上にそびえ立っているよ！',
    flag: { type: 'v3', colors: ['#002b7f', '#fcd116', '#ce1126'] }
  },
  {
    id: 'BG', name: 'ブルガリア', region: 'europe', rarity: 'common',
    capital: 'ソフィア', specialty: 'バラのオイル・ヨーグルト・はちみつ', food: 'ブルガリアヨーグルト・バニツァ',
    landmark: 'リラの僧院・バラの谷',
    trivia: 'ヨーグルトとバラの国！ちなみにブルガリアでは首を「横にふる」のが「YES（はい）」なんだよ！',
    flag: { type: 'h3', colors: ['#ffffff', '#00966e', '#d62612'] }
  },
  {
    id: 'GR', name: 'ギリシャ', region: 'europe', rarity: 'super_rare', pbId: 'greece_ball',
    capital: 'アテネ', specialty: 'オリーブオイル・はちみつ・海綿', food: 'ムサカ・スブラキ・ギリシャヨーグルト',
    landmark: 'パルテノン神殿・サントリーニ島・メテオラ',
    trivia: 'オリンピックが生まれた国！真っ白な建物と青い屋根が並ぶサントリーニ島が絶景だよ。',
    flag: { type: 'greece', blue: '#0d5eaf', white: '#ffffff' }
  },
  {
    id: 'HR', name: 'クロアチア', region: 'europe', rarity: 'rare',
    capital: 'ザグレブ', specialty: 'トリュフ・ネクタイ・オリーブオイル', food: 'シーフードリゾット・シュトゥルクリ',
    landmark: 'ドブロブニク旧市街・プリトヴィツェ湖群国立公園',
    trivia: '実は「ネクタイ」の発祥地！また101匹わんちゃんの「ダルメシアン」のふるさとでもあるよ。',
    flag: { type: 'h3', colors: ['#ff0000', '#ffffff', '#171796'], emblem: 'hr_crest' }
  },
  {
    id: 'SI', name: 'スロベニア', region: 'europe', rarity: 'common',
    capital: 'リュブリャナ', specialty: 'はちみつ・クリスタル・ワイン', food: 'クレムシュニッタ（クリームケーキ）',
    landmark: 'ブレッド湖・ポストイナ鍾乳洞',
    trivia: '国名（SLOVENIA）の中に「LOVE」が入っているよ！湖に浮かぶ教会の島が絵本のよう。',
    flag: { type: 'h3', colors: ['#ffffff', '#005da4', '#ed1c24'], emblem: 'si_crest' }
  },
  {
    id: 'RS', name: 'セルビア', region: 'europe', rarity: 'common',
    capital: 'ベオグラード', specialty: 'ラズベリー・プラム・テニス選手', food: 'チェヴァプチチ・プリェスカヴィツァ',
    landmark: 'カレメグダン要塞・ストゥデニツァ修道院',
    trivia: '世界トップクラスのラズベリー産地！偉大な発明家ニコラ・テスラのルーツでもあるよ。',
    flag: { type: 'h3', colors: ['#c6363c', '#0c4076', '#ffffff'], emblem: 'gold_emblem' }
  },
  {
    id: 'BA', name: 'ボスニア・ヘルツェゴビナ', region: 'europe', rarity: 'common',
    capital: 'サラエボ', specialty: '銅細工・コーヒー器具・じゅうたん', food: 'チェヴァピ・ブレク',
    landmark: 'モスタルの古い橋（スタリ・モスト）',
    trivia: 'エメラルド色の川にかかる美しいアーチ型の石橋がシンボルだよ！',
    flag: { type: 'ba', blue: '#002395', yellow: '#fecb00' }
  },
  {
    id: 'ME', name: 'モンテネグロ', region: 'europe', rarity: 'common',
    capital: 'ポドゴリツァ', specialty: '生ハム・オリーブ・はちみつ', food: 'ニェグシ生ハム・シーフード',
    landmark: 'コトル湾・ドゥルミトル国立公園',
    trivia: '国名は「黒い山」という意味！深い森の山と青いアドリア海がすぐ隣にある絶景の国だよ。',
    flag: { type: 'frame', outer: '#d4af37', inner: '#c40308', emblem: 'eagle_gold' }
  },
  {
    id: 'MK', name: '北マケドニア', region: 'europe', rarity: 'common',
    capital: 'スコピエ', specialty: 'パプリカ・オフリド真珠・ワイン', food: 'タヴチェ・グラフチェ（豆料理）',
    landmark: 'オフリド湖（ヨーロッパ最古級の湖）',
    trivia: '国旗にまぶしく広がる太陽の光が描かれているよ！透明度の高いオフリド湖が有名。',
    flag: { type: 'sun_rays', bg: '#d20000', color: '#ffe600' }
  },
  {
    id: 'AL', name: 'アルバニア', region: 'europe', rarity: 'common',
    capital: 'ティラナ', specialty: 'オリーブオイル・ハーブ・手織り絨毯', food: 'ブレク・タヴェ・コシ',
    landmark: 'ベラト（千の窓の街）・ブトリント遺跡',
    trivia: '「ワシの国」という意味の名前で、真っ赤な国旗にカッコいい黒い双頭のワシが描かれているよ！',
    flag: { type: 'solid_emblem', bg: '#e41e20', emblem: 'eagle_black' }
  },
  {
    id: 'UA', name: 'ウクライナ', region: 'europe', rarity: 'rare',
    capital: 'キーウ', specialty: 'ひまわり油・小麦・伝統刺繍', food: 'ボルシチ・ヴァレニキ（水餃子）',
    landmark: '聖ソフィア大聖堂・愛のトンネル',
    trivia: '国旗の青は広い空、黄色は一面に広がる麦畑やひまわり畑を表しているんだよ！',
    flag: { type: 'h2', colors: ['#005bbb', '#ffd500'] }
  },
  {
    id: 'BY', name: 'ベラルーシ', region: 'europe', rarity: 'common',
    capital: 'ミンスク', specialty: 'リネン・じゃがいも・大型トラック', food: 'ドラニキ（じゃがいもパンケーキ）',
    landmark: 'ミール城・ビャウォヴィエジャの森',
    trivia: 'ヨーロッパバイソンが暮らす太古の森が残っているよ！国旗の左端に可愛い織物模様があるんだ。',
    flag: { type: 'by', red: '#d22730', green: '#009739' }
  },
  {
    id: 'MD', name: 'モルドバ', region: 'europe', rarity: 'common',
    capital: 'キシナウ', specialty: 'ぶどう・クルミ・はちみつ', food: 'ママリガ・プラチンタ（パイ）',
    landmark: 'オルヘイ・ヴェキ・世界最大級の地下ワイン貯蔵庫',
    trivia: '地下に何十キロも続く迷路みたいな巨大な貯蔵庫があって、車で走れるほど広いんだよ！',
    flag: { type: 'v3', colors: ['#0046ae', '#ffd200', '#cc092f'], emblem: 'gold_emblem' }
  },
  {
    id: 'RU', name: 'ロシア', region: 'europe', rarity: 'super_rare', pbId: 'russia',
    capital: 'モスクワ', specialty: 'マトリョーシカ・宇宙技術・天然ガス', food: 'ピロシキ・ビーフストロガノフ・ブリヌイ',
    landmark: '赤の広場（聖ワシリイ大聖堂）・バイカル湖',
    trivia: '世界でいちばん面積が大きい国！世界一深い湖「バイカル湖」や、世界初の人工衛星でも有名だよ。',
    flag: { type: 'h3', colors: ['#ffffff', '#0039a6', '#d52b1e'] }
  }
];
