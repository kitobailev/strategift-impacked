// Belt-scroller player: x = along the street, y = depth lane, z = height off the ground (jumps).
var SPEED_X = 80, SPEED_Y = 46, JUMP_V = 175, GRAVITY = 580;
var SPECIAL_COST = 6;
var NO_INPUT = { mx: 0, my: 0, jumpPressed: false, attackPressed: false, throwPressed: false };

var ATTACKS = [
  null,
  { dur: 0.30, start: 0.05, end: 0.17, dmg: 1, reach: 26, frame: 'punch', kb: 22 },
  { dur: 0.32, start: 0.06, end: 0.18, dmg: 1, reach: 26, frame: 'upper', kb: 28 },
  { dur: 0.46, start: 0.10, end: 0.24, dmg: 2, reach: 32, frame: 'kick',  kb: 150, big: true }
];

class Player {
  constructor(scene, x, y) {
    this.s = scene;
    this.x = x; this.y = y; this.z = 0; this.vz = 0; this.prevX = x;
    this.face = 1; this.state = 'idle'; this.t = 0; this.clock = 0; this.lastA = -9; this.lastJ = -9;
    this.step = 0; this.buffered = false; this.hitSet = new Set();
    this.hp = 100; this.maxHp = 100; this.hurtT = 0; this.vx = 0; this.invuln = 0;
    this.tex = 'hero_' + State.char().id + '_';
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40);
    this.sprite = scene.add.image(x, y, this.tex + 'idle0').setOrigin(0.4, 1);
    this.weapon = null; this.wuses = 0; this.atk = null; this.fired = false; this.speedMul = 1; this.blasted = false;
    this.wsprite = scene.add.image(x, y, 'w_sheet').setVisible(false);
  }

  equip(id, uses) {
    this.weapon = WEAPONS[id]; this.weaponId = id; this.wuses = uses || this.weapon.uses;
    this.wsprite.setTexture(this.weapon.tex).setOrigin(0.12, 0.5).setVisible(true);
    Sfx.pickup();
    if (!State.hintedThrow) { State.hintedThrow = true; this.s.popText(this.x, this.y - 70, this.s.controls.touch ? 'BLUE BUTTON TO THROW IT!' : 'PRESS V TO THROW IT!'); }
  }

  // hurl the weapon down the lane; it flies, hits the first thing it meets, and drops to be picked up again
  throwWeapon() {
    var id = this.weaponId, left = this.wuses - 1;
    this.weapon = null; this.wsprite.setVisible(false); this.atk = null;
    this.s.shots.push(new ThrownWeapon(this.s, this.x + this.face * 14, this.y, this.z + 20, this.face, id, left));
    this.setState('throw'); Sfx.swing();
  }

  breakWeapon() {
    this.s.popText(this.x, this.y - 54, this.weapon.name + ' BROKE!');
    this.s.burst(this.x + this.face * 14, this.y - 20, 12, ['#f4f4f4', '#9aa0b0', '#e8323a']);
    this.weapon = null; this.wsprite.setVisible(false);
  }

  startWeaponAttack() {
    var w = this.weapon;
    this.atk = { dur: w.dur, start: w.start, end: w.end, dmg: w.dmg, reach: w.reach, kb: w.kb, frame: 'punch', big: w.dmg > 1, fx: w.fx, type: w.type };
    this.step = 0; this.buffered = false; this.hitSet.clear(); this.fired = false; this.blasted = false;
    this.wuses--; this.setState('attack'); Sfx.swing();
  }

  get dead() { return this.state === 'ko'; }

  setState(s) { this.state = s; this.t = 0; }

  startAttack(step) {
    if (this.weapon) { this.startWeaponAttack(); return; }
    this.atk = null; this.step = step; this.buffered = false; this.hitSet.clear();
    this.setState('attack'); Sfx.swing();
  }

  // SPIN: attack + jump together. Hits everything around you, but costs a little health (the classic arcade trade-off).
  startSpecial() {
    this.hp = Math.max(1, this.hp - SPECIAL_COST); this.z = 0; this.vz = 0;
    this.hitSet.clear(); this.atk = null; this.setState('special'); this.invuln = Math.max(this.invuln, 0.5);
    this.lastA = this.lastJ = -9; Sfx.pop(); this.s.popText(this.x, this.y - 60, 'SPIN!');
    if (!State.hintedSpin) State.hintedSpin = true;
  }

  startJumpKick() { this.hitSet.clear(); this.setState('jkick'); Sfx.swing(); }

  hurt(dir, dmg) {
    if (this.invuln > 0 || this.dead) return;
    this.hp = Math.max(0, this.hp - (dmg || 5));
    Sfx.hit(); this.s.cameras.main.shake(90, 0.004);
    this.vx = dir * 80; this.invuln = 1.1; this.hurtT = 0.32;
    if (this.hp <= 0) { this.setState('ko'); this.vz = Math.max(this.vz, 90); this.z = Math.max(this.z, 0.01); this.vx = dir * 120; return; }
    this.setState('hurt');
    if (this.z > 0) this.vz = Math.max(this.vz, 50);
  }

  update(dt, inp) {
    var s = this.s;
    if (s.inputLocked) inp = NO_INPUT;
    this.t += dt; this.clock += dt; this.prevX = this.x;
    if (this.invuln > 0) this.invuln -= dt;
    var air = this.z > 0 || this.vz > 0;
    var free = this.state === 'idle' || this.state === 'walk' || this.state === 'jump' || this.state === 'jkick';

    if (this.state === 'ko') {
      this.x += this.vx * dt; this.vx *= Math.pow(0.05, dt);
    } else if (this.state === 'hurt') {
      this.x += this.vx * dt; this.vx *= Math.pow(0.05, dt);
      this.hurtT -= dt;
      if (this.hurtT <= 0 && !air) this.setState('idle');
    }

    if (free) {
      this.x += inp.mx * SPEED_X * this.speedMul * dt;
      this.y += inp.my * SPEED_Y * this.speedMul * dt;
      if (inp.mx !== 0 && this.state !== 'jkick') this.face = inp.mx > 0 ? 1 : -1;
      if (this.state === 'idle' || this.state === 'walk') this.state = (inp.mx || inp.my) ? 'walk' : 'idle';
    }

    if (inp.attackPressed) this.lastA = this.clock;
    if (inp.jumpPressed) this.lastJ = this.clock;
    if (this.clock - this.lastA < 0.15 && this.clock - this.lastJ < 0.15 && this.hp > SPECIAL_COST &&
        (free || (this.state === 'attack' && this.t < 0.15)) && (this.state !== 'jump' || this.t < 0.15) && this.state !== 'jkick') {
      this.startSpecial(); inp = NO_INPUT; air = false; free = false;
    }
    if (this.state === 'special') {
      if (this.t > 0.08 && this.t < 0.4) {
        var me = this;
        s.foes.forEach(function (d) {
          if (!d.alive || me.hitSet.has(d) || Math.abs(d.x - me.x) > 44 + (d.rw || 0) || Math.abs(d.y - me.y) > 16) return;
          me.hitSet.add(d); var f0 = me.face; me.face = d.x >= me.x ? 1 : -1;
          s.hitFoe(me, d, { dmg: 2, kb: 150, reach: 0, big: true }); me.face = f0;
        });
      }
      if (this.t > 0.48) this.setState('idle');
    }

    if (inp.jumpPressed && !air && (this.state === 'idle' || this.state === 'walk')) {
      this.vz = JUMP_V; this.z = 0.01; this.setState('jump'); Sfx.jump(); air = true;
    }

    if (inp.throwPressed && this.weapon && free && this.state !== 'jkick') this.throwWeapon();
    else if (this.state === 'throw' && this.t > 0.2) this.setState('idle');

    if (inp.attackPressed && this.state !== 'throw') {
      if (this.state === 'idle' || this.state === 'walk') this.startAttack(1);
      else if (this.state === 'jump') this.startJumpKick();
      else if (this.state === 'attack') this.buffered = true;
    }

    if (this.state === 'attack') {
      var a = this.atk || ATTACKS[this.step];
      if (a.type === 'beam') {
        if (!this.fired && this.t >= a.start) { this.fired = true; s.fireBeam(this, this.weapon); }
      } else if (this.t >= a.start && this.t <= a.end) {
        if (a.fx === 'blast' && !this.blasted) { this.blasted = true; s.blast(this); }
        s.resolveHit(this, a);
      }
      if (this.t >= a.dur) {
        if (this.weapon && this.wuses <= 0) this.breakWeapon();
        if (this.buffered && this.weapon) this.startWeaponAttack();
        else if (this.buffered && !this.atk && this.step < 3) this.startAttack(this.step + 1);
        else this.setState('idle');
      }
    } else if (this.state === 'jkick' && this.t > 0.05) {
      s.resolveHit(this, { dmg: 1, reach: 28, kb: 100, big: false });
    }

    if (air) {
      this.z += this.vz * dt; this.vz -= GRAVITY * dt;
      if (this.z <= 0) {
        this.z = 0; this.vz = 0;
        if (this.state !== 'ko') { Sfx.land(); s.dust(this.x, this.y); }
        if (this.state !== 'hurt' && this.state !== 'ko') this.setState('idle');
      }
    }

    // bounds: lanes, camera window (locked during fights), world ends
    var lo = s.area ? s.area.x0 + 14 : (s.locked ? s.lockX + 14 : s.cameras.main.scrollX + 14);
    var hi = s.area ? s.area.x1 - 14 : (s.locked ? s.lockX + G.W - 14 : s.worldW - 14);
    this.y = Phaser.Math.Clamp(this.y, G.LANE_TOP, G.LANE_BOT);
    this.x = Phaser.Math.Clamp(this.x, lo, hi);
    s.collide(this, this.prevX);                        // boxes + door-blockers
    this.x = Phaser.Math.Clamp(this.x, lo, hi);

    this.draw();
  }

  frameKey() {
    var t = this.tex;
    switch (this.state) {
      case 'walk':   return t + 'walk' + [0, 1, 2, 1][Math.floor(this.clock * 10) % 4];
      case 'jump':   return t + 'jump';
      case 'jkick':  return t + 'jkick';
      case 'special': return t + 'kick';
      case 'throw':  return t + 'punch';
      case 'attack': return t + (this.atk || ATTACKS[this.step]).frame;
      case 'hurt': case 'ko': return t + 'hurt';
      default:       return t + 'idle' + (Math.floor(this.clock * 2) % 2);
    }
  }

  draw() {
    var sp = this.sprite;
    sp.setTexture(this.frameKey());
    sp.setFlipX(this.state === 'special' ? Math.floor(this.t * 16) % 2 === 0 : this.face < 0);    // spinning
    sp.setPosition(Math.round(this.x), Math.round(this.y - this.z));
    sp.setDepth(this.y);
    sp.setAngle(this.state === 'ko' && this.z <= 0 ? -90 * this.face : 0);     // lies flat when KO'd
    sp.setAlpha(this.invuln > 0 && this.state !== 'ko' && Math.floor(this.clock * 20) % 2 === 0 ? 0.35 : 1);
    var sc = Math.max(0.5, 1 - this.z / 140);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y)).setScale(sc);
    this.drawWeapon();
  }

  // weapon in hand: held low when idle, swung in an arc when attacking
  drawWeapon() {
    var ws = this.wsprite;
    if (!this.weapon || this.state === 'ko') { ws.setVisible(false); return; }
    var f = this.face, ang = -20, ox = 11, oy = -17, beam = this.weapon.type === 'beam';
    if (this.state === 'attack' && this.atk) {
      var a = this.atk;
      if (beam) { ang = 0; ox = 15; oy = -22; }
      else if (this.t < a.start) { ang = -115; ox = 8; oy = -26; }
      else { var k = Math.min(1, (this.t - a.start) / Math.max(0.08, a.end - a.start + 0.06)); ang = -115 + 165 * k; ox = 14; oy = -22; }
    } else if (this.state === 'jkick' || this.state === 'jump') { ang = -60; oy = -26; }
    ws.setVisible(true).setFlipX(f < 0).setAngle(ang * f)
      .setPosition(Math.round(this.x + f * ox), Math.round(this.y - this.z + oy)).setDepth(this.y + 0.2)
      .setAlpha(this.invuln > 0 && Math.floor(this.clock * 20) % 2 === 0 ? 0.35 : 1);
  }
}
