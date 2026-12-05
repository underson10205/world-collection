// World Collection - Realistic Momotetsu-Style 3D World Map Canvas2D Renderer
window.WC_MAP = (() => {
  const GEO = window.WC_GEO;
  const BOARD = window.WC_BOARD;
  const DATA = window.WC_DATA;

  let canvas = null;
  let ctx = null;
  let cam = { x: 2800, y: 650, zoom: 0.72, targetX: 2800, targetY: 650, targetZoom: 0.72 };
  let isDragging = false;
  let dragStart = { x: 0, y: 0, camX: 0, camY: 0, moved: false };
  let hoverNodeId = null;
  let reachableMap = null; // Map<nodeId, path[]>
  let stepChoices = [];    // [{ nodeId, dir, isBack }]
  let onNodeClick = null;
  let animPlane = null; // { playerIndex, path, segIndex, segT, onDone }
  let time = 0;

  // Pre-project coastline & biome polygons once for buttery-smooth 60fps rendering!
  const PROJECTED_LAND = GEO.LANDMASSES.map(m => ({
    ...m,
    xy: m.pts.map(([lon, lat]) => GEO.project(lon, lat))
  }));
  const PROJECTED_BIOMES = GEO.BIOMES.map(b => ({
    ...b,
    xy: b.pts.map(([lon, lat]) => GEO.project(lon, lat))
  }));
  const PROJECTED_LABELS = GEO.REGION_LABELS.map(l => ({
    name: l.name,
    xy: GEO.project(l.lon, l.lat)
  }));

  function init(canvasEl, clickCallback) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    onNodeClick = clickCallback;

    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      isDragging = true;
      dragStart = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        camX: cam.x,
        camY: cam.y,
        moved: false,
        pointerType: e.pointerType || 'mouse'
      };
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (isDragging) {
        const dx = sx - dragStart.x;
        const dy = sy - dragStart.y;
        const thresh = dragStart.pointerType === 'touch' ? 24 : 9;
        if (!dragStart.moved && Math.hypot(dx, dy) > thresh) {
          dragStart.moved = true;
        }
        if (dragStart.moved) {
          cam.x = clamp(dragStart.camX - dx / cam.zoom, 100, BOARD.MAP_W - 100);
          cam.y = clamp(dragStart.camY - dy / cam.zoom, 80, BOARD.MAP_H - 80);
          cam.targetX = cam.x;
          cam.targetY = cam.y;
        }
      } else {
        const wp = screenToWorld(sx, sy);
        hoverNodeId = findNodeAt(wp.x, wp.y, false);
        canvas.style.cursor = (hoverNodeId && reachableMap && reachableMap.has(hoverNodeId)) ? 'pointer' : 'grab';
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
      if (!dragStart.moved) {
        const rect = canvas.getBoundingClientRect();
        const isTouch = (e.pointerType || dragStart.pointerType) === 'touch';
        const wp = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
        const nid = findNodeAt(wp.x, wp.y, isTouch);
        if (nid && onNodeClick) onNodeClick(nid);
      }
    });

    canvas.addEventListener('pointercancel', () => {
      isDragging = false;
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      cam.targetZoom = clamp(cam.targetZoom * factor, 0.26, 1.65);
    }, { passive: false });
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function screenToWorld(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (sx - rect.width / 2) / cam.zoom + cam.x,
      y: (sy - rect.height / 2) / cam.zoom + cam.y
    };
  }

  function findNodeAt(wx, wy, isTouch = false) {
    // 1. Prioritize immediate step-by-step neighbor arrows!
    if (stepChoices && stepChoices.length > 0) {
      const screenPad = isTouch ? 48 : 32;
      const worldRadius = Math.max(36, screenPad / cam.zoom);
      let bestStep = null;
      let bestD = worldRadius;
      for (const ch of stepChoices) {
        const n = BOARD.NODES[ch.nodeId];
        if (!n) continue;
        const d = Math.hypot(n.x - wx, n.y - wy);
        if (d < bestD) {
          bestD = d;
          bestStep = ch.nodeId;
        }
      }
      if (bestStep) return bestStep;
    }

    // 2. Next prioritize reachable glowing goal spaces
    if (reachableMap && reachableMap.size > 0) {
      const screenPad = isTouch ? 44 : 28;
      const worldRadius = Math.max(34, screenPad / cam.zoom);
      let bestReach = null;
      let bestD = worldRadius;
      for (const nid of reachableMap.keys()) {
        const n = BOARD.NODES[nid];
        if (!n) continue;
        const d = Math.hypot(n.x - wx, n.y - wy);
        if (d < bestD) {
          bestD = d;
          bestReach = nid;
        }
      }
      if (bestReach) return bestReach;
    }

    const baseR = isTouch ? Math.max(34, 34 / cam.zoom) : 32;
    let best = null;
    let bestD = baseR;
    for (const n of BOARD.NODE_LIST) {
      const d = Math.hypot(n.x - wx, n.y - wy);
      const r = n.type === 'city' ? Math.max(32, baseR) : Math.max(24, baseR * 0.85);
      if (d < r && d < bestD) {
        bestD = d;
        best = n.id;
      }
    }
    return best;
  }

  function focusNode(nodeId, zoom = null) {
    const n = BOARD.NODES[nodeId];
    if (!n) return;
    cam.targetX = n.x;
    cam.targetY = n.y;
    if (zoom !== null) cam.targetZoom = clamp(zoom, 0.26, 1.65);
  }

  function zoomBy(factor) {
    cam.targetZoom = clamp(cam.targetZoom * factor, 0.26, 1.65);
  }

  function fitWorld() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const zx = (rect.width - 30) / BOARD.MAP_W;
    const zy = (rect.height - 30) / BOARD.MAP_H;
    cam.targetX = BOARD.MAP_W / 2;
    cam.targetY = BOARD.MAP_H / 2;
    cam.targetZoom = clamp(Math.min(zx, zy), 0.26, 1.0);
  }

  function setReachable(mapOrNull) {
    reachableMap = mapOrNull;
  }

  function setStepChoices(choices) {
    stepChoices = choices || [];
  }

  function startPlaneAnimation(playerIndex, path, onDone) {
    animPlane = { playerIndex, path, segIndex: 0, segT: 0, onDone };
  }

  function tracePoly(xy) {
    if (!xy || xy.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(xy[0][0], xy[0][1]);
    for (let i = 1; i < xy.length; i++) {
      ctx.lineTo(xy[i][0], xy[i][1]);
    }
    ctx.closePath();
  }

  // Draw Momotetsu-style 3D rounded square space tile
  function drawMomotetsuSpace(x, y, type, isReachable) {
    const styles = {
      blue:   { top: '#3b82f6', side: '#1d4ed8', rim: '#bfdbfe', text: '+' },
      yellow: { top: '#fbbf24', side: '#b45309', rim: '#fef08a', text: '★' },
      red:    { top: '#ef4444', side: '#991b1b', rim: '#fecaca', text: '−' }
    };
    const st = styles[type] || styles.blue;
    const w = 24, h = 18, depth = 5;

    ctx.save();
    ctx.translate(x, y);

    // Drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 1, -h / 2 + depth + 2, w, h, 7);
    ctx.fill();

    // 3D base side
    ctx.fillStyle = st.side;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2 + depth, w, h, 7);
    ctx.fill();

    // Top glossy tile
    ctx.fillStyle = st.top;
    ctx.strokeStyle = isReachable ? '#fef08a' : '#ffffff';
    ctx.lineWidth = isReachable ? 3.5 : 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 7);
    ctx.fill();
    ctx.stroke();

    // Top highlight shine
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 3, -h / 2 + 2, w - 6, 5, 3);
    ctx.fill();

    // Symbol
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 13px "M PLUS Rounded 1c", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.text, 0, 0.5);

    ctx.restore();
  }

  // Draw Momotetsu-style 3D Station / Major City tile!
  function drawMomotetsuCity(n, isReachable, isMissionTarget) {
    const regInfo = DATA.getRegionInfo(n.region);
    ctx.save();
    ctx.translate(n.x, n.y);

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D circular station platform
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = isReachable ? '#fde047' : '#dc2626';
    ctx.lineWidth = isReachable ? 4.5 : 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute mini country ball emblem inside the station!
    const sp = window.WC_BALL.getBallSprite(n.countryId, 11);
    ctx.drawImage(sp.canvas, -sp.half, -sp.half - 1, sp.size, sp.size);

    // Momotetsu-style wooden/white station signboard!
    ctx.font = '900 13px "M PLUS Rounded 1c", system-ui, sans-serif';
    const lw = ctx.measureText(n.name).width + 16;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = regInfo.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-lw / 2, 18, lw, 22, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.name, 0, 29.5);

    // Bouncing Momotetsu-style destination arrow!
    if (isMissionTarget) {
      const bounce = Math.abs(Math.sin(time * 5.5)) * 12;
      ctx.save();
      ctx.translate(0, -34 - bounce);
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 25, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 12px "M PLUS Rounded 1c", system-ui, sans-serif';
      ctx.fillText('📦 目的地!', 0, -3);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawAirplaneWithBall(x, y, angle, player, isCurrent) {
    ctx.save();
    ctx.translate(x, y);

    if (isCurrent) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.36)';
      ctx.beginPath();
      ctx.arc(0, 0, 32 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 24, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.ellipse(2, 4, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-18, 4); ctx.lineTo(-26, -6); ctx.lineTo(-14, 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    const sp = window.WC_BALL.getBallSprite(player.avatarId, 16);
    ctx.drawImage(sp.canvas, -sp.half, -sp.half - 8, sp.size, sp.size);

    ctx.font = '800 11px "M PLUS Rounded 1c", system-ui, sans-serif';
    const tag = player.name;
    const tw = ctx.measureText(tag).width + 12;
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -40, tw, 17, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, 0, -31.5);

    ctx.restore();
  }

  function render(state, dt = 0.016) {
    if (!canvas || !ctx || !state) return;
    time += dt;

    cam.x += (cam.targetX - cam.x) * Math.min(1, dt * 7);
    cam.y += (cam.targetY - cam.y) * Math.min(1, dt * 7);
    cam.zoom += (cam.targetZoom - cam.zoom) * Math.min(1, dt * 7);

    let animPos = null;
    if (animPlane) {
      const speed = 5.2;
      animPlane.segT += dt * speed;
      if (animPlane.segT >= 1) {
        animPlane.segT = 0;
        animPlane.segIndex++;
        if (window.WC_AUDIO) window.WC_AUDIO.playFly();
        if (animPlane.segIndex >= animPlane.path.length - 1) {
          const done = animPlane.onDone;
          animPlane = null;
          if (done) done();
        }
      }
      if (animPlane) {
        const from = BOARD.NODES[animPlane.path[animPlane.segIndex]];
        const to = BOARD.NODES[animPlane.path[animPlane.segIndex + 1]];
        const t = animPlane.segT;
        let x, y, angle;
        if (Math.abs(to.x - from.x) > BOARD.MAP_W * 0.5) {
          x = t < 0.5 ? from.x + (BOARD.MAP_W - from.x) * (t * 2) : to.x * ((t - 0.5) * 2);
          y = from.y + (to.y - from.y) * t;
          angle = 0;
        } else {
          x = from.x + (to.x - from.x) * t;
          y = from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 20;
          angle = Math.atan2(to.y - from.y, to.x - from.x);
        }
        animPos = { playerIndex: animPlane.playerIndex, x, y, angle };
        cam.targetX = x;
        cam.targetY = y;
      }
    }

    const rect = canvas.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;

    // Deep realistic ocean gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#1e88c9');
    bgGrad.addColorStop(0.5, '#2b9fe0');
    bgGrad.addColorStop(1, '#1875b5');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // Subtle latitude/longitude map lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.lineWidth = 2;
    for (let gy = 200; gy < BOARD.MAP_H; gy += 200) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(BOARD.MAP_W, gy); ctx.stroke();
    }
    for (let gx = 300; gx < BOARD.MAP_W; gx += 300) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, BOARD.MAP_H); ctx.stroke();
    }

    // 1. Shallow coastal water glow around all continents!
    ctx.save();
    for (const m of PROJECTED_LAND) {
      tracePoly(m.xy);
      ctx.lineJoin = 'round';
      ctx.lineWidth = 26;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.stroke();
    }
    ctx.restore();

    // 2. Continent 3D drop shadow (Momotetsu diorama feel!)
    ctx.save();
    ctx.translate(0, 10);
    for (const m of PROJECTED_LAND) {
      tracePoly(m.xy);
      ctx.fillStyle = 'rgba(12, 74, 110, 0.42)';
      ctx.fill();
    }
    ctx.restore();

    // 3. Real-world Continent Landmasses
    for (const m of PROJECTED_LAND) {
      tracePoly(m.xy);
      ctx.fillStyle = m.color;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = m.stroke;
      ctx.stroke();
    }

    // 4. Natural biome overlays (Sahara, Amazon, Outback, Snow)
    for (const b of PROJECTED_BIOMES) {
      tracePoly(b.xy);
      ctx.fillStyle = b.color;
      ctx.fill();
    }

    // Region watermarks
    ctx.font = '900 32px "M PLUS Rounded 1c", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    for (const l of PROJECTED_LABELS) {
      ctx.fillText(l.name, l.xy[0], l.xy[1]);
    }

    // 4.5. Famous World Landmark Illustrations (Tokyo Tower/Fuji, Sahara, Uluru, Eiffel, Pyramids, etc.!)
    if (window.WC_LANDMARKS) {
      window.WC_LANDMARKS.drawAll(ctx);
    }

    // 5. Momotetsu-style Flight Track Lines (solid dark rim + bright sky-rail center!)
    for (const e of BOARD.EDGES) {
      const a = BOARD.NODES[e.from];
      const b = BOARD.NODES[e.to];
      if (!a || !b) continue;

      ctx.save();
      ctx.lineCap = 'round';
      const drawSeg = (x1, y1, x2, y2) => {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -time * 16;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      };

      if (e.wrap) {
        const rightNode = a.x > b.x ? a : b;
        const leftNode = a.x > b.x ? b : a;
        drawSeg(rightNode.x, rightNode.y, BOARD.MAP_W + 40, rightNode.y);
        drawSeg(-40, leftNode.y, leftNode.x, leftNode.y);
      } else {
        drawSeg(a.x, a.y, b.x, b.y);
      }
      ctx.restore();
    }

    // Highlight hovered reachable path
    if (hoverNodeId && reachableMap && reachableMap.has(hoverNodeId)) {
      const path = reachableMap.get(hoverNodeId);
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      for (let i = 0; i < path.length - 1; i++) {
        const a = BOARD.NODES[path[i]];
        const b = BOARD.NODES[path[i + 1]];
        if (Math.abs(a.x - b.x) < BOARD.MAP_W * 0.5) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.restore();
    }

    const missionTargetId = state.destination?.cityId || state.players[state.currentPlayerIndex]?.mission?.targetCityId;

    // 6. Draw Intermediate Blue / Yellow / Red 3D Spaces first
    for (const n of BOARD.NODE_LIST) {
      if (n.type === 'city') continue;
      const isReachable = reachableMap && reachableMap.has(n.id);
      if (isReachable) {
        const pulse = 1 + Math.sin(time * 7) * 0.18;
        ctx.fillStyle = hoverNodeId === n.id ? 'rgba(253, 224, 71, 0.78)' : 'rgba(253, 224, 71, 0.48)';
        ctx.beginPath(); ctx.arc(n.x, n.y, 24 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      drawMomotetsuSpace(n.x, n.y, n.type, isReachable);
    }

    // 7. Draw 48 Major City Stations on top
    for (const n of BOARD.NODE_LIST) {
      if (n.type !== 'city') continue;
      const isReachable = reachableMap && reachableMap.has(n.id);
      if (isReachable) {
        const pulse = 1 + Math.sin(time * 7) * 0.16;
        ctx.fillStyle = hoverNodeId === n.id ? 'rgba(253, 224, 71, 0.78)' : 'rgba(253, 224, 71, 0.45)';
        ctx.beginPath(); ctx.arc(n.x, n.y, 34 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      drawMomotetsuCity(n, isReachable, n.id === missionTargetId);
    }

    // 8. Draw Players & trailing Plushie Pets
    const nodeOccupancy = {};
    state.players.forEach((p, idx) => {
      if (animPos && animPos.playerIndex === idx) return;
      if (!nodeOccupancy[p.nodeId]) nodeOccupancy[p.nodeId] = [];
      nodeOccupancy[p.nodeId].push(idx);
    });

    state.players.forEach((p, idx) => {
      const isCurrent = idx === state.currentPlayerIndex;
      let px, py, angle = 0;

      if (animPos && animPos.playerIndex === idx) {
        px = animPos.x; py = animPos.y; angle = animPos.angle;
      } else {
        const node = BOARD.NODES[p.nodeId];
        if (!node) return;
        const group = nodeOccupancy[p.nodeId] || [idx];
        const posInGroup = group.indexOf(idx);
        const offsetAngle = (posInGroup / Math.max(1, group.length)) * Math.PI * 2;
        const spread = group.length > 1 ? 22 : 0;
        px = node.x + Math.cos(offsetAngle) * spread;
        py = node.y + Math.sin(offsetAngle) * spread - 6;
      }

      const followers = [
        ...p.pets.map(pid => ({ kind: 'pet', id: pid })),
        ...p.eggs.map(() => ({ kind: 'egg', id: 'egg' }))
      ];
      followers.forEach((f, fIdx) => {
        const fx = px - 26 - fIdx * 20;
        const fy = py + 16 + Math.sin(time * 4 + fIdx) * 4;
        window.WC_PET_RENDERER.drawPet(ctx, fx, fy, 11, f.id, time + fIdx);
      });

      drawAirplaneWithBall(px, py, angle, p, isCurrent);
    });

    // 9. Draw Momotetsu-style step-by-step directional arrows on adjacent spaces!
    if (stepChoices && stepChoices.length > 0 && !animPlane) {
      const arrows = { up: '▲', down: '▼', left: '◀', right: '▶' };
      const bob = Math.sin(time * 8) * 4;
      for (const ch of stepChoices) {
        const n = BOARD.NODES[ch.nodeId];
        if (!n) continue;
        ctx.save();
        ctx.translate(n.x, n.y - 24 + bob);
        ctx.fillStyle = ch.isBack ? '#f97316' : '#16a34a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 15px "M PLUS Rounded 1c", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch.isBack ? '↩' : (arrows[ch.dir] || '●'), 0, 1);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  return {
    init,
    resize,
    render,
    focusNode,
    zoomBy,
    fitWorld,
    setReachable,
    setStepChoices,
    startPlaneAnimation
  };
})();
