// World Collection - Main UI Controller (Online 2-4 Multi-Device + Local Mode)
(() => {
  const DATA = window.WC_DATA;
  const BOARD = window.WC_BOARD;
  const IP = window.WC_ITEMS_PETS;
  const ENGINE = window.WC_ENGINE;
  const MAP = window.WC_MAP;
  const BALL = window.WC_BALL;
  const PETR = window.WC_PET_RENDERER;
  const AUDIO = window.WC_AUDIO;
  const NET = window.WC_NET;

  // Local mode setup state
  let setupCount = 2;
  let setupPlayers = [
    { name: 'プレイヤー1', avatarIdx: 0 },
    { name: 'プレイヤー2', avatarIdx: 1 },
    { name: 'プレイヤー3', avatarIdx: 2 },
    { name: 'プレイヤー4', avatarIdx: 3 }
  ];

  // Online mode state
  let onlineMode = false;
  let myProfile = { name: 'プレイヤー', avatarIdx: 0 };
  let myPlayerId = null;     // 'p_1' .. 'p_4' when online
  let seatMap = {};          // clientId -> playerId
  let lobbyMembers = [];     // [{ clientId, name, avatarId, seatIdx }]
  let resumeStateForLobby = null; // If hosting a saved game!
  let pendingTradeOffer = null;   // For online trade negotiation

  let currentReachable = null;
  let rafId = null;
  let lastFrame = 0;
  let mapInitialized = false;
  let lastStartedTurnKey = '';

  const $ = (id) => document.getElementById(id);

  function isMyTurn() {
    if (!onlineMode) return true;
    const cur = ENGINE.getCurrentPlayer();
    return !!(cur && cur.id === myPlayerId);
  }

  function getMyPlayer() {
    const st = ENGINE.getState();
    if (!st) return null;
    if (!onlineMode) return ENGINE.getCurrentPlayer();
    return st.players.find(p => p.id === myPlayerId) || ENGINE.getCurrentPlayer();
  }

  // ================= MODAL & SPECTATOR MIRROR SYSTEM =================
  let isViewingPrivateModal = false;
  let isSpectatorModalOpen = false;

  function sendNetMsg(type, payload) {
    if (!onlineMode) return;
    if (NET.isHost()) NET.broadcast(type, payload);
    else if (NET.isGuest()) NET.send(type, payload);
  }

  function broadcastMirrorUI(open, title = '', bodyHtml = '') {
    if (!onlineMode || !isMyTurn()) return;
    const cur = ENGINE.getCurrentPlayer();
    sendNetMsg('mirror_ui', {
      open,
      title,
      bodyHtml,
      actorName: cur ? cur.name : '相手'
    });
  }

  function syncMirrorSnapshot() {
    if (!onlineMode || !isMyTurn() || isViewingPrivateModal) return;
    if ($('modal-backdrop').classList.contains('hidden')) return;
    broadcastMirrorUI(true, $('modal-title').textContent, $('modal-body').innerHTML);
  }

  function broadcastMirrorTick(prefix, idx, total, winIdx = -1) {
    if (!onlineMode || !isMyTurn()) return;
    sendNetMsg('mirror_tick', { prefix, idx, total, winIdx });
  }

  function openModal({ title, bodyHtml, footerHtml = '', closable = false, onClose = null, privateModal = false }) {
    isViewingPrivateModal = !!privateModal;
    isSpectatorModalOpen = false;
    $('modal-dialog').classList.remove('spectator-mode');
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = bodyHtml;
    $('modal-footer').innerHTML = footerHtml;
    const closeBtn = $('modal-close');
    closeBtn.classList.toggle('hidden', !closable);
    closeBtn.onclick = () => {
      AUDIO.playClick();
      closeModal();
      if (onClose) onClose();
    };
    $('modal-backdrop').classList.remove('hidden');

    if (onlineMode && isMyTurn() && !privateModal) {
      broadcastMirrorUI(true, title, bodyHtml);
    }
  }

  function showSpectatorModal(payload) {
    if (isMyTurn() || isViewingPrivateModal) return;
    if (!payload.open) {
      if (isSpectatorModalOpen) {
        isSpectatorModalOpen = false;
        $('modal-dialog').classList.remove('spectator-mode');
        $('modal-backdrop').classList.add('hidden');
      }
      return;
    }
    isSpectatorModalOpen = true;
    $('modal-dialog').classList.add('spectator-mode');
    $('modal-title').innerHTML = `<span class="spectator-badge">👀 ${payload.actorName}の画面</span>${payload.title}`;
    $('modal-body').innerHTML = payload.bodyHtml;
    $('modal-footer').innerHTML = `<span style="font-size:12px;font-weight:800;color:#64748b;margin-right:auto;">👀 ${payload.actorName}が操作中…（見る専用）</span><button id="btn-spec-hide" class="btn btn-secondary btn-sm">地図を見る</button>`;
    const closeBtn = $('modal-close');
    closeBtn.classList.remove('hidden');
    const hideSpec = () => {
      AUDIO.playClick();
      isSpectatorModalOpen = false;
      $('modal-dialog').classList.remove('spectator-mode');
      $('modal-backdrop').classList.add('hidden');
    };
    closeBtn.onclick = hideSpec;
    $('btn-spec-hide').onclick = hideSpec;
    $('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    const wasPublicMyTurn = onlineMode && isMyTurn() && !isViewingPrivateModal && !isSpectatorModalOpen;
    isViewingPrivateModal = false;
    isSpectatorModalOpen = false;
    $('modal-dialog').classList.remove('spectator-mode');
    $('modal-backdrop').classList.add('hidden');
    if (wasPublicMyTurn) {
      broadcastMirrorUI(false);
    }
  }

  function showBanner(text) {
    const el = $('map-banner');
    if (!text) el.classList.add('hidden');
    else {
      el.textContent = text;
      el.classList.remove('hidden');
    }
  }

  // ================= NETWORK SYNC =================
  function pushStateToNetwork(extraType = null, extraPayload = null) {
    if (!onlineMode) return;
    const st = ENGINE.getState();
    if (NET.isHost()) {
      ENGINE.saveAuto();
      NET.broadcast('sync_state', { state: st });
      if (extraType) NET.broadcast(extraType, extraPayload);
    } else if (NET.isGuest()) {
      NET.send('sync_state', { state: st });
      if (extraType) NET.send(extraType, extraPayload);
    }
  }

  function setupNetworkHandlers() {
    NET.on('peer_joined', (cid) => {
      if (!NET.isHost()) return;
      AUDIO.playCoin();
      // Ask guest to send profile, and send current lobby
      NET.sendTo(cid, 'lobby_update', {
        members: lobbyMembers,
        resumePlayers: resumeStateForLobby ? resumeStateForLobby.players.map(p => ({
          id: p.id, name: p.name, avatarId: p.avatarId,
          cards: Object.keys(p.cards).filter(k => p.cards[k] > 0).length
        })) : null
      });
    });

    NET.on('peer_left', (cid) => {
      if (!NET.isHost()) return;
      lobbyMembers = lobbyMembers.filter(m => m.clientId !== cid);
      broadcastLobby();
      renderLobbyUI();
    });

    NET.on('disconnected', () => {
      if (onlineMode) {
        showBanner('⚠️ ホストとの通信が切れました。もう一度接続してね。');
      }
    });

    NET.on('message', (fromCid, type, payload) => {
      // ---- LOBBY MESSAGES ----
      if (type === 'hello' && NET.isHost()) {
        const existing = lobbyMembers.find(m => m.clientId === fromCid);
        if (existing) {
          existing.name = payload.name;
          existing.avatarId = payload.avatarId;
        } else {
          // Auto-assign first free seat if resume mode
          let seatIdx = lobbyMembers.length;
          if (resumeStateForLobby) {
            const taken = new Set(lobbyMembers.map(m => m.seatIdx));
            seatIdx = 0;
            while (taken.has(seatIdx) && seatIdx < resumeStateForLobby.players.length) seatIdx++;
          }
          lobbyMembers.push({
            clientId: fromCid,
            name: payload.name || 'ゲスト',
            avatarId: payload.avatarId || 'PL',
            seatIdx
          });
        }
        broadcastLobby();
        renderLobbyUI();
        return;
      }

      if (type === 'claim_seat' && NET.isHost()) {
        const m = lobbyMembers.find(x => x.clientId === fromCid);
        if (m) {
          // Swap or claim
          const other = lobbyMembers.find(x => x.seatIdx === payload.seatIdx && x.clientId !== fromCid);
          if (other) other.seatIdx = m.seatIdx;
          m.seatIdx = payload.seatIdx;
          broadcastLobby();
          renderLobbyUI();
        }
        return;
      }

      if (type === 'lobby_update' && NET.isGuest()) {
        lobbyMembers = payload.members || [];
        resumeStateForLobby = payload.resumePlayers ? { players: payload.resumePlayers } : null;
        renderLobbyUI();
        return;
      }

      if (type === 'game_start' && NET.isGuest()) {
        seatMap = payload.seatMap || {};
        myPlayerId = seatMap[NET.getClientId()] || payload.state.players[0].id;
        ENGINE.setState(payload.state);
        AUDIO.playFanfare();
        enterGameScreen(payload.isResume);
        return;
      }

      // ---- IN-GAME SYNC MESSAGES ----
      if (type === 'sync_state') {
        const prevTurnKey = `${ENGINE.getState()?.turn}:${ENGINE.getState()?.currentPlayerIndex}`;
        ENGINE.setState(payload.state);
        if (NET.isHost()) {
          ENGINE.saveAuto();
          NET.broadcast('sync_state', payload, fromCid);
        }
        updateHUD();
        if (payload.state.phase === 'finished') {
          showVictoryModal();
        } else if (isMyTurn() && payload.state.phase === 'turn_start') {
          const newTurnKey = `${payload.state.turn}:${payload.state.currentPlayerIndex}`;
          if (newTurnKey !== lastStartedTurnKey || newTurnKey !== prevTurnKey) {
            beginTurn();
          }
        }
        return;
      }

      if (type === 'plane_anim') {
        if (NET.isHost()) NET.broadcast('plane_anim', payload, fromCid);
        MAP.startPlaneAnimation(payload.playerIndex, payload.path, () => {
          updateHUD();
        });
        return;
      }

      if (type === 'turn_advance') {
        if (NET.isHost()) NET.broadcast('turn_advance', payload, fromCid);
        ENGINE.setState(payload.state);
        if (NET.isHost()) ENGINE.saveAuto();
        updateHUD();
        if (ENGINE.getState().phase === 'finished') {
          showVictoryModal();
        } else if (isMyTurn()) {
          beginTurn();
        } else {
          const cur = ENGINE.getCurrentPlayer();
          if (cur) {
            MAP.focusNode(cur.nodeId, 0.72);
            showBanner(`✈️ ${cur.name}のターン！（見守り中…図鑑やペットは見られるよ）`);
          }
        }
        return;
      }

      // ---- ONLINE TWO-WAY REALTIME TRADE NEGOTIATION ----
      if (type === 'trade_start' || type === 'trade_sync' || type === 'trade_complete' || type === 'trade_cancel') {
        if (NET.isHost() && payload.toPlayerId && payload.toPlayerId !== myPlayerId) {
          const targetCid = Object.keys(seatMap).find(c => seatMap[c] === payload.toPlayerId);
          if (targetCid) NET.sendTo(targetCid, type, payload);
          return;
        }
        if (!payload.toPlayerId || payload.toPlayerId === myPlayerId) {
          handleIncomingTradeMessage(type, payload);
        }
        return;
      }

      if (type === 'global_event') {
        if (NET.isHost()) NET.broadcast('global_event', payload, fromCid);
        // Never overwrite an active interactive modal (prevents quiz/turn deadlocks!)
        const modalOpen = !$('modal-backdrop').classList.contains('hidden') && !isSpectatorModalOpen;
        if (modalOpen) {
          playGlobalSound(payload.sound);
          showBanner(`${payload.icon} ${payload.title}`);
        } else {
          showGlobalEventBroadcastModal(payload);
        }
        return;
      }

      if (type === 'mirror_ui') {
        if (NET.isHost()) NET.broadcast('mirror_ui', payload, fromCid);
        showSpectatorModal(payload);
        return;
      }

      if (type === 'mirror_tick') {
        if (NET.isHost()) NET.broadcast('mirror_tick', payload, fromCid);
        if (isSpectatorModalOpen) {
          const { prefix, idx, total, winIdx } = payload;
          for (let i = 0; i < total; i++) {
            const el = $(`${prefix}${i}`);
            if (el) el.classList.toggle('active', i === idx);
          }
          if (winIdx >= 0) {
            const winEl = $(`${prefix}${winIdx}`);
            if (winEl) { winEl.classList.remove('active'); winEl.classList.add('winner'); }
            AUDIO.playFanfare();
          } else {
            AUDIO.playTick();
          }
        }
        return;
      }

      if (type === 'mirror_lottery') {
        if (NET.isHost()) NET.broadcast('mirror_lottery', payload, fromCid);
        if (isSpectatorModalOpen) {
          const drum = $('lottery-drum');
          if (drum) drum.innerHTML = payload.html;
        }
        if (payload.done) {
          if (payload.bannerText) showBanner(payload.bannerText);
          if (payload.won) AUDIO.playFanfare();
          else AUDIO.playLose();
        } else if (isSpectatorModalOpen) {
          AUDIO.playTick();
        }
        return;
      }

      if (type === 'dice_anim') {
        if (NET.isHost()) NET.broadcast('dice_anim', payload, fromCid);
        if (!isMyTurn()) {
          showBanner(`🎲 ${payload.actorName}がサイコロをふったよ！`);
          playDiceRollAnimation(payload.rolls, payload.sum, () => {
            showBanner(`🎲 ${payload.actorName}は ${payload.sum}マス進む！行き先をえらんでいます…`);
          });
        }
        return;
      }
    });
  }

  function broadcastLobby() {
    if (!NET.isHost()) return;
    NET.broadcast('lobby_update', {
      members: lobbyMembers,
      resumePlayers: resumeStateForLobby ? resumeStateForLobby.players.map(p => ({
        id: p.id, name: p.name, avatarId: p.avatarId,
        cards: Object.keys(p.cards).filter(k => p.cards[k] > 0).length
      })) : null
    });
  }

  // ================= TITLE SCREEN =================
  function initTitleScreen() {
    onlineMode = false;
    myPlayerId = null;
    resumeStateForLobby = null;
    NET.close();
    setupNetworkHandlers();

    // Load saved profile from localStorage
    try {
      const savedProf = JSON.parse(localStorage.getItem('wc_my_profile') || 'null');
      if (savedProf) myProfile = savedProf;
    } catch {}

    // Pet preview strip
    $('title-pet-strip').innerHTML = IP.PET_LIST.map(p => `
      <div class="pet-preview-chip">
        <img src="${PETR.getPetDataURL(p.id, 64)}" alt="${p.name}" />
        <span>${p.name}</span>
      </div>
    `).join('');

    // Mode tabs (Online vs Local)
    $('title-mode-tabs').querySelectorAll('.mode-tab').forEach(btn => {
      btn.onclick = () => {
        AUDIO.playClick();
        const mode = btn.dataset.mode;
        $('title-mode-tabs').querySelectorAll('.mode-tab').forEach(b => b.classList.toggle('active', b === btn));
        $('online-panel').classList.toggle('hidden', mode !== 'online');
        $('local-panel').classList.toggle('hidden', mode !== 'local');
      };
    });

    // Online Profile UI
    function renderMyProfile() {
      const av = IP.AVATAR_CHOICES[myProfile.avatarIdx % IP.AVATAR_CHOICES.length];
      $('my-avatar-img').src = BALL.getBallDataURL(av.id, 96);
      $('my-name-input').value = myProfile.name;
      $('my-avatar-hint').textContent = `${av.name}（タップで変更）`;
      try { localStorage.setItem('wc_my_profile', JSON.stringify(myProfile)); } catch {}
    }
    renderMyProfile();
    $('my-avatar-btn').onclick = () => {
      AUDIO.playClick();
      myProfile.avatarIdx = (myProfile.avatarIdx + 1) % IP.AVATAR_CHOICES.length;
      renderMyProfile();
    };
    $('my-name-input').oninput = (e) => {
      myProfile.name = e.target.value;
      try { localStorage.setItem('wc_my_profile', JSON.stringify(myProfile)); } catch {}
    };

    // Auto-save check (both Online & Local)
    const autoSum = ENGINE.getSlotSummary('auto');
    if (autoSum) {
      $('resume-box').classList.remove('hidden');
      $('btn-host-resume').classList.remove('hidden');
      const dtStr = new Date(autoSum.updatedAt).toLocaleString('ja-JP');
      const pStr = autoSum.players.map(p => `${p.name}(${p.cards}/193)`).join('・');
      $('resume-info').innerHTML = `<div>💾 オートセーブあり（${autoSum.turn}ターン目 / ${dtStr}）</div><div>${pStr}</div>`;
      $('btn-host-resume').textContent = `▶️ つづきからへやをつくる（${autoSum.turn}ターン目）`;
    } else {
      $('resume-box').classList.add('hidden');
      $('btn-host-resume').classList.add('hidden');
    }

    // Online Host Buttons
    $('btn-host-new').onclick = () => startHostLobby(null);
    $('btn-host-resume').onclick = () => {
      const s = ENGINE.loadAuto();
      if (s) startHostLobby(s);
    };
    $('btn-host-slot').onclick = () => {
      AUDIO.playClick();
      openSaveLoadModal(true, (loadedState) => startHostLobby(loadedState));
    };

    // Online Guest Join Button
    $('btn-join-room').onclick = () => startGuestJoin($('join-code-input').value);
    $('btn-lobby-leave').onclick = () => {
      AUDIO.playClick();
      NET.close();
      $('online-lobby').classList.add('hidden');
      $('online-entry-actions').classList.remove('hidden');
    };
    $('btn-lobby-start').onclick = () => hostStartOnlineGame();

    // Local Setup
    $('player-count-pills').querySelectorAll('.pill').forEach(btn => {
      btn.onclick = () => {
        AUDIO.playClick();
        setupCount = Number(btn.dataset.count);
        $('player-count-pills').querySelectorAll('.pill').forEach(b => b.classList.toggle('active', b === btn));
        renderSetupPlayers();
      };
    });
    renderSetupPlayers();

    $('btn-start-new').onclick = () => {
      onlineMode = false;
      AUDIO.playFanfare();
      const configs = setupPlayers.slice(0, setupCount).map((sp, i) => ({
        name: (sp.name || '').trim() || `プレイヤー${i + 1}`,
        avatarId: IP.AVATAR_CHOICES[sp.avatarIdx % IP.AVATAR_CHOICES.length].id
      }));
      ENGINE.newGame(configs);
      enterGameScreen(false);
    };
    $('btn-resume-auto').onclick = () => {
      onlineMode = false;
      AUDIO.playClick();
      const s = ENGINE.loadAuto();
      if (s) {
        ENGINE.setState(s);
        enterGameScreen(true);
      }
    };
    $('btn-open-load-title').onclick = () => {
      onlineMode = false;
      AUDIO.playClick();
      openSaveLoadModal(true);
    };

    // Auto-fill room code from URL (?room=1234)
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room');
    if (urlRoom && /^\d{4}$/.test(urlRoom)) {
      $('join-code-input').value = urlRoom;
      $('join-error-msg').style.color = '#1d4ed8';
      $('join-error-msg').textContent = `へやコード「${urlRoom}」を入力したよ！名前を決めて「へやにはいる！」を押してね！`;
    }
  }

  async function startHostLobby(savedStateOrNull) {
    AUDIO.playClick();
    onlineMode = true;
    resumeStateForLobby = savedStateOrNull;
    const av = IP.AVATAR_CHOICES[myProfile.avatarIdx % IP.AVATAR_CHOICES.length];
    lobbyMembers = [{
      clientId: 'host',
      name: (myProfile.name || '').trim() || 'ホスト',
      avatarId: av.id,
      seatIdx: 0
    }];

    $('online-entry-actions').classList.add('hidden');
    $('online-lobby').classList.remove('hidden');
    $('lobby-code').textContent = '作成中…';
    $('lobby-status').textContent = 'へやを準備しています…';

    const roomCode = await NET.host();
    $('lobby-code').textContent = roomCode;
    renderLobbyQR(roomCode);
    renderLobbyUI();
  }

  async function startGuestJoin(codeInput) {
    const code = String(codeInput || '').trim();
    if (!/^\d{4}$/.test(code)) {
      $('join-error-msg').style.color = '#dc2626';
      $('join-error-msg').textContent = '4けたの数字コードを入れてね！';
      return;
    }
    AUDIO.playClick();
    $('join-error-msg').style.color = '#1d4ed8';
    $('join-error-msg').textContent = `へや「${code}」に接続中…`;
    $('btn-join-room').disabled = true;

    try {
      await NET.join(code);
      onlineMode = true;
      const av = IP.AVATAR_CHOICES[myProfile.avatarIdx % IP.AVATAR_CHOICES.length];
      NET.send('hello', {
        name: (myProfile.name || '').trim() || 'ゲスト',
        avatarId: av.id
      });
      $('online-entry-actions').classList.add('hidden');
      $('online-lobby').classList.remove('hidden');
      $('lobby-code').textContent = code;
      renderLobbyQR(code);
      $('lobby-status').textContent = '接続完了！ホストがスタートするのを待っています…';
    } catch (err) {
      $('join-error-msg').style.color = '#dc2626';
      $('join-error-msg').textContent = err.message || '接続できませんでした';
    } finally {
      $('btn-join-room').disabled = false;
    }
  }

  function renderLobbyQR(roomCode) {
    const qrBox = $('lobby-qr');
    qrBox.innerHTML = '';
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    if (typeof window.QRCode !== 'undefined') {
      try {
        new window.QRCode(qrBox, { text: inviteUrl, width: 88, height: 88 });
      } catch {}
    }
    $('btn-copy-invite').onclick = () => {
      AUDIO.playClick();
      navigator.clipboard?.writeText(inviteUrl).then(() => {
        $('btn-copy-invite').textContent = '✅ コピーしたよ！';
        setTimeout(() => { $('btn-copy-invite').textContent = '🔗 招待URLをコピー'; }, 1800);
      }).catch(() => {});
    };
  }

  function renderLobbyUI() {
    const isHost = NET.isHost();
    const myCid = NET.getClientId();
    const isResume = !!resumeStateForLobby;

    if (isResume) {
      const savedPs = resumeStateForLobby.players;
      $('lobby-status').textContent = isHost
        ? `つづきからモード！みんなが担当キャラを選んだらスタートしてね（${lobbyMembers.length}/${savedPs.length}人）`
        : '自分の担当キャラクターをえらんで待ってね！';

      $('lobby-members').innerHTML = savedPs.map((sp, sIdx) => {
        const claimed = lobbyMembers.find(m => m.seatIdx === sIdx);
        const isMine = claimed && claimed.clientId === myCid;
        return `
          <div class="lobby-member-card" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="${BALL.getBallDataURL(sp.avatarId, 64)}" />
              <div>
                <div style="font-weight:900;font-size:14px;">${sp.name}</div>
                <div style="font-size:11px;color:#64748b;">図鑑 ${sp.cards ?? Object.keys(sp.cards || {}).length}/193</div>
              </div>
            </div>
            <div style="font-size:12px;font-weight:800;color:${claimed ? '#16a34a' : '#94a3b8'};">
              ${claimed ? `担当: ${claimed.name}${isMine ? ' (あなた)' : ''}` : 'だれも選んでいません'}
            </div>
            ${!isMine ? `<button class="btn btn-secondary btn-sm claim-seat-btn" data-sidx="${sIdx}">このキャラにする</button>` : ''}
          </div>
        `;
      }).join('');

      document.querySelectorAll('.claim-seat-btn').forEach(btn => {
        btn.onclick = () => {
          AUDIO.playClick();
          const sIdx = Number(btn.dataset.sidx);
          if (isHost) {
            const me = lobbyMembers.find(m => m.clientId === 'host');
            const other = lobbyMembers.find(m => m.seatIdx === sIdx && m.clientId !== 'host');
            if (other) other.seatIdx = me.seatIdx;
            me.seatIdx = sIdx;
            broadcastLobby();
            renderLobbyUI();
          } else {
            NET.send('claim_seat', { seatIdx: sIdx });
          }
        };
      });
    } else {
      $('lobby-status').textContent = isHost
        ? `参加者 ${lobbyMembers.length} / 4人（2人以上でスタートできるよ！）`
        : `参加者 ${lobbyMembers.length} / 4人 — ホストのスタートを待っています…`;

      $('lobby-members').innerHTML = lobbyMembers.map((m, idx) => `
        <div class="lobby-member-card">
          <img src="${BALL.getBallDataURL(m.avatarId, 64)}" />
          <div>
            <div style="font-weight:900;font-size:14px;">${m.name} ${m.clientId === myCid ? '<span class="you-tag">あなた</span>' : ''}</div>
            <div style="font-size:11px;color:#64748b;">${idx === 0 ? '👑 ホスト' : `✈️ ゲスト${idx}`}</div>
          </div>
        </div>
      `).join('');
    }

    const startBtn = $('btn-lobby-start');
    startBtn.classList.toggle('hidden', !isHost);
    startBtn.disabled = lobbyMembers.length < 2;
  }

  function hostStartOnlineGame() {
    if (!NET.isHost() || lobbyMembers.length < 2) return;
    AUDIO.playFanfare();
    seatMap = {};

    if (resumeStateForLobby) {
      ENGINE.setState(resumeStateForLobby);
      const st = ENGINE.getState();
      lobbyMembers.forEach(m => {
        const p = st.players[m.seatIdx];
        if (p) seatMap[m.clientId] = p.id;
      });
      myPlayerId = seatMap['host'] || st.players[0].id;
      NET.broadcast('game_start', { state: st, seatMap, isResume: true });
      enterGameScreen(true);
    } else {
      const configs = lobbyMembers.map(m => ({ name: m.name, avatarId: m.avatarId }));
      const st = ENGINE.newGame(configs);
      lobbyMembers.forEach((m, idx) => {
        seatMap[m.clientId] = st.players[idx].id;
      });
      myPlayerId = seatMap['host'];
      NET.broadcast('game_start', { state: st, seatMap, isResume: false });
      enterGameScreen(false);
    }
  }

  function renderSetupPlayers() {
    const list = $('player-setup-list');
    list.innerHTML = '';
    for (let i = 0; i < setupCount; i++) {
      const sp = setupPlayers[i];
      const av = IP.AVATAR_CHOICES[sp.avatarIdx % IP.AVATAR_CHOICES.length];
      const div = document.createElement('div');
      div.className = 'player-setup-item';
      div.innerHTML = `
        <button class="setup-avatar-btn" title="タップでキャラ変更" style="border-color:${IP.PLAYER_COLORS[i]}">
          <img src="${BALL.getBallDataURL(av.id, 96)}" alt="${av.name}" />
        </button>
        <div style="flex:1;min-width:0;text-align:left;">
          <input class="setup-name-input" type="text" maxlength="10" value="${sp.name}" />
          <div class="setup-avatar-hint">${av.name}（アイコンを押して変更）</div>
        </div>
      `;
      div.querySelector('.setup-avatar-btn').onclick = () => {
        AUDIO.playClick();
        sp.avatarIdx = (sp.avatarIdx + 1) % IP.AVATAR_CHOICES.length;
        renderSetupPlayers();
      };
      div.querySelector('.setup-name-input').oninput = (e) => { sp.name = e.target.value; };
      list.appendChild(div);
    }
  }

  // ================= GAME SCREEN INIT =================
  function enterGameScreen(isResume = false) {
    $('title-screen').classList.remove('active');
    $('game-screen').classList.add('active');

    if (onlineMode) {
      $('hud-room-pill').classList.remove('hidden');
      $('hud-room-code').textContent = NET.getCode();
      $('btn-open-save').classList.toggle('hidden', NET.isGuest());
    } else {
      $('hud-room-pill').classList.add('hidden');
      $('btn-open-save').classList.remove('hidden');
    }

    if (!mapInitialized) {
      MAP.init($('world-canvas'), handleMapNodeClick);
      mapInitialized = true;
    } else {
      MAP.resize();
    }
    bindGameButtons();

    const focusP = getMyPlayer() || ENGINE.getCurrentPlayer();
    if (focusP) MAP.focusNode(focusP.nodeId, 0.72);

    updateHUD();
    startRenderLoop();

    const st = ENGINE.getState();
    if (st.phase === 'finished') {
      showVictoryModal();
    } else if (isMyTurn()) {
      if (!isResume || st.phase === 'turn_start') beginTurn();
      else {
        st.phase = 'ready';
        updateHUD();
        showBanner(`${ENGINE.getCurrentPlayer().name}のターン！サイコロをふろう！`);
      }
    } else {
      const cur = ENGINE.getCurrentPlayer();
      showBanner(`✈️ ${cur.name}のターン！（見守り中…図鑑やペットは見られるよ）`);
    }
  }

  function startRenderLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    lastFrame = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      MAP.render(ENGINE.getState(), dt);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  function bindGameButtons() {
    $('btn-zoom-in').onclick = () => { AUDIO.playClick(); MAP.zoomBy(1.25); };
    $('btn-zoom-out').onclick = () => { AUDIO.playClick(); MAP.zoomBy(0.8); };
    $('btn-fit-world').onclick = () => { AUDIO.playClick(); MAP.fitWorld(); };
    $('btn-focus-me').onclick = () => {
      AUDIO.playClick();
      const p = getMyPlayer();
      if (p) MAP.focusNode(p.nodeId, 0.82);
    };
    $('bar-mission').onclick = () => {
      const dest = ENGINE.getState()?.destination;
      if (dest) {
        AUDIO.playClick();
        MAP.focusNode(dest.cityId, 0.85);
      }
    };

    $('btn-roll-dice').onclick = () => handleRollDice(1);
    $('btn-use-item').onclick = () => openItemModal();
    $('btn-cancel-move').onclick = () => {
      AUDIO.playClick();
      currentReachable = null;
      MAP.setReachable(null);
      ENGINE.getState().phase = 'ready';
      updateHUD();
    };

    $('btn-open-dex').onclick = () => { AUDIO.playClick(); openDexModal(); };
    $('btn-open-pets').onclick = () => { AUDIO.playClick(); openPetsModal(); };
    $('btn-open-save').onclick = () => { AUDIO.playClick(); openSaveLoadModal(false); };
    $('btn-toggle-bgm').onclick = () => {
      const m = AUDIO.toggleBGM();
      $('btn-toggle-bgm').textContent = m ? '🔕' : '🎵';
    };
    $('btn-toggle-mute').onclick = () => {
      const m = AUDIO.toggleMute();
      $('btn-toggle-mute').textContent = m ? '🔇' : '🔊';
    };
    const roomPill = $('hud-room-pill');
    if (roomPill) {
      roomPill.style.cursor = 'pointer';
      roomPill.title = 'タップで通信を再同期';
      roomPill.onclick = () => {
        if (!onlineMode) return;
        AUDIO.playClick();
        const st = ENGINE.getState();
        if (!st) return;
        if (isMyTurn() && (st.phase === 'turn_start' || st.phase === 'resolving') && $('modal-backdrop').classList.contains('hidden')) {
          st.phase = 'ready';
          updateHUD();
        }
        pushStateToNetwork();
        showBanner('🔄 みんなと通信を再同期したよ！');
      };
    }
    AUDIO.startBGM();
  }

  // ================= HUD UPDATE =================
  function updateHUD() {
    const st = ENGINE.getState();
    if (!st) return;
    const cur = ENGINE.getCurrentPlayer();
    const me = getMyPlayer() || cur;

    $('hud-turn').textContent = st.turn;

    $('hud-players').innerHTML = st.players.map((p, i) => {
      const count = ENGINE.getUniqueCardCount(p);
      const petIcons = p.pets.map(pid => IP.PETS[pid]?.emoji || '').join('');
      const isMe = onlineMode && p.id === myPlayerId;
      return `
        <div class="hud-p-card ${i === st.currentPlayerIndex ? 'active' : ''}" data-pidx="${i}">
          <img src="${BALL.getBallDataURL(p.avatarId, 64)}" alt="" />
          <div class="hud-p-meta">
            <div class="hud-p-name" style="color:${i === st.currentPlayerIndex ? '#fde047' : '#fff'}">
              ${p.name} ${petIcons}${isMe ? '<span class="you-tag">あなた</span>' : ''}
            </div>
            <div class="hud-p-sub">💰${p.money.toLocaleString()}G ・ 🃏${count}/${DATA.TOTAL_COUNTRIES}</div>
          </div>
        </div>
      `;
    }).join('');

    $('hud-players').querySelectorAll('.hud-p-card').forEach(el => {
      el.onclick = () => {
        const p = st.players[Number(el.dataset.pidx)];
        if (p) MAP.focusNode(p.nodeId, 0.8);
      };
    });

    $('log-list').innerHTML = st.log.slice(0, 6).map(line => `<li>${line}</li>`).join('');

    // Bottom bar shows YOUR status in online mode (or current player in local mode)
    if (me) {
      $('bar-avatar').src = BALL.getBallDataURL(me.avatarId, 96);
      $('bar-avatar').style.borderColor = me.color;
      $('bar-name').textContent = me.name;
      $('bar-money').textContent = `${me.money.toLocaleString()} G`;
      $('bar-cards').textContent = `🃏 ${ENGINE.getUniqueCardCount(me)} / ${DATA.TOTAL_COUNTRIES}`;
      if (st.destination) {
        $('bar-mission-text').textContent = `🎯 みんなの目的地：${st.destination.cityName}（一番乗りで ${st.destination.reward.toLocaleString()}G＋特別カードルーレット！）`;
      }

      const itemCount = Object.values(me.items).reduce((a, b) => a + b, 0);
      $('bar-item-count').textContent = itemCount;

      const myTurnNow = isMyTurn();
      const isReady = myTurnNow && st.phase === 'ready';
      const isChoosing = myTurnNow && st.phase === 'choosing_move';
      const totalDice = 1 + (st.extraDiceThisTurn || 0);
      $('btn-roll-dice').textContent = !myTurnNow
        ? `⏳ ${cur?.name || '相手'}のターン中…`
        : (totalDice > 1 ? `🎲 サイコロをふる！(シャチ効果で${totalDice}個!)` : '🎲 サイコロをふる！');
      $('btn-roll-dice').disabled = !isReady;
      $('btn-use-item').disabled = !isReady || itemCount === 0;
      $('btn-cancel-move').classList.toggle('hidden', !isChoosing);
    }
  }

  // ================= GLOBAL TURN EVENTS (ECONOMY / SANTA / SPACE / CO-OP QUIZ) =================
  function playGlobalSound(sound) {
    if (sound === 'santa') AUDIO.playSanta();
    else if (sound === 'space') AUDIO.playSpace();
    else if (sound === 'fanfare') AUDIO.playFanfare();
    else if (sound === 'coin') AUDIO.playCoin();
    else AUDIO.playNewsJingle();
  }

  function showGlobalEventBroadcastModal(payload, onDone = null) {
    playGlobalSound(payload.sound);
    openModal({
      title: `${payload.badge}`,
      bodyHtml: `
        <div style="text-align:center;padding:12px;background:${payload.bg};border:3px solid ${payload.color};border-radius:16px;">
          <div style="font-size:52px;margin-bottom:6px;">${payload.icon}</div>
          <div style="font-size:20px;font-weight:900;color:${payload.color};margin-bottom:8px;">${payload.title}</div>
          <p style="font-size:15px;font-weight:700;color:#1e293b;line-height:1.5;">${payload.desc}</p>
          <div style="margin-top:12px;padding:10px;background:#fff;border-radius:12px;font-weight:900;font-size:15px;color:${payload.color};">
            ${payload.resultHtml}
          </div>
        </div>
      `,
      footerHtml: `<button id="btn-gev-ok" class="btn btn-primary btn-lg">わかった！</button>`,
      closable: !onDone
    });
    $('btn-gev-ok').onclick = () => {
      AUDIO.playClick();
      closeModal();
      if (onDone) onDone();
    };
  }

  function openCoopQuizModal(ev, onDone) {
    AUDIO.playNewsJingle();
    const quiz = ENGINE.generateQuiz('normal');
    const flagHtml = quiz.showFlagCountryId
      ? `<div style="text-align:center;margin-bottom:10px;"><img src="${BALL.getBallDataURL(quiz.showFlagCountryId, 120)}" style="width:108px;height:108px;" /></div>`
      : '';

    openModal({
      title: `${ev.badge} — ${ev.title}`,
      bodyHtml: `
        <div style="background:#f0f9ff;border:2px solid #38bdf8;border-radius:12px;padding:10px;margin-bottom:10px;font-size:13px;font-weight:800;color:#0369a1;text-align:center;">
          ${ev.desc}
        </div>
        ${flagHtml}
        <div style="text-align:center;font-size:18px;font-weight:900;margin-bottom:8px;">${quiz.question}</div>
        <div class="quiz-options">
          ${quiz.options.map((opt, idx) => `<button class="quiz-opt-btn coop-q-opt" data-idx="${idx}">${opt.label}</button>`).join('')}
        </div>
        <div id="coop-quiz-feedback" style="margin-top:12px;"></div>
      `,
      footerHtml: `<button id="btn-coop-q-ok" class="btn btn-primary btn-lg hidden">つぎへ</button>`
    });

    let answered = false;
    document.querySelectorAll('.coop-q-opt').forEach(btn => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const idx = Number(btn.dataset.idx);
        const picked = quiz.options[idx];
        const st = ENGINE.getState();

        document.querySelectorAll('.coop-q-opt').forEach((b, i) => {
          b.disabled = true;
          if (quiz.options[i].correct) b.classList.add('correct');
          else if (i === idx) b.classList.add('wrong');
        });

        let resultHtml = '';
        if (picked.correct) {
          AUDIO.playFanfare();
          for (const pl of st.players) {
            pl.money += 3500;
            ENGINE.giveItem(pl, 'hint_glasses', 1);
          }
          resultHtml = '🎉 みんなで協力クイズ大成功！全員に ＋3,500G ＆ 👓ヒントめがね！';
          ENGINE.addLog(`🎓 ${resultHtml}`);
          $('coop-quiz-feedback').innerHTML = `
            <div style="text-align:center;color:#15803d;font-size:17px;font-weight:900;">${resultHtml}</div>
            <div class="trivia-box">💡 ${quiz.target.name}（首都：${quiz.target.capital}）… ${quiz.target.trivia}</div>
          `;
        } else {
          AUDIO.playWrong();
          resultHtml = `❌ おしい！正解は「${quiz.options.find(o => o.correct).label}」だったよ！`;
          ENGINE.addLog(`🎓 協力クイズ：${resultHtml}`);
          $('coop-quiz-feedback').innerHTML = `
            <div style="text-align:center;color:#dc2626;font-size:16px;font-weight:900;">${resultHtml}</div>
            <div class="trivia-box">💡 ${quiz.target.name}（首都：${quiz.target.capital}）… ${quiz.target.trivia}</div>
          `;
        }

        pushStateToNetwork('global_event', {
          badge: ev.badge, icon: ev.icon, color: ev.color, bg: ev.bg,
          title: ev.title, desc: `問題：${quiz.question}`,
          resultHtml, sound: picked.correct ? 'fanfare' : 'news'
        });
        updateHUD();
        const ok = $('btn-coop-q-ok');
        ok.classList.remove('hidden');
        ok.onclick = () => { AUDIO.playClick(); closeModal(); onDone(); };
      };
    });
  }

  // ================= TURN FLOW =================
  function beginTurn() {
    if (!isMyTurn()) return;
    const st = ENGINE.getState();
    const p = ENGINE.getCurrentPlayer();
    if (!p) return;

    const turnKey = `${st.turn}:${st.currentPlayerIndex}`;
    if (lastStartedTurnKey === turnKey && st.phase !== 'turn_start') return;
    lastStartedTurnKey = turnKey;

    const proceedPersonalTurn = () => {
      MAP.focusNode(p.nodeId, 0.78);
      const events = ENGINE.processTurnStart();
      pushStateToNetwork();
      updateHUD();

      if (events.length > 0) {
        showTurnStartEventsModal(events, () => {
          if (ENGINE.getState().phase === 'finished') {
            pushStateToNetwork();
            showVictoryModal();
          } else {
            updateHUD();
            showBanner(`🎯 あなたのターン（${p.name}）！サイコロをふろう！`);
          }
        });
      } else {
        showBanner(`🎯 ${p.name}のターン！サイコロをふろう！`);
      }
    };

    // Roll a Global World Event at the start of each new round (turn >= 2, player 0)
    if (window.WC_WORLD_EVENTS && st.currentPlayerIndex === 0 && st.turn >= 2 && st.lastGlobalEventTurn !== st.turn) {
      st.lastGlobalEventTurn = st.turn;
      const gev = window.WC_WORLD_EVENTS.rollGlobalEvent(0.45);
      if (gev) {
        if (gev.isCoopQuiz) {
          openCoopQuizModal(gev, proceedPersonalTurn);
          return;
        }
        const resultHtml = gev.apply(st, ENGINE);
        ENGINE.addLog(`${gev.icon} 【ワールドニュース】${gev.title}`);
        const payload = {
          badge: gev.badge, icon: gev.icon, color: gev.color, bg: gev.bg,
          title: gev.title, desc: gev.desc, resultHtml, sound: gev.sound
        };
        pushStateToNetwork('global_event', payload);
        updateHUD();
        if (st.phase === 'finished') {
          showVictoryModal();
          return;
        }
        showGlobalEventBroadcastModal(payload, proceedPersonalTurn);
        return;
      }
    }

    proceedPersonalTurn();
  }

  function showTurnStartEventsModal(events, onDone) {
    const hasHatch = events.some(e => e.type === 'egg_hatch');
    if (hasHatch) AUDIO.playHatch();
    else AUDIO.playCoin();

    const rows = events.map(ev => `
      <div style="display:flex;align-items:center;gap:14px;background:#fdf2f8;border:2px solid #f9a8d4;border-radius:14px;padding:12px;margin-bottom:10px;">
        <img src="${PETR.getPetDataURL(ev.petId, 96)}" style="width:72px;height:72px;" />
        <div>
          <div style="font-weight:900;font-size:16px;color:#be185d;">${ev.title}</div>
          <div style="font-size:14px;font-weight:700;margin-top:3px;">${ev.text}</div>
          ${ev.bonuses && ev.bonuses.length ? `<div style="margin-top:6px;color:#b45309;font-weight:900;">${ev.bonuses.join('<br>')}</div>` : ''}
        </div>
      </div>
    `).join('');

    openModal({
      title: '🧸 ペットたちのサポート！',
      bodyHtml: rows,
      footerHtml: `<button id="btn-pet-ev-ok" class="btn btn-primary btn-lg">やったね！つぎへ</button>`
    });
    $('btn-pet-ev-ok').onclick = () => {
      AUDIO.playClick();
      closeModal();
      onDone();
    };
  }

  // ================= DICE & MOVEMENT =================
  const DICE_PIPS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  function renderDieFaceHtml(val, extraClass = '') {
    const active = DICE_PIPS[val] || DICE_PIPS[1];
    let pips = '';
    for (let i = 0; i < 9; i++) {
      const on = active.includes(i);
      const isRedOne = val === 1 && i === 4;
      pips += `<span class="dice-pip ${on ? 'on' : ''} ${isRedOne ? 'red' : ''}"></span>`;
    }
    return `<div class="dice-cube ${extraClass}">${pips}</div>`;
  }

  function playDiceRollAnimation(rolls, sum, onComplete) {
    const diceCount = rolls.length;
    const overlay = $('dice-overlay');
    overlay.classList.remove('hidden');

    const landed = new Array(diceCount).fill(false);
    let tickCount = 0;
    const stopBase = 12;

    const iv = setInterval(() => {
      tickCount++;
      let allDone = true;
      let rowHtml = '';

      for (let i = 0; i < diceCount; i++) {
        const stopAt = stopBase + i * 5;
        if (!landed[i] && tickCount >= stopAt) {
          landed[i] = true;
          AUDIO.playDice();
        }
        if (landed[i]) {
          rowHtml += renderDieFaceHtml(rolls[i], 'landed');
        } else {
          allDone = false;
          const randFace = 1 + Math.floor(Math.random() * 6);
          rowHtml += renderDieFaceHtml(randFace, 'rolling');
        }
      }

      if (!allDone) {
        AUDIO.playTick();
        overlay.innerHTML = `<div class="dice-row">${rowHtml}</div>`;
      } else {
        clearInterval(iv);
        AUDIO.playCorrect();
        overlay.innerHTML = `
          <div class="dice-row">${rowHtml}</div>
          <div class="dice-total-badge">🎉 ${sum}マス進む！！</div>
        `;
        setTimeout(() => {
          overlay.classList.add('hidden');
          if (onComplete) onComplete();
        }, 780);
      }
    }, 65);
  }

  let stepMove = null; // { path: string[], remaining: number, choices: [], animating: boolean }

  function clearStepMoveUI() {
    stepMove = null;
    currentReachable = null;
    MAP.setReachable(null);
    MAP.setStepChoices([]);
    const dpad = $('step-dpad');
    if (dpad) dpad.classList.add('hidden');
  }

  function refreshStepMoveUI() {
    if (!stepMove) return;
    const st = ENGINE.getState();
    const curId = stepMove.path[stepMove.path.length - 1];
    const choices = BOARD.getStepChoices(curId, stepMove.path, stepMove.remaining);
    stepMove.choices = choices;
    currentReachable = BOARD.findReachablePaths(curId, stepMove.remaining, stepMove.path);

    MAP.setStepChoices(choices);
    MAP.setReachable(currentReachable);
    MAP.focusNode(curId, 0.72);

    const dpad = $('step-dpad');
    if (dpad) {
      dpad.classList.remove('hidden');
      $('dpad-steps').textContent = stepMove.remaining;
      for (const dir of ['up', 'down', 'left', 'right']) {
        const btn = $(`dpad-${dir}`);
        const match = choices.find(c => !c.isBack && c.dir === dir);
        if (btn) {
          btn.disabled = !match;
          btn.onclick = () => { if (match) executeOneStep(match.nodeId, false); };
        }
      }
      const backBtn = $('dpad-back');
      const backChoice = choices.find(c => c.isBack);
      if (backBtn) {
        backBtn.disabled = !backChoice;
        backBtn.onclick = () => { if (backChoice) executeOneStep(backChoice.nodeId, true); };
      }
    }

    st.phase = 'choosing_move';
    updateHUD();
    showBanner(`🎲 あと ${stepMove.remaining}マス！緑の矢印マスか十字キーで1歩ずつ進もう（↩️でもどれるよ）`);
  }

  function executeOneStep(targetNodeId, isBack) {
    const st = ENGINE.getState();
    const p = ENGINE.getCurrentPlayer();
    if (!p || !stepMove || stepMove.animating) return;

    const fromId = stepMove.path[stepMove.path.length - 1];
    stepMove.animating = true;
    const segPath = [fromId, targetNodeId];

    if (onlineMode) {
      sendNetMsg('plane_anim', { playerIndex: st.currentPlayerIndex, path: segPath });
    }

    MAP.startPlaneAnimation(st.currentPlayerIndex, segPath, () => {
      p.nodeId = targetNodeId;
      if (isBack) {
        stepMove.path.pop();
        stepMove.remaining++;
      } else {
        stepMove.path.push(targetNodeId);
        stepMove.remaining--;
      }
      stepMove.animating = false;
      ENGINE.saveAuto();
      pushStateToNetwork();

      if (stepMove.remaining <= 0) {
        clearStepMoveUI();
        handleArrival(targetNodeId);
      } else {
        refreshStepMoveUI();
      }
    });
  }

  function handleRollDice(baseDiceCount) {
    const st = ENGINE.getState();
    const p = ENGINE.getCurrentPlayer();
    if (!p || !isMyTurn() || st.phase !== 'ready') return;

    const diceCount = baseDiceCount + (st.extraDiceThisTurn || 0);
    st.extraDiceThisTurn = 0;
    st.phase = 'rolling';
    updateHUD();
    showBanner('🎲 サイコロがまわっているよ…！');

    const { rolls, sum } = ENGINE.rollDice(diceCount);
    if (onlineMode) {
      sendNetMsg('dice_anim', { rolls, sum, actorName: p.name });
    }

    playDiceRollAnimation(rolls, sum, () => {
      stepMove = {
        path: [p.nodeId],
        remaining: sum,
        choices: [],
        animating: false
      };
      refreshStepMoveUI();
    });
  }

  function handleMapNodeClick(nodeId) {
    const st = ENGINE.getState();
    if (!isMyTurn() || st.phase !== 'choosing_move' || !stepMove || stepMove.animating) return;

    // 1. Step-by-step neighbor arrow click (preferred — lets you choose ANY route & undo!)
    const stepMatch = (stepMove.choices || []).find(c => c.nodeId === nodeId);
    if (stepMatch) {
      executeOneStep(stepMatch.nodeId, stepMatch.isBack);
      return;
    }

    // 2. Direct jump to a glowing final destination space
    if (currentReachable && currentReachable.has(nodeId)) {
      const path = currentReachable.get(nodeId);
      clearStepMoveUI();
      st.phase = 'moving';
      showBanner('✈️ しゅっぱーつ！！');
      updateHUD();

      if (onlineMode) {
        pushStateToNetwork('plane_anim', { playerIndex: st.currentPlayerIndex, path });
      }

      MAP.startPlaneAnimation(st.currentPlayerIndex, path, () => {
        const p = ENGINE.getCurrentPlayer();
        p.nodeId = nodeId;
        ENGINE.saveAuto();
        pushStateToNetwork();
        handleArrival(nodeId);
      });
    }
  }

  // Keyboard arrow keys support for PC players during step-by-step movement
  window.addEventListener('keydown', (e) => {
    if (!stepMove || stepMove.animating || !isMyTurn()) return;
    if (!$('modal-backdrop').classList.contains('hidden')) return;
    const keyMap = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (keyMap[e.key]) {
      const dir = keyMap[e.key];
      const match = (stepMove.choices || []).find(c => !c.isBack && c.dir === dir)
        || (stepMove.choices || []).find(c => c.isBack && c.dir === dir);
      if (match) {
        e.preventDefault();
        executeOneStep(match.nodeId, match.isBack);
      }
    } else if (e.key === 'Backspace') {
      const back = (stepMove.choices || []).find(c => c.isBack);
      if (back) {
        e.preventDefault();
        executeOneStep(back.nodeId, true);
      }
    }
  });

  // ================= CONVENIENCE ITEMS =================
  function openItemModal() {
    const p = ENGINE.getCurrentPlayer();
    const st = ENGINE.getState();
    if (!p || !isMyTurn() || st.phase !== 'ready') return;
    AUDIO.playClick();

    const ownedItems = Object.entries(p.items).filter(([, c]) => c > 0);
    if (ownedItems.length === 0) return;

    const html = `
      <div class="shop-grid">
        ${ownedItems.map(([itemId, count]) => {
          const it = IP.ITEMS[itemId];
          const usableNow = it.kind === 'dice' || it.kind === 'warp' || it.kind === 'roulette';
          return `
            <div class="shop-card">
              <div class="shop-card-top">
                <div class="shop-icon">${it.icon}</div>
                <div>
                  <div style="font-weight:900;font-size:15px;">${it.name} <span style="color:#2563eb;">×${count}</span></div>
                  <div style="font-size:12px;color:#475569;margin-top:2px;">${it.desc}</div>
                </div>
              </div>
              <button class="btn ${usableNow ? 'btn-primary' : 'btn-secondary'} btn-sm use-item-btn" data-id="${itemId}" ${usableNow ? '' : 'disabled'}>
                ${usableNow ? 'つかう！' : (it.kind === 'quiz_hint' ? 'クイズ中に使えるよ' : '赤マスで自動発動')}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    openModal({
      title: `🃏 ${p.name}の便利カード`,
      bodyHtml: html,
      footerHtml: `<button id="btn-item-close" class="btn btn-secondary">とじる</button>`,
      closable: true
    });

    $('btn-item-close').onclick = () => { AUDIO.playClick(); closeModal(); };
    document.querySelectorAll('.use-item-btn').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const it = IP.ITEMS[id];
        closeModal();
        if (it.kind === 'dice') {
          ENGINE.useItem(p, id);
          ENGINE.addLog(`🚄 ${p.name}が「${it.name}」をつかった！`);
          pushStateToNetwork();
          handleRollDice(it.diceCount);
        } else if (it.kind === 'warp') {
          openWarpCityModal(p);
        } else if (it.kind === 'roulette') {
          ENGINE.useItem(p, id);
          const node = BOARD.NODES[p.nodeId];
          runTreasureRouletteModal(p, node ? node.region : 'asia', () => {
            pushStateToNetwork();
            updateHUD();
            if (ENGINE.getState().phase === 'finished') showVictoryModal();
          });
        }
      };
    });
  }

  function openWarpCityModal(player) {
    const html = `
      <p style="font-weight:700;margin-bottom:10px;">✈️ ワープしたい主要都市をえらんでね！</p>
      <div class="shop-grid">
        ${BOARD.CITIES.map(c => {
          const reg = DATA.getRegionInfo(c.region);
          const isMission = ENGINE.getState().destination && ENGINE.getState().destination.cityId === c.id;
          return `
            <button class="btn btn-secondary warp-city-btn" data-cid="${c.id}" style="justify-content:flex-start;border-color:${isMission ? '#ef4444' : reg.color};background:${isMission ? '#fef2f2' : '#fff'};">
              <span>${reg.icon}</span>
              <div style="text-align:left;">
                <div style="font-weight:900;">${c.name} ${isMission ? '🎯目的地!' : ''}</div>
                <div style="font-size:11px;color:#64748b;">${reg.name}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;
    openModal({
      title: '🛫 ひこうきワープカード',
      bodyHtml: html,
      footerHtml: `<button id="btn-warp-cancel" class="btn btn-secondary">キャンセル</button>`,
      closable: true
    });
    $('btn-warp-cancel').onclick = () => { AUDIO.playClick(); closeModal(); };
    document.querySelectorAll('.warp-city-btn').forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.cid;
        ENGINE.useItem(player, 'plane_warp');
        closeModal();
        AUDIO.playFly();
        player.nodeId = cid;
        ENGINE.addLog(`🛫 ${player.name}がひこうきワープで${BOARD.NODES[cid].name}へ移動！`);
        pushStateToNetwork();
        MAP.focusNode(cid, 0.8);
        handleArrival(cid);
      };
    });
  }

  // ================= ARRIVAL RESOLUTION =================
  function handleArrival(nodeId) {
    const st = ENGINE.getState();
    const p = ENGINE.getCurrentPlayer();
    const node = BOARD.NODES[nodeId];
    st.phase = 'resolving';
    showBanner('');
    updateHUD();

    const othersHere = st.players.filter(o => o.id !== p.id && o.nodeId === nodeId);

    const proceedToSpaceEffect = () => {
      if (ENGINE.getState().phase === 'finished') {
        pushStateToNetwork();
        showVictoryModal();
        return;
      }
      if (node.type === 'city') {
        handleCityArrival(p, node);
      } else if (node.type === 'blue') {
        runMoneyRouletteModal(p, 'blue', () => maybeTriggerRandomEvent(p));
      } else if (node.type === 'yellow') {
        runTreasureRouletteModal(p, node.region, () => maybeTriggerRandomEvent(p));
      } else if (node.type === 'red') {
        handleRedSpace(p, () => maybeTriggerRandomEvent(p));
      } else {
        finishTurn();
      }
    };

    if (othersHere.length > 0) {
      openTradeOfferPrompt(p, othersHere, proceedToSpaceEffect);
    } else {
      proceedToSpaceEffect();
    }
  }

  function finishTurn() {
    closeModal();
    updateHUD();
    if (ENGINE.getState().phase === 'finished') {
      pushStateToNetwork();
      showVictoryModal();
      return;
    }
    ENGINE.nextTurn();
    if (onlineMode) {
      const st = ENGINE.getState();
      if (NET.isHost()) {
        ENGINE.saveAuto();
        NET.broadcast('turn_advance', { state: st });
        setTimeout(() => {
          if (ENGINE.getState() && ENGINE.getState().phase === 'turn_start') {
            NET.broadcast('sync_state', { state: ENGINE.getState() });
          }
        }, 350);
      } else {
        NET.send('turn_advance', { state: st });
        setTimeout(() => {
          if (ENGINE.getState() && ENGINE.getState().phase === 'turn_start') {
            NET.send('sync_state', { state: ENGINE.getState() });
          }
        }, 350);
      }
      updateHUD();
      if (isMyTurn()) {
        beginTurn();
      } else {
        const cur = ENGINE.getCurrentPlayer();
        if (cur) {
          MAP.focusNode(cur.nodeId, 0.72);
          showBanner(`✈️ ${cur.name}のターン！（見守り中…図鑑やペットは見られるよ）`);
        }
      }
    } else {
      beginTurn();
    }
  }

  // ================= FREE TRADE EVENT (LOCAL + ONLINE APPROVAL) =================
  function openTradeOfferPrompt(curPlayer, othersHere, onDone) {
    AUDIO.playFanfare();
    const buttons = othersHere.map(o => `
      <button class="btn btn-gold btn-lg start-trade-btn" data-oid="${o.id}">
        🤝 ${o.name}と交換する！
      </button>
    `).join('');

    openModal({
      title: '🤝 同じマスでバッタリ！交換イベント！',
      bodyHtml: `
        <div style="text-align:center;padding:10px;">
          <p style="font-size:16px;font-weight:800;margin-bottom:14px;">
            ${curPlayer.name}と同じマスに ${othersHere.map(o => `「${o.name}」`).join('・')} がいるよ！<br>
            国カードやお金を自由に交換できるよ（1枚と3枚、カードとお金もOK！）
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">${buttons}</div>
        </div>
      `,
      footerHtml: `<button id="btn-trade-skip" class="btn btn-secondary">今回は交換しない</button>`
    });

    $('btn-trade-skip').onclick = () => { AUDIO.playClick(); closeModal(); onDone(); };
    document.querySelectorAll('.start-trade-btn').forEach(btn => {
      btn.onclick = () => {
        const partner = ENGINE.getState().players.find(x => x.id === btn.dataset.oid);
        openFreeTradeModal(curPlayer, partner, onDone);
      };
    });
  }

  let activeTrade = null; // { pAId, pBId, offerA, offerB, readyA, readyB, onDone }

  function sendTradeMsg(toPlayerId, type, payload) {
    if (!onlineMode) return;
    const msg = { ...payload, toPlayerId };
    if (NET.isHost()) {
      const targetCid = Object.keys(seatMap).find(c => seatMap[c] === toPlayerId);
      if (targetCid) NET.sendTo(targetCid, type, msg);
    } else {
      NET.send(type, msg);
    }
  }

  function openFreeTradeModal(pA, pB, onDone) {
    activeTrade = {
      pAId: pA.id,
      pBId: pB.id,
      offerA: { cards: {}, money: 0 },
      offerB: { cards: {}, money: 0 },
      readyA: false,
      readyB: false,
      onDone
    };
    if (onlineMode) {
      // Open interactive trade screen on partner's device too!
      sendTradeMsg(pB.id, 'trade_start', { pAId: pA.id, pBId: pB.id });
    }
    renderActiveTradeModal();
  }

  function handleIncomingTradeMessage(type, payload) {
    const st = ENGINE.getState();
    if (!st) return;

    if (type === 'trade_start') {
      AUDIO.playFanfare();
      activeTrade = {
        pAId: payload.pAId,
        pBId: payload.pBId,
        offerA: { cards: {}, money: 0 },
        offerB: { cards: {}, money: 0 },
        readyA: false,
        readyB: false,
        onDone: null
      };
      renderActiveTradeModal();
      return;
    }

    if (type === 'trade_sync' && activeTrade) {
      activeTrade.offerA = payload.offerA || { cards: {}, money: 0 };
      activeTrade.offerB = payload.offerB || { cards: {}, money: 0 };
      activeTrade.readyA = !!payload.readyA;
      activeTrade.readyB = !!payload.readyB;
      AUDIO.playClick();

      // If both players pressed OK, initiator (pA) finalizes the trade!
      if (activeTrade.readyA && activeTrade.readyB && (!onlineMode || myPlayerId === activeTrade.pAId)) {
        finalizeActiveTrade();
        return;
      }
      renderActiveTradeModal();
      return;
    }

    if (type === 'trade_complete') {
      const doneCb = activeTrade?.onDone;
      activeTrade = null;
      AUDIO.playFanfare();
      updateHUD();
      openModal({
        title: '🤝 交換せいりつ！！',
        bodyHtml: `
          <div style="text-align:center;padding:14px;">
            <div style="font-size:44px;">✨🤝✨</div>
            <p style="font-size:17px;font-weight:900;margin-top:8px;">${payload.msg}</p>
            ${payload.extra ? `<div style="margin-top:10px;color:#b45309;font-weight:900;">${payload.extra}</div>` : ''}
          </div>
        `,
        footerHtml: `<button id="btn-trade-done" class="btn btn-primary btn-lg">わかった！</button>`,
        privateModal: true
      });
      $('btn-trade-done').onclick = () => { AUDIO.playClick(); closeModal(); if (doneCb) doneCb(); };
      return;
    }

    if (type === 'trade_cancel') {
      const doneCb = activeTrade?.onDone;
      activeTrade = null;
      AUDIO.playLose();
      openModal({
        title: '🤝 交換キャンセル',
        bodyHtml: `<div style="text-align:center;padding:16px;font-weight:800;">${payload.byName || '相手'}が交換をキャンセルしたよ。</div>`,
        footerHtml: `<button id="btn-tr-rej-ok" class="btn btn-primary">つぎへ</button>`,
        privateModal: true
      });
      $('btn-tr-rej-ok').onclick = () => { AUDIO.playClick(); closeModal(); if (doneCb) doneCb(); };
    }
  }

  function finalizeActiveTrade() {
    if (!activeTrade) return;
    const st = ENGINE.getState();
    const pA = st.players.find(p => p.id === activeTrade.pAId);
    const pB = st.players.find(p => p.id === activeTrade.pBId);
    const doneCb = activeTrade.onDone;
    const res = ENGINE.executeTrade(pA, pB, activeTrade.offerA, activeTrade.offerB);
    if (!res.ok) return;

    const msg = `${pA.name} と ${pB.name} の交換が成立したよ！`;
    const extra = [...res.bonusesA, ...res.bonusesB].join('<br>');
    activeTrade = null;

    AUDIO.playFanfare();
    pushStateToNetwork();
    if (onlineMode) {
      sendTradeMsg(pB.id, 'trade_complete', { msg, extra });
    }
    updateHUD();

    openModal({
      title: '🤝 交換せいりつ！！',
      bodyHtml: `
        <div style="text-align:center;padding:14px;">
          <div style="font-size:44px;">✨🤝✨</div>
          <p style="font-size:17px;font-weight:900;margin-top:8px;">${msg}</p>
          ${extra ? `<div style="margin-top:10px;color:#b45309;font-weight:900;">${extra}</div>` : ''}
        </div>
      `,
      footerHtml: `<button id="btn-trade-done" class="btn btn-primary btn-lg">つぎへ</button>`,
      privateModal: true
    });
    $('btn-trade-done').onclick = () => { AUDIO.playClick(); closeModal(); if (doneCb) doneCb(); };
  }

  function renderActiveTradeModal() {
    if (!activeTrade) return;
    const st = ENGINE.getState();
    const pA = st.players.find(p => p.id === activeTrade.pAId);
    const pB = st.players.find(p => p.id === activeTrade.pBId);
    if (!pA || !pB) return;

    const canEditA = !onlineMode || myPlayerId === pA.id;
    const canEditB = !onlineMode || myPlayerId === pB.id;
    const partnerId = myPlayerId === pA.id ? pB.id : pA.id;

    const pushTradeSync = () => {
      if (!onlineMode || !activeTrade) return;
      sendTradeMsg(partnerId, 'trade_sync', {
        pAId: activeTrade.pAId,
        pBId: activeTrade.pBId,
        offerA: activeTrade.offerA,
        offerB: activeTrade.offerB,
        readyA: activeTrade.readyA,
        readyB: activeTrade.readyB
      });
    };

    const renderCol = (player, partner, offer, side, editable, isReady) => {
      const ownedIds = Object.keys(player.cards).filter(id => player.cards[id] > 0);
      ownedIds.sort((a, b) => (!partner.cards[a] ? 0 : 1) - (!partner.cards[b] ? 0 : 1));

      return `
        <div class="trade-col" style="${editable ? 'border-color:#2563eb;background:#f8fafc;' : 'opacity:0.92;'}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="${BALL.getBallDataURL(player.avatarId, 64)}" style="width:36px;height:36px;" />
              <div>
                <div style="font-weight:900;font-size:15px;">${player.name} ${editable && onlineMode ? '<span class="you-tag">あなた</span>' : ''}</div>
                <div style="font-size:12px;color:#64748b;">所持金: ${player.money.toLocaleString()}G</div>
              </div>
            </div>
            ${onlineMode ? `<span style="font-size:12px;font-weight:900;padding:3px 8px;border-radius:999px;background:${isReady ? '#dcfce7' : '#e2e8f0'};color:${isReady ? '#15803d' : '#475569'};">${isReady ? '✅ OK!' : 'えらび中…'}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
            <span style="font-size:13px;font-weight:800;">💰お金:</span>
            ${editable
              ? `<input type="number" min="0" max="${player.money}" step="500" value="${offer.money}" class="trade-money-input" data-side="${side}" />`
              : `<strong style="font-size:15px;color:#b45309;">${(offer.money || 0).toLocaleString()}</strong>`}
            <span style="font-size:12px;font-weight:800;">G</span>
          </div>
          <div class="trade-card-list">
            ${ownedIds.length === 0 ? '<div style="font-size:12px;color:#94a3b8;padding:10px;">カードがありません</div>' : ownedIds.map(cid => {
              const c = DATA.getCountry(cid);
              const rInfo = DATA.getRarityInfo(c.rarity);
              const have = player.cards[cid];
              const sel = offer.cards[cid] || 0;
              const isPartnerNew = !partner.cards[cid];
              return `
                <div class="trade-card-row" style="${sel > 0 ? 'border-color:#2563eb;background:#eff6ff;' : ''}">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                    <img src="${BALL.getBallDataURL(cid, 48)}" />
                    <div style="min-width:0;line-height:1.25;">
                      <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${c.name} <span style="color:#64748b;">(持:${have})</span>
                        ${isPartnerNew ? '<span style="color:#ef4444;font-size:10px;">相手未所持!</span>' : ''}
                      </div>
                      <div style="font-size:10px;font-weight:900;color:${rInfo.color};">${rInfo.label}</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:4px;">
                    ${editable ? `<button class="btn btn-secondary btn-sm t-dec" data-side="${side}" data-cid="${cid}" style="padding:2px 8px;">-</button>` : ''}
                    <span style="min-width:22px;text-align:center;font-weight:900;color:${sel > 0 ? '#1d4ed8' : '#64748b'};">${sel}枚</span>
                    ${editable ? `<button class="btn btn-primary btn-sm t-inc" data-side="${side}" data-cid="${cid}" style="padding:2px 8px;">+</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    };

    const myReady = myPlayerId === pA.id ? activeTrade.readyA : activeTrade.readyB;
    const confirmLabel = !onlineMode
      ? '🤝 この条件で交換する！'
      : (myReady ? '⏳ 相手のOKを待っています…（押して解除）' : '✅ これでOK！（双方がOKで成立）');

    openModal({
      title: `🤝 自由トレード交渉：${pA.name} ⇄ ${pB.name}`,
      bodyHtml: `
        <p style="font-size:12px;font-weight:800;color:#475569;text-align:center;margin-bottom:8px;">
          ${onlineMode ? 'それぞれ自分の列のカードとお金を選んでね！お互いが「✅ これでOK！」を押すと交換成立！' : 'それぞれのカードとお金を自由に選んでね！'}
        </p>
        <div class="trade-cols">
          ${renderCol(pA, pB, activeTrade.offerA, 'A', canEditA, activeTrade.readyA)}
          ${renderCol(pB, pA, activeTrade.offerB, 'B', canEditB, activeTrade.readyB)}
        </div>
      `,
      footerHtml: `
        <button id="btn-trade-cancel" class="btn btn-secondary">やめる</button>
        <button id="btn-trade-confirm" class="btn ${myReady ? 'btn-gold' : 'btn-green'} btn-lg">${confirmLabel}</button>
      `,
      privateModal: true
    });

    document.querySelectorAll('.trade-money-input').forEach(inp => {
      inp.onchange = () => {
        if (!activeTrade) return;
        const v = Math.max(0, Number(inp.value) || 0);
        if (inp.dataset.side === 'A') activeTrade.offerA.money = Math.min(pA.money, v);
        else activeTrade.offerB.money = Math.min(pB.money, v);
        activeTrade.readyA = false;
        activeTrade.readyB = false;
        pushTradeSync();
        renderActiveTradeModal();
      };
    });

    document.querySelectorAll('.t-inc').forEach(btn => {
      btn.onclick = () => {
        if (!activeTrade) return;
        AUDIO.playClick();
        const pl = btn.dataset.side === 'A' ? pA : pB;
        const of = btn.dataset.side === 'A' ? activeTrade.offerA : activeTrade.offerB;
        if ((of.cards[btn.dataset.cid] || 0) < (pl.cards[btn.dataset.cid] || 0)) {
          of.cards[btn.dataset.cid] = (of.cards[btn.dataset.cid] || 0) + 1;
          activeTrade.readyA = false;
          activeTrade.readyB = false;
          pushTradeSync();
          renderActiveTradeModal();
        }
      };
    });

    document.querySelectorAll('.t-dec').forEach(btn => {
      btn.onclick = () => {
        if (!activeTrade) return;
        AUDIO.playClick();
        const of = btn.dataset.side === 'A' ? activeTrade.offerA : activeTrade.offerB;
        if ((of.cards[btn.dataset.cid] || 0) > 0) {
          of.cards[btn.dataset.cid]--;
          if (of.cards[btn.dataset.cid] <= 0) delete of.cards[btn.dataset.cid];
          activeTrade.readyA = false;
          activeTrade.readyB = false;
          pushTradeSync();
          renderActiveTradeModal();
        }
      };
    });

    $('btn-trade-cancel').onclick = () => {
      AUDIO.playClick();
      const doneCb = activeTrade?.onDone;
      const myName = getMyPlayer()?.name || '相手';
      if (onlineMode && activeTrade) {
        sendTradeMsg(partnerId, 'trade_cancel', { byName: myName });
      }
      activeTrade = null;
      closeModal();
      if (doneCb) doneCb();
    };

    $('btn-trade-confirm').onclick = () => {
      if (!activeTrade) return;
      AUDIO.playClick();
      if (!onlineMode) {
        finalizeActiveTrade();
        return;
      }
      if (myPlayerId === pA.id) activeTrade.readyA = !activeTrade.readyA;
      else activeTrade.readyB = !activeTrade.readyB;

      pushTradeSync();
      if (activeTrade.readyA && activeTrade.readyB) {
        if (myPlayerId === pA.id) finalizeActiveTrade();
        else renderActiveTradeModal();
      } else {
        renderActiveTradeModal();
      }
    };
  }

  // ================= DOKAPON-STYLE TREASURE ROULETTE =================
  function runTreasureRouletteModal(player, region, onDone, opts = {}) {
    const isSpecial = !!opts.special;
    const slots = isSpecial
      ? ENGINE.buildSpecialDestinationRouletteSlots(player)
      : ENGINE.buildTreasureRouletteSlots(region);
    const winIdx = Math.floor(Math.random() * slots.length);

    const gridHtml = slots.map((s, i) => {
      if (s.kind === 'country') {
        const rInfo = DATA.getRarityInfo(s.rarity);
        return `
          <div class="roulette-slot" id="rslot-${i}" style="${isSpecial ? 'border-color:#f59e0b;background:#fffbeb;' : ''}">
            <img src="${BALL.getBallDataURL(s.countryId, 80)}" alt="${s.name}" />
            <div class="slot-name">${s.name}</div>
            <div class="slot-rarity" style="color:${rInfo.color};">${rInfo.label}</div>
          </div>
        `;
      }
      return `
        <div class="roulette-slot" id="rslot-${i}" style="${isSpecial ? 'border-color:#f59e0b;background:#fffbeb;' : ''}">
          <div class="slot-emoji">${s.icon}</div>
          <div class="slot-name">${s.name}</div>
          <div class="slot-rarity" style="color:${s.color};">${isSpecial ? '豪華便利カード' : '便利カード'}</div>
        </div>
      `;
    }).join('');

    openModal({
      title: isSpecial
        ? '✨🏆 目的地到着！特別ゴールデンカードルーレット！！'
        : `🎁 宝箱カードルーレット！（${DATA.getRegionInfo(region).name}エリア）`,
      bodyHtml: `
        <p style="text-align:center;font-weight:800;color:${isSpecial ? '#b45309' : '#475569'};">
          ${isSpecial ? 'レア以上確定＆超レア(★★★★)も入った超豪華ルーレット！！完全運まかせでスタート！' : 'どれが当たるか完全運まかせ！ドキドキのルーレットスタート！'}
        </p>
        <div class="roulette-grid">${gridHtml}</div>
        <div id="roulette-result-area"></div>
      `,
      footerHtml: `<button id="btn-roulette-ok" class="btn btn-primary btn-lg hidden">やったね！つぎへ</button>`
    });

    let step = 0;
    const totalSteps = 24 + winIdx;
    function tick() {
      const idx = step % slots.length;
      for (let i = 0; i < slots.length; i++) {
        const el = $(`rslot-${i}`);
        if (el) el.classList.toggle('active', i === idx);
      }
      AUDIO.playTick();
      broadcastMirrorTick('rslot-', idx, slots.length, step >= totalSteps ? winIdx : -1);

      if (step >= totalSteps) {
        const winEl = $(`rslot-${winIdx}`);
        if (winEl) { winEl.classList.remove('active'); winEl.classList.add('winner'); }
        AUDIO.playFanfare();
        const prize = slots[winIdx];
        if (prize.kind === 'country') {
          const res = ENGINE.giveCountryCard(player, prize.countryId);
          ENGINE.addLog(`🎁 ${player.name}が宝箱ルーレットで「${prize.name}」をGET！`);
          $('roulette-result-area').innerHTML = `
            <div style="margin-top:12px;">
              ${res.isNew ? '<div style="text-align:center;color:#16a34a;font-weight:900;font-size:17px;margin-bottom:8px;">✨ NEW! 図鑑に新しく登録されたよ！</div>' : '<div style="text-align:center;color:#2563eb;font-weight:900;margin-bottom:8px;">すでに持っているカード！（交換やお店で売れるよ）</div>'}
              ${renderCountryDetailCardHtml(prize.countryId)}
              ${res.bonuses.length ? `<div style="margin-top:10px;text-align:center;color:#b45309;font-weight:900;">${res.bonuses.join('<br>')}</div>` : ''}
            </div>
          `;
        } else {
          ENGINE.giveItem(player, prize.itemId, 1);
          ENGINE.addLog(`🎁 ${player.name}が宝箱ルーレットで「${prize.name}」をGET！`);
          $('roulette-result-area').innerHTML = `
            <div style="text-align:center;margin-top:12px;padding:12px;background:#eff6ff;border-radius:14px;font-weight:900;color:#1d4ed8;">
              ${prize.icon} 便利カード「${prize.name}」を手に入れたよ！
            </div>
          `;
        }
        pushStateToNetwork();
        syncMirrorSnapshot();
        updateHUD();
        const okBtn = $('btn-roulette-ok');
        okBtn.classList.remove('hidden');
        okBtn.onclick = () => { AUDIO.playClick(); closeModal(); onDone(); };
        return;
      }

      step++;
      const remain = totalSteps - step;
      setTimeout(tick, remain > 10 ? 70 : (remain > 4 ? 130 : 230));
    }
    setTimeout(tick, 180);
  }

  // ================= BLUE / RED MONEY ROULETTE =================
  function handleRedSpace(player, onDone) {
    if ((player.items.lucky_charm || 0) > 0) {
      ENGINE.useItem(player, 'lucky_charm');
      AUDIO.playCorrect();
      ENGINE.addLog(`🍀 ${player.name}のおまもりカードが発動！赤マスを防いだ！`);
      pushStateToNetwork();
      openModal({
        title: '🍀 おまもりカード発動！',
        bodyHtml: `<div style="text-align:center;padding:16px;font-size:17px;font-weight:900;color:#15803d;">赤マスの出費をおまもりカードがピタッと防いでくれたよ！お金は減らないよ！</div>`,
        footerHtml: `<button id="btn-shield-ok" class="btn btn-green btn-lg">ラッキー！つぎへ</button>`
      });
      $('btn-shield-ok').onclick = () => { AUDIO.playClick(); closeModal(); onDone(); };
      return;
    }
    runMoneyRouletteModal(player, 'red', onDone);
  }

  function runMoneyRouletteModal(player, mode, onDone) {
    const isBlue = mode === 'blue';
    const amounts = isBlue ? [800, 1200, 1800, 2500, 3500, 5000] : [500, 800, 1200, 1600, 2000, 2800];
    const winIdx = Math.floor(Math.random() * amounts.length);

    openModal({
      title: isBlue ? '💙 青マス！コインルーレット！' : '❤️ 赤マス…出費ルーレット…',
      bodyHtml: `
        <div class="money-roulette-grid">
          ${amounts.map((a, i) => `
            <div class="money-slot" id="mslot-${i}" style="color:${isBlue ? '#1d4ed8' : '#dc2626'};">
              ${isBlue ? '+' : '-'}${a.toLocaleString()}G
            </div>
          `).join('')}
        </div>
        <div id="money-result-msg" style="text-align:center;font-weight:900;font-size:17px;min-height:28px;"></div>
      `,
      footerHtml: `<button id="btn-money-ok" class="btn btn-primary btn-lg hidden">つぎへ</button>`
    });

    let step = 0;
    const totalSteps = 18 + winIdx;
    function tick() {
      const idx = step % amounts.length;
      for (let i = 0; i < amounts.length; i++) {
        const el = $(`mslot-${i}`);
        if (el) el.classList.toggle('active', i === idx);
      }
      AUDIO.playTick();
      broadcastMirrorTick('mslot-', idx, amounts.length, step >= totalSteps ? winIdx : -1);

      if (step >= totalSteps) {
        const el = $(`mslot-${winIdx}`);
        if (el) { el.classList.remove('active'); el.classList.add('winner'); }
        let amt = amounts[winIdx];
        if (isBlue) {
          player.money += amt;
          AUDIO.playCoin();
          $('money-result-msg').innerHTML = `<span style="color:#16a34a;">🎉 ${amt.toLocaleString()}G をゲットしたよ！</span>`;
          ENGINE.addLog(`💙 ${player.name}が青マスで +${amt.toLocaleString()}G！`);
        } else {
          let capyNote = '';
          if (player.pets.includes('capybara')) {
            amt = Math.round((amt * 0.7) / 100) * 100;
            capyNote = '<br><span style="font-size:13px;color:#b45309;">🦫 カピバラのおまもりで出費が30%へったよ！</span>';
          }
          player.money = Math.max(0, player.money - amt);
          AUDIO.playLose();
          $('money-result-msg').innerHTML = `<span style="color:#dc2626;">💦 ${amt.toLocaleString()}G 使ってしまった…</span>${capyNote}`;
          ENGINE.addLog(`❤️ ${player.name}が赤マスで -${amt.toLocaleString()}G`);
        }
        pushStateToNetwork();
        syncMirrorSnapshot();
        updateHUD();
        const ok = $('btn-money-ok');
        ok.classList.remove('hidden');
        ok.onclick = () => { AUDIO.playClick(); closeModal(); onDone(); };
        return;
      }
      step++;
      const rem = totalSteps - step;
      setTimeout(tick, rem > 8 ? 65 : (rem > 3 ? 130 : 220));
    }
    setTimeout(tick, 160);
  }

  // ================= RANDOM EVENTS =================
  function maybeTriggerRandomEvent(player) {
    if (ENGINE.getState().phase === 'finished') {
      pushStateToNetwork();
      showVictoryModal();
      return;
    }
    const ev = ENGINE.rollRandomEvent(player);
    if (!ev) {
      finishTurn();
      return;
    }

    if (ev.kind === 'quiz') {
      openQuizDifficultyModal(player, finishTurn);
    } else if (ev.kind === 'egg') {
      AUDIO.playHatch();
      pushStateToNetwork();
      openModal({
        title: ev.title,
        bodyHtml: `
          <div style="text-align:center;padding:14px;">
            <img src="${PETR.getPetDataURL('egg', 120)}" style="width:110px;height:110px;" />
            <p style="font-size:16px;font-weight:800;margin-top:10px;">${ev.text}</p>
          </div>
        `,
        footerHtml: `<button id="btn-egg-ok" class="btn btn-gold btn-lg">わくわく！大事に運ぶよ！</button>`
      });
      $('btn-egg-ok').onclick = () => { AUDIO.playClick(); closeModal(); finishTurn(); };
    } else {
      AUDIO.playFanfare();
      pushStateToNetwork();
      openModal({
        title: ev.title,
        bodyHtml: `
          <div style="text-align:center;padding:16px;">
            <p style="font-size:17px;font-weight:900;">${ev.text}</p>
            ${ev.money ? `<div style="margin-top:10px;font-size:22px;font-weight:900;color:#d97706;">＋${ev.money.toLocaleString()} G！</div>` : ''}
            ${ev.item ? `<div style="margin-top:10px;font-size:18px;font-weight:900;color:#2563eb;">${IP.ITEMS[ev.item].icon} ${IP.ITEMS[ev.item].name} をGET！</div>` : ''}
          </div>
        `,
        footerHtml: `<button id="btn-fest-ok" class="btn btn-primary btn-lg">やったー！</button>`
      });
      $('btn-fest-ok').onclick = () => { AUDIO.playClick(); closeModal(); finishTurn(); };
    }
  }

  function openQuizDifficultyModal(player, onDone) {
    AUDIO.playFanfare();
    openModal({
      title: '❓ 世界の国クイズイベント発生！',
      bodyHtml: `
        <div style="text-align:center;padding:8px;">
          <p style="font-size:16px;font-weight:800;margin-bottom:14px;">クイズに正解すると賞金コインがもらえるよ！むずかしさをえらんでね！</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
            <button class="btn btn-green btn-lg q-diff" data-diff="easy">🌟 かんたん<br><small>国旗クイズ (1,500G)</small></button>
            <button class="btn btn-primary btn-lg q-diff" data-diff="normal">🔥 ふつう<br><small>名物・観光・大陸 (3,000G)</small></button>
            <button class="btn btn-purple btn-lg q-diff" data-diff="hard">👑 むずかしい<br><small>首都クイズ (5,000G)</small></button>
          </div>
        </div>
      `
    });
    document.querySelectorAll('.q-diff').forEach(btn => {
      btn.onclick = () => {
        AUDIO.playClick();
        const quiz = ENGINE.generateQuiz(btn.dataset.diff);
        openQuizQuestionModal(player, quiz, onDone);
      };
    });
  }

  function openQuizQuestionModal(player, quiz, onDone) {
    const hasHint = (player.items.hint_glasses || 0) > 0;
    const flagHtml = quiz.showFlagCountryId
      ? `<div style="text-align:center;margin-bottom:10px;"><img src="${BALL.getBallDataURL(quiz.showFlagCountryId, 128)}" style="width:116px;height:116px;" /></div>`
      : '';

    openModal({
      title: `❓ 世界の国クイズ（賞金 ${quiz.reward.toLocaleString()}G）`,
      bodyHtml: `
        ${flagHtml}
        <div style="text-align:center;font-size:18px;font-weight:900;margin-bottom:8px;">${quiz.question}</div>
        ${hasHint ? `<div style="text-align:center;margin-bottom:8px;"><button id="btn-use-hint" class="btn btn-green btn-sm">👓 ヒントめがねをつかう（2択にする！残:${player.items.hint_glasses}）</button></div>` : ''}
        <div class="quiz-options">
          ${quiz.options.map((opt, idx) => `<button class="quiz-opt-btn" data-idx="${idx}">${opt.label}</button>`).join('')}
        </div>
        <div id="quiz-feedback" style="margin-top:14px;"></div>
      `,
      footerHtml: `<button id="btn-quiz-next" class="btn btn-primary btn-lg hidden">つぎへ</button>`
    });

    const hintBtn = $('btn-use-hint');
    if (hintBtn) {
      hintBtn.onclick = () => {
        if (quiz.hintUsed) return;
        ENGINE.useItem(player, 'hint_glasses');
        quiz.hintUsed = true;
        AUDIO.playCorrect();
        hintBtn.disabled = true;
        hintBtn.textContent = '👓 2択にしたよ！';
        const wrongIndices = quiz.options.map((o, i) => o.correct ? -1 : i).filter(i => i >= 0);
        wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2).forEach(wi => {
          const b = document.querySelector(`.quiz-opt-btn[data-idx="${wi}"]`);
          if (b) b.classList.add('eliminated');
        });
        updateHUD();
      };
    }

    let answered = false;
    document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const idx = Number(btn.dataset.idx);
        const picked = quiz.options[idx];
        player.stats.quizTotal++;

        document.querySelectorAll('.quiz-opt-btn').forEach((b, i) => {
          b.disabled = true;
          if (quiz.options[i].correct) b.classList.add('correct');
          else if (i === idx) b.classList.add('wrong');
        });
        if (hintBtn) hintBtn.disabled = true;

        if (picked.correct) {
          player.stats.quizCorrect++;
          player.money += quiz.reward;
          AUDIO.playCorrect();
          ENGINE.addLog(`⭕ ${player.name}がクイズ正解！+${quiz.reward.toLocaleString()}G！`);
          $('quiz-feedback').innerHTML = `
            <div style="text-align:center;color:#15803d;font-size:18px;font-weight:900;margin-bottom:8px;">
              ⭕ 大正解！！賞金 ${quiz.reward.toLocaleString()}G ゲット！！
            </div>
            <div class="trivia-box">💡 ${quiz.target.name}（首都：${quiz.target.capital}）… ${quiz.target.trivia}</div>
          `;
        } else {
          AUDIO.playWrong();
          $('quiz-feedback').innerHTML = `
            <div style="text-align:center;color:#dc2626;font-size:17px;font-weight:900;margin-bottom:8px;">
              ❌ おしい！正解は「${quiz.options.find(o => o.correct).label}」だったよ！
            </div>
            <div class="trivia-box">💡 ${quiz.target.name}（首都：${quiz.target.capital}）… ${quiz.target.trivia}</div>
          `;
        }

        pushStateToNetwork();
        syncMirrorSnapshot();
        updateHUD();
        const nextBtn = $('btn-quiz-next');
        nextBtn.classList.remove('hidden');
        nextBtn.onclick = () => { AUDIO.playClick(); closeModal(); onDone(); };
      };
    });
  }

  // ================= CITY HUB =================
  function handleCityArrival(player, cityNode) {
    const st = ENGINE.getState();
    if (st.destination && st.destination.cityId === cityNode.id) {
      const reward = st.destination.reward;
      player.money += reward;
      player.stats.missionsDone++;
      const nextDest = ENGINE.generateSharedDestination([cityNode.id]);
      st.destination = nextDest;

      AUDIO.playFanfare();
      ENGINE.addLog(`🏆 ${player.name}が目的地「${cityNode.name}」に一番乗り！+${reward.toLocaleString()}G ＆ 特別ルーレット！次の目的地は「🎯 ${nextDest.cityName}」！`);
      pushStateToNetwork('global_event', {
        badge: '🎯 目的地いちばんのり速報！',
        icon: '🏆',
        color: '#d97706',
        bg: '#fffbeb',
        title: `${player.name}が「${cityNode.name}」に到着！！`,
        desc: `到着賞金 ${reward.toLocaleString()}G と特別ゴールデンカードルーレットを獲得したよ！`,
        resultHtml: `🎯 次の共通目的地は「${nextDest.cityName}」（賞金 ${nextDest.reward.toLocaleString()}G）に決定！！`,
        sound: 'fanfare'
      });
      updateHUD();

      openModal({
        title: `🏆🎉 目的地「${cityNode.name}」一番乗り到着！！`,
        bodyHtml: `
          <div style="text-align:center;padding:14px;">
            <div style="font-size:52px;">🎊🏆✈️</div>
            <p style="font-size:19px;font-weight:900;margin-top:8px;">おめでとう！${player.name}が目的地に一番乗りしたよ！</p>
            <div style="font-size:26px;font-weight:900;color:#d97706;margin:10px 0;">到着賞金 ＋${reward.toLocaleString()} G！！</div>
            <div style="background:#fef3c7;border:2px solid #f59e0b;padding:10px;border-radius:12px;font-size:15px;font-weight:900;color:#92400e;margin-bottom:10px;">
              ✨ さらに今から「特別ゴールデンカードルーレット」がまわせるよ！
            </div>
            <div style="background:#eff6ff;padding:10px;border-radius:12px;font-size:14px;font-weight:800;color:#1d4ed8;">
              🎯 次の共通目的地：${nextDest.cityName}（賞金 ${nextDest.reward.toLocaleString()}G＋特別ルーレット）
            </div>
          </div>
        `,
        footerHtml: `<button id="btn-dest-roulette" class="btn btn-gold btn-xl">🎰 特別カードルーレットをまわす！！</button>`
      });
      $('btn-dest-roulette').onclick = () => {
        AUDIO.playClick();
        closeModal();
        runTreasureRouletteModal(player, cityNode.region, () => {
          if (ENGINE.getState().phase === 'finished') {
            pushStateToNetwork();
            showVictoryModal();
          } else {
            openCityHubModal(player, cityNode);
          }
        }, { special: true });
      };
      return;
    }

    openCityHubModal(player, cityNode);
  }

  function openCityHubModal(player, cityNode) {
    const shop = ENGINE.generateCityShop(cityNode, player);
    let activeTab = 'cards';
    let lotteryBusy = false;
    let lastLotteryHtml = '🎰 運だめしに挑戦！';

    function renderCity() {
      const regInfo = DATA.getRegionInfo(cityNode.region);
      let contentHtml = '';

      if (activeTab === 'cards') {
        const ownedSet = new Set(Object.keys(player.cards).filter(id => player.cards[id] > 0));
        const unownedInRegion = (DATA.BY_REGION[cityNode.region] || []).filter(c => !ownedSet.has(c.id));

        contentHtml = `
          <div style="background:#eff6ff;border:2px solid #93c5fd;border-radius:14px;padding:12px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:900;color:#1d4ed8;">✨ ${regInfo.name} 未所持確定パック</div>
              <div style="font-size:12px;color:#475569;">${regInfo.name}のまだ持っていない国カードが1枚かならず出る！（残り未所持: ${unownedInRegion.length}カ国）</div>
            </div>
            <button id="btn-buy-unowned-pack" class="btn btn-primary" ${unownedInRegion.length === 0 || player.money < shop.unownedPackPrice ? 'disabled' : ''}>
              ${unownedInRegion.length === 0 ? 'エリア制覇済！' : `${shop.unownedPackPrice.toLocaleString()}G で買う`}
            </button>
          </div>
          <div class="shop-grid">
            ${shop.featured.map(c => renderShopCountryCard(c, player)).join('')}
            ${shop.showcase ? renderShopCountryCard(shop.showcase, player, true) : ''}
          </div>
        `;
      } else if (activeTab === 'items') {
        contentHtml = `
          <div class="shop-grid">
            ${IP.ITEM_LIST.filter(it => it.shoppable !== false).map(it => `
              <div class="shop-card">
                <div class="shop-card-top">
                  <div class="shop-icon">${it.icon}</div>
                  <div>
                    <div style="font-weight:900;">${it.name}</div>
                    <div style="font-size:11px;color:#64748b;">所持: ${player.items[it.id] || 0}個</div>
                  </div>
                </div>
                <div style="font-size:12px;color:#475569;">${it.desc}</div>
                <button class="btn btn-gold btn-sm buy-item-btn" data-id="${it.id}" ${player.money < it.price ? 'disabled' : ''}>
                  ${it.price.toLocaleString()}G で買う
                </button>
              </div>
            `).join('')}
          </div>
        `;
      } else if (activeTab === 'lottery') {
        const left = ENGINE.getState().lotteryLeftThisTurn;
        contentHtml = `
          <div class="lottery-box">
            <div style="font-size:20px;font-weight:900;color:#b45309;">🎟️ ワールドジャンボ宝くじ</div>
            <div style="font-size:13px;font-weight:700;color:#78350f;margin-top:4px;">1回 ${IP.LOTTERY_PRICE.toLocaleString()}G（このターンあと ${left}回 ひけるよ！）</div>
            <div class="lottery-drum" id="lottery-drum">${lastLotteryHtml}</div>
            <button id="btn-draw-lottery" class="btn btn-gold btn-lg" ${left <= 0 || player.money < IP.LOTTERY_PRICE ? 'disabled' : ''}>
              🎟️ 宝くじをひく！（${IP.LOTTERY_PRICE.toLocaleString()}G）
            </button>
            <div class="lottery-table">
              ${IP.LOTTERY_PRIZES.filter(p => p.prize > 0).map(p => `
                <div class="lottery-tier" style="color:${p.color};">${p.rank}：${p.prize.toLocaleString()}G</div>
              `).join('')}
            </div>
          </div>
        `;
      } else if (activeTab === 'trade') {
        const dupes = Object.entries(player.cards).filter(([, cnt]) => cnt >= 2);
        contentHtml = `
          <div style="margin-bottom:14px;">
            <h3 style="font-size:15px;margin-bottom:8px;">🎁 ご当地おみやげ貿易（遠くの町で売ると高値！）</h3>
            <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:10px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <strong>${cityNode.souvenir.icon} ${cityNode.name}名物「${cityNode.souvenir.name}」</strong>
                <div style="font-size:12px;color:#64748b;">おみやげ枠：${player.souvenirs.length} / 5個</div>
              </div>
              <button id="btn-buy-souvenir" class="btn btn-primary btn-sm" ${player.souvenirs.length >= 5 || player.money < cityNode.souvenir.price ? 'disabled' : ''}>
                ${cityNode.souvenir.price.toLocaleString()}G で仕入れる
              </button>
            </div>
            ${player.souvenirs.length > 0 ? `
              <div class="shop-grid">
                ${player.souvenirs.map((s, i) => {
                  const sellP = BOARD.getSouvenirSellPrice(s.originCityId, cityNode.id);
                  const profit = sellP - s.buyPrice;
                  return `
                    <div class="shop-card">
                      <div style="font-weight:900;">${s.icon} ${s.name}</div>
                      <div style="font-size:12px;color:#64748b;">買値: ${s.buyPrice.toLocaleString()}G</div>
                      <div style="font-size:13px;font-weight:900;color:${profit >= 0 ? '#16a34a' : '#dc2626'};">
                        この町での売値: ${sellP.toLocaleString()}G (${profit >= 0 ? '+' : ''}${profit.toLocaleString()}G)
                      </div>
                      <button class="btn btn-green btn-sm sell-souvenir-btn" data-idx="${i}">売る！</button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : '<div style="font-size:12px;color:#94a3b8;">まだおみやげを持っていないよ。仕入れて遠くの大陸で売ろう！</div>'}
          </div>

          <div>
            <h3 style="font-size:15px;margin-bottom:8px;">♻️ かぶり国カード買い取り（2枚以上あるカード）</h3>
            ${dupes.length === 0 ? '<div style="font-size:12px;color:#94a3b8;">ダブっている国カードはありません。</div>' : `
              <div class="shop-grid">
                ${dupes.map(([cid, cnt]) => {
                  const c = DATA.getCountry(cid);
                  const rInfo = DATA.getRarityInfo(c.rarity);
                  return `
                    <div class="shop-card">
                      <div class="shop-card-top">
                        <img src="${BALL.getBallDataURL(cid, 64)}" />
                        <div>
                          <div style="font-weight:900;">${c.name}</div>
                          <div style="font-size:12px;color:#64748b;">所持 ${cnt}枚（余り ${cnt - 1}枚）</div>
                        </div>
                      </div>
                      <button class="btn btn-gold btn-sm sell-dupe-btn" data-cid="${cid}">1枚売る（+${rInfo.sell.toLocaleString()}G）</button>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        `;
      }

      openModal({
        title: `🏙️ ${cityNode.name}（${regInfo.name}）— 所持金 ${player.money.toLocaleString()}G`,
        bodyHtml: `
          <div class="tabs">
            <button class="tab-btn ${activeTab === 'cards' ? 'active' : ''}" data-tab="cards">🃏 国カード売り場</button>
            <button class="tab-btn ${activeTab === 'items' ? 'active' : ''}" data-tab="items">🚄 便利カード</button>
            <button class="tab-btn ${activeTab === 'lottery' ? 'active' : ''}" data-tab="lottery">🎟️ ワールド宝くじ</button>
            <button class="tab-btn ${activeTab === 'trade' ? 'active' : ''}" data-tab="trade">🎁 おみやげ＆売却</button>
          </div>
          ${contentHtml}
        `,
        footerHtml: `<button id="btn-city-leave" class="btn btn-primary btn-lg">✈️ 町を出る（ターン終了）</button>`
      });

      document.querySelectorAll('.tab-btn').forEach(b => {
        b.onclick = () => { if (!lotteryBusy) { AUDIO.playClick(); activeTab = b.dataset.tab; renderCity(); } };
      });
      $('btn-city-leave').onclick = () => { if (!lotteryBusy) { AUDIO.playClick(); closeModal(); finishTurn(); } };

      const packBtn = $('btn-buy-unowned-pack');
      if (packBtn) {
        packBtn.onclick = () => {
          const ownedSet = new Set(Object.keys(player.cards).filter(id => player.cards[id] > 0));
          const pool = (DATA.BY_REGION[cityNode.region] || []).filter(c => !ownedSet.has(c.id));
          if (pool.length === 0 || player.money < shop.unownedPackPrice) return;
          player.money -= shop.unownedPackPrice;
          const picked = DATA.pickWeightedCountry(pool);
          const res = ENGINE.giveCountryCard(player, picked.id);
          AUDIO.playFanfare();
          ENGINE.addLog(`✨ ${player.name}が未所持確定パックで「${picked.name}」をGET！`);
          pushStateToNetwork();
          updateHUD();
          if (res.won) { closeModal(); showVictoryModal(); return; }
          showQuickCardPopup(picked.id, res.bonuses, () => renderCity());
        };
      }

      document.querySelectorAll('.buy-country-btn').forEach(btn => {
        btn.onclick = () => {
          const cid = btn.dataset.cid;
          const c = DATA.getCountry(cid);
          const price = DATA.getRarityInfo(c.rarity).price;
          if (player.money < price) return;
          player.money -= price;
          const res = ENGINE.giveCountryCard(player, cid);
          AUDIO.playCoin();
          ENGINE.addLog(`🛍️ ${player.name}が${cityNode.name}で「${c.name}」を購入！`);
          pushStateToNetwork();
          updateHUD();
          if (res.won) { closeModal(); showVictoryModal(); return; }
          showQuickCardPopup(cid, res.bonuses, () => renderCity());
        };
      });

      document.querySelectorAll('.buy-item-btn').forEach(btn => {
        btn.onclick = () => {
          const it = IP.ITEMS[btn.dataset.id];
          if (!it || player.money < it.price) return;
          player.money -= it.price;
          ENGINE.giveItem(player, it.id, 1);
          AUDIO.playCoin();
          ENGINE.addLog(`🚄 ${player.name}が「${it.name}」を購入！`);
          pushStateToNetwork();
          updateHUD();
          renderCity();
        };
      });

      const lotBtn = $('btn-draw-lottery');
      if (lotBtn) {
        lotBtn.onclick = () => {
          const st = ENGINE.getState();
          if (lotteryBusy || st.lotteryLeftThisTurn <= 0 || player.money < IP.LOTTERY_PRICE) return;
          lotteryBusy = true;
          player.money -= IP.LOTTERY_PRICE;
          st.lotteryLeftThisTurn--;
          lotBtn.disabled = true;
          updateHUD();

          const drum = $('lottery-drum');
          const labels = ['1等 100,000G!', '2等 30,000G!', '3等 10,000G!', '4等 3,500G', '5等 1,200G', 'はずれ…'];
          let t = 0;
          const iv = setInterval(() => {
            const label = `🎰 ${labels[t % labels.length]}`;
            drum.textContent = label;
            AUDIO.playTick();
            if (onlineMode && isMyTurn()) sendNetMsg('mirror_lottery', { html: label, done: false });
            t++;
            if (t >= 16) {
              clearInterval(iv);
              const result = IP.drawLottery();
              if (result.prize > 0) {
                player.money += result.prize;
                player.stats.lotteryWins++;
                AUDIO.playFanfare();
                ENGINE.addLog(`🎟️ ${player.name}が宝くじで${result.rank}（${result.prize.toLocaleString()}G）当選！`);
              } else {
                AUDIO.playLose();
                ENGINE.addLog(`🎟️ ${player.name}の宝くじは「はずれ」だった…`);
              }
              const resHtml = `<span style="color:${result.color};font-size:22px;">${result.msg}</span>`;
              const bannerText = result.prize > 0
                ? `🎟️ ${player.name}が宝くじで【${result.rank}】${result.prize.toLocaleString()}G 当選！！`
                : `🎟️ ${player.name}の宝くじは「はずれ」でした…`;
              lastLotteryHtml = resHtml;
              drum.innerHTML = resHtml;
              lotteryBusy = false;
              if (onlineMode && isMyTurn()) {
                sendNetMsg('mirror_lottery', { html: resHtml, done: true, won: result.prize > 0, bannerText });
              }
              pushStateToNetwork();
              syncMirrorSnapshot();
              updateHUD();
              setTimeout(() => renderCity(), 1800);
            }
          }, 80);
        };
      }

      const buySouv = $('btn-buy-souvenir');
      if (buySouv) {
        buySouv.onclick = () => {
          if (player.souvenirs.length >= 5 || player.money < cityNode.souvenir.price) return;
          player.money -= cityNode.souvenir.price;
          player.souvenirs.push({
            originCityId: cityNode.id, name: cityNode.souvenir.name,
            icon: cityNode.souvenir.icon, buyPrice: cityNode.souvenir.price
          });
          AUDIO.playCoin();
          pushStateToNetwork();
          updateHUD();
          renderCity();
        };
      }
      document.querySelectorAll('.sell-souvenir-btn').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.idx);
          const s = player.souvenirs[idx];
          if (!s) return;
          const sellP = BOARD.getSouvenirSellPrice(s.originCityId, cityNode.id);
          player.souvenirs.splice(idx, 1);
          player.money += sellP;
          AUDIO.playCoin();
          ENGINE.addLog(`🎁 ${player.name}がおみやげ「${s.name}」を${sellP.toLocaleString()}Gで売却！`);
          pushStateToNetwork();
          updateHUD();
          renderCity();
        };
      });
      document.querySelectorAll('.sell-dupe-btn').forEach(btn => {
        btn.onclick = () => {
          const cid = btn.dataset.cid;
          if ((player.cards[cid] || 0) < 2) return;
          const c = DATA.getCountry(cid);
          player.cards[cid]--;
          player.money += DATA.getRarityInfo(c.rarity).sell;
          AUDIO.playCoin();
          pushStateToNetwork();
          updateHUD();
          renderCity();
        };
      });
    }

    renderCity();
  }

  function renderShopCountryCard(c, player, isShowcase = false) {
    const rInfo = DATA.getRarityInfo(c.rarity);
    const owned = player.cards[c.id] || 0;
    return `
      <div class="shop-card ${c.rarity === 'legend' || isShowcase ? 'legend-card' : ''}">
        <div class="shop-card-top">
          <img src="${BALL.getBallDataURL(c.id, 80)}" alt="${c.name}" />
          <div>
            <div style="font-weight:900;font-size:15px;">${c.name}</div>
            <div style="font-size:11px;font-weight:900;color:${rInfo.color};">${rInfo.label}</div>
            <div style="font-size:11px;color:${owned > 0 ? '#64748b' : '#ef4444'};font-weight:800;">
              ${owned > 0 ? `所持済 (${owned}枚)` : '✨ 未所持！'}
            </div>
          </div>
        </div>
        <button class="btn ${c.rarity === 'legend' ? 'btn-gold' : 'btn-primary'} btn-sm buy-country-btn" data-cid="${c.id}" ${player.money < rInfo.price ? 'disabled' : ''}>
          ${rInfo.price.toLocaleString()}G で買う
        </button>
      </div>
    `;
  }

  function showQuickCardPopup(countryId, bonuses, onBack) {
    openModal({
      title: '🃏 国カードゲット！！',
      bodyHtml: `
        ${renderCountryDetailCardHtml(countryId)}
        ${bonuses && bonuses.length ? `<div style="margin-top:10px;text-align:center;color:#b45309;font-weight:900;">${bonuses.join('<br>')}</div>` : ''}
      `,
      footerHtml: `<button id="btn-card-pop-ok" class="btn btn-primary btn-lg">お店にもどる</button>`
    });
    $('btn-card-pop-ok').onclick = () => { AUDIO.playClick(); onBack(); };
  }

  // ================= COUNTRY DETAIL CARD =================
  function renderCountryDetailCardHtml(countryId) {
    const c = DATA.getCountry(countryId);
    if (!c) return '';
    const rInfo = DATA.getRarityInfo(c.rarity);
    const regInfo = DATA.getRegionInfo(c.region);
    return `
      <div class="country-detail-card" style="border-color:${rInfo.border};background:${rInfo.bg};">
        <div class="country-detail-visual">
          <img src="${BALL.getBallDataURL(c.id, 148, 'happy')}" alt="${c.name}" />
          <div><span class="rarity-badge" style="background:${rInfo.color};color:#fff;">${rInfo.label}</span></div>
        </div>
        <div class="country-detail-info">
          <div class="country-detail-name">
            <span>${c.name}</span>
            <span style="font-size:13px;background:${regInfo.bg};color:${regInfo.color};padding:3px 10px;border-radius:999px;">${regInfo.icon} ${regInfo.name}</span>
          </div>
          <div class="info-grid">
            <div class="info-row"><strong>🏛️ 首都:</strong>${c.capital}</div>
            <div class="info-row"><strong>🎁 名産品:</strong>${c.specialty}</div>
            <div class="info-row"><strong>🍽️ 有名な食べ物:</strong>${c.food}</div>
            <div class="info-row"><strong>🗺️ 世界遺産・観光地:</strong>${c.landmark}</div>
          </div>
          <div class="trivia-box">💡 雑学：${c.trivia}</div>
        </div>
      </div>
    `;
  }

  // ================= 193-COUNTRY DEX MODAL =================
  function openDexModal() {
    const st = ENGINE.getState();
    const myIdx = st.players.findIndex(p => p.id === (getMyPlayer()?.id));
    let selPlayerIdx = myIdx >= 0 ? myIdx : st.currentPlayerIndex;
    let selRegion = 'all';
    let selFilter = 'all';

    function renderDex() {
      const p = st.players[selPlayerIdx];
      const totalOwned = ENGINE.getUniqueCardCount(p);

      let list = selRegion === 'all' ? DATA.COUNTRIES : (DATA.BY_REGION[selRegion] || []);
      if (selFilter === 'owned') list = list.filter(c => (p.cards[c.id] || 0) > 0);
      if (selFilter === 'unowned') list = list.filter(c => !(p.cards[c.id] > 0));

      const playerTabs = st.players.map((pl, idx) => `
        <button class="tab-btn ${idx === selPlayerIdx ? 'active' : ''}" data-pidx="${idx}">
          ${pl.name} (${ENGINE.getUniqueCardCount(pl)}/193)
        </button>
      `).join('');

      const regionTabs = `
        <button class="btn btn-sm ${selRegion === 'all' ? 'btn-primary' : 'btn-secondary'} dex-reg" data-reg="all">🌍 すべて</button>
        ${Object.values(DATA.REGIONS).map(r => {
          const prog = ENGINE.getRegionProgress(p, r.id);
          return `<button class="btn btn-sm ${selRegion === r.id ? 'btn-primary' : 'btn-secondary'} dex-reg" data-reg="${r.id}">${r.icon} ${r.name} (${prog.owned}/${prog.total})</button>`;
        }).join('')}
      `;

      openModal({
        title: `📖 ワールド図鑑 — ${p.name}（${totalOwned} / ${DATA.TOTAL_COUNTRIES}カ国）`,
        bodyHtml: `
          <div class="tabs">${playerTabs}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">${regionTabs}</div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <button class="btn btn-sm ${selFilter === 'all' ? 'btn-gold' : 'btn-secondary'} dex-flt" data-f="all">ぜんぶ表示</button>
            <button class="btn btn-sm ${selFilter === 'owned' ? 'btn-gold' : 'btn-secondary'} dex-flt" data-f="owned">持っている国のみ</button>
            <button class="btn btn-sm ${selFilter === 'unowned' ? 'btn-gold' : 'btn-secondary'} dex-flt" data-f="unowned">まだの国のみ</button>
          </div>
          <div id="dex-detail-preview"></div>
          <div class="dex-grid">
            ${list.map(c => {
              const cnt = p.cards[c.id] || 0;
              const rInfo = DATA.getRarityInfo(c.rarity);
              return `
                <div class="dex-card ${cnt === 0 ? 'unowned' : ''}" data-cid="${c.id}" style="border-color:${cnt > 0 ? rInfo.border : '#e2e8f0'};">
                  ${cnt > 0 ? `<span class="dex-count-badge">×${cnt}</span>` : ''}
                  <img src="${BALL.getBallDataURL(c.id, 72)}" alt="${c.name}" loading="lazy" />
                  <div class="dex-card-name">${c.name}</div>
                  <div style="font-size:10px;color:${rInfo.color};font-weight:900;">${rInfo.stars}</div>
                </div>
              `;
            }).join('')}
          </div>
        `,
        footerHtml: `<button id="btn-dex-close" class="btn btn-secondary">とじる</button>`,
        closable: true,
        privateModal: true
      });

      $('btn-dex-close').onclick = () => { AUDIO.playClick(); closeModal(); };
      document.querySelectorAll('.tabs .tab-btn').forEach(b => {
        b.onclick = () => { AUDIO.playClick(); selPlayerIdx = Number(b.dataset.pidx); renderDex(); };
      });
      document.querySelectorAll('.dex-reg').forEach(b => {
        b.onclick = () => { AUDIO.playClick(); selRegion = b.dataset.reg; renderDex(); };
      });
      document.querySelectorAll('.dex-flt').forEach(b => {
        b.onclick = () => { AUDIO.playClick(); selFilter = b.dataset.f; renderDex(); };
      });
      document.querySelectorAll('.dex-card').forEach(card => {
        card.onclick = () => {
          AUDIO.playClick();
          const cid = card.dataset.cid;
          const cnt = p.cards[cid] || 0;
          const box = $('dex-detail-preview');
          if (cnt > 0) {
            box.innerHTML = `<div style="margin-bottom:12px;">${renderCountryDetailCardHtml(cid)}</div>`;
          } else {
            const c = DATA.getCountry(cid);
            box.innerHTML = `<div style="margin-bottom:12px;padding:12px;background:#f1f5f9;border-radius:12px;text-align:center;font-weight:800;color:#475569;">🔒 「${c.name}」（${DATA.getRegionInfo(c.region).name}）はまだ手に入れていないよ！カードを集めると詳しい図鑑が読めるようになるよ！</div>`;
          }
          box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        };
      });
    }

    renderDex();
  }

  // ================= PETS MODAL =================
  function openPetsModal() {
    const p = getMyPlayer();
    const eggsHtml = p.eggs.length > 0 ? `
      <div style="background:#fef9c3;border:2px solid #facc15;border-radius:14px;padding:10px 14px;margin-bottom:14px;display:flex;align-items:center;gap:12px;">
        <img src="${PETR.getPetDataURL('egg', 72)}" style="width:54px;height:54px;" />
        <div style="font-weight:800;font-size:14px;color:#854d0e;">
          孵化まちのタマゴ：${p.eggs.map(e => `🥚 あと${e.turnsLeft}ターン`).join(' / ')}
        </div>
      </div>
    ` : '';

    openModal({
      title: `🧸 ${p.name}のぬいぐるみペットたち（${p.pets.length} / ${IP.PET_LIST.length}匹）`,
      bodyHtml: `
        ${eggsHtml}
        <p style="font-size:13px;color:#475569;font-weight:700;margin-bottom:12px;">イベントで「ふしぎなタマゴ」を見つけると仲間になるよ！同じペットは被らず、何匹でも後ろをついてサポートしてくれるよ！</p>
        <div class="pet-grid">
          ${IP.PET_LIST.map(pet => {
            const owned = p.pets.includes(pet.id);
            return `
              <div class="pet-card ${owned ? 'owned' : 'locked'}">
                <img src="${PETR.getPetDataURL(pet.id, 112)}" alt="${pet.name}" />
                <div style="font-size:16px;font-weight:900;margin-top:4px;">${pet.name}</div>
                <div style="font-size:11px;font-weight:800;color:#db2777;">${owned ? '✨ いっしょに旅してるよ！' : '🔒 まだ出会っていないよ'}</div>
                <div style="font-size:12px;font-weight:900;margin-top:6px;color:#1e293b;">${pet.abilityTitle}</div>
                <div style="font-size:11px;color:#475569;margin-top:2px;">${pet.abilityDesc}</div>
              </div>
            `;
          }).join('')}
        </div>
      `,
      footerHtml: `<button id="btn-pet-close" class="btn btn-secondary">とじる</button>`,
      closable: true,
      privateModal: true
    });
    $('btn-pet-close').onclick = () => { AUDIO.playClick(); closeModal(); };
  }

  // ================= SAVE / LOAD MODAL =================
  function openSaveLoadModal(fromTitle = false, onLoadCustom = null) {
    function renderSlots() {
      const slots = [1, 2, 3].map(num => {
        const sum = ENGINE.getSlotSummary(num);
        const desc = sum
          ? `${sum.turn}ターン目（${new Date(sum.updatedAt).toLocaleString('ja-JP')}）<br>${sum.players.map(p => `${p.name}:${p.cards}/193`).join('・')}`
          : 'あきスロット';
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:10px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:900;font-size:15px;">スロット ${num}</div>
              <div style="font-size:12px;color:#475569;">${desc}</div>
            </div>
            <div style="display:flex;gap:6px;">
              ${!fromTitle ? `<button class="btn btn-primary btn-sm slot-save" data-n="${num}">💾 セーブ</button>` : ''}
              <button class="btn btn-gold btn-sm slot-load" data-n="${num}" ${!sum ? 'disabled' : ''}>📂 ロード</button>
            </div>
          </div>
        `;
      }).join('');

      openModal({
        title: '💾 セーブ・ロード（続きから遊べるよ！）',
        bodyHtml: `
          <p style="font-size:13px;color:#475569;font-weight:700;margin-bottom:12px;">
            毎ターン自動でオートセーブされるよ！好きなスロットに保存したり、ファイルに書き出して別の日に遊ぶこともできるよ。
          </p>
          ${slots}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:2px dashed #e2e8f0;">
            ${!fromTitle ? `<button id="btn-export-json" class="btn btn-secondary btn-sm">📤 セーブファイルを書き出す</button>` : ''}
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              📥 セーブファイルを読み込む
              <input id="inp-import-json" type="file" accept=".json" style="display:none;" />
            </label>
          </div>
        `,
        footerHtml: `<button id="btn-sl-close" class="btn btn-secondary">とじる</button>`,
        closable: true,
        privateModal: true
      });

      $('btn-sl-close').onclick = () => { AUDIO.playClick(); closeModal(); };
      document.querySelectorAll('.slot-save').forEach(b => {
        b.onclick = () => { AUDIO.playCorrect(); ENGINE.saveSlot(Number(b.dataset.n)); renderSlots(); };
      });
      document.querySelectorAll('.slot-load').forEach(b => {
        b.onclick = () => {
          const s = ENGINE.loadSlot(Number(b.dataset.n));
          if (!s) return;
          AUDIO.playFanfare();
          closeModal();
          if (onLoadCustom) onLoadCustom(s);
          else { ENGINE.setState(s); enterGameScreen(true); }
        };
      });

      const expBtn = $('btn-export-json');
      if (expBtn) {
        expBtn.onclick = () => {
          const blob = new Blob([JSON.stringify(ENGINE.getState(), null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `world-collection-turn${ENGINE.getState().turn}.json`;
          a.click();
        };
      }
      const impInp = $('inp-import-json');
      if (impInp) {
        impInp.onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(reader.result);
              if (parsed && parsed.players) {
                AUDIO.playFanfare();
                closeModal();
                if (onLoadCustom) onLoadCustom(parsed);
                else { ENGINE.setState(parsed); ENGINE.saveAuto(); enterGameScreen(true); }
              }
            } catch { alert('セーブファイルの読み込みに失敗しました。'); }
          };
          reader.readAsText(file);
        };
      }
    }
    renderSlots();
  }

  // ================= VICTORY MODAL =================
  function showVictoryModal() {
    AUDIO.playFanfare();
    const st = ENGINE.getState();
    const winner = st.players.find(p => p.id === st.winnerId) || st.players[0];
    const rankings = [...st.players].sort((a, b) => ENGINE.getUniqueCardCount(b) - ENGINE.getUniqueCardCount(a));

    openModal({
      title: '🏆🎉 全193カ国コンプリート！優勝！！',
      bodyHtml: `
        <div style="text-align:center;padding:10px;">
          <img src="${BALL.getBallDataURL(winner.avatarId, 140, 'happy')}" style="width:128px;height:128px;" />
          <div style="font-size:26px;font-weight:900;color:#d97706;margin-top:6px;">👑 ${winner.name} が完全制覇！！</div>
          <p style="font-weight:800;color:#475569;margin:8px 0 16px;">
            ${st.turn}ターン目の大冒険の末、世界の国カード全${DATA.TOTAL_COUNTRIES}種類をコンプリートしました！
          </p>
          <div style="display:flex;flex-direction:column;gap:8px;text-align:left;">
            ${rankings.map((p, i) => `
              <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:10px 14px;font-weight:800;">
                <span>${i + 1}位：${p.name}</span>
                <span>🃏 ${ENGINE.getUniqueCardCount(p)}/193 ・ 💰 ${p.money.toLocaleString()}G ・ ❓クイズ正解 ${p.stats.quizCorrect}回</span>
              </div>
            `).join('')}
          </div>
        </div>
      `,
      footerHtml: `<button id="btn-back-title" class="btn btn-primary btn-lg">タイトルにもどる</button>`
    });
    $('btn-back-title').onclick = () => {
      AUDIO.playClick();
      closeModal();
      $('game-screen').classList.remove('active');
      $('title-screen').classList.add('active');
      initTitleScreen();
    };
  }

  window.addEventListener('DOMContentLoaded', initTitleScreen);
})();
