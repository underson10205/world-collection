// World Collection - Universal 193-Country Polandball Canvas2D Renderer
window.WC_BALL = (() => {
  const INK = '#1a1d26';
  const dataUrlCache = new Map();
  const spriteCache = new Map();

  function drawStar(ctx, cx, cy, spikes, outerR, innerR, color, strokeOnly = false) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    if (strokeOnly) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, outerR * 0.22);
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCrescent(ctx, cx, cy, r, color, bgColor, withStar = true) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(cx + r * 0.28, cy, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    if (withStar) {
      drawStar(ctx, cx + r * 0.58, cy, 5, r * 0.36, r * 0.15, color);
    }
    ctx.restore();
  }

  function drawUnionJack(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = '#012169';
    ctx.fillRect(x, y, w, h);

    // White diagonals
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, h * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.stroke();

    // Red diagonals
    ctx.strokeStyle = '#c8102e';
    ctx.lineWidth = Math.max(1.2, h * 0.1);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.stroke();

    // White cross
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y + h * 0.36, w, h * 0.28);
    ctx.fillRect(x + w * 0.38, y, w * 0.24, h);

    // Red cross
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(x, y + h * 0.42, w, h * 0.16);
    ctx.fillRect(x + w * 0.43, y, w * 0.14, h);
    ctx.restore();
  }

  function drawEmblem(ctx, emblem, r, f) {
    if (!emblem) return;
    ctx.save();
    switch (emblem) {
      case 'sun_gold':
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = Math.max(1, r * 0.04);
        ctx.stroke();
        break;
      case 'sun_top_right':
        ctx.fillStyle = '#fad201';
        ctx.beginPath();
        ctx.arc(r * 0.38, -r * 0.35, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'star_white_big':
        drawStar(ctx, 0, 0, 5, r * 0.42, r * 0.17, '#ffffff');
        break;
      case 'star_white_left':
        drawStar(ctx, -r * 0.42, 0, 5, r * 0.18, r * 0.08, '#ffffff');
        break;
      case 'star_red_left':
        drawStar(ctx, -r * 0.42, 0, 5, r * 0.18, r * 0.08, '#d7141a');
        break;
      case 'star_black_left':
        drawStar(ctx, -r * 0.52, 0, 5, r * 0.2, r * 0.08, '#111111');
        break;
      case 'star_gold':
        drawStar(ctx, 0, 0, 5, r * 0.24, r * 0.1, '#fcd116');
        break;
      case 'star_black':
        drawStar(ctx, 0, 0, 5, r * 0.22, r * 0.09, '#111111');
        break;
      case 'star_green':
        drawStar(ctx, 0, 0, 5, r * 0.22, r * 0.09, '#00853f');
        break;
      case 'star_white_canton':
        drawStar(ctx, -r * 0.42, -r * 0.38, 5, r * 0.18, r * 0.08, '#ffffff');
        break;
      case 'two_green_stars':
        drawStar(ctx, -r * 0.24, 0, 5, r * 0.14, r * 0.06, '#007a3d');
        drawStar(ctx, r * 0.24, 0, 5, r * 0.14, r * 0.06, '#007a3d');
        break;
      case 'two_black_stars':
        drawStar(ctx, 0.08 * r, 0, 5, r * 0.14, r * 0.06, '#111111');
        drawStar(ctx, 0.42 * r, 0, 5, r * 0.14, r * 0.06, '#111111');
        break;
      case 'circle_white':
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
        break;
      case 'circle_orange':
        ctx.fillStyle = '#e05206';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
        break;
      case 'wheel_blue':
        ctx.strokeStyle = '#000080';
        ctx.lineWidth = Math.max(1.5, r * 0.05);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
          ctx.stroke();
        }
        break;
      case 'crescent_white':
        drawCrescent(ctx, 0, 0, r * 0.24, '#ffffff', f.inner || (f.colors ? f.colors[1] : '#007e3a'), true);
        break;
      case 'crescent_red':
        drawCrescent(ctx, 0, 0, r * 0.2, '#e70013', '#ffffff', true);
        break;
      case 'crescent_star_gold':
        drawCrescent(ctx, -r * 0.46, -r * 0.36, r * 0.18, '#ffcc00', '#010066', true);
        break;
      case 'sg_crescent':
        drawCrescent(ctx, -r * 0.36, -r * 0.36, r * 0.22, '#ffffff', '#ef3340', true);
        break;
      case 'tree_green':
        ctx.fillStyle = '#00a651';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.28);
        ctx.lineTo(r * 0.22, r * 0.18);
        ctx.lineTo(-r * 0.22, r * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-r * 0.05, r * 0.16, r * 0.1, r * 0.12);
        break;
      case 'temple_white':
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-r * 0.26, -r * 0.02, r * 0.52, r * 0.2);
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, -r * 0.02); ctx.lineTo(-r * 0.12, -r * 0.2); ctx.lineTo(-r * 0.04, -r * 0.02);
        ctx.moveTo(-r * 0.07, -r * 0.02); ctx.lineTo(0, -r * 0.28); ctx.lineTo(r * 0.07, -r * 0.02);
        ctx.moveTo(r * 0.04, -r * 0.02); ctx.lineTo(r * 0.12, -r * 0.2); ctx.lineTo(r * 0.2, -r * 0.02);
        ctx.fill();
        break;
      case 'dragon_white':
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(2, r * 0.14);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, r * 0.22);
        ctx.quadraticCurveTo(-r * 0.1, -r * 0.22, r * 0.1, r * 0.05);
        ctx.quadraticCurveTo(r * 0.25, -r * 0.25, r * 0.38, -r * 0.12);
        ctx.stroke();
        break;
      case 'eagle_gold':
      case 'gold_emblem':
      case 'es_crest':
      case 'crown_gold':
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(emblem === 'es_crest' ? -r * 0.28 : 0, 0, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = Math.max(1, r * 0.04);
        ctx.stroke();
        break;
      case 'eagle_black':
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.28);
        ctx.lineTo(r * 0.32, -r * 0.08);
        ctx.lineTo(r * 0.18, r * 0.28);
        ctx.lineTo(0, r * 0.14);
        ctx.lineTo(-r * 0.18, r * 0.28);
        ctx.lineTo(-r * 0.32, -r * 0.08);
        ctx.closePath();
        ctx.fill();
        break;
      case 'red_emblem':
      case 'red_crest':
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'green_text':
        ctx.fillStyle = '#007a3d';
        ctx.fillRect(-r * 0.32, -r * 0.06, r * 0.64, r * 0.12);
        break;
      case 'soyombo':
        ctx.fillStyle = '#f9cf02';
        ctx.fillRect(-r * 0.64, -r * 0.28, r * 0.16, r * 0.56);
        break;
      case 'mt_cross':
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-r * 0.55, -r * 0.45, r * 0.22, r * 0.08);
        ctx.fillRect(-r * 0.48, -r * 0.52, r * 0.08, r * 0.22);
        break;
      case 'li_crown':
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-r * 0.38, -r * 0.32, r * 0.15, Math.PI, 0);
        ctx.fill();
        break;
      case 'sk_crest':
      case 'si_crest':
      case 'hr_crest':
        ctx.fillStyle = emblem === 'hr_crest' ? '#dc2626' : '#0b4ea2';
        ctx.fillRect(-r * 0.14, -r * 0.18, r * 0.28, r * 0.32);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, r * 0.04);
        ctx.strokeRect(-r * 0.14, -r * 0.18, r * 0.28, r * 0.32);
        break;
      case 'et_star':
        ctx.fillStyle = '#0f47af';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
        drawStar(ctx, 0, 0, 5, r * 0.22, r * 0.09, '#fcdd09', true);
        break;
      case 'bi_circle':
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
        drawStar(ctx, 0, -r * 0.13, 6, r * 0.08, r * 0.04, '#ce1126');
        drawStar(ctx, -r * 0.12, r * 0.09, 6, r * 0.08, r * 0.04, '#ce1126');
        drawStar(ctx, r * 0.12, r * 0.09, 6, r * 0.08, r * 0.04, '#ce1126');
        break;
      case 'ao_gear':
        ctx.strokeStyle = '#ffcb00';
        ctx.lineWidth = Math.max(2, r * 0.09);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.26, -Math.PI * 0.4, Math.PI * 0.6);
        ctx.stroke();
        drawStar(ctx, -r * 0.06, -r * 0.06, 5, r * 0.14, r * 0.06, '#ffcb00');
        break;
      case 'rising_sun_red':
        ctx.fillStyle = '#ce1126';
        ctx.beginPath();
        ctx.arc(0, -r * 0.32, r * 0.24, Math.PI, 0);
        ctx.fill();
        break;
      case 'ls_hat':
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.22);
        ctx.lineTo(r * 0.22, r * 0.16);
        ctx.lineTo(-r * 0.22, r * 0.16);
        ctx.closePath();
        ctx.fill();
        break;
      case 'mx_eagle':
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
        break;
      case 'hn_stars':
        drawStar(ctx, 0, 0, 5, r * 0.09, r * 0.04, '#00bce4');
        drawStar(ctx, -r * 0.25, -r * 0.1, 5, r * 0.08, r * 0.035, '#00bce4');
        drawStar(ctx, -r * 0.25, r * 0.1, 5, r * 0.08, r * 0.035, '#00bce4');
        drawStar(ctx, r * 0.25, -r * 0.1, 5, r * 0.08, r * 0.035, '#00bce4');
        drawStar(ctx, r * 0.25, r * 0.1, 5, r * 0.08, r * 0.035, '#00bce4');
        break;
      case 'ni_triangle':
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = Math.max(1.5, r * 0.05);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.18);
        ctx.lineTo(r * 0.18, r * 0.14);
        ctx.lineTo(-r * 0.18, r * 0.14);
        ctx.closePath();
        ctx.stroke();
        break;
      case 'ht_box':
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-r * 0.18, -r * 0.14, r * 0.36, r * 0.28);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(-r * 0.1, -r * 0.08, r * 0.2, r * 0.16);
        break;
      case 'trident_black':
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = Math.max(2, r * 0.07);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.28); ctx.lineTo(0, r * 0.25);
        ctx.moveTo(-r * 0.18, -r * 0.18); ctx.lineTo(-r * 0.14, r * 0.05); ctx.lineTo(r * 0.14, r * 0.05); ctx.lineTo(r * 0.18, -r * 0.18);
        ctx.stroke();
        break;
      case 'vc_diamonds':
        ctx.fillStyle = '#009e60';
        const pts = [[-r * 0.18, -r * 0.08], [r * 0.18, -r * 0.08], [0, r * 0.16]];
        for (const [dx, dy] of pts) {
          ctx.beginPath();
          ctx.moveTo(dx, dy - r * 0.13); ctx.lineTo(dx + r * 0.09, dy);
          ctx.lineTo(dx, dy + r * 0.13); ctx.lineTo(dx - r * 0.09, dy);
          ctx.closePath(); ctx.fill();
        }
        break;
      case 've_stars':
        for (let i = 0; i < 8; i++) {
          const a = Math.PI + ((i + 0.5) / 8) * Math.PI;
          drawStar(ctx, Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.25 + r * 0.15, 5, r * 0.07, r * 0.03, '#ffffff');
        }
        break;
      case 'fj_crest':
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(r * 0.22, -r * 0.12, r * 0.26, r * 0.34);
        ctx.fillStyle = '#ce1126';
        ctx.fillRect(r * 0.22, -r * 0.12, r * 0.26, r * 0.1);
        break;
      case 'tv_stars':
        for (const [sx, sy] of [[0.2,0.3],[0.38,0.15],[0.55,0.22],[0.35,-0.1],[0.58,-0.18],[0.1,0.45]]) {
          drawStar(ctx, sx * r, sy * r, 5, r * 0.09, r * 0.04, '#ffce00');
        }
        break;
      case 'om_crest':
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-r * 0.55, -r * 0.42, r * 0.12, 0, Math.PI * 2); ctx.fill();
        break;
    }
    ctx.restore();
  }

  function drawFlagPattern(ctx, r, f) {
    const D = r * 2;
    const x0 = -r, y0 = -r;

    // Default fallback
    ctx.fillStyle = f.bg || '#e2e8f0';
    ctx.fillRect(x0, y0, D, D);

    switch (f.type) {
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5': {
        const ratios = f.ratios || f.colors.map(() => 1);
        const sum = ratios.reduce((a, b) => a + b, 0);
        let cy = y0;
        for (let i = 0; i < f.colors.length; i++) {
          const h = (ratios[i] / sum) * D;
          ctx.fillStyle = f.colors[i];
          ctx.fillRect(x0, cy, D, h + 1);
          cy += h;
        }
        break;
      }
      case 'v2':
      case 'v3': {
        const ratios = f.ratios || f.colors.map(() => 1);
        const sum = ratios.reduce((a, b) => a + b, 0);
        let cx = x0;
        for (let i = 0; i < f.colors.length; i++) {
          const w = (ratios[i] / sum) * D;
          ctx.fillStyle = f.colors[i];
          ctx.fillRect(cx, y0, w + 1, D);
          cx += w;
        }
        break;
      }
      case 'circle': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc((f.offsetX || 0) * r, 0, (f.radius || 0.32) * r * 1.6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'solid_star': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        drawStar(ctx, 0, 0, 5, (f.size || 0.34) * r * 1.4, (f.size || 0.34) * r * 0.58, f.starColor, !!f.hollow);
        break;
      }
      case 'solid_crescent': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        drawCrescent(ctx, -r * 0.1, 0, r * 0.38, f.color, f.bg, true);
        break;
      }
      case 'solid_sun': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = f.bg;
        ctx.lineWidth = Math.max(1.5, r * 0.06);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'solid_sword': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.fillRect(-r * 0.45, -r * 0.22, r * 0.9, r * 0.14);
        ctx.fillRect(-r * 0.38, r * 0.12, r * 0.76, r * 0.08);
        break;
      }
      case 'solid_emblem': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        break;
      }
      case 'korea': {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x0, y0, D, D);
        // Taegeuk
        const tr = r * 0.42;
        ctx.fillStyle = '#cd2e3a';
        ctx.beginPath(); ctx.arc(0, 0, tr, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#0047a0';
        ctx.beginPath(); ctx.arc(0, 0, tr, 0, Math.PI); ctx.fill();
        ctx.fillStyle = '#cd2e3a';
        ctx.beginPath(); ctx.arc(-tr / 2, 0, tr / 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0047a0';
        ctx.beginPath(); ctx.arc(tr / 2, 0, tr / 2, 0, Math.PI * 2); ctx.fill();
        // 4 trigrams
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = Math.max(1.5, r * 0.07);
        for (const [tx, ty, rot] of [[-0.56,-0.45,-0.7],[0.56,-0.45,0.7],[-0.56,0.45,0.7],[0.56,0.45,-0.7]]) {
          ctx.save();
          ctx.translate(tx * r, ty * r);
          ctx.rotate(rot);
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath(); ctx.moveTo(-r * 0.14, k * r * 0.08); ctx.lineTo(r * 0.14, k * r * 0.08); ctx.stroke();
          }
          ctx.restore();
        }
        break;
      }
      case 'canton_stars': {
        ctx.fillStyle = f.bg;
        ctx.fillRect(x0, y0, D, D);
        drawStar(ctx, -r * 0.45, -r * 0.32, 5, r * 0.24, r * 0.1, f.starColor);
        for (const [sx, sy] of [[-0.12,-0.55],[0.02,-0.38],[0.02,-0.16],[-0.12,0.0]]) {
          drawStar(ctx, sx * r, sy * r, 5, r * 0.09, r * 0.04, f.starColor);
        }
        break;
      }
      case 'kp': {
        ctx.fillStyle = f.colors[0]; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.colors[1]; ctx.fillRect(x0, -r * 0.62, D, r * 1.24);
        ctx.fillStyle = f.colors[2]; ctx.fillRect(x0, -r * 0.52, D, r * 1.04);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-r * 0.28, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
        drawStar(ctx, -r * 0.28, 0, 5, r * 0.24, r * 0.1, f.colors[2]);
        break;
      }
      case 'chevron': {
        ctx.fillStyle = f.colors[0]; ctx.fillRect(x0, y0, D, r);
        ctx.fillStyle = f.colors[1]; ctx.fillRect(x0, 0, D, r);
        ctx.fillStyle = f.tri;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(0, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        break;
      }
      case 'chevron3': {
        const h = D / 3;
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = f.colors[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1);
        }
        ctx.fillStyle = f.tri;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        break;
      }
      case 'double_chevron': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.tri1;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r * 0.15, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = f.tri2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.18, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        break;
      }
      case 'stripes_canton': {
        const sh = D / f.stripes;
        for (let i = 0; i < f.stripes; i++) {
          ctx.fillStyle = f.stripeColors[i % 2];
          ctx.fillRect(x0, y0 + i * sh, D, sh + 1);
        }
        ctx.fillStyle = f.cantonBg;
        ctx.fillRect(x0, y0, r * 1.05, r * 1.05);
        break;
      }
      case 'usa': {
        const sh = D / 13;
        for (let i = 0; i < 13; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
          ctx.fillRect(x0, y0 + i * sh, D, sh + 1);
        }
        ctx.fillStyle = '#3c3b6e';
        ctx.fillRect(x0, y0, r * 1.05, r * 1.08);
        ctx.fillStyle = '#ffffff';
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            ctx.beginPath();
            ctx.arc(-r * 0.8 + col * r * 0.24, -r * 0.78 + row * r * 0.24, Math.max(1, r * 0.045), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }
      case 'uk': {
        drawUnionJack(ctx, x0, y0, D, D);
        break;
      }
      case 'uk_canton': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        drawUnionJack(ctx, x0, y0, r * 1.05, r * 1.02);
        break;
      }
      case 'au':
      case 'nz': {
        ctx.fillStyle = '#012169'; ctx.fillRect(x0, y0, D, D);
        drawUnionJack(ctx, x0, y0, r * 1.02, r * 1.0);
        const sc = f.type === 'au' ? '#ffffff' : '#cc142b';
        drawStar(ctx, r * 0.42, -r * 0.35, 5, r * 0.11, r * 0.05, sc);
        drawStar(ctx, r * 0.62, -r * 0.05, 5, r * 0.1, r * 0.04, sc);
        drawStar(ctx, r * 0.25, 0.0, 5, r * 0.1, r * 0.04, sc);
        drawStar(ctx, r * 0.42, r * 0.4, 5, r * 0.12, r * 0.05, sc);
        if (f.type === 'au') drawStar(ctx, -r * 0.45, r * 0.42, 7, r * 0.18, r * 0.08, '#ffffff');
        break;
      }
      case 'nordic': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.cross1;
        ctx.fillRect(x0, -r * 0.22, D, r * 0.44);
        ctx.fillRect(-r * 0.42, y0, r * 0.44, D);
        if (f.cross2) {
          ctx.fillStyle = f.cross2;
          ctx.fillRect(x0, -r * 0.11, D, r * 0.22);
          ctx.fillRect(-r * 0.31, y0, r * 0.22, D);
        }
        break;
      }
      case 'swiss': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.fillRect(-r * 0.48, -r * 0.16, r * 0.96, r * 0.32);
        ctx.fillRect(-r * 0.16, -r * 0.48, r * 0.32, r * 0.96);
        break;
      }
      case 'greece': {
        const sh = D / 9;
        for (let i = 0; i < 9; i++) {
          ctx.fillStyle = i % 2 === 0 ? f.blue : f.white;
          ctx.fillRect(x0, y0 + i * sh, D, sh + 1);
        }
        ctx.fillStyle = f.blue;
        ctx.fillRect(x0, y0, r * 1.0, r * 1.0);
        ctx.fillStyle = f.white;
        ctx.fillRect(x0, -r * 0.62, r * 1.0, r * 0.22);
        ctx.fillRect(-r * 0.62, y0, r * 0.22, r * 1.0);
        break;
      }
      case 'ca': {
        ctx.fillStyle = f.red; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.white; ctx.fillRect(-r * 0.5, y0, r * 1.0, D);
        // Stylized maple leaf
        ctx.fillStyle = f.red;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.42);
        ctx.lineTo(r * 0.12, -r * 0.12);
        ctx.lineTo(r * 0.36, -r * 0.14);
        ctx.lineTo(r * 0.2, r * 0.12);
        ctx.lineTo(r * 0.05, r * 0.12);
        ctx.lineTo(r * 0.05, r * 0.38);
        ctx.lineTo(-r * 0.05, r * 0.38);
        ctx.lineTo(-r * 0.05, r * 0.12);
        ctx.lineTo(-r * 0.2, r * 0.12);
        ctx.lineTo(-r * 0.36, -r * 0.14);
        ctx.lineTo(-r * 0.12, -r * 0.12);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'br': {
        ctx.fillStyle = '#009c3b'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffdf00';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.72); ctx.lineTo(r * 0.82, 0); ctx.lineTo(0, r * 0.72); ctx.lineTo(-r * 0.82, 0);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#002776';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, r * 0.08);
        ctx.beginPath(); ctx.arc(0, r * 0.45, r * 0.58, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke();
        break;
      }
      case 'cl': {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, D, r);
        ctx.fillStyle = '#d52b1e'; ctx.fillRect(x0, 0, D, r);
        ctx.fillStyle = '#0039a6'; ctx.fillRect(x0, y0, r, r);
        drawStar(ctx, -r * 0.45, -r * 0.45, 5, r * 0.24, r * 0.1, '#ffffff');
        break;
      }
      case 'pt': {
        ctx.fillStyle = f.left; ctx.fillRect(x0, y0, r * 0.82, D);
        ctx.fillStyle = f.right; ctx.fillRect(-r * 0.18, y0, r * 1.18, D);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(-r * 0.18, 0, r * 0.26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-r * 0.28, -r * 0.12, r * 0.2, r * 0.24);
        break;
      }
      case 'pk': {
        ctx.fillStyle = f.colors[0]; ctx.fillRect(x0, y0, r * 0.55, D);
        ctx.fillStyle = f.colors[1]; ctx.fillRect(-r * 0.45, y0, r * 1.45, D);
        drawCrescent(ctx, r * 0.18, 0, r * 0.34, '#ffffff', f.colors[1], true);
        break;
      }
      case 'lk': {
        ctx.fillStyle = f.border; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.left1; ctx.fillRect(x0 + r * 0.12, y0 + r * 0.12, r * 0.28, D - r * 0.24);
        ctx.fillStyle = f.left2; ctx.fillRect(x0 + r * 0.42, y0 + r * 0.12, r * 0.28, D - r * 0.24);
        ctx.fillStyle = f.bg; ctx.fillRect(-r * 0.2, y0 + r * 0.12, r * 1.08, D - r * 0.24);
        ctx.fillStyle = f.border;
        ctx.fillRect(r * 0.1, -r * 0.14, r * 0.45, r * 0.28);
        break;
      }
      case 'nepal': {
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.bg;
        ctx.strokeStyle = f.border;
        ctx.lineWidth = Math.max(2, r * 0.12);
        ctx.beginPath();
        ctx.moveTo(-r * 0.65, -r * 0.8);
        ctx.lineTo(r * 0.62, -r * 0.08);
        ctx.lineTo(-r * 0.12, -r * 0.08);
        ctx.lineTo(r * 0.72, r * 0.72);
        ctx.lineTo(-r * 0.65, r * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-r * 0.22, r * 0.38, r * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.26, r * 0.12, 0, Math.PI); ctx.fill();
        break;
      }
      case 'diag2': {
        ctx.fillStyle = f.colors[0]; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.colors[1];
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(r, r); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        break;
      }
      case 'diag3': {
        ctx.fillStyle = f.colors[1]; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.colors[0];
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r * 0.45, y0); ctx.lineTo(x0, r * 0.45); ctx.closePath(); ctx.fill();
        ctx.fillStyle = f.colors[2];
        ctx.beginPath(); ctx.moveTo(r, r); ctx.lineTo(-r * 0.45, r); ctx.lineTo(r, -r * 0.45); ctx.closePath(); ctx.fill();
        break;
      }
      case 'diag_stripe': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.strokeStyle = f.stripes[0]; ctx.lineWidth = r * 0.34;
        ctx.beginPath(); ctx.moveTo(x0 - r * 0.2, -r * 0.45); ctx.lineTo(r + r * 0.2, r * 0.3); ctx.stroke();
        ctx.strokeStyle = f.stripes[1]; ctx.lineWidth = r * 0.22;
        ctx.beginPath(); ctx.moveTo(x0 - r * 0.2, -r * 0.2); ctx.lineTo(r + r * 0.2, r * 0.55); ctx.stroke();
        break;
      }
      case 'diag_band': {
        ctx.fillStyle = f.tl; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.br;
        ctx.beginPath();
        if (f.reverse) {
          ctx.moveTo(x0, r); ctx.lineTo(r, r); ctx.lineTo(r, y0);
        } else {
          ctx.moveTo(r, y0); ctx.lineTo(r, r); ctx.lineTo(x0, r);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = f.border; ctx.lineWidth = r * 0.52;
        ctx.beginPath();
        if (f.reverse) { ctx.moveTo(x0, y0); ctx.lineTo(r, r); }
        else { ctx.moveTo(x0, r); ctx.lineTo(r, y0); }
        ctx.stroke();
        ctx.strokeStyle = f.band; ctx.lineWidth = r * 0.34;
        ctx.beginPath();
        if (f.reverse) { ctx.moveTo(x0, y0); ctx.lineTo(r, r); }
        else { ctx.moveTo(x0, r); ctx.lineTo(r, y0); }
        ctx.stroke();
        break;
      }
      case 'frame': {
        ctx.fillStyle = f.outer; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.inner; ctx.fillRect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
        break;
      }
      case 'side_h3': {
        const h = D / 3;
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = f.colors[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1);
        }
        ctx.fillStyle = f.side; ctx.fillRect(x0, y0, r * 0.62, D);
        break;
      }
      case 'side_h2': {
        ctx.fillStyle = f.colors[0]; ctx.fillRect(x0, y0, D, r);
        ctx.fillStyle = f.colors[1]; ctx.fillRect(x0, 0, D, r);
        ctx.fillStyle = f.side; ctx.fillRect(x0, y0, r * 0.72, D);
        break;
      }
      case 'serrated': {
        ctx.fillStyle = f.right; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.left;
        ctx.beginPath();
        ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.32, y0);
        const teeth = 7;
        for (let i = 0; i < teeth; i++) {
          const ty1 = y0 + ((i + 0.5) / teeth) * D;
          const ty2 = y0 + ((i + 1) / teeth) * D;
          ctx.lineTo(-r * 0.12, ty1);
          ctx.lineTo(-r * 0.32, ty2);
        }
        ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        break;
      }
      case 'trap_h3': {
        const h = D / 3;
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = f.colors[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1);
        }
        ctx.fillStyle = f.trap;
        ctx.beginPath();
        ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.38, -r * 0.33); ctx.lineTo(-r * 0.38, r * 0.33); ctx.lineTo(x0, r);
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'israel': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.fillRect(x0, -r * 0.72, D, r * 0.2);
        ctx.fillRect(x0, r * 0.52, D, r * 0.2);
        ctx.strokeStyle = f.color; ctx.lineWidth = Math.max(1.5, r * 0.06);
        // Star of David
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.32); ctx.lineTo(r * 0.28, r * 0.16); ctx.lineTo(-r * 0.28, r * 0.16); ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.32); ctx.lineTo(r * 0.28, -r * 0.16); ctx.lineTo(-r * 0.28, -r * 0.16); ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'cyprus': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.05, r * 0.38, r * 0.2, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = Math.max(1.5, r * 0.06);
        ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.32, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
        break;
      }
      case 'georgia': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        ctx.fillRect(x0, -r * 0.16, D, r * 0.32);
        ctx.fillRect(-r * 0.16, y0, r * 0.32, D);
        for (const [qx, qy] of [[-0.48,-0.48],[0.48,-0.48],[-0.48,0.48],[0.48,0.48]]) {
          ctx.fillRect(qx * r - r * 0.12, qy * r - r * 0.04, r * 0.24, r * 0.08);
          ctx.fillRect(qx * r - r * 0.04, qy * r - r * 0.12, r * 0.08, r * 0.24);
        }
        break;
      }
      case 'kazakhstan': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.gold;
        ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.24, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-r * 0.78, y0, r * 0.14, D);
        break;
      }
      case 'uz': {
        const h = D / 3;
        ctx.fillStyle = f.colors[0]; ctx.fillRect(x0, y0, D, h);
        ctx.fillStyle = f.colors[1]; ctx.fillRect(x0, y0 + h, D, h);
        ctx.fillStyle = f.colors[2]; ctx.fillRect(x0, y0 + h * 2, D, h);
        ctx.fillStyle = f.line;
        ctx.fillRect(x0, y0 + h - r * 0.04, D, r * 0.08);
        ctx.fillRect(x0, y0 + h * 2 - r * 0.04, D, r * 0.08);
        drawCrescent(ctx, -r * 0.45, -r * 0.58, r * 0.15, '#ffffff', f.colors[0], false);
        break;
      }
      case 'tm': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.stripe; ctx.fillRect(-r * 0.65, y0, r * 0.34, D);
        drawCrescent(ctx, -r * 0.05, -r * 0.35, r * 0.18, '#ffffff', f.bg, true);
        break;
      }
      case 'ba': {
        ctx.fillStyle = f.blue; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.yellow;
        ctx.beginPath(); ctx.moveTo(-r * 0.25, y0); ctx.lineTo(r * 0.65, y0); ctx.lineTo(r * 0.65, r); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 4; i++) {
          drawStar(ctx, -r * 0.45 + i * r * 0.22, -r * 0.6 + i * r * 0.35, 5, r * 0.09, r * 0.04, '#ffffff');
        }
        break;
      }
      case 'sun_rays': {
        ctx.fillStyle = f.bg; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.color;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a - 0.12) * r * 1.4, Math.sin(a - 0.12) * r * 1.4);
          ctx.lineTo(Math.cos(a + 0.12) * r * 1.4, Math.sin(a + 0.12) * r * 1.4);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = f.bg; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'by': {
        ctx.fillStyle = f.red; ctx.fillRect(x0, y0, D, D * 0.66);
        ctx.fillStyle = f.green; ctx.fillRect(x0, y0 + D * 0.66, D, D * 0.34);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, r * 0.38, D);
        ctx.fillStyle = f.red;
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(x0 + r * 0.1, y0 + i * (D / 6) + r * 0.06, r * 0.16, r * 0.16);
        }
        break;
      }
      case 'ss': {
        ctx.fillStyle = '#000000'; ctx.fillRect(x0, y0, D, D * 0.33);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, -r * 0.36, D, r * 0.72);
        ctx.fillStyle = '#da121a'; ctx.fillRect(x0, -r * 0.28, D, r * 0.56);
        ctx.fillStyle = '#078930'; ctx.fillRect(x0, r * 0.36, D, r * 0.64);
        ctx.fillStyle = '#0f47af';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        drawStar(ctx, -r * 0.52, 0, 5, r * 0.2, r * 0.08, '#fcdd09');
        break;
      }
      case 'er': {
        ctx.fillStyle = '#12ad2b'; ctx.fillRect(x0, y0, D, r);
        ctx.fillStyle = '#4189dd'; ctx.fillRect(x0, 0, D, r);
        ctx.fillStyle = '#ea0437';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffc726';
        ctx.beginPath(); ctx.arc(-r * 0.42, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'ke': {
        ctx.fillStyle = '#000000'; ctx.fillRect(x0, y0, D, D * 0.32);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, -r * 0.38, D, r * 0.76);
        ctx.fillStyle = '#bb0000'; ctx.fillRect(x0, -r * 0.28, D, r * 0.56);
        ctx.fillStyle = '#006600'; ctx.fillRect(x0, r * 0.38, D, r * 0.62);
        ctx.fillStyle = '#bb0000';
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.2, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, r * 0.05); ctx.stroke();
        break;
      }
      case 'ug': {
        const cols = ['#000000', '#fcdc04', '#d90000', '#000000', '#fcdc04', '#d90000'];
        const h = D / 6;
        for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1); }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d90000'; ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'saltire': {
        ctx.fillStyle = f.bg1; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.bg2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(0, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(0, 0); ctx.lineTo(r, r); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = f.cross; ctx.lineWidth = r * 0.24;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r, r); ctx.moveTo(r, y0); ctx.lineTo(x0, r); ctx.stroke();
        break;
      }
      case 'cd': {
        ctx.fillStyle = '#007fff'; ctx.fillRect(x0, y0, D, D);
        ctx.strokeStyle = '#f7d618'; ctx.lineWidth = r * 0.44;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        ctx.strokeStyle = '#ce1021'; ctx.lineWidth = r * 0.28;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        drawStar(ctx, -r * 0.48, -r * 0.44, 5, r * 0.22, r * 0.09, '#f7d618');
        break;
      }
      case 'cf': {
        const cols = ['#003082', '#ffffff', '#289728', '#ffce00'];
        const h = D / 4;
        for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1); }
        ctx.fillStyle = '#d21034'; ctx.fillRect(-r * 0.2, y0, r * 0.4, D);
        drawStar(ctx, -r * 0.55, -r * 0.65, 5, r * 0.14, r * 0.06, '#ffce00');
        break;
      }
      case 'tg': {
        const h = D / 5;
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#006a4e' : '#ffce00';
          ctx.fillRect(x0, y0 + i * h, D, h + 1);
        }
        ctx.fillStyle = '#d21034'; ctx.fillRect(x0, y0, r * 0.95, h * 3);
        drawStar(ctx, -r * 0.48, -r * 0.38, 5, r * 0.22, r * 0.09, '#ffffff');
        break;
      }
      case 'cv': {
        ctx.fillStyle = '#003893'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, r * 0.14, D, r * 0.34);
        ctx.fillStyle = '#cf2027'; ctx.fillRect(x0, r * 0.25, D, r * 0.12);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          drawStar(ctx, -r * 0.22 + Math.cos(a) * r * 0.3, r * 0.3 + Math.sin(a) * r * 0.3, 5, r * 0.06, r * 0.025, '#f7d116');
        }
        break;
      }
      case 'mr': {
        ctx.fillStyle = '#00a95c'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#d01c1f';
        ctx.fillRect(x0, y0, D, r * 0.32);
        ctx.fillRect(x0, r * 0.68, D, r * 0.32);
        ctx.fillStyle = '#ffd700';
        ctx.beginPath(); ctx.arc(0, -r * 0.02, r * 0.36, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
        ctx.fillStyle = '#00a95c';
        ctx.beginPath(); ctx.arc(0, -r * 0.14, r * 0.32, 0, Math.PI * 2); ctx.fill();
        drawStar(ctx, 0, -r * 0.15, 5, r * 0.14, r * 0.06, '#ffd700');
        break;
      }
      case 'zm': {
        ctx.fillStyle = '#198a00'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#de2010'; ctx.fillRect(r * 0.22, 0, r * 0.26, r);
        ctx.fillStyle = '#000000'; ctx.fillRect(r * 0.48, 0, r * 0.26, r);
        ctx.fillStyle = '#ef7d00'; ctx.fillRect(r * 0.74, 0, r * 0.26, r);
        ctx.fillStyle = '#ef7d00';
        ctx.fillRect(r * 0.28, -r * 0.35, r * 0.48, r * 0.15);
        break;
      }
      case 'zw': {
        const cols = ['#319208', '#ffd200', '#de2010', '#000000', '#de2010', '#ffd200', '#319208'];
        const h = D / 7;
        for (let i = 0; i < 7; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1); }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        drawStar(ctx, -r * 0.5, 0, 5, r * 0.2, r * 0.08, '#de2010');
        break;
      }
      case 'mz': {
        ctx.fillStyle = '#007168'; ctx.fillRect(x0, y0, D, D * 0.33);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, -r * 0.36, D, r * 0.72);
        ctx.fillStyle = '#000000'; ctx.fillRect(x0, -r * 0.28, D, r * 0.56);
        ctx.fillStyle = '#fce100'; ctx.fillRect(x0, r * 0.36, D, r * 0.64);
        ctx.fillStyle = '#d21034';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        drawStar(ctx, -r * 0.52, 0, 5, r * 0.2, r * 0.08, '#fce100');
        break;
      }
      case 'na': {
        ctx.fillStyle = '#003580'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#009543';
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(r, r); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.48;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        ctx.strokeStyle = '#d21034'; ctx.lineWidth = r * 0.34;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        ctx.fillStyle = '#ffce00';
        ctx.beginPath(); ctx.arc(-r * 0.45, -r * 0.45, r * 0.2, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'za': {
        ctx.fillStyle = '#e03c31'; ctx.fillRect(x0, y0, D, r);
        ctx.fillStyle = '#001489'; ctx.fillRect(x0, 0, D, r);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.44;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r);
        ctx.moveTo(-r * 0.05, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.strokeStyle = '#007749'; ctx.lineWidth = r * 0.3;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r);
        ctx.moveTo(-r * 0.05, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.moveTo(x0, -r * 0.65); ctx.lineTo(-r * 0.35, 0); ctx.lineTo(x0, r * 0.65); ctx.closePath(); ctx.fill();
        break;
      }
      case 'sz': {
        ctx.fillStyle = '#3e5eb9'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffd900'; ctx.fillRect(x0, -r * 0.56, D, r * 1.12);
        ctx.fillStyle = '#b10c0c'; ctx.fillRect(x0, -r * 0.45, D, r * 0.9);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.34, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111111'; ctx.beginPath(); ctx.ellipse(-r * 0.14, 0, r * 0.18, r * 0.19, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'sc': {
        const tris = [
          ['#003d88', [[x0,r],[x0,y0],[-r*0.3,y0]]],
          ['#fcd955', [[x0,r],[-r*0.3,y0],[r*0.45,y0]]],
          ['#d92223', [[x0,r],[r*0.45,y0],[r,y0],[r,-r*0.1]]],
          ['#ffffff', [[x0,r],[r,-r*0.1],[r,r*0.45]]],
          ['#007a3d', [[x0,r],[r,r*0.45],[r,r]]]
        ];
        for (const [col, pts] of tris) {
          ctx.fillStyle = col; ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath(); ctx.fill();
        }
        break;
      }
      case 'km': {
        const cols = ['#ffc61e', '#ffffff', '#ce1126', '#3a75c4'];
        const h = D / 4;
        for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(x0, y0 + i * h, D, h + 1); }
        ctx.fillStyle = '#3d8e33';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        drawCrescent(ctx, -r * 0.56, 0, r * 0.18, '#ffffff', '#3d8e33', false);
        break;
      }
      case 'bz': {
        ctx.fillStyle = f.blue; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = f.red;
        ctx.fillRect(x0, y0, D, r * 0.25);
        ctx.fillRect(x0, r * 0.75, D, r * 0.25);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = Math.max(1.5, r * 0.06); ctx.stroke();
        break;
      }
      case 'pa': {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#d21034'; ctx.fillRect(0, y0, r, r);
        ctx.fillStyle = '#005293'; ctx.fillRect(x0, 0, r, r);
        drawStar(ctx, -r * 0.45, -r * 0.45, 5, r * 0.2, r * 0.08, '#005293');
        drawStar(ctx, r * 0.45, r * 0.45, 5, r * 0.2, r * 0.08, '#d21034');
        break;
      }
      case 'cu': {
        const h = D / 5;
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#002a8f' : '#ffffff';
          ctx.fillRect(x0, y0 + i * h, D, h + 1);
        }
        ctx.fillStyle = '#cf142b';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        drawStar(ctx, -r * 0.52, 0, 5, r * 0.2, r * 0.08, '#ffffff');
        break;
      }
      case 'jm': {
        ctx.fillStyle = '#009b3a'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(0, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(0, 0); ctx.lineTo(r, r); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fed100'; ctx.lineWidth = r * 0.26;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r, r); ctx.moveTo(r, y0); ctx.lineTo(x0, r); ctx.stroke();
        break;
      }
      case 'do': {
        ctx.fillStyle = '#002d62'; ctx.fillRect(x0, y0, r, r); ctx.fillRect(0, 0, r, r);
        ctx.fillStyle = '#ce1126'; ctx.fillRect(0, y0, r, r); ctx.fillRect(x0, 0, r, r);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x0, -r * 0.16, D, r * 0.32);
        ctx.fillRect(-r * 0.16, y0, r * 0.32, D);
        break;
      }
      case 'kn': {
        ctx.fillStyle = '#009e49'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ce1126';
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(r, r); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fcd116'; ctx.lineWidth = r * 0.52;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        ctx.strokeStyle = '#000000'; ctx.lineWidth = r * 0.36;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        drawStar(ctx, -r * 0.28, r * 0.28, 5, r * 0.14, r * 0.06, '#ffffff');
        drawStar(ctx, r * 0.28, -r * 0.28, 5, r * 0.14, r * 0.06, '#ffffff');
        break;
      }
      case 'ag': {
        ctx.fillStyle = '#ce1126'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r, y0); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0072c6';
        ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.18); ctx.lineTo(r * 0.62, -r * 0.18); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(-r * 0.34, r * 0.32); ctx.lineTo(r * 0.34, r * 0.32); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fcd116';
        ctx.beginPath(); ctx.arc(0, -r * 0.18, r * 0.26, Math.PI, 0); ctx.fill();
        break;
      }
      case 'dm': {
        ctx.fillStyle = '#006b3f'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#fcd116'; ctx.fillRect(x0, -r * 0.22, D, r * 0.44); ctx.fillRect(-r * 0.22, y0, r * 0.44, D);
        ctx.fillStyle = '#000000'; ctx.fillRect(x0, -r * 0.12, D, r * 0.24); ctx.fillRect(-r * 0.12, y0, r * 0.24, D);
        ctx.fillStyle = '#d41c30'; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9333ea'; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'lc': {
        ctx.fillStyle = '#66ccff'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(0, -r * 0.65); ctx.lineTo(r * 0.52, r * 0.65); ctx.lineTo(-r * 0.52, r * 0.65); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.moveTo(0, -r * 0.48); ctx.lineTo(r * 0.42, r * 0.65); ctx.lineTo(-r * 0.42, r * 0.65); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fcd116';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.42, r * 0.65); ctx.lineTo(-r * 0.42, r * 0.65); ctx.closePath(); ctx.fill();
        break;
      }
      case 'gd': {
        ctx.fillStyle = '#ce1126'; ctx.fillRect(x0, y0, D, D);
        ctx.save();
        ctx.beginPath(); ctx.rect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44); ctx.clip();
        ctx.fillStyle = '#fcd116'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#007a5e';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(0, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(0, 0); ctx.lineTo(r, r); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#ce1126'; ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
        drawStar(ctx, 0, 0, 5, r * 0.18, r * 0.08, '#fcd116');
        break;
      }
      case 'uy': {
        const h = D / 9;
        for (let i = 0; i < 9; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#0038a8';
          ctx.fillRect(x0, y0 + i * h, D, h + 1);
        }
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, r * 0.95, r * 0.95);
        ctx.fillStyle = '#fcd116'; ctx.beginPath(); ctx.arc(-r * 0.48, -r * 0.48, r * 0.24, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'gy': {
        ctx.fillStyle = '#009e49'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fcd116';
        ctx.beginPath(); ctx.moveTo(x0, y0 + r * 0.12); ctx.lineTo(r * 0.8, 0); ctx.lineTo(x0, r - r * 0.12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.05, 0); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ce1126';
        ctx.beginPath(); ctx.moveTo(x0, y0 + r * 0.14); ctx.lineTo(-r * 0.2, 0); ctx.lineTo(x0, r - r * 0.14); ctx.closePath(); ctx.fill();
        break;
      }
      case 'pg': {
        ctx.fillStyle = '#000000'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ce1126';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(r, y0); ctx.lineTo(r, r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fcd116';
        ctx.beginPath(); ctx.arc(r * 0.35, -r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fill();
        drawStar(ctx, -r * 0.38, r * 0.32, 5, r * 0.12, r * 0.05, '#ffffff');
        drawStar(ctx, -r * 0.55, r * 0.05, 5, r * 0.09, r * 0.04, '#ffffff');
        break;
      }
      case 'sb': {
        ctx.fillStyle = '#0051ba'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#215b33';
        ctx.beginPath(); ctx.moveTo(r, y0); ctx.lineTo(r, r); ctx.lineTo(x0, r); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fcd116'; ctx.lineWidth = r * 0.22;
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, y0); ctx.stroke();
        drawStar(ctx, -r * 0.45, -r * 0.45, 5, r * 0.12, r * 0.05, '#ffffff');
        drawStar(ctx, -r * 0.2, -r * 0.6, 5, r * 0.1, r * 0.04, '#ffffff');
        break;
      }
      case 'vu': {
        ctx.fillStyle = '#d21034'; ctx.fillRect(x0, y0, D, r);
        ctx.fillStyle = '#009543'; ctx.fillRect(x0, 0, D, r);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = r * 0.36;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.1, 0); ctx.lineTo(x0, r);
        ctx.moveTo(-r * 0.1, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.strokeStyle = '#fdce12'; ctx.lineWidth = r * 0.14;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(-r * 0.1, 0); ctx.lineTo(x0, r);
        ctx.moveTo(-r * 0.1, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.moveTo(x0, -r * 0.72); ctx.lineTo(-r * 0.3, 0); ctx.lineTo(x0, r * 0.72); ctx.closePath(); ctx.fill();
        break;
      }
      case 'ws': {
        ctx.fillStyle = '#ce1126'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#002b7f'; ctx.fillRect(x0, y0, r * 1.0, r * 1.0);
        drawStar(ctx, -r * 0.48, -r * 0.65, 5, r * 0.1, r * 0.04, '#ffffff');
        drawStar(ctx, -r * 0.48, -r * 0.22, 5, r * 0.12, r * 0.05, '#ffffff');
        drawStar(ctx, -r * 0.7, -r * 0.44, 5, r * 0.09, r * 0.04, '#ffffff');
        drawStar(ctx, -r * 0.28, -r * 0.44, 5, r * 0.09, r * 0.04, '#ffffff');
        break;
      }
      case 'to': {
        ctx.fillStyle = '#c10000'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, r * 0.96, r * 0.96);
        ctx.fillStyle = '#c10000';
        ctx.fillRect(-r * 0.68, -r * 0.56, r * 0.42, r * 0.16);
        ctx.fillRect(-r * 0.55, -r * 0.69, r * 0.16, r * 0.42);
        break;
      }
      case 'ki': {
        ctx.fillStyle = '#ce1126'; ctx.fillRect(x0, y0, D, r * 1.1);
        ctx.fillStyle = '#fcd116';
        ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.36, Math.PI, 0); ctx.fill();
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#003f87';
          ctx.fillRect(x0, r * 0.08 + i * r * 0.24, D, r * 0.24);
        }
        break;
      }
      case 'fm': {
        ctx.fillStyle = '#75b2dd'; ctx.fillRect(x0, y0, D, D);
        drawStar(ctx, 0, -r * 0.46, 5, r * 0.15, r * 0.06, '#ffffff');
        drawStar(ctx, 0, r * 0.46, 5, r * 0.15, r * 0.06, '#ffffff');
        drawStar(ctx, -r * 0.46, 0, 5, r * 0.15, r * 0.06, '#ffffff');
        drawStar(ctx, r * 0.46, 0, 5, r * 0.15, r * 0.06, '#ffffff');
        break;
      }
      case 'mh': {
        ctx.fillStyle = '#003893'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#dd7500';
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, -r * 0.72); ctx.lineTo(r, -r * 0.32); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x0, r); ctx.lineTo(r, -r * 0.32); ctx.lineTo(r, r * 0.05); ctx.closePath(); ctx.fill();
        drawStar(ctx, -r * 0.42, -r * 0.38, 12, r * 0.28, r * 0.12, '#ffffff');
        break;
      }
      case 'nr': {
        ctx.fillStyle = '#002b7f'; ctx.fillRect(x0, y0, D, D);
        ctx.fillStyle = '#ffc61e'; ctx.fillRect(x0, -r * 0.1, D, r * 0.2);
        drawStar(ctx, -r * 0.42, r * 0.44, 12, r * 0.24, r * 0.11, '#ffffff');
        break;
      }
    }

    if (f.emblem) {
      drawEmblem(ctx, f.emblem, r, f);
    }
  }

  function drawEyes(ctx, r, mood = 'normal') {
    const spacing = 0.33 * r;
    const ey = -0.06 * r;
    const erx = 0.19 * r;
    const ery = 0.24 * r;
    ctx.save();
    ctx.lineWidth = Math.max(1.5, r * 0.085);
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#ffffff';

    if (mood === 'happy') {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * spacing, ey + ery * 0.22, erx * 0.95, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    } else {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * spacing, ey, erx, ery, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCountryBall(ctx, x, y, r, countryId, opts = {}) {
    const country = window.WC_DATA?.getCountry(countryId);
    const mood = opts.mood || 'normal';
    const showShadow = opts.shadow !== false;

    ctx.save();
    ctx.translate(x, y);

    if (showShadow) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.88, r * 0.9, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Clip to Polandball circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    if (country && country.flag) {
      drawFlagPattern(ctx, r, country.flag);
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-r, -r, r * 2, r * 2);
    }

    // Comic 3D shading + highlight
    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.08, 0, 0, r * 1.12);
    grad.addColorStop(0, 'rgba(255,255,255,0.32)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.24)');
    ctx.fillStyle = grad;
    ctx.fillRect(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4);
    ctx.restore();

    // Crisp comic ink outline
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Polandball expressive eyes (no pupils!)
    drawEyes(ctx, r, mood);

    ctx.restore();
  }

  function getBallDataURL(countryId, size = 128, mood = 'normal') {
    const key = `${countryId}:${size}:${mood}`;
    if (dataUrlCache.has(key)) return dataUrlCache.get(key);
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const ctx = cv.getContext('2d');
    drawCountryBall(ctx, size / 2, size * 0.52, size * 0.39, countryId, { mood, shadow: true });
    const url = cv.toDataURL('image/png');
    dataUrlCache.set(key, url);
    return url;
  }

  function getBallSprite(countryId, radius = 22) {
    const key = `${countryId}:${radius}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const pad = Math.ceil(radius * 0.4);
    const size = (radius + pad) * 2;
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const ctx = cv.getContext('2d');
    drawCountryBall(ctx, size / 2, size / 2, radius, countryId, { mood: 'normal', shadow: false });
    const entry = { canvas: cv, half: size / 2, size };
    spriteCache.set(key, entry);
    return entry;
  }

  return {
    drawCountryBall,
    getBallDataURL,
    getBallSprite
  };
})();
