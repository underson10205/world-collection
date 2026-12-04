// World Collection - Multi-Player (2-4 Players) Star-Topology P2P Network Layer
// Uses PeerJS (WebRTC) across PCs/tablets + BroadcastChannel fallback for same-browser testing.
window.WC_NET = (() => {
  const PREFIX = 'worldcol26-';
  const BC_NAME = 'worldcol26-bc';
  const ICE = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ];
  const MAX_GUESTS = 3; // Host + up to 3 guests = 4 players

  let peer = null;
  let bc = null;
  let role = null; // 'host' | 'guest' | null
  let code = '';
  let myClientId = '';
  let hostLink = null; // For guest
  const clients = new Map(); // For host: clientId -> link

  const handlers = {
    status() {},
    connected() {},
    disconnected() {},
    peer_joined() {},
    peer_left() {},
    message() {},
    error() {}
  };

  const on = (ev, fn) => { handlers[ev] = fn || (() => {}); };
  const genCode = () => String(1000 + Math.floor(Math.random() * 9000));
  const genId = () => 'u_' + Math.random().toString(36).slice(2, 9);

  function cleanup() {
    for (const l of clients.values()) {
      try { l.close(); } catch {}
    }
    clients.clear();
    if (hostLink) {
      try { hostLink.close(); } catch {}
      hostLink = null;
    }
    if (peer) {
      try { peer.destroy(); } catch {}
      peer = null;
    }
    if (bc) {
      try { bc.close(); } catch {}
      bc = null;
    }
    role = null;
    code = '';
    myClientId = '';
  }

  function makePeerLink(conn, cid) {
    return {
      cid,
      send: (obj) => { try { conn.send(obj); } catch {} },
      close: () => { try { conn.close(); } catch {} }
    };
  }

  function makeBcLink(cid, fromRole) {
    return {
      cid,
      send: (obj) => {
        try { bc && bc.postMessage({ kind: 'data', code, cid, from: fromRole, data: obj }); } catch {}
      },
      close: () => {
        try { bc && bc.postMessage({ kind: 'bye', code, cid, from: fromRole }); } catch {}
      }
    };
  }

  // HOST: Create a 4-digit room supporting up to 3 guests (total 4 players)
  function host(customCode = null) {
    cleanup();
    role = 'host';
    code = customCode || genCode();
    myClientId = 'host';
    const myCode = code;

    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(BC_NAME);
      bc.onmessage = (e) => {
        const m = e.data || {};
        if (m.code !== myCode) return;
        if (m.kind === 'join') {
          if (clients.has(m.cid)) return;
          if (clients.size >= MAX_GUESTS) {
            bc.postMessage({ kind: 'full', code: myCode, cid: m.cid });
            return;
          }
          const l = makeBcLink(m.cid, 'h');
          clients.set(m.cid, l);
          bc.postMessage({ kind: 'accept', code: myCode, cid: m.cid });
          handlers.peer_joined(m.cid);
        } else if (m.kind === 'data' && m.from === 'g' && clients.has(m.cid)) {
          const d = m.data;
          if (d && d.type) handlers.message(m.cid, d.type, d.payload);
        } else if (m.kind === 'bye' && m.from === 'g' && clients.has(m.cid)) {
          clients.delete(m.cid);
          handlers.peer_left(m.cid);
        }
      };
    }

    return new Promise((resolve) => {
      let settled = false;
      const done = () => { if (!settled) { settled = true; resolve(myCode); } };
      handlers.status(`へやコード ${myCode} で待機中…`);

      if (typeof window.Peer === 'undefined') return done();
      try {
        peer = new window.Peer(PREFIX + myCode, { debug: 0, config: { iceServers: ICE } });
      } catch {
        return done();
      }
      const to = setTimeout(done, 6500);
      peer.on('open', () => { clearTimeout(to); done(); });
      peer.on('connection', (conn) => {
        const cid = genId();
        conn.on('open', () => {
          if (clients.size >= MAX_GUESTS) {
            try { conn.send({ type: '__full' }); } catch {}
            setTimeout(() => { try { conn.close(); } catch {} }, 150);
            return;
          }
          const l = makePeerLink(conn, cid);
          clients.set(cid, l);
          try { conn.send({ type: '__welcome', payload: { clientId: cid } }); } catch {}
          handlers.peer_joined(cid);
        });
        conn.on('data', (d) => {
          if (d && d.type) handlers.message(cid, d.type, d.payload);
        });
        conn.on('close', () => {
          if (clients.has(cid)) {
            clients.delete(cid);
            handlers.peer_left(cid);
          }
        });
      });
      peer.on('error', (err) => {
        clearTimeout(to);
        handlers.error(err);
        done();
      });
    });
  }

  // GUEST: Join a host room by 4-digit code
  function join(inputCode) {
    cleanup();
    role = 'guest';
    code = String(inputCode || '').trim();
    myClientId = genId();
    const myCid = myClientId;
    const targetCode = code;

    return new Promise((resolve, reject) => {
      let settled = false;
      let retry = null;

      const ok = (linkObj, assignedCid) => {
        if (settled) return;
        settled = true;
        clearInterval(retry);
        clearTimeout(to);
        hostLink = linkObj;
        if (assignedCid) myClientId = assignedCid;
        handlers.connected('guest', myClientId);
        resolve(myClientId);
      };

      const fail = (msg) => {
        if (settled) return;
        settled = true;
        clearInterval(retry);
        clearTimeout(to);
        cleanup();
        reject(new Error(msg));
      };

      const to = setTimeout(() => fail(`へや「${targetCode}」が見つかりません。コードを確認してね！`), 9500);

      // BroadcastChannel attempt (same browser / local testing)
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel(BC_NAME);
        bc.onmessage = (e) => {
          const m = e.data || {};
          if (m.code !== targetCode || m.cid !== myCid) return;
          if (m.kind === 'full') return fail('へやが満員（4人）だよ！');
          if (m.kind === 'accept' && !hostLink) {
            ok(makeBcLink(myCid, 'g'), myCid);
          } else if (m.kind === 'data' && m.from === 'h' && hostLink) {
            const d = m.data;
            if (d && d.type) handlers.message('host', d.type, d.payload);
          } else if (m.kind === 'bye' && m.from === 'h' && hostLink) {
            hostLink = null;
            handlers.disconnected();
          }
        };
        const ping = () => bc && bc.postMessage({ kind: 'join', code: targetCode, cid: myCid });
        ping();
        retry = setInterval(ping, 800);
      }

      // PeerJS (WebRTC across separate PCs/tablets)
      if (typeof window.Peer === 'undefined') return;
      try {
        peer = new window.Peer(undefined, { debug: 0, config: { iceServers: ICE } });
      } catch { return; }

      peer.on('open', () => {
        if (hostLink) return;
        const conn = peer.connect(PREFIX + targetCode, { reliable: true });
        const l = makePeerLink(conn, myCid);
        conn.on('data', (d) => {
          if (!d || typeof d !== 'object') return;
          if (d.type === '__full') return fail('へやが満員（4人）だよ！');
          if (d.type === '__welcome') {
            if (!hostLink) ok(l, d.payload?.clientId || myCid);
            return;
          }
          if (hostLink === l && d.type) {
            handlers.message('host', d.type, d.payload);
          }
        });
        conn.on('close', () => {
          if (hostLink === l) {
            hostLink = null;
            handlers.disconnected();
          }
        });
      });

      peer.on('error', (err) => {
        handlers.error(err);
      });
    });
  }

  function sendTo(clientId, type, payload) {
    const l = clients.get(clientId);
    if (!l) return false;
    l.send({ type, payload });
    return true;
  }

  function broadcast(type, payload, excludeCid = null) {
    if (role !== 'host') return;
    for (const [cid, l] of clients.entries()) {
      if (cid === excludeCid) continue;
      l.send({ type, payload });
    }
  }

  function send(type, payload) {
    if (role === 'guest') {
      if (!hostLink) return false;
      hostLink.send({ type, payload });
      return true;
    } else if (role === 'host') {
      broadcast(type, payload);
      return true;
    }
    return false;
  }

  return {
    host,
    join,
    send,
    sendTo,
    broadcast,
    on,
    close: cleanup,
    isOnline: () => role !== null,
    isHost: () => role === 'host',
    isGuest: () => role === 'guest',
    getRole: () => role,
    getCode: () => code,
    getClientId: () => myClientId,
    getGuestCount: () => clients.size
  };
})();
