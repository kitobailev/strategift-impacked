// Level 8: the Executive Group Meeting (final boss).
// A proper exec meeting. The agenda has seven items, one per directorate you cleared: each item is the clue you earned there.
// The Chair calls the items in order; an exec raises an objection about each one. Answer it (stand on the right answer pad,
// press attack) and the item is APPROVED with a stamp. A wrong answer is an objection that adds another agenda item and an
// "any other business" attacker. AOB items keep interrupting (while one is next to you, A attacks instead of answering), and
// the agenda creeps up over time: at 20 items the meeting never ends. Defeating AOB items defers them.
// Each directorate's objection is answerable from what the clue IS (and the answers often echo earlier levels).
var BOARD_SLOT_LABELS = { retail: 'RETAIL', marketing: 'FUNDRAISING', research: 'RESEARCH', health: 'HEALTH', people: 'PEOPLE', technology: 'TECHNOLOGY', finance: 'FINANCE' };
var AOB_TOPICS = ['AOB: PARKING', 'AOB: BISCUITS', 'AOB: THE PLANT', 'AOB: WIFI', 'AOB: DRESS CODE', 'AOB: LOST MUG', 'AOB: THERMOSTAT', 'AOB: THE LIFT', 'AOB: XMAS LUNCH', 'AOB: TEA ROTA'];
var AGENDA_MAX = 20;
// who sits where (texture prefix, title). Four women and four men, alternating along the table.
var EXEC_SEATS = [['exi_', 'CMO'], ['exh_', 'CTO'], ['exf_', 'CFO'], ['exc_', 'CHAIR'], ['exg_', 'CEO'], ['exo_', 'COO'], ['exk_', 'GC'], ['exj_', 'CHRO']];

// question + answers (the first answer is the right one; they're shuffled when shown). Answers are at most 19 characters.
var OBJECTIONS = {   // keyed by level id; the agenda runs in the order the levels are played
  people:     { q: 'WILL THE TEAM GET A BREAK?',       a: ['HOLIDAY APPROVED!', 'NOT THIS YEAR', 'ASK IN JANUARY'] },
  technology: { q: 'CAN WE ACTUALLY DELIVER IT?',      a: ['YES, IT WORKS NOW', 'TRY TURNING IT OFF', 'AFTER 3 REBOOTS'] },
  finance:    { q: 'IS FINANCE HAPPY?',                a: ['PLAN IS SIGNED OFF', 'WE LOST THE CODE', 'NO RISKS. HONEST.'] },
  marketing:  { q: 'HOW DOES THE NUMBER HELP?',        a: ['FUNDS THE PLAN', 'ORDERS US PIZZA', 'BOOKS A TAXI'] },
  retail:     { q: 'WHAT DOES THE WAND DO?',           a: ['SOLVES EVERYTHING', 'UNJAMS THE PRINTER', 'FITS TREES IN CARS'] },
  health:     { q: "WHAT'S THE STRATEGY'S SHAPE?",     a: ['WHY, WHAT, THEN HOW', 'HOW, WHY, THEN WHAT', 'JUST A BIG DECK'] },
  research:   { q: 'WHY DOES THE CURE MATTER?',        a: ['BEATS HEART DISEASE', 'IMPROVES THE WIFI', 'SHORTENS MEETINGS'] }
};

LEVEL_DEFS.boardroom = {
  worldW: G.W,
  wall: 'wall_board',
  ground: 'ground_board',
  clueName: 'APPROVED PAPER',
  endLines: function (s) {
    return ['APPROVED!', 'ALL SEVEN SECTIONS PASS UNANIMOUSLY', 'MEETING ADJOURNED. YOUR LEAVE STARTS NOW.', '',
      { t: 'NEW MESSAGE FROM THE CHIEF EXEC: "Brilliant. Love it. Could we have it as a one-pager by January?"', c: '#8ec8e8' }, '',
      'FINAL SCORE ' + String(State.score).padStart(6, '0'), { t: 'LOG OFF. HAPPY CHRISTMAS!', c: '#ffe24a' }];
  },

  build: function (s) {
    var B = s.bd = { meeting: [], items: [], cur: 0, phase: 'intro', phaseT: 0, tick: 0, nextAob: 4, nextWeapon: 14, approved: false, failed: false,
                     execs: [], aobTexts: [], pads: [], asker: 0, qTxt: null, stamp: null }, i;

    // one agenda item per directorate cleared. (A run started straight at level 8, or skipped levels, is given the clues.)
    LEVELS.slice(0, 7).forEach(function (l) { State.clues[l.id] = true; });
    B.meeting = LEVELS.slice(0, 7).map(function (l, k) {
      var name = (l.clue || 'ITEM').replace(' (PLACEHOLDER)', '');
      return { k: k, name: name, label: BOARD_SLOT_LABELS[l.id], q: OBJECTIONS[l.id].q, answers: OBJECTIONS[l.id].a, done: false };
    });
    B.meeting.forEach(function (m) { B.items.push({ kind: 'base', m: m }); });

    // the room: agenda board, execs behind the table, the table running the width of the screen
    var AX = 218;                                                  // clear of the HUD text on the left and the approval bar above
    s.add.image(AX, 84, 'agendaboard').setOrigin(0.5, 1).setDepth(-70);
    B.agendaHead = s.add.text(AX, 25, 'AGENDA', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff' }).setOrigin(0.5).setDepth(-69);
    for (i = 0; i < 4; i++) B.aobTexts.push(s.add.text(AX - 72, 40 + i * 10, '', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020' }).setOrigin(0, 0.5).setDepth(-69));
    // the Executive Group: eight of them around the table, alternating men and women (M/W)
    EXEC_SEATS.forEach(function (e, n) {
      var sp = s.add.image(24 + n * 48, 123, e[0] + 'idle').setOrigin(18 / 44, 1).setDepth(120); sp.baseY = 123; B.execs.push(sp);
    });
    s.add.image(G.W / 2, 150, 'boardtable').setOrigin(0.5, 1).setDepth(149);

    // the question card on the table, and the three answer pads at the front of the room
    B.qTxt = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', backgroundColor: '#fffbe0', padding: { x: 5, y: 3 },
      wordWrap: { width: 330 }, align: 'center', lineSpacing: 3 }).setOrigin(0.5).setDepth(1800).setVisible(false);
    [166, 185, 204].forEach(function (y, n) {
      var m = LevelKit.mat(s, G.W / 2, y, 'matb_' + ['i', 'c', 'g'][n], ''); m.ok = false; B.pads.push(m);
    });
    B.stamp = s.add.text(G.W / 2, 118, 'APPROVED', { fontFamily: G.FONT, fontSize: '24px', color: '#d8282f', stroke: '#ffffff', strokeThickness: 4 }).setOrigin(0.5).setDepth(1900).setAngle(-8).setVisible(false);

    B.countTxt = s.add.text(8, 66, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff' }).setScrollFactor(0).setDepth(2001).setShadow(1, 1, '#000', 0, false, true);
    B.hint = s.add.text(G.W / 2, 142, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);
    this.refreshAgenda(s); this.setPadsActive(s, false);

    // a little help on the floor
    s.addWeapon(48, 160, 'spreadsheet'); s.addWeapon(336, 160, 'laser'); s.addPickup(110, 160); s.addPickup(286, 160);
  },

  // the agenda board shows a window of four lines around the current item
  refreshAgenda: function (s) {
    var B = s.bd, n = B.items.length, top = Phaser.Math.Clamp(B.cur - 1, 0, Math.max(0, n - 4));
    for (var i = 0; i < 4; i++) {
      var idx = top + i, it = B.items[idx], t = B.aobTexts[i];
      if (!it) { t.setText(''); continue; }
      if (it.kind === 'aob') { t.setText((idx + 1) + '. ' + it.text).setColor('#d8282f'); continue; }
      var m = it.m, cur = idx === B.cur && !m.done && B.phase !== 'intro';
      t.setText((cur ? '> ' : '') + (idx + 1) + '. ' + m.label + (m.done ? ' - OK' : '')).setColor(m.done ? '#1f9a4a' : (cur ? '#d8282f' : '#1a1020'));
    }
    B.agendaHead.setText('AGENDA (' + n + ')');
  },

  // a new agenda item. Wrong answers and the passing of time both add them.
  addItem: function (s, why) {
    var B = s.bd;
    B.items.push({ kind: 'aob', text: AOB_TOPICS[B.items.length % AOB_TOPICS.length] });
    this.refreshAgenda(s);
    s.popText(G.W / 2, 96, why ? 'NEW AGENDA ITEM!' : 'THE MEETING OVERRUNS...'); Sfx.nope();
  },

  // an AOB attacker is defeated: that item is deferred to the next meeting
  onAobDown: function (s) {
    var B = s.bd;
    if (!B || !B.items.length) return;
    var last = B.items[B.items.length - 1];
    if (last.kind !== 'aob') return;
    B.items.pop(); this.refreshAgenda(s); s.popText(G.W / 2, 96, 'DEFERRED TO NEXT MEETING!');
  },

  aobAlive: function (s) { return s.foes.filter(function (f) { return f instanceof AobItem && f.alive; }); },

  spawnAob: function (s, force) {
    var B = s.bd, p = s.player, extra = B.items.filter(function (it) { return it.kind === 'aob'; }).length, cap = Math.min(6, 2 + Math.floor(extra / 2));
    var side = Math.random() < 0.5 ? -1 : 1;
    if (this.aobAlive(s).length < cap && (force || Math.random() < 0.8)) {
      s.spawn({ make: function (sc, x, y) { return new AobItem(sc, x, y); }, x: side < 0 ? -16 : G.W + 16, y: Phaser.Math.Between(G.LANE_TOP + 6, G.LANE_BOT - 6) }, null);
    } else {                                                                      // or a question rolls across the floor: jump it
      s.shots.push(new Bauble(s, side < 0 ? -10 : G.W + 10, Phaser.Math.Clamp(p.y + Phaser.Math.Between(-14, 14), G.LANE_TOP, G.LANE_BOT), -side * 105, 'aobq', 6, ['#ffffff', '#e8323a']));
    }
  },

  setPadsActive: function (s, on) {
    s.bd.pads.forEach(function (m) { m.img.setVisible(on); m.label.setVisible(on); });
  },

  // the Chair calls the next item; an exec raises an objection; the answer pads appear
  startItem: function (s) {
    var B = s.bd, m = B.meeting[B.cur];
    B.phase = 'ask'; B.phaseT = 0; B.asker = Math.floor(Math.random() * EXEC_SEATS.length);
    var answers = LevelKit.shuffle(m.answers.map(function (t, j) { return { t: t, ok: j === 0 }; }));
    B.pads.forEach(function (pad, n) { pad.label.setText(answers[n].t); pad.ok = answers[n].ok; });
    B.qTxt.setText('ITEM ' + (m.k + 1) + ': ' + m.name + '\n' + EXEC_SEATS[B.asker][1] + ' ASKS: ' + m.q).setVisible(true);
    this.setPadsActive(s, true); this.refreshAgenda(s); Sfx.pickup();
  },

  padUnder: function (s) { return B_phaseAsk(s) ? LevelKit.under(s, s.bd.pads) : null; },

  hudText: function (s) { return 'APPROVED ' + s.bd.meeting.filter(function (m) { return m.done; }).length + '/7'; },

  hud: function (s, g) {
    var B = s.bd, pad = this.padUnder(s), p = s.player;
    B.countTxt.setText('AGENDA ' + B.items.length + '/' + AGENDA_MAX).setColor(B.items.length >= 16 ? '#ff6a6a' : '#ffffff');
    var txt = '';
    if (pad) txt = this.aobAlive(s).some(function (f) { return Math.abs(f.x - p.x) < 75 && Math.abs(f.y - p.y) < 40; }) ? 'INTERRUPTED! DEAL WITH THE AOB ITEMS!' : 'ATTACK TO ANSWER';
    B.hint.setText(txt).setVisible(!!txt && Math.floor(s.clock * 3) % 3 !== 0);
    B.pads.forEach(function (m) { m.img.setAlpha(m === pad ? 0.75 + 0.25 * Math.sin(s.clock * 10) : 1); });
  },

  // Attack on an answer pad: commit to that answer, unless somebody's interrupting you (then it's a real attack)
  onAttack: function (s) {
    var B = s.bd, pad = this.padUnder(s), p = s.player;
    if (!pad) return false;
    if (this.aobAlive(s).some(function (f) { return Math.abs(f.x - p.x) < 75 && Math.abs(f.y - p.y) < 40; })) return false;
    if (pad.ok) this.approveItem(s);
    else this.objection(s);
    return true;
  },

  approveItem: function (s) {
    var B = s.bd, m = B.meeting[B.cur];
    m.done = true; B.phase = 'vote'; B.phaseT = 0; Sfx.start(); s.addScore(800);
    B.qTxt.setVisible(false); this.setPadsActive(s, false); this.refreshAgenda(s);
    B.stamp.setVisible(true).setScale(2).setAlpha(1);                                      // a big APPROVED stamp slams down
    s.tweens.add({ targets: B.stamp, scale: 1, duration: 140, ease: 'Quad.easeIn' });
    s.cameras.main.shake(120, 0.004);
    s.burst(G.W / 2, 118, 18, ['#ffe24a', '#ffffff', '#46d97a']);
    LevelKit.say(s, 'b', G.W / 2, 100, 'ITEM ' + (m.k + 1) + ' APPROVED: ' + m.name, 1600, 220);
  },

  objection: function (s) {
    var B = s.bd;
    this.addItem(s, true); this.spawnAob(s, true);
    s.cameras.main.shake(100, 0.004);
    LevelKit.say(s, 'b', G.W / 2, 100, 'OBJECTION! THAT DOESN\'T ANSWER THE QUESTION. ANOTHER AGENDA ITEM!', 3000, 230);
  },

  finish: function (s) {
    var B = s.bd; B.approved = true; Sfx.start(); s.cameras.main.flash(300, 255, 245, 190); s.addScore(5000);
    s.burst(G.W / 2, 120, 50, ['#ffe24a', '#ffffff', '#46d97a', '#e8323a']);
    s.foes.forEach(function (f) { if (f.alive && f instanceof AobItem) { f.alive = false; f.state = 'ko'; f.t = 0; } });
    s.time.delayedCall(900, function () { s.completeLevel(); });
  },

  fail: function (s) {
    var B = s.bd; B.failed = true; s.inputLocked = true; Sfx.nope();
    s.showOverlay(['OVERRUN!', '', 'THE AGENDA GOT OUT OF HAND', 'AND THE MEETING NEVER ENDS...', '', 'SCORE ' + String(State.score).padStart(6, '0')], s.retry);
  },

  update: function (s, dt) {
    var B = s.bd, p = s.player;
    if (B.approved || B.failed) return;
    B.phaseT += dt;

    // the meeting's rhythm
    if (B.phase === 'intro' && B.phaseT > 2.4) this.startItem(s);
    else if (B.phase === 'vote' && B.phaseT > 1.5) {
      B.stamp.setVisible(false);
      B.cur++;
      if (B.cur >= B.meeting.length) { B.phase = 'done'; this.finish(s); return; }
      this.startItem(s);
    }
    if (B.phase === 'intro' && B.phaseT < 0.1) LevelKit.say(s, 'b', G.W / 2, 100, 'THE MEETING IS CALLED TO ORDER.', 2200, 230);

    // pressure only once the meeting is under way
    if (B.phase !== 'intro') {
      B.tick += dt;
      if (B.tick >= 18) { B.tick = 0; this.addItem(s, false); }                       // the agenda creeps up on its own
      B.nextAob -= dt;
      var extra = B.items.filter(function (it) { return it.kind === 'aob'; }).length;
      if (B.nextAob <= 0) { B.nextAob = Phaser.Math.Clamp(4.6 - 0.25 * extra - 0.15 * B.cur, 1.4, 4.6); this.spawnAob(s, false); }
    }

    // the exec asking the question bobs
    B.execs.forEach(function (sp, i) {
      var lively = (B.phase === 'ask' && i === B.asker) || B.phase === 'vote';
      sp.y = Math.round(sp.baseY - (lively ? Math.abs(Math.sin(s.clock * 8 + i)) * 3 : 0));
    });

    // keep a weapon around
    B.nextWeapon -= dt;
    if (B.nextWeapon <= 0) {
      B.nextWeapon = 18;
      if (!p.weapon && !s.pickups.some(function (x) { return x instanceof WeaponPickup; })) s.addWeapon(Phaser.Math.Between(30, G.W - 30), Phaser.Math.Between(G.LANE_TOP + 6, G.LANE_BOT - 6), ['spreadsheet', 'stapler', 'keyboard', 'calculator', 'scroll'][Math.floor(Math.random() * 5)]);
    }

    if (B.items.length >= AGENDA_MAX) this.fail(s);
  },

  encounters: []
};

function B_phaseAsk(s) { return s.bd && s.bd.phase === 'ask'; }
