// Unified input: keyboard + on-screen touch (floating stick on the left; attack / jump / throw buttons on the right).
// Add ?touch=1 to the URL to force the touch overlay on desktop for testing.
//
// Robustness: a held stick/button is only ever "held" while the pointer that started it is genuinely still down. If a
// touch-end is missed (system gesture, notification, finger slid off the edge, app switch) we notice on the next frame and
// let go, instead of walking in the last direction forever. Everything is also released when the window loses focus.
class Controls {
  constructor(scene) {
    var self = this, W = G.W, H = G.H;
    this.s = scene;
    var kb = scene.input.keyboard;
    this.kb = kb;
    this.k = kb.addKeys({
      left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN', a: 'A', d: 'D', w: 'W', s: 'S',
      jump1: 'SPACE', jump2: 'X', jump3: 'K', atk1: 'Z', atk2: 'J', atk3: 'C', thr1: 'V', thr2: 'L', thr3: 'SHIFT', skip: 'N', mute: 'M', esc: 'ESC'
    });
    this.touch = scene.sys.game.device.input.touch || /[?&]touch=1/.test(location.search);
    this.jumpEdge = false; this.atkEdge = false; this.thrEdge = false; this.menuEdge = false; this.skipEdge = false;

    this.stick = { id: null, ox: 0, oy: 0, x: 0, y: 0, vx: 0, vy: 0, rest: { x: 62, y: H - 54 } };
    this.btns = [
      { name: 'atk',  x: W - 36, y: H - 50, r: 25, id: null },
      { name: 'jump', x: W - 94, y: H - 30, r: 21, id: null },
      { name: 'thr',  x: W - 98, y: H - 82, r: 17, id: null }
    ];
    this.menuBtn = { x: W - 14, y: 14, r: 10 };
    this.skipBtn = { x: W - 38, y: 14, r: 10 };
    this.muteBtn = { x: W - 62, y: 14, r: 10 }; this.muteEdge = false;
    this.fsBtn = { x: W - 86, y: 14, r: 10 };                         // fullscreen on/off (phones that support it)

    scene.input.addPointer(3);
    scene.input.on('pointerdown', this.down, this);
    scene.input.on('pointermove', this.move, this);
    scene.input.on('pointerup', this.up, this);
    scene.input.on('pointerupoutside', this.up, this);
    scene.input.on('gameout', this.releaseAll, this);                 // pointer left the game canvas
    this._lost = function () { self.releaseAll(); if (self.kb) self.kb.resetKeys(); };
    window.addEventListener('blur', this._lost);
    document.addEventListener('visibilitychange', this._lost);
    window.addEventListener('pagehide', this._lost);
    scene.events.once('shutdown', function () {
      window.removeEventListener('blur', self._lost); document.removeEventListener('visibilitychange', self._lost); window.removeEventListener('pagehide', self._lost);
    });

    // pixel-art controls
    Controls.makeTextures(scene);
    var mk = function (x, y, key) { return scene.add.image(x, y, key).setScrollFactor(0).setDepth(3000); };
    this.stickBase = mk(0, 0, 'ui_stick'); this.stickKnob = mk(0, 0, 'ui_knob').setDepth(3001);
    this.btnImgs = this.btns.map(function (b) { return mk(b.x, b.y, 'ui_' + b.name); });
    this.menuImg = mk(this.menuBtn.x, this.menuBtn.y, 'ui_menu');
    this.skipImg = mk(this.skipBtn.x, this.skipBtn.y, 'ui_skip');
    this.muteImg = mk(this.muteBtn.x, this.muteBtn.y, Sfx.isMuted() ? 'ui_mute_off' : 'ui_mute');
    this.fsImg = mk(this.fsBtn.x, this.fsBtn.y, Fullscreen.isOn() ? 'ui_fs_exit' : 'ui_fs');
    this.setTouchVisible(this.touch);
  }

  setTouchVisible(v) {
    var show = !!v;
    [this.stickBase, this.stickKnob, this.menuImg, this.muteImg].concat(this.btnImgs).forEach(function (i) { i.setVisible(show); });
    this.skipImg.setVisible(show && !!G.DEV_SKIP);
    this.fsImg.setVisible(show && Fullscreen.supported());
  }

  enableTouch() { if (this.touch) return; this.touch = true; this.setTouchVisible(true); }

  releaseAll() {
    var s = this.stick; s.id = null; s.vx = 0; s.vy = 0;
    this.btns.forEach(function (b) { b.id = null; });
    this.jumpEdge = this.atkEdge = this.thrEdge = false;
  }

  // is the pointer with this id still physically down?
  pointerIsDown(id) {
    var list = this.s.input.manager.pointers;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return !!list[i].isDown;
    return false;
  }

  hit(b, p) { return Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 6; }

  down(p) {
    if (p.wasTouch) this.enableTouch();
    if (!this.touch) return;
    if (this.hit(this.menuBtn, p)) { this.menuEdge = true; return; }
    if (G.DEV_SKIP && this.hit(this.skipBtn, p)) { this.skipEdge = true; return; }
    if (this.hit(this.muteBtn, p)) { this.muteEdge = true; return; }
    if (Fullscreen.supported() && this.hit(this.fsBtn, p)) { Fullscreen.toggle(); return; }
    for (var i = 0; i < this.btns.length; i++) {
      var b = this.btns[i];
      if (b.id === null && this.hit(b, p)) {
        b.id = p.id;
        if (b.name === 'atk') this.atkEdge = true; else if (b.name === 'thr') this.thrEdge = true; else this.jumpEdge = true;
        return;
      }
    }
    if (this.stick.id === null && p.x < G.W * 0.55) {
      var s = this.stick; s.id = p.id; s.ox = p.x; s.oy = p.y; s.x = p.x; s.y = p.y; s.vx = 0; s.vy = 0;
    }
  }

  move(p) {
    var s = this.stick;
    if (s.id !== p.id) return;
    var dx = p.x - s.ox, dy = p.y - s.oy, len = Math.hypot(dx, dy), max = 22;
    if (len > max) { s.ox += dx / len * (len - max); s.oy += dy / len * (len - max); dx = p.x - s.ox; dy = p.y - s.oy; }  // floating stick drags with thumb
    s.x = p.x; s.y = p.y;
    s.vx = Math.max(-1, Math.min(1, dx / max)); s.vy = Math.max(-1, Math.min(1, dy / max));
  }

  up(p) {
    var s = this.stick;
    if (s.id === p.id) { s.id = null; s.vx = 0; s.vy = 0; }
    this.btns.forEach(function (b) { if (b.id === p.id) b.id = null; });
  }

  // let go of anything whose finger has vanished without telling us
  heal() {
    var s = this.stick, self = this;
    if (s.id !== null && !this.pointerIsDown(s.id)) { s.id = null; s.vx = 0; s.vy = 0; }
    this.btns.forEach(function (b) { if (b.id !== null && !self.pointerIsDown(b.id)) b.id = null; });
  }

  consumeSkip() { var m = G.DEV_SKIP && (this.skipEdge || Phaser.Input.Keyboard.JustDown(this.k.skip)); this.skipEdge = false; return !!m; }

  // speaker chip or M key: toggles sound and updates the chip
  consumeMute() {
    var m = this.muteEdge || Phaser.Input.Keyboard.JustDown(this.k.mute); this.muteEdge = false;
    if (m) { Sfx.unlock(); Sfx.toggle(); this.muteImg.setTexture(Sfx.isMuted() ? 'ui_mute_off' : 'ui_mute'); }
    return !!m;
  }

  consumeMenu() { var m = this.menuEdge || Phaser.Input.Keyboard.JustDown(this.k.esc); this.menuEdge = false; return m; }

  poll() {
    this.heal();
    var k = this.k, JD = Phaser.Input.Keyboard.JustDown;
    var mx = ((k.right.isDown || k.d.isDown) ? 1 : 0) - ((k.left.isDown || k.a.isDown) ? 1 : 0);
    var my = ((k.down.isDown || k.s.isDown) ? 1 : 0) - ((k.up.isDown || k.w.isDown) ? 1 : 0);
    var s = this.stick;
    if (s.id !== null) {
      if (Math.abs(s.vx) > 0.3) mx = Math.sign(s.vx);
      if (Math.abs(s.vy) > 0.3) my = Math.sign(s.vy);
    }
    var jump = this.jumpEdge || JD(k.jump1) || JD(k.jump2) || JD(k.jump3);
    var atk = this.atkEdge || JD(k.atk1) || JD(k.atk2) || JD(k.atk3);
    var thr = this.thrEdge || JD(k.thr1) || JD(k.thr2) || JD(k.thr3);
    this.jumpEdge = false; this.atkEdge = false; this.thrEdge = false;
    return { mx: mx, my: my, jumpPressed: jump, attackPressed: atk, throwPressed: thr };
  }

  draw() {
    if (!this.touch) return;
    this.heal();
    var s = this.stick, active = s.id !== null;
    var bx = active ? s.ox : s.rest.x, by = active ? s.oy : s.rest.y;
    this.stickBase.setPosition(bx, by).setAlpha(active ? 0.9 : 0.5);
    var kx = active ? Math.max(bx - 22, Math.min(bx + 22, s.x)) : bx, ky = active ? Math.max(by - 22, Math.min(by + 22, s.y)) : by;
    this.stickKnob.setPosition(Math.round(kx), Math.round(ky)).setAlpha(active ? 1 : 0.55);
    this.btns.forEach(function (b, i) {
      var down = b.id !== null;
      this.btnImgs[i].setTexture('ui_' + b.name + (down ? '_dn' : '')).setAlpha(down ? 1 : 0.5);      // see-through until pressed, so pads underneath stay visible
    }, this);
    this.fsImg.setTexture(Fullscreen.isOn() ? 'ui_fs_exit' : 'ui_fs');
  }
}

// ---- pixel-art control textures -------------------------------------------------------------------------------------------
Controls.makeTextures = function (scene) {
  if (scene.textures.exists('ui_stick')) return;
  var DK = '#1a1020';
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // a shaded pixel disc: dark outline, bevelled rim, three-tone face (highlight top-left, shadow bottom-right)
  function disc(ctx, d, base, light, dark, pressed) {
    var r = d / 2, c = r - 0.5, x, y;
    for (y = 0; y < d; y++) for (x = 0; x < d; x++) {
      var dx = x - c, dy = y - c, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > r) continue;
      var shade = (dx * 0.6 + dy * 0.7) / r, col;
      if (dist > r - 1.6) col = DK;
      else if (dist > r - 3.4) col = (shade > 0) !== !!pressed ? dark : light;           // bevel flips when pressed
      else col = pressed ? (shade < -0.5 ? dark : base) : (shade < -0.45 ? light : shade > 0.5 ? dark : base);
      R(ctx, col, x, y, 1, 1);
    }
  }
  var plot = function (ctx, col, pts, ox, oy) { pts.forEach(function (p) { R(ctx, col, p[0] + ox, p[1] + oy, 1, 1); }); };
  function icon(ctx, kind, cx, cy) {                      // white glyph with a dark drop-shadow
    var pts = [], k, i;
    if (kind === 'atk') {                                  // impact starburst
      for (k = -5; k <= 5; k++) { pts.push([k, 0], [0, k]); if (Math.abs(k) >= 2 && Math.abs(k) <= 4) { pts.push([k, k], [k, -k]); } }
      for (i = -1; i <= 1; i++) for (k = -1; k <= 1; k++) pts.push([i, k]);
    } else if (kind === 'jump') {                          // up arrow
      for (i = 0; i < 6; i++) for (k = -i; k <= i; k++) pts.push([k, -6 + i]);
      for (i = 0; i < 6; i++) for (k = -1; k <= 1; k++) pts.push([k, i]);
    } else {                                               // throw: arrow with motion trail
      for (i = 0; i < 6; i++) for (k = -i; k <= i; k++) pts.push([6 - i, k]);
      for (i = -6; i <= 1; i++) for (k = -1; k <= 1; k++) pts.push([i, k]);
      pts.push([-9, -3], [-8, -3], [-9, 3], [-8, 3]);
    }
    plot(ctx, DK, pts, cx + 1, cy + 1); plot(ctx, '#ffffff', pts, cx, cy);
  }

  var defs = [
    ['atk',  52, '#e0343c', '#ff8a8a', '#8f1724', 'atk'],
    ['jump', 44, '#34a860', '#8affb0', '#1f6e3f', 'jump'],
    ['thr',  36, '#3a78e0', '#9ac4ff', '#1f3f8f', 'thr']
  ];
  defs.forEach(function (b) {
    [false, true].forEach(function (pressed) {
      Px.canvas(scene, 'ui_' + b[0] + (pressed ? '_dn' : ''), b[1], b[1], function (ctx) {
        disc(ctx, b[1], pressed ? b[4] : b[2], pressed ? b[2] : b[3], pressed ? '#5a0e18' : b[4], pressed);
        icon(ctx, b[5], Math.round(b[1] / 2) - 1, Math.round(b[1] / 2) - 1 + (pressed ? 1 : 0));
      });
    });
  });

  // stick: dark ring with four direction arrows; and a bevelled knob
  Px.canvas(scene, 'ui_stick', 60, 60, function (ctx, w, h) {
    var c = 29.5, x, y, r = 29.5;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var dist = Math.hypot(x - c, y - c);
      if (dist > r) continue;
      R(ctx, dist > r - 1.6 ? DK : dist > r - 3 ? 'rgba(255,255,255,0.55)' : 'rgba(20,16,36,0.55)', x, y, 1, 1);
    }
    var arrow = function (cx, cy, dx, dy) {
      for (var i = 0; i < 4; i++) for (var k = -i; k <= i; k++) R(ctx, 'rgba(255,255,255,0.7)', Math.round(cx + (dx ? (dx * (3 - i)) : k)), Math.round(cy + (dy ? (dy * (3 - i)) : k)), 1, 1);
    };
    arrow(30, 9, 0, 1); arrow(30, 51, 0, -1); arrow(9, 30, 1, 0); arrow(51, 30, -1, 0);
  });
  Px.canvas(scene, 'ui_knob', 28, 28, function (ctx) { disc(ctx, 28, '#c8d0e8', '#ffffff', '#7a809c', false); });

  // menu (X) and dev-skip (>>) chips
  function chip(key, draw) {
    Px.canvas(scene, key, 22, 22, function (ctx, w, h) {
      R(ctx, DK, 0, 0, w, h); R(ctx, '#5a5280', 1, 1, w - 2, h - 2); R(ctx, '#2a2440', 2, 2, w - 4, h - 4); R(ctx, '#3a3460', 2, 2, w - 4, 2);
      ctx.clearRect(0, 0, 1, 1); ctx.clearRect(w - 1, 0, 1, 1); ctx.clearRect(0, h - 1, 1, 1); ctx.clearRect(w - 1, h - 1, 1, 1);
      draw(ctx);
    });
  }
  chip('ui_menu', function (ctx) { for (var i = 0; i < 8; i++) { R(ctx, '#ffffff', 7 + i, 7 + i, 1, 1); R(ctx, '#ffffff', 14 - i, 7 + i, 1, 1); R(ctx, '#ffffff', 8 + i, 7 + i, 1, 1); R(ctx, '#ffffff', 13 - i, 7 + i, 1, 1); } });
  function speaker(ctx, off) {                                           // little speaker; with a red cross when muted
    R(ctx, '#ffffff', 5, 9, 3, 4); R(ctx, '#ffffff', 8, 8, 1, 6); R(ctx, '#ffffff', 9, 7, 1, 8); R(ctx, '#ffffff', 10, 6, 1, 10);
    if (!off) { R(ctx, '#ffe24a', 13, 9, 1, 4); R(ctx, '#ffe24a', 15, 7, 1, 8); }
    else for (var i = 0; i < 6; i++) { R(ctx, '#ff4a4a', 13 + i, 8 + i, 1, 1); R(ctx, '#ff4a4a', 13 + i, 13 - i, 1, 1); }
  }
  chip('ui_mute', function (ctx) { speaker(ctx, false); });
  chip('ui_mute_off', function (ctx) { speaker(ctx, true); });
  function corners(ctx, inward) {                                        // four corner brackets: outward = go fullscreen, inward = leave it
    [[5, 5, 1, 1], [16, 5, -1, 1], [5, 16, 1, -1], [16, 16, -1, -1]].forEach(function (c) {
      var x = c[0], y = c[1], sx = c[2], sy = c[3];
      if (inward) { x += sx * 3; y += sy * 3; sx = -sx; sy = -sy; }
      for (var i = 0; i < 4; i++) { R(ctx, '#ffffff', x + sx * i, y, 1, 1); R(ctx, '#ffffff', x, y + sy * i, 1, 1); }
    });
  }
  chip('ui_fs', function (ctx) { corners(ctx, false); });
  chip('ui_fs_exit', function (ctx) { corners(ctx, true); });
  chip('ui_skip', function (ctx) {
    [5, 11].forEach(function (ox) { for (var i = 0; i < 4; i++) { R(ctx, '#ffe24a', ox + i, 6 + i, 1, 1); R(ctx, '#ffe24a', ox + i, 14 - i, 1, 1); R(ctx, '#ffe24a', ox + i + 1, 6 + i, 1, 1); R(ctx, '#ffe24a', ox + i + 1, 14 - i, 1, 1); } });
  });
};
