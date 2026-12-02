// Training snowman: soaks up hits so we can test attacks, hit-stop and feedback. Respawns after a while.
var HIT_WORDS = ['POW!', 'BAM!', 'WHAM!', 'BONK!', 'HO HO!', 'OOF!'];

class Dummy {
  constructor(scene, x, y) {
    this.s = scene; this.x = x; this.y = y; this.z = 0; this.homeX = x;
    this.maxHp = 6; this.hp = this.maxHp; this.alive = true;
    this.vx = 0; this.wobble = 0; this.flash = 0; this.respawn = 0; this.clock = 0;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40);
    this.sprite = scene.add.image(x, y, 'snowman').setOrigin(0.5, 1).setDepth(y);
  }

  hit(dir, atk) {
    this.hp -= atk.dmg; this.vx = dir * atk.kb; this.wobble = 1; this.flash = 0.07;
    if (this.hp <= 0) this.die();
  }

  die() {
    this.alive = false; this.respawn = 3;
    this.sprite.setVisible(false); this.shadow.setVisible(false);
    this.s.burst(this.x, this.y - 16, 22, ['#ffffff', '#dfe8f4', '#e8323a', '#ff8a1e']);
    Sfx.pop();
  }

  update(dt) {
    if (!this.alive) {
      this.respawn -= dt;
      if (this.respawn <= 0 && Math.abs(this.s.player.x - this.homeX) > 60) {
        this.alive = true; this.hp = this.maxHp; this.x = this.homeX; this.vx = 0;
        this.sprite.setVisible(true); this.shadow.setVisible(true);
      }
      return;
    }
    this.clock += dt;
    this.x += this.vx * dt; this.vx *= Math.pow(0.04, dt);
    this.wobble = Math.max(0, this.wobble - dt * 2);
    this.flash = Math.max(0, this.flash - dt);
    var sp = this.sprite;
    sp.setPosition(Math.round(this.x), Math.round(this.y));
    sp.setAngle(Math.sin(this.clock * 28) * this.wobble * 12);
    if (this.flash > 0) sp.setTintFill(0xffffff); else sp.clearTint();
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y));
  }
}
