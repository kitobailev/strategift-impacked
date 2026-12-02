// Levels 4-6 entities: the Dashboard mini-boss, the hover-blast, and the three executives.

// Mini-boss of the People level: a dashboard that refuses to load until the password reset has been used.
class Dashboard {
  constructor(scene, x, y, opt) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 20; this.removed = false; this.enc = (opt && opt.enc) || null;
    this.name = 'THE DASHBOARD'; this.maxHp = 16; this.hp = this.maxHp; this.loaded = false; this.phase = 1; this.face = -1;
    this.state = 'enter'; this.t = 0; this.cool = 1.8; this.clock = 0; this.flash = 0; this.shake = 0; this.targetX = x - 90; this.fired = false; this.hasHit = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(1.8, 1.3);
    this.body = scene.add.image(x, y, 'dash_body').setOrigin(0.5, 1).setDepth(y);
    this.scr = scene.add.image(x, y - 64, 'dash_scr0').setDepth(y + 0.1);
    this.spin = scene.add.image(x, y - 70, 'spin').setDepth(y + 0.2);
    this.pct = scene.add.text(x, y - 52, '99%', { fontFamily: G.FONT, fontSize: '8px', color: '#46d9ff' }).setOrigin(0.5).setDepth(y + 0.2);
  }

  isImmune() { return this.alive && !this.loaded; }

  load() {
    if (this.loaded) return;
    this.loaded = true; this.spin.setVisible(false); this.pct.setVisible(false);
    this.s.popText(this.x, this.y - 100, 'DASHBOARD LOADED!'); Sfx.start();
  }

  hit(dir, atk) {
    if (!this.alive || this.state === 'enter') return;
    if (!this.loaded) { this.flash = 0.05; this.shake = 0.25; this.s.popText(this.x, this.y - 100, 'STILL LOADING...'); return; }
    this.hp -= atk.dmg; this.flash = 0.08;
    if (this.hp <= 0) { this.die(); return; }
    if (this.phase === 1 && this.hp <= this.maxHp / 2) { this.phase = 2; this.s.popText(this.x, this.y - 100, 'ERROR 500!'); this.s.cameras.main.shake(250, 0.006); }
  }

  die() {
    this.alive = false; this.state = 'dead'; this.t = 0;
    this.s.addScore(1500); Sfx.pop(); this.s.cameras.main.shake(350, 0.01); this.s.freeze = 120;
    this.s.burst(this.x, this.y - 40, 40, ['#46d9ff', '#ffffff', '#2a4ad8', '#e8323a']);
    this.s.popText(this.x, this.y - 100, 'BLUE SCREEN OF DEATH!');
  }

  update(dt) {
    var s = this.s, p = s.player, sp = this.phase === 2 ? 1.35 : 1;
    this.t += dt; this.clock += dt; this.flash = Math.max(0, this.flash - dt); this.shake = Math.max(0, this.shake - dt);
    var dx = p.x - this.x, dy = p.y - this.y, bob = 0, scr = this.loaded ? 'dash_scr1' : 'dash_scr0';

    if (this.state === 'dead') {
      scr = 'dash_scr2';
      if (this.t > 1.6) { this.removed = true; this.body.destroy(); this.scr.destroy(); this.spin.destroy(); this.pct.destroy(); this.shadow.destroy(); return; }
      this.body.setAlpha(Math.max(0, 1 - this.t / 1.6)); this.scr.setAlpha(Math.max(0, 1 - this.t / 1.6));
    } else if (this.state === 'enter') {
      this.x -= 40 * dt; bob = Math.abs(Math.sin(this.clock * 7)) * 3; if (this.x <= this.targetX) { this.state = 'idle'; this.t = 0; }
    } else if (this.state === 'idle') {
      this.face = dx >= 0 ? 1 : -1; bob = Math.abs(Math.sin(this.clock * 5)) * 2;
      var ax = Math.abs(dx);
      if (ax > 100) this.x += Math.sign(dx) * 24 * sp * dt; else if (ax < 60) this.x -= Math.sign(dx) * 20 * dt;
      if (Math.abs(dy) > 6) this.y += Math.sign(dy) * 20 * sp * dt;
      this.cool -= dt;
      if (this.cool <= 0 && !p.dead) {
        if (this.loaded && ax < 70 && Math.abs(dy) < 18 && Math.random() < 0.7) this.begin('slamwind'); else this.begin('volleywind');
      }
    } else if (this.state === 'volleywind') {
      scr = 'dash_scr2'; this.face = dx >= 0 ? 1 : -1;
      if (this.t >= 0.55 / sp) {
        var n = this.loaded ? (this.phase === 2 ? 4 : 3) : 2;
        for (var k = 0; k < n; k++) {
          var lane = Phaser.Math.Clamp(p.y + (k - (n - 1) / 2) * 17, G.LANE_TOP, G.LANE_BOT);
          s.shots.push(new Bauble(s, this.x + this.face * 38, lane, this.face * 95 * sp, 'popup', 7, ['#3a6fd8', '#ffffff']));
        }
        Sfx.swing(); this.begin('recover');
      }
    } else if (this.state === 'slamwind') {
      scr = 'dash_scr2'; this.face = dx >= 0 ? 1 : -1; bob = -Math.min(5, this.t * 12);
      if (this.t >= 0.5 / sp) {
        Sfx.pop(); s.cameras.main.shake(160, 0.007); s.burst(this.x + this.face * 36, this.y - 4, 10, ['#46d9ff', '#ffffff']);
        if ((p.x - this.x) * this.face > -12 && (p.x - this.x) * this.face < 74 && Math.abs(dy) < 18 && p.z < 26 && !p.dead) p.hurt(this.face, 10);
        this.begin('recover');
      }
    } else if (this.state === 'recover') {
      if (this.t >= (this.loaded ? 0.8 : 1.2)) { this.state = 'idle'; this.t = 0; this.cool = this.loaded ? (this.phase === 2 ? 0.8 : 1.3) : 2.3; }
    }

    if (this.state !== 'enter') this.x = Phaser.Math.Clamp(this.x, s.locked ? s.lockX + 50 : 0, s.locked ? s.lockX + G.W - 36 : s.worldW);
    this.y = Phaser.Math.Clamp(this.y, G.LANE_TOP + 4, G.LANE_BOT);
    var jx = this.shake > 0 ? Math.round(Math.sin(this.clock * 60) * 2) : 0, by = Math.round(this.y - bob);
    this.body.setPosition(Math.round(this.x) + jx, by).setDepth(this.y);
    if (this.state !== 'dead') this.scr.setTexture(scr);
    this.scr.setPosition(Math.round(this.x) + jx, by - 64).setDepth(this.y + 0.1);
    this.spin.setPosition(Math.round(this.x) + jx, by - 66).setAngle(this.clock * 360).setDepth(this.y + 0.2);
    this.pct.setPosition(Math.round(this.x) + jx, by - 46).setDepth(this.y + 0.2).setText(Math.floor(this.clock * 3) % 3 ? '99%' : '99.9%');
    if (this.flash > 0) { this.body.setTintFill(0xffffff); } else this.body.clearTint();
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y));
  }

  begin(state) { this.state = state; this.t = 0; }
}

// COO's "hover over the link" attack: a marker appears under you, then goes off. Step out of it.
class HoverBlast {
  constructor(scene, x, y) {
    this.s = scene; this.x = x; this.y = y; this.t = 0; this.T = 0.95; this.removed = false;
    this.mark = scene.add.image(x, y, 'ring').setTint(0xff3030).setScale(1.6).setDepth(-39);
    this.txt = scene.add.text(x, y - 14, 'HTTP://???', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', backgroundColor: '#1a1020', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(1700);
  }
  update(dt) {
    var p = this.s.player; this.t += dt;
    this.mark.setScale(1.6 + Math.sin(this.t * 16) * 0.12).setAlpha(0.5 + 0.5 * (this.t / this.T));
    if (this.t >= this.T) {
      this.s.burst(this.x, this.y - 4, 22, ['#ff3030', '#ffe24a', '#ffffff']); Sfx.pop(); this.s.cameras.main.shake(120, 0.005);
      if (!p.dead && Math.abs(p.x - this.x) < 38 && Math.abs(p.y - this.y) < 18 && p.z < 14) p.hurt(Math.sign(p.x - this.x) || 1, 9);
      this.removed = true; this.mark.destroy(); this.txt.destroy();
    }
  }
}

// ---- the Executive Group: eight bosses (four women, four men) sharing one health bar; three attack styles -------------------
class ExecChair extends DeliveryMan {            // slides: "have you done the training?" Keeps his distance and fires slides you must jump
  constructor(s, x, y, o) {
    super(s, x, y, Object.assign({ tex: 'exc_', hp: 8, alertChar: '!', score: 600, taunt: 'HAVE YOU DONE THE TRAINING?', windT: 0.6 }, o || {}));
    this.name = (o && o.name) || 'THE CHAIR';
  }
  move(dt, dx, dy) {
    var ax = Math.abs(dx);
    if (ax > 190) { this.x += Math.sign(dx) * 40 * dt; this.moving = true; } else if (ax < 120) { this.x -= Math.sign(dx) * 34 * dt; this.moving = true; }
    if (Math.abs(dy) > 4) { this.y += Math.sign(dy) * 30 * dt; this.moving = true; }
    this.x = Phaser.Math.Clamp(this.x, this.s.lockX + 24, this.s.lockX + G.W - 24);
  }
  inRange(dx, dy) { return Math.abs(dx) < 210 && Math.abs(dx) > 70 && Math.abs(dy) < 8; }
  doSwing() { this.s.shots.push(new Bauble(this.s, this.x + this.face * 26, this.y, this.face * 125, 'slide', 8, ['#ffffff', '#2f9e5b'])); Sfx.swing(); }
}

class ExecCfo extends DeliveryMan {              // bash: the big red REPORT button
  constructor(s, x, y, o) {
    super(s, x, y, Object.assign({ tex: 'exf_', hp: 8, alertChar: '!', score: 600, taunt: "I'M REPORTING THIS TO IT!", dmg: 12, windT: 0.55 }, o || {}));
    this.name = (o && o.name) || 'THE CFO';
  }
  doSwing(p) { if ((p.x - this.x) * this.face > -6 && (p.x - this.x) * this.face < 46 && Math.abs(p.y - this.y) < 14 && p.z < 22) p.hurt(this.face, 12); }
}

class ExecCoo extends DeliveryMan {              // hover: drops a marker under you that detonates
  constructor(s, x, y, o) {
    super(s, x, y, Object.assign({ tex: 'exo_', hp: 8, alertChar: '?', score: 600, taunt: 'DID YOU HOVER OVER THE LINK?', windT: 0.45 }, o || {}));
    this.name = (o && o.name) || 'THE COO';
  }
  move(dt, dx, dy) {
    var ax = Math.abs(dx);
    if (ax > 130) { this.x += Math.sign(dx) * 36 * dt; this.moving = true; } else if (ax < 80) { this.x -= Math.sign(dx) * 30 * dt; this.moving = true; }
    if (Math.abs(dy) > 14) { this.y += Math.sign(dy) * 26 * dt; this.moving = true; }
    this.x = Phaser.Math.Clamp(this.x, this.s.lockX + 24, this.s.lockX + G.W - 24);
  }
  inRange(dx, dy) { return Math.abs(dx) < 170 && Math.abs(dy) < 70; }
  doSwing(p) { this.s.shots.push(new HoverBlast(this.s, p.x, p.y)); Sfx.swing(); }
}
