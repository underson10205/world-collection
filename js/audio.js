// World Collection - Cheerful World-Travel BGM Synthesizer + Sound Effects (Web Audio API)
window.WC_AUDIO = (() => {
  let ctx = null;
  let seMuted = false;
  let bgmMuted = false;
  let bgmPlaying = false;
  let bgmTimer = null;
  let bgmStep = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.14, delay = 0, ignoreSeMute = false) {
    if (!ignoreSeMute && seMuted) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // Soft noise burst for light percussion (shaker/snare)
  function perc(dur = 0.04, gainVal = 0.025) {
    if (bgmMuted) return;
    const c = ensure();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3500;
    const g = c.createGain();
    g.gain.value = gainVal;
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start();
  }

  // ==================== WORLD TRAVEL CHEERFUL BGM (Momotetsu-inspired!) ====================
  // 32-step bouncy major-key adventure loop (132 BPM -> 8th note ~227ms)
  const NOTE = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
    C3: 130.81, F3: 174.61, G3: 196.00, A3: 220.00, D3: 146.83
  };

  // Bright, upbeat travel melody (64 eighth-note steps = 8 bars)
  const MELODY = [
    // Bar 1 (C)
    NOTE.G4, NOTE.C5, NOTE.E5, NOTE.G5, 0, NOTE.E5, NOTE.C5, NOTE.D5,
    // Bar 2 (G)
    NOTE.E5, NOTE.D5, NOTE.B4, NOTE.G4, 0, NOTE.A4, NOTE.B4, 0,
    // Bar 3 (Am -> F)
    NOTE.C5, NOTE.A4, NOTE.C5, NOTE.E5, NOTE.F5, NOTE.E5, NOTE.D5, NOTE.C5,
    // Bar 4 (G7)
    NOTE.D5, 0, NOTE.G4, NOTE.B4, NOTE.D5, 0, NOTE.G5, 0,
    // Bar 5 (F)
    NOTE.A5, NOTE.G5, NOTE.F5, NOTE.E5, NOTE.F5, 0, NOTE.C5, NOTE.A4,
    // Bar 6 (C)
    NOTE.G4, NOTE.C5, NOTE.E5, NOTE.G5, NOTE.E5, 0, NOTE.C5, 0,
    // Bar 7 (Dm -> G)
    NOTE.D5, NOTE.E5, NOTE.F5, NOTE.A5, NOTE.G5, NOTE.F5, NOTE.E5, NOTE.D5,
    // Bar 8 (C)
    NOTE.C5, 0, NOTE.E5, 0, NOTE.C5, 0, 0, 0
  ];

  const BASS = [
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.G3, 0, NOTE.D3, 0, NOTE.G3, 0, NOTE.D3, 0,
    NOTE.A3, 0, NOTE.E4/2, 0, NOTE.F3, 0, NOTE.C3, 0,
    NOTE.G3, 0, NOTE.D3, 0, NOTE.G3, 0, NOTE.G3, 0,
    NOTE.F3, 0, NOTE.C3, 0, NOTE.F3, 0, NOTE.C3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.D3, 0, NOTE.A3, 0, NOTE.G3, 0, NOTE.D3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0
  ];

  function bgmTick() {
    if (!bgmPlaying || bgmMuted) return;
    const c = ensure();
    if (!c || c.state !== 'running') return;

    const i = bgmStep % MELODY.length;
    const m = MELODY[i];
    const b = BASS[i];

    // Marimba / bell-like cheerful lead
    if (m) {
      tone(m, 0.19, 'triangle', 0.055, 0, true);
      tone(m * 2, 0.07, 'sine', 0.015, 0, true);
    }
    // Bouncy bass
    if (b) {
      tone(b, 0.22, 'sine', 0.065, 0, true);
    }
    // Light upbeat off-beat shaker
    if (i % 2 === 1) perc(0.03, 0.014);

    bgmStep++;
  }

  function startBGM() {
    if (bgmPlaying) return;
    ensure();
    bgmPlaying = true;
    if (!bgmTimer) {
      bgmTimer = setInterval(bgmTick, 215);
    }
  }

  function stopBGM() {
    bgmPlaying = false;
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function toggleBGM() {
    bgmMuted = !bgmMuted;
    if (!bgmMuted) startBGM();
    return bgmMuted;
  }

  function toggleMute() {
    seMuted = !seMuted;
    return seMuted;
  }

  // Auto-unlock Web Audio on first user interaction
  if (typeof window !== 'undefined') {
    const unlock = () => {
      ensure();
      if (!bgmMuted && !bgmPlaying) startBGM();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  // ==================== SOUND EFFECTS ====================
  function playClick() { tone(660, 0.06, 'triangle', 0.12); }
  function playTick()  { tone(880, 0.035, 'square', 0.06); }
  function playDice()  {
    tone(420, 0.06, 'triangle', 0.14, 0);
    tone(540, 0.06, 'triangle', 0.14, 0.06);
    tone(680, 0.08, 'triangle', 0.15, 0.12);
  }
  function playFly() {
    tone(520, 0.07, 'sine', 0.11, 0);
    tone(640, 0.09, 'sine', 0.11, 0.05);
  }
  function playCoin() {
    tone(987, 0.08, 'sine', 0.15, 0);
    tone(1318, 0.18, 'sine', 0.16, 0.07);
  }
  function playLose() {
    tone(360, 0.14, 'sawtooth', 0.09, 0);
    tone(270, 0.22, 'sawtooth', 0.09, 0.12);
  }
  function playCorrect() {
    tone(523, 0.09, 'triangle', 0.15, 0);
    tone(659, 0.09, 'triangle', 0.15, 0.09);
    tone(784, 0.12, 'triangle', 0.16, 0.18);
    tone(1046, 0.24, 'triangle', 0.18, 0.28);
  }
  function playWrong() {
    tone(240, 0.16, 'square', 0.09, 0);
    tone(190, 0.26, 'square', 0.09, 0.16);
  }
  function playFanfare() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    const times = [0, 0.1, 0.2, 0.3, 0.46, 0.56];
    const durs  = [0.1, 0.1, 0.1, 0.16, 0.1, 0.36];
    notes.forEach((n, i) => tone(n, durs[i], 'triangle', 0.17, times[i]));
  }
  function playHatch() {
    tone(440, 0.08, 'sine', 0.14, 0);
    tone(587, 0.08, 'sine', 0.14, 0.1);
    tone(880, 0.12, 'triangle', 0.16, 0.2);
    tone(1174, 0.28, 'triangle', 0.18, 0.32);
  }
  function playNewsJingle() {
    // Breaking World News chime!
    tone(880, 0.09, 'square', 0.09, 0);
    tone(1174, 0.09, 'square', 0.09, 0.09);
    tone(880, 0.09, 'square', 0.09, 0.18);
    tone(1318, 0.24, 'triangle', 0.14, 0.27);
  }
  function playSanta() {
    // Jingle-bell sparkle!
    [659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659].forEach((n, i) => {
      tone(n, 0.1, 'sine', 0.13, i * 0.11);
    });
  }
  function playSpace() {
    // Sci-fi space shimmer!
    [330, 494, 659, 988, 1318].forEach((n, i) => {
      tone(n, 0.18, 'sine', 0.12, i * 0.08);
    });
  }

  return {
    startBGM, stopBGM, toggleBGM, isBgmMuted: () => bgmMuted,
    toggleMute, isMuted: () => seMuted,
    playClick, playTick, playDice, playFly, playCoin, playLose,
    playCorrect, playWrong, playFanfare, playHatch,
    playNewsJingle, playSanta, playSpace
  };
})();
