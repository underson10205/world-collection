// World Collection - Cheerful Web Audio Sound Effects
window.WC_AUDIO = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.14, delay = 0) {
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

  function toggleMute() {
    muted = !muted;
    return muted;
  }
  function isMuted() { return muted; }

  return {
    playClick, playTick, playDice, playFly, playCoin, playLose,
    playCorrect, playWrong, playFanfare, playHatch, toggleMute, isMuted
  };
})();
