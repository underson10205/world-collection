// World Collection - Interactive World Map Canvas2D Renderer
window.WC_MAP = (() => {
  const BOARD = window.WC_BOARD;
  const DATA = window.WC_DATA;

  let canvas = null;
  let ctx = null;
  let cam = { x: 1400, y: 520, zoom: 0.72, targetX: 1400, targetY: 520, targetZoom: 0.72 };
  let isDragging = false;
  let dragStart = { x: 0, y: 0, camX: 0, camY: 0, moved: false };
  let hoverNodeId = null;
  let reachableMap = null; // Map<nodeId, path[]>
  let onNodeClick = null;
  let animPlane = null; // { playerIndex, path, progress, onDone }
  let time = 0;

  // Stylized kid-friendly continent polygons on 2200x1150 world map
  const CONTINENTS = [
    {
      name: '北アメリカ', region: 'north_america', fill: '#a7e89b', stroke: '#4d9b48',
      labelPos: [440, 225],
      pts: [[140,170],[290,120],[520,125],[670,195],[640,340],[560,430],[475,540],[490,605],[425,595],[340,515],[260,430],[220,310]]
    },
    {
      name: '南アメリカ', region: 'south_america', fill: '#c4e888', stroke: '#629c3a',
      labelPos: [655, 760],
      pts: [[500,615],[635,620],[815,720],[825,830],[715,965],[630,1045],[565,980],[525,840],[490,715]]
    },
    {
      name: 'ヨーロッパ', region: 'europe', fill: '#b8e6b8', stroke: '#4c9662',
      labelPos: [1135, 165],
      pts: [[955,260],[1030,170],[1195,140],[1350,165],[1365,330],[1260,395],[1130,425],[1005,400],[955,340]]
    },
    {
      name: 'アフリカ', region: 'africa', fill: '#f2e09d', stroke: '#b59442',
      labelPos: [1135, 650],
      pts: [[955,445],[1120,425],[1260,460],[1345,575],[1335,730],[1235,945],[1145,955],[1070,795],[1025,655],[935,565]]
    },
    {
      name: 'アジア', region: 'asia', fill: '#d6e89b', stroke: '#729c3f',
      labelPos: [1615, 255],
      pts: [[1355,165],[1650,150],[1940,220],[1955,380],[1865,480],[1730,585],[1610,635],[1505,570],[1420,555],[1310,515],[1315,380]]
    },
    {
      name: 'オセアニア', region: 'oceania', fill: '#f7d19c', stroke: '#bf7f36',
      labelPos: [1925, 815],
      pts: [[1765,785],[1925,755],[2025,835],[1995,965],[1835,975],[1755,895]]
    },
    // Japan / UK / Madagascar / NZ accent islands
    { name: '', region: 'asia', fill: '#d6e89b', stroke: '#729c3f', pts: [[1835,365],[1885,375],[1895,440],[1845,450]] },
    { name: '', region: 'oceania', fill: '#f7d19c', stroke: '#bf7f36', pts: [[2035,915],[2095,930],[2085,995],[2035,980]] },
    { name: '', region: 'oceania', fill: '#f7d19c', stroke: '#bf7f36', pts: [[2035,625],[2105,635],[2100,685],[2040,680]] },
    { name: '', region: 'africa', fill: '#f2e09d', stroke: '#b59442', pts: [[1335,795],[1375,805],[1365,895],[1325,885]] }
  ];

  function init(canvasEl, clickCallback) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    onNodeClick = clickCallback;

    resize();
    window.addEventListener('resize', resize);

    // Mouse / Touch pan & click
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      isDragging = true;
      dragStart = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        camX: cam.x,
        camY: cam.y,
        moved: false
      };
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (isDragging) {
        const dx = sx - dragStart.x;
        const dy = sy - dragStart.y;
        if (Math.hypot(dx, dy) > 6) dragStart.moved = true;
        cam.x = clamp(dragStart.camX - dx / cam.zoom, 100, BOARD.MAP_W - 100);
        cam.y = clamp(dragStart.camY - dy / cam.zoom, 80, BOARD.MAP_H - 80);
        cam.targetX = cam.x;
        cam.targetY = cam.y;
      } else {
        const wp = screenToWorld(sx, sy);
        hoverNodeId = findNodeAt(wp.x, wp.y);
        canvas.style.cursor = (hoverNodeId && reachableMap && reachableMap.has(hoverNodeId)) ? 'pointer' : (hoverNodeId ? 'grab' : 'grab');
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragStart.moved) {
        const rect = canvas.getBoundingClientRect();
        const wp = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
        const nid = findNodeAt(wp.x, wp.y);
        if (nid && onNodeClick) {
          onNodeClick(nid);
        }
      }
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      cam.targetZoom = clamp(cam.targetZoom * factor, 0.38, 1.55);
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

  function findNodeAt(wx, wy) {
    let best = null;
    let bestD = 34;
    for (const n of BOARD.NODE_LIST) {
      const d = Math.hypot(n.x - wx, n.y - wy);
      const r = n.type === 'city' ? 36 : 26;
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
    if (zoom !== null) cam.targetZoom = clamp(zoom, 0.38, 1.55);
  }

  function zoomBy(factor) {
    cam.targetZoom = clamp(cam.targetZoom * factor, 0.38, 1.55);
  }

  function fitWorld() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const zx = (rect.width - 40) / BOARD.MAP_W;
    const zy = (rect.height - 40) / BOARD.MAP_H;
    cam.targetX = BOARD.MAP_W / 2;
    cam.targetY = BOARD.MAP_H / 2;
    cam.targetZoom = clamp(Math.min(zx, zy), 0.38, 1.1);
  }

  function setReachable(mapOrNull) {
    reachableMap = mapOrNull;
  }

  function startPlaneAnimation(playerIndex, path, onDone) {
    animPlane = {
      playerIndex,
      path,
      segIndex: 0,
      segT: 0,
      onDone
    };
  }

  function drawSmoothPolygon(pts) {
    if (pts.length < 3) return;
    ctx.beginPath();
    const last = pts[pts.length - 1];
    ctx.moveTo((last[0] + pts[0][0]) / 2, (last[1] + pts[0][1]) / 2);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const next = pts[(i + 1) % pts.length];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + next[0]) / 2, (p[1] + next[1]) / 2);
    }
    ctx.closePath();
  }

  function drawAirplaneWithBall(x, y, angle, player, isCurrent) {
    ctx.save();
    ctx.translate(x, y);

    // Subtle glow for active player
    if (isCurrent) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, 32 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute white airplane under the Polandball!
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    // Wings
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 24, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Fuselage
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.ellipse(2, 4, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Tail
    ctx.beginPath();
    ctx.moveTo(-18, 4); ctx.lineTo(-26, -6); ctx.lineTo(-14, 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Polandball pilot sitting on top!
    const sp = window.WC_BALL.getBallSprite(player.avatarId, 16);
    ctx.drawImage(sp.canvas, -sp.half, -sp.half - 8, sp.size, sp.size);

    // Name tag pill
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

    // Smooth camera lerp
    cam.x += (cam.targetX - cam.x) * Math.min(1, dt * 7);
    cam.y += (cam.targetY - cam.y) * Math.min(1, dt * 7);
    cam.zoom += (cam.targetZoom - cam.zoom) * Math.min(1, dt * 7);

    // Advance airplane animation if running
    let animPos = null;
    if (animPlane) {
      const speed = 4.2; // steps per second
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
          // Wrap around Pacific
          x = t < 0.5 ? from.x + (BOARD.MAP_W - from.x) * (t * 2) : to.x * ((t - 0.5) * 2);
          y = from.y + (to.y - from.y) * t;
          angle = 0;
        } else {
          x = from.x + (to.x - from.x) * t;
          y = from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 22;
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

    // Ocean gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#5ec2f7');
    bgGrad.addColorStop(0.5, '#3aa5e8');
    bgGrad.addColorStop(1, '#2a8bd4');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // Subtle ocean wave grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    for (let gy = 150; gy < BOARD.MAP_H; gy += 150) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(BOARD.MAP_W, gy);
      ctx.stroke();
    }
    for (let gx = 200; gx < BOARD.MAP_W; gx += 200) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, BOARD.MAP_H);
      ctx.stroke();
    }

    // Draw Continents
    for (const c of CONTINENTS) {
      drawSmoothPolygon(c.pts);
      ctx.fillStyle = c.fill;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = c.stroke;
      ctx.stroke();

      if (c.name && c.labelPos) {
        ctx.font = '900 26px "M PLUS Rounded 1c", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.fillText(c.name, c.labelPos[0], c.labelPos[1]);
      }
    }

    // Draw Flight Routes (Edges)
    for (const e of BOARD.EDGES) {
      const a = BOARD.NODES[e.from];
      const b = BOARD.NODES[e.to];
      if (!a || !b) continue;

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -time * 18;

      if (e.wrap) {
        // Draw dashed line out to map edge on both sides
        const rightNode = a.x > b.x ? a : b;
        const leftNode = a.x > b.x ? b : a;
        ctx.beginPath();
        ctx.moveTo(rightNode.x, rightNode.y); ctx.lineTo(BOARD.MAP_W + 30, rightNode.y);
        ctx.moveTo(leftNode.x, leftNode.y); ctx.lineTo(-30, leftNode.y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Highlight hovered reachable path
    if (hoverNodeId && reachableMap && reachableMap.has(hoverNodeId)) {
      const path = reachableMap.get(hoverNodeId);
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      for (let i = 0; i < path.length - 1; i++) {
        const a = BOARD.NODES[path[i]];
        const b = BOARD.NODES[path[i + 1]];
        if (Math.abs(a.x - b.x) < BOARD.MAP_W * 0.5) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    const curPlayer = state.players[state.currentPlayerIndex];
    const missionTargetId = curPlayer?.mission?.targetCityId;

    // Draw Nodes
    for (const n of BOARD.NODE_LIST) {
      const isReachable = reachableMap && reachableMap.has(n.id);
      const isHover = hoverNodeId === n.id;

      if (isReachable) {
        const pulse = 1 + Math.sin(time * 7) * 0.16;
        ctx.fillStyle = isHover ? 'rgba(253, 224, 71, 0.7)' : 'rgba(253, 224, 71, 0.42)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, (n.type === 'city' ? 36 : 26) * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      if (n.type === 'city') {
        const regInfo = DATA.getRegionInfo(n.region);
        // City marker
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = isReachable ? '#f59e0b' : regInfo.color;
        ctx.lineWidth = isReachable ? 5 : 4;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // City country flag dot or town icon
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏙️', n.x, n.y + 1);

        // City label badge
        ctx.font = '800 13px "M PLUS Rounded 1c", system-ui, sans-serif';
        const lw = ctx.measureText(n.name).width + 14;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.beginPath();
        ctx.roundRect(n.x - lw / 2, n.y + 24, lw, 20, 8);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(n.name, n.x, n.y + 34.5);

        // Mission target pin!
        if (n.id === missionTargetId) {
          const bounce = Math.abs(Math.sin(time * 5)) * 10;
          ctx.save();
          ctx.translate(n.x, n.y - 36 - bounce);
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(-38, -15, 76, 24, 10);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 11px "M PLUS Rounded 1c", system-ui, sans-serif';
          ctx.fillText('📦 おつかい!', 0, -2.5);
          ctx.restore();
        }
      } else {
        // Blue / Yellow / Red node
        const styles = {
          blue:   { fill: '#2563eb', ring: '#93c5fd', text: '+G' },
          yellow: { fill: '#f59e0b', ring: '#fef08a', text: '★' },
          red:    { fill: '#dc2626', ring: '#fca5a5', text: '-G' }
        };
        const st = styles[n.type] || styles.blue;
        ctx.fillStyle = st.fill;
        ctx.strokeStyle = isReachable ? '#fef08a' : '#ffffff';
        ctx.lineWidth = isReachable ? 4.5 : 3;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 11px "M PLUS Rounded 1c", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.text, n.x, n.y + 0.5);
      }
    }

    // Group players by nodeId for nice offset when sharing a space
    const nodeOccupancy = {};
    state.players.forEach((p, idx) => {
      if (animPos && animPos.playerIndex === idx) return;
      if (!nodeOccupancy[p.nodeId]) nodeOccupancy[p.nodeId] = [];
      nodeOccupancy[p.nodeId].push(idx);
    });

    // Draw Players & their trailing Plushie Pets!
    state.players.forEach((p, idx) => {
      const isCurrent = idx === state.currentPlayerIndex;
      let px, py, angle = 0;

      if (animPos && animPos.playerIndex === idx) {
        px = animPos.x;
        py = animPos.y;
        angle = animPos.angle;
      } else {
        const node = BOARD.NODES[p.nodeId];
        if (!node) return;
        const group = nodeOccupancy[p.nodeId] || [idx];
        const posInGroup = group.indexOf(idx);
        const offsetAngle = (posInGroup / Math.max(1, group.length)) * Math.PI * 2;
        const spread = group.length > 1 ? 20 : 0;
        px = node.x + Math.cos(offsetAngle) * spread;
        py = node.y + Math.sin(offsetAngle) * spread - 6;
      }

      // Draw trailing pets behind the player!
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
    startPlaneAnimation
  };
})();
