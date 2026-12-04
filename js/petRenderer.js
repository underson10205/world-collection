// World Collection - Cute Plushie Pet Canvas2D Renderer
// Custom pets: Capybara, Orca, Giant Salamander (Oosanshouo), Pink Dragon, White Spotted Seal, plus Mystery Egg!
window.WC_PET_RENDERER = (() => {
  const INK = '#1e293b';
  const urlCache = new Map();

  function drawCapybara(ctx, r) {
    // Cozy warm brown plushie body
    ctx.fillStyle = '#b47b4e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.6, r * 0.09);

    // Little round ears
    ctx.beginPath(); ctx.arc(-r * 0.55, -r * 0.52, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.55, -r * 0.52, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Chubby rounded rectangular/oval head-body
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 0.88, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cute yuzu orange on top of head!
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(0, -r * 0.72, r * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(r * 0.14, -r * 0.92, r * 0.12, r * 0.06, -0.4, 0, Math.PI * 2); ctx.fill();

    // Snout
    ctx.fillStyle = '#8b5a34';
    ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 0.36, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();

    // Relaxed chill eyes (— —)
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.8, r * 0.1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.44, -r * 0.08); ctx.lineTo(-r * 0.22, -r * 0.08);
    ctx.moveTo(r * 0.22, -r * 0.08); ctx.lineTo(r * 0.44, -r * 0.08);
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath(); ctx.arc(-r * 0.52, r * 0.1, r * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.52, r * 0.1, r * 0.13, 0, Math.PI * 2); ctx.fill();
  }

  function drawOrca(ctx, r) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.6, r * 0.09);

    // Tall dorsal fin
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-r * 0.12, -r * 0.58);
    ctx.quadraticCurveTo(0, -r * 1.1, r * 0.25, -r * 0.52);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Side flippers
    ctx.beginPath(); ctx.ellipse(-r * 0.72, r * 0.25, r * 0.26, r * 0.14, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r * 0.72, r * 0.25, r * 0.26, r * 0.14, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Main body (sleek plushie)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(0, r * 0.04, r * 0.86, r * 0.68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // White belly patch
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, r * 0.38, r * 0.56, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();

    // Iconic white eye patches
    ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.12, r * 0.22, r * 0.13, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.12, r * 0.22, r * 0.13, 0.25, 0, Math.PI * 2); ctx.fill();

    // Shiny cute eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(-r * 0.34, r * 0.04, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.34, r * 0.04, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-r * 0.37, r * 0.01, r * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.31, r * 0.01, r * 0.035, 0, Math.PI * 2); ctx.fill();

    // Happy smile
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.beginPath(); ctx.arc(0, r * 0.18, r * 0.18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }

  function drawSalamander(ctx, r) {
    // Oosanshouo (Giant Salamander) - super cute flat wide plushie with speckled brown skin!
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.6, r * 0.09);

    // Cute wavy tail peeking behind
    ctx.fillStyle = '#7c5338';
    ctx.beginPath();
    ctx.ellipse(r * 0.65, -r * 0.38, r * 0.34, r * 0.18, -0.45, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Little stubby paws
    ctx.beginPath(); ctx.arc(-r * 0.68, r * 0.36, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.68, r * 0.36, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Wide flat adorable head/body
    ctx.fillStyle = '#8b5e3c';
    ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.92, r * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Soft tan belly
    ctx.fillStyle = '#d6b38c';
    ctx.beginPath(); ctx.ellipse(0, r * 0.36, r * 0.6, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();

    // Characteristic dark spots
    ctx.fillStyle = '#4a2f1d';
    for (const [sx, sy, sr] of [[-0.45,-0.25,0.12],[0.15,-0.32,0.1],[0.5,-0.16,0.11],[-0.1,-0.18,0.08]]) {
      ctx.beginPath(); ctx.arc(sx * r, sy * r, sr * r, 0, Math.PI * 2); ctx.fill();
    }

    // Tiny spaced-out adorable eyes (very Oosanshouo!)
    ctx.fillStyle = '#111111';
    ctx.beginPath(); ctx.arc(-r * 0.52, -r * 0.02, r * 0.085, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.52, -r * 0.02, r * 0.085, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-r * 0.54, -r * 0.05, r * 0.03, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.5, -r * 0.05, r * 0.03, 0, Math.PI * 2); ctx.fill();

    // Wide gentle smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, r * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, r * 0.04, r * 0.34, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  function drawPinkDragon(ctx, r) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.6, r * 0.09);

    // Cute little wings
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.1);
    ctx.lineTo(-r * 1.05, -r * 0.55);
    ctx.lineTo(-r * 0.85, r * 0.25);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.55, -r * 0.1);
    ctx.lineTo(r * 1.05, -r * 0.55);
    ctx.lineTo(r * 0.85, r * 0.25);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Golden cute horns
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(-r * 0.38, -r * 0.58); ctx.lineTo(-r * 0.56, -r * 0.96); ctx.lineTo(-r * 0.16, -r * 0.68); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.38, -r * 0.58); ctx.lineTo(r * 0.56, -r * 0.96); ctx.lineTo(r * 0.16, -r * 0.68); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Round pink plushie body
    ctx.fillStyle = '#f472b6';
    ctx.beginPath(); ctx.ellipse(0, r * 0.06, r * 0.8, r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Cream belly
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.ellipse(0, r * 0.38, r * 0.48, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();

    // Sparkly eyes
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.06, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.06, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-r * 0.34, -r * 0.1, r * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.26, -r * 0.1, r * 0.045, 0, Math.PI * 2); ctx.fill();

    // Cute smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }

  function drawSeal(ctx, r) {
    // White Spotted Seal (Shiroi Goma Azarashi) - fluffy snowy white plushie!
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.6, r * 0.09);

    // Little flippers
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(-r * 0.74, r * 0.28, r * 0.24, r * 0.13, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r * 0.74, r * 0.28, r * 0.24, r * 0.13, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Fluffy round white body
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, r * 0.05, r * 0.86, r * 0.74, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Subtle soft gray sesame spots ("goma")
    ctx.fillStyle = '#cbd5e1';
    for (const [sx, sy, sr] of [[-0.48,-0.38,0.09],[0.45,-0.4,0.08],[0.55,-0.12,0.07],[-0.55,-0.14,0.07],[0.0,-0.52,0.08]]) {
      ctx.beginPath(); ctx.arc(sx * r, sy * r, sr * r, 0, Math.PI * 2); ctx.fill();
    }

    // Big glossy black eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.05, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.32, -r * 0.05, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-r * 0.36, -r * 0.09, r * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.28, -r * 0.09, r * 0.045, 0, Math.PI * 2); ctx.fill();

    // Cute nose & 'ω' mouth
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.11, r * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.4, r * 0.07);
    ctx.beginPath();
    ctx.arc(-r * 0.1, r * 0.22, r * 0.1, 0, Math.PI);
    ctx.arc(r * 0.1, r * 0.22, r * 0.1, 0, Math.PI);
    ctx.stroke();

    // Whiskers
    ctx.lineWidth = Math.max(1, r * 0.04);
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, r * 0.18); ctx.lineTo(-r * 0.56, r * 0.14);
    ctx.moveTo(-r * 0.28, r * 0.25); ctx.lineTo(-r * 0.54, r * 0.28);
    ctx.moveTo(r * 0.28, r * 0.18); ctx.lineTo(r * 0.56, r * 0.14);
    ctx.moveTo(r * 0.28, r * 0.25); ctx.lineTo(r * 0.54, r * 0.28);
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
    ctx.beginPath(); ctx.arc(-r * 0.48, r * 0.14, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.48, r * 0.14, r * 0.11, 0, Math.PI * 2); ctx.fill();
  }

  function drawEgg(ctx, r) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.6, r * 0.09);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.06, r * 0.68, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Pastel polka dots
    ctx.fillStyle = '#f472b6';
    ctx.beginPath(); ctx.arc(-r * 0.26, -r * 0.22, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(r * 0.25, r * 0.15, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath(); ctx.arc(-r * 0.15, r * 0.42, r * 0.13, 0, Math.PI * 2); ctx.fill();
  }

  function drawPet(ctx, x, y, r, petId, time = 0) {
    const bob = Math.sin(time * 5 + (petId ? petId.length : 0)) * r * 0.12;
    ctx.save();
    ctx.translate(x, y + bob);
    // Soft shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.82 - bob * 0.5, r * 0.72, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    switch (petId) {
      case 'capybara':    drawCapybara(ctx, r); break;
      case 'orca':        drawOrca(ctx, r); break;
      case 'salamander':  drawSalamander(ctx, r); break;
      case 'pink_dragon': drawPinkDragon(ctx, r); break;
      case 'seal':        drawSeal(ctx, r); break;
      default:            drawEgg(ctx, r); break;
    }
    ctx.restore();
  }

  function getPetDataURL(petId, size = 96) {
    const key = `${petId}:${size}`;
    if (urlCache.has(key)) return urlCache.get(key);
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const ctx = cv.getContext('2d');
    drawPet(ctx, size / 2, size * 0.54, size * 0.36, petId, 0);
    const url = cv.toDataURL('image/png');
    urlCache.set(key, url);
    return url;
  }

  return { drawPet, getPetDataURL };
})();
