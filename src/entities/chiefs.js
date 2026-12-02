// The two "chief" bosses: the Chief Scientist (Research) and the Chief Consultant (Health).
// Big versions of their staff, with armour (they only stagger every third hit), a melee swipe when you're close, and a
// ranged attack along the lanes that you jump: question marks from the scientist, red pens from the consultant.
// On defeat they call s.bossDefeated(), which hands over to the level's def.onBossDown.
function makeChiefTextures(scene) {
  if (scene.textures.exists('qmark')) return;
  Px.canvas(scene, 'qmark', 12, 16, function (ctx) {
    ctx.fillStyle = '#1a1020'; ctx.fillRect(1, 0, 10, 16);
    ctx.fillStyle = '#ffe24a';
    ctx.fillRect(3, 2, 6, 2); ctx.fillRect(7, 4, 2, 3); ctx.fillRect(5, 7, 3, 2); ctx.fillRect(5, 9, 2, 2); ctx.fillRect(5, 12, 2, 2);
  });
  Px.canvas(scene, 'redpen', 22, 8, function (ctx) {
    ctx.fillStyle = '#1a1020'; ctx.fillRect(0, 1, 22, 6);
    ctx.fillStyle = '#d8282f'; ctx.fillRect(1, 2, 16, 4);
    ctx.fillStyle = '#8f1724'; ctx.fillRect(1, 5, 16, 1);
    ctx.fillStyle = '#f4ead0'; ctx.fillRect(17, 2, 3, 4);
    ctx.fillStyle = '#d8282f'; ctx.fillRect(20, 3, 2, 2);
  });
}

class ChiefBoss extends DeliveryMan {
  constructor(s, x, y, o) {
    super(s, x, y, Object.assign({ hp: 18, score: 2000, alertChar: '!', windT: 0.5, dmg: 10 }, o));
    makeChiefTextures(s);
    this.isBoss = true; this.maxHp = this.hp; this.name = o.name; this.shotTex = o.shotTex; this.shotCols = o.shotCols;
    this.lines = o.lines || []; this.hits = 0; this.finished = false; this.ranged = false; this.said = 0;
    this.sprite.setScale(1.3);
  }

  // armour: only every third hit staggers them, so you can't just stun-lock a chief
  hit(dir, atk) {
    if (!this.alive) return;
    this.hits++;
    if (this.hp - atk.dmg > 0 && this.hits % 3 !== 0) {
      this.hp -= atk.dmg; this.flash = 0.07; this.x += dir * 4;
      if (this.hits % 4 === 0 && this.lines.length) this.s.popText(this.x, this.y - 74, this.lines[this.said++ % this.lines.length]);
      return;
    }
    super.hit(dir, atk);
  }

  die(dir) {
    super.die(dir);
    this.s.popText(this.x, this.y - 74, this.o_defeat || 'FINE!');
  }

  move(dt, dx, dy) {
    var ax = Math.abs(dx), sp = this.hp < this.maxHp / 2 ? 1.25 : 1;
    if (ax > 120) { this.x += Math.sign(dx) * 42 * sp * dt; this.moving = true; }
    else if (ax > 30 && Math.random() < 0.5) { this.x += Math.sign(dx) * 30 * sp * dt; this.moving = true; }
    if (Math.abs(dy) > 4) { this.y += Math.sign(dy) * 28 * sp * dt; this.moving = true; }
    if (this.s.locked) this.x = Phaser.Math.Clamp(this.x, this.s.lockX + 24, this.s.lockX + G.W - 24);
  }

  inRange(dx, dy) {
    var ax = Math.abs(dx);
    this.ranged = ax > 80 && ax < 230 && Math.abs(dy) < 14;
    return (ax < 40 && Math.abs(dy) < 12) || this.ranged;
  }

  doSwing(p) {
    if (!this.ranged) { super.doSwing(p); return; }
    var s = this.s, n = this.hp < this.maxHp / 2 ? 3 : 2;          // phase 2: a wider spread
    for (var k = 0; k < n; k++) {
      var lane = Phaser.Math.Clamp(p.y + (k - (n - 1) / 2) * 18, G.LANE_TOP, G.LANE_BOT);
      s.shots.push(new Bauble(s, this.x + this.face * 30, lane, this.face * 115, this.shotTex, 8, this.shotCols));
    }
    Sfx.swing();
  }

  update(dt) {
    super.update(dt);
    if (!this.alive && !this.finished && this.t > 1.4) { this.finished = true; this.s.bossDefeated(); }
  }
}

function makeChiefScientist(s, x, y, enc) {
  var b = new ChiefBoss(s, x, y, { enc: enc, tex: 'ss_', name: 'CHIEF SCIENTIST', shotTex: 'qmark', shotCols: ['#ffe24a', '#ffffff'],
    taunt: 'IS THAT STATISTICALLY SIGNIFICANT?', alertChar: '?',
    lines: ['SAMPLE SIZE?', 'HAVE YOU CONTROLLED FOR THAT?', 'CORRELATION, NOT CAUSATION!', 'NEEDS FURTHER RESEARCH!'] });
  b.o_defeat = 'FINE. TO THE ETHICS COMMITTEE!';
  s.boss = b; return b;
}

function makeChiefConsultant(s, x, y, enc) {
  var b = new ChiefBoss(s, x, y, { enc: enc, tex: 'co_', name: 'CHIEF CONSULTANT', shotTex: 'redpen', shotCols: ['#d8282f', '#ffffff'],
    taunt: 'JUST ONE MORE REWRITE!', alertChar: '~',
    lines: ['LET\'S WORDSMITH THAT', 'CAN WE BE MORE BOLD?', 'I\'D REFRAME THE WHY', 'PARKING THAT FOR NOW'] });
  b.o_defeat = 'FINE. IT\'S FINAL. PROBABLY.';
  s.boss = b; return b;
}
