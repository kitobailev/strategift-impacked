class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    var W = G.W, H = G.H, self = this;
    this.cameras.main.fadeIn(400);
    this.backdrop = addBackdrop(this);
    this.scroll = 0; this.clock = 0; this.starting = false;

    // the hero strolls along the street while the world scrolls past
    this.add.image(0, 0, 'shadow').setDepth(-40).setPosition(110, 186);
    this.heroTex = 'hero_' + State.char().id + '_';
    this.hero = this.add.image(110, 186, this.heroTex + 'walk0').setOrigin(0.4, 1).setDepth(186);
    this.add.image(300, 182, 'gift_r').setOrigin(0.5, 1).setDepth(182);

    var big = function (y, txt, col) {
      return self.add.text(W / 2, y, txt, {
        fontFamily: G.FONT, fontSize: '32px', color: col, stroke: '#1a1020', strokeThickness: 7
      }).setOrigin(0.5).setShadow(3, 3, '#000000', 0, true, true).setDepth(10);
    };
    this.t1 = big(40, G.TITLE_TOP, '#ff3b44');
    this.t2 = big(84, G.TITLE_BOT, '#46d97a');
    [this.t1, this.t2].forEach(function (t, i) {
      self.tweens.add({ targets: t, y: t.y + 3, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 250 });
    });

    this.add.text(W / 2, 128, G.SUBTITLE, {
      fontFamily: G.FONT, fontSize: '8px', color: '#ffe9a8'
    }).setOrigin(0.5).setShadow(1, 1, '#1a1020', 0, false, true).setDepth(10);

    var touch = this.sys.game.device.input.touch || /[?&]touch=1/.test(location.search);
    this.prompt = this.add.text(W / 2, 150, touch ? 'TAP TO START' : 'PRESS ENTER OR CLICK', {
      fontFamily: G.FONT, fontSize: '8px', color: '#ffffff'
    }).setOrigin(0.5).setShadow(1, 1, '#1a1020', 0, false, true).setDepth(10);

    this.add.text(W / 2, 208, '© 2026 PARTY EDITION', {
      fontFamily: G.FONT, fontSize: '8px', color: '#c8d0ff'
    }).setOrigin(0.5).setShadow(1, 1, '#1a1020', 0, false, true).setDepth(10);

    this.snow = this.makeSnow();

    this.input.on('pointerdown', this.begin, this);
    this.input.keyboard.on('keydown', function (e) {
      if (['ENTER', ' ', 'Z', 'X', 'J', 'K', 'C'].indexOf(e.key.toUpperCase()) >= 0) self.begin();
    });
  }

  makeSnow() {
    var flakes = [], r = Px.rng(3);
    for (var i = 0; i < 70; i++) {
      var f = this.add.image(r() * G.W, r() * G.H, 'px').setScrollFactor(0).setDepth(900).setAlpha(0.5 + r() * 0.5);
      f.vy = 14 + r() * 26; f.ph = r() * 6; f.setScale(r() > 0.75 ? 1 : 0.5);
      flakes.push(f);
    }
    return flakes;
  }

  begin() {
    if (this.starting) return;
    this.starting = true;
    Sfx.unlock(); Sfx.start();
    if (this.sys.game.device.input.touch) { try { this.scale.startFullscreen(); } catch (e) { /* not supported (iOS) */ } }
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', function () { this.scene.start('Select'); }, this);
  }

  update(time, delta) {
    var dt = delta / 1000;
    this.clock += dt; this.scroll += dt * 48;
    this.backdrop.update(this.scroll);
    this.hero.setTexture(this.heroTex + 'walk' +[0, 1, 2, 1][Math.floor(this.clock * 10) % 4]);
    this.prompt.setVisible(this.starting ? Math.floor(this.clock * 16) % 2 === 0 : Math.floor(this.clock * 2.2) % 2 === 0);
    this.snow.forEach(function (f) {
      f.y += f.vy * dt; f.x += Math.sin(this.clock + f.ph) * 8 * dt - 6 * dt;
      if (f.y > G.H) { f.y = -2; f.x = Math.random() * G.W; }
      if (f.x < 0) f.x = G.W;
    }, this);
  }
}
