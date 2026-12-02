// Weapon lying on the street: walk over it (hands free) to pick it up.
class WeaponPickup {
  constructor(scene, x, y, id, uses, delay) {
    this.s = scene; this.x = x; this.y = y; this.id = id; this.uses = uses || WEAPONS[id].uses; this.delay = delay || 0;
    this.t = Math.random() * 3; this.removed = false;
    var w = WEAPONS[id];
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.8);
    this.sprite = scene.add.image(x, y - 10, w.tex).setDepth(y).setAngle(-12);
    this.glint = scene.add.image(x, y - 14, 'spark').setDepth(y + 1).setScale(0.5);
    this.label = scene.add.text(x, y - 34, w.name, { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 })
      .setOrigin(0.5).setDepth(1700).setVisible(false);
  }

  update(dt) {
    var p = this.s.player, near = Math.abs(p.x - this.x) < 70 && Math.abs(p.y - this.y) < 40;
    this.t += dt; this.delay -= dt;
    var bob = Math.abs(Math.sin(this.t * 3.5)) * 4;
    this.sprite.y = Math.round(this.y - 10 - bob);
    this.glint.setPosition(Math.round(this.x + 8), Math.round(this.y - 18 - bob)).setAngle(this.t * 120).setAlpha(0.5 + 0.5 * Math.sin(this.t * 8));
    this.label.setVisible(near && !p.weapon).setPosition(Math.round(this.x), Math.round(this.y - 34 - bob));
    if (!p.dead && !p.weapon && this.delay <= 0 && Math.abs(p.x - this.x) < 20 && Math.abs(p.y - this.y) < 20) {
      p.equip(this.id, this.uses);
      this.s.popText(this.x, this.y - 40, WEAPONS[this.id].name + '!');
      this.s.burst(this.x, this.y - 10, 10, ['#ffe24a', '#ffffff']);
      this.remove();
    }
  }

  remove() { this.removed = true; this.sprite.destroy(); this.shadow.destroy(); this.glint.destroy(); this.label.destroy(); }
}

// A thrown weapon: spins down the lane, hits the first foe in its path for extra damage, then drops to the floor.
class ThrownWeapon {
  constructor(scene, x, y, z, dir, id, usesLeft) {
    this.s = scene; this.x = x; this.y = y; this.z = z; this.dir = dir; this.id = id; this.uses = usesLeft; this.dist = 0; this.removed = false;
    this.w = WEAPONS[id];
    this.sprite = scene.add.image(x, y - z, this.w.tex).setDepth(1500);
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.5);
  }

  update(dt) {
    var s = this.s, step = this.dir * 250 * dt, i;
    this.x += step; this.dist += Math.abs(step); this.z = Math.max(8, this.z - 16 * dt);
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setAngle(this.sprite.angle + this.dir * 900 * dt).setDepth(this.y + 1);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y));
    for (i = 0; i < s.foes.length; i++) {
      var f = s.foes[i];
      if (!f.alive) continue;
      if (Math.abs(f.x - this.x) < 10 + (f.rw || 0) && Math.abs(f.y - this.y) < 13 && Math.abs((f.z || 0) + 16 - this.z) < 30) {
        s.hitFoe({ face: this.dir, z: 0 }, f, { dmg: this.w.dmg + 1, kb: this.w.kb + 50, reach: 0, big: true });
        this.land(); return;
      }
    }
    if (this.dist > 210 || this.x < 10 || this.x > s.worldW - 10) this.land();
  }

  land() {
    var s = this.s;
    this.removed = true; this.sprite.destroy(); this.shadow.destroy();
    s.dust(this.x, this.y);
    if (this.uses > 0) s.pickups.push(new WeaponPickup(s, Math.round(this.x), Math.round(this.y), this.id, this.uses, 0.7));    // pick it up again
    else s.popText(this.x, this.y - 30, this.w.name + ' BROKE!');
  }
}
