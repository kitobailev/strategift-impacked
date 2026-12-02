// Boss: the rogue Christmas tree that won't fit in any car.
// Attacks: branch SWEEP (stay out of its reach), rolling BAUBLES (jump them), and in phase 2 a needle-shaking SLAM.
// A projectile that slides along the ground in a lane: jump it! (baubles, pop-ups, slides...)
class Bauble {
  constructor(scene, x, y, vx, tex, dmg, cols) {
    this.s = scene; this.x = x; this.y = y; this.vx = vx; this.t = 0; this.removed = false;
    this.dmg = dmg || 7; this.cols = cols || ['#e8323a', '#f2c230']; this.spin = !tex || tex === 'bauble';
    this.sprite = scene.add.image(x, y - 5, tex || 'bauble').setDepth(y);
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.4);
  }
  update(dt) {
    var p = this.s.player; this.t += dt;
    this.x += this.vx * dt;
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y - 5 - (this.spin ? 0 : Math.abs(Math.sin(this.t * 10)) * 2)));
    if (this.spin) this.sprite.setAngle(this.t * 500 * Math.sign(this.vx)); else this.sprite.setFlipX(this.vx < 0);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y));
    if (!p.dead && Math.abs(p.x - this.x) < 9 && Math.abs(p.y - this.y) < 9 && p.z < 9) {      // jump it!
      p.hurt(Math.sign(this.vx), this.dmg); this.kill(true);
    } else if (this.t > 5 || this.x < this.s.lockX - 20 || this.x > this.s.lockX + G.W + 20) this.kill(false);
  }
  kill(burst) {
    if (burst) this.s.burst(this.x, this.y - 6, 8, this.cols);
    this.removed = true; this.sprite.destroy(); this.shadow.destroy();
  }
}

class RogueTree {
  constructor(scene, x, y, opt) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.alive = true; this.rw = 16; this.removed = false;
    this.enc = (opt && opt.enc) || null; this.isBoss = true; this.name = 'ROGUE TREE';
    this.maxHp = 22; this.hp = this.maxHp; this.phase = 1; this.face = -1;
    this.state = 'enter'; this.t = 0; this.cool = 1; this.clock = 0; this.flash = 0; this.armA = 0; this.vz = 0; this.thrown = 0;
    this.targetX = x - 90;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(2.6, 1.6);
    this.body = scene.add.image(x, y, 'tree').setOrigin(0.5, 1).setDepth(y);
    this.arm = scene.add.image(x, y - 40, 'treearm').setOrigin(0.05, 0.5).setDepth(y + 0.1);
    this.arm2 = scene.add.image(x, y - 40, 'treearm').setOrigin(0.05, 0.5).setDepth(y - 0.1);
  }

  hit(dir, atk) {
    if (!this.alive || this.state === 'enter') return;
    this.hp -= atk.dmg; this.flash = 0.08;
    if (this.state === 'stun') this.t = Math.max(this.t, 0.15);
    if (this.hp <= 0) { this.die(); return; }
    if (this.phase === 1 && this.hp <= this.maxHp / 2) {
      this.phase = 2; this.s.popText(this.x, this.y - 96, 'NEEDLES EVERYWHERE!');
      this.s.cameras.main.shake(300, 0.008); Sfx.pop();
    }
  }

  die() {
    this.alive = false; this.state = 'dead'; this.t = 0;
    this.s.addScore(2000); this.s.burst(this.x, this.y - 40, 50, ['#e8323a', '#f2c230', '#4a8ae8', '#1f7a3f', '#ffffff']);
    Sfx.pop(); this.s.cameras.main.shake(400, 0.01); this.s.freeze = 160;
    this.s.popText(this.x, this.y - 100, 'TOO BIG FOR THE CAR!');
  }

  setArm(deg) { this.armA = deg; }

  update(dt) {
    var s = this.s, p = s.player, sp = this.phase === 2 ? 1.5 : 1;
    this.t += dt; this.clock += dt; this.flash = Math.max(0, this.flash - dt);
    var dx = p.x - this.x, dy = p.y - this.y, bob = 0, tilt = 0;

    if (this.state === 'dead') {
      var k = Math.min(1, this.t / 0.7);
      this.body.setAngle(this.face * -90 * k * k);
      this.draw(0, this.body.angle); this.armA = 20;
      this.arm.setAlpha(1 - k); this.arm2.setAlpha(1 - k);
      if (this.t > 1.8 && !this.finished) { this.finished = true; s.bossDefeated(); }
      return;
    }

    if (this.state === 'enter') {
      this.x -= 40 * dt; bob = Math.abs(Math.sin(this.clock * 8)) * 3;
      if (this.x <= this.targetX) { this.state = 'chase'; this.t = 0; }
    } else if (this.state === 'chase') {
      this.face = dx >= 0 ? 1 : -1;
      var gap = 46; bob = Math.abs(Math.sin(this.clock * 8)) * 3;
      if (Math.abs(dx) > gap) this.x += Math.sign(dx) * 26 * sp * dt;
      if (Math.abs(dy) > 5) this.y += Math.sign(dy) * 20 * sp * dt;
      this.cool -= dt;
      if (this.cool <= 0 && !p.dead) {
        var r = Math.random();
        if (this.phase === 2 && r < 0.3) this.begin('crouch');
        else if (Math.abs(dx) < 80 && r < 0.75) this.begin('windup');
        else this.begin('throwwind');
      }
    } else if (this.state === 'windup') {                         // branch sweep telegraph
      this.face = dx >= 0 ? 1 : -1; this.setArm(-95 * Math.min(1, this.t / (0.7 / sp)));
      tilt = -this.face * 3;
      if (this.t >= 0.7 / sp) { this.state = 'sweep'; this.t = 0; this.hasHit = false; Sfx.swing(); }
    } else if (this.state === 'sweep') {
      var f = Math.min(1, this.t / 0.2); this.setArm(-95 + 130 * f);
      if (!this.hasHit && this.t > 0.06) {
        this.hasHit = true;
        if ((p.x - this.x) * this.face > -12 && (p.x - this.x) * this.face < 62 && Math.abs(p.y - this.y) < 17 && p.z < 24) p.hurt(this.face, 12);
      }
      if (this.t >= 0.22) this.begin('recover');
    } else if (this.state === 'throwwind') {
      this.face = dx >= 0 ? 1 : -1; this.setArm(-80 * Math.min(1, this.t / 0.5)); this.thrown = 0;
      if (this.t >= 0.5) { this.state = 'throw'; this.t = 0; }
    } else if (this.state === 'throw') {
      this.setArm(-80 + 90 * Math.min(1, this.t / 0.15));
      var total = this.phase === 2 ? 4 : 3;
      if (this.thrown < total && this.t >= 0.12 + this.thrown * 0.35 / sp) {
        var lane = Phaser.Math.Clamp(p.y + (this.thrown - 1) * 16, G.LANE_TOP, G.LANE_BOT);
        s.shots.push(new Bauble(s, this.x + this.face * 28, lane, this.face * 95 * sp)); Sfx.swing(); this.thrown++;
      }
      if (this.thrown >= total && this.t > 0.2 + total * 0.35 / sp) this.begin('recover');
    } else if (this.state === 'crouch') {                         // phase 2 slam
      this.setArm(30); this.body.scaleY = 0.88 + 0.12 * (1 - Math.min(1, this.t / 0.45));
      if (this.t >= 0.45) { this.state = 'air'; this.t = 0; this.vz = 230; this.z = 0.01; this.leapX = Phaser.Math.Clamp(p.x, s.lockX + 40, s.lockX + G.W - 40); this.leapY = p.y; this.body.scaleY = 1; }
    } else if (this.state === 'air') {
      this.z += this.vz * dt; this.vz -= 640 * dt;
      this.x += (this.leapX - this.x) * Math.min(1, dt * 4.5); this.y += (this.leapY - this.y) * Math.min(1, dt * 4.5);
      if (this.z <= 0) {
        this.z = 0; this.state = 'stun'; this.t = 0; Sfx.pop(); s.cameras.main.shake(260, 0.012);
        s.burst(this.x, this.y - 4, 30, ['#1f7a3f', '#2fa856', '#14502c']);
        if (Math.abs(p.x - this.x) < 50 && Math.abs(p.y - this.y) < 20 && p.z < 12) p.hurt(Math.sign(p.x - this.x) || 1, 12);
      }
    } else if (this.state === 'stun') {                           // exposed: free hits
      tilt = Math.sin(this.t * 30) * 2; this.setArm(40);
      if (this.t >= 1.0) this.begin('recover');
    } else if (this.state === 'recover') {
      this.setArm(this.armA * Math.max(0, 1 - this.t / 0.3));
      if (this.t >= (this.phase === 2 ? 0.45 : 0.8)) { this.state = 'chase'; this.t = 0; this.cool = (this.phase === 2 ? 0.7 : 1.2) + Math.random() * 0.6; this.setArm(0); }
    }

    if (this.state !== 'enter') this.x = Phaser.Math.Clamp(this.x, s.locked ? s.lockX + 40 : 0, s.locked ? s.lockX + G.W - 30 : s.worldW);
    this.y = Phaser.Math.Clamp(this.y, G.LANE_TOP + 4, G.LANE_BOT);
    this.draw(bob, tilt);
  }

  begin(state) { this.state = state; this.t = 0; }

  draw(bob, tilt) {
    var f = this.face, y = this.y - this.z - (bob || 0);
    this.body.setPosition(Math.round(this.x), Math.round(y)).setDepth(this.y).setFlipX(f < 0);
    if (this.state !== 'dead') this.body.setAngle(tilt || 0);
    if (this.flash > 0) this.body.setTintFill(0xffffff); else this.body.clearTint();
    var sx = this.x + f * 20, sy = y - 44;
    // arm art points right at angle 0; negative armA raises the tip. Mirror the sign when facing left.
    this.arm.setFlipX(f < 0).setPosition(Math.round(sx), Math.round(sy)).setAngle(this.armA * f).setDepth(this.y + 0.1);
    this.arm2.setFlipX(f > 0).setPosition(Math.round(this.x - f * 20), Math.round(sy + 6)).setAngle(-28 * f).setDepth(this.y - 0.1);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y));
  }
}
