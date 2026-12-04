// World Collection - Countries Data Part 3: North America (23), South America (12), Oceania (14) = 49 countries
window.WC_COUNTRIES_PART3 = [
  // ================= NORTH AMERICA (23) =================
  {
    id: 'US', name: 'アメリカ合衆国', region: 'north_america', rarity: 'legend', pbId: 'usa',
    capital: 'ワシントンD.C.', specialty: '映画・宇宙開発・ジーンズ・IT', food: 'ハンバーガー・ホットドッグ・アップルパイ',
    landmark: '自由の女神・グランドキャニオン・イエローストーン',
    trivia: '国旗の星の数は50個（州の数）！人類で初めて月に行ったアポロ計画の国だよ！',
    flag: { type: 'usa' }
  },
  {
    id: 'CA', name: 'カナダ', region: 'north_america', rarity: 'super_rare', pbId: 'canada',
    capital: 'オタワ', specialty: 'メープルシロップ・サーモン・木材', food: 'プーティン・パンケーキ（メープルがけ）',
    landmark: 'ナイアガラの滝・バンフ国立公園・イエローナイフ（オーロラ）',
    trivia: '国旗の真ん中は「サトウカエデの葉」！世界のメープルシロップの約7割がカナダで作られているよ！',
    flag: { type: 'ca', red: '#ff0000', white: '#ffffff' }
  },
  {
    id: 'MX', name: 'メキシコ', region: 'north_america', rarity: 'super_rare', pbId: 'mexico',
    capital: 'メキシコシティ', specialty: 'アボカド・シルバー雑貨・サボテン', food: 'タコス・ワカモレ・チュロス',
    landmark: 'チチェン・イッツァ遺跡・テオティワカン・セノーテ',
    trivia: 'チョコレートの原料カカオやトマト、とうもろこしのふるさと！カラフルな「死者の日」のお祭りも有名だよ。',
    flag: { type: 'v3', colors: ['#006847', '#ffffff', '#ce1126'], emblem: 'mx_eagle' }
  },
  {
    id: 'GT', name: 'グアテマラ', region: 'north_america', rarity: 'common',
    capital: 'グアテマラシティ', specialty: 'コーヒー・カラフルな織物・ヒスイ', food: 'ペピアン・トルティーヤ',
    landmark: 'ティカル遺跡（マヤ文明）・アンティグア',
    trivia: 'ジャングルの中からマヤ文明のピラミッドが顔を出すよ！美しい鳥「ケツァール」が国のシンボルなんだ。',
    flag: { type: 'v3', colors: ['#4997d0', '#ffffff', '#4997d0'], emblem: 'gold_emblem' }
  },
  {
    id: 'BZ', name: 'ベリーズ', region: 'north_america', rarity: 'rare',
    capital: 'ベルモパン', specialty: 'サトウキビ・バナナ・サンゴ礁', food: 'ライス＆ビーンズ・フライジャック',
    landmark: 'グレート・ブルーホール（海の巨大な青い穴）',
    trivia: '海の中にまん丸い真っ青な穴が空いている「グレート・ブルーホール」は宇宙からも見えるんだよ！',
    flag: { type: 'bz', blue: '#171696', red: '#d90f19' }
  },
  {
    id: 'HN', name: 'ホンジュラス', region: 'north_america', rarity: 'common',
    capital: 'テグシガルパ', specialty: 'バナナ・コーヒー・メロン', food: 'バレアダ・ソパ・デ・カラコル',
    landmark: 'コパンのマヤ遺跡・ロアタン島',
    trivia: '国旗の5つの星は中央アメリカの5つの国のつながりを表しているよ。バナナの名産地なんだ！',
    flag: { type: 'h3', colors: ['#00bce4', '#ffffff', '#00bce4'], emblem: 'hn_stars' }
  },
  {
    id: 'SV', name: 'エルサルバドル', region: 'north_america', rarity: 'common',
    capital: 'サンサルバドル', specialty: 'コーヒー・サーフィン・藍染め', food: 'ププサ（具入り焼きトルティーヤ）',
    landmark: 'ホヤ・デ・セレン遺跡・サンタ・アナ火山',
    trivia: '小さな国の中に20以上の火山がある「火山の国」！もっちり美味しい「ププサ」が国民食だよ。',
    flag: { type: 'h3', colors: ['#0f47af', '#ffffff', '#0f47af'], emblem: 'gold_emblem' }
  },
  {
    id: 'NI', name: 'ニカラグア', region: 'north_america', rarity: 'common',
    capital: 'マナグア', specialty: 'コーヒー・カカオ・牛肉', food: 'ガジョ・ピント（豆ご飯）・ビゴロン',
    landmark: 'ニカラグア湖・オメテペ島（湖の中の火山島）',
    trivia: '巨大な湖の中に2つの火山がくっついた「ひょうたん型の島」があるよ！湖にサメがいることでも有名！',
    flag: { type: 'h3', colors: ['#0067c6', '#ffffff', '#0067c6'], emblem: 'ni_triangle' }
  },
  {
    id: 'CR', name: 'コスタリカ', region: 'north_america', rarity: 'rare',
    capital: 'サンホセ', specialty: 'コーヒー・バナナ・エコツーリズム', food: 'ガジョ・ピント・カサード',
    landmark: 'モンテベルデ雲霧林・アレナル火山',
    trivia: 'ナマケモノやオオハシなど世界中の生き物の約5%が集まる自然の楽園！軍隊を持たない平和な国だよ。',
    flag: { type: 'h5', colors: ['#002b7f', '#ffffff', '#ce1126', '#ffffff', '#002b7f'], ratios: [1, 1, 2, 1, 1] }
  },
  {
    id: 'PA', name: 'パナマ', region: 'north_america', rarity: 'rare',
    capital: 'パナマシティ', specialty: 'ゲイシャコーヒー・パナマ運河・モラ刺繍', food: 'サンコチョ・セビーチェ',
    landmark: 'パナマ運河・カスコ・ビエホ',
    trivia: '太平洋と大西洋を船でショートカットできる「パナマ運河」があるよ！水位をエレベーターみたいに上下させるんだ。',
    flag: { type: 'pa' }
  },
  {
    id: 'CU', name: 'キューバ', region: 'north_america', rarity: 'rare',
    capital: 'ハバナ', specialty: '音楽（サルサ）・野球・サトウキビ', food: 'モロス・イ・クリスティアノス・キューバサンド',
    landmark: 'ハバナ旧市街・バラデロビーチ',
    trivia: 'カラフルなクラシックカーが今も現役で走っているよ！野球がとても強くて、世界最小の鳥「マメハチドリ」も住んでいるんだ。',
    flag: { type: 'cu' }
  },
  {
    id: 'JM', name: 'ジャマイカ', region: 'north_america', rarity: 'rare',
    capital: 'キングストン', specialty: 'ブルーマウンテンコーヒー・レゲエ音楽・陸上短距離', food: 'ジャークチキン・パティ',
    landmark: 'ダンズリバーの滝・ブルーマウンテン山脈',
    trivia: '世界の国旗の中で唯一「赤・白・青」の3色が1つも使われていない国旗なんだよ！短距離走がめちゃくちゃ速い！',
    flag: { type: 'jm' }
  },
  {
    id: 'HT', name: 'ハイチ', region: 'north_america', rarity: 'common',
    capital: 'ポルトープランス', specialty: 'アート絵画・コーヒー・マンゴー', food: 'グリオ・ジュムースープ',
    landmark: 'シタデル・ラフェリエール要塞',
    trivia: '山の上にある巨大な石の要塞「シタデル」が世界遺産！鮮やかな色づかいのハイチ絵画がとても人気だよ。',
    flag: { type: 'h2', colors: ['#00209f', '#d21034'], emblem: 'ht_box' }
  },
  {
    id: 'DO', name: 'ドミニカ共和国', region: 'north_america', rarity: 'common',
    capital: 'サントドミンゴ', specialty: '野球選手・ラリマー（青い石）・カカオ', food: 'ラ・バンデラ・マングー',
    landmark: 'サントドミンゴ植民都市・プンタ・カナ',
    trivia: '大リーグで活躍する超スター野球選手をたくさん生み出している野球大国！カリブ海の青い宝石ラリマーも名産だよ。',
    flag: { type: 'do' }
  },
  {
    id: 'BS', name: 'バハマ', region: 'north_america', rarity: 'rare',
    capital: 'ナッソー', specialty: 'ピンクサンドビーチ・巻貝（コンク貝）', food: 'コンクフリッター・ロックロブスター',
    landmark: 'ピッグビーチ（泳ぐブタの島）・エグズーマ諸島',
    trivia: '透き通った海で野生のブタさんがスイスイ泳いでいる「ピッグビーチ」が世界中で大人気だよ！',
    flag: { type: 'chevron3', colors: ['#00778b', '#ffc72c', '#00778b'], tri: '#000000' }
  },
  {
    id: 'BB', name: 'バルバドス', region: 'north_america', rarity: 'common',
    capital: 'ブリッジタウン', specialty: 'トビウオ・サトウキビ・サンゴの島', food: 'クークーとトビウオ料理',
    landmark: 'ブリッジタウン歴史地区・ハリソン洞窟',
    trivia: '国旗の真ん中に海の神ポセイドンの「三つまたの槍（トライデント）」が描かれているカッコいい国旗だよ！',
    flag: { type: 'v3', colors: ['#00267f', '#ffc726', '#00267f'], emblem: 'trident_black' }
  },
  {
    id: 'TT', name: 'トリニダード・トバゴ', region: 'north_america', rarity: 'common',
    capital: 'ポートオブスペイン', specialty: 'スティールパン（楽器）・カカオ・天然ガス', food: 'ダブルス・ベイク＆シャーク',
    landmark: 'ピッチ湖（天然アスファルトの湖）・カーニバル',
    trivia: 'ドラム缶から作られたキラキラした音色の楽器「スティールパン」が生まれた音楽の島だよ！',
    flag: { type: 'diag_band', tl: '#ce1126', br: '#ce1126', band: '#000000', border: '#ffffff', reverse: true }
  },
  {
    id: 'KN', name: 'セントクリストファー・ネイビス', region: 'north_america', rarity: 'common',
    capital: 'バセテール', specialty: 'サトウキビ・観光鉄道', food: 'ゴートウォーター・ソルトフィッシュ',
    landmark: 'ブリムストーン・ヒル要塞国立公園',
    trivia: 'アメリカ大陸の中でいちばん面積が小さい国！島をぐるっと一周する可愛い観光列車が走っているよ。',
    flag: { type: 'kn' }
  },
  {
    id: 'AG', name: 'アンティグア・バーブーダ', region: 'north_america', rarity: 'common',
    capital: 'セントジョンズ', specialty: 'ブラックパイナップル・ヨット', food: 'フンジー＆ペッパーポット',
    landmark: 'ネルソンズ・ドックヤード・365のビーチ',
    trivia: 'なんとビーチが365カ所もあって、「1年間まいにち違うビーチで泳げる島」と言われているよ！',
    flag: { type: 'ag' }
  },
  {
    id: 'DM', name: 'ドミニカ国', region: 'north_america', rarity: 'rare',
    capital: 'ロゾー', specialty: '温泉・バナナ・クジラ観察', food: 'マウンテンチキン・カラールースープ',
    landmark: 'モーン・トロワ・ピトン国立公園（沸騰する湖）',
    trivia: '国旗にめずらしい「紫色」が使われているよ！紫のオウム（ミカドボウシインコ）が描かれているんだ！',
    flag: { type: 'dm' }
  },
  {
    id: 'LC', name: 'セントルシア', region: 'north_america', rarity: 'rare',
    capital: 'カストリーズ', specialty: 'バナナ・カカオ・火山リゾート', food: 'グリーンフィグ＆ソルトフィッシュ',
    landmark: 'ピトン山（双子の三角山）',
    trivia: '国旗の真ん中の大きな三角形は、海にそびえる美しい双子の山「ピトン山」をデザインしたものなんだよ！',
    flag: { type: 'lc' }
  },
  {
    id: 'VC', name: 'セントビンセント・グレナディーン', region: 'north_america', rarity: 'common',
    capital: 'キングスタウン', specialty: 'バナナ・アロールート（くず粉）', food: 'ローストブレッドフルーツ＆フライドフィッシュ',
    landmark: 'トバゴ・ケイズ（ウミガメの海）',
    trivia: '国旗の真ん中に3つの緑のひし形が「V」の形に並んでいるよ！カリブの海賊映画のロケ地にもなったんだ。',
    flag: { type: 'v3', colors: ['#0072c6', '#fcd116', '#009e60'], ratios: [1, 2, 1], emblem: 'vc_diamonds' }
  },
  {
    id: 'GD', name: 'グレナダ', region: 'north_america', rarity: 'common',
    capital: 'セントジョージズ', specialty: 'ナツメグ（スパイス）・チョコレート', food: 'オイルダウン（煮込み料理）',
    landmark: '世界初の海中彫刻公園・グランドアンスビーチ',
    trivia: '「スパイスの島」と呼ばれ、なんと国旗の左側に「ナツメグ」の実が描かれているんだよ！',
    flag: { type: 'gd' }
  },

  // ================= SOUTH AMERICA (12) =================
  {
    id: 'BR', name: 'ブラジル', region: 'south_america', rarity: 'legend', pbId: 'brazil_ball',
    capital: 'ブラジリア', specialty: 'コーヒー（世界一！）・サッカー・サンバ', food: 'シュラスコ・ポン・デ・ケージョ・アサイー',
    landmark: 'アマゾン熱帯雨林・イグアスの滝・コルコバードのキリスト像',
    trivia: 'サッカーW杯の最多優勝国！地球最大のジャングル「アマゾン」にはピンク色のイルカも住んでいるよ！',
    flag: { type: 'br' }
  },
  {
    id: 'AR', name: 'アルゼンチン', region: 'south_america', rarity: 'super_rare', pbId: 'argentina_ball',
    capital: 'ブエノスアイレス', specialty: '牛肉・タンゴ・サッカー・恐竜化石', food: 'アサード（ステーキ）・エンパナーダ・アルファホール',
    landmark: 'ペリト・モレノ氷河・イグアスの滝・パタゴニア',
    trivia: '世界最大級の恐竜「アルゼンチノサウルス」の化石が見つかった恐竜大国！国旗の太陽には顔があるよ！',
    flag: { type: 'h3', colors: ['#74acdf', '#ffffff', '#74acdf'], emblem: 'sun_gold' }
  },
  {
    id: 'CL', name: 'チリ', region: 'south_america', rarity: 'super_rare',
    capital: 'サンティアゴ', specialty: '銅（世界一！）・サーモン・ぶどう・天体観測', food: 'エンパナーダ・カスエラ',
    landmark: 'イースター島のモアイ像・アタカマ砂漠・パイネ国立公園',
    trivia: '南北に4,300kmも細長〜い国！謎の巨石像「モアイ」があるイースター島もチリなんだよ！',
    flag: { type: 'cl' }
  },
  {
    id: 'PE', name: 'ペルー', region: 'south_america', rarity: 'legend',
    capital: 'リマ', specialty: 'アルパカの毛織物・じゃがいも・カカオ', food: 'セビーチェ・ロモ・サルタード',
    landmark: 'マチュ・ピチュ（天空都市）・ナスカの地上絵・レインボーマウンテン',
    trivia: '実は「じゃがいも」のふるさとで、ペルーには3,000種類以上のじゃがいもがあるんだよ！アルパカもいっぱい！',
    flag: { type: 'v3', colors: ['#d91023', '#ffffff', '#d91023'] }
  },
  {
    id: 'CO', name: 'コロンビア', region: 'south_america', rarity: 'rare', pbId: 'colombia_ball',
    capital: 'ボゴタ', specialty: 'エメラルド（世界一！）・コーヒー・切り花', food: 'アレパ・バンデハ・パイサ',
    landmark: 'カルタヘナ旧市街・キャニョ・クリスタレス（五色の川）',
    trivia: '世界でいちばん鳥の種類が多い国！季節になると川が赤・黄・緑の5色に輝く「五色の川」があるよ！',
    flag: { type: 'h3', colors: ['#fcd116', '#003893', '#ce1126'], ratios: [2, 1, 1] }
  },
  {
    id: 'VE', name: 'ベネズエラ', region: 'south_america', rarity: 'rare',
    capital: 'カラカス', specialty: '石油・カカオ・野球', food: 'アレパ・カチャパ',
    landmark: 'エンジェルフォール（世界一落差のある滝）・ロライマ山',
    trivia: '落差979mもある世界一高い滝「エンジェルフォール」があるよ！落ちる途中で水が霧になっちゃうんだって！',
    flag: { type: 'h3', colors: ['#ffcc00', '#00247d', '#cf142b'], emblem: 've_stars' }
  },
  {
    id: 'EC', name: 'エクアドル', region: 'south_america', rarity: 'super_rare',
    capital: 'キト', specialty: 'バナナ・バラ・パナマ帽・カカオ', food: 'セビーチェ・ロクロ（じゃがいもスープ）',
    landmark: 'ガラパゴス諸島（ゾウガメ・イグアナ）・赤道記念碑',
    trivia: '国名はスペイン語で「赤道」！ゾウガメやウミイグアナが住む奇跡の島「ガラパゴス諸島」があるよ！',
    flag: { type: 'h3', colors: ['#ffd100', '#0033a0', '#ef3340'], ratios: [2, 1, 1], emblem: 'gold_emblem' }
  },
  {
    id: 'BO', name: 'ボリビア', region: 'south_america', rarity: 'super_rare',
    capital: 'スクレ（憲法上）／ラパス', specialty: 'リチウム・キヌア・リャマ織物', food: 'サルテーニャ・シルパンチョ',
    landmark: 'ウユニ塩湖（天空の鏡）・チチカカ湖',
    trivia: '雨季になると空がぜんぶ地面に映る「ウユニ塩湖」は、まるで空の中を歩いているみたいだよ！',
    flag: { type: 'h3', colors: ['#d52b1e', '#f9e300', '#007934'] }
  },
  {
    id: 'PY', name: 'パラグアイ', region: 'south_america', rarity: 'common',
    capital: 'アスンシオン', specialty: 'ニャンドゥティ（虹色のレース）・大豆・マテ茶', food: 'チパ（チーズパン）・ソパ・パラグアヤ',
    landmark: 'イタイプ・ダム・トリニダ遺跡',
    trivia: '世界の国旗で超めずらしい「オモテとウラで真ん中の絵がちがう」国旗なんだよ！',
    flag: { type: 'h3', colors: ['#d52b1e', '#ffffff', '#0038a8'], emblem: 'gold_emblem' }
  },
  {
    id: 'UY', name: 'ウルグアイ', region: 'south_america', rarity: 'rare',
    capital: 'モンテビデオ', specialty: '牛肉・羊毛・アメジスト・サッカー', food: 'チビート（豪華サンド）・アサード',
    landmark: 'コロニア・デル・サクラメント・プンタ・デル・エステ',
    trivia: '第1回サッカーワールドカップが開かれて優勝した国！なんと人口より牛の数のほうが3倍も多いんだよ！',
    flag: { type: 'uy' }
  },
  {
    id: 'GY', name: 'ガイアナ', region: 'south_america', rarity: 'common',
    capital: 'ジョージタウン', specialty: '砂糖・米・ボーキサイト・金', food: 'ペッパーポット・メタムジー',
    landmark: 'カイエトゥールの滝（ジャングルの大瀑布）',
    trivia: '南アメリカで唯一「英語」が公用語の国！国旗の矢印みたいなデザインは「金の矢じり」と呼ばれているよ。',
    flag: { type: 'gy' }
  },
  {
    id: 'SR', name: 'スリナム', region: 'south_america', rarity: 'common',
    capital: 'パラマリボ', specialty: '金・木材・バナナ', food: 'ポン・ロティ・モクシアレシ',
    landmark: 'パラマリボ歴史地区・中央スリナム自然保護区',
    trivia: '国土の90%以上が熱帯雨林で、地球上でいちばん森の割合が高い「緑の宝石」みたいな国なんだよ！',
    flag: { type: 'h5', colors: ['#377e3f', '#ffffff', '#b40a2d', '#ffffff', '#377e3f'], ratios: [2, 1, 4, 1, 2], emblem: 'star_gold' }
  },

  // ================= OCEANIA (14) =================
  {
    id: 'AU', name: 'オーストラリア', region: 'oceania', rarity: 'super_rare',
    capital: 'キャンベラ', specialty: '羊毛・オパール・鉄鉱石・カンガルー', food: 'ミートパイ・ラミントン・オージービーフ',
    landmark: 'オペラハウス・エアーズロック（ウルル）・グレートバリアリーフ',
    trivia: 'カンガルーやコアラ、カモノハシなど不思議な動物がいっぱい！国旗には南十字星が輝いているよ。',
    flag: { type: 'au' }
  },
  {
    id: 'NZ', name: 'ニュージーランド', region: 'oceania', rarity: 'super_rare',
    capital: 'ウェリントン', specialty: 'キウイフルーツ・マヌカハニー・羊毛・ラグビー', food: 'ハンギ料理・ホーキーポーキーアイス・パブロバ',
    landmark: 'ミルフォード・サウンド・テカポ湖の星空・ホビット村',
    trivia: '羽のない丸い鳥「キーウィ」が国のシンボル！人の数より羊の数のほうがずっと多い大自然の国だよ。',
    flag: { type: 'nz' }
  },
  {
    id: 'PG', name: 'パプアニューギニア', region: 'oceania', rarity: 'rare',
    capital: 'ポートモレスビー', specialty: 'コーヒー・カカオ・天然ガス', food: 'ムームー（蒸し焼き料理）',
    landmark: 'ゴロカ・ショー・美しいサンゴ海',
    trivia: 'なんと800種類以上の言葉が話されている世界一ことばが多い国！国旗に「極楽鳥」が描かれているよ！',
    flag: { type: 'pg' }
  },
  {
    id: 'FJ', name: 'フィジー', region: 'oceania', rarity: 'rare',
    capital: 'スバ', specialty: 'ミネラルウォーター・サトウキビ・ラグビー', food: 'ココンダ（魚のマリネ）・ロボ料理',
    landmark: 'ママヌザ諸島・サンゴ礁リゾート',
    trivia: '7人制ラグビーが世界最強クラス！出会ったら「ブラ！（こんにちは）」と笑顔であいさつするよ！',
    flag: { type: 'uk_canton', bg: '#68bfe5', emblem: 'fj_crest' }
  },
  {
    id: 'SB', name: 'ソロモン諸島', region: 'oceania', rarity: 'common',
    capital: 'ホニアラ', specialty: 'マグロ・ココナッツ・木材', food: 'ポイ・焼き魚とタロイモ',
    landmark: '東レンネル（世界最大のサンゴ礁の湖）',
    trivia: '約1,000もの島々が集まった南の楽園！透明度の高い海にカラフルな魚がいっぱい泳いでいるよ。',
    flag: { type: 'sb' }
  },
  {
    id: 'VU', name: 'バヌアツ', region: 'oceania', rarity: 'common',
    capital: 'ポートビラ', specialty: 'カカオ・牛肉・コプラ', food: 'ラップラップ（タロイモ蒸し）',
    landmark: 'ヤスール火山・ブルーホール',
    trivia: 'なんと海の中に潜ってハガキを出せる「水中郵便局」があるユニークな国なんだよ！',
    flag: { type: 'vu' }
  },
  {
    id: 'WS', name: 'サモア', region: 'oceania', rarity: 'common',
    capital: 'アピア', specialty: 'ココナッツオイル・ノニ・ラグビー', food: 'オカ（ココナッツ魚マリネ）・ウム料理',
    landmark: 'ト・スア・オーシャン・トレンチ（天然の巨大プール）',
    trivia: '緑の森の中にぽっかり空いた天然のエメラルド色のプール「ト・スア」が絶景だよ！',
    flag: { type: 'ws' }
  },
  {
    id: 'TO', name: 'トンガ', region: 'oceania', rarity: 'common',
    capital: 'ヌクアロファ', specialty: 'かぼちゃ・バニラ・ラグビー', food: 'オタ・イカ・ル・プル',
    landmark: 'ハアモンガ・ア・マウイ（石の門）・ザトウクジラの海',
    trivia: '世界でいちばん早く新しい1日（朝）がやってくる国の一つ！クジラと一緒に泳げる海でも有名だよ。',
    flag: { type: 'to' }
  },
  {
    id: 'KI', name: 'キリバス', region: 'oceania', rarity: 'rare',
    capital: 'タラワ', specialty: 'マグロ・天日塩・ココナッツ', food: 'パリサ（魚料理）・パンノキの実',
    landmark: 'クリスマス島・フェニックス諸島保護地域',
    trivia: '世界でいちばん早くお正月が来る国！国旗に海から昇る太陽と飛ぶ「グンカンドリ」が描かれているよ。',
    flag: { type: 'ki' }
  },
  {
    id: 'FM', name: 'ミクロネシア連邦', region: 'oceania', rarity: 'common',
    capital: 'パリキール', specialty: 'コショウ・マグロ・伝統カヌー', food: 'サシミ・タロイモ料理',
    landmark: 'ナン・マドール遺跡（海上の石造都市）',
    trivia: '600以上の島々からなり、海の上に巨大な石を積み上げて作られた謎の遺跡「ナン・マドール」があるよ！',
    flag: { type: 'fm' }
  },
  {
    id: 'MH', name: 'マーシャル諸島', region: 'oceania', rarity: 'common',
    capital: 'マジュロ', specialty: 'コプラ・マグロ・工芸品', food: 'パンノキのチップス・焼き魚',
    landmark: 'ビキニ環礁・エメラルドのラグーン',
    trivia: '国旗の24本に輝く大きな星と、オレンジと白の斜めラインがとてもスタイリッシュな島国だよ！',
    flag: { type: 'mh' }
  },
  {
    id: 'PW', name: 'パラオ', region: 'oceania', rarity: 'legend',
    capital: 'ンゲルルムッド', specialty: 'サンゴ礁観光・タロイモ・貝細工', food: 'タロイモ料理・マングローブガニ',
    landmark: 'ロックアイランド群・ジェリーフィッシュレイク（クラゲの湖）',
    trivia: '日本と時差がゼロで国旗も日本とそっくり（青空に満月）！刺さないクラゲと泳げる湖が有名だよ！',
    flag: { type: 'circle', bg: '#0085ca', color: '#ffdd00', radius: 0.3, offsetX: -0.06 }
  },
  {
    id: 'TV', name: 'ツバル', region: 'oceania', rarity: 'rare',
    capital: 'フナフティ', specialty: 'インターネットドメイン「.tv」・切手', food: 'パルサミ・焼き魚',
    landmark: 'フナフティ環礁の青い海',
    trivia: '国のネット住所が「.tv」なので世界中のテレビ局に使われているよ！国旗の9つの星は9つの島を表しているんだ。',
    flag: { type: 'uk_canton', bg: '#5b97b1', emblem: 'tv_stars' }
  },
  {
    id: 'NR', name: 'ナウル', region: 'oceania', rarity: 'rare',
    capital: 'ヤレン（事実上）', specialty: 'リン鉱石・観光PR', food: 'ココナッツフィッシュ・焼きマグロ',
    landmark: 'アニバレ湾・ブアダ・ラグーン',
    trivia: '島国としては世界最小！車で島をぐるっと1周してもたったの30分で終わっちゃう小さな国だよ！',
    flag: { type: 'nr' }
  }
];
