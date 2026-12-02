// Generic level scene. Each level is a definition in LEVEL_DEFS (src/levels/): world width, a build() that lays out
// the street, and a list of encounters (screen-lock fights). This scene owns combat, effects, HUD and level flow.
var POPUP_TAUNTS = ['YOUR PASSWORD HAS EXPIRED!', 'HAVE YOU UPDATED YOUR PROFILE?', 'MANDATORY TRAINING IS OVERDUE!', 'SESSION TIMED OUT!', 'PLEASE COMPLETE THIS SURVEY!'];

class LevelScene extends Phaser.Scene {
  constructor() { super('Level'); }

  create() {
    var cam = this.cameras.main;
    this.def = LEVEL_DEFS[State.level().id] || LEVEL_DEFS._wip;
    State.saveRun();                               // checkpoint: CONTINUE on the title screen resumes from this level
    Sfx.music(LEVEL_MUSIC[State.levelIndex % LEVEL_MUSIC.length]);
    if (State.calm) cam.shake = function () { return cam; };      // reduce-motion option: no screen shake anywhere
    else if (Object.prototype.hasOwnProperty.call(cam, 'shake')) delete cam.shake;
    this.worldW = this.def.worldW;
    cam.setBounds(0, 0, this.worldW, G.H); cam.fadeIn(350);
    this.speed = State.speed();                    // 2 for Nick: everything runs twice as fast (movement, enemies, timers, tweens)
    this.time.timeScale = this.speed; this.tweens.timeScale = this.speed;
    this.completed = false; this.bossDone = false; this.skipArmed = 0; this.menuArmed = 0; this.card = null; this.cardQueue = [];
    // A Phaser scene object is REUSED when a level restarts (retry, next level), but everything it created has been destroyed.
    // Anything cached on `this` from a previous run must be cleared here, or it points at dead objects and freezes the game.
    this.panelTxt = null; this.prompt2 = null; this.overObjs = null; this._eggs = []; this.carFull = null; this._bub = {}; this._pops = []; this.regBudget = {}; this.gateHint = 0; this.waveSpawnedAt = 0;
    (this.def.cards || []).forEach(function (c) { c.shown = false; });
    this.backdrop = addBackdrop(this, { ground: this.def.ground, wall: this.def.wall });
    this.slowCount = 0;

    this.freeze = 0; this.clock = 0; this.leaving = false; this.inputLocked = false;
    this.locked = false; this.lockX = 0; this.enc = null; this.attacker = null; this.boss = null;
    this.over = null; this.overAt = 0; this.koTimer = 0;
    this.foes = []; this.boxes = []; this.pickups = []; this.shots = [];
    (this.def.encounters || []).forEach(function (e) { e.done = false; e.waveIdx = -1; });

    this.def.build(this);
    this.area = null; this.doorBusy = false; this.doorCool = 0;
    this.player = new Player(this, 60, 178);
    RoomKit.build(this);                           // side rooms + the doors that lead to them (def.doors)
    cam.startFollow(this.player.sprite, false, 0.12, 1, -50, 0);
    this.controls = new Controls(this);

    this.flakes = [];
    for (var i = 0; i < 60; i++) {
      var f = this.add.image(Math.random() * G.W, Math.random() * G.H, 'px').setScrollFactor(0).setDepth(900).setAlpha(0.6);
      f.vy = 14 + Math.random() * 24; f.ph = Math.random() * 6; f.setScale(Math.random() > 0.8 ? 1 : 0.5);
      this.flakes.push(f);
    }
    this.buildHud();
  }

  // ---- level building helpers (used by level defs) -------------------------------------------
  // obstacle you must jump (or walk round). opt: { tex, w, h } to use your own art / size.
  addBox(x, y, kind, ttl, opt) {
    var d = { s: ['box_s', 24, 15], t: ['box_t', 26, 24], c: ['cone', 12, 13] }[kind] || ['box_s', 24, 15];
    opt = opt || {};
    var b = { x: x, y: y, w: opt.w || d[1], h: opt.h || d[2], expire: ttl ? this.clock + ttl : 0 };
    b.sprite = this.add.image(x, y, opt.tex || d[0]).setOrigin(0.5, 1).setDepth(y);
    this.boxes.push(b);
  }

  // the little "sponsor card" style panel for carried items (top right)
  cardPanel(g, stack, title) {
    if (!this.panelTxt) this.panelTxt = this.add.text(168, 39, '', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', wordWrap: { width: 176 }, lineSpacing: 2 }).setScrollFactor(0).setDepth(2002);
    if (stack.length) {
      g.fillStyle(0x1a1020).fillRect(160, 30, 200, 38).fillStyle(0xf4ead0).fillRect(162, 32, 196, 34).fillStyle(0x2f9e5b).fillRect(162, 32, 196, 4);
      this.panelTxt.setText(title + (stack.length > 1 ? '  (+' + (stack.length - 1) + ')' : '') + '\n' + stack[0].n).setVisible(true);
    } else this.panelTxt.setVisible(false);
  }

  addPickup(x, y) { this.pickups.push(new Pickup(this, x, y)); }
  addWeapon(x, y, id) { this.pickups.push(new WeaponPickup(this, x, y, id)); }
  addScore(n) { State.score += n; }

  spawn(spec, encId) {
    var y = spec.y || Phaser.Math.Between(G.LANE_TOP + 6, G.LANE_BOT - 6), x = spec.x;
    if (x === undefined) x = spec.side === 'L' ? this.lockX - 18 : this.lockX + G.W + 18;
    var f;
    if (spec.make) f = spec.make(this, x, y, encId);                       // level-specific enemy
    else if (spec.type === 'boss') { f = new RogueTree(this, x, y, { enc: encId }); this.boss = f; }
    else if (spec.type === 'photographer') { f = new Photographer(this, x, y, { enc: encId }); this.boss = f; }
    else if (spec.type === 'cons')   f = new DeliveryMan(this, x, y, { enc: encId, tex: 'co_', hp: 3, alertChar: '~', score: 250, wander: true, taunt: spec.taunt === false ? null : "LET'S REWRITE THE VISION!" });
    else if (spec.type === 'reg')    f = new RiskRegister(this, x, y, { enc: encId, taunt: spec.taunt === false ? null : undefined });
    else if (spec.type === 'hr')     f = new DeliveryMan(this, x, y, { enc: encId, tex: 'pu_', hp: 3, alertChar: '!', score: 250, taunt: spec.taunt === false ? null : POPUP_TAUNTS[Math.floor(Math.random() * POPUP_TAUNTS.length)] });   // Pod: portal pop-ups
    else if (spec.type === 'filter') f = new DeliveryMan(this, x, y, { enc: encId, tex: 'sf_', hp: spec.hp || 3, alertChar: '!', score: 250, taunt: spec.taunt === false ? null : 'FLAGGED AS SPAM!' });
    else if (spec.type === 'sci')    f = new DeliveryMan(this, x, y, { enc: encId, tex: 'sc_', hp: 3, alertChar: '?', score: 200, taunt: spec.taunt === false ? null : 'CONFIDENCE INTERVAL?' });
    else if (spec.type === 'senior') f = new DeliveryMan(this, x, y, { enc: encId, tex: 'ss_', hp: 5, alertChar: '?', score: 350, taunt: 'WHERE\'S YOUR P-VALUE?' });
    else f = new DeliveryMan(this, x, y, { enc: encId, post: spec.type === 'blocker' });
    this.foes.push(f); return f;
  }

  // ---- collisions: boxes (jump them) and door-blockers ----------------------------------------
  collide(e, prevX) {
    this.boxes.forEach(function (b) {
      var hx = b.w / 2 + 5;
      if (Math.abs(e.y - b.y) < 9 && e.z < b.h - 3 && Math.abs(e.x - b.x) < hx) e.x = prevX < b.x ? b.x - hx : b.x + hx;
    });
    this.foes.forEach(function (f) {
      if (f.solid && Math.abs(e.y - f.y) < 10 && Math.abs(e.x - f.x) < 14 && e.z < 22) e.x = e.x < f.x ? f.x - 14 : f.x + 14;
    });
  }

  // ---- encounters ---------------------------------------------------------------------------
  lockCamera(at) {
    var cam = this.cameras.main;
    this.locked = true; cam.stopFollow();
    var lx = at !== undefined ? at : Math.round(cam.scrollX);
    // safety: anything already placed for this fight must be on screen, or the fight can't be finished
    var maxX = -1; this.foes.forEach(function (f) { if (f.alive && f.enc === (this.enc && this.enc.id) && f.x > maxX) maxX = f.x; }, this);
    if (maxX > lx + G.W - 36) lx = Math.min(this.worldW - G.W, Math.round(maxX - G.W + 36));
    this.lockX = lx;
    if (Math.abs(cam.scrollX - lx) > 1) this.tweens.add({ targets: cam, scrollX: lx, duration: 500, ease: 'Sine.easeInOut' });
  }

  unlockCamera() {
    this.locked = false;
    this.cameras.main.startFollow(this.player.sprite, false, 0.08, 1, -50, 0);
  }

  startEncounter(e) {
    this.enc = e; e.waveIdx = -1;
    this.lockCamera(e.lockAt);
    if (e.onStart) e.onStart(this);
    if (e.boss) {
      Sfx.music('boss');
      var t = this.add.text(G.W / 2, 90, e.name + '!', { fontFamily: G.FONT, fontSize: '16px', color: '#ff4a4a', stroke: '#1a1020', strokeThickness: 4 })
        .setOrigin(0.5).setScrollFactor(0).setDepth(2600);
      this.tweens.add({ targets: t, alpha: 0, delay: 1400, duration: 500, onComplete: function () { t.destroy(); } });
    }
    this.nextWave();
  }

  nextWave() {
    var e = this.enc; e.waveIdx++;
    var wave = e.waves[e.waveIdx], self = this;
    wave.forEach(function (spec, i) { self.time.delayedCall(i * 250, function () { self.spawn(spec, e.id); }); });
    this.waveSpawnedAt = this.clock;
  }

  updateEncounters() {
    var e = this.enc;
    if (!e) {
      var next = (this.def.encounters || []).find(function (q) { return !q.done && this.player.x >= q.x && (!q.cond || q.cond(this)); }, this);
      if (next) this.startEncounter(next);
      return;
    }
    if (this.clock - this.waveSpawnedAt < 0.9) return;
    var alive = this.foes.some(function (f) { return f.alive && f.enc === e.id; });
    if (alive) return;
    if (e.waveIdx + 1 < e.waves.length) { this.nextWave(); return; }
    if (e.boss) return;                       // boss level end is driven by bossDefeated()
    e.done = true; this.enc = null; this.unlockCamera();
    this.popText(this.player.x, this.player.y - 56, 'CLEAR!');
  }

  bossDefeated() {
    if (this.bossDone) return; this.bossDone = true;
    Sfx.music(LEVEL_MUSIC[State.levelIndex % LEVEL_MUSIC.length]);
    var e = this.enc; if (e) e.done = true; this.enc = null;
    var bc = this.def.bossClue;
    if (this.def.onBossDown) { this.unlockCamera(); this.def.onBossDown(this); return; }     // e.g. the boss is beaten, now finish the puzzle
    if (bc) {                                             // the boss drops the level's clue; collect it to finish
      this.unlockCamera();
      this.pickups.push(new ClueItem(this, Math.round(this.player.x + 40), 184, { tex: bc.tex, name: bc.name, onCollect: function (sc) { sc.time.delayedCall(900, function () { sc.completeLevel(); }); } }));
    } else this.completeLevel();
  }

  completeLevel() {
    if (this.completed) return; this.completed = true;
    Sfx.stopMusic(); Sfx.start();
    State.clues[State.level().id] = true;
    this.inputLocked = true;
    this.showOverlay(this.def.endLines ? this.def.endLines(this)
      : ['LEVEL CLEAR!', 'CLUE FOUND: ' + (this.def.clueName || '???'), '', { t: (LEVEL_STORY[State.level().id] || {}).fact || '', c: '#8ec8e8' }, '', 'SCORE ' + String(State.score).padStart(6, '0')],
      this.def.endLines ? this.nextLevel : this.showContents);
  }

  // the strategy so far: a contents page with each directorate's section ticked off (or still TBC)
  showContents() {
    (this.overObjs || []).forEach(function (o) { o.destroy(); });
    var rows = LEVELS.slice(0, -1).map(function (l, i) {
      var t = (i + 1) + ' ' + SECTION_TITLES[l.id] + ' ', st = State.clues[l.id] ? ' DONE' : ' TBC';
      while (t.length + st.length < 30) t += '.';
      return { t: t + st, c: State.clues[l.id] ? '#7dff7a' : '#8a8fb0' };
    });
    var left = State.clueTotal() - State.clueCount();
    this.showOverlay(['THE STRATEGY', 'CONTENTS', ''].concat(rows, ['', { t: left ? left + (left === 1 ? ' SECTION' : ' SECTIONS') + ' TO GO' : 'ALL IN. TIME TO MEET THE EXEC.', c: '#ffe24a' }]), this.nextLevel);
  }

  nextLevel() {
    if (this.leaving) return; this.leaving = true;
    State.levelIndex++;
    var cam = this.cameras.main; cam.fadeOut(350, 0, 0, 0);
    cam.once('camerafadeoutcomplete', function () {
      if (State.levelIndex >= LEVELS.length) { State.levelIndex = 0; State.clearRun(); this.scene.start('Title'); } else this.scene.restart();
    }, this);
  }

  retry() {
    if (this.leaving) return; this.leaving = true;
    var cam = this.cameras.main; cam.fadeOut(300, 0, 0, 0);
    cam.once('camerafadeoutcomplete', function () { State.score = Math.max(0, State.score - 500); this.scene.restart(); }, this);
  }

  // lines: the first is the big headline; '' is a gap; a line may be { t, c } for a coloured, word-wrapped paragraph
  showOverlay(lines, action) {
    var self = this, items = [];
    var objs = this.overObjs = [];
    objs.push(this.add.rectangle(0, 0, G.W, G.H, 0x0a0e2a, 0.88).setOrigin(0).setScrollFactor(0).setDepth(3500));
    lines.forEach(function (ln, i) {
      if (ln === '' || (ln && ln.t === '')) { items.push(8); return; }
      var big = i === 0, txt = typeof ln === 'string' ? ln : ln.t, col = typeof ln === 'string' ? (big ? '#ffe24a' : '#ffffff') : ln.c;
      items.push(self.add.text(G.W / 2, 0, txt, { fontFamily: G.FONT, fontSize: big ? '24px' : '8px', color: col, stroke: '#1a1020', strokeThickness: big ? 5 : 2,
        align: 'center', wordWrap: { width: 340 }, lineSpacing: 4 }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(3501));
      objs.push(items[items.length - 1]);
    });
    var gap = function (it) { return typeof it === 'number' ? it : it.height + 6; };
    var total = items.reduce(function (a, it) { return a + gap(it); }, 0), y = Math.max(8, Math.round((186 - total) / 2));
    items.forEach(function (it) { if (typeof it !== 'number') it.setY(y); y += gap(it); });
    this.prompt2 = this.add.text(G.W / 2, 196, this.controls.touch ? 'TAP ATTACK TO CONTINUE' : 'PRESS ATTACK TO CONTINUE', { fontFamily: G.FONT, fontSize: '8px', color: '#c8d0ff' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(3501);
    objs.push(this.prompt2);
    this.over = action; this.overAt = this.clock + 1.2;
  }

  // ---- combat -------------------------------------------------------------------------------
  resolveHit(p, atk) {
    for (var i = 0; i < this.foes.length; i++) {
      var d = this.foes[i];
      if (!d.alive || p.hitSet.has(d)) continue;
      var rw = d.rw || 0, dx = (d.x - p.x) * p.face;
      if (dx > -6 - rw && dx < atk.reach + 10 + rw && Math.abs(d.y - p.y) < 13 && Math.abs(p.z - (d.z || 0)) < 28) {
        p.hitSet.add(d); this.hitFoe(p, d, atk);
      }
    }
  }

  // shared hit feedback: damage, score, hit-stop, shake, spark, word
  hitFoe(p, d, atk) {
    var rw = d.rw || 0;
    if (d.isImmune && d.isImmune()) {                      // e.g. a dashboard that hasn't loaded yet: clang, no damage
      d.hit(p.face, atk); this.spark(d.x - p.face * 4, d.y - 24); Sfx.nope(); return;
    }
    d.hit(p.face, atk);
    this.addScore(atk.big ? 300 : 100);
    this.freeze = atk.big ? 110 : 60;
    this.cameras.main.shake(atk.big ? 140 : 70, atk.big ? 0.006 : 0.003);
    var hx = d.x - p.face * 4 - p.face * rw * 0.5, hy = d.y - 20 - (p.z || 0) * 0.3;
    this.spark(hx, hy);
    this.popText(hx, hy - 8, atk.big ? 'SMASH!' : HIT_WORDS[Math.floor(Math.random() * HIT_WORDS.length)]);
    Sfx.hit();
  }

  // laser pointer: an instant red line down the player's lane that hits the first thing in front
  fireBeam(p, w) {
    var dir = p.face, ox = p.x + dir * 16, oy = p.y - p.z - 22, best = null, bd = 190, i;
    for (i = 0; i < this.foes.length; i++) {
      var f = this.foes[i], d = (f.x - p.x) * dir;
      if (f.alive && d > 0 && d < bd && Math.abs(f.y - p.y) < 12 + (f.rw || 0) * 0.3) { best = f; bd = d; }
    }
    var len = best ? Math.max(8, bd - 4) : 190;
    var beam = this.add.image(ox, oy, 'px').setOrigin(dir > 0 ? 0 : 1, 0.5).setDisplaySize(len, 2).setTint(0xff3030).setDepth(1500);
    var glow = this.add.image(ox, oy, 'px').setOrigin(dir > 0 ? 0 : 1, 0.5).setDisplaySize(len, 5).setTint(0xff9090).setAlpha(0.45).setDepth(1499);
    this.tweens.add({ targets: [beam, glow], alpha: 0, duration: 150, onComplete: function () { beam.destroy(); glow.destroy(); } });
    Sfx.swing();
    if (best) this.hitFoe(p, best, { dmg: w.dmg, kb: w.kb, reach: 0, big: false });
  }

  // megaphone: expanding sound rings
  blast(p) {
    var dir = p.face;
    for (var i = 0; i < 3; i++) {
      var r = this.add.image(p.x + dir * (22 + i * 8), p.y - p.z - 22, 'ring').setDepth(1500).setAlpha(0.8 - i * 0.2).setScale(0.4 + i * 0.1);
      this.tweens.add({ targets: r, scale: 1.6 + i * 0.3, alpha: 0, x: r.x + dir * 24, duration: 260, delay: i * 50, onComplete: function () { r.destroy(); } });
    }
    Sfx.pop();
  }

  // ---- little effects -----------------------------------------------------------------------
  spark(x, y) {
    var s = this.add.image(Math.round(x), Math.round(y), 'spark').setDepth(1500).setAngle(Math.random() * 90);
    this.tweens.add({ targets: s, scale: 1.8, alpha: 0, duration: 180, onComplete: function () { s.destroy(); } });
  }

  popText(x, y, txt) {
    // stack messages that would land on top of one another
    var now = this.clock, pops = this._pops = (this._pops || []).filter(function (q) { return now - q.t < 0.7; });
    for (var n = 0; n < 4 && pops.some(function (q) { return Math.abs(q.x - x) < 90 && Math.abs(q.y - y) < 10; }); n++) y -= 11;
    pops.push({ x: x, y: y, t: now });
    var t = this.add.text(Math.round(x), Math.round(y), txt, {
      fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3
    }).setOrigin(0.5).setDepth(1600);
    this.tweens.add({ targets: t, y: y - 16, alpha: 0, duration: 700, ease: 'Quad.easeOut', onComplete: function () { t.destroy(); } });
  }

  burst(x, y, n, cols) {
    for (var i = 0; i < n; i++) {
      var p = this.add.image(x, y, 'px').setDepth(1400).setTint(parseInt(cols[i % cols.length].slice(1), 16));
      this.tweens.add({
        targets: p, x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.7) * 40,
        alpha: 0, duration: 380 + Math.random() * 300, ease: 'Quad.easeOut', onComplete: function () { p.destroy(); }
      });
    }
  }

  dust(x, y) { this.burst(x, y - 1, 6, ['#dfe8f4', '#ffffff']); }

  // ---- HUD ----------------------------------------------------------------------------------
  buildHud() {
    var ts = { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff' }, self = this;
    var mk = function (x, y) { return self.add.text(x, y, '', ts).setScrollFactor(0).setDepth(2001).setShadow(1, 1, '#000', 0, false, true); };
    this.hudGfx = this.add.graphics().setScrollFactor(0).setDepth(2000);
    mk(8, 6).setText(State.char().name);
    this.scoreTxt = mk(8, 18); this.clueTxt = mk(8, 30).setVisible(false); this.shopTxt = mk(8, 30); this.weaponTxt = mk(8, 54);   // score + clues share a line
    this.weaponTxt.setColor('#ffe24a');
    this.bossTxt = this.add.text(G.W / 2, 178, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ff8a8a' }).setOrigin(0.5)
      .setScrollFactor(0).setDepth(2001).setShadow(1, 1, '#000', 0, false, true);
    this.goTxt = this.add.text(G.W - 40, 52, 'GO►', {
      fontFamily: G.FONT, fontSize: '16px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2001);

    this.showIntro();                              // the story card for this level (pauses the game until dismissed)
  }

  // ---- story cards: a paused panel of text (level intros, boss intros). Tap or press any key to carry on. -----------------
  showIntro() {
    var lv = State.level(), last = State.levelIndex === LEVELS.length - 1, story = LEVEL_STORY[lv.id] || {}, extra = story.howto || null;
    if (State.levelIndex === 0 && !State.prologueSeen) {     // the set-up for the whole story, once per run, with the controls
      State.prologueSeen = true;
      var keys = (this.controls.touch
        ? 'RED: PUNCH   GREEN: JUMP   BLUE: THROW\nRED+GREEN TOGETHER: SPIN (COSTS HEALTH)'
        : 'Z: PUNCH    SPACE: JUMP    V: THROW\nZ+SPACE TOGETHER: SPIN (COSTS HEALTH)') + '\nHOLD UP AT A DOOR TO GO IN';
      this.showCard(PROLOGUE.title, PROLOGUE.sub, PROLOGUE.text, keys, '#ffe24a', this.controls.touch ? 'TAP TO CONTINUE' : 'PRESS ANY KEY TO CONTINUE');
    }
    if (EXEC_PINGS[lv.id] && State.pinged !== lv.id) {    // the Chief Exec's latest message (once per level, not on every retry)
      State.pinged = lv.id;
      this.showCard('NEW MESSAGE', 'FROM: THE CHIEF EXEC', '"' + EXEC_PINGS[lv.id] + '"', null, '#8ec8e8', this.controls.touch ? 'TAP TO READ ON' : 'PRESS ANY KEY TO READ ON');
    }
    this.showCard(last ? 'FINAL BOSS' : 'LEVEL ' + (State.levelIndex + 1), lv.name, lv.intro, extra, '#ffe24a', null, SECTION_NOTES[lv.id]);
  }

  showCard(title, sub, text, extra, titleColour, promptText, note) {
    if (this.card) { this.cardQueue.push(Array.prototype.slice.call(arguments)); return; }     // one at a time: queue the rest
    var W = G.W, H = G.H, self = this, objs = [], d = 3700;
    var mk = function (str, style) { var t = self.add.text(W / 2, 0, str, Object.assign({ fontFamily: G.FONT, align: 'center' }, style)).setOrigin(0.5, 0).setScrollFactor(0).setDepth(d + 2); objs.push(t); return t; };
    var parts = [];
    parts.push(mk(title, { fontSize: '16px', color: titleColour || '#ffe24a', stroke: '#1a1020', strokeThickness: 4 }));
    if (sub) parts.push(mk(sub, { fontSize: sub.length > 17 ? '8px' : '16px', color: '#ffffff', stroke: '#1a1020', strokeThickness: sub.length > 17 ? 3 : 4 }));
    if (text) parts.push(mk(text, { fontSize: '8px', color: '#e8eaff', wordWrap: { width: 318 }, lineSpacing: 4 }));
    if (note) parts.push(mk(note, { fontSize: '8px', color: '#7dff7a', wordWrap: { width: 318 }, lineSpacing: 4 }));
    if (extra) parts.push(mk(extra, { fontSize: '8px', color: '#ffe24a', lineSpacing: 4 }));
    var prompt = mk(promptText || (this.controls.touch ? 'TAP TO START' : 'PRESS ANY KEY TO START'), { fontSize: '8px', color: '#8ec8e8' });
    parts.push(prompt);
    var gap = parts.length > 5 ? 7 : 9, sum = function () { return parts.reduce(function (a, t) { return a + t.height + gap; }, -gap); };
    if (sum() + 22 > H - 4) { gap = 5; parts.forEach(function (t) { t.setLineSpacing(2); }); }        // a wordy card: squeeze it to fit
    var total = sum(), top = Math.max(8, Math.round((H - total) / 2)), y = top;
    parts.forEach(function (t) { t.setY(y); y += t.height + gap; });
    var shade = this.add.rectangle(0, 0, W, H, 0x05060f, 0.6).setOrigin(0).setScrollFactor(0).setDepth(d);
    var panel = this.add.rectangle(W / 2, top + total / 2, W - 24, total + 22, 0x0a0e2a, 0.96).setScrollFactor(0).setDepth(d + 1).setStrokeStyle(2, 0xf2c230);
    objs.push(shade, panel);
    var onGo = function () { if (self.card && self.clock >= self.card.ready) self.dismissCard(); };
    this.card = { objs: objs, prompt: prompt, ready: this.clock + 0.6, go: onGo };
    this.input.on('pointerdown', onGo); this.input.keyboard.on('keydown', onGo);
    this.controls.releaseAll();
  }

  // def.cards: [{ x, title, sub, text }] show once, when the player first reaches x (used for boss intros)
  checkCards() {
    var p = this.player;
    (this.def.cards || []).forEach(function (c) {
      if (!c.shown && p.x >= c.x) { c.shown = true; this.showCard(c.title, c.sub, c.text, null, '#ff6a6a', this.controls.touch ? 'TAP TO CONTINUE' : 'PRESS ANY KEY TO CONTINUE'); }
    }, this);
  }

  dismissCard() {
    var c = this.card; if (!c) return;
    this.input.off('pointerdown', c.go); this.input.keyboard.off('keydown', c.go);
    c.objs.forEach(function (o) { o.destroy(); });
    this.card = null; this.controls.releaseAll(); Sfx.unlock(); Sfx.pickup();
    if (this.cardQueue.length) this.showCard.apply(this, this.cardQueue.shift());
  }

  drawHud() {
    var g = this.hudGfx, p = this.player, hp = p.hp / p.maxHp, cam = this.cameras.main;
    g.clear().fillStyle(0x1a1020).fillRect(72, 5, 84, 10);
    g.fillStyle(0x5a1520).fillRect(74, 7, 80, 6);
    g.fillStyle(hp > 0.3 ? 0x46d97a : 0xe8323a).fillRect(74, 7, Math.round(80 * hp), 6);
    this.scoreTxt.setText(String(State.score).padStart(6, '0') + '  STRATEGY ' + State.clueCount() + '/' + State.clueTotal());
    this.clueTxt.setText('CLUES ' + State.clueCount() + '/' + State.clueTotal());
    this.guard('hudText', function () { this.shopTxt.setText(this.def.hudText && !this.area ? this.def.hudText(this) : (this.area ? 'SIDE ROOM' : '')); }.bind(this));
    this.weaponTxt.setText(p.weapon ? p.weapon.name + ' x' + p.wuses : '');
    if (this.def.hud) this.guard('hud', this.def.hud.bind(this.def, this, g));        // a HUD glitch must never freeze the game
    var b = this.boss;
    if (b && b.alive && this.enc) {
      var r = Math.max(0, b.hp / b.maxHp);
      g.fillStyle(0x1a1020).fillRect(166, 5, 116, 10).fillStyle(0x5a1520).fillRect(168, 7, 112, 6).fillStyle(0xe8323a).fillRect(168, 7, Math.round(112 * r), 6);   // clear of the top-right chips
      this.bossTxt.setText(b.name || 'BOSS').setPosition(224, 22);
    } else this.bossTxt.setText('');
    var worldEnd = cam.scrollX >= this.worldW - G.W - 4;
    var ahead = !this.locked && !worldEnd && !this.area && !this.foes.some(function (d) { return d.alive && d.x > cam.scrollX && d.x < cam.scrollX + G.W; });
    this.goTxt.setVisible(ahead && Math.floor(this.clock * 2.5) % 2 === 0);
  }

  // ---- safety net: a bug in one enemy or script must never freeze the whole game ----------------------------
  safely(obj, dt) {
    try { obj.update(dt); }
    catch (e) {
      console.error('Dropped a misbehaving object:', e);
      obj.removed = true; obj.alive = false;
      try { if (obj.destroy) obj.destroy(); else ['sprite', 'shadow', 'alert', 'label', 'glint', 'mark', 'txt'].forEach(function (k) { if (obj[k] && obj[k].destroy) obj[k].destroy(); }); } catch (e2) { /* already gone */ }
    }
  }

  guard(what, fn) {
    try { fn(); }
    catch (e) { if (!this['_warned_' + what]) { this['_warned_' + what] = true; console.error('Error in ' + what + ' (carrying on):', e); } }
  }

  // ---- loop ---------------------------------------------------------------------------------
  update(time, delta) {
    var spd = this.speed || 1;                     // keep each simulated step short even at 2x, so nothing tunnels
    delta = delta * spd;
    var cam = this.cameras.main, dt = Math.min(delta, 50) / 1000;
    this.clock += dt;
    this.controls.consumeMute();
    if (this.controls.consumeMenu() && !this.leaving) {    // quitting needs a second press, so a stray tap can't end the run
      if (this.menuArmed > this.clock) {
        this.leaving = true; cam.fadeOut(250, 0, 0, 0);
        cam.once('camerafadeoutcomplete', function () { this.scene.start('Title'); }, this);
      } else {
        this.menuArmed = this.clock + 2.5;
        var qt = this.add.text(G.W / 2, 84, (this.controls.touch ? 'TAP X AGAIN' : 'PRESS ESC AGAIN') + ' TO QUIT\nTO THE TITLE SCREEN', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3, align: 'center' })
          .setOrigin(0.5).setScrollFactor(0).setDepth(3800);
        this.tweens.add({ targets: qt, alpha: 0, delay: 1800, duration: 600, onComplete: function () { qt.destroy(); } });
      }
    }
    // dev shortcut: press skip twice (within 2.5s) to jump to the next level; the skipped level's clue is granted
    if (this.controls.consumeSkip() && !this.leaving) {
      if (this.skipArmed > this.clock) { State.clues[State.level().id] = true; this.nextLevel(); }
      else {
        this.skipArmed = this.clock + 2.5;
        var st = this.add.text(G.W / 2, 100, 'PRESS SKIP AGAIN\nTO SKIP THIS LEVEL', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3, align: 'center' })
          .setOrigin(0.5).setScrollFactor(0).setDepth(3600);
        this.tweens.add({ targets: st, alpha: 0, delay: 1800, duration: 600, onComplete: function () { st.destroy(); } });
      }
    }
    if (this.card) {                               // a story card is up: the world waits for the player to read it
      this.card.prompt.setVisible(Math.floor(this.clock * 2.2) % 2 === 0);
      this.backdrop.update(cam.scrollX); this.drawHud(); this.controls.draw();
      return;
    }
    var raw = { mx: 0, my: 0, jumpPressed: false, attackPressed: false };
    if (this.freeze > 0) {
      this.freeze -= delta;                        // hit-stop: gameplay holds for a few frames
    } else {
      raw = this.controls.poll();
      var inp = raw;
      if (raw.attackPressed && !this.inputLocked && this.def.onAttack && this.def.onAttack(this)) inp = Object.assign({}, raw, { attackPressed: false });   // e.g. handing over a sponsor card
      this.player.update(dt, inp);
      var i, inRoom = !!this.area;                 // while you're in a side room, the street outside is paused
      this.slowCount = 0;
      if (!inRoom) for (i = 0; i < this.foes.length; i++) this.safely(this.foes[i], dt);
      this.player.speedMul = 1 - 0.3 * Math.min(this.slowCount, 2);
      for (i = 0; i < this.pickups.length; i++) this.safely(this.pickups[i], dt);
      if (!inRoom) for (i = 0; i < this.shots.length; i++) this.safely(this.shots[i], dt);
      this.foes = this.foes.filter(function (f) { return !f.removed; });
      this.pickups = this.pickups.filter(function (f) { return !f.removed; });
      this.shots = this.shots.filter(function (f) { return !f.removed; });
      var now = this.clock;
      this.boxes = this.boxes.filter(function (b) { if (b.expire && b.expire < now) { b.sprite.destroy(); return false; } return true; });
      if (this.def.update && !this.over && !inRoom) this.guard('level', this.def.update.bind(this.def, this, dt));
      if (!this.over && !inRoom) this.guard('encounters', this.updateEncounters.bind(this));
      this.guard('doors', RoomKit.update.bind(RoomKit, this, dt, raw));          // doors in and out of side rooms
      if (!inRoom && !this.over) { this.checkCards(); this.guard('eggs', Eggs.update.bind(Eggs, this)); }                              // boss/finale story cards
    }

    if (this.player.dead && !this.over) {          // KO: let it sink in, then offer a retry
      this.koTimer += dt;
      if (this.koTimer > 1.4) { this.inputLocked = true; this.showOverlay(['GAME OVER', '', (LEVEL_STORY[State.level().id] || {}).ko || 'TRY AGAIN', '', { t: 'YOU KEEP YOUR CLUES AND RESTART THIS LEVEL', c: '#8ec8e8' }, '', 'SCORE ' + String(State.score).padStart(6, '0')], this.retry); }
    }
    if (this.over && this.clock > this.overAt && (raw.attackPressed || raw.jumpPressed)) { var fn = this.over; this.over = null; fn.call(this); if (!this.over) this.over = fn; }
    if (this.prompt2) this.prompt2.setVisible(Math.floor(this.clock * 2.2) % 2 === 0);
    if (this.carFull) this.carFull.setVisible(Math.floor(this.clock * 1.5) % 2 === 0);

    this.backdrop.update(cam.scrollX);
    this.flakes.forEach(function (f) {
      f.y += f.vy * dt; f.x += Math.sin(this.clock + f.ph) * 8 * dt - 6 * dt;
      if (f.y > G.H) { f.y = -2; f.x = Math.random() * G.W; }
      if (f.x < 0) f.x = G.W;
    }, this);
    this.drawHud();
    this.controls.draw();
  }
}
