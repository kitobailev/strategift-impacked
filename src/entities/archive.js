// Level 7 enemies.

// Risk register: shuffles towards you, and MULTIPLIES whenever you get close to it. Keep your distance or finish them quickly.
var REGISTER_CAP = 6, REGISTER_BUDGET = 4;      // at most 6 alive at once, and a fight can only breed 4 extra in total (so it can always be won)
class RiskRegister extends DeliveryMan {
  constructor(s, x, y, o) {
    o = o || {};
    super(s, x, y, { enc: o.enc, tex: 'rr_', hp: o.hp || 3, alertChar: '!', score: 200, taunt: o.taunt === undefined ? 'RISK LEVEL: RED!' : o.taunt, windT: 0.55 });
    this.gen = o.gen || 0; this.cloneCd = 1.4 + Math.random() * 1.2;
  }

  update(dt) {
    super.update(dt);
    if (!this.alive || this.state !== 'walk' || this.removed) return;
    var s = this.s, p = s.player;
    this.cloneCd -= dt;
    if (this.cloneCd > 0 || p.dead || this.gen >= 2) return;
    if (Math.abs(p.x - this.x) < 85 && Math.abs(p.y - this.y) < 38) {             // you got close: it multiplies
      var alive = s.foes.filter(function (f) { return f instanceof RiskRegister && f.alive; }).length;
      var budgets = s.regBudget = s.regBudget || {}, key = this.enc || 'loose';
      if (budgets[key] === undefined) budgets[key] = REGISTER_BUDGET;
      if (alive < REGISTER_CAP && budgets[key] > 0) {
        budgets[key]--;
        var side = Math.random() < 0.5 ? -1 : 1;
        var c = new RiskRegister(s, Phaser.Math.Clamp(this.x + side * 22, s.locked ? s.lockX + 20 : 20, s.locked ? s.lockX + G.W - 20 : s.worldW - 20), Phaser.Math.Clamp(this.y + Phaser.Math.Between(-10, 10), G.LANE_TOP, G.LANE_BOT),
          { enc: this.enc, gen: this.gen + 1, hp: 2, taunt: null });
        c.cool = 1.2; s.foes.push(c);
        s.popText(this.x, this.y - 58, 'RISK MULTIPLIED!'); s.burst(this.x, this.y - 22, 8, ['#e8323a', '#f2c230', '#2f9e5b']); Sfx.pop();
      }
      this.cloneCd = 3.4;
    }
  }
}

// Legal clause: fine print drifting across the floor. Walking through it slows you right down. Hit it to void it.
class Clause {
  constructor(scene, x, y, dir) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 28; this.removed = false; this.enc = null;
    this.vx = dir * (20 + Math.random() * 10); this.clock = Math.random() * 6; this.touched = false; this.flash = 0;
    this.sprite = scene.add.image(x, y, 'clause').setOrigin(0.5, 0.8).setDepth(-38).setAlpha(0.92);
  }

  hit() {
    if (!this.alive) return;
    this.alive = false; this.s.addScore(150); Sfx.pop();
    this.s.popText(this.x, this.y - 18, 'CLAUSE VOIDED!'); this.s.burst(this.x, this.y - 6, 14, ['#d8d0b8', '#3a3428', '#d8282f']);
    this.removed = true; this.sprite.destroy();
  }

  update(dt) {
    if (this.removed) return;
    var s = this.s, p = s.player; this.clock += dt;
    this.x += this.vx * dt; this.y = Phaser.Math.Clamp(this.y + Math.sin(this.clock * 1.3) * 7 * dt, G.LANE_TOP + 4, G.LANE_BOT);
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y)).setFlipX(this.vx < 0);
    if (!p.dead && Math.abs(p.x - this.x) < this.rw + 6 && Math.abs(p.y - this.y) < 9 && p.z < 8) {
      s.slowCount++;                                                         // tangled in the small print
      if (!this.touched) { this.touched = true; s.popText(p.x, p.y - 56, 'READ THE SMALL PRINT!'); p.hurt(Math.sign(p.x - this.x) || 1, 3); }
    }
    var cam = s.cameras.main;
    if (this.x < cam.scrollX - 120 || this.x > cam.scrollX + G.W + 120) { this.removed = true; this.sprite.destroy(); }
  }
}
