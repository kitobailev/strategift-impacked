// Level 2 cast: pace-setters (overtake and barge), stitches (latch on and slow you), cone-throwing marshals,
// sponsor cards, and the finish-line photographer.

class PaceSetter {
  constructor(scene, x, y, alt) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 0; this.removed = false; this.enc = null;
    this.pre = alt ? 'pq_' : 'pr_'; this.speed = 150 + Math.random() * 30; this.state = 'run'; this.t = 0; this.clock = Math.random() * 3;
    this.vx = 0; this.flash = 0; this.struck = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40);
    this.sprite = scene.add.image(x, y, this.pre + 'run1').setOrigin(16 / 44, 1).setDepth(y);
  }

  hit(dir, atk) {
    if (!this.alive) return;
    this.alive = false; this.state = 'ko'; this.t = 0; this.vx = dir * 110; this.vz = 90; this.z = 0.01;
    this.s.addScore(150); Sfx.pop(); this.s.popText(this.x, this.y - 50, 'OUT OF MY WAY!');
  }

  update(dt) {
    var s = this.s, p = s.player; this.t += dt; this.clock += dt;
    if (this.state === 'ko') {
      this.x += this.vx * dt; this.vx *= Math.pow(0.2, dt);
      if (this.z > 0 || this.vz > 0) { this.z += this.vz * dt; this.vz -= GRAVITY * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; } }
      if (this.t > 1.5) { this.removed = true; this.sprite.destroy(); this.shadow.destroy(); return; }
    } else {
      this.x += this.speed * dt;                                     // overtaking...
      if (!this.struck && !p.dead && Math.abs(this.x - p.x) < 15 && Math.abs(this.y - p.y) < 9 && p.z < 16) {   // ...and barging
        this.struck = true; p.hurt(1, 6); s.popText(p.x, p.y - 54, 'ON YOUR RIGHT!');
      }
      if (this.x > s.cameras.main.scrollX + G.W + 70) { this.removed = true; this.sprite.destroy(); this.shadow.destroy(); return; }
    }
    var f = this.state === 'ko' ? 'ko' : 'run' + [0, 1, 2, 1][Math.floor(this.clock * 14) % 4];
    this.sprite.setTexture(this.pre + f).setPosition(Math.round(this.x), Math.round(this.y - this.z)).setDepth(this.y)
      .setAlpha(this.state === 'ko' && this.t > 1.0 && Math.floor(this.t * 20) % 2 === 0 ? 0.3 : 1);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y)).setVisible(this.state !== 'ko' || this.t < 1.0);
  }
}

class Stitch {
  constructor(scene, x, y) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 4; this.removed = false; this.enc = null;
    this.hp = 2; this.attached = false; this.clock = Math.random() * 4; this.t = 0; this.state = 'hop'; this.flash = 0; this.vx = 0; this.vz = 0;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.6);
    this.sprite = scene.add.image(x, y, 'stitch0').setOrigin(0.5, 1).setDepth(y);
  }

  hit(dir, atk) {
    if (!this.alive) return;
    this.hp -= atk.dmg; this.flash = 0.08;
    if (this.hp <= 0) {
      this.alive = false; this.state = 'ko'; this.t = 0; this.attached = false; this.vx = dir * 120; this.vz = 160; this.z = Math.max(this.z, 8);
      this.s.addScore(150); Sfx.pop(); this.s.popText(this.x, this.y - 40, 'STITCH IN TIME!');
    }
  }

  update(dt) {
    var s = this.s, p = s.player; this.t += dt; this.clock += dt; this.flash = Math.max(0, this.flash - dt);
    if (this.state === 'ko') {
      this.x += this.vx * dt; this.z += this.vz * dt; this.vz -= GRAVITY * dt;
      if (this.t > 0.9) { this.removed = true; this.sprite.destroy(); this.shadow.destroy(); return; }
    } else if (!this.attached) {
      var dx = p.x - this.x, dy = p.y - this.y;
      if (!p.dead) { this.x += Math.sign(dx) * 42 * dt; if (Math.abs(dy) > 3) this.y += Math.sign(dy) * 26 * dt; }
      this.z = Math.abs(Math.sin(this.clock * 6)) * 7;
      if (!p.dead && Math.abs(dx) < 12 && Math.abs(dy) < 8 && p.z < 14) {
        this.attached = true; this.t = 0; s.popText(p.x, p.y - 54, 'STITCH!'); Sfx.hit();
      }
    } else {
      if (p.dead) { this.attached = false; }
      this.x = p.x + p.face * 3; this.y = p.y + 1; this.z = p.z + 14 + Math.sin(this.clock * 10) * 1.5;
      s.slowCount++;                                                    // slows the runner while it's stuck on
      if (this.t > 0 && Math.floor(this.t * 1.2) !== Math.floor((this.t - dt) * 1.2) && this.t > 1) s.popText(p.x, p.y - 52, 'OW...');
    }
    this.y = Phaser.Math.Clamp(this.y, G.LANE_TOP, G.LANE_BOT);
    this.sprite.setTexture('stitch' + (Math.floor(this.clock * 6) % 2)).setPosition(Math.round(this.x), Math.round(this.y - this.z))
      .setDepth(this.y + (this.attached ? 1 : 0)).setFlipX(this.attached ? p.face < 0 : false)
      .setAlpha(this.state === 'ko' ? Math.max(0, 1 - this.t / 0.9) : 1);
    if (this.flash > 0) this.sprite.setTintFill(0xffffff); else this.sprite.clearTint();
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y)).setVisible(!this.attached && this.state !== 'ko');
  }
}

class ConeShot {
  constructor(scene, sx, sy, tx, ty) {
    this.s = scene; this.sx = sx; this.sy = sy; this.tx = tx; this.ty = ty; this.t = 0; this.T = 0.9; this.removed = false;
    this.sprite = scene.add.image(sx, sy - 30, 'cone').setDepth(1600);
    this.mark = scene.add.image(tx, ty, 'ring').setTint(0xff3030).setDepth(-39).setAlpha(0.9);
  }
  update(dt) {
    var p = this.s.player; this.t += dt;
    var k = Math.min(1, this.t / this.T), x = this.sx + (this.tx - this.sx) * k, gy = this.sy + (this.ty - this.sy) * k, z = 30 + Math.sin(k * Math.PI) * 55 - 30 * k;
    this.sprite.setPosition(Math.round(x), Math.round(gy - z)).setAngle(this.t * 600);
    this.mark.setScale(1 + Math.sin(this.t * 14) * 0.12).setAlpha(0.5 + 0.4 * k);
    if (k >= 1) {
      if (!p.dead && Math.abs(p.x - this.tx) < 15 && Math.abs(p.y - this.ty) < 10 && p.z < 12) p.hurt(Math.sign(p.x - this.sx) || 1, 7);
      this.s.dust(this.tx, this.ty); this.s.addBox(Math.round(this.tx), Math.round(this.ty), 'c', 6); Sfx.land();
      this.removed = true; this.sprite.destroy(); this.mark.destroy();
    }
  }
}

class Marshal {
  constructor(scene, x, y) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 2; this.removed = false; this.enc = null;
    this.hp = 4; this.state = 'idle'; this.t = 0; this.cool = 1.2; this.face = -1; this.flash = 0; this.clock = Math.random() * 3; this.threw = false; this.warn = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40);
    this.sprite = scene.add.image(x, y, 'mar_idle').setOrigin(0.45, 1).setDepth(y);
    this.sign = scene.add.text(x, y - 60, '← KEEP LEFT', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', backgroundColor: '#e8323a', padding: { x: 2, y: 1 } })
      .setOrigin(0.5).setDepth(1700);
  }

  hit(dir, atk) {
    if (!this.alive) return;
    this.hp -= atk.dmg; this.flash = 0.08; this.state = this.hp > 0 ? 'hurt' : 'ko'; this.t = 0;
    if (this.hp <= 0) { this.alive = false; this.s.addScore(300); Sfx.pop(); this.sign.setVisible(false); this.s.popText(this.x, this.y - 50, 'NO CONES FOR YOU!'); }
  }

  update(dt) {
    var s = this.s, p = s.player; this.t += dt; this.clock += dt; this.flash = Math.max(0, this.flash - dt);
    var dx = p.x - this.x, lowerLane = p.y > 176;
    if (this.state === 'ko') {
      if (this.t > 1.8) { this.removed = true; this.sprite.destroy(); this.shadow.destroy(); this.sign.destroy(); return; }
    } else {
      this.face = dx >= 0 ? 1 : -1;
      this.cool -= dt;
      var inRange = Math.abs(dx) < 190 && !p.dead;
      if (this.state === 'hurt' && this.t > 0.3) { this.state = 'idle'; this.t = 0; }
      if (this.state === 'idle' && inRange && lowerLane && this.cool <= 0) { this.state = 'throw'; this.t = 0; this.threw = false; }
      if (this.state === 'throw') {
        if (!this.threw && this.t > 0.4) { this.threw = true; s.shots.push(new ConeShot(s, this.x, this.y, p.x + (p.state === 'walk' ? this.face * 0 : 0), p.y)); Sfx.swing(); }
        if (this.t > 0.7) { this.state = 'idle'; this.t = 0; this.cool = 1.7; }
      }
    }
    var f = this.state === 'idle' ? (inRangeWarn(this, p, dx) ? 'point' : 'idle') : this.state;
    this.sprite.setTexture('mar_' + f).setFlipX(this.face < 0).setPosition(Math.round(this.x), Math.round(this.y)).setDepth(this.y);
    if (this.flash > 0) this.sprite.setTintFill(0xffffff); else this.sprite.clearTint();
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y)).setVisible(this.state !== 'ko');
    this.sign.setPosition(Math.round(this.x), Math.round(this.y - 60 - Math.abs(Math.sin(this.clock * 3)) * 2)).setVisible(this.alive);
  }
}
function inRangeWarn(m, p, dx) { return Math.abs(dx) < 190 && p.y > 176 && !p.dead; }

// A sponsor card lying on the route. Walk over it to pick it up (you can carry three).
class CardPickup {
  constructor(scene, x, y, card, stack) {
    this.s = scene; this.x = x; this.y = y; this.card = card; this.stack = stack; this.t = Math.random() * 3; this.removed = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.6);
    this.sprite = scene.add.image(x, y - 8, 'card').setDepth(y).setScale(1.4);
    this.glint = scene.add.image(x, y - 18, 'spark').setDepth(y + 1).setScale(0.45);
  }
  update(dt) {
    var p = this.s.player, m = { stack: this.stack }; this.t += dt;
    var bob = Math.abs(Math.sin(this.t * 3.2)) * 4;
    this.sprite.y = Math.round(this.y - 10 - bob); this.glint.setPosition(Math.round(this.x + 8), Math.round(this.y - 20 - bob)).setAngle(this.t * 100).setAlpha(0.5 + 0.5 * Math.sin(this.t * 8));
    if (!p.dead && m.stack.length < (m.stack.max || 3) && Math.abs(p.x - this.x) < 22 && Math.abs(p.y - this.y) < 22) {
      m.stack.push(this.card); Sfx.pickup();
      this.s.popText(this.x, this.y - 32, 'SPONSOR CARD!');
      this.s.burst(this.x, this.y - 10, 8, ['#f4ead0', '#2f9e5b', '#ffffff']);
      this.removed = true; this.sprite.destroy(); this.shadow.destroy(); this.glint.destroy();
    }
  }
}

// Boss: the finish-line photographer. Flashes in a cone down the lane (move out of it!) and bashes with his tripod.
class Photographer {
  constructor(scene, x, y, opt) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 8; this.removed = false; this.enc = (opt && opt.enc) || null; this.isBoss = true;
    this.name = 'PHOTOGRAPHER'; this.maxHp = 18; this.hp = this.maxHp; this.phase = 1; this.face = -1;
    this.state = 'enter'; this.t = 0; this.cool = 1.0; this.clock = 0; this.flash = 0; this.flashes = 0; this.targetX = x - 80; this.hasHit = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(1.2);
    this.sprite = scene.add.image(x, y, 'ph_idle').setOrigin(0.42, 1).setDepth(y);
    this.cone = scene.add.graphics().setDepth(-38);
  }

  hit(dir, atk) {
    if (!this.alive || this.state === 'enter') return;
    this.hp -= atk.dmg; this.flash = 0.08;
    if (this.hp <= 0) { this.die(); return; }
    if (this.phase === 1 && this.hp <= this.maxHp / 2) { this.phase = 2; this.s.popText(this.x, this.y - 66, 'MORE FLASHES!'); this.s.cameras.main.shake(250, 0.006); }
    if (this.state === 'walk' || this.state === 'recover') { this.state = 'hurt'; this.t = 0; this.x += dir * 6; }
  }

  die() {
    this.alive = false; this.state = 'ko'; this.t = 0; this.cone.clear();
    this.s.addScore(2000); this.s.cameras.main.flash(300, 255, 255, 255); this.s.freeze = 140;
    this.s.popText(this.x, this.y - 66, 'SAY CHEESE!'); Sfx.pop();
  }

  inCone(p) {
    var dx = (p.x - this.x) * this.face;
    return dx > 0 && dx < 150 && Math.abs(p.y - this.y) < 22 + dx * 0.14;
  }

  drawCone(alpha) {
    var g = this.cone, f = this.face, x = this.x, y = this.y;
    g.clear(); if (alpha <= 0) return;
    g.fillStyle(0xffffff, alpha).fillTriangle(x, y, x + f * 150, y - 43, x + f * 150, y + 43);
    g.lineStyle(1, 0xff3030, Math.min(1, alpha * 3)).strokeTriangle(x, y, x + f * 150, y - 43, x + f * 150, y + 43);
  }

  update(dt) {
    var s = this.s, p = s.player, sp = this.phase === 2 ? 1.4 : 1;
    this.t += dt; this.clock += dt; this.flash = Math.max(0, this.flash - dt);
    var dx = p.x - this.x, dy = p.y - this.y, adx = Math.abs(dx), frame = 'idle';

    if (this.state === 'ko') {
      frame = 'ko'; this.sprite.setAlpha(1);
      if (this.t > 1.6 && !this.finished) { this.finished = true; s.bossDefeated(); }
    } else if (this.state === 'enter') {
      this.x -= 50 * dt; if (this.x <= this.targetX) { this.state = 'walk'; this.t = 0; }
    } else if (this.state === 'walk') {
      this.face = dx >= 0 ? 1 : -1;
      if (adx > 130) this.x += Math.sign(dx) * 34 * sp * dt; else if (adx < 70) this.x -= Math.sign(dx) * 30 * sp * dt;
      if (Math.abs(dy) > 6) this.y += Math.sign(dy) * 22 * sp * dt;
      this.cool -= dt;
      if (this.cool <= 0 && !p.dead) {
        if (adx < 62 && Math.random() < 0.7) { this.state = 'swingwind'; this.t = 0; this.hasHit = false; }
        else { this.state = 'aim'; this.t = 0; this.flashes = 0; }
      }
    } else if (this.state === 'aim') {
      frame = 'aim'; this.face = dx >= 0 ? 1 : -1;                    // tracks you until the last moment
      var T = (this.flashes ? 0.45 : 0.9) / sp;
      if (this.t > T * 0.7) this.face = this.face;                    // (locks aim late)
      this.drawCone(0.08 + 0.22 * Math.abs(Math.sin(this.t * 18)) * (this.t / T));
      if (this.t >= T) { this.state = 'flash'; this.t = 0; this.drawCone(0); s.cameras.main.flash(140, 255, 255, 255); Sfx.pop(); if (this.inCone(p) && !p.dead) p.hurt(this.face, 10); }
    } else if (this.state === 'flash') {
      frame = 'flash';
      if (this.t > 0.16) {
        this.flashes++;
        if (this.phase === 2 && this.flashes < 2) { this.state = 'aim'; this.t = 0; } else { this.state = 'recover'; this.t = 0; }
      }
    } else if (this.state === 'swingwind') {
      frame = 'swing'; this.face = dx >= 0 ? 1 : -1;
      if (this.t > 0.45 / sp && !this.hasHit) {
        this.hasHit = true; Sfx.swing();
        if ((p.x - this.x) * this.face > -8 && (p.x - this.x) * this.face < 58 && Math.abs(dy) < 15 && p.z < 24 && !p.dead) p.hurt(this.face, 9);
      }
      if (this.t > 0.7 / sp) { this.state = 'recover'; this.t = 0; }
    } else if (this.state === 'hurt') {
      frame = 'hurt'; if (this.t > 0.25) { this.state = 'walk'; this.t = 0; this.cool = 0.5; }
    } else if (this.state === 'recover') {
      if (this.t > (this.phase === 2 ? 0.5 : 0.8)) { this.state = 'walk'; this.t = 0; this.cool = (this.phase === 2 ? 0.6 : 1.1) + Math.random() * 0.5; }
    }
    if (this.state !== 'aim') this.cone.clear();

    if (this.state !== 'enter') this.x = Phaser.Math.Clamp(this.x, s.locked ? s.lockX + 30 : 0, s.locked ? s.lockX + G.W - 30 : s.worldW);
    this.y = Phaser.Math.Clamp(this.y, G.LANE_TOP + 4, G.LANE_BOT);
    this.sprite.setTexture('ph_' + frame).setFlipX(this.face < 0).setPosition(Math.round(this.x), Math.round(this.y)).setDepth(this.y);
    if (this.flash > 0) this.sprite.setTintFill(0xffffff); else this.sprite.clearTint();
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y));
  }
}
