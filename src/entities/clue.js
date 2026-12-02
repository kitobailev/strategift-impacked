// A level's clue / key item: glowing, bobbing, labelled. Collecting it counts towards CLUES on the HUD.
class ClueItem {
  constructor(scene, x, y, o) {
    this.s = scene; this.x = x; this.y = y; this.o = o; this.t = 0; this.removed = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.9);
    this.glow = scene.add.image(x, y - 16, 'spark').setDepth(y).setScale(1.6).setAlpha(0.6).setTint(0xffe24a);
    this.sprite = scene.add.image(x, y - 14, o.tex).setDepth(y + 1).setScale(1.5);
    this.label = scene.add.text(x, y - 48, 'CLUE: ' + o.name, { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 })
      .setOrigin(0.5).setDepth(1700);
  }

  update(dt) {
    var p = this.s.player; this.t += dt;
    var bob = Math.abs(Math.sin(this.t * 3)) * 5;
    this.sprite.y = Math.round(this.y - 14 - bob);
    this.glow.setPosition(this.x, Math.round(this.y - 16 - bob)).setAngle(this.t * 90).setAlpha(0.45 + 0.3 * Math.sin(this.t * 6));
    this.label.setPosition(Math.round(this.x), Math.round(this.y - 48 - bob)).setVisible(Math.floor(this.t * 2.5) % 5 !== 4);
    if (!p.dead && Math.abs(p.x - this.x) < 24 && Math.abs(p.y - this.y) < 28) this.collect();       // generous: nearly the whole lane
  }

  collect() {
    var s = this.s;
    State.clues[State.level().id] = true;
    Sfx.start(); s.cameras.main.flash(220, 255, 235, 140);
    s.burst(this.x, this.y - 14, 24, ['#ffe24a', '#ffffff', '#f2c230']);
    s.addScore(1000);
    var b = s.add.text(G.W / 2, 74, 'CLUE FOUND!\n' + this.o.name, { fontFamily: G.FONT, fontSize: '16px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 4, align: 'center', lineSpacing: 6, wordWrap: { width: 350 } })
      .setOrigin(0.5).setScrollFactor(0).setDepth(2600);
    s.tweens.add({ targets: b, alpha: 0, delay: 1700, duration: 500, onComplete: function () { b.destroy(); } });
    this.removed = true; this.sprite.destroy(); this.glow.destroy(); this.shadow.destroy(); this.label.destroy();
    if (this.o.onCollect) this.o.onCollect(s);
  }
}
