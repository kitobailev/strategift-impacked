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

  // ---- music: a tiny look-ahead sequencer playing public-domain carols (and an original boss riff) as chiptune -------------
  // song: { bpm, bar (beats per bar), mel: 'NOTE:beats ...' (R = rest), roots: one bass note per bar }
  var SONGS = {
    jingle: { bpm: 150, bar: 4, roots: 'C C C C F C D G C C C C F C G C',
      mel: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
           'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4' },
    deck:   { bpm: 160, bar: 4, roots: 'C C G C C C G C G C D G C C G C',
      mel: 'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 ' +
           'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 ' +
           'D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 ' +
           'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2' },
    wish:   { bpm: 170, bar: 3, roots: 'G C F D G E A G C G C F D G E A G C',
      mel: 'R:2 G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3 ' +
           'R:2 G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3' },
    boss:   { bpm: 168, bar: 4, roots: 'A A F G A A F E',
      mel: 'A4:.5 A4:.5 C5:.5 A4:.5 D5:.5 A4:.5 E5:.5 D5:.5 C5:.5 C5:.5 E5:.5 C5:.5 G5:.5 E5:.5 D5:1 F5:.5 E5:.5 D5:.5 C5:.5 B4:.5 C5:.5 D5:1 E5:.5 R:.5 E5:.5 D5:.5 E5:1 R:1 ' +
           'A4:.5 A4:.5 C5:.5 A4:.5 D5:.5 A4:.5 E5:.5 D5:.5 C5:.5 C5:.5 E5:.5 C5:.5 A5:.5 G5:.5 E5:1 F5:.5 F5:.5 E5:.5 D5:.5 C5:.5 D5:.5 B4:1 A4:1 R:.5 E4:.5 G#4:1 B4:1' }
  };
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) { var m = /^([A-G])(#|b)?(\d)$/.exec(n); var s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * Math.pow(2, (12 * (+m[3] + 1) + s - 69) / 12); }
  function compile(song) {             // -> { len (beats), ev: [{ t, d, f, bass }] } sorted by time
    var ev = [], t = 0;
    song.mel.trim().split(/\s+/).forEach(function (tok) { var p = tok.split(':'), d = +p[1]; if (p[0] !== 'R') ev.push({ t: t, d: d, f: freq(p[0]) }); t += d; });
    song.roots.split(' ').forEach(function (r, i) {
      var f = freq(r + '3');
      for (var b = 0; b < song.bar; b++) ev.push({ t: i * song.bar + b, d: 0.8, f: b % 2 ? f * 1.5 : f, bass: true });   // root, fifth, root...
    });
    ev.sort(function (a, b) { return a.t - b.t; });
    return { len: Math.max(t, song.roots.split(' ').length * song.bar), ev: ev, spb: 60 / song.bpm };
  }
  var music = { name: null, c: null, i: 0, loopStart: 0, timer: null, bus: null };
  function voice(f, t, dur, bass) {
    var c = ctx, o = c.createOscillator(), g = c.createGain();
    o.type = bass ? 'triangle' : 'square'; o.frequency.setValueAtTime(f, t);
    var v = bass ? 0.07 : 0.028;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01);
    g.gain.setValueAtTime(v, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(music.bus); o.start(t); o.stop(t + dur + 0.02);
  }
  function schedule() {
    if (!ctx || !music.c || ctx.state !== 'running') return;
    var m = music.c, now = ctx.currentTime;
    if (music.loopStart + (m.ev[music.i] ? m.ev[music.i].t : m.len) * m.spb < now - 0.3) { music.loopStart = now + 0.05; music.i = 0; }   // fell behind (tab hidden): pick up cleanly
    while (true) {
      if (music.i >= m.ev.length) { music.loopStart += m.len * m.spb; music.i = 0; }
      var e = m.ev[music.i], at = music.loopStart + e.t * m.spb;
      if (at > now + 0.25) break;
      if (!muted) voice(e.f, at, Math.max(0.06, e.d * m.spb * 0.92), e.bass);
      music.i++;
    }
  }
  function playMusic(name) {
    if (music.name === name) return;
    stopMusic(); if (!SONGS[name]) return;
    music.name = name;
    if (!SONGS[name].c) SONGS[name].c = compile(SONGS[name]);
    music.c = SONGS[name].c; music.i = 0;
    var c = ensure(); if (!c) return;
    if (!music.bus) { music.bus = c.createGain(); music.bus.gain.value = 1; music.bus.connect(c.destination); }
    music.loopStart = c.currentTime + 0.1;
    music.timer = setInterval(schedule, 60); schedule();
  }
  function stopMusic() {
    if (music.timer) clearInterval(music.timer);
    music.timer = null; music.name = null; music.c = null;
    if (music.bus) { var old = music.bus; old.gain.setValueAtTime(0, ctx.currentTime); setTimeout(function () { try { old.disconnect(); } catch (e) { /* gone */ } }, 300); music.bus = null; }
  }

  return {
    unlock: ensure,
    music: playMusic,
    stopMusic: stopMusic,
    isMuted: function () { return muted; },
    toggle: function () {                                   // M key / speaker chip; remembered between visits
      muted = !muted;
      try { localStorage.setItem('xb.muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (music.bus) music.bus.gain.value = muted ? 0 : 1;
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
