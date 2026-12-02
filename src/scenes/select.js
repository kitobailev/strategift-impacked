// Character select: 5x2 grid. Arrows/WASD + Enter on keyboard; tap a card to select, tap it again (or START) to confirm.
class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }

  create() {
    var W = G.W, self = this, cols = 5;
    this.cameras.main.fadeIn(300);
    this.backdrop = addBackdrop(this);
    this.scroll = 0; this.clock = 0; this.leaving = false;
    this.sel = State.charIndex;

    this.add.rectangle(0, 0, W, G.H, 0x0a0e2a, 0.55).setOrigin(0).setDepth(1);
    this.add.text(W / 2, 14, 'SELECT YOUR HERO', {
      fontFamily: G.FONT, fontSize: '16px', color: '#ffe9a8', stroke: '#1a1020', strokeThickness: 4
    }).setOrigin(0.5).setDepth(5);

    this.cw = 68; this.ch = 56; this.gap = 4;
    this.x0 = Math.round((W - (cols * this.cw + (cols - 1) * this.gap)) / 2);
    this.y0 = 25;
    this.cards = CHARACTERS.map(function (c, i) {
      var cx = self.x0 + (i % cols) * (self.cw + self.gap), cy = self.y0 + Math.floor(i / cols) * (self.ch + self.gap + 4);
      var bg = self.add.rectangle(cx, cy, self.cw, self.ch, 0x1a1030, 0.9).setOrigin(0).setDepth(2).setStrokeStyle(1, 0x5a4a8a);
      var spr = self.add.image(cx + self.cw / 2, cy + 42, 'hero_' + c.id + '_idle0').setOrigin(0.4, 1).setDepth(4);
      self.add.image(cx + self.cw / 2, cy + 42, 'shadow').setDepth(3).setScale(0.8);
      var nm = self.add.text(cx + self.cw / 2, cy + 49, c.name, { fontFamily: G.FONT, fontSize: '8px', color: '#c8d0ff' }).setOrigin(0.5).setDepth(4);
      return { bg: bg, spr: spr, nm: nm, c: c };
    });

    // the hero's bio: their actual Christmas lunch order, as a little menu card (starter, main, dessert)
    var g = this.add.graphics().setDepth(4);
    g.fillStyle(0x1a1020).fillRect(14, 148, W - 28, 56).fillStyle(0x1f5e45).fillRect(15, 149, W - 30, 54)
      .fillStyle(0xfaf3e2).fillRect(17, 151, W - 34, 50).fillStyle(0x1f5e45).fillRect(17, 161, W - 34, 1);
    var ink = function (y, col) { return self.add.text(W / 2, y, '', { fontFamily: G.FONT, fontSize: '8px', color: col }).setOrigin(0.5).setDepth(5); };
    this.menuHead = ink(156, '#1f5e45');
    this.menuLines = [ink(169, '#1a1060'), ink(181, '#1a1060'), ink(193, '#1a1060')];
    var touch = this.sys.game.device.input.touch || /[?&]touch=1/.test(location.search);
    this.prompt = this.add.text(W / 2, 209, touch ? 'TAP AGAIN TO START' : 'ENTER TO START   ESC BACK', {
      fontFamily: G.FONT, fontSize: '8px', color: '#ffffff'
    }).setOrigin(0.5).setShadow(1, 1, '#1a1020', 0, false, true).setDepth(5);
    this.refresh();

    var kb = this.input.keyboard;
    kb.on('keydown', function (e) {
      if (self.leaving) return;
      var k = e.key.toUpperCase();
      if (k === 'ARROWLEFT' || k === 'A') self.move(-1, 0);
      else if (k === 'ARROWRIGHT' || k === 'D') self.move(1, 0);
      else if (k === 'ARROWUP' || k === 'W') self.move(0, -1);
      else if (k === 'ARROWDOWN' || k === 'S') self.move(0, 1);
      else if (k === 'ENTER' || k === ' ' || k === 'Z' || k === 'J' || k === 'C') self.confirm();
      else if (k === 'ESCAPE') self.back();
    });
    this.input.on('pointerdown', function (p) {
      if (self.leaving) return;
      var col = Math.floor((p.x - self.x0) / (self.cw + self.gap)), row = Math.floor((p.y - self.y0) / (self.ch + self.gap + 4));
      var inX = (p.x - self.x0) - col * (self.cw + self.gap) <= self.cw;
      if (col >= 0 && col < cols && row >= 0 && row < 2 && inX) {
        var i = row * cols + col;
        if (i === self.sel) self.confirm(); else { self.sel = i; self.refresh(); Sfx.swing(); }
      }
    });
    this.menuBtn = this.add.text(8, 8, '< BACK', { fontFamily: G.FONT, fontSize: '8px', color: '#c8d0ff' })
      .setDepth(6).setInteractive({ useHandCursor: true }).on('pointerdown', function () { self.back(); });
  }

  move(dx, dy) {
    var cols = 5, n = CHARACTERS.length, col = this.sel % cols, row = Math.floor(this.sel / cols);
    col = (col + dx + cols) % cols; row = Phaser.Math.Clamp(row + dy, 0, 1);
    this.sel = Math.min(n - 1, row * cols + col);
    this.refresh(); Sfx.swing();
  }

  refresh() {
    var self = this;
    this.cards.forEach(function (c, i) {
      var on = i === self.sel;
      c.bg.setFillStyle(on ? 0x3a2a70 : 0x1a1030, 0.95).setStrokeStyle(on ? 2 : 1, on ? 0xffe24a : 0x5a4a8a);
      c.nm.setColor(on ? '#ffffff' : '#8a90c0');
    });
    var c = CHARACTERS[this.sel], lunch = LUNCH[c.id] || ['?', '?', '?'], tag = CHARACTER_TAGLINE[c.id];
    this.menuHead.setText(c.name + "'S CHRISTMAS LUNCH" + (tag ? '  (2X SPEED!)' : ''));
    this.menuLines.forEach(function (t, i) { t.setText(lunch[i]); });
  }

  confirm() {
    if (this.leaving) return;
    this.leaving = true; State.setChar(this.sel); Sfx.unlock(); Sfx.start();
    var m = /[?&]level=(\d+)/.exec(location.search);                      // ?level=4 starts a run at level 4 (handy for testing)
    State.levelIndex = m ? Math.min(LEVELS.length - 1, Math.max(0, parseInt(m[1], 10) - 1)) : 0;
    State.clues = {}; State.score = 0; State.prologueSeen = false; State.pinged = null;                                   // a fresh run
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', function () { this.scene.start('Level'); }, this);
  }

  back() {
    if (this.leaving) return;
    this.leaving = true; this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', function () { this.scene.start('Title'); }, this);
  }

  update(time, delta) {
    var dt = delta / 1000;
    this.clock += dt; this.scroll += dt * 20;
    this.backdrop.update(this.scroll);
    var self = this;
    this.cards.forEach(function (c, i) {      // selected hero marches on the spot, the rest idle
      var id = c.c.id, on = i === self.sel;
      c.spr.setTexture('hero_' + id + (on ? '_walk' + [0, 1, 2, 1][Math.floor(self.clock * 10) % 4] : '_idle' + (Math.floor(self.clock * 2) % 2)));
    });
    this.prompt.setVisible(Math.floor(this.clock * 2.2) % 2 === 0);
  }
}
