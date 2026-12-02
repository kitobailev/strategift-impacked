// Furniture delivery men (chasers) and doorway blockers (stand in shop doors until shoved), plus pickups.
var DM_HP = 3, DM_BLOCKER_HP = 5;

class DeliveryMan {
  constructor(scene, x, y, opt) {
    opt = opt || {};
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.vz = 0; this.vx = 0;
    this.alive = true; this.rw = 0; this.removed = false;
    this.post = !!opt.post;                      // doorway blocker: holds its spot (and blocks you) until first hit
    this.enc = opt.enc || null;
    this.tex = opt.tex || (this.post ? 'dmb_' : 'dm_');
    this.hp = opt.hp || (this.post ? DM_BLOCKER_HP : DM_HP);
    this.score = opt.score || (this.post ? 400 : 200); this.taunt = opt.taunt || null; this.taunted = false;
    this.dmg = opt.dmg || 8; this.windT = opt.windT || 0.5; this.wander = !!opt.wander; this.seed = Math.random() * 6;
    this.face = -1; this.state = 'walk'; this.t = 0; this.clock = Math.random() * 5;
    this.cool = 0.5 + Math.random() * 0.9; this.hasHit = false; this.flash = 0; this.moving = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40);
    this.sprite = scene.add.image(x, y, this.tex + 'idle').setOrigin(18 / 44, 1);
    this.alert = scene.add.text(x, y - 60, opt.alertChar || '!', { fontFamily: G.FONT, fontSize: '8px', color: '#ff4a4a', stroke: '#1a1020', strokeThickness: 3 })
      .setOrigin(0.5).setVisible(false);
  }

  get solid() { return this.alive && this.post; }

  hit(dir, atk) {
    if (!this.alive) return;
    this.hp -= atk.dmg; this.flash = 0.07; this.vx = dir * (atk.kb || 40);
    this.post = false;                           // shoved out of the doorway: now it's personal
    this.release();
    if (this.hp <= 0) { this.die(dir); return; }
    this.state = 'hurt'; this.t = 0; this.hasHit = false;
  }

  release() { if (this.s.attacker === this) this.s.attacker = null; }

  die(dir) {
    this.alive = false; this.state = 'ko'; this.t = 0; this.vx = dir * 100; this.vz = 120; this.z = 0.01;
    this.alert.setVisible(false); this.s.addScore(this.score);
    if (Math.random() < 0.22) this.s.addPickup(this.x + dir * 20, this.y);
    Sfx.pop();
  }

  update(dt) {
    var s = this.s, p = s.player;
    this.t += dt; this.clock += dt; this.flash = Math.max(0, this.flash - dt); this.moving = false;

    if (this.state === 'ko') {
      this.x += this.vx * dt; this.vx *= Math.pow(0.2, dt);
      if (this.z > 0 || this.vz > 0) { this.z += this.vz * dt; this.vz -= GRAVITY * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; } }
      if (this.t > 1.6) { this.removed = true; this.destroy(); return; }
      this.draw(); return;
    }

    var dx = p.x - this.x, dy = p.y - this.y;
    if (this.state === 'hurt') {
      this.x += this.vx * dt; this.vx *= Math.pow(0.04, dt);
      if (this.t > 0.34) { this.state = 'walk'; this.t = 0; this.cool = 0.3; }
    } else if (this.state === 'walk') {
      this.face = dx >= 0 ? 1 : -1;
      if (this.taunt && !this.taunted && Math.abs(dx) < 110 && Math.abs(dy) < 50) { this.taunted = true; s.popText(this.x, this.y - 58, this.taunt); }
      if (!this.post && !p.dead) this.move(dt, dx, dy, p);
      this.cool -= dt;
      var near = this.inRange(dx, dy);
      if (near && this.cool <= 0 && !p.dead && !s.attacker) { s.attacker = this; this.state = 'windup'; this.t = 0; this.hasHit = false; Sfx.swing(); }
    } else if (this.state === 'windup') {
      this.face = dx >= 0 ? 1 : -1;
      if (this.t >= this.windT) { this.state = 'swing'; this.t = 0; }
    } else if (this.state === 'swing') {
      if (!this.hasHit && this.t >= 0.05) { this.hasHit = true; this.doSwing(p); }
      if (this.t >= 0.22) { this.state = 'recover'; this.t = 0; }
    } else if (this.state === 'recover') {
      if (this.t >= 0.5) { this.state = 'walk'; this.t = 0; this.cool = 0.9 + Math.random() * 1.1; this.release(); }
    }
    this.y = Phaser.Math.Clamp(this.y, G.LANE_TOP, G.LANE_BOT);
    this.draw();
  }

  // --- behaviour hooks (overridden by bosses / special enemies) ---
  move(dt, dx, dy) {
    if (this.wander && Math.abs(dx) > 150) { this.x += Math.sin(this.clock * 0.8 + this.seed) * 16 * dt; this.moving = true; return; }
    if (Math.abs(dx) > 28) { this.x += Math.sign(dx) * 36 * dt; this.moving = true; }
    if (Math.abs(dy) > 4) { this.y += Math.sign(dy) * 26 * dt; this.moving = true; }
  }
  inRange(dx, dy) { return Math.abs(dx) < (this.post ? 44 : 38) && Math.abs(dy) < (this.post ? 16 : 10); }
  doSwing(p) {
    if ((p.x - this.x) * this.face > -6 && (p.x - this.x) * this.face < 40 && Math.abs(p.y - this.y) < 13 && p.z < 22) p.hurt(this.face, this.dmg);
  }

  frame() {
    switch (this.state) {
      case 'windup': return 'windup';
      case 'swing': case 'recover': return 'swing';
      case 'hurt': return 'hurt';
      case 'ko': return 'ko';
      default: return this.moving ? 'walk' + (Math.floor(this.clock * 8) % 2) : 'idle';
    }
  }

  draw() {
    var sp = this.sprite;
    sp.setTexture(this.tex + this.frame()).setFlipX(this.face < 0);
    sp.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setDepth(this.y);
    if (this.flash > 0) sp.setTintFill(0xffffff);
    else if (this.state === 'windup' && Math.floor(this.t * 14) % 2 === 0) sp.setTint(0xff7070);    // about to swing: flash red
    else sp.clearTint();
    sp.setAlpha(this.state === 'ko' && this.t > 1.0 && Math.floor(this.t * 20) % 2 === 0 ? 0.3 : 1);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y)).setVisible(this.state !== 'ko' || this.t < 1.0);
    this.alert.setVisible(this.state === 'windup').setPosition(Math.round(this.x), Math.round(this.y - 56)).setDepth(2000);
  }

  destroy() { this.sprite.destroy(); this.shadow.destroy(); this.alert.destroy(); }
}

// Mince pie: heals.
class Pickup {
  constructor(scene, x, y) {
    this.s = scene; this.x = x; this.y = y; this.t = Math.random() * 3; this.removed = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.6);
    this.sprite = scene.add.image(x, y - 4, 'pie').setOrigin(0.5, 1).setDepth(y);
  }
  update(dt) {
    var p = this.s.player; this.t += dt;
    this.sprite.y = Math.round(this.y - 4 - Math.abs(Math.sin(this.t * 4)) * 4);
    if (!p.dead && Math.abs(p.x - this.x) < 20 && Math.abs(p.y - this.y) < 20 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + 30);
      this.s.popText(this.x, this.y - 18, '+HEALTH');
      this.s.burst(this.x, this.y - 8, 10, ['#f2c230', '#ffffff', '#d8a050']);
      Sfx.pickup();
      this.removed = true; this.sprite.destroy(); this.shadow.destroy();
    }
  }
}
