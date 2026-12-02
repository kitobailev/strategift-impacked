// Level 6: Health. A hospital corridor. Gather three draft strategy sections and put them in order on the whiteboard
// to open the sign-off door. Wandering consultants keep rewriting the vision statement in red pen.
// Clue-led: two wall posters say "WHY, then WHAT, then HOW"; each section card starts with WHY / WHAT / HOW.
var HEALTH_CARDS = [
  { n: 'WHY: THE CASE FOR CHANGE',  slot: 0 },
  { n: 'WHAT: OUR PRIORITIES',      slot: 1 },
  { n: 'HOW: DELIVERY & MEASURES',  slot: 2 }
];
var VISION_REWRITES = ['SYNERGISE CARE', 'WELLNESS 2.0!', 'LEVERAGE HEALTH', 'DISRUPT ILLNESS', 'BLUE-SKY WELLTH', 'HEALTH FOR ALL'];
var HEALTH_DOOR_X = 3130, HEALTH_SLOT_X = 2870;

LEVEL_DEFS.health = {
  worldW: 3480,
  wall: 'wall_hosp',
  ground: 'ground_hosp',
  clueName: 'FINAL STRATEGY',
  // the Chief Consultant's boss card appears as you reach the strategy sign-off whiteboard
  cards: [{ x: 2705, title: BOSS_INTROS.health.title, sub: BOSS_INTROS.health.sub, text: BOSS_INTROS.health.text }],
  doors: [
    { x: 720,  existing: true, ay: 66, label: 'LINEN STORE',   theme: { wall: 'wall_hr', ground: 'ground_hr' } },
    { x: 1720, existing: true, ay: 66, label: 'MEDICINE ROOM', theme: { wall: 'wall_arch', ground: 'ground_arch' } }
  ],

  build: function (s) {
    var i, H = s.hl = { stack: [], placed: [false, false, false], slots: [], solved: false, boards: [], rewrite: 0, nextRewrite: 0, board: null, door: null, doorTxt: null };

    // the corridor: ward doors, IV stands, wheelchairs and gurneys
    var boardXs = [330, 1000, 1560, 2200, HEALTH_SLOT_X];
    for (i = 0; i < 17; i++) {
      var dx = 120 + i * 200;
      if (i % 3 === 1 && !boardXs.some(function (bx) { return Math.abs(bx - dx - 60) < 90; })) s.add.image(dx + 60, G.LANE_TOP + 2, 'ivstand').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 2);
      if (boardXs.some(function (bx) { return Math.abs(bx - dx) < 100; })) continue;                 // keep doors clear of the clue boards
      s.add.image(dx, 146, 'ward_door').setOrigin(0.5, 1).setDepth(-60);
      s.add.text(dx, 82, 'WARD ' + (i + 1), { fontFamily: G.FONT, fontSize: '8px', color: '#1f6e4a' }).setOrigin(0.5).setDepth(-59);
    }
    [[560, 176, 'gurney', 44, 16], [900, 196, 'wheelchair', 24, 18], [1250, 160, 'gurney', 44, 16], [1700, 190, 'wheelchair', 24, 18], [2050, 168, 'gurney', 44, 16], [2400, 196, 'gurney', 44, 16], [2700, 162, 'wheelchair', 24, 18]]
      .forEach(function (o) { s.addBox(o[0], o[1], 's', null, { tex: o[2], w: o[3], h: o[4] }); });

    // the clue: WHY, then WHAT, then HOW (twice, so you can't miss it)
    LevelKit.board(s, 330,  130, ['EVERY STRATEGY', 'WHY, THEN WHAT,', 'THEN HOW']);
    LevelKit.board(s, 1560, 130, ['RULE OF THUMB', 'START WITH WHY,', 'END WITH HOW!']);

    // vision-statement boards that consultants keep rewriting
    [1000, 2200].forEach(function (bx) {
      var b = LevelKit.board(s, bx, 130, ['OUR VISION:', 'HEALTH FOR ALL', '(DRAFT 7)'], 'whiteboard', ['#2f9e5b', '#1a1020', '#9aa0b0']);
      H.boards.push(b);
    });

    // the sign-off whiteboard with three slots
    H.board = LevelKit.board(s, HEALTH_SLOT_X, 130, ['1  ...', '2  ...', '3  ...'], 'whiteboard', ['#1a1020', '#1a1020', '#1a1020']);
    s.add.text(HEALTH_SLOT_X, 70, 'STRATEGY DRAFT', { fontFamily: G.FONT, fontSize: '8px', color: '#d8282f', stroke: '#ffffff', strokeThickness: 2 }).setOrigin(0.5).setDepth(-74);
    [166, 185, 204].forEach(function (y, k) {
      H.slots.push(LevelKit.mat(s, HEALTH_SLOT_X, y, 'mat_' + ['i', 'c', 'g'][k], 'SLOT ' + (k + 1)));
    });
    H.hint = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);

    // the locked sign-off door
    H.door = s.add.image(HEALTH_DOOR_X + 30, 146, 'ward_door').setOrigin(0.5, 1).setDepth(-58).setTint(0xffb0b0);
    H.doorTxt = s.add.text(HEALTH_DOOR_X + 30, 72, 'SIGN-OFF', { fontFamily: G.FONT, fontSize: '8px', color: '#d8282f' }).setOrigin(0.5).setDepth(-57);

    // the three draft sections, one per section of the corridor
    [[760, 176], [1400, 192], [2120, 174]].forEach(function (c, k) {
      s.pickups.push(new CardPickup(s, c[0], c[1], HEALTH_CARDS[[2, 0, 1][k]], H.stack));      // found out of order on purpose
    });

    s.addWeapon(380, 190, 'bedpan'); s.addWeapon(1250, 190, 'scroll'); s.addWeapon(1900, 186, 'bedpan'); s.addWeapon(2350, 172, 'spreadsheet'); s.addWeapon(2950, 188, 'megaphone');
    [800, 1650, 2300].forEach(function (px) { s.addPickup(px, 188); });
  },

  hudText: function (s) { return 'SECTIONS ' + s.hl.placed.filter(Boolean).length + '/3'; },

  slotUnder: function (s) { return LevelKit.under(s, s.hl.slots); },

  hud: function (s, g) {
    var H = s.hl, slot = H.solved ? null : this.slotUnder(s);
    s.cardPanel(g, H.stack, 'DRAFT SECTION');
    H.hint.setText(slot && H.stack.length ? 'ATTACK TO PLACE IN ' + slot.label.text : '').setVisible(!!slot && !!H.stack.length && Math.floor(s.clock * 3) % 3 !== 0);
    H.slots.forEach(function (m) { m.img.setAlpha(slot === m && H.stack.length ? 0.75 + 0.25 * Math.sin(s.clock * 10) : 1); });
  },

  // Attack on a slot: place the top card there. Right slot = it's pinned up. Wrong slot = red pen! (and a consultant)
  onAttack: function (s) {
    var H = s.hl, slot = H.solved ? null : this.slotUnder(s);
    if (!slot || !H.stack.length) return false;
    var k = H.slots.indexOf(slot), card = H.stack[0];
    var word = ['WHY', 'WHAT', 'HOW'];
    if (H.placed[k]) { Sfx.nope(); LevelKit.say(s, 'h', HEALTH_SLOT_X, 118, 'THAT SLOT IS ALREADY FILLED.', 1800); return true; }
    if (card.slot === k) {
      H.stack.shift(); H.placed[k] = true; Sfx.pickup(); s.addScore(500);
      H.board.texts[k].setText((k + 1) + '  ' + word[k]).setColor('#2f9e5b');
      slot.label.setText(word[k] + ' OK');
      s.burst(s.player.x, s.player.y - 24, 14, ['#46d97a', '#ffffff']);
      s.popText(s.player.x, s.player.y - 56, 'PINNED!');
      if (H.placed.every(Boolean)) this.solve(s);
    } else {
      H.stack.push(H.stack.shift()); Sfx.nope(); s.cameras.main.shake(100, 0.004);
      LevelKit.say(s, 'h', HEALTH_SLOT_X, 118, 'RED PEN! THAT SECTION GOES SOMEWHERE ELSE. WHY, THEN WHAT, THEN HOW!', 3000);
      s.spawn({ type: 'cons', side: Math.random() < 0.5 ? 'L' : 'R', taunt: false }, 'W' + Math.random());
    }
    return true;
  },

  // the Chief Consultant is beaten: no more red pen, finish the strategy in peace
  onBossDown: function (s) {
    if (!s.hl.solved) LevelKit.say(s, 'h', HEALTH_SLOT_X, 118, 'THE RED PEN HAS RUN OUT OF INK. FINISH THE STRATEGY!', 3000);
  },

  solve: function (s) {
    var H = s.hl; H.solved = true; Sfx.start(); s.addScore(1500);
    if (s.boss && s.boss.alive && s.boss.die) s.boss.die(1);          // signed off before the red pen got to it: the consultant storms off
    LevelKit.say(s, 'h', HEALTH_SLOT_X, 118, 'STRATEGY SIGNED OFF! THE DOOR IS OPEN.', 3000);
    s.tweens.add({ targets: [H.door, H.doorTxt], alpha: 0, duration: 800 });
    s.pickups.push(new ClueItem(s, HEALTH_DOOR_X + 150, 186, { tex: 'doc', name: 'FINAL STRATEGY', onCollect: function (sc) { sc.time.delayedCall(900, function () { sc.completeLevel(); }); } }));
  },

  update: function (s) {
    var H = s.hl;
    LevelKit.gate(s, HEALTH_DOOR_X - 10, function () { return H.solved; }, 'SIGN OFF THE STRATEGY FIRST!');
    // the Chief Consultant's red pen: while they're up, every so often one pinned section gets sent back for a rewrite
    var cc = s.boss;
    if (cc && cc.alive && s.enc && s.enc.id === 'CC' && !H.solved) {
      if (!H.penAt) H.penAt = s.clock + 10;
      if (s.clock > H.penAt) {
        H.penAt = s.clock + 10;
        var k = [2, 1, 0].find(function (i) { return H.placed[i]; });
        if (k !== undefined) {
          H.placed[k] = false; H.stack.push(HEALTH_CARDS[k]);
          H.board.texts[k].setText((k + 1) + '  ...').setColor('#d8282f'); H.slots[k].label.setText('SLOT ' + (k + 1));
          LevelKit.say(s, 'h', HEALTH_SLOT_X, 118, 'RED PEN! ONE MORE REWRITE! (SECTION BACK IN YOUR HAND)', 2600); Sfx.nope();
        }
      }
    }
    // consultants rewrite the nearest vision board while they're about
    if (s.enc && /^H/.test(s.enc.id) && s.clock > H.nextRewrite) {
      H.nextRewrite = s.clock + 3.2;
      var near = H.boards.slice().sort(function (a, b) { return Math.abs(a.x - s.player.x) - Math.abs(b.x - s.player.x); })[0];
      if (near && Math.abs(near.x - s.player.x) < 260) {
        near.texts[1].setText(VISION_REWRITES[H.rewrite++ % VISION_REWRITES.length]).setColor('#d8282f');
        near.texts[2].setText('(DRAFT ' + (7 + H.rewrite) + ')');
        s.popText(near.x, 62, 'REWRITTEN!'); Sfx.swing();
      }
    }
  },

  encounters: (function () {
    var C = function (side, y) { return { type: 'cons', side: side, y: y }; };
    return [
      { id: 'H1', x: 430,  waves: [[C('R', 176)], [C('R', 160), C('R', 192)]] },
      { id: 'H2', x: 1100, waves: [[C('L', 170), C('R', 190)], [C('R', 160), C('R', 185), C('L', 175)]] },
      { id: 'H3', x: 1800, waves: [[C('R', 165), C('R', 190)], [C('L', 178), C('R', 170), C('R', 195)]] },
      { id: 'CC', x: 2712, lockAt: 2690, boss: true, name: 'CHIEF CONSULTANT',
        waves: [[{ make: makeChiefConsultant, x: 3030, y: 180 }]] },
      { id: 'H4', x: 2520, waves: [[C('R', 170), C('L', 190)], [C('R', 165), C('R', 190), C('L', 178)]] }
    ];
  })()
};
