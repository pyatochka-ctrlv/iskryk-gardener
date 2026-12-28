/* М'які звуки через Web Audio. Браузер дозволяє звук лише після одного кліку по вкладці. */
(function () {
  let ctx = null, on = false;
  const AC = window.AudioContext || window.webkitAudioContext;
  function ready() { return on && ctx && ctx.state === 'running'; }
  function unlock() {
    if (!AC || !on) return Promise.resolve();
    if (!ctx) ctx = new AC();
    return ctx.state === 'running' ? Promise.resolve() : ctx.resume();
  }
  function tone(freq, t, dur, vol, type = 'sine', to) {
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(freq, s);
    if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + dur + 0.05);
  }
  const play = {
    water() {
      const dur = 1.4, buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.7; g.gain.value = 0.07;
      src.connect(f).connect(g).connect(ctx.destination); src.start();
      for (let i = 0; i < 7; i++) tone(700 + Math.random() * 600, i * 0.18, 0.09, 0.03, 'sine', 1500);
    },
    pop() { tone(220, 0, 0.13, 0.2, 'sine', 620); },
    bell(i = 0) { const f = [659.3, 784, 1046.5][i % 3]; tone(f, 0, 1.1, 0.11); tone(f * 2, 0.02, 0.7, 0.04); tone(f * 1.5, 0.12, 0.9, 0.05); },
    land() { tone(523, 0, 0.25, 0.08); tone(784, 0.12, 0.45, 0.08); },
    birds() {
      for (let b = 0; b < 9; b++) {
        const t = b * 0.95 + Math.random() * 0.3, f = 2100 + Math.random() * 900;
        for (let k = 0; k < 3; k++) tone(f, t + k * 0.13, 0.1, 0.035, 'sine', f * (k % 2 ? 0.8 : 1.3));
      }
      [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(f, i * 0.22, 1.2, 0.07));
    }
  };
  window.SOUND = {
    set(v) { on = v; if (v) unlock().catch(() => {}); },
    unlock,
    play(name, arg) { if (ready()) play[name](arg); },
    status() { return !on ? 'off' : ready() ? 'on' : 'locked'; }
  };
})();
