// Tiny WebAudio synth: chiptune-ish blips, no audio files needed.
var Sfx = (function () {
  var ctx = null, muted = false;
  try { muted = localStorage.getItem('xb.muted') === '1'; } catch (e) { /* storage blocked: fine */ }

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(f0, f1, dur, type, vol, delay) {
    if (muted) return;
    var c = ensure(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(vol || 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol) {
    if (muted) return;
    var c = ensure(); if (!c) return;
    var n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = c.createBufferSource(), g = c.createGain();
    s.buffer = buf; g.gain.value = vol || 0.1;
    s.connect(g); g.connect(c.destination); s.start();
  }

  return {
    unlock: ensure,
    isMuted: function () { return muted; },
    toggle: function () {                                   // M key / speaker chip; remembered between visits
      muted = !muted;
      try { localStorage.setItem('xb.muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (!muted) tone(660, 880, 0.08, 'square', 0.05);
      return muted;
    },
    jump:  function () { tone(220, 560, 0.14, 'square', 0.05); },
    land:  function () { tone(110, 50, 0.07, 'triangle', 0.08); },
    swing: function () { tone(520, 220, 0.07, 'triangle', 0.05); },
    hit:   function () { noise(0.1, 0.12); tone(180, 60, 0.12, 'square', 0.08); },
    pop:   function () { noise(0.25, 0.14); tone(300, 80, 0.25, 'sawtooth', 0.05); },
    nope:  function () { tone(220, 110, 0.18, 'sawtooth', 0.05); tone(180, 90, 0.2, 'sawtooth', 0.05, 0.1); },
    pickup: function () { tone(660, 990, 0.1, 'square', 0.05); tone(990, 1320, 0.12, 'square', 0.05, 0.08); },
    start: function () { [392, 523, 659, 784].forEach(function (f, i) { tone(f, f, 0.12, 'square', 0.06, i * 0.07); }); }
  };
})();
