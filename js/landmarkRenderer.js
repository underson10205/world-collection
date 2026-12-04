// World Collection - Hand-Crafted World Landmark Illustrations on the Map (Canvas2D)
window.WC_LANDMARKS = (() => {
  const GEO = window.WC_GEO;
  const INK = '#1e293b';

  const LANDMARKS = [
    { id: 'tokyo_tower_fuji', name: '富士山・東京タワー', lon: 144.5, lat: 36.2 },
    { id: 'great_wall',       name: '万里の長城',         lon: 111.0, lat: 43.5 },
    { id: 'taj_mahal',        name: 'タージ・マハル',     lon: 81.5,  lat: 26.5 },
    { id: 'burj_khalifa',     name: 'ブルジュ・ハリファ', lon: 52.0,  lat: 22.0 },
    { id: 'eiffel_tower',     name: 'エッフェル塔',       lon: 4.5,   lat: 46.2 },
    { id: 'big_ben',          name: 'ビッグ・ベン',       lon: -4.2,  lat: 54.0 },
    { id: 'pisa_tower',       name: 'ピサの斜塔',         lon: 15.5,  lat: 43.2 },
    { id: 'st_basil',         name: '聖ワシリイ大聖堂',   lon: 44.0,  lat: 58.0 },
    { id: 'pyramids',         name: 'ピラミッド',         lon: 28.5,  lat: 28.5 },
    { id: 'sahara',           name: 'サハラ砂漠',         lon: 10.0,  lat: 23.0 },
    { id: 'kilimanjaro',      name: 'サファリ・キリマンジャロ', lon: 31.5, lat: -5.5 },
    { id: 'statue_liberty',   name: '自由の女神',         lon: -68.5, lat: 39.0 },
    { id: 'maya_cactus',      name: 'マヤ遺跡・サボテン', lon: -103.5,lat: 23.0 },
    { id: 'christ_redeemer',  name: 'キリスト像',         lon: -40.0, lat: -17.0 },
    { id: 'moai',             name: 'モアイ像',           lon: -109.0,lat: -27.0 },
    { id: 'uluru',            name: 'エアーズロック',     lon: 131.0, lat: -25.0 },
    { id: 'opera_house',      name: 'オペラハウス',       lon: 156.5, lat: -31.5 }
  ];

  const PROJECTED = LANDMARKS.map(l => {
    const [x, y] = GEO.project(l.lon, l.lat);
    return { ...l, x, y };
  });

  function drawOne(ctx, l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    switch (l.id) {
      case 'tokyo_tower_fuji': {
        // Mt. Fuji
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath(); ctx.moveTo(-36, 12); ctx.lineTo(-14, -22); ctx.lineTo(-6, -22); ctx.lineTo(16, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(-6, -22); ctx.lineTo(-1, -10); ctx.lineTo(-7, -13); ctx.lineTo(-10, -9); ctx.lineTo(-14, -13); ctx.lineTo(-19, -10); ctx.closePath();
        ctx.fill();
        // Tokyo Tower (red & white!)
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(22, -30); ctx.lineTo(32, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(16, -8, 12, 6);
        ctx.fillRect(19, -20, 6, 5);
        break;
      }
      case 'great_wall': {
        ctx.fillStyle = '#d6d3d1';
        ctx.beginPath();
        ctx.moveTo(-34, 10); ctx.quadraticCurveTo(-12, -10, 4, 2); ctx.quadraticCurveTo(20, 12, 34, -6);
        ctx.lineTo(34, 6); ctx.quadraticCurveTo(20, 22, 4, 12); ctx.quadraticCurveTo(-12, 2, -34, 20);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Watchtower
        ctx.fillStyle = '#a8a29e';
        ctx.fillRect(-6, -14, 14, 18); ctx.strokeRect(-6, -14, 14, 18);
        ctx.fillRect(-8, -18, 4, 4); ctx.fillRect(-1, -18, 4, 4); ctx.fillRect(6, -18, 4, 4);
        break;
      }
      case 'taj_mahal': {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-24, -4, 48, 18); ctx.strokeRect(-24, -4, 48, 18);
        // Main onion dome
        ctx.beginPath(); ctx.arc(0, -10, 14, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, -32); ctx.stroke();
        // Minarets
        ctx.fillRect(-32, -16, 6, 30); ctx.strokeRect(-32, -16, 6, 30);
        ctx.fillRect(26, -16, 6, 30); ctx.strokeRect(26, -16, 6, 30);
        // Arch door
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(0, 14, 7, Math.PI, 0); ctx.fill();
        break;
      }
      case 'burj_khalifa': {
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(-12, 16); ctx.lineTo(-8, -8); ctx.lineTo(-4, -24); ctx.lineTo(0, -42);
        ctx.lineTo(4, -24); ctx.lineTo(8, -8); ctx.lineTo(12, 16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#0284c7';
        ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, 14); ctx.stroke();
        break;
      }
      case 'eiffel_tower': {
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(-18, 16); ctx.quadraticCurveTo(-6, -2, -2, -34); ctx.lineTo(2, -34);
        ctx.quadraticCurveTo(6, -2, 18, 16); ctx.lineTo(9, 16);
        ctx.arc(0, 16, 9, 0, Math.PI, true);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-9, -4, 18, 4); ctx.strokeRect(-9, -4, 18, 4);
        break;
      }
      case 'big_ben': {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-9, -20, 18, 36); ctx.strokeRect(-9, -20, 18, 36);
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(0, -36); ctx.lineTo(10, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, -10, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -14); ctx.moveTo(0, -10); ctx.lineTo(3, -10); ctx.stroke();
        break;
      }
      case 'pisa_tower': {
        ctx.save();
        ctx.rotate(0.18);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-9, -26, 18, 40); ctx.strokeRect(-9, -26, 18, 40);
        for (let y = -18; y <= 6; y += 8) {
          ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(9, y); ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'st_basil': {
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-20, -4, 40, 20); ctx.strokeRect(-20, -4, 40, 20);
        // Colorful onion domes
        const domes = [[-14, -12, '#ef4444'], [0, -20, '#3b82f6'], [14, -12, '#22c55e']];
        for (const [dx, dy, col] of domes) {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(dx, dy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(dx, dy - 8); ctx.lineTo(dx, dy - 15); ctx.stroke();
        }
        break;
      }
      case 'pyramids': {
        // Back pyramid
        ctx.fillStyle = '#eab308';
        ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(18, -18); ctx.lineTo(36, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Front big pyramid
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(-34, 14); ctx.lineTo(-8, -24); ctx.lineTo(18, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Shadow side
        ctx.fillStyle = 'rgba(180, 83, 9, 0.25)';
        ctx.beginPath(); ctx.moveTo(-8, -24); ctx.lineTo(18, 14); ctx.lineTo(-2, 14); ctx.closePath(); ctx.fill();
        break;
      }
      case 'sahara': {
        // Golden sand dunes
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-38, 14); ctx.quadraticCurveTo(-18, -12, 2, 6); ctx.quadraticCurveTo(22, -14, 38, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Oasis pond
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(12, 10, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
        // Palm tree
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(22, 8); ctx.quadraticCurveTo(26, -6, 22, -16); ctx.stroke();
        ctx.fillStyle = '#16a34a';
        ctx.beginPath(); ctx.ellipse(15, -16, 8, 3, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(29, -16, 8, 3, 0.3, 0, Math.PI * 2); ctx.fill();
        // Cute camel silhouette
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.ellipse(-18, 2, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-18, -3, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-28, -4, 3.5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'kilimanjaro': {
        // Mountain
        ctx.fillStyle = '#78716c';
        ctx.beginPath(); ctx.moveTo(-32, 14); ctx.lineTo(-10, -20); ctx.lineTo(8, -20); ctx.lineTo(28, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(8, -20); ctx.lineTo(12, -10); ctx.lineTo(-14, -10); ctx.closePath(); ctx.fill();
        // Cute giraffe!
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(22, 14); ctx.lineTo(22, -10); ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.ellipse(18, 4, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(24, -12, 4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'statue_liberty': {
        // Pedestal
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(-10, 4, 20, 12); ctx.strokeRect(-10, 4, 20, 12);
        // Mint green statue
        ctx.fillStyle = '#34d399';
        ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-5, -18); ctx.lineTo(5, -18); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -22, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Raised torch arm + golden flame
        ctx.beginPath(); ctx.moveTo(4, -16); ctx.lineTo(10, -30); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(10, -33, 4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'maya_cactus': {
        // Stepped Mayan pyramid
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(-26, 4, 32, 10); ctx.strokeRect(-26, 4, 32, 10);
        ctx.fillRect(-21, -5, 22, 9); ctx.strokeRect(-21, -5, 22, 9);
        ctx.fillRect(-16, -13, 12, 8); ctx.strokeRect(-16, -13, 12, 8);
        // Cute green cactus
        ctx.strokeStyle = '#15803d'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(18, 12); ctx.lineTo(18, -14); ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(11, 0); ctx.lineTo(11, -8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(25, -4); ctx.lineTo(25, -11); ctx.stroke();
        break;
      }
      case 'christ_redeemer': {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-5, -20, 10, 34); ctx.strokeRect(-5, -20, 10, 34);
        ctx.fillRect(-22, -16, 44, 7); ctx.strokeRect(-22, -16, 44, 7);
        ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }
      case 'moai': {
        // Easter Island Moai statue!
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(-10, 16); ctx.lineTo(-12, -22); ctx.lineTo(10, -24); ctx.lineTo(12, 16); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Iconic nose & brow
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-10, -14, 14, 4);
        ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(-6, 2); ctx.lineTo(2, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      }
      case 'uluru': {
        // Ayers Rock (Uluru) - iconic glowing terracotta monolith!
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(-36, 14);
        ctx.quadraticCurveTo(-32, -14, -10, -16);
        ctx.lineTo(14, -14);
        ctx.quadraticCurveTo(32, -10, 36, 14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Warm highlight ridge
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.ellipse(-4, -4, 18, 5, -0.08, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'opera_house': {
        // Sydney Opera House white sails!
        ctx.fillStyle = '#ffffff';
        for (const [ox, h] of [[-18, 22], [-4, 28], [12, 20]]) {
          ctx.beginPath();
          ctx.moveTo(ox - 10, 12);
          ctx.quadraticCurveTo(ox - 6, 12 - h, ox + 12, 12 - h * 0.85);
          ctx.quadraticCurveTo(ox + 6, 12 - h * 0.2, ox + 10, 12);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        break;
      }
    }

    // Neat small label tag below landmark
    ctx.font = '800 11px "M PLUS Rounded 1c", system-ui, sans-serif';
    const tw = ctx.measureText(l.name).width + 10;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath(); ctx.roundRect(-tw / 2, 19, tw, 17, 6); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.name, 0, 27.5);

    ctx.restore();
  }

  function drawAll(ctx) {
    for (const l of PROJECTED) {
      drawOne(ctx, l);
    }
  }

  return { drawAll, LANDMARKS };
})();
